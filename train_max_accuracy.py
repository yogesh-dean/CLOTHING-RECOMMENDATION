import os
import sys
import datetime
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers

# =========================================================
# STABILITY & LOGGING SETTINGS
# =========================================================
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"
os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0" 

LOG_FILE = "train_max_acc_log.txt"

def log_message(msg):
    timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    formatted_msg = f"[{timestamp}] {msg}"
    print(formatted_msg)
    with open(LOG_FILE, "a", encoding="utf-8") as f:
        f.write(formatted_msg + "\n")

if os.path.exists(LOG_FILE):
    os.remove(LOG_FILE)

log_message("Starting MAX ACCURACY training script...")

# =========================================================
# PREVENT OVERHEATING: Limit CPU Cores
# =========================================================
# This limits TensorFlow to only use 2 CPU cores instead of 100% of your laptop's CPU.
# Training will be slightly slower, but your laptop will stay cool.
tf.config.threading.set_inter_op_parallelism_threads(1)
tf.config.threading.set_intra_op_parallelism_threads(2)

# =========================================================
# PATHS & PARAMETERS
# =========================================================
TRAIN_DIR = r"D:\ML_Project\data\train"
VAL_DIR   = r"D:\ML_Project\data\val"
IMG_SIZE = 224  
BATCH_SIZE = 16 
EPOCHS_HEAD = 5  
EPOCHS_FINE = 15 
AUTOTUNE = tf.data.AUTOTUNE

# =========================================================
# DATA LOAD
# =========================================================
try:
    log_message("Loading datasets...")
    train_ds = tf.keras.utils.image_dataset_from_directory(
        TRAIN_DIR, image_size=(IMG_SIZE, IMG_SIZE), batch_size=BATCH_SIZE, shuffle=True
    )
    val_ds = tf.keras.utils.image_dataset_from_directory(
        VAL_DIR, image_size=(IMG_SIZE, IMG_SIZE), batch_size=BATCH_SIZE, shuffle=False
    )
    class_names = train_ds.class_names
    NUM_CLASSES = len(class_names)
    log_message(f"Classes: {class_names}")

    train_ds = train_ds.cache().shuffle(1000).prefetch(AUTOTUNE)
    val_ds = val_ds.cache().prefetch(AUTOTUNE)

except Exception as e:
    log_message(f"CRITICAL ERROR during data load: {str(e)}")
    sys.exit(1)

# =========================================================
# AUGMENTATION
# =========================================================
# IMPORTANT: No brightness or contrast augmentation!
data_augmentation = keras.Sequential([
    layers.RandomFlip("horizontal"),
    layers.RandomRotation(0.15),
    layers.RandomZoom(0.15),
])

# =========================================================
# MODEL SETUP (EfficientNetB3)
# =========================================================
log_message("Initializing EfficientNetB3 base model...")
base_model = keras.applications.EfficientNetB3(
    include_top=False,
    weights="imagenet",
    input_shape=(IMG_SIZE, IMG_SIZE, 3)
)
base_model.trainable = False # Freeze base model initially

inputs = keras.Input(shape=(IMG_SIZE, IMG_SIZE, 3))
x = data_augmentation(inputs)
x = keras.applications.efficientnet.preprocess_input(x)
x = base_model(x, training=False)
x = layers.GlobalAveragePooling2D()(x)
x = layers.BatchNormalization()(x)
x = layers.Dropout(0.5)(x) # Heavy dropout for better generalization
outputs = layers.Dense(NUM_CLASSES, activation="softmax")(x)

model = keras.Model(inputs, outputs)

# =========================================================
# CALLBACKS 
# =========================================================
class FileLogger(keras.callbacks.Callback):
    def on_epoch_end(self, epoch, logs=None):
        logs = logs or {}
        msg = f"Epoch {epoch+1} - loss: {logs.get('loss'):.4f} - acc: {logs.get('accuracy'):.4f} - val_loss: {logs.get('val_loss'):.4f} - val_acc: {logs.get('val_accuracy'):.4f}"
        log_message(msg)

callbacks = [
    keras.callbacks.ModelCheckpoint(
        "best_max_acc_model.keras",
        monitor="val_accuracy",
        save_best_only=True,
        mode="max"
    ),
    keras.callbacks.ReduceLROnPlateau(
        factor=0.2,
        patience=2,
        min_lr=1e-6,
        verbose=1
    ),
    keras.callbacks.EarlyStopping(
        patience=5,
        restore_best_weights=True,
        verbose=1
    ),
    FileLogger()
]

# =========================================================
# TRAINING PHASE 1: Train Head Only
# =========================================================
try:
    log_message("--- PHASE 1: Training Head (Frozen Base) ---")
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=1e-3),
        loss='sparse_categorical_crossentropy',
        metrics=["accuracy"]
    )

    model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=EPOCHS_HEAD,
        callbacks=callbacks,
        verbose=1
    )

    # =========================================================
    # TRAINING PHASE 2: Fine-Tuning 
    # =========================================================
    log_message("--- PHASE 2: Fine-Tuning (Unfrozen Base, Frozen BN) ---")
    
    # Unfreeze the base model
    base_model.trainable = True
    
    # IMPORTANT: Re-freeze BatchNormalization layers!
    for layer in base_model.layers:
        if isinstance(layer, keras.layers.BatchNormalization):
            layer.trainable = False

    # Compile with a much lower learning rate for fine-tuning
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=1e-4), 
        loss='sparse_categorical_crossentropy',
        metrics=["accuracy"]
    )

    model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=EPOCHS_FINE,
        callbacks=callbacks,
        verbose=1
    )

    model.save("final_max_acc_model.keras")
    log_message("Training Completed Successfully. Check 'best_max_acc_model.keras' for best weights.")

except Exception as e:
    log_message(f"CRITICAL ERROR during training: {str(e)}")
    import traceback
    with open(LOG_FILE, "a") as f:
        traceback.print_exc(file=f)
    sys.exit(1)
