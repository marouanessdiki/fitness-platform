#!/usr/bin/env python3
"""
Nutrition Calculator - Local Version
This script downloads the food nutrition dataset and creates a nutrition calculator.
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

# ========== STEP 2: Download Dataset ==========
print("\n" + "=" * 50)
print("STEP 2: Downloading Food Nutrition Dataset")
print("=" * 50)

# Install kaggle if needed
try:
    import kaggle
except ImportError:
    print("Installing kaggle package...")
    os.system('pip install kaggle')
    import kaggle

# Download dataset
print("\n📥 Downloading food nutrition dataset...")
os.system('kaggle datasets download -d shrutisaxena/food-nutrition-dataset --force')

# Unzip the dataset
print("\n📦 Extracting dataset...")
import zipfile
zip_file_name = 'food-nutrition-dataset.zip'
if os.path.exists(zip_file_name):
    with zipfile.ZipFile(zip_file_name, 'r') as zip_ref:
        zip_ref.extractall('.')
        print("Contents extracted:")
        for file_info in zip_ref.infolist():
            print(f"  - {file_info.filename}")
else:
    print(f"ERROR: {zip_file_name} not found!")
    sys.exit(1)

# ========== STEP 3: Load and Process Data ==========
print("\n" + "=" * 50)
print("STEP 3: Loading Nutrition Data")
print("=" * 50)

import pandas as pd
import numpy as np

# Try to load the dataset
data_file = None
for fname in ['food.csv', 'nutrition.csv', 'food1.csv']:
    if os.path.exists(fname):
        data_file = fname
        break

if data_file is None:
    print("ERROR: Could not find nutrition data file!")
    sys.exit(1)

nutrition_df = pd.read_csv(data_file)
print(f"✅ Loaded {data_file}")
print(f"Dataset shape: {nutrition_df.shape}")
print(f"\nColumns: {nutrition_df.columns.tolist()}")
print(nutrition_df.head())

# ========== STEP 4: Create Nutrition Calculator ==========
print("\n" + "=" * 50)
print("STEP 4: Creating Nutrition Calculator")
print("=" * 50)

class NutritionCalculator:
    def __init__(self, nutrition_db):
        self.nutrition_db = nutrition_db
        
        # Detect column names
        self.protein_col = 'Data.Protein' if 'Data.Protein' in nutrition_db.columns else 'Protein'
        self.calories_col = 'Data.Kilocalories' if 'Data.Kilocalories' in nutrition_db.columns else 'Calories'
        self.carbs_col = 'Data.Carbohydrate' if 'Data.Carbohydrate' in nutrition_db.columns else 'Carbohydrate'
        self.fat_col = 'Data.Fat.Total Lipid' if 'Data.Fat.Total Lipid' in nutrition_db.columns else 'Fat'
        
    def calculate_tdee(self, age, gender, weight, height, activity_level):
        """Calculate Total Daily Energy Expenditure"""
        # Mifflin-St Jeor Equation (more accurate than Harris-Benedict)
        if gender == 'MALE':
            bmr = 10 * weight + 6.25 * height - 5 * age + 5
        else:
            bmr = 10 * weight + 6.25 * height - 5 * age - 161
        
        activity_multipliers = {
            'BEGINNER': 1.375,      # Light exercise 1-3 days/week
            'INTERMEDIATE': 1.55,   # Moderate exercise 3-5 days/week
            'ADVANCED': 1.725       # Heavy exercise 6-7 days/week
        }
        
        tdee = bmr * activity_multipliers.get(activity_level, 1.55)
        return round(tdee)
    
    def calculate_macros(self, tdee, goal, weight):
        """Calculate protein, carbs, fats based on goal"""
        
        # Calorie adjustments
        goal_adjustments = {
            'WEIGHT_LOSS': -500,      # 500 cal deficit
            'MUSCLE_GAIN': 300,       # 300 cal surplus
            'GENERAL_FITNESS': 0      # Maintenance
        }
        
        target_calories = tdee + goal_adjustments.get(goal, 0)
        
        # Protein: 1.6-2.2g per kg body weight
        if goal == 'MUSCLE_GAIN':
            protein_g = weight * 2.2
        elif goal == 'WEIGHT_LOSS':
            protein_g = weight * 2.0  # Higher protein preserves muscle
        else:
            protein_g = weight * 1.6
        
        protein_calories = protein_g * 4
        
        # Fats: 20-30% of total calories
        fat_percentage = 0.25
        fat_calories = target_calories * fat_percentage
        fat_g = fat_calories / 9
        
        # Carbs: Remaining calories
        carb_calories = target_calories - protein_calories - fat_calories
        carb_g = carb_calories / 4
        
        return {
            'calories': round(target_calories),
            'protein_g': round(protein_g, 1),
            'carbs_g': round(carb_g, 1),
            'fats_g': round(fat_g, 1),
            'protein_calories': round(protein_calories),
            'carb_calories': round(carb_calories),
            'fat_calories': round(fat_calories)
        }
    
    def recommend_meals(self, target_calories, target_protein):
        """Recommend meals from database based on targets"""
        # Filter high-protein foods
        high_protein = self.nutrition_db[
            self.nutrition_db[self.protein_col] > 15
        ].sample(min(5, len(self.nutrition_db[self.nutrition_db[self.protein_col] > 15])))
        
        return high_protein[['Description', self.calories_col, self.protein_col, self.carbs_col, self.fat_col]]

# Create calculator instance
calc = NutritionCalculator(nutrition_df)
print("✅ NutritionCalculator created")

# ========== STEP 5: Test Calculator ==========
print("\n" + "=" * 50)
print("STEP 5: Testing Calculator")
print("=" * 50)

# Test user
test_user = {
    'age': 25,
    'gender': 'MALE',
    'weight': 75,  # kg
    'height': 180,  # cm
    'activity_level': 'INTERMEDIATE',
    'goal': 'MUSCLE_GAIN'
}

tdee = calc.calculate_tdee(
    test_user['age'], test_user['gender'], test_user['weight'],
    test_user['height'], test_user['activity_level']
)

macros = calc.calculate_macros(tdee, test_user['goal'], test_user['weight'])

print("NUTRITION PLAN")
print("=" * 50)
print(f"TDEE: {tdee} calories/day")
print(f"\nTarget Calories: {macros['calories']} cal")
print(f"Protein: {macros['protein_g']}g ({macros['protein_calories']} cal)")
print(f"Carbs: {macros['carbs_g']}g ({macros['carb_calories']} cal)")
print(f"Fats: {macros['fats_g']}g ({macros['fat_calories']} cal)")

print("\n\nRECOMMENDED HIGH-PROTEIN FOODS:")
print(calc.recommend_meals(macros['calories'], macros['protein_g']))

# ========== STEP 6: Save Calculator ==========
print("\n" + "=" * 50)
print("STEP 6: Saving Calculator")
print("=" * 50)

import pickle

with open('nutrition_calculator.pkl', 'wb') as f:
    pickle.dump(calc, f)

nutrition_df.to_csv('nutrition_database.csv', index=False)

print("✅ Files saved:")
print("  - nutrition_calculator.pkl")
print("  - nutrition_database.csv")
print("\n✅ Nutrition calculator ready for Spring Boot integration!")
