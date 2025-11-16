@echo off
echo 🏋️  Starting Fitness Platform...
echo.

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker is not running. Please start Docker Desktop and try again.
    exit /b 1
)

echo ✅ Docker is running
echo.

REM Stop any existing containers
echo 🧹 Cleaning up old containers...
docker-compose down

echo.
echo 🔨 Building and starting services...
docker-compose up --build -d

echo.
echo ⏳ Waiting for services to be healthy...
timeout /t 10 /nobreak >nul

echo.
echo ✅ Fitness Platform is running!
echo.
echo 📡 API is available at: http://localhost:8080
echo 🗄️  PostgreSQL is available at: localhost:5432
echo.
echo 📋 Useful commands:
echo   - View logs:        docker-compose logs -f backend
echo   - Stop services:    docker-compose down
echo   - Restart backend:  docker-compose restart backend
echo   - Access database:  docker-compose exec postgres psql -U postgres -d fitness_db
echo.
echo 🧪 Test the API:
echo   curl http://localhost:8080/api/users
echo   curl http://localhost:8080/actuator/health
echo.
pause
