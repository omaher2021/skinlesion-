import pandas as pd
import numpy as np

# Constants from the notebook
BINARY_SYMPTOMS = ["itch", "hurt", "bleed", "changed", "grew"]
IQR_COLUMNS = ["age", "diameter_1", "diameter_2", "diameter_mean", 
               "diameter_ratio", "lesion_area"]

NUMERICAL_FEATURES = [
    "age", "diameter_1", "diameter_2",
    "diameter_mean", "diameter_ratio",
    "lesion_area", "symptom_score", "family_risk"
]

BINARY_FEATURES = [
    "smoke", "drink", "pesticide",
    "skin_cancer_history", "cancer_history",
    "has_piped_water", "has_sewage_system",
    "itch", "grew", "hurt", "changed", "bleed", "biopsed"
]

ORDINAL_FEATURES = ["fitspatrick", "elevation"]

CATEGORICAL_FEATURES = [
    "gender", "region",
    "background_father", "background_mother"
]

ALL_CATEGORICAL_COLS = (
    CATEGORICAL_FEATURES +
    ORDINAL_FEATURES
)

def normalize_binary_columns(df, binary_cols):
    df = df.copy()

    mapping = {
        "Yes": 1, "No": 0,
        "yes": 1, "no": 0,
        "Y": 1, "N": 0,
        "True": 1, "False": 0,
        True: 1, False: 0
    }

    for col in binary_cols:
        if col in df.columns:
            df[col] = (
                df[col]
                .replace(mapping)
                .apply(pd.to_numeric, errors="coerce")
                .fillna(0)
                .astype(int)
            )

    return df

def feature_engineering(df):
    df = df.copy()

    # Ensure all required binary columns exist with default value 0
    # This handles cases where the input doesn't provide all fields
    all_binary_cols = BINARY_SYMPTOMS + ["skin_cancer_history", "cancer_history"]
    for col in all_binary_cols:
        if col not in df.columns:
            df[col] = 0

    # Normalize binary columns FIRST
    # In the notebook, normalize_binary_columns is called with BINARY_SYMPTOMS + ["skin_cancer_history", "cancer_history"]
    # inside feature_engineering. 
    # However, to be safe and consistent with the pipeline that likely expects ALL binary columns to be numeric
    # if they are used in mathematical operations (like family_risk), we should ensure they are handled.
    # The notebook specifically normalizes these subsets inside feature_engineering before creating derived features.
    
    cols_to_normalize = BINARY_SYMPTOMS + ["skin_cancer_history", "cancer_history"]
    df = normalize_binary_columns(df, cols_to_normalize)

    # Ensure diameter columns exist with default NaN (to be imputed by pipeline)
    if "diameter_1" not in df.columns:
        df["diameter_1"] = np.nan
    if "diameter_2" not in df.columns:
        df["diameter_2"] = np.nan

    # Numerical features
    df["diameter_1"] = pd.to_numeric(df["diameter_1"], errors="coerce")
    df["diameter_2"] = pd.to_numeric(df["diameter_2"], errors="coerce")

    # Derived numerical features
    # df["diameter_mean"] = (df["diameter_1"] + df["diameter_2"]) / 2
    # The notebook code used this, but we should handle potential NaNs safely if needed, 
    # though the pipeline imputes later.
    df["diameter_mean"] = (df["diameter_1"] + df["diameter_2"]) / 2
    
    # df["diameter_ratio"] = df["diameter_1"] / (df["diameter_2"] + 1e-6)
    df["diameter_ratio"] = df["diameter_1"] / (df["diameter_2"] + 1e-6)
    
    # df["lesion_area"] = df["diameter_1"] * df["diameter_2"]
    df["lesion_area"] = df["diameter_1"] * df["diameter_2"]

    # Symptom score - safely sum only existing columns
    existing_symptoms = [col for col in BINARY_SYMPTOMS if col in df.columns]
    df["symptom_score"] = df[existing_symptoms].sum(axis=1) if existing_symptoms else 0

    # Family risk - safely handle missing columns
    skin_cancer_hist = df["skin_cancer_history"] if "skin_cancer_history" in df.columns else 0
    cancer_hist = df["cancer_history"] if "cancer_history" in df.columns else 0
    df["family_risk"] = skin_cancer_hist + cancer_hist

    return df

def iqr_clip(df, columns):
    """
    Clip outliers using Interquartile Range (IQR) method.
    Extreme values are clipped to [Q1 - 1.5*IQR, Q3 + 1.5*IQR]
    
    NOTE: In a production inference setting, we should ideally use the Q1/Q3/IQR 
    values from the TRAINING set, not the single sample or batch being predicted.
    However, extracting those exact stats from the tabular pipeline object (SimpleImputer -> StandardScaler)
    might be tricky if they aren't explicitly saved. 
    
    The notebook applies `iqr_clip` dynamically to X_train, X_val, X_test separately *before* the pipeline.
    This implies it's a data cleaning step.
    For inference on a SINGLE input, IQR clipping based on that single input is meaningless (it has no distribution).
    
    Strategy:
    1. Skip IQR clipping for single-sample inference since we don't have the training distribution statistics handy 
       in the provided snippet. The robust scaler or standard scaler in the pipeline might handle some scaling.
    2. OR, use hardcoded reasonable bounds if known.
    
    Given the prompt doesn't strictly provide the Training Set stats export, and clipping a single value isn't possible 
    without reference stats, I will OMIT iqr_clip for inference or perform a no-op, 
    assuming the trained model is robust enough or that extreme outliers won't be input by the user.
    
    If strict adherence is required, we'd need the bounds.
    For now, I'll include the function but maybe not apply it or apply it if I had the bounds. 
    Actually, let's look at the notebook outputs.
    The notebook prints:
      age: clipped to [19.50, 103.50]
      diameter_1: clipped to [-5.00, 27.00]
      diameter_2: clipped to [-2.50, 17.50]
      ...
    I can HARDCODE these bounds from the notebook output for the Training Set!
    """
    df = df.copy()
    
    # Hardcoded bounds from the notebook's "Applying IQR Clipping to Training Set" output
    # This ensures inference data is treated similarly to how training data was cleaned.
    bounds = {
        "age": (19.50, 103.50),
        "diameter_1": (-5.00, 27.00),
        "diameter_2": (-2.50, 17.50),
        "diameter_mean": (-3.75, 22.25),
        "diameter_ratio": (0.53, 2.08),
        "lesion_area": (-135.00, 321.00)
    }

    for col in columns:
        if col in df.columns and col in bounds:
            lower, upper = bounds[col]
            df[col] = df[col].clip(lower=lower, upper=upper)
            
    return df

def sanitize_categorical_columns(df, categorical_cols):
    df = df.copy()

    for col in categorical_cols:
        if col in df.columns:
            # The notebook replaces "True" -> "Yes", "False" -> "No" stringified booleans
            df[col] = (
                df[col]
                .astype(str)
                .replace({"True": "Yes", "False": "No", "true": "Yes", "false": "No"})
            )

    return df

def preprocess_input_data(input_dict):
    """
    Main entry point to preprocess a single dictionary of input data
    into a DataFrame ready for the model pipeline.
    """
    # 1. Convert dict to DataFrame
    df = pd.DataFrame([input_dict])
    
    # 2. Ensure all expected columns exist with appropriate defaults
    # This prevents KeyError when the client doesn't send all fields
    
    # Binary features default to 0 (No)
    for col in BINARY_FEATURES:
        if col not in df.columns:
            df[col] = 0
    
    # Numerical features default to NaN (will be imputed by pipeline)
    base_numerical = ["age", "diameter_1", "diameter_2"]
    for col in base_numerical:
        if col not in df.columns:
            df[col] = np.nan
        else:
            # Convert to numeric - form data often comes as strings
            df[col] = pd.to_numeric(df[col], errors="coerce")
    
    # Categorical/Ordinal features default to appropriate values
    categorical_defaults = {
        "gender": "UNKNOWN",
        "region": "UNKNOWN", 
        "background_father": "UNKNOWN",
        "background_mother": "UNKNOWN",
        "fitspatrick": "UNKNOWN",
        "elevation": "UNKNOWN"
    }
    for col, default_val in categorical_defaults.items():
        if col not in df.columns:
            df[col] = default_val
    
    # 3. Normalize binaries (needed for feature engineering)
    # The feature_engineering function calls normalize_binary_columns internally
    # for specific columns used in calculation.
    
    # 4. Feature Engineering
    df = feature_engineering(df)
    
    # 5. Outlier Handling (IQR Clipping using training bounds)
    df = iqr_clip(df, IQR_COLUMNS)
    
    # 6. Sanitize Categorical Columns
    df = sanitize_categorical_columns(df, ALL_CATEGORICAL_COLS)
    
    # 7. Ensure all expected columns are present (fill missing binaries if any)
    # The pipeline handles missing values (SimpleImputer), but we should ensure correct types.
    # The `normalize_binary_columns` function already handles NaNs for the specific cols it touches.
    
    # For the full set of binary features (the pipeline expects these):
    remaining_binaries = [col for col in BINARY_FEATURES if col not in BINARY_SYMPTOMS + ["skin_cancer_history", "cancer_history"]]
    if remaining_binaries:
        df = normalize_binary_columns(df, remaining_binaries)
        
    return df
