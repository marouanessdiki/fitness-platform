# Docker Setup Guide - Fitness Platform

## 🚀 Quick Start

### Option 1: Using Start Script (Recommended)

**Windows:**
```bash
start.bat
```

**Mac/Linux:**
```bash
chmod +x start.sh
./start.sh
```

### Option 2: Manual Docker Compose

```bash
docker-compose up --build
```

That's it! Your application will be running at:
- **API:** http://localhost:8080
- **PostgreSQL:** localhost:5432
- **Health Check:** http://localhost:8080/actuator/health

---

## 📋 What Gets Created

### Services

1. **PostgreSQL Database**
   - Image: `postgres:16-alpine`
   - Port: `5432`
   - Database: `fitness_db`
   - Username: `postgres`
   - Password: `postgres`
   - Volume: `postgres_data` (data persists across restarts)

2. **Spring Boot Backend**
   - Built from local Dockerfile
   - Port: `8080`
   - Automatically connects to PostgreSQL
   - Runs as non-root user for security
   - Health checks enabled

### Networks

- `fitness-network` (bridge network for inter-service communication)

### Volumes

- `postgres_data` (persistent storage for database)

---

## 🔧 Common Commands

### Starting & Stopping

```bash
# Start all services (build if needed)
docker-compose up --build

# Start in detached mode (background)
docker-compose up -d

# Stop all services
docker-compose down

# Stop and remove volumes (deletes all data!)
docker-compose down -v
```

### Viewing Logs

```bash
# View all logs
docker-compose logs

# Follow logs in real-time
docker-compose logs -f

# View backend logs only
docker-compose logs -f backend

# View database logs only
docker-compose logs -f postgres

# Last 100 lines
docker-compose logs --tail=100
```

### Restarting Services

```bash
# Restart all services
docker-compose restart

# Restart backend only
docker-compose restart backend

# Restart database only
docker-compose restart postgres
```

### Rebuilding

```bash
# Rebuild backend image
docker-compose build backend

# Rebuild with no cache (clean build)
docker-compose build --no-cache

# Rebuild and start
docker-compose up --build
```

### Checking Status

```bash
# View running containers
docker-compose ps

# View detailed container info
docker-compose ps -a

# Check service health
docker-compose ps | grep healthy
```

---

## 🗄️ Database Commands

### Access PostgreSQL CLI

```bash
# Connect to database
docker-compose exec postgres psql -U postgres -d fitness_db

# Or use shorthand
docker exec -it fitness-platform-db psql -U postgres -d fitness_db
```

### PostgreSQL Commands (inside psql)

```sql
-- List all tables
\dt

-- Describe users table
\d users

-- View all users
SELECT * FROM users;

-- Count users
SELECT COUNT(*) FROM users;

-- Exit psql
\q
```

### Database Backup & Restore

```bash
# Backup database
docker-compose exec postgres pg_dump -U postgres fitness_db > backup.sql

# Restore database
cat backup.sql | docker-compose exec -T postgres psql -U postgres fitness_db
```

### Reset Database

```bash
# Method 1: Drop and recreate (keeps container)
docker-compose exec postgres psql -U postgres -c "DROP DATABASE fitness_db;"
docker-compose exec postgres psql -U postgres -c "CREATE DATABASE fitness_db;"
docker-compose restart backend

# Method 2: Remove volume and restart (nuclear option)
docker-compose down -v
docker-compose up -d
```

---

## 🧪 Testing the API

### Health Check

```bash
curl http://localhost:8080/actuator/health
```

Expected response:
```json
{
  "status": "UP"
}
```

### Create a User

```bash
curl -X POST http://localhost:8080/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123",
    "firstName": "Test",
    "lastName": "User",
    "birthDate": "1990-01-01",
    "gender": "MALE",
    "weight": 75.0,
    "height": 180.0,
    "experienceLevel": "BEGINNER",
    "primaryGoal": "MUSCLE_GAIN"
  }'
```

### List Users

```bash
curl http://localhost:8080/api/users
```

### Get User by ID

```bash
curl http://localhost:8080/api/users/{user-id}
```

---

## 🐛 Troubleshooting

### Port Already in Use

**Error:** `Bind for 0.0.0.0:8080 failed: port is already allocated`

**Solution:** Change ports in `docker-compose.yml`:

```yaml
services:
  backend:
    ports:
      - "8081:8080"  # External:Internal

  postgres:
    ports:
      - "5433:5432"
```

### Backend Won't Start

```bash
# Check backend logs
docker-compose logs backend

# Common issues:
# 1. Database not ready - wait a few seconds and check again
# 2. Build failed - rebuild with no cache
docker-compose build --no-cache backend
docker-compose up -d
```

### Database Connection Failed

```bash
# Check if PostgreSQL is healthy
docker-compose ps postgres

# Check PostgreSQL logs
docker-compose logs postgres

# Restart PostgreSQL
docker-compose restart postgres

# If still failing, recreate containers
docker-compose down
docker-compose up -d
```

### Container Keeps Restarting

```bash
# View logs to see error
docker-compose logs backend

# Check container status
docker-compose ps

# Check resource usage
docker stats
```

### Clean Slate (Reset Everything)

```bash
# Stop all containers
docker-compose down

# Remove volumes (deletes data)
docker-compose down -v

# Remove images
docker rmi fitness-platform-backend

# Remove all unused Docker resources
docker system prune -a

# Start fresh
docker-compose up --build
```

---

## 🔐 Security Considerations

### Default Credentials

The default setup uses:
- **Database User:** `postgres`
- **Database Password:** `postgres`

**⚠️ IMPORTANT:** Change these for production!

### Production Setup

1. **Create `.env` file from template:**
   ```bash
   cp .env.example .env
   ```

2. **Update credentials in `.env`:**
   ```env
   POSTGRES_USER=your_secure_user
   POSTGRES_PASSWORD=your_secure_password
   DB_USERNAME=your_secure_user
   DB_PASSWORD=your_secure_password
   ```

3. **Update `docker-compose.yml` to use env vars:**
   ```yaml
   services:
     postgres:
       environment:
         POSTGRES_USER: ${POSTGRES_USER}
         POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
   ```

---

## 📊 Monitoring

### View Resource Usage

```bash
# Real-time stats
docker stats

# Container info
docker inspect fitness-platform-backend
docker inspect fitness-platform-db
```

### Health Checks

```bash
# Backend health
curl http://localhost:8080/actuator/health

# Database health
docker-compose exec postgres pg_isready -U postgres
```

---

## 🚢 Deployment

### Building for Production

1. **Multi-stage build** (already configured in Dockerfile)
2. **Non-root user** (already configured)
3. **Health checks** (already configured)

### Environment Variables

Set these in your production environment:

```bash
DB_USERNAME=production_user
DB_PASSWORD=secure_password
SPRING_DATASOURCE_URL=jdbc:postgresql://db-host:5432/fitness_db
```

### Docker Compose Override (Production)

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  backend:
    environment:
      SPRING_PROFILES_ACTIVE: production
      JAVA_OPTS: "-Xmx512m -Xms256m"
    restart: always

  postgres:
    volumes:
      - /var/lib/postgresql/data:/var/lib/postgresql/data
```

Run with:
```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

---

## 📝 Development Tips

### Live Reload

Spring Boot DevTools is included but disabled in Docker by default.

For development, run locally instead:
```bash
cd fitness-platform-backend
mvn spring-boot:run
```

Then use only the PostgreSQL container:
```bash
docker-compose up postgres
```

### Accessing Logs Files

```bash
# Copy logs from container
docker cp fitness-platform-backend:/app/logs ./local-logs
```

### Debugging

Add debug port to `docker-compose.yml`:

```yaml
services:
  backend:
    ports:
      - "8080:8080"
      - "5005:5005"  # Debug port
    environment:
      JAVA_OPTS: "-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005"
```

---

## 🎯 Best Practices

1. **Always use volumes for data persistence**
   ✅ Already configured for PostgreSQL

2. **Use health checks**
   ✅ Already configured for both services

3. **Run as non-root user**
   ✅ Backend runs as `spring` user

4. **Use multi-stage builds**
   ✅ Dockerfile uses build + runtime stages

5. **Don't commit sensitive data**
   ✅ `.env` is in `.gitignore`

6. **Use specific image tags**
   ✅ Using `postgres:16-alpine` not `latest`

---

## 📚 Additional Resources

- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Spring Boot Docker Guide](https://spring.io/guides/topicals/spring-boot-docker/)
- [PostgreSQL Docker Hub](https://hub.docker.com/_/postgres)

---

## ✅ Quick Reference Card

```bash
# START
docker-compose up -d

# STOP
docker-compose down

# LOGS
docker-compose logs -f backend

# REBUILD
docker-compose up --build

# RESET
docker-compose down -v && docker-compose up -d

# DATABASE ACCESS
docker-compose exec postgres psql -U postgres -d fitness_db

# HEALTH CHECK
curl http://localhost:8080/actuator/health
```

---

Happy coding! 🚀
