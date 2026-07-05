# 🏋️ Fitness Platform

An AI-powered fitness coaching platform delivering personalized workout programs, nutrition tracking, and real-time progress analytics. Built with a microservices architecture using React, Spring Boot, and Python ML services.

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              NGINX / INGRESS                                 │
│                         (Load Balancer & Reverse Proxy)                      │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
        ┌─────────────────────────────┼─────────────────────────────┐
        │                             │                             │
        ▼                             ▼                             ▼
┌───────────────┐           ┌───────────────┐           ┌───────────────┐
│   FRONTEND    │           │    BACKEND    │           │  ML SERVICE   │
│               │           │               │           │               │
│  React 18     │  REST     │ Spring Boot 3 │  REST     │ Python Flask  │
│  TypeScript   │ ────────▶ │ Java 17       │ ────────▶ │ Gemini API    │
│  Port: 3000   │  /api/*   │ Port: 8080    │  /ml/*    │ Port: 5000    │
└───────────────┘           └───────┬───────┘           └───────────────┘
                                    │
                                    │ JDBC
                                    ▼
                          ┌───────────────────┐
                          │    POSTGRESQL     │
                          │                   │
                          │  fitness_db       │
                          │  Port: 5432       │
                          └───────────────────┘
```

### Service Responsibilities

| Service | Role | Technologies |
|---------|------|--------------|
| **Frontend** | User interface, authentication flows, data visualization | React 18, TypeScript, Axios, Chart.js |
| **Backend** | REST API, business logic, authentication, data persistence | Spring Boot 3, Spring Security, JPA, JWT |
| **ML Service** | AI workout generation, nutrition calculations, chatbot | Flask, Google Gemini API, NumPy, Pandas |
| **PostgreSQL** | Relational data storage for users, workouts, nutrition logs | PostgreSQL 16 Alpine |

---

## 🚀 Getting Started

### Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| Docker | 24.0+ | Container runtime |
| Docker Compose | 2.20+ | Multi-container orchestration |
| Git | 2.40+ | Version control |

### Quick Start (Docker)

```bash
# 1. Clone the repository
git clone https://github.com/marouanessdiki/fitness-platform.git
cd fitness-platform

# 2. Create environment file
cp .env.example .env
# Edit .env with your GEMINI_API_KEY

# 3. Start all services
cd infra/compose
docker compose up -d --build

# 4. Verify services are running
docker compose ps
```

### Service URLs

| Service | URL | Health Check |
|---------|-----|--------------|
| Frontend | http://localhost:3000 | `curl http://localhost:3000` |
| Backend API | http://localhost:8080 | `curl http://localhost:8080/actuator/health` |
| ML Service | http://localhost:5050 | `curl http://localhost:5050/health` |
| PostgreSQL | localhost:5433 | `pg_isready -h localhost -p 5433` |

---

## 📁 Project Structure

```
fitness-platform/
│
├── fitness-platform-frontend/     # React TypeScript SPA
│   ├── src/
│   │   ├── components/            # Reusable UI components
│   │   ├── pages/                 # Route-based page components
│   │   ├── services/              # API integration layer
│   │   ├── hooks/                 # Custom React hooks
│   │   ├── context/               # Global state management
│   │   └── types/                 # TypeScript interfaces
│   ├── public/                    # Static assets
│   ├── Dockerfile                 # Production container build
│   └── package.json               # Dependencies & scripts
│
├── fitness-platform-backend/      # Spring Boot REST API
│   ├── src/main/java/
│   │   └── com/fitness/
│   │       ├── controller/        # REST endpoints
│   │       ├── service/           # Business logic
│   │       ├── repository/        # Data access (JPA)
│   │       ├── entity/            # Database models
│   │       ├── dto/               # Data transfer objects
│   │       ├── config/            # Security, CORS, etc.
│   │       └── exception/         # Error handling
│   ├── src/main/resources/
│   │   ├── db/migration/          # Flyway migrations
│   │   └── application.yml        # Configuration
│   ├── Dockerfile                 # Production container build
│   └── pom.xml                    # Maven dependencies
│
├── fitness-platform-ml-service/   # Python ML Microservice
│   ├── app.py                     # Flask application entry
│   ├── models/                    # ML models & calculators
│   ├── routes/                    # API route handlers
│   ├── utils/                     # Helper functions
│   ├── Dockerfile                 # Production container build
│   └── requirements.txt           # Python dependencies
│
├── infra/                         # Infrastructure as Code
│   ├── compose/
│   │   └── docker-compose.yml     # Local development stack
│   ├── k8s/base/                  # Kubernetes manifests
│   │   ├── namespace.yaml         # Namespace definition
│   │   ├── frontend.yaml          # Frontend Deployment + Service
│   │   ├── backend.yaml           # Backend Deployment + Service
│   │   ├── ml.yaml                # ML Service Deployment + Service
│   │   ├── postgres.yaml          # Database + PersistentVolume
│   │   ├── ingress.yaml           # Ingress routing rules
│   │   ├── configmap.yaml         # Non-sensitive config
│   │   └── secrets.yaml           # Sensitive credentials
│   └── argocd/
│       └── app-dev.yaml           # GitOps application definition
│
├── .github/workflows/             # CI/CD Pipelines
│   └── ci.yml                     # Build, test, push workflow
│
├── docs/                          # Documentation
│   ├── DEVELOPMENT.md             # Local development guide
│   └── DEPLOYMENT.md              # Production deployment guide
│
└── .env.example                   # Environment template
```

---

## ✨ Features

### User Features

| Feature | Description |
|---------|-------------|
| **AI Workout Generator** | Generates personalized workout splits based on user goals, fitness level, and available equipment using Gemini AI |
| **Exercise Library** | Searchable database of 500+ exercises with images, muscle groups, and instructions |
| **Workout Logging** | Track completed workouts with sets, reps, and weights |
| **Nutrition Calculator** | Calculate daily caloric needs (BMR, TDEE) based on activity level and goals |
| **Macro Tracker** | Log meals and track protein, carbs, and fat intake |
| **Progress Dashboard** | Visual charts showing workout frequency, strength gains, and weight trends |
| **Goal Setting** | Define fitness goals with target dates and milestone tracking |

### Admin Features

| Feature | Description |
|---------|-------------|
| **User Management** | View, edit, suspend, or delete user accounts |
| **Content Moderation** | Manage exercise library, add/edit exercises |
| **Platform Settings** | Toggle maintenance mode, enable/disable features |
| **Analytics Dashboard** | Platform-wide statistics: active users, popular workouts, engagement metrics |

---

## 🔧 Configuration

### Environment Variables

Create `.env` file in project root (copy from `.env.example`):

```env
# ═══════════════════════════════════════════════════════════
# DATABASE CONFIGURATION
# ═══════════════════════════════════════════════════════════
POSTGRES_DB=fitness_db          # Database name
POSTGRES_USER=postgres          # Database username
POSTGRES_PASSWORD=postgres      # Database password (change in production!)
POSTGRES_PORT=5433              # Host port mapping

# ═══════════════════════════════════════════════════════════
# ML SERVICE CONFIGURATION
# ═══════════════════════════════════════════════════════════
GEMINI_API_KEY=your_key_here    # Required: Google Gemini API key
FLASK_ENV=production            # Flask environment mode

# ═══════════════════════════════════════════════════════════
# BACKEND CONFIGURATION
# ═══════════════════════════════════════════════════════════
SPRING_PROFILE=prod             # Spring active profile
JWT_SECRET=your_jwt_secret      # JWT signing key (min 32 chars)

# ═══════════════════════════════════════════════════════════
# FRONTEND CONFIGURATION
# ═══════════════════════════════════════════════════════════
REACT_APP_API_URL=http://localhost:8080  # Backend API URL
FRONTEND_PORT=3000              # Frontend host port
```

### Getting a Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Click "Create API Key"
3. Copy the key and add to your `.env` file

---

## 🧪 Testing

### Run All Tests

```bash
# Backend (Java/Maven)
cd fitness-platform-backend
./mvnw test                     # Unit tests
./mvnw verify                   # Integration tests

# Frontend (React/Jest)
cd fitness-platform-frontend
npm test -- --coverage          # With coverage report

# ML Service (Python/Pytest)
cd fitness-platform-ml-service
pytest -v --cov=.               # With coverage
```

### Test Coverage Requirements

| Service | Minimum Coverage |
|---------|------------------|
| Backend | 70% |
| Frontend | 60% |
| ML Service | 50% |

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [Development Guide](docs/DEVELOPMENT.md) | Local setup, coding standards, debugging |
| [Deployment Guide](docs/DEPLOYMENT.md) | Docker, Kubernetes, ArgoCD deployment |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Marouane Saddiki**

- GitHub: [@marouanessdiki](https://github.com/marouanessdiki)
