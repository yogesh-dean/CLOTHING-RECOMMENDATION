import os
import numpy as np
import tensorflow as tf
from tensorflow import keras

# Set paths
MODEL_PATH = r"D:\ML_Project\best_max_acc_model.keras"
TEST_DIR=r"D:\ML_Project\test"
# Get class names
# We hardcode these so the script doesn't need to look at the training directory anymore!
class_names = ['Deep_Brown', 'Deep_Intense', 'Dusky', 'Fair', 'Wheatish']
print("Class Names:", class_names)

# Load the saved model
try:
    print(f"Loading model from {MODEL_PATH}...")
    model = keras.models.load_model(MODEL_PATH)
    print("Model loaded successfully.")
except Exception as e:
    print(f"Error loading model: {e}")
    exit(1)

IMG_SIZE = 224

print("\n--- Predictions ---")
# Process test images
for img_name in sorted(os.listdir(TEST_DIR)):
    img_path = os.path.join(TEST_DIR, img_name)
    if not os.path.isfile(img_path) or not img_name.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')):
        continue
        
    try:
        # Load and preprocess image
        img = keras.utils.load_img(img_path, target_size=(IMG_SIZE, IMG_SIZE))
        img_array = keras.utils.img_to_array(img)
        img_array = tf.expand_dims(img_array, 0)
        
        # Predict
        predictions = model.predict(img_array, verbose=0)
        
        probabilities = predictions[0]
        predicted_idx = np.argmax(probabilities)
        predicted_class = class_names[predicted_idx]
        confidence = 100 * np.max(probabilities)
        
        print(f"Image: {img_name:<15} | Predicted: {predicted_class:<15} | Confidence: {confidence:.2f}%")
        
        # Also show top 2 predictions for more context
        top2 = np.argsort(probabilities)[-2:][::-1]
        print(f"    Top 2: 1. {class_names[top2[0]]} ({probabilities[top2[0]]*100:.2f}%) "
              f"2. {class_names[top2[1]]} ({probabilities[top2[1]]*100:.2f}%)")
        print("-" * 60)
    except Exception as e:
        print(f"Error predicting {img_name}: {e}")
