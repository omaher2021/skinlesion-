import os
import json
import joblib
import numpy as np
import pandas as pd
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
import io
import tensorflow as tf

# Import our custom preprocessing
from preprocessing import preprocess_input_data

app = Flask(__name__)
CORS(app)  # Enable CORS for communication with React frontend

# --- Configuration ---
MODEL_DIR = os.path.join(os.path.dirname(__file__), "models")
TABULAR_MODEL_PATH = os.path.join(MODEL_DIR, "skin_cancer_tabular_pipeline.pkl")
IMAGE_MODEL_PATH = os.path.join(MODEL_DIR, "skin_lesion_model_enhanced.keras")
CLASS_MAPPING_PATH = os.path.join(MODEL_DIR, "class_mapping.json")

# --- Global Variables for Models ---
tabular_model = None
image_model = None
class_mapping = None
class_names = []

def load_models():
    """Load models and mappings on startup."""
    global tabular_model, image_model, class_mapping, class_names
    
    print("Loading Tabular Model...")
    try:
        tabular_model = joblib.load(TABULAR_MODEL_PATH)
        print("Tabular Model loaded successfully.")
    except Exception as e:
        print(f"Error loading Tabular Model: {e}")

    print("Loading Image Model...")
    try:
        # Load Keras model with compile=False to avoid needing custom Loss/Optimizer classes
        image_model = tf.keras.models.load_model(IMAGE_MODEL_PATH, compile=False)
        print("Image Model loaded successfully.")
    except Exception as e:
        print(f"Error loading Image Model: {e}")

    print("Loading Class Mapping...")
    try:
        with open(CLASS_MAPPING_PATH, "r") as f:
            mapping_data = json.load(f)
            # Use the provided class_names list which is already sorted
            class_names = mapping_data.get("class_names", [])
            
            # Fallback if class_names missing but index_to_class exists
            if not class_names and "index_to_class" in mapping_data:
                 class_names = [mapping_data["index_to_class"][str(i)] for i in range(len(mapping_data["index_to_class"]))]
                 
        print(f"Class Mapping loaded: {class_names}")
    except Exception as e:
        print(f"Error loading Class Mapping: {e}")
        # Fallback if file missing
        class_names = ['ACK', 'BCC', 'MEL', 'NEV', 'SCC', 'SEK']
        print(f"Using default class names: {class_names}")

# Load models immediately
load_models()

def prepare_image(image_bytes):
    """Resize and preprocess image for the model."""
    try:
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        img = img.resize((224, 224))  # Standard size for EfficientNet
        img_array = np.array(img)
        img_array = np.expand_dims(img_array, axis=0) # (1, 224, 224, 3)
        return img_array
    except Exception as e:
        print(f"Error processing image: {e}")
        return None

@app.route("/health", methods=["GET"])
def health_check():
    return jsonify({"status": "ok", "models_loaded": {
        "tabular": tabular_model is not None,
        "image": image_model is not None
    }})

@app.route("/predict", methods=["POST"])
def predict():
    if not tabular_model or not image_model:
        return jsonify({"error": "Models not loaded correctly"}), 500

    try:
        # 1. Parse Data
        # Flask handles multipart/form-data. 
        # 'data' field will contain the JSON string of patient features
        # 'image' field will contain the file
        
        if 'data' not in request.form:
             return jsonify({"error": "Missing patient data (JSON string in 'data' field)"}), 400
        
        patient_data = json.loads(request.form['data'])
        
        # 2. Tabular Prediction
        df = preprocess_input_data(patient_data)
        
        # Get probability distribution
        # The pipeline likely has a 'predict_proba' method
        tab_probs = tabular_model.predict_proba(df)[0]
        
        # 3. Image Prediction
        img_probs = None
        if 'image' in request.files:
            file = request.files['image']
            img_array = prepare_image(file.read())
            if img_array is not None:
                img_probs = image_model.predict(img_array)[0]
        
        # 4. Combine Predictions (Simple Average Ensemble)
        # If image is missing, rely on tabular. If tabular fails (?), rely on image.
        
        if img_probs is not None:
            # Ensemble: 0.5 * Tabular + 0.5 * Image
            # (Adjust weights if one model is known to be much better)
            final_probs = (tab_probs + img_probs) / 2.0
        else:
            final_probs = tab_probs
            
        # 5. Formulate Result
        max_idx = np.argmax(final_probs)
        predicted_class = class_names[max_idx]
        confidence = float(final_probs[max_idx])
        
        result_dict = {
            class_name: float(prob) 
            for class_name, prob in zip(class_names, final_probs)
        }
        
        return jsonify({
            "diagnosis": predicted_class,
            "confidence": confidence,
            "probabilities": result_dict,
            "details": {
                "tabular_probs": {k: float(v) for k, v in zip(class_names, tab_probs)},
                "image_probs": {k: float(v) for k, v in zip(class_names, img_probs)} if img_probs is not None else None
            }
        })

    except Exception as e:
        print(f"Prediction Error: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=8000)
