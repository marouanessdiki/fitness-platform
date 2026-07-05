# Development Guide

Complete guide for setting up and developing the Fitness Platform locally.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Backend Development](#backend-development)
4. [Frontend Development](#frontend-development)
5. [ML Service Development](#ml-service-development)
6. [Database Management](#database-management)
7. [API Reference](#api-reference)
8. [Code Style](#code-style)
9. [Debugging](#debugging)
10. [Common Issues](#common-issues)

---

## Prerequisites

### Required Software

| Software | Version | Installation |
|----------|---------|--------------|
| **Git** | 2.40+ | [git-scm.com](https://git-scm.com/downloads) |
| **Docker Desktop** | 24.0+ | [docker.com](https://www.docker.com/products/docker-desktop/) |
| **Node.js** | 20 LTS | [nodejs.org](https://nodejs.org/) |
| **Java JDK** | 17 | [Adoptium](https://adoptium.net/) or `choco install temurin17` |
| **Python** | 3.11+ | [python.org](https://www.python.org/downloads/) |
| **Maven** | 3.9+ | Bundled with project (`./mvnw`) |

### IDE Recommendations

| IDE | Best For | Extensions |
|-----|----------|------------|
| **VS Code** | Frontend, ML | ESLint, Prettier, Python, GitLens |
| **IntelliJ IDEA** | Backend | Spring Boot, Lombok, Database Navigator |
| **PyCharm** | ML Service | Python, Flask, Scientific Mode |

---

## Environment Setup

### 1. Clone Repository

```bash
git clone https://github.com/marouanessdiki/fitness-platform.git
cd fitness-platform
```

### 2. Start Database (Required First)

```bash
# Option A: Using Docker (recommended)
docker run -d \
  --name fitness-db \
  -e POSTGRES_DB=fitness_db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5433:5432 \
  postgres:16-alpine

# Option B: Using Docker Compose (starts all services)
cd infra/compose
docker compose up -d postgres
```

### 3. Verify Database Connection

```bash
# Check container is running
docker ps | grep fitness-db

# Test connection (requires psql client)
psql -h localhost -p 5433 -U postgres -d fitness_db
# Password: postgres
```

---

## Backend Development

### Project Overview

The backend is a **Spring Boot 3.x** application providing REST APIs for authentication, workout management, nutrition tracking, and admin operations.

### Directory Structure

```
fitness-platform-backend/
├── src/main/java/com/fitness/
│   ├── FitnessApplication.java      # Application entry point
│   ├── config/
│   │   ├── SecurityConfig.java      # JWT authentication setup
│   │   ├── CorsConfig.java          # CORS policy configuration
│   │   └── OpenApiConfig.java       # Swagger/OpenAPI setup
│   ├── controller/
│   │   ├── AuthController.java      # Login, register, refresh
│   │   ├── ExerciseController.java  # Exercise CRUD
│   │   ├── WorkoutController.java   # Workout generation & logging
│   │   ├── NutritionController.java # Nutrition calculations
│   │   └── AdminController.java     # Admin operations
│   ├── service/
│   │   ├── AuthService.java         # Authentication logic
│   │   ├── WorkoutService.java      # Workout business logic
│   │   ├── MlServiceClient.java     # HTTP client for ML service
│   │   └── ...
│   ├── repository/                   # Spring Data JPA repositories
│   ├── entity/                       # JPA entity classes
│   ├── dto/                          # Request/Response DTOs
│   └── exception/                    # Custom exceptions & handlers
├── src/main/resources/
│   ├── application.yml               # Main configuration
│   ├── application-dev.yml           # Development overrides
│   └── db/migration/                 # Flyway SQL migrations
└── pom.xml                           # Maven dependencies
```

### Running the Backend

```bash
cd fitness-platform-backend

# Install dependencies and run
./mvnw spring-boot:run

# With specific profile
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev

# With debug port (5005)
./mvnw spring-boot:run -Dspring-boot.run.jvmArguments="-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=5005"
```

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DB_USERNAME` | postgres | PostgreSQL username |
| `DB_PASSWORD` | postgres | PostgreSQL password |
| `SPRING_DATASOURCE_URL` | jdbc:postgresql://localhost:5433/fitness_db | JDBC connection URL |
| `ML_SERVICE_URL` | http://localhost:5050 | ML service base URL |
| `JWT_SECRET` | (generated) | JWT signing secret (min 32 chars) |
| `JWT_EXPIRATION` | 86400000 | Token expiry in ms (24h default) |

### Building for Production

```bash
# Create executable JAR
./mvnw clean package -DskipTests

# Run the JAR
java -jar target/fitness-platform-backend-*.jar
```

---

## Frontend Development

### Project Overview

The frontend is a **React 18** single-page application with TypeScript, providing user interfaces for workouts, nutrition, progress tracking, and admin dashboards.

### Directory Structure

```
fitness-platform-frontend/
├── src/
│   ├── index.tsx                    # Application entry point
│   ├── App.tsx                      # Root component with routing
│   ├── components/
│   │   ├── common/                  # Buttons, Cards, Modals, etc.
│   │   ├── layout/                  # Header, Footer, Sidebar
│   │   ├── workout/                 # Workout-specific components
│   │   ├── nutrition/               # Nutrition-specific components
│   │   └── admin/                   # Admin dashboard components
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── WorkoutsPage.tsx
│   │   ├── NutritionPage.tsx
│   │   └── admin/                   # Admin pages
│   ├── services/
│   │   ├── api.ts                   # Axios instance configuration
│   │   ├── authService.ts           # Login, register, token refresh
│   │   ├── workoutService.ts        # Workout API calls
│   │   └── nutritionService.ts      # Nutrition API calls
│   ├── hooks/
│   │   ├── useAuth.ts               # Authentication hook
│   │   └── useApi.ts                # Generic API hook
│   ├── context/
│   │   └── AuthContext.tsx          # Global auth state
│   ├── types/
│   │   ├── User.ts                  # User interface
│   │   ├── Workout.ts               # Workout interfaces
│   │   └── Nutrition.ts             # Nutrition interfaces
│   └── utils/                       # Helper functions
├── public/                          # Static assets
├── package.json                     # Dependencies & scripts
└── tsconfig.json                    # TypeScript configuration
```

### Running the Frontend

```bash
cd fitness-platform-frontend

# Install dependencies
npm install

# Start development server (hot reload enabled)
npm start

# Run tests
npm test

# Run tests with coverage
npm test -- --coverage --watchAll=false

# Lint code
npm run lint

# Build for production
npm run build
```

### Environment Variables

Create `.env.local` in the frontend directory:

```env
REACT_APP_API_URL=http://localhost:8080
REACT_APP_ENV=development
```

| Variable | Default | Description |
|----------|---------|-------------|
| `REACT_APP_API_URL` | http://localhost:8080 | Backend API base URL |
| `REACT_APP_ENV` | development | Environment identifier |

---

## ML Service Development

### Project Overview

The ML service is a **Flask** application providing AI-powered workout recommendations and nutrition calculations using the Google Gemini API.

### Directory Structure

```
fitness-platform-ml-service/
├── app.py                           # Flask application entry
├── config.py                        # Configuration management
├── routes/
│   ├── __init__.py
│   ├── workout_routes.py            # /api/workout/* endpoints
│   ├── nutrition_routes.py          # /api/nutrition/* endpoints
│   └── chat_routes.py               # /api/chat endpoint
├── models/
│   ├── workout_recommender.py       # AI workout generation logic
│   ├── nutrition_calculator.py      # TDEE/BMR calculations
│   └── nutrition_calculator_local.py # Offline fallback
├── utils/
│   ├── gemini_client.py             # Gemini API wrapper
│   └── validators.py                # Input validation
├── tests/                           # Pytest test files
├── requirements.txt                 # Python dependencies
└── Dockerfile                       # Container build
```

### Running the ML Service

```bash
cd fitness-platform-ml-service

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
.\venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Set required environment variable
# Windows:
set GEMINI_API_KEY=your_api_key_here
# Linux/Mac:
export GEMINI_API_KEY=your_api_key_here

# Run development server
python app.py

# Or with Flask CLI
flask run --host=0.0.0.0 --port=5000
```

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | **Yes** | Google Gemini API key for AI features |
| `FLASK_ENV` | No | `development` or `production` (default: production) |
| `FLASK_DEBUG` | No | Enable debug mode (default: False) |

### Running Tests

```bash
# Install test dependencies
pip install pytest pytest-cov

# Run tests
pytest -v

# Run with coverage
pytest --cov=. --cov-report=html -v
# View report: open htmlcov/index.html
```

---

## Database Management

### Flyway Migrations

Database schema changes are managed with Flyway. Migration files are in:
```
fitness-platform-backend/src/main/resources/db/migration/
```

**Naming Convention:** `V{version}__{description}.sql`
- Example: `V1__create_users_table.sql`
- Example: `V2__add_workouts_table.sql`

### Useful Commands

```bash
# Connect to database
docker exec -it fitness-db psql -U postgres -d fitness_db

# Common SQL commands
\dt                    # List tables
\d users               # Describe users table
SELECT * FROM users;   # Query users

# Reset database completely
docker compose down -v
docker compose up -d postgres
# Backend will re-run migrations on startup
```

### Database Schema Overview

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   users     │────<│  workouts   │────<│workout_logs │
└─────────────┘     └─────────────┘     └─────────────┘
       │
       │            ┌─────────────┐
       └───────────<│ nutrition   │
                    │   _logs     │
                    └─────────────┘
```

---

## API Reference

### Authentication Endpoints

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | `{email, password, name}` | Create new account |
| POST | `/api/auth/login` | `{email, password}` | Get JWT token |
| POST | `/api/auth/refresh` | `{refreshToken}` | Refresh JWT token |

### Workout Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/exercises` | No | List all exercises |
| GET | `/api/exercises/{id}` | No | Get exercise details |
| POST | `/api/workouts/generate` | Yes | Generate AI workout plan |
| GET | `/api/workouts/history` | Yes | Get user's workout history |
| POST | `/api/workouts/log` | Yes | Log completed workout |

### Nutrition Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/nutrition/calculate` | No | Calculate TDEE/BMR |
| POST | `/api/nutrition/log` | Yes | Log meal/food intake |
| GET | `/api/nutrition/history` | Yes | Get nutrition history |
| POST | `/api/chat` | Yes | AI nutrition chatbot |

### Admin Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/admin/users` | Admin | List all users |
| PUT | `/api/admin/users/{id}` | Admin | Update user |
| DELETE | `/api/admin/users/{id}` | Admin | Delete user |
| GET | `/api/admin/settings` | Admin | Get platform settings |
| PUT | `/api/admin/settings` | Admin | Update platform settings |

---

## Code Style

### Backend (Java)

```java
// Use descriptive names
public WorkoutPlan generateWorkoutPlan(WorkoutRequest request) { }

// DTOs for request/response (never expose entities)
public record CreateUserRequest(
    @NotBlank String email,
    @NotBlank @Size(min = 8) String password,
    @NotBlank String name
) { }

// Service layer handles business logic
@Service
@Transactional
public class WorkoutService { }
```

### Frontend (TypeScript)

```typescript
// Use interfaces for type definitions
interface User {
  id: number;
  email: string;
  name: string;
}

// Functional components with hooks
const WorkoutCard: React.FC<WorkoutCardProps> = ({ workout }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  // ...
};

// Async/await for API calls
const fetchWorkouts = async (): Promise<Workout[]> => {
  const response = await api.get('/api/workouts');
  return response.data;
};
```

### ML Service (Python)

```python
# Type hints for function signatures
def calculate_tdee(
    weight: float,
    height: float,
    age: int,
    gender: str,
    activity_level: str
) -> dict:
    """Calculate Total Daily Energy Expenditure."""
    pass

# Use dataclasses for structured data
@dataclass
class NutritionResult:
    bmr: float
    tdee: float
    protein: float
    carbs: float
    fat: float
```

---

## Debugging

### Backend Debug Mode

```bash
# Start with remote debug enabled
./mvnw spring-boot:run \
  -Dspring-boot.run.jvmArguments="-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005"
```

**IntelliJ IDEA:** Run → Edit Configurations → Remote JVM Debug → Port 5005

### Frontend Debug Mode

1. Start dev server: `npm start`
2. Open Chrome DevTools (F12)
3. Install React Developer Tools extension
4. Use `console.log()` or breakpoints in Sources tab

### ML Service Debug Mode

```python
# In app.py
if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
```

Or use VS Code Python debugger with launch.json.

---

## Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| **Port 5433 already in use** | Another PostgreSQL instance | `docker stop fitness-db` or change port |
| **Database connection refused** | Database not running | `docker start fitness-db` |
| **CORS errors in browser** | Backend CORS not configured | Check `CorsConfig.java` allows frontend origin |
| **JWT token expired** | Token older than 24h | Call `/api/auth/refresh` with refresh token |
| **ML service 500 error** | Invalid/missing Gemini API key | Verify `GEMINI_API_KEY` is set correctly |
| **Frontend blank page** | Build error | Check browser console, run `npm run lint` |
| **Docker build fails** | Outdated cache | `docker compose build --no-cache` |

---

## Next Steps

- [Deployment Guide](DEPLOYMENT.md) - Deploy to production
- [API Documentation](http://localhost:8080/swagger-ui.html) - Interactive API docs (when backend running)
