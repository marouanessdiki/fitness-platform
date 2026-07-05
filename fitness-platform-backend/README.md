# Fitness Platform Backend

Spring Boot REST API providing authentication, workout management, nutrition tracking, and admin features.

## Tech Stack

- **Java 17** + **Spring Boot 3.x**
- **Spring Security** + JWT authentication
- **Spring Data JPA** + PostgreSQL
- **Flyway** for migrations
- **Maven** build system

## Quick Start

```bash
# With Docker database
docker run -d --name fitness-db \
  -e POSTGRES_DB=fitness_db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres \
  -p 5433:5432 postgres:16-alpine

# Run application
./mvnw spring-boot:run
```

API available at `http://localhost:8080`

## Project Structure

```
src/main/java/com/fitness/
├── config/          # Security, CORS, OpenAPI configs
├── controller/      # REST controllers
├── dto/             # Request/Response DTOs
├── entity/          # JPA entities
├── repository/      # Data access layer
├── service/         # Business logic
└── exception/       # Custom exceptions
```

## Key Endpoints

| Endpoint | Description |
|----------|-------------|
| `POST /api/auth/*` | Authentication |
| `GET /api/exercises` | Exercise library |
| `POST /api/workouts/*` | Workout operations |
| `POST /api/nutrition/*` | Nutrition features |
| `GET /api/admin/*` | Admin operations |

## Testing

```bash
./mvnw test                    # Unit tests
./mvnw verify                  # Integration tests
./mvnw test jacoco:report      # Coverage report
```

## Build

```bash
./mvnw clean package -DskipTests
java -jar target/*.jar
```
