# recommendation_model.py
"""
Multi-Output Clothing Recommendation Model
Architecture: Genetic Algorithm -> Random Forest + XGBoost + Neural Network -> Soft Voting Ensemble
Targets: top_type, fit_type, neckline, dress_type (female) / bottom_type (male)
"""

import pandas as pd
import numpy as np
import warnings
warnings.filterwarnings('ignore')
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import classification_report, accuracy_score
import xgboost as xgb
import os

# Set TF_CPP_MIN_LOG_LEVEL before tensorflow is imported to suppress output
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'

from tensorflow import keras
from tensorflow.keras import layers
import optuna  # Genetic/Bayesian hyperparameter optimization
import joblib
import json

optuna.logging.set_verbosity(optuna.logging.WARNING)

FEATURE_COLS = ['s2h', 'w2h', 'w2s', 't2l', 'norm_sh', 'norm_hp', 'norm_wt', 'norm_tr', 'norm_lg']

# -- GENETIC ALGORITHM HYPERPARAMETER OPTIMIZATION -----------------------------

class GeneticHyperparamOptimizer:
    """
    Uses Optuna's TPE sampler (equivalent to modern genetic/evolutionary strategy)
    to find optimal hyperparameters for each model on each target label.
    """
    
    def optimize_rf(self, X_train, y_train, n_trials=50):
        def objective(trial):
            params = {
                'n_estimators':     trial.suggest_int('n_estimators', 100, 600),
                'max_depth':        trial.suggest_int('max_depth', 3, 20),
                'min_samples_split':trial.suggest_int('min_samples_split', 2, 20),
                'min_samples_leaf': trial.suggest_int('min_samples_leaf', 1, 10),
                'max_features':     trial.suggest_categorical('max_features', ['sqrt', 'log2', None]),
                'class_weight':     'balanced',
                'random_state':     42
            }
            clf = RandomForestClassifier(**params)
            score = cross_val_score(clf, X_train, y_train, cv=5, scoring='accuracy', n_jobs=-1).mean()
            return score
        
        study = optuna.create_study(direction='maximize', sampler=optuna.samplers.TPESampler(seed=42))
        study.optimize(objective, n_trials=n_trials, show_progress_bar=False)
        return study.best_params
    
    def optimize_xgb(self, X_train, y_train, n_classes, n_trials=50):
        def objective(trial):
            params = {
                'n_estimators':     trial.suggest_int('n_estimators', 100, 600),
                'max_depth':        trial.suggest_int('max_depth', 3, 10),
                'learning_rate':    trial.suggest_float('learning_rate', 0.01, 0.3, log=True),
                'subsample':        trial.suggest_float('subsample', 0.6, 1.0),
                'colsample_bytree': trial.suggest_float('colsample_bytree', 0.6, 1.0),
                'reg_alpha':        trial.suggest_float('reg_alpha', 1e-5, 1.0, log=True),
                'reg_lambda':       trial.suggest_float('reg_lambda', 1e-5, 1.0, log=True),
                'eval_metric':      'mlogloss',
                'objective':        'multi:softprob',
                'num_class':        n_classes,
                'random_state':     42
            }
            clf = xgb.XGBClassifier(**params)
            score = cross_val_score(clf, X_train, y_train, cv=5, scoring='accuracy', n_jobs=-1).mean()
            return score
        
        study = optuna.create_study(direction='maximize', sampler=optuna.samplers.TPESampler(seed=42))
        study.optimize(objective, n_trials=n_trials, show_progress_bar=False)
        return study.best_params
    
    def optimize_nn_architecture(self, X_train, y_train, n_classes, n_trials=30):
        """Optimize neural network architecture and training hyperparameters."""
        def objective(trial):
            n_layers    = trial.suggest_int('n_layers', 2, 5)
            units       = [trial.suggest_int(f'units_{i}', 32, 256) for i in range(n_layers)]
            dropout     = trial.suggest_float('dropout', 0.1, 0.5)
            lr          = trial.suggest_float('lr', 1e-4, 1e-2, log=True)
            batch_size  = trial.suggest_categorical('batch_size', [16, 32, 64])
            
            model = keras.Sequential()
            model.add(layers.Input(shape=(X_train.shape[1],)))
            model.add(layers.BatchNormalization())
            for u in units:
                model.add(layers.Dense(u, activation='relu'))
                model.add(layers.BatchNormalization())
                model.add(layers.Dropout(dropout))
            model.add(layers.Dense(n_classes, activation='softmax'))
            
            model.compile(
                optimizer=keras.optimizers.Adam(learning_rate=lr),
                loss='sparse_categorical_crossentropy',
                metrics=['accuracy']
            )
            
            X_tr, X_val, y_tr, y_val = train_test_split(X_train, y_train, test_size=0.2, stratify=y_train, random_state=42)
            
            history = model.fit(
                X_tr, y_tr,
                validation_data=(X_val, y_val),
                epochs=50,
                batch_size=batch_size,
                verbose=0,
                callbacks=[keras.callbacks.EarlyStopping(patience=10, restore_best_weights=True)]
            )
            return max(history.history['val_accuracy'])
        
        study = optuna.create_study(direction='maximize')
        study.optimize(objective, n_trials=n_trials, show_progress_bar=False)
        return study.best_params, study.best_value


# -- NEURAL NETWORK BUILDER ------------------------------------------------------

def build_nn(input_dim, n_classes, units=[128, 64, 32], dropout=0.3, lr=0.001):
    model = keras.Sequential()
    model.add(layers.Input(shape=(input_dim,)))
    model.add(layers.BatchNormalization())
    
    for i, u in enumerate(units):
        model.add(layers.Dense(u, activation='relu'))
        if i < len(units) - 1:
            model.add(layers.BatchNormalization())
            model.add(layers.Dropout(dropout))
        else:
            model.add(layers.Dropout(dropout / 2))
            
    model.add(layers.Dense(n_classes, activation='softmax'))
    
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=lr),
        loss='sparse_categorical_crossentropy',
        metrics=['accuracy']
    )
    return model


# -- MAIN TRAINER --------------------------------------------------------------

class ClothingRecommendationTrainer:
    
    def __init__(self, gender='female'):
        self.gender   = gender
        self.scaler   = StandardScaler()
        self.encoders = {}
        self.models   = {}  # target -> {'rf': ..., 'xgb': ..., 'nn': ...}
        self.best_params = {}
        
        if gender == 'female':
            self.targets = ['top_type', 'dress_type', 'fit_type', 'neckline']
        else:
            self.targets = ['top_type', 'fit_type', 'neckline', 'bottom_type']
    
    def load_and_prepare(self, csv_path):
        df = pd.read_csv(csv_path)
        
        # Encode labels
        for t in self.targets:
            le = LabelEncoder()
            df[t + '_enc'] = le.fit_transform(df[t])
            self.encoders[t] = le
        
        X = df[FEATURE_COLS].values
        X_scaled = self.scaler.fit_transform(X)
        
        y = {t: df[t + '_enc'].values for t in self.targets}
        return X_scaled, y, df
    
    def train_all_targets(self, csv_path, use_genetic_opt=True, n_trials=50):
        print(f"\n{'='*60}")
        print(f"TRAINING {self.gender.upper()} CLOTHING RECOMMENDATION MODEL")
        print(f"{'='*60}")
        
        X, y_dict, df = self.load_and_prepare(csv_path)
        optimizer = GeneticHyperparamOptimizer()
        
        results = {}
        
        for target in self.targets:
            print(f"\n> Training: {target} ({len(self.encoders[target].classes_)} classes)")
            y = y_dict[target]
            n_cls = len(np.unique(y))
            
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, stratify=y, random_state=42
            )
            
            # -- Genetic Algorithm Optimization -----------------------------
            if use_genetic_opt:
                print("  Genetic Optimizing RF hyperparameters ...")
                rf_params = optimizer.optimize_rf(X_train, y_train, n_trials=n_trials)
                print("  Genetic Optimizing XGB hyperparameters...")
                xgb_params = optimizer.optimize_xgb(X_train, y_train, n_cls, n_trials=n_trials)
                print("  Genetic Optimizing Neural Network architecture...")
                nn_params, nn_val_acc = optimizer.optimize_nn_architecture(X_train, y_train, n_cls, n_trials=min(n_trials, 30))
                self.best_params[target] = {'rf': rf_params, 'xgb': xgb_params, 'nn': nn_params}
            else:
                rf_params   = {'n_estimators': 300, 'max_depth': 12, 'class_weight': 'balanced', 'random_state': 42}
                xgb_params  = {'n_estimators': 300, 'max_depth': 6, 'learning_rate': 0.1, 'eval_metric': 'mlogloss', 'random_state': 42}
                nn_params   = {'n_layers': 3, 'units_0': 128, 'units_1': 64, 'units_2': 32, 'dropout': 0.3, 'lr': 0.001, 'batch_size': 32}
            
            # -- Train RF ----------------------------------------------------
            rf_params['class_weight'] = 'balanced'
            rf_params['random_state'] = 42
            rf = RandomForestClassifier(**rf_params)
            rf.fit(X_train, y_train)
            rf_acc = accuracy_score(y_test, rf.predict(X_test))
            print(f"  [OK] RF Accuracy: {rf_acc:.4f}")
            
            # -- Train XGB ---------------------------------------------------
            xgb_params['eval_metric']       = 'mlogloss'
            xgb_params['objective']         = 'multi:softprob'
            if 'num_class' not in xgb_params and n_cls > 2:
                 xgb_params['num_class'] = n_cls
            xgb_params['random_state']      = 42
            xgb_model = xgb.XGBClassifier(**xgb_params)
            xgb_model.fit(X_train, y_train,
                          eval_set=[(X_test, y_test)],
                          verbose=False)
            xgb_acc = accuracy_score(y_test, xgb_model.predict(X_test))
            print(f"  [OK] XGB Accuracy: {xgb_acc:.4f}")
            
            # -- Train Neural Network -----------------------------------------
            n_layers   = nn_params.get('n_layers', 3)
            units_list = [nn_params.get(f'units_{i}', 64) for i in range(n_layers)]
            dropout    = nn_params.get('dropout', 0.3)
            lr_val     = nn_params.get('lr', 0.001)
            batch_size = nn_params.get('batch_size', 32)
            
            nn = build_nn(X.shape[1], n_cls, units=units_list, dropout=dropout, lr=lr_val)
            nn.fit(X_train, y_train,
                   validation_data=(X_test, y_test),
                   epochs=150,
                   batch_size=batch_size,
                   verbose=0,
                   callbacks=[
                       keras.callbacks.EarlyStopping(patience=20, restore_best_weights=True),
                       keras.callbacks.ReduceLROnPlateau(factor=0.5, patience=10)
                   ])
            nn_acc = nn.evaluate(X_test, y_test, verbose=0)[1]
            print(f"  [OK] NN Accuracy: {nn_acc:.4f}")
            
            # -- Soft Voting Ensemble -----------------------------------------
            # Weighted by individual accuracy
            total = rf_acc + xgb_acc + nn_acc
            w_rf  = rf_acc  / total
            w_xgb = xgb_acc / total
            w_nn  = nn_acc  / total
            
            rf_proba  = rf.predict_proba(X_test)
            xgb_proba = xgb_model.predict_proba(X_test)
            nn_proba  = nn.predict(X_test)  # already softmax
            
            ensemble_proba = (w_rf * rf_proba) + (w_xgb * xgb_proba) + (w_nn * nn_proba)
            ensemble_preds = np.argmax(ensemble_proba, axis=1)
            ens_acc = accuracy_score(y_test, ensemble_preds)
            print(f"  [WIN] ENSEMBLE Accuracy: {ens_acc:.4f} (RF:{w_rf:.2f} + XGB:{w_xgb:.2f} + NN:{w_nn:.2f})")
            
            # Print class-wise report
            label_names = self.encoders[target].classes_
            print(classification_report(y_test, ensemble_preds, target_names=label_names))
            
            self.models[target] = {
                'rf': rf, 'xgb': xgb_model, 'nn': nn,
                'weights': (w_rf, w_xgb, w_nn),
                'accuracy': ens_acc
            }
            results[target] = ens_acc
        
        print(f"\n{'='*60}")
        print("FINAL ACCURACY SUMMARY")
        print(f"{'='*60}")
        for t, acc in results.items():
            print(f"  > {t}: {acc:.2%}")
        print(f"  > Average: {np.mean(list(results.values())):.2%}")
        
        return results
    
    def predict(self, ratios_dict):
        """
        Input: dict with keys: s2h, w2h, w2s, t2l, norm_sh, norm_hp, norm_wt, norm_tr, norm_lg
        Output: dict of recommendations for each target
        """
        features = np.array([[ratios_dict[f] for f in FEATURE_COLS]])
        features_scaled = self.scaler.transform(features)
        
        recommendations = {}
        
        for target in self.targets:
            m = self.models[target]
            w_rf, w_xgb, w_nn = m['weights']
            
            rf_proba  = m['rf'].predict_proba(features_scaled)
            xgb_proba = m['xgb'].predict_proba(features_scaled)
            nn_proba  = m['nn'].predict(features_scaled)
            
            ensemble_proba = (w_rf * rf_proba) + (w_xgb * xgb_proba) + (w_nn * nn_proba)
            best_idx = np.argmax(ensemble_proba[0])
            
            label_names = self.encoders[target].classes_
            
            # Top-3 recommendations with confidence
            top3_idx = np.argsort(ensemble_proba[0])[::-1][:3]
            recommendations[target] = {
                'top_pick': label_names[best_idx],
                'confidence': float(ensemble_proba[0][best_idx]),
                'alternatives': [
                    {'label': label_names[i], 'confidence': float(ensemble_proba[0][i])}
                    for i in top3_idx[1:]
                ]
            }
        
        return recommendations
    
    def save_model(self, save_dir='./saved_models'):
        import os; os.makedirs(save_dir, exist_ok=True)
        prefix = f"{save_dir}/{self.gender}"
        
        joblib.dump(self.scaler, f"{prefix}_scaler.pkl")
        joblib.dump(self.encoders, f"{prefix}_encoders.pkl")
        
        for target in self.targets:
            m = self.models[target]
            joblib.dump(m['rf'],  f"{prefix}_{target}_rf.pkl")
            joblib.dump(m['xgb'], f"{prefix}_{target}_xgb.pkl")
            m['nn'].save(f"{prefix}_{target}_nn.keras")
            
            weights_data = {'weights': m['weights'], 'accuracy': float(m['accuracy'])}
            with open(f"{prefix}_{target}_meta.json", 'w') as f:
                json.dump(weights_data, f)
        
        print(f"Models saved to {save_dir}/")
    
    def load_model(self, save_dir='./saved_models'):
        import os
        prefix = f"{save_dir}/{self.gender}"
        
        self.scaler   = joblib.load(f"{prefix}_scaler.pkl")
        self.encoders = joblib.load(f"{prefix}_encoders.pkl")
        
        for target in self.targets:
            rf  = joblib.load(f"{prefix}_{target}_rf.pkl")
            xgb_m = joblib.load(f"{prefix}_{target}_xgb.pkl")
            nn  = keras.models.load_model(f"{prefix}_{target}_nn.keras")
            with open(f"{prefix}_{target}_meta.json") as f:
                meta = json.load(f)
            self.models[target] = {
                'rf': rf, 'xgb': xgb_m, 'nn': nn,
                'weights': tuple(meta['weights']),
                'accuracy': meta['accuracy']
            }
        print(f"Models loaded from {save_dir}/")
