# Fitness Platform ML Service

Python Flask microservice providing AI-powered workout recommendations and nutrition calculations using Google Gemini.

## Tech Stack

- **Python 3.11** + **Flask**
- **Google Gemini API** for AI features
- **NumPy/Pandas** for calculations
- **Gunicorn** for production

## Quick Start

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # or .\venv\Scripts\activate on Windows

# Install dependencies
pip install -r requirements.txt

# Set API key
export GEMINI_API_KEY=your_key_here

# Run service
python app.py
```

API available at `http://localhost:5000`

## Project Structure

```
├── app.py              # Flask application entry
├── models/             # ML models and calculators
│   ├── workout_recommender.py
│   └── nutrition_calculator.py
├── routes/             # API route handlers
└── utils/              # Helper utilities
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check |
| `/api/workout/recommend` | POST | Generate workout plan |
| `/api/nutrition/calculate` | POST | Calculate nutrition needs |
| `/api/chat` | POST | AI nutrition chatbot |

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | Yes | Google Gemini API key |
| `FLASK_ENV` | No | `development` or `production` |

## Testing

```bash
pip install pytest pytest-cov
pytest --cov=. -v
```

## Production

```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```
