"""
Fitness Platform ML Service
Flask API for serving ML models (Nutrition Calculator & Workout Split Recommender)
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import numpy as np
import pandas as pd
import os

app = Flask(__name__)
CORS(app)

# Get the directory where this script is located
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, 'models')

# Load models on startup
print("Loading ML models...")

# Load Nutrition Calculator
try:
    with open(os.path.join(MODELS_DIR, 'nutrition_calculator.pkl'), 'rb') as f:
        nutrition_calculator = pickle.load(f)
    print("✅ Nutrition Calculator loaded")
except Exception as e:
    print(f"❌ Failed to load Nutrition Calculator: {e}")
    nutrition_calculator = None

# Load Workout Split Model
try:
    import tensorflow as tf
    workout_model = tf.keras.models.load_model(os.path.join(MODELS_DIR, 'workout_split_model.h5'))
    print("✅ Workout Split Model loaded")
except Exception as e:
    print(f"❌ Failed to load Workout Split Model: {e}")
    workout_model = None

# Load Scaler
try:
    with open(os.path.join(MODELS_DIR, 'scaler.pkl'), 'rb') as f:
        scaler = pickle.load(f)
    print("✅ Scaler loaded")
except Exception as e:
    print(f"❌ Failed to load Scaler: {e}")
    scaler = None

# Load Encoders
try:
    with open(os.path.join(MODELS_DIR, 'encoders.pkl'), 'rb') as f:
        encoders = pickle.load(f)
    print("✅ Encoders loaded")
except Exception as e:
    print(f"❌ Failed to load Encoders: {e}")
    encoders = None

# Load Nutrition Database
try:
    nutrition_db = pd.read_csv(os.path.join(MODELS_DIR, 'nutrition_database.csv'))
    print(f"✅ Nutrition Database loaded ({len(nutrition_db)} items)")
except Exception as e:
    print(f"❌ Failed to load Nutrition Database: {e}")
    nutrition_db = None


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'models': {
            'nutrition_calculator': nutrition_calculator is not None,
            'workout_model': workout_model is not None,
            'scaler': scaler is not None,
            'encoders': encoders is not None,
            'nutrition_db': nutrition_db is not None
        }
    })


@app.route('/api/nutrition/calculate', methods=['POST'])
def calculate_nutrition():
    """
    Calculate TDEE and macros based on user profile
    
    Request body:
    {
        "age": 25,
        "gender": "MALE",
        "weight": 75,
        "height": 180,
        "activityLevel": "INTERMEDIATE",
        "goal": "MUSCLE_GAIN"
    }
    """
    try:
        data = request.get_json()
        
        age = data.get('age')
        gender = data.get('gender', 'MALE')
        weight = data.get('weight')
        height = data.get('height')
        activity_level = data.get('activityLevel', 'INTERMEDIATE')
        goal = data.get('goal', 'GENERAL_FITNESS')
        
        if not all([age, weight, height]):
            return jsonify({'error': 'Missing required fields: age, weight, height'}), 400
        
        # Calculate TDEE using Mifflin-St Jeor Equation
        if gender.upper() == 'MALE':
            bmr = 10 * weight + 6.25 * height - 5 * age + 5
        else:
            bmr = 10 * weight + 6.25 * height - 5 * age - 161
        
        activity_multipliers = {
            'BEGINNER': 1.375,
            'INTERMEDIATE': 1.55,
            'ADVANCED': 1.725
        }
        
        tdee = bmr * activity_multipliers.get(activity_level.upper(), 1.55)
        
        # Calorie adjustments based on goal
        goal_adjustments = {
            'WEIGHT_LOSS': -500,
            'MUSCLE_GAIN': 300,
            'GENERAL_FITNESS': 0
        }
        
        target_calories = tdee + goal_adjustments.get(goal.upper(), 0)
        
        # Calculate macros
        if goal.upper() == 'MUSCLE_GAIN':
            protein_g = weight * 2.2
        elif goal.upper() == 'WEIGHT_LOSS':
            protein_g = weight * 2.0
        else:
            protein_g = weight * 1.6
        
        protein_calories = protein_g * 4
        fat_calories = target_calories * 0.25
        fat_g = fat_calories / 9
        carb_calories = target_calories - protein_calories - fat_calories
        carb_g = carb_calories / 4
        
        return jsonify({
            'tdee': round(tdee),
            'targetCalories': round(target_calories),
            'macros': {
                'protein': {
                    'grams': round(protein_g, 1),
                    'calories': round(protein_calories),
                    'percentage': round((protein_calories / target_calories) * 100)
                },
                'carbs': {
                    'grams': round(carb_g, 1),
                    'calories': round(carb_calories),
                    'percentage': round((carb_calories / target_calories) * 100)
                },
                'fats': {
                    'grams': round(fat_g, 1),
                    'calories': round(fat_calories),
                    'percentage': round((fat_calories / target_calories) * 100)
                }
            }
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/workout/recommend-split', methods=['POST'])
def recommend_workout_split():
    """
    Recommend workout split using ML model
    
    Request body:
    {
        "age": 25,
        "gender": "MALE",
        "weight": 75,
        "height": 180,
        "experienceLevel": "INTERMEDIATE",
        "goal": "MUSCLE_GAIN"
    }
    """
    try:
        data = request.get_json()
        
        age = data.get('age')
        gender = data.get('gender', 'MALE')
        weight = data.get('weight')
        height = data.get('height')
        experience_level = data.get('experienceLevel', 'INTERMEDIATE')
        goal = data.get('goal', 'GENERAL_FITNESS')
        
        if not all([age, weight, height]):
            return jsonify({'error': 'Missing required fields: age, weight, height'}), 400
        
        # Calculate BMI
        bmi = weight / ((height / 100) ** 2)
        
        # Check if we have the ML model
        if workout_model is None or scaler is None or encoders is None:
            # Fallback to rule-based recommendation
            return jsonify(rule_based_workout_split(experience_level, goal, gender))
        
        # Encode features
        gender_mapping = encoders.get('gender_mapping', {'MALE': 0, 'FEMALE': 1})
        experience_mapping = encoders.get('experience_mapping', {'BEGINNER': 0, 'INTERMEDIATE': 1, 'ADVANCED': 2})
        goal_mapping = encoders.get('goal_mapping', {'WEIGHT_LOSS': 0, 'MUSCLE_GAIN': 1, 'GENERAL_FITNESS': 2})
        split_names = encoders.get('split_names', ['PUSH_PULL_LEGS', 'UPPER_LOWER', 'FULL_BODY', 'BRO_SPLIT'])
        
        gender_encoded = gender_mapping.get(gender.upper(), 0)
        experience_encoded = experience_mapping.get(experience_level.upper(), 1)
        goal_encoded = goal_mapping.get(goal.upper(), 2)
        
        # Prepare features: [age, gender_encoded, bmi, experience_encoded, goal_encoded]
        features = np.array([[age, gender_encoded, bmi, experience_encoded, goal_encoded]])
        features_scaled = scaler.transform(features)
        
        # Get prediction
        prediction = workout_model.predict(features_scaled, verbose=0)
        predicted_split_index = np.argmax(prediction[0])
        confidence = float(np.max(prediction[0]))
        
        # Get all probabilities
        probabilities = {split_names[i]: round(float(prediction[0][i]) * 100, 2) 
                        for i in range(len(split_names))}
        
        return jsonify({
            'recommendedSplit': split_names[predicted_split_index],
            'confidence': round(confidence * 100, 2),
            'probabilities': probabilities,
            'description': get_split_description(split_names[predicted_split_index])
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


def rule_based_workout_split(experience, goal, gender):
    """Fallback rule-based workout split recommendation"""
    experience = experience.upper()
    goal = goal.upper()
    gender = gender.upper()
    
    if experience == 'BEGINNER':
        split = 'FULL_BODY'
    elif experience == 'INTERMEDIATE':
        if goal == 'WEIGHT_LOSS':
            split = 'FULL_BODY'
        else:
            split = 'UPPER_LOWER'
    else:  # ADVANCED
        if goal == 'MUSCLE_GAIN' and gender == 'MALE':
            split = 'PUSH_PULL_LEGS'
        else:
            split = 'PUSH_PULL_LEGS'
    
    return {
        'recommendedSplit': split,
        'confidence': 85.0,
        'probabilities': {split: 85.0},
        'description': get_split_description(split),
        'note': 'Rule-based recommendation (ML model not available)'
    }


def get_split_description(split):
    """Get description for a workout split"""
    descriptions = {
        'FULL_BODY': 'Train all major muscle groups in each session. Ideal for beginners or those with limited time. Typically 3 days per week.',
        'UPPER_LOWER': 'Alternate between upper body and lower body days. Great balance of frequency and recovery. Typically 4 days per week.',
        'PUSH_PULL_LEGS': 'Split workouts into push movements, pull movements, and leg exercises. Optimal for intermediate to advanced lifters. Typically 5-6 days per week.',
        'BRO_SPLIT': 'Dedicate each day to a specific muscle group. Maximum volume per muscle group. Typically 5-6 days per week.'
    }
    return descriptions.get(split, '')


@app.route('/api/nutrition/foods/search', methods=['GET'])
def search_foods():
    """
    Search for foods in the nutrition database
    
    Query params:
    - q: search query
    - limit: max results (default 10)
    """
    try:
        if nutrition_db is None:
            return jsonify({'error': 'Nutrition database not available'}), 503
        
        query = request.args.get('q', '').lower()
        limit = int(request.args.get('limit', 10))
        
        if not query:
            return jsonify({'foods': []})
        
        # Search in Description column
        mask = nutrition_db['Description'].str.lower().str.contains(query, na=False)
        results = nutrition_db[mask].head(limit)
        
        # Detect column names
        protein_col = 'Data.Protein' if 'Data.Protein' in nutrition_db.columns else 'Protein'
        calories_col = 'Data.Kilocalories' if 'Data.Kilocalories' in nutrition_db.columns else 'Calories'
        carbs_col = 'Data.Carbohydrate' if 'Data.Carbohydrate' in nutrition_db.columns else 'Carbs'
        fat_col = 'Data.Fat.Total Lipid' if 'Data.Fat.Total Lipid' in nutrition_db.columns else 'Fat'
        
        foods = []
        for _, row in results.iterrows():
            foods.append({
                'name': row['Description'],
                'calories': row.get(calories_col, 0),
                'protein': row.get(protein_col, 0),
                'carbs': row.get(carbs_col, 0),
                'fat': row.get(fat_col, 0)
            })
        
        return jsonify({'foods': foods})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# Gemini model will be lazily initialized
_gemini_model = None
_genai_configured = False

def get_gemini_model():
    """Lazily initialize and return the Gemini model"""
    global _gemini_model, _genai_configured
    
    if _gemini_model is not None:
        return _gemini_model
    
    try:
        import google.generativeai as genai
        api_key = os.environ.get('GEMINI_API_KEY')
        
        if not api_key:
            print("⚠️ GEMINI_API_KEY not set")
            return None
        
        if not _genai_configured:
            genai.configure(api_key=api_key)
            _genai_configured = True
            print("✅ Gemini configured")
        
        _gemini_model = genai.GenerativeModel('gemini-2.0-flash')
        print("✅ Gemini model created")
        return _gemini_model
        
    except Exception as e:
        print(f"❌ Failed to initialize Gemini: {e}")
        return None


def get_rule_based_response(message, user_goal, target_calories, target_protein, target_carbs, target_fats):
    """
    Dynamic nutrition advisor using the 8000+ food database
    """
    message_lower = message.lower()
    
    # Goal-specific advice
    goal_tips = {
        'MUSCLE_GAIN': {
            'focus': 'protein and calories',
            'priority': 'You need high protein (1.8-2.2g/kg) and a calorie surplus.',
            'ideal_protein_ratio': 0.30,  # 30% of calories from protein
            'ideal_carb_ratio': 0.45,
            'ideal_fat_ratio': 0.25
        },
        'WEIGHT_LOSS': {
            'focus': 'low-calorie, high-protein foods',
            'priority': 'Stay in a calorie deficit while keeping protein high.',
            'ideal_protein_ratio': 0.35,
            'ideal_carb_ratio': 0.35,
            'ideal_fat_ratio': 0.30
        },
        'STRENGTH': {
            'focus': 'protein and complex carbs',
            'priority': 'Fuel your workouts with carbs and recover with protein.',
            'ideal_protein_ratio': 0.30,
            'ideal_carb_ratio': 0.45,
            'ideal_fat_ratio': 0.25
        },
        'ENDURANCE': {
            'focus': 'carbohydrates and hydration',
            'priority': 'Carbs are your main fuel source.',
            'ideal_protein_ratio': 0.20,
            'ideal_carb_ratio': 0.55,
            'ideal_fat_ratio': 0.25
        },
        'GENERAL_FITNESS': {
            'focus': 'balanced nutrition',
            'priority': 'Eat a balanced diet with variety.',
            'ideal_protein_ratio': 0.25,
            'ideal_carb_ratio': 0.45,
            'ideal_fat_ratio': 0.30
        }
    }
    
    goal_info = goal_tips.get(user_goal, goal_tips['GENERAL_FITNESS'])
    
    # Try to find food in the database
    try:
        if nutrition_db is not None and not nutrition_db.empty:
            # Search for food in database
            search_terms = message_lower.replace('is ', '').replace('good', '').replace('bad', '').replace('?', '').replace('for me', '').replace('what about', '').replace('tell me about', '').strip()
            
            if len(search_terms) >= 2:
                # Search in description column
                matches = nutrition_db[nutrition_db['Description'].str.lower().str.contains(search_terms, na=False)]
                
                if not matches.empty:
                    # Get best match (first one)
                    food = matches.iloc[0]
                    food_name = food.get('Description', 'Unknown')
                    
                    # Get nutrition values
                    calories = food.get('Data.Kilocalories', food.get('Calories', 0))
                    protein = food.get('Data.Protein', food.get('Protein', 0))
                    carbs = food.get('Data.Carbohydrate', food.get('Carbs', 0))
                    fat = food.get('Data.Fat.Total Lipid', food.get('Fat', 0))
                    
                    # Convert to float
                    try:
                        calories = float(calories) if calories else 0
                        protein = float(protein) if protein else 0
                        carbs = float(carbs) if carbs else 0
                        fat = float(fat) if fat else 0
                    except:
                        calories, protein, carbs, fat = 0, 0, 0, 0
                    
                    # Rate the food based on goal
                    rating = rate_food_for_goal(calories, protein, carbs, fat, user_goal, goal_info)
                    
                    # Format response
                    return f"**{food_name}** (per 100g)\n\n📊 {int(calories)} cal | {protein:.1f}g protein | {carbs:.1f}g carbs | {fat:.1f}g fat\n\n{rating}"
    except Exception as e:
        print(f"Database lookup error: {e}")
    
    # Check for general questions (fallback)
    if 'before workout' in message_lower or 'pre workout' in message_lower:
        return f"🏋️ **Pre-workout nutrition** ({goal_info['focus']})\n\n1-2 hours before: Eat carbs + moderate protein.\n\n• Banana with peanut butter\n• Oatmeal with berries\n• Rice with chicken\n\nAvoid: High fat/fiber foods that slow digestion."
    
    if 'after workout' in message_lower or 'post workout' in message_lower:
        return f"💪 **Post-workout nutrition** ({goal_info['focus']})\n\nWithin 2 hours: High protein + carbs.\n\n• Protein shake with banana\n• Chicken with rice\n• Greek yogurt with fruit\n\nTarget: ~{int(target_protein/5)}g protein post-workout."
    
    if 'breakfast' in message_lower:
        return f"🍳 **Breakfast ideas** for {user_goal.replace('_', ' ').lower()}:\n\n• Eggs (2-3) with whole grain toast\n• Greek yogurt with berries and granola\n• Oatmeal with protein powder and banana\n• Protein smoothie with oats\n\nAim for ~{int(target_protein/4)}g protein at breakfast!"
    
    if 'dinner' in message_lower:
        return f"🍽️ **Dinner ideas** for {user_goal.replace('_', ' ').lower()}:\n\n• Grilled chicken/salmon with rice and veggies\n• Lean beef stir-fry with vegetables\n• Fish with sweet potato and salad\n\nTarget: ~{int(target_protein/3)}g protein, ~{int(target_carbs/3)}g carbs."
    
    if 'snack' in message_lower:
        return f"🥜 **Healthy snacks**:\n\n• Greek yogurt (17g protein)\n• Hard-boiled eggs (6g each)\n• Almonds (handful = 6g protein)\n• Protein bar\n• Apple with peanut butter\n\nAim for snacks with protein!"
    
    if 'water' in message_lower or 'hydration' in message_lower:
        return "💧 **Hydration tip:**\n\nDrink at least 3-4 liters daily. More if you exercise.\n\nTip: Drink a glass before each meal."
    
    if 'calories' in message_lower or 'how much' in message_lower or 'target' in message_lower:
        return f"📊 **Your daily targets:**\n\n• Calories: {target_calories} kcal\n• Protein: {target_protein}g\n• Carbs: {target_carbs}g\n• Fats: {target_fats}g\n\n{goal_info['priority']}"
    
    # Default response
    return f"👋 I'm your nutrition assistant with access to **8,000+ foods**!\n\n{goal_info['priority']}\n\n**Ask me about any food:**\n• \"Is chicken good for me?\"\n• \"What about pizza?\"\n• \"Tell me about salmon\"\n\n**Or ask about:**\n• Pre/post workout nutrition\n• Meal ideas (breakfast, dinner, snacks)\n• Your calorie and macro targets"


def rate_food_for_goal(calories, protein, carbs, fat, user_goal, goal_info):
    """
    Rate a food based on macros and user's fitness goal
    Returns an emoji rating and explanation
    """
    # Calculate macro ratios (per 100g)
    total_macro_calories = (protein * 4) + (carbs * 4) + (fat * 9)
    if total_macro_calories == 0:
        total_macro_calories = max(calories, 1)
    
    protein_ratio = (protein * 4) / total_macro_calories if total_macro_calories > 0 else 0
    carb_ratio = (carbs * 4) / total_macro_calories if total_macro_calories > 0 else 0
    fat_ratio = (fat * 9) / total_macro_calories if total_macro_calories > 0 else 0
    
    # Calculate score based on goal
    score = 0
    reasons = []
    
    if user_goal == 'MUSCLE_GAIN':
        # High protein is key
        if protein >= 20:
            score += 3
            reasons.append("High protein for muscle building")
        elif protein >= 10:
            score += 1
            reasons.append("Moderate protein")
        else:
            score -= 1
            reasons.append("Low protein content")
        
        # Calories are good for bulking
        if calories >= 100:
            score += 1
            reasons.append("Good calorie content for gaining")
        
    elif user_goal == 'WEIGHT_LOSS':
        # Low calorie, high protein is key
        if calories <= 100:
            score += 2
            reasons.append("Low calorie")
        elif calories <= 200:
            score += 1
            reasons.append("Moderate calories")
        else:
            score -= 1
            reasons.append("High calorie - watch portions")
        
        if protein >= 15:
            score += 2
            reasons.append("High protein keeps you full")
        
        if fat >= 15:
            score -= 1
            reasons.append("High fat content")
    
    elif user_goal == 'STRENGTH':
        # Protein and carbs
        if protein >= 15:
            score += 2
            reasons.append("Good protein for strength")
        if carbs >= 20:
            score += 1
            reasons.append("Carbs for workout energy")
    
    elif user_goal == 'ENDURANCE':
        # Carbs are key
        if carbs >= 20:
            score += 2
            reasons.append("Good carbs for endurance")
        if fat <= 5:
            score += 1
            reasons.append("Low fat for easy digestion")
    
    else:  # GENERAL_FITNESS
        if protein >= 10:
            score += 1
            reasons.append("Good protein content")
        if carbs >= 10 and carbs <= 40:
            score += 1
            reasons.append("Balanced carbs")
        if fat <= 20:
            score += 1
            reasons.append("Moderate fat")
    
    # Generate rating
    if score >= 3:
        emoji = "🟢 **Great choice!**"
    elif score >= 1:
        emoji = "🟡 **Okay in moderation**"
    else:
        emoji = "🔴 **Limit this food**"
    
    # Build response
    reason_text = " • ".join(reasons[:2]) if reasons else "Consider your portion size"
    
    goal_readable = user_goal.replace('_', ' ').lower()
    return f"{emoji} for {goal_readable}\n\n{reason_text}"


@app.route('/api/nutrition/chat', methods=['POST'])
def nutrition_chat():
    """
    Nutrition chatbot powered by Gemini AI
    
    Request body:
    {
        "message": "Is pizza good for muscle gain?",
        "userGoal": "MUSCLE_GAIN",
        "targetCalories": 2500,
        "targetProtein": 180,
        "targetCarbs": 300,
        "targetFats": 80
    }
    """
    try:
        # Lazy load the model
        model = get_gemini_model()
        
        if model is None:
            return jsonify({
                'error': 'Chatbot not available. Please check API key configuration.',
                'response': 'I apologize, but the nutrition chatbot is currently unavailable. Please try again later.'
            }), 503
        
        data = request.get_json()
        user_message = data.get('message', '')
        user_goal = data.get('userGoal', 'GENERAL_FITNESS')
        target_calories = data.get('targetCalories', 2000)
        target_protein = data.get('targetProtein', 150)
        target_carbs = data.get('targetCarbs', 250)
        target_fats = data.get('targetFats', 70)
        
        if not user_message:
            return jsonify({'error': 'Message is required'}), 400
        
        # Build context for the AI
        goal_descriptions = {
            'MUSCLE_GAIN': 'building muscle and gaining lean mass',
            'WEIGHT_LOSS': 'losing weight and reducing body fat',
            'STRENGTH': 'building strength and power',
            'ENDURANCE': 'improving endurance and stamina',
            'GENERAL_FITNESS': 'maintaining general health and fitness'
        }
        goal_desc = goal_descriptions.get(user_goal, 'general fitness')
        
        system_prompt = f"""You are a helpful nutrition assistant for a fitness app. 
The user's goal is {goal_desc}.
Their daily targets are:
- Calories: {target_calories} kcal
- Protein: {target_protein}g
- Carbs: {target_carbs}g
- Fats: {target_fats}g

Provide helpful, concise nutrition advice. When asked about specific foods:
1. Say if it's good/bad/okay for their goal
2. Explain why briefly (macros, calories, nutrients)
3. Suggest better alternatives if needed
4. Keep responses under 100 words

Be encouraging and practical. Never give medical advice."""

        # Generate response
        chat = model.start_chat(history=[])
        response = chat.send_message(f"{system_prompt}\n\nUser question: {user_message}")
        
        return jsonify({
            'response': response.text,
            'userGoal': user_goal
        })
        
    except Exception as e:
        error_str = str(e)
        print(f"Chatbot error: {error_str}")
        
        # Use rule-based fallback for any errors (quota, network, etc.)
        try:
            fallback_response = get_rule_based_response(
                data.get('message', ''),
                data.get('userGoal', 'GENERAL_FITNESS'),
                data.get('targetCalories', 2000),
                data.get('targetProtein', 150),
                data.get('targetCarbs', 250),
                data.get('targetFats', 70)
            )
            return jsonify({
                'response': fallback_response,
                'userGoal': data.get('userGoal', 'GENERAL_FITNESS'),
                'source': 'rule_based'  # Indicate this is from fallback
            }), 200
        except:
            pass
        
        return jsonify({
            'error': str(e),
            'response': 'Sorry, I encountered an error. Please try again.'
        }), 200  # Return 200 to avoid 503 from backend


if __name__ == '__main__':
    print("\n" + "=" * 50)
    print("🚀 Starting Fitness Platform ML Service")
    print("=" * 50)
    app.run(host='0.0.0.0', port=5000, debug=True)
