#!/usr/bin/env python3
"""
Workout Split Recommender - Local Version
This script downloads the fitness exercises dataset and trains a workout split recommender model.
Run this script from the fitness-platform-ml-service/models directory.
"""

import os
import json
import sys
from pathlib import Path

# ========== STEP 1: Setup Kaggle Credentials ==========
print("=" * 50)
print("STEP 1: Setting up Kaggle API")
print("=" * 50)

# Load Kaggle credentials from secure file
credentials_path = Path('../kaggle_credentials.json')
if not credentials_path.exists():
    credentials_path = Path('kaggle_credentials.json')
if not credentials_path.exists():
    print("ERROR: kaggle_credentials.json not found!")
    print("Please create it with your Kaggle username and API key.")
    print('Format: {"username": "your_username", "key": "your_api_key"}')
    sys.exit(1)

# Read credentials
with open(credentials_path, 'r') as f:
    credentials = json.load(f)

# Validate credentials
if credentials.get('username') == 'YOUR_KAGGLE_USERNAME_HERE' or not credentials.get('username'):
    print("ERROR: Please update kaggle_credentials.json with your actual Kaggle username.")
    print("Get it from: https://www.kaggle.com/settings (Account tab)")
    sys.exit(1)

if not credentials.get('key'):
    print("ERROR: Kaggle API key is missing in kaggle_credentials.json")
    sys.exit(1)

# Create ~/.kaggle directory if it doesn't exist
kaggle_dir = Path.home() / '.kaggle'
kaggle_dir.mkdir(exist_ok=True)

# Write kaggle.json file
kaggle_json_path = kaggle_dir / 'kaggle.json'
with open(kaggle_json_path, 'w') as f:
    json.dump(credentials, f)

# Set proper permissions (Windows doesn't need chmod)
if os.name != 'nt':  # Not Windows
    os.chmod(kaggle_json_path, 0o600)

print(f"✅ Kaggle API configured successfully")
print(f"Username: {credentials['username']}")

# ========== STEP 2: Install Dependencies ==========
print("\n" + "=" * 50)
print("STEP 2: Checking Dependencies")
print("=" * 50)

required_packages = ['pandas', 'numpy', 'scikit-learn', 'tensorflow', 'matplotlib', 'seaborn', 'kaggle']
for pkg in required_packages:
    try:
        __import__(pkg.replace('-', '_'))
        print(f"✅ {pkg} installed")
    except ImportError:
        print(f"Installing {pkg}...")
        os.system(f'pip install {pkg}')

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import classification_report, confusion_matrix
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers
import pickle

# ========== STEP 3: Download Dataset ==========
print("\n" + "=" * 50)
print("STEP 3: Downloading Fitness Exercises Dataset")
print("=" * 50)

# Download dataset
print("\n📥 Downloading fitness exercises dataset...")
os.system('kaggle datasets download -d edoardoba/fitness-exercises-with-animations --force')

# Unzip the dataset
print("\n📦 Extracting dataset...")
import zipfile
zip_file_name = 'fitness-exercises-with-animations.zip'
if os.path.exists(zip_file_name):
    with zipfile.ZipFile(zip_file_name, 'r') as zip_ref:
        zip_ref.extractall('.')
        print("Contents extracted:")
        for file_info in zip_ref.infolist():
            print(f"  - {file_info.filename}")
else:
    print(f"ERROR: {zip_file_name} not found!")
    sys.exit(1)

# ========== STEP 4: Load Data ==========
print("\n" + "=" * 50)
print("STEP 4: Loading Data")
print("=" * 50)

# Find the exercises file
data_file = None
for fname in ['fitness_exercises.csv', 'exercises.csv']:
    if os.path.exists(fname):
        data_file = fname
        break

if data_file is None:
    print("ERROR: Could not find exercises data file!")
    sys.exit(1)

exercises_df = pd.read_csv(data_file)
print(f"✅ Loaded {data_file}")
print(f"Dataset shape: {exercises_df.shape}")
print(f"\nColumns: {exercises_df.columns.tolist()}")
print(f"\nFirst few rows:")
print(exercises_df.head())

print(f"\nExercise targets:")
print(exercises_df['target'].value_counts())

print(f"\nBody parts:")
print(exercises_df['bodyPart'].value_counts())

# ========== STEP 5: Data Preprocessing ==========
print("\n" + "=" * 50)
print("STEP 5: Data Preprocessing")
print("=" * 50)

# Encode categorical variables
le_bodypart = LabelEncoder()
le_equipment = LabelEncoder()
le_name = LabelEncoder()
le_target = LabelEncoder()

exercises_df['bodyPart_encoded'] = le_bodypart.fit_transform(exercises_df['bodyPart'])
exercises_df['equipment_encoded'] = le_equipment.fit_transform(exercises_df['equipment'])
exercises_df['name_encoded'] = le_name.fit_transform(exercises_df['name'])
exercises_df['target_encoded'] = le_target.fit_transform(exercises_df['target'])

print("Encoding mappings:")
print("BodyParts:", dict(zip(le_bodypart.classes_, le_bodypart.transform(le_bodypart.classes_))))
print("Equipment:", dict(zip(le_equipment.classes_, le_equipment.transform(le_equipment.classes_))))
print("Target:", dict(zip(le_target.classes_, le_target.transform(le_target.classes_))))

# ========== STEP 6: Create User Profiles (Synthetic) ==========
print("\n" + "=" * 50)
print("STEP 6: Creating User Profiles (Synthetic)")
print("=" * 50)

np.random.seed(42)
n_users = 1000

user_profiles = pd.DataFrame({
    'user_id': range(n_users),
    'age': np.random.randint(18, 65, n_users),
    'gender': np.random.choice(['MALE', 'FEMALE'], n_users),
    'weight': np.random.uniform(50, 120, n_users),
    'height': np.random.uniform(150, 200, n_users),
    'experience': np.random.choice(['BEGINNER', 'INTERMEDIATE', 'ADVANCED'], n_users),
    'goal': np.random.choice(['WEIGHT_LOSS', 'MUSCLE_GAIN', 'GENERAL_FITNESS'], n_users)
})

# Calculate BMI
user_profiles['bmi'] = user_profiles['weight'] / (user_profiles['height']/100)**2

# Encode user features
user_profiles['gender_encoded'] = LabelEncoder().fit_transform(user_profiles['gender'])
user_profiles['experience_encoded'] = LabelEncoder().fit_transform(user_profiles['experience'])
user_profiles['goal_encoded'] = LabelEncoder().fit_transform(user_profiles['goal'])

print(user_profiles.head())

# ========== STEP 7: Create Workout Split Targets (Rule-based) ==========
print("\n" + "=" * 50)
print("STEP 7: Creating Workout Split Targets")
print("=" * 50)

def assign_workout_split(row):
    """
    Assign workout split based on user profile
    0 = PUSH_PULL_LEGS (Advanced, Muscle Gain)
    1 = UPPER_LOWER (Intermediate)
    2 = FULL_BODY (Beginner or Weight Loss)
    3 = BRO_SPLIT (Advanced, Muscle Gain, Male)
    """
    if row['experience'] == 'BEGINNER':
        return 2  # FULL_BODY
    elif row['experience'] == 'INTERMEDIATE':
        if row['goal'] == 'WEIGHT_LOSS':
            return 2  # FULL_BODY (more frequent training)
        else:
            return 1  # UPPER_LOWER
    else:  # ADVANCED
        if row['goal'] == 'MUSCLE_GAIN' and row['gender'] == 'MALE':
            return np.random.choice([0, 3])  # PUSH_PULL_LEGS or BRO_SPLIT
        else:
            return 0  # PUSH_PULL_LEGS

user_profiles['workout_split'] = user_profiles.apply(assign_workout_split, axis=1)

split_names = ['PUSH_PULL_LEGS', 'UPPER_LOWER', 'FULL_BODY', 'BRO_SPLIT']
print("\nWorkout split distribution:")
print(user_profiles['workout_split'].value_counts())

# ========== STEP 8: Prepare Training Data ==========
print("\n" + "=" * 50)
print("STEP 8: Preparing Training Data")
print("=" * 50)

# Features: age, gender, bmi, experience, goal
feature_cols = ['age', 'gender_encoded', 'bmi', 'experience_encoded', 'goal_encoded']
X = user_profiles[feature_cols].values
y = user_profiles['workout_split'].values

# One-hot encode targets
y_categorical = keras.utils.to_categorical(y, num_classes=4)

# Train-test split
X_train, X_test, y_train, y_test = train_test_split(
    X, y_categorical, test_size=0.2, random_state=42, stratify=y
)

# Scale features
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

print(f"Training samples: {len(X_train)}")
print(f"Test samples: {len(X_test)}")
print(f"Feature shape: {X_train_scaled.shape}")

# ========== STEP 9: Build Neural Network ==========
print("\n" + "=" * 50)
print("STEP 9: Building Neural Network")
print("=" * 50)

model = keras.Sequential([
    layers.Dense(128, activation='relu', input_shape=(5,)),
    layers.BatchNormalization(),
    layers.Dropout(0.3),
    
    layers.Dense(64, activation='relu'),
    layers.BatchNormalization(),
    layers.Dropout(0.2),
    
    layers.Dense(32, activation='relu'),
    layers.Dropout(0.1),
    
    layers.Dense(4, activation='softmax')  # 4 workout splits
])

model.compile(
    optimizer='adam',
    loss='categorical_crossentropy',
    metrics=['accuracy']
)

model.summary()

# ========== STEP 10: Train Model ==========
print("\n" + "=" * 50)
print("STEP 10: Training Model")
print("=" * 50)

early_stopping = keras.callbacks.EarlyStopping(
    monitor='val_loss',
    patience=10,
    restore_best_weights=True
)

history = model.fit(
    X_train_scaled, y_train,
    validation_split=0.2,
    epochs=100,
    batch_size=32,
    callbacks=[early_stopping],
    verbose=1
)

# ========== STEP 11: Evaluate Model ==========
print("\n" + "=" * 50)
print("STEP 11: Evaluating Model")
print("=" * 50)

# Evaluate on test set
test_loss, test_acc = model.evaluate(X_test_scaled, y_test)
print(f"\nTest Accuracy: {test_acc:.4f}")

# Predictions
y_pred = model.predict(X_test_scaled)
y_pred_classes = np.argmax(y_pred, axis=1)
y_true_classes = np.argmax(y_test, axis=1)

# Classification report
print("\nClassification Report:")
print(classification_report(y_true_classes, y_pred_classes, target_names=split_names))

# Confusion Matrix
plt.figure(figsize=(10, 8))
cm = confusion_matrix(y_true_classes, y_pred_classes)
sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', 
            xticklabels=split_names, yticklabels=split_names)
plt.title('Confusion Matrix')
plt.ylabel('Actual')
plt.xlabel('Predicted')
plt.tight_layout()
plt.savefig('confusion_matrix.png')
print("\n✅ Saved confusion_matrix.png")

# Training History
plt.figure(figsize=(12, 4))

plt.subplot(1, 2, 1)
plt.plot(history.history['loss'], label='Training Loss')
plt.plot(history.history['val_loss'], label='Validation Loss')
plt.title('Model Loss')
plt.xlabel('Epoch')
plt.ylabel('Loss')
plt.legend()

plt.subplot(1, 2, 2)
plt.plot(history.history['accuracy'], label='Training Accuracy')
plt.plot(history.history['val_accuracy'], label='Validation Accuracy')
plt.title('Model Accuracy')
plt.xlabel('Epoch')
plt.ylabel('Accuracy')
plt.legend()

plt.tight_layout()
plt.savefig('training_history.png')
print("✅ Saved training_history.png")

# ========== STEP 12: Save Model & Artifacts ==========
print("\n" + "=" * 50)
print("STEP 12: Saving Model & Artifacts")
print("=" * 50)

# Save model
model.save('workout_split_model.h5')
print("✅ Model saved as workout_split_model.h5")

# Save scaler
with open('scaler.pkl', 'wb') as f:
    pickle.dump(scaler, f)
print("✅ Scaler saved as scaler.pkl")

# Save label encoders
encoders = {
    'split_names': split_names,
    'gender_mapping': {'MALE': 0, 'FEMALE': 1},
    'experience_mapping': {'BEGINNER': 0, 'INTERMEDIATE': 1, 'ADVANCED': 2},
    'goal_mapping': {'WEIGHT_LOSS': 0, 'MUSCLE_GAIN': 1, 'GENERAL_FITNESS': 2}
}

with open('encoders.pkl', 'wb') as f:
    pickle.dump(encoders, f)
print("✅ Encoders saved as encoders.pkl")

# Save exercises dataset
exercises_df.to_csv('exercises_cleaned.csv', index=False)
print("✅ Exercises database saved as exercises_cleaned.csv")

# ========== STEP 13: Test Predictions ==========
print("\n" + "=" * 50)
print("STEP 13: Testing Predictions")
print("=" * 50)

# Test with example user
test_user = np.array([[25, 0, 23.5, 1, 1]])  # age=25, male, bmi=23.5, intermediate, muscle_gain
test_user_scaled = scaler.transform(test_user)
prediction = model.predict(test_user_scaled)

print("\nTest Prediction:")
print(f"User: 25yo Male, BMI 23.5, Intermediate, Muscle Gain")
print(f"Recommended Split: {split_names[np.argmax(prediction)]}")
print(f"Confidence: {np.max(prediction):.2%}")
print("\nAll probabilities:")
for i, split in enumerate(split_names):
    print(f"  {split}: {prediction[0][i]:.2%}")

print("\n" + "=" * 50)
print("✅ All files saved! Ready for Spring Boot integration.")
print("=" * 50)
print("\nSaved files:")
print("  - workout_split_model.h5")
print("  - scaler.pkl")
print("  - encoders.pkl")
print("  - exercises_cleaned.csv")
print("  - confusion_matrix.png")
print("  - training_history.png")
