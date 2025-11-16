# Fitness Platform

A comprehensive fitness platform with a Spring Boot backend and React frontend for fitness tracking and user management.

## Project Structure

```
fitness-platform/
├── fitness-platform-backend/   # Spring Boot REST API
├── fitness-platform-frontend/  # React + Vite application
├── docker-compose.yml          # Docker orchestration
├── POSTMAN_TESTING_GUIDE.md   # API testing guide
└── README.md                   # This file
```

## Features

### Backend
- ✅ User management (CRUD operations)
- ✅ Strong password validation
- ✅ BCrypt password encryption
- ✅ RESTful API design
- ✅ PostgreSQL database
- ✅ Comprehensive error handling
- ✅ Request validation
- ✅ CORS support
- ✅ Logging (SLF4J)
- ✅ Lombok integration
- ✅ Docker support

### Frontend
- ✅ React 18 with Vite
- ✅ User List with pagination
- ✅ User Create/Edit forms
- ✅ User Details view with BMI calculation
- ✅ React Router navigation
- ✅ Tailwind CSS styling
- ✅ Axios API integration
- ✅ Docker support

## Tech Stack

### Backend
- **Framework**: Spring Boot 3.5.7
- **Language**: Java 17
- **Database**: PostgreSQL 16
- **Security**: Spring Security with BCrypt
- **ORM**: Spring Data JPA with Hibernate
- **Build Tool**: Maven
- **Additional**: Lombok, Bean Validation, Actuator

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite 7
- **Routing**: React Router DOM v7
- **HTTP Client**: Axios
- **Styling**: Tailwind CSS
- **Package Manager**: npm

## Prerequisites

### For Docker Deployment (Recommended)
- Docker Desktop or Docker Engine
- Docker Compose

### For Local Development
- Java 17 or higher
- Node.js 20.19+ or 22.12+
- Maven 3.8+
- PostgreSQL 16
- npm

## Quick Start with Docker

### 1. Clone the repository

```bash
cd fitness-platform
```

### 2. Create environment file

```bash
# Copy the example environment file
copy .env.example .env

# Or on Linux/Mac
cp .env.example .env
```

### 3. Start all services

```bash
docker-compose up -d
```

This will start:
- **PostgreSQL** on port `5432`
- **Backend API** on port `9090`
- **Frontend** on port `3000`

### 4. Access the application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:9090/api
- **API Health Check**: http://localhost:9090/actuator/health

### 5. Stop all services

```bash
docker-compose down
```

To remove volumes as well:

```bash
docker-compose down -v
```

## Local Development Setup

### Backend Setup

1. **Start PostgreSQL**

```bash
# Using Docker
docker run -d \
  --name fitness-postgres \
  -e POSTGRES_DB=fitness_db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  postgres:16-alpine
```

2. **Configure environment**

Set environment variables or create `.env` file in the backend directory:

```properties
DB_USERNAME=postgres
DB_PASSWORD=postgres
```

3. **Build and run backend**

```bash
cd fitness-platform-backend

# Build with Maven
mvn clean package

# Run the application
java -jar target/fitness-platform-0.0.1-SNAPSHOT.jar

# Or use Maven directly
mvn spring-boot:run
```

The backend will start on port `8080` by default.

### Frontend Setup

1. **Install dependencies**

```bash
cd fitness-platform-frontend
npm install
```

2. **Configure environment**

Create a `.env` file in the frontend directory:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

3. **Start development server**

```bash
npm run dev
```

The frontend will start on port `5173` by default.

4. **Build for production**

```bash
npm run build
```

## API Documentation

### Base URL

- **Local Development**: `http://localhost:8080/api`
- **Docker**: `http://localhost:9090/api`
- **Frontend Proxy** (in Docker): `/api`

### Available Endpoints

#### User Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | Get all users (paginated) |
| GET | `/api/users/{id}` | Get user by ID |
| POST | `/api/users` | Create new user |
| PUT | `/api/users/{id}` | Update user |
| DELETE | `/api/users/{id}` | Delete user |

#### Query Parameters

- `page` - Page number (default: 0)
- `size` - Page size (default: 20)

### Request/Response Examples

See [POSTMAN_TESTING_GUIDE.md](POSTMAN_TESTING_GUIDE.md) for detailed API testing examples with Postman.

## Frontend Features

### Pages

1. **User List** (`/`)
   - Display all users in a paginated table
   - Quick actions: View, Edit, Delete
   - Delete confirmation dialog
   - Responsive design

2. **User Details** (`/users/:id`)
   - View complete user information
   - BMI calculation display
   - Age calculation from birth date
   - Navigation to edit page

3. **User Form** (`/users/new`, `/users/:id/edit`)
   - Create new users
   - Edit existing users
   - Form validation
   - All user fields supported

### Components

- **UserList**: Paginated user table with actions
- **UserForm**: Create/Edit form with validation
- **UserDetails**: Detailed user information display

### API Service Layer

All API calls are centralized in the service layer:
- `src/services/api.js` - Axios configuration with interceptors
- `src/services/userService.js` - User-related API operations

## Environment Variables

### Backend (.env)

```properties
# Database
POSTGRES_DB=fitness_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
DB_USERNAME=postgres
DB_PASSWORD=postgres

# Server
SERVER_PORT=8080
POSTGRES_PORT=5432
```

### Frontend (.env)

```env
# Development
VITE_API_BASE_URL=http://localhost:9090/api
VITE_APP_NAME=Fitness Platform
```

### Frontend (.env.production)

```env
# Production (Docker)
VITE_API_BASE_URL=/api
VITE_APP_NAME=Fitness Platform
```

## User Model

### User Enums

**Gender:**
- MALE
- FEMALE
- OTHER
- PREFER_NOT_TO_SAY

**Experience Level:**
- BEGINNER
- INTERMEDIATE
- ADVANCED
- PROFESSIONAL

**Primary Goal:**
- WEIGHT_LOSS
- MUSCLE_GAIN
- STRENGTH
- ENDURANCE
- FLEXIBILITY
- GENERAL_FITNESS
- SPORTS_PERFORMANCE

### Password Requirements

- Minimum 8 characters
- Maximum 100 characters
- Must contain at least one uppercase letter
- Must contain at least one lowercase letter
- Must contain at least one digit

## Detailed Project Structure

```
fitness-platform/
├── docker-compose.yml
├── .env.example
├── README.md
├── POSTMAN_TESTING_GUIDE.md
├── fitness-platform-backend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/fitness/platform/
│       │   ├── config/
│       │   │   └── SecurityConfig.java
│       │   ├── controllers/
│       │   │   └── UserController.java
│       │   ├── dto/
│       │   │   ├── UserCreateRequest.java
│       │   │   ├── UserUpdateRequest.java
│       │   │   └── UserResponse.java
│       │   ├── entity/
│       │   │   └── User.java
│       │   ├── exception/
│       │   │   ├── GlobalExceptionHandler.java
│       │   │   └── ErrorResponse.java
│       │   ├── mappers/
│       │   │   └── UserMapper.java
│       │   ├── repository/
│       │   │   └── UserRepository.java
│       │   ├── services/
│       │   │   └── UserService.java
│       │   └── FitnessPlatformApplication.java
│       └── resources/
│           └── application.properties
└── fitness-platform-frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── .env
    ├── .env.production
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── App.css
        ├── index.css
        ├── components/
        │   ├── UserList.jsx
        │   ├── UserForm.jsx
        │   └── UserDetails.jsx
        └── services/
            ├── api.js
            └── userService.js
```

## Development Commands

### Backend

```bash
# Clean and compile
mvn clean compile

# Run tests
mvn test

# Package application
mvn clean package

# Run application
mvn spring-boot:run

# Skip tests during build
mvn clean package -DskipTests
```

### Frontend

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

### Docker

```bash
# Build all services
docker-compose build

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres

# Stop all services
docker-compose down

# Rebuild and restart
docker-compose up -d --build

# Remove all containers and volumes
docker-compose down -v

# Access PostgreSQL CLI
docker-compose exec postgres psql -U postgres -d fitness_db
```

## Testing

### Backend Testing

See [POSTMAN_TESTING_GUIDE.md](POSTMAN_TESTING_GUIDE.md) for comprehensive API testing with Postman.

### Frontend Testing

1. **Manual Testing**
   - Navigate to http://localhost:3000 (Docker) or http://localhost:5173 (dev)
   - Test all CRUD operations
   - Verify form validation
   - Check pagination

2. **Network Testing**
   - Open browser DevTools (F12)
   - Go to Network tab
   - Perform actions and verify API calls

## Security

### Password Requirements
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one digit

### Password Storage
- BCrypt hashing with default strength (10 rounds)
- Passwords never stored in plain text
- Salted automatically by BCrypt

### CORS Configuration
- Allows all origins in development
- Configure for specific origins in production
- Credentials support enabled

## Troubleshooting

### Backend won't start

1. **Check if PostgreSQL is running**
   ```bash
   docker ps | grep postgres
   ```

2. **Check database connection**
   - Verify credentials in `.env`
   - Ensure PostgreSQL port 5432 is accessible

3. **Port already in use**
   - Change `SERVER_PORT` in `.env`
   - Or stop the process using the port

### Frontend won't start

1. **Node version issues**
   - Ensure Node.js version is 20.19+ or 22.12+
   - Update Node.js if needed

2. **Dependencies not installed**
   ```bash
   cd fitness-platform-frontend
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **API connection issues**
   - Verify `VITE_API_BASE_URL` in `.env`
   - Check if backend is running
   - Check browser console for CORS errors

### Docker issues

1. **Port conflicts**
   - Check if ports 3000, 5432, or 9090 are in use
   - Change ports in `docker-compose.yml`

2. **Build failures**
   ```bash
   # Clean build
   docker-compose down -v
   docker-compose build --no-cache
   docker-compose up -d
   ```

3. **Database connection issues**
   ```bash
   # Check if database is healthy
   docker-compose ps

   # View database logs
   docker-compose logs postgres
   ```

## Project Status

### Completed Features

- ✅ User CRUD operations (Backend)
- ✅ RESTful API with pagination
- ✅ Password encryption and validation
- ✅ Global exception handling
- ✅ Database configuration
- ✅ Docker setup for backend
- ✅ React frontend with routing
- ✅ User List with pagination
- ✅ User Form (Create/Edit)
- ✅ User Details view
- ✅ Tailwind CSS styling
- ✅ Docker setup for frontend
- ✅ API service layer

### Future Enhancements

- 🔲 Authentication (JWT)
- 🔲 Workout Program management
- 🔲 User Progress tracking
- 🔲 Exercise library
- 🔲 Nutrition tracking
- 🔲 Goal setting and monitoring
- 🔲 User dashboard with statistics
- 🔲 Admin panel

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

This project is for educational purposes.

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review logs: `docker-compose logs -f`
3. Check database status: `docker-compose ps`

---

**Built with ❤️ using Spring Boot and React**
