# app.py
"""
Unified End-to-End Pipeline:
1. Skin Tone Classification (EfficientNetB3)
2. Body Ratio Extraction (MediaPipe)
3. Outfit Recommendation Ensemble (RF + XGB + NN)
"""

import sys
import os
import io

# Add BodyMeasurements folder to path so we can import its modules
sys.path.append(os.path.join(os.path.dirname(__file__), "BodyMeasurements"))

from detection_module import BodyMeasurementExtractor
from recommendation_model import ClothingRecommendationTrainer

import numpy as np
import tensorflow as tf
from tensorflow import keras
from fastapi import FastAPI, File, UploadFile, Form
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

# ==========================================
# 1. INITIALIZE GLOBAL MODELS
# ==========================================

# Skin Tone Model
SKIN_CLASS_NAMES = ['Deep_Brown', 'Deep_Intense', 'Dusky', 'Fair', 'Wheatish']
SKIN_MODEL_PATH = os.path.join(os.path.dirname(__file__), "best_max_acc_model.keras")

try:
    print(f"Loading Skin Tone Model from {SKIN_MODEL_PATH}...")
    skin_tone_model = keras.models.load_model(SKIN_MODEL_PATH)
    print("Skin Tone Model loaded successfully.")
except Exception as e:
    print(f"Error loading Skin Tone model: {e}")
    skin_tone_model = None

# ==========================================
# 2. LOGIC FUNCTIONS
# ==========================================

def extract_skin_tone(image_bytes):
    if skin_tone_model is None:
        return "Model Unavailable", 0.0
        
    IMG_SIZE = 224
    img_tensor = tf.io.decode_image(image_bytes, channels=3)
    img_tensor = tf.image.resize(img_tensor, [IMG_SIZE, IMG_SIZE])
    img_array  = tf.expand_dims(img_tensor, 0)
    
    predictions = skin_tone_model.predict(img_array, verbose=0)[0]
    predicted_idx = np.argmax(predictions)
    skin_tone = SKIN_CLASS_NAMES[predicted_idx]
    confidence = float(np.max(predictions))
    
    return skin_tone, confidence

def get_style_tips(height_category, gender, skin_tone):
    """Evidence-based styling tips by height and customized colors by skin tone."""
    tips = {
        'female': {
            'Petite':  "Elongate your silhouette with monochromatic outfits, V-necks, and high-waisted styles. CropTops with high-waist bottoms are your best friend. Avoid oversized and maxi lengths.",
            'Average': "You have the most flexibility! Most cuts and lengths work for you. Experiment with layering, belted styles, and mixed proportions.",
            'Tall':    "Own your height! Maxi dresses, wide-leg pants, and long tunics look stunning. You can carry bold patterns, horizontal stripes, and structured necklines effortlessly."
        },
        'male': {
            'Petite':  "Wear slim or tapered fits to elongate your frame. V-necks add length to your torso. Avoid oversized or dropped-shoulder styles. Tapered or slim pants make legs look longer.",
            'Average': "Most silhouettes work well for you. Regular and slim fits are your sweet spot. Experiment with structured shirts and straight-leg trousers.",
            'Tall':    "Use your height as an advantage. Relaxed and straight cuts fill your frame naturally. Polo and Henley necklines, wide-leg chinos, and layered outfits look great on taller builds."
        }
    }
    
    color_palettes = {
        'Fair': "Best colors for Fair skin: Emerald green, navy blue, soft pastels, jewel tones. Avoid harsh white and pale yellow.",
        'Wheatish': "Best colors for Wheatish skin: Earthy tones (olive, mustard, terracotta), rich reds, and warm whites.",
        'Dusky': "Best colors for Dusky skin: Bright jewel tones, magenta, cobalt blue, and crisp white. Avoid muddy grays.",
        'Deep_Brown': "Best colors for Deep Brown skin: Pastel shades, bright white, vibrant yellow, coral, and deep purple.",
        'Deep_Intense': "Best colors for Deep Intense skin: Rich contrasting colors like bright red, vivid blue, stark white, and metallic golds."
    }
    
    base_tip = tips.get(gender, {}).get(height_category, "")
    color_tip = color_palettes.get(skin_tone, "")
    
    return f"{base_tip} {color_tip}"

def predict_from_image(image_bytes, gender: str):
    """ Complete inference pipeline combining Skin Tone + Body Ratios + Recommendations """
    
    # 1. Skin Tone Classification
    skin_tone, st_confidence = extract_skin_tone(image_bytes)
    
    # 2. Body Ratio Extraction
    extractor = BodyMeasurementExtractor()
    ratios = extractor.extract_landmarks(image_bytes)
    height_category = extractor.classify_height_category(ratios)
    
    # 3. Clothing Recommendations
    model_dir = os.path.join(os.path.dirname(__file__), "BodyMeasurements", "saved_models")
    trainer = ClothingRecommendationTrainer(gender=gender)
    trainer.load_model(model_dir)
    recommendations = trainer.predict(ratios)
    
    # 4. Format Unified Output
    output = {
        'facial_features': {
            'skin_tone': skin_tone,
            'confidence': f"{st_confidence:.0%}"
        },
        'body_features': {
            'height_category': height_category,
            'body_ratios': ratios
        },
        'recommendations': {},
        'expert_style_tips': get_style_tips(height_category, gender, skin_tone)
    }
    
    for target, rec in recommendations.items():
        output['recommendations'][target] = {
            'best_match': rec['top_pick'],
            'confidence': f"{rec['confidence']:.0%}",
            'alternatives': [f"{a['label']} ({a['confidence']:.0%})" for a in rec['alternatives']]
        }
    
    return output

# ==========================================
# 3. FASTAPI SERVER SETUP
# ==========================================

app = FastAPI(title="Unified AI Wardrobe API", version="2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/recommend")
async def recommend(
    image: UploadFile = File(...),
    gender: str = Form(..., description="'male' or 'female'")
):
    """ Upload a full-body image and get skin tone analysis + clothing recommendations. """
    if gender not in ['male', 'female']:
        return JSONResponse({"error": "gender must be 'male' or 'female'"}, status_code=400)
    
    image_bytes = await image.read()
    
    try:
        result = predict_from_image(image_bytes, gender)
        return JSONResponse(result)
    except ValueError as e:
        return JSONResponse({"error": str(e)}, status_code=422)
    except Exception as e:
        import traceback
        traceback.print_exc()
        return JSONResponse({"error": f"Processing failed: {str(e)}"}, status_code=500)

from fastapi.responses import JSONResponse, RedirectResponse

@app.get("/")
def read_root():
    # Redirect root to the automatic documentation page
    return RedirectResponse(url="/docs")

@app.get("/health")
def health():
    return {"status": "ok", "skin_tone_model_loaded": skin_tone_model is not None}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
