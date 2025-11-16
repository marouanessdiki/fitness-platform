#!/bin/bash

echo "🏋️  Starting Fitness Platform..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker Desktop and try again."
    exit 1
fi

echo "✅ Docker is running"
echo ""

# Stop any existing containers
echo "🧹 Cleaning up old containers..."
docker-compose down

echo ""
echo "🔨 Building and starting services..."
docker-compose up --build -d

echo ""
echo "⏳ Waiting for services to be healthy..."
sleep 10

# Check service health
if docker-compose ps | grep -q "healthy"; then
    echo ""
    echo "✅ Fitness Platform is running!"
    echo ""
    echo "📡 API is available at: http://localhost:8080"
    echo "🗄️  PostgreSQL is available at: localhost:5432"
    echo ""
    echo "📋 Useful commands:"
    echo "  - View logs:        docker-compose logs -f backend"
    echo "  - Stop services:    docker-compose down"
    echo "  - Restart backend:  docker-compose restart backend"
    echo "  - Access database:  docker-compose exec postgres psql -U postgres -d fitness_db"
    echo ""
    echo "🧪 Test the API:"
    echo "  curl http://localhost:8080/api/users"
    echo "  curl http://localhost:8080/actuator/health"
else
    echo ""
    echo "⚠️  Services are starting... Run 'docker-compose logs -f' to monitor progress"
fi
