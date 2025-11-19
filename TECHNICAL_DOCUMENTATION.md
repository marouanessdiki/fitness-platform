# 🏋️ **FITNESS PLATFORM - COMPLETE TECHNICAL DOCUMENTATION**

---

## **TABLE OF CONTENTS**

1. [Project Overview](#1-project-overview)
2. [System Architecture](#2-system-architecture)
3. [Technology Stack](#3-technology-stack)
4. [Database Design](#4-database-design)
5. [Backend Architecture](#5-backend-architecture)
6. [Frontend Architecture](#6-frontend-architecture)
7. [Authentication & Authorization](#7-authentication--authorization)
8. [API Documentation](#8-api-documentation)
9. [Security Implementation](#9-security-implementation)
10. [Deployment Architecture](#10-deployment-architecture)
11. [File Structure](#11-file-structure)
12. [Data Flow](#12-data-flow)

---

## **1. PROJECT OVERVIEW**

### **1.1 Project Purpose**

A comprehensive web-based fitness coaching platform that provides:
- Personalized workout program generation
- Extensive exercise catalog with detailed instructions
- Scientific articles and fitness knowledge base
- Progress tracking and workout logging
- Role-based access for users and administrators

### **1.2 Key Features**

**For Regular Users:**
- Account creation with two-step registration
- Personalized fitness profile
- AI-powered workout program generator
- Exercise library with filters
- Workout logging and progress tracking
- Educational articles and resources

**For Administrators:**
- User management dashboard
- Exercise catalog management
- Article content management
- Platform analytics and statistics
- Content moderation tools

### **1.3 Target Audience**
- Fitness beginners seeking structured guidance
- Intermediate athletes looking for progression
- Personal trainers needing client management tools
- Fitness enthusiasts wanting to track progress

---

## **2. SYSTEM ARCHITECTURE**

### **2.1 High-Level Architecture**

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                          │
│                   (React SPA - Port 3000)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   User UI    │  │   Admin UI   │  │  Auth UI     │      │
│  │  Dashboard   │  │  Dashboard   │  │ Login/Signup │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP/REST API
                           │ (JSON over HTTPS)
┌──────────────────────────┴──────────────────────────────────┐
│                     APPLICATION LAYER                        │
│                (Spring Boot 3.5.7 - Port 9090)               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              SECURITY LAYER                          │   │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐     │   │
│  │  │ JWT Filter │→ │Spring      │→ │ Role-Based │     │   │
│  │  │            │  │ Security   │  │ Access     │     │   │
│  │  └────────────┘  └────────────┘  └────────────┘     │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              CONTROLLER LAYER                        │   │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐       │   │
│  │  │   Auth     │ │  Exercise  │ │  Program   │       │   │
│  │  │Controller  │ │ Controller │ │ Generator  │       │   │
│  │  └────────────┘ └────────────┘ └────────────┘       │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │               SERVICE LAYER                          │   │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐       │   │
│  │  │   Auth     │ │  Exercise  │ │  Program   │       │   │
│  │  │  Service   │ │  Service   │ │ Generator  │       │   │
│  │  └────────────┘ └────────────┘ └────────────┘       │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │            REPOSITORY LAYER (JPA)                    │   │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐       │   │
│  │  │   User     │ │  Exercise  │ │  Program   │       │   │
│  │  │Repository  │ │ Repository │ │ Repository │       │   │
│  │  └────────────┘ └────────────┘ └────────────┘       │   │
│  └──────────────────────────────────────────────────────┘   │
└──────────────────────────┬──────────────────────────────────┘
                           │ JDBC
                           │
┌──────────────────────────┴──────────────────────────────────┐
│                      DATA LAYER                              │
│               (PostgreSQL 16 - Port 6100)                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              DATABASE TABLES                         │   │
│  │  • users                • exercises                  │   │
│  │  • muscle_groups        • equipment                  │   │
│  │  • workout_programs     • workout_sessions           │   │
│  │  • session_exercises    • user_progress              │   │
│  │  • articles             • article_categories         │   │
│  │  • article_tags         • workout_logs               │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### **2.2 Component Interaction Flow**

```
User Action → React Component → Axios Request → Spring Controller
                                                      ↓
                                              JWT Validation
                                                      ↓
                                              Role Check
                                                      ↓
                                           Service Layer Logic
                                                      ↓
                                        Repository (JPA/Hibernate)
                                                      ↓
                                            PostgreSQL Database
                                                      ↓
                                              JSON Response
                                                      ↓
                                            React State Update
                                                      ↓
                                              UI Re-render
```

---

## **3. TECHNOLOGY STACK**

### **3.1 Backend Technologies**

#### **Core Framework**
```yaml
Framework: Spring Boot 3.5.7
Language: Java 17 (OpenJDK)
Build Tool: Maven 3.9
Package Manager: Maven Central Repository
```

#### **Spring Modules**
```xml
• spring-boot-starter-web       → REST API
• spring-boot-starter-data-jpa  → Database ORM
• spring-boot-starter-security  → Authentication & Authorization
• spring-boot-starter-validation → Bean Validation
• spring-boot-starter-actuator  → Health Monitoring
```

#### **Database**
```yaml
Database: PostgreSQL 16
Driver: org.postgresql:postgresql
ORM: Hibernate 6.6.33
Migration Tool: Flyway (planned)
Connection Pool: HikariCP
```

#### **Security**
```xml
JWT Library: io.jsonwebtoken:jjwt-api:0.12.3
Encryption: BCrypt Password Encoder
Algorithm: HMAC-SHA256
Token Expiration: 24 hours (86400000ms)
```

#### **Utilities**
```xml
Lombok: 1.18.30           → Boilerplate reduction
MapStruct: (planned)      → DTO mapping
Validation API: Jakarta   → Input validation
```

### **3.2 Frontend Technologies**

#### **Core Framework**
```json
{
  "framework": "React 18.2.0",
  "build-tool": "Vite 7.2.2",
  "language": "JavaScript ES6+",
  "package-manager": "npm"
}
```

#### **Key Libraries**
```json
{
  "react-router-dom": "^7.0.0",    // Client-side routing
  "axios": "^1.6.0",                // HTTP client
  "tailwindcss": "^3.4.0",          // Utility-first CSS
  "postcss": "^8.4.0",              // CSS processing
  "autoprefixer": "^10.4.0"         // CSS vendor prefixes
}
```

#### **State Management**
```javascript
// Global State: React Context API
AuthContext → User authentication state
ProgramContext → Workout program state (planned)
ProgressContext → User progress state (planned)

// Local State: useState, useReducer
Component-level state management
```

### **3.3 DevOps & Infrastructure**

#### **Containerization**
```yaml
Platform: Docker & Docker Compose
Base Images:
  - Backend: maven:3.9-eclipse-temurin-17-alpine
  - Frontend: node:20-alpine
  - Database: postgres:16-alpine
  - Runtime: eclipse-temurin:17-jre-alpine
```

#### **Ports Configuration**
```yaml
PostgreSQL: 6100:5432    (Host:Container)
Backend:    9090:8080
Frontend:   3000:80
```

#### **Version Control**
```yaml
System: Git
Repository: GitHub (marouanessdiki/fitness-platform)
Branching Strategy: Main branch (production-ready)
```

---

## **4. DATABASE DESIGN**

### **4.1 Entity Relationship Diagram (ERD)**

```
┌─────────────────────┐
│       USERS         │
├─────────────────────┤
│ id (UUID) PK        │
│ email (unique)      │
│ password_hash       │
│ first_name          │
│ last_name           │
│ birth_date          │
│ gender              │
│ weight              │
│ height              │
│ experience_level    │
│ primary_goal        │
│ role                │
│ profile_completed   │
│ is_active           │
│ email_verified      │
│ created_at          │
│ updated_at          │
└──────┬──────────────┘
       │
       │ 1:N
       │
       ├──────────────────────────┐
       ↓                          ↓
┌──────────────────┐    ┌──────────────────┐
│ WORKOUT_PROGRAMS │    │  USER_PROGRESS   │
├──────────────────┤    ├──────────────────┤
│ id PK            │    │ id PK            │
│ user_id FK       │    │ user_id FK       │
│ name             │    │ date             │
│ description      │    │ weight           │
│ goal             │    │ body_fat_%       │
│ duration_weeks   │    │ measurements     │
│ days_per_week    │    │ notes            │
│ split_type       │    │ created_at       │
│ difficulty_level │    └──────────────────┘
│ is_template      │
│ created_at       │
│ updated_at       │
└────┬─────────────┘
     │
     │ 1:N
     │
     ↓
┌──────────────────────┐
│  WORKOUT_SESSIONS    │
├──────────────────────┤
│ id PK                │
│ program_id FK        │
│ day_of_week          │
│ name                 │
│ focus                │
│ duration_minutes     │
│ created_at           │
└────┬─────────────────┘
     │
     │ 1:N
     │
     ↓
┌──────────────────────┐          ┌──────────────────┐
│  SESSION_EXERCISES   │───N:1───→│    EXERCISES     │
├──────────────────────┤          ├──────────────────┤
│ id PK                │          │ id PK            │
│ session_id FK        │          │ name             │
│ exercise_id FK       │          │ description      │
│ order_index          │          │ difficulty_level │
│ sets                 │          │ instructions     │
│ reps_min             │          │ image_url        │
│ reps_max             │          │ video_url        │
│ rest_seconds         │          │ is_active        │
│ notes                │          │ created_at       │
└──────────────────────┘          │ updated_at       │
                                  └────┬─────────────┘
                                       │
                    ┌──────────────────┼──────────────────┐
                    │                  │                  │
                    │ N:N              │ N:N              │
                    ↓                  ↓                  │
           ┌─────────────────┐  ┌──────────────┐        │
           │  MUSCLE_GROUPS  │  │  EQUIPMENT   │        │
           ├─────────────────┤  ├──────────────┤        │
           │ id PK           │  │ id PK        │        │
           │ name (unique)   │  │ name         │        │
           │ description     │  │ description  │        │
           │ display_order   │  │ category     │        │
           │ created_at      │  │ created_at   │        │
           │ updated_at      │  │ updated_at   │        │
           └─────────────────┘  └──────────────┘        │
                    ↑                  ↑                  │
                    └──────────────────┴──────────────────┘
                          Junction Tables:
                    • exercise_muscle_groups
                    • exercise_equipment


┌─────────────────────┐
│      ARTICLES       │
├─────────────────────┤
│ id PK               │
│ title               │
│ content (TEXT)      │
│ summary             │
│ category_id FK      │
│ author              │
│ source_url          │
│ is_scientific       │
│ is_verified         │
│ publication_date    │
│ views_count         │
│ likes_count         │
│ created_at          │
│ updated_at          │
└──────┬──────────────┘
       │
       ├─────────────────────┐
       │ N:1                 │ N:N (via junction)
       ↓                     ↓
┌─────────────────┐   ┌──────────────┐
│ARTICLE_CATEGORIES│   │ ARTICLE_TAGS │
├─────────────────┤   ├──────────────┤
│ id PK           │   │ id PK        │
│ name (unique)   │   │ name         │
│ description     │   │ created_at   │
│ created_at      │   └──────────────┘
│ updated_at      │
└─────────────────┘
```

### **4.2 Database Tables (Detailed Schema)**

#### **USERS Table**
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    birth_date DATE,
    gender VARCHAR(20),                    -- MALE, FEMALE, OTHER, PREFER_NOT_TO_SAY
    weight DECIMAL(5,2),                   -- in kg
    height DECIMAL(5,2),                   -- in cm
    experience_level VARCHAR(20),          -- BEGINNER, INTERMEDIATE, ADVANCED, PROFESSIONAL
    primary_goal VARCHAR(50),              -- MUSCLE_GAIN, WEIGHT_LOSS, STRENGTH, etc.
    role VARCHAR(20) DEFAULT 'USER',       -- USER, ADMIN, PREMIUM
    profile_completed BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(is_active);
```

#### **EXERCISES Table**
```sql
CREATE TABLE exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    difficulty_level VARCHAR(20),          -- BEGINNER, INTERMEDIATE, ADVANCED
    instructions TEXT,
    image_url VARCHAR(500),
    video_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_exercises_difficulty ON exercises(difficulty_level);
CREATE INDEX idx_exercises_active ON exercises(is_active);
CREATE INDEX idx_exercises_name ON exercises(name);
```

#### **MUSCLE_GROUPS Table**
```sql
CREATE TABLE muscle_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    display_order INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Example data:
-- Chest, Back, Shoulders, Biceps, Triceps, Forearms,
-- Quadriceps, Hamstrings, Glutes, Calves,
-- Abs, Obliques, Lower Back
```

#### **EQUIPMENT Table**
```sql
CREATE TABLE equipment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    category VARCHAR(50),                  -- FREE_WEIGHTS, MACHINES, BODYWEIGHT, etc.
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Example data:
-- Barbell, Dumbbell, EZ-Bar, Kettlebell,
-- Cable Machine, Smith Machine, Leg Press Machine,
-- Pull-up Bar, Dip Station,
-- Resistance Bands, Bodyweight (none)
```

#### **Junction Tables**
```sql
-- Exercise to MuscleGroup (Many-to-Many)
CREATE TABLE exercise_muscle_groups (
    exercise_id UUID REFERENCES exercises(id) ON DELETE CASCADE,
    muscle_group_id UUID REFERENCES muscle_groups(id) ON DELETE CASCADE,
    is_primary BOOLEAN DEFAULT FALSE,      -- Primary vs Secondary muscle
    PRIMARY KEY (exercise_id, muscle_group_id)
);

-- Exercise to Equipment (Many-to-Many)
CREATE TABLE exercise_equipment (
    exercise_id UUID REFERENCES exercises(id) ON DELETE CASCADE,
    equipment_id UUID REFERENCES equipment(id) ON DELETE CASCADE,
    PRIMARY KEY (exercise_id, equipment_id)
);
```

#### **WORKOUT_PROGRAMS Table**
```sql
CREATE TABLE workout_programs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    goal VARCHAR(50),                      -- MUSCLE_GAIN, WEIGHT_LOSS, STRENGTH, etc.
    duration_weeks INTEGER,
    days_per_week INTEGER,                 -- 3, 4, 5, 6
    split_type VARCHAR(50),                -- FULL_BODY, UPPER_LOWER, PUSH_PULL_LEGS
    difficulty_level VARCHAR(20),
    is_template BOOLEAN DEFAULT FALSE,     -- Template vs User-specific
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_programs_user ON workout_programs(user_id);
CREATE INDEX idx_programs_template ON workout_programs(is_template);
```

#### **WORKOUT_SESSIONS Table**
```sql
CREATE TABLE workout_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    program_id UUID REFERENCES workout_programs(id) ON DELETE CASCADE,
    day_of_week INTEGER,                   -- 1-7 (Monday-Sunday)
    name VARCHAR(255),                     -- "Push Day", "Pull Day", etc.
    focus VARCHAR(255),                    -- "Chest, Shoulders, Triceps"
    estimated_duration_minutes INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sessions_program ON workout_sessions(program_id);
```

#### **SESSION_EXERCISES Table**
```sql
CREATE TABLE session_exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES workout_sessions(id) ON DELETE CASCADE,
    exercise_id UUID REFERENCES exercises(id),
    order_index INTEGER NOT NULL,          -- Exercise order in session
    sets INTEGER,
    reps_min INTEGER,
    reps_max INTEGER,
    rest_seconds INTEGER,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_session_exercises_session ON session_exercises(session_id);
CREATE INDEX idx_session_exercises_order ON session_exercises(session_id, order_index);
```

#### **USER_PROGRESS Table**
```sql
CREATE TABLE user_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    weight DECIMAL(5,2),
    body_fat_percentage DECIMAL(4,2),
    measurements JSONB,                    -- {"chest": 100, "arms": 35, "waist": 80, ...}
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_progress_user_date ON user_progress(user_id, date DESC);
```

#### **ARTICLES Table**
```sql
CREATE TABLE article_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(500) NOT NULL,
    content TEXT NOT NULL,
    summary TEXT,
    category_id UUID REFERENCES article_categories(id),
    author VARCHAR(255),
    source_url VARCHAR(500),
    is_scientific BOOLEAN DEFAULT FALSE,
    is_verified BOOLEAN DEFAULT FALSE,
    publication_date DATE,
    views_count INTEGER DEFAULT 0,
    likes_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE article_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE article_tag_mapping (
    article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
    tag_id UUID REFERENCES article_tags(id) ON DELETE CASCADE,
    PRIMARY KEY (article_id, tag_id)
);

CREATE INDEX idx_articles_category ON articles(category_id);
CREATE INDEX idx_articles_verified ON articles(is_verified);
CREATE INDEX idx_articles_published ON articles(publication_date DESC);
```

### **4.3 Sample Data Structure**

#### **Example User Record**
```json
{
  "id": "329c38a4-c502-42fb-b2ab-854229bd3f5f",
  "email": "marouanessdiki@gmail.com",
  "firstName": "MAROUANE",
  "lastName": "ES-SDIKI",
  "birthDate": "2004-03-23",
  "gender": "MALE",
  "weight": 82.00,
  "height": 183.00,
  "experienceLevel": "INTERMEDIATE",
  "primaryGoal": "MUSCLE_GAIN",
  "role": "USER",
  "profileCompleted": true,
  "isActive": true,
  "emailVerified": false
}
```

#### **Example Exercise Record**
```json
{
  "id": "a1b2c3d4-...",
  "name": "Barbell Bench Press",
  "description": "Compound chest exercise",
  "difficultyLevel": "INTERMEDIATE",
  "instructions": "1. Lie flat on bench...\n2. Grip barbell...",
  "muscleGroups": [
    {"id": "...", "name": "Chest", "isPrimary": true},
    {"id": "...", "name": "Triceps", "isPrimary": false},
    {"id": "...", "name": "Shoulders", "isPrimary": false}
  ],
  "equipment": [
    {"id": "...", "name": "Barbell"},
    {"id": "...", "name": "Flat Bench"}
  ]
}
```

---

## **5. BACKEND ARCHITECTURE**

### **5.1 Package Structure**

```
fitness-platform-backend/
└── src/
    └── main/
        ├── java/
        │   └── com/
        │       └── fitness/
        │           └── platform/
        │               ├── FitnessPlatformApplication.java  [Main]
        │               │
        │               ├── config/                [Configuration]
        │               │   ├── SecurityConfig.java
        │               │   ├── JwtAuthenticationFilter.java
        │               │   └── CorsConfig.java
        │               │
        │               ├── controller/            [REST Controllers]
        │               │   ├── AuthController.java
        │               │   ├── UserController.java
        │               │   ├── ExerciseController.java   [Planned]
        │               │   ├── ProgramController.java    [Planned]
        │               │   └── ArticleController.java    [Planned]
        │               │
        │               ├── service/               [Business Logic]
        │               │   ├── AuthService.java
        │               │   ├── UserService.java
        │               │   ├── JwtService.java
        │               │   ├── CustomUserDetailsService.java
        │               │   ├── ExerciseService.java      [Planned]
        │               │   ├── ProgramGeneratorService.java [Planned]
        │               │   └── ArticleService.java       [Planned]
        │               │
        │               ├── repository/            [Data Access]
        │               │   ├── UserRepository.java
        │               │   ├── ExerciseRepository.java
        │               │   ├── MuscleGroupRepository.java
        │               │   ├── EquipmentRepository.java
        │               │   ├── WorkoutProgramRepository.java
        │               │   └── ArticleRepository.java    [Planned]
        │               │
        │               ├── entity/                [Database Models]
        │               │   ├── User.java
        │               │   ├── Exercise.java
        │               │   ├── MuscleGroup.java
        │               │   ├── Equipment.java
        │               │   ├── WorkoutProgram.java
        │               │   ├── WorkoutSession.java
        │               │   ├── SessionExercise.java
        │               │   ├── UserProgress.java
        │               │   ├── Article.java             [Planned]
        │               │   └── [Enums]
        │               │       ├── Gender.java
        │               │       ├── ExperienceLevel.java
        │               │       ├── PrimaryGoal.java
        │               │       └── UserRole.java
        │               │
        │               ├── dto/                   [Data Transfer Objects]
        │               │   ├── request/
        │               │   │   ├── LoginRequest.java
        │               │   │   ├── RegisterRequest.java
        │               │   │   ├── ProfileUpdateRequest.java
        │               │   │   ├── ExerciseCreateRequest.java  [Planned]
        │               │   │   └── ProgramGenerationRequest.java [Planned]
        │               │   └── response/
        │               │       ├── AuthResponse.java
        │               │       ├── UserResponse.java
        │               │       ├── ExerciseDTO.java      [Planned]
        │               │       └── ProgramDTO.java       [Planned]
        │               │
        │               ├── mapper/                [DTO Mappers]
        │               │   ├── UserMapper.java
        │               │   └── ExerciseMapper.java       [Planned]
        │               │
        │               ├── exception/             [Custom Exceptions]
        │               │   ├── GlobalExceptionHandler.java
        │               │   ├── EmailAlreadyExistsException.java
        │               │   ├── InvalidCredentialsException.java
        │               │   ├── ResourceNotFoundException.java [Planned]
        │               │   └── ErrorResponse.java
        │               │
        │               └── util/                  [Utilities]
        │                   └── [Future utilities]
        │
        └── resources/
            ├── application.properties        [Configuration]
            ├── application-dev.properties    [Dev config]
            ├── application-prod.properties   [Prod config]
            └── db/
                └── migration/                [Flyway migrations - Planned]
                    ├── V1__Create_user_table.sql
                    ├── V2__Create_exercise_tables.sql
                    └── V3__Create_program_tables.sql
```

### **5.2 Layer Responsibilities**

#### **Controller Layer**
```java
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;

    // Responsibilities:
    // 1. HTTP request/response handling
    // 2. Input validation (@Valid)
    // 3. HTTP status code management
    // 4. No business logic

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
        @Valid @RequestBody RegisterRequest request) {

        AuthResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
```

#### **Service Layer**
```java
@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    // Responsibilities:
    // 1. Business logic implementation
    // 2. Transaction management (@Transactional)
    // 3. Data validation
    // 4. Coordination between repositories
    // 5. Error handling

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        // Check if email exists
        if (userRepository.existsByEmail(request.email())) {
            throw new EmailAlreadyExistsException("Email already registered");
        }

        // Create user
        User user = new User();
        user.setEmail(request.email());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        // ... set other fields

        user = userRepository.save(user);

        // Generate JWT
        String token = jwtService.generateToken(user.getEmail(), user.getId());

        return AuthResponse.builder()
            .token(token)
            .userId(user.getId().toString())
            .role(user.getRole())
            .build();
    }
}
```

#### **Repository Layer**
```java
@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    // Responsibilities:
    // 1. Database operations (CRUD)
    // 2. Custom queries
    // 3. No business logic

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    @Query("SELECT u FROM User u WHERE u.isActive = true AND u.role = :role")
    List<User> findActiveUsersByRole(@Param("role") UserRole role);
}
```

### **5.3 Spring Security Configuration**

```java
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final UserDetailsService userDetailsService;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            // Disable CSRF (not needed for stateless JWT)
            .csrf(csrf -> csrf.disable())

            // Configure CORS
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))

            // Stateless session (no server-side sessions)
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

            // Authorization rules
            .authorizeHttpRequests(auth -> auth
                // Public endpoints
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/actuator/health", "/actuator/info").permitAll()
                .requestMatchers("/error").permitAll()

                // Admin-only endpoints
                .requestMatchers("/api/admin/**").hasRole("ADMIN")

                // All other requests require authentication
                .anyRequest().authenticated()
            )

            // Add JWT filter
            .authenticationProvider(authenticationProvider())
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
```

### **5.4 JWT Implementation**

```java
@Service
@Slf4j
public class JwtService {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.expiration}")
    private Long expiration;

    // Generate token with user info
    public String generateToken(String email, UUID userId) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", userId.toString());

        return Jwts.builder()
            .setClaims(claims)
            .setSubject(email)
            .setIssuedAt(new Date())
            .setExpiration(new Date(System.currentTimeMillis() + expiration))
            .signWith(getSigningKey(), SignatureAlgorithm.HS256)
            .compact();
    }

    // Extract email from token
    public String extractEmail(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    // Validate token
    public Boolean validateToken(String token, String email) {
        final String tokenEmail = extractEmail(token);
        return (tokenEmail.equals(email) && !isTokenExpired(token));
    }

    private Key getSigningKey() {
        byte[] keyBytes = Decoders.BASE64.decode(secret);
        return Keys.hmacShaKeyFor(keyBytes);
    }
}
```

### **5.5 Exception Handling**

```java
@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    // Handle custom business exceptions
    @ExceptionHandler(EmailAlreadyExistsException.class)
    public ResponseEntity<ErrorResponse> handleEmailAlreadyExists(
        EmailAlreadyExistsException ex, WebRequest request) {

        ErrorResponse error = new ErrorResponse(
            HttpStatus.CONFLICT.value(),
            ex.getMessage(),
            LocalDateTime.now(),
            request.getDescription(false)
        );
        return new ResponseEntity<>(error, HttpStatus.CONFLICT);
    }

    // Handle validation errors
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidationErrors(
        MethodArgumentNotValidException ex) {

        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(error ->
            errors.put(error.getField(), error.getDefaultMessage())
        );

        ErrorResponse errorResponse = new ErrorResponse(
            HttpStatus.BAD_REQUEST.value(),
            "Validation failed",
            errors,
            LocalDateTime.now()
        );
        return new ResponseEntity<>(errorResponse, HttpStatus.BAD_REQUEST);
    }

    // Handle generic exceptions
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGenericException(
        Exception ex, WebRequest request) {

        log.error("Unexpected error occurred", ex);

        ErrorResponse error = new ErrorResponse(
            HttpStatus.INTERNAL_SERVER_ERROR.value(),
            "An unexpected error occurred. Please try again later.",
            LocalDateTime.now(),
            request.getDescription(false)
        );
        return new ResponseEntity<>(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
```

---

## **6. FRONTEND ARCHITECTURE**

### **6.1 Project Structure**

```
fitness-platform-frontend/
├── public/
│   ├── index.html
│   └── vite.svg
│
├── src/
│   ├── main.jsx                    [Entry point]
│   ├── App.jsx                     [Root component]
│   ├── App.css
│   ├── index.css                   [Tailwind imports]
│   │
│   ├── components/                 [Reusable components]
│   │   ├── ProtectedRoute.jsx      [Route protection HOC]
│   │   ├── UserList.jsx            [User management table]
│   │   ├── UserForm.jsx            [User CRUD form]
│   │   ├── UserDetails.jsx         [User detail view]
│   │   ├── ExerciseCard.jsx        [Planned - Exercise display]
│   │   ├── WorkoutCard.jsx         [Planned - Workout display]
│   │   └── ProgressChart.jsx       [Planned - Chart component]
│   │
│   ├── pages/                      [Page components]
│   │   ├── Login.jsx               [Login page]
│   │   ├── Register.jsx            [Registration page]
│   │   ├── CompleteProfile.jsx     [Profile completion]
│   │   ├── AdminDashboard.jsx      [Admin dashboard]
│   │   ├── UserDashboard.jsx       [User dashboard]
│   │   ├── ExerciseList.jsx        [Planned - Exercise catalog]
│   │   ├── ExerciseDetail.jsx      [Planned - Exercise details]
│   │   ├── ProgramGenerator.jsx    [Planned - Program wizard]
│   │   ├── ProgramView.jsx         [Planned - Program display]
│   │   ├── WorkoutSession.jsx      [Planned - Active workout]
│   │   ├── ProgressDashboard.jsx   [Planned - Progress tracking]
│   │   └── ArticleList.jsx         [Planned - Articles]
│   │
│   ├── context/                    [React Context]
│   │   ├── AuthContext.jsx         [Auth state management]
│   │   ├── ProgramContext.jsx      [Planned - Program state]
│   │   └── ProgressContext.jsx     [Planned - Progress state]
│   │
│   ├── services/                   [API Services]
│   │   ├── api.js                  [Axios configuration]
│   │   ├── authService.js          [Auth API calls]
│   │   ├── userService.js          [User API calls]
│   │   ├── exerciseService.js      [Planned - Exercise API]
│   │   ├── programService.js       [Planned - Program API]
│   │   └── articleService.js       [Planned - Article API]
│   │
│   ├── hooks/                      [Custom React hooks]
│   │   ├── useAuth.js              [Auth hook (from context)]
│   │   ├── useLocalStorage.js      [Planned - Local storage]
│   │   └── useDebounce.js          [Planned - Debounce utility]
│   │
│   └── utils/                      [Utility functions]
│       ├── constants.js            [Planned - App constants]
│       ├── validators.js           [Planned - Form validation]
│       └── formatters.js           [Planned - Data formatting]
│
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── eslint.config.js
```

### **6.2 React Router Configuration**

```javascript
// App.jsx - Complete routing structure

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* ========== PUBLIC ROUTES ========== */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* ========== AUTH-ONLY ROUTES ========== */}
          {/* Requires authentication but NOT profile completion */}
          <Route path="/complete-profile" element={
            <ProtectedRoute>
              <CompleteProfile />
            </ProtectedRoute>
          } />

          {/* ========== USER ROUTES ========== */}
          {/* Requires authentication AND profile completion */}
          <Route path="/" element={
            <ProtectedRoute requireProfileComplete>
              <DashboardRedirect />  {/* Auto-redirect based on role */}
            </ProtectedRoute>
          } />

          <Route path="/dashboard" element={
            <ProtectedRoute requireProfileComplete>
              <UserDashboard />
            </ProtectedRoute>
          } />

          <Route path="/exercises" element={
            <ProtectedRoute requireProfileComplete>
              <ExerciseList />
            </ProtectedRoute>
          } />

          <Route path="/exercises/:id" element={
            <ProtectedRoute requireProfileComplete>
              <ExerciseDetail />
            </ProtectedRoute>
          } />

          <Route path="/programs/generate" element={
            <ProtectedRoute requireProfileComplete>
              <ProgramGenerator />
            </ProtectedRoute>
          } />

          <Route path="/programs/:id" element={
            <ProtectedRoute requireProfileComplete>
              <ProgramView />
            </ProtectedRoute>
          } />

          <Route path="/workout/:sessionId" element={
            <ProtectedRoute requireProfileComplete>
              <WorkoutSession />
            </ProtectedRoute>
          } />

          <Route path="/progress" element={
            <ProtectedRoute requireProfileComplete>
              <ProgressDashboard />
            </ProtectedRoute>
          } />

          <Route path="/articles" element={
            <ProtectedRoute requireProfileComplete>
              <ArticleList />
            </ProtectedRoute>
          } />

          {/* ========== ADMIN ROUTES ========== */}
          {/* Requires ADMIN role */}
          <Route path="/admin" element={
            <ProtectedRoute requireProfileComplete requireRole="ADMIN">
              <AdminDashboard />
            </ProtectedRoute>
          } />

          <Route path="/admin/users" element={
            <ProtectedRoute requireProfileComplete requireRole="ADMIN">
              <UserList />
            </ProtectedRoute>
          } />

          <Route path="/admin/exercises" element={
            <ProtectedRoute requireProfileComplete requireRole="ADMIN">
              <ExerciseManagement />
            </ProtectedRoute>
          } />

          <Route path="/admin/articles" element={
            <ProtectedRoute requireProfileComplete requireRole="ADMIN">
              <ArticleManagement />
            </ProtectedRoute>
          } />

          {/* ========== 404 HANDLER ========== */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}
```

### **6.3 State Management (Context API)**

```javascript
// AuthContext.jsx - Global auth state

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize auth state from localStorage
  useEffect(() => {
    const storedUser = authService.getCurrentUser();
    setUser(storedUser);
    setLoading(false);
  }, []);

  // Login function
  const login = async (credentials) => {
    const userData = await authService.login(credentials);
    setUser(userData);
    return userData;
  };

  // Register function
  const register = async (userData) => {
    const newUser = await authService.register(userData);
    setUser(newUser);
    return newUser;
  };

  // Complete profile function
  const completeProfile = async (userId, profileData) => {
    await authService.completeProfile(userId, profileData);
    const updatedUser = { ...user, profileCompleted: true };
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  // Logout function
  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const value = {
    user,
    login,
    register,
    completeProfile,
    logout,
    isAuthenticated: !!user,
    isProfileCompleted: user?.profileCompleted || false,
    isAdmin: user?.role === 'ADMIN',
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for using auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
```

### **6.4 API Service Layer**

```javascript
// api.js - Axios configuration

import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:9090/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('API Request:', config.method.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('Response Error:', error.response || error);

    // Handle 401 Unauthorized - redirect to login
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }

    // Handle 403 Forbidden - show access denied
    if (error.response?.status === 403) {
      console.error('Access denied');
    }

    return Promise.reject(error);
  }
);

export default api;
```

```javascript
// authService.js - Authentication API calls

import api from './api';

const authService = {
  // Register new user
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data));
    }
    return response.data;
  },

  // Login existing user
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data));
    }
    return response.data;
  },

  // Complete user profile
  completeProfile: async (userId, profileData) => {
    const response = await api.put(`/auth/profile/${userId}`, profileData);
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
      user.profileCompleted = true;
      localStorage.setItem('user', JSON.stringify(user));
    }
    return response.data;
  },

  // Logout
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Get current user from localStorage
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    if (userStr) return JSON.parse(userStr);
    return null;
  },

  // Get token
  getToken: () => {
    return localStorage.getItem('token');
  },

  // Check if authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },

  // Check if profile completed
  isProfileCompleted: () => {
    const user = authService.getCurrentUser();
    return user?.profileCompleted || false;
  }
};

export default authService;
```

### **6.5 Component Patterns**

#### **Protected Route Component**
```javascript
// ProtectedRoute.jsx - Route protection with role check

const ProtectedRoute = ({
  children,
  requireProfileComplete = false,
  requireRole = null
}) => {
  const { isAuthenticated, isProfileCompleted, user, loading } = useAuth();

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Redirect to profile completion if required
  if (requireProfileComplete && !isProfileCompleted) {
    return <Navigate to="/complete-profile" replace />;
  }

  // Check role-based access
  if (requireRole && user?.role !== requireRole) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-red-600 mb-4">403</h1>
          <p className="text-xl text-gray-600">Access Denied</p>
          <p className="text-gray-500 mt-2">
            You don't have permission to access this page.
          </p>
          <button
            onClick={() => window.history.back()}
            className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Render protected content
  return children;
};
```

---

## **7. AUTHENTICATION & AUTHORIZATION**

### **7.1 Authentication Flow**

```
┌─────────────────────────────────────────────────────────────┐
│                     REGISTRATION FLOW                        │
└─────────────────────────────────────────────────────────────┘

1. User fills registration form (email, password, name)
   ↓
2. Frontend validates input (client-side)
   ↓
3. POST /api/auth/register
   {
     "email": "user@example.com",
     "password": "Password123",
     "firstName": "John",
     "lastName": "Doe"
   }
   ↓
4. Backend validates (@Valid annotations)
   ↓
5. Check if email already exists
   ↓
6. Hash password with BCrypt
   ↓
7. Create User entity (profileCompleted = false, role = USER)
   ↓
8. Save to database
   ↓
9. Generate JWT token (24h expiration)
   ↓
10. Return AuthResponse
   {
     "token": "eyJhbGci...",
     "userId": "uuid",
     "email": "user@example.com",
     "firstName": "John",
     "lastName": "Doe",
     "profileCompleted": false,
     "role": "USER"
   }
   ↓
11. Frontend stores token + user in localStorage
   ↓
12. Redirect to /complete-profile


┌─────────────────────────────────────────────────────────────┐
│                   PROFILE COMPLETION FLOW                    │
└─────────────────────────────────────────────────────────────┘

1. User fills profile form (birthDate, gender, weight, height, etc.)
   ↓
2. Frontend validates input
   ↓
3. PUT /api/auth/profile/{userId}
   {
     "birthDate": "1990-01-01",
     "gender": "MALE",
     "weight": 75.5,
     "height": 180.0,
     "experienceLevel": "INTERMEDIATE",
     "primaryGoal": "MUSCLE_GAIN"
   }
   ↓
4. Backend validates with JWT
   ↓
5. Update User entity (profileCompleted = true)
   ↓
6. Save to database
   ↓
7. Return 204 No Content
   ↓
8. Frontend updates user in localStorage
   ↓
9. Redirect to dashboard (role-based)


┌─────────────────────────────────────────────────────────────┐
│                       LOGIN FLOW                             │
└─────────────────────────────────────────────────────────────┘

1. User enters credentials (email, password)
   ↓
2. POST /api/auth/login
   {
     "email": "user@example.com",
     "password": "Password123"
   }
   ↓
3. Find user by email
   ↓
4. Verify password with BCrypt
   ↓
5. Check if account is active
   ↓
6. Generate new JWT token
   ↓
7. Return AuthResponse (same as registration)
   ↓
8. Frontend stores token + user
   ↓
9. Redirect based on profileCompleted:
   - false → /complete-profile
   - true → / (auto-redirect to role-based dashboard)


┌─────────────────────────────────────────────────────────────┐
│                   AUTHENTICATED REQUEST FLOW                 │
└─────────────────────────────────────────────────────────────┘

1. User clicks "My Programs"
   ↓
2. Frontend makes API call
   GET /api/programs
   Headers: { Authorization: "Bearer eyJhbGci..." }
   ↓
3. Request hits JwtAuthenticationFilter
   ↓
4. Extract token from Authorization header
   ↓
5. Validate token signature & expiration
   ↓
6. Extract email from token
   ↓
7. Load UserDetails from database
   ↓
8. Set Authentication in SecurityContext
   ↓
9. Request proceeds to controller
   ↓
10. Controller method executes
   ↓
11. Service layer accesses SecurityContext to get current user
   ↓
12. Return data to frontend
```

### **7.2 JWT Token Structure**

```javascript
// JWT Token Anatomy

// HEADER
{
  "alg": "HS256",                    // HMAC-SHA256 algorithm
  "typ": "JWT"                       // Token type
}

// PAYLOAD (Claims)
{
  "userId": "329c38a4-c502-42fb-b2ab-854229bd3f5f",
  "sub": "user@example.com",         // Subject (email)
  "iat": 1700000000,                 // Issued at (timestamp)
  "exp": 1700086400                  // Expiration (iat + 24h)
}

// SIGNATURE
HMACSHA256(
  base64UrlEncode(header) + "." + base64UrlEncode(payload),
  secret_key_from_application_properties
)

// FINAL TOKEN
eyJhbGciOiJIUzI1NiJ9.eyJ1c2VySWQiOiIzMjljMzhhNC1jNTAyLTQyZmItYjJhYi04NTQyMjliZDNmNWYiLCJzdWIiOiJ1c2VyQGV4YW1wbGUuY29tIiwiaWF0IjoxNzAwMDAwMDAwLCJleHAiOjE3MDAwODY0MDB9.signature_hash
```

### **7.3 Role-Based Access Control (RBAC)**

```
┌─────────────────────────────────────────────────────────────┐
│                       USER ROLES                             │
└─────────────────────────────────────────────────────────────┘

USER (Default)
├─ Access to own profile
├─ View exercise catalog
├─ Generate workout programs
├─ View articles
├─ Log workouts
├─ Track progress
└─ Cannot access admin features

ADMIN
├─ All USER permissions
├─ View all users
├─ Manage users (CRUD)
├─ Manage exercises (CRUD)
├─ Manage articles (CRUD)
├─ View platform analytics
└─ Content moderation

PREMIUM (Planned)
├─ All USER permissions
├─ Advanced program generator
├─ Nutrition plans
├─ Priority support
└─ No ads


┌─────────────────────────────────────────────────────────────┐
│                   ACCESS CONTROL MATRIX                      │
└─────────────────────────────────────────────────────────────┘

Endpoint                      | USER  | ADMIN | Authentication
------------------------------|-------|-------|----------------
POST /api/auth/register       | ✓     | ✓     | No
POST /api/auth/login          | ✓     | ✓     | No
PUT /api/auth/profile/{id}    | ✓     | ✓     | Yes
GET /api/exercises            | ✓     | ✓     | Yes
POST /api/exercises           | ✗     | ✓     | Yes + ADMIN
PUT /api/exercises/{id}       | ✗     | ✓     | Yes + ADMIN
DELETE /api/exercises/{id}    | ✗     | ✓     | Yes + ADMIN
GET /api/programs             | ✓     | ✓     | Yes
POST /api/programs/generate   | ✓     | ✓     | Yes
GET /api/users                | ✗     | ✓     | Yes + ADMIN
PUT /api/users/{id}           | Own   | ✓     | Yes
DELETE /api/users/{id}        | ✗     | ✓     | Yes + ADMIN
GET /api/articles             | ✓     | ✓     | Yes
POST /api/articles            | ✗     | ✓     | Yes + ADMIN
```

---

## **8. API DOCUMENTATION**

### **8.1 Authentication Endpoints**

#### **POST /api/auth/register**
Register a new user account.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "Password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Validation:**
- email: Valid email format, unique
- password: Min 8 chars, contains uppercase, lowercase, digit
- firstName: 2-100 chars
- lastName: 2-100 chars

**Response (201 Created):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "type": "Bearer",
  "userId": "329c38a4-c502-42fb-b2ab-854229bd3f5f",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "profileCompleted": false,
  "role": "USER"
}
```

**Errors:**
- 409 Conflict: Email already exists
- 400 Bad Request: Validation errors

---

#### **POST /api/auth/login**
Login with existing credentials.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "Password123"
}
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "type": "Bearer",
  "userId": "329c38a4-c502-42fb-b2ab-854229bd3f5f",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "profileCompleted": true,
  "role": "USER"
}
```

**Errors:**
- 401 Unauthorized: Invalid credentials
- 401 Unauthorized: Account inactive

---

#### **PUT /api/auth/profile/{userId}**
Complete user profile with fitness data.

**Headers:**
```
Authorization: Bearer {token}
```

**Request:**
```json
{
  "birthDate": "1990-01-01",
  "gender": "MALE",
  "weight": 75.5,
  "height": 180.0,
  "experienceLevel": "INTERMEDIATE",
  "primaryGoal": "MUSCLE_GAIN"
}
```

**Validation:**
- birthDate: Past date
- gender: MALE | FEMALE | OTHER | PREFER_NOT_TO_SAY
- weight: >= 20.0 kg
- height: >= 50.0 cm
- experienceLevel: BEGINNER | INTERMEDIATE | ADVANCED | PROFESSIONAL
- primaryGoal: MUSCLE_GAIN | WEIGHT_LOSS | STRENGTH | ENDURANCE | etc.

**Response (204 No Content)**

**Errors:**
- 401 Unauthorized: Invalid/expired token
- 404 Not Found: User not found
- 400 Bad Request: Validation errors

---

### **8.2 User Endpoints (Planned)**

#### **GET /api/users**
Get paginated list of users (Admin only).

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- page: Page number (default: 0)
- size: Page size (default: 20)
- sort: Sort field (default: createdAt,desc)

**Response (200 OK):**
```json
{
  "content": [
    {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "USER",
      "profileCompleted": true,
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00"
    }
  ],
  "pageable": {
    "pageNumber": 0,
    "pageSize": 20
  },
  "totalElements": 100,
  "totalPages": 5
}
```

---

### **8.3 Exercise Endpoints (Planned)**

#### **GET /api/exercises**
Get paginated exercise catalog with filters.

**Query Parameters:**
- muscleGroup: Filter by muscle group ID
- equipment: Filter by equipment ID
- difficulty: BEGINNER | INTERMEDIATE | ADVANCED
- search: Search by name
- page, size, sort

**Response (200 OK):**
```json
{
  "content": [
    {
      "id": "uuid",
      "name": "Barbell Bench Press",
      "description": "Compound chest exercise",
      "difficultyLevel": "INTERMEDIATE",
      "muscleGroups": [
        {"id": "uuid", "name": "Chest", "isPrimary": true},
        {"id": "uuid", "name": "Triceps", "isPrimary": false}
      ],
      "equipment": [
        {"id": "uuid", "name": "Barbell"},
        {"id": "uuid", "name": "Flat Bench"}
      ],
      "imageUrl": "https://...",
      "videoUrl": "https://..."
    }
  ],
  "totalElements": 500
}
```

---

#### **POST /api/exercises**
Create new exercise (Admin only).

**Request:**
```json
{
  "name": "Barbell Bench Press",
  "description": "Compound chest exercise",
  "instructions": "1. Lie flat on bench...\n2. Grip barbell...",
  "difficultyLevel": "INTERMEDIATE",
  "muscleGroupIds": ["uuid1", "uuid2"],
  "equipmentIds": ["uuid1", "uuid2"],
  "imageUrl": "https://...",
  "videoUrl": "https://..."
}
```

**Response (201 Created):**
```json
{
  "id": "new-uuid",
  "name": "Barbell Bench Press",
  ...
}
```

---

### **8.4 Program Generator Endpoint (Planned)**

#### **POST /api/programs/generate**
Generate personalized workout program.

**Request:**
```json
{
  "goal": "MUSCLE_GAIN",
  "experienceLevel": "INTERMEDIATE",
  "daysPerWeek": 5,
  "availableEquipment": ["Barbell", "Dumbbell", "Pull-up Bar"],
  "focusAreas": ["Chest", "Back", "Legs"],
  "sessionDuration": 60
}
```

**Response (201 Created):**
```json
{
  "id": "program-uuid",
  "name": "5-Day Push/Pull/Legs - Muscle Gain",
  "durationWeeks": 12,
  "daysPerWeek": 5,
  "splitType": "PUSH_PULL_LEGS",
  "sessions": [
    {
      "id": "session-uuid",
      "dayOfWeek": 1,
      "name": "Push Day - Chest & Shoulders",
      "exercises": [
        {
          "exercise": {
            "id": "uuid",
            "name": "Barbell Bench Press"
          },
          "sets": 4,
          "repsMin": 8,
          "repsMax": 12,
          "restSeconds": 90
        },
        ...
      ]
    },
    ...
  ]
}
```

---

### **8.5 Progress Tracking Endpoints (Planned)**

#### **POST /api/progress**
Log progress entry.

**Request:**
```json
{
  "date": "2024-01-15",
  "weight": 76.2,
  "bodyFatPercentage": 15.5,
  "measurements": {
    "chest": 100,
    "arms": 35,
    "waist": 80,
    "legs": 60
  },
  "notes": "Feeling stronger this week"
}
```

**Response (201 Created)**

---

#### **GET /api/progress**
Get user progress history.

**Query Parameters:**
- startDate: Filter from date
- endDate: Filter to date
- limit: Number of entries

**Response (200 OK):**
```json
{
  "entries": [
    {
      "id": "uuid",
      "date": "2024-01-15",
      "weight": 76.2,
      "bodyFatPercentage": 15.5,
      "measurements": {...},
      "notes": "..."
    }
  ]
}
```

---

## **9. SECURITY IMPLEMENTATION**

### **9.1 Security Layers**

```
┌─────────────────────────────────────────────────────────────┐
│                    SECURITY ARCHITECTURE                     │
└─────────────────────────────────────────────────────────────┘

Layer 1: HTTPS/TLS (Production)
├─ Encrypted communication
├─ Certificate validation
└─ Secure data transmission

Layer 2: CORS Configuration
├─ Allowed origins: frontend URL
├─ Allowed methods: GET, POST, PUT, DELETE
├─ Allowed headers: Authorization, Content-Type
└─ Credentials: true

Layer 3: JWT Authentication
├─ Token-based stateless auth
├─ HMAC-SHA256 signature
├─ 24-hour expiration
└─ Secure secret key

Layer 4: Spring Security
├─ Password encryption (BCrypt)
├─ CSRF disabled (stateless)
├─ Session management: STATELESS
└─ Security filter chain

Layer 5: Input Validation
├─ @Valid annotations
├─ Bean Validation API
├─ Custom validators
└─ SQL injection prevention (JPA)

Layer 6: Role-Based Access Control
├─ Route-level protection
├─ Method-level security
├─ Role hierarchy
└─ Permission checks

Layer 7: Error Handling
├─ Generic error messages
├─ No stack trace exposure
├─ Logging (server-side only)
└─ Rate limiting (planned)
```

### **9.2 Password Security**

```java
// BCrypt Configuration
@Bean
public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
    // Default strength: 10 rounds
    // Cost factor: 2^10 = 1024 iterations
}

// Password Hashing Example
String plainPassword = "Password123";
String hashedPassword = passwordEncoder.encode(plainPassword);
// Result: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy

// Password Verification
boolean matches = passwordEncoder.matches(plainPassword, hashedPassword);
// Uses constant-time comparison to prevent timing attacks
```

**Password Requirements:**
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one digit
- Special characters recommended but not required

### **9.3 JWT Security**

```java
// JWT Secret Key Configuration (application.properties)
jwt.secret=${JWT_SECRET:404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970}
jwt.expiration=86400000  // 24 hours in milliseconds

// IMPORTANT: In production, use environment variable:
// export JWT_SECRET=$(openssl rand -base64 64)
```

**Token Security Measures:**
1. **Strong Secret Key**: 256-bit random key
2. **Short Expiration**: 24 hours (balance security vs UX)
3. **HTTPS Only**: Prevent token interception
4. **HttpOnly Cookies**: (Alternative to localStorage)
5. **Refresh Tokens**: (Planned for enhanced security)

### **9.4 Common Vulnerabilities Prevention**

```
┌─────────────────────────────────────────────────────────────┐
│                 OWASP TOP 10 PROTECTION                      │
└─────────────────────────────────────────────────────────────┘

1. Injection (SQL, NoSQL, etc.)
   ✓ JPA/Hibernate with parameterized queries
   ✓ No raw SQL queries
   ✓ Input validation

2. Broken Authentication
   ✓ JWT with secure secret
   ✓ BCrypt password hashing
   ✓ Account lockout (planned)
   ✓ Multi-factor auth (planned)

3. Sensitive Data Exposure
   ✓ Passwords never stored in plain text
   ✓ HTTPS in production
   ✓ Secure token storage
   ✓ No sensitive data in logs

4. XML External Entities (XXE)
   N/A - No XML processing

5. Broken Access Control
   ✓ Role-based access control
   ✓ Protected routes
   ✓ Method-level security
   ✓ User ownership validation

6. Security Misconfiguration
   ✓ Default security headers
   ✓ CORS properly configured
   ✓ Error handling configured
   ✓ Actuator endpoints secured

7. Cross-Site Scripting (XSS)
   ✓ React auto-escapes by default
   ✓ Content Security Policy (planned)
   ✓ Input sanitization

8. Insecure Deserialization
   ✓ JSON only (no custom serialization)
   ✓ Validation before deserialization

9. Using Components with Known Vulnerabilities
   ✓ Regular dependency updates
   ✓ Dependabot enabled
   ✓ npm audit / mvn dependency:check

10. Insufficient Logging & Monitoring
    ✓ SLF4J logging framework
    ✓ Security events logged
    ✓ Error tracking (planned)
    ✓ Monitoring (planned)
```

---

## **10. DEPLOYMENT ARCHITECTURE**

### **10.1 Docker Compose Configuration**

```yaml
# docker-compose.yml

version: '3.8'  # (Removed in your config - not needed)

services:
  # PostgreSQL Database
  postgres:
    image: postgres:16-alpine
    container_name: fitness-platform-db
    environment:
      POSTGRES_DB: fitness_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "6100:5432"    # Host:Container
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - fitness-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5
    restart: unless-stopped

  # Spring Boot Backend
  backend:
    build:
      context: ./fitness-platform-backend
      dockerfile: Dockerfile
    container_name: fitness-platform-backend
    environment:
      DB_USERNAME: postgres
      DB_PASSWORD: postgres
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/fitness_db
      JWT_SECRET: ${JWT_SECRET}
      JWT_EXPIRATION: 86400000
    ports:
      - "9090:8080"
    depends_on:
      postgres:
        condition: service_healthy
    networks:
      - fitness-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8080/actuator/health"]
      interval: 30s
      timeout: 3s
      retries: 3
    restart: unless-stopped

  # React Frontend
  frontend:
    build:
      context: ./fitness-platform-frontend
      dockerfile: Dockerfile
    container_name: fitness-platform-frontend
    ports:
      - "3000:80"
    depends_on:
      - backend
    networks:
      - fitness-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:80"]
      interval: 30s
      timeout: 3s
      retries: 3
    restart: unless-stopped

volumes:
  postgres_data:
    driver: local

networks:
  fitness-network:
    driver: bridge
```

### **10.2 Backend Dockerfile**

```dockerfile
# Multi-stage build for Spring Boot

# Stage 1: Build
FROM maven:3.9-eclipse-temurin-17-alpine AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -B
COPY src ./src
RUN mvn clean package -DskipTests -B

# Stage 2: Runtime
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
RUN addgroup -S spring && adduser -S spring -G spring
USER spring:spring
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
```

### **10.3 Frontend Dockerfile**

```dockerfile
# Multi-stage build for React

# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Production with Nginx
FROM nginx:alpine
RUN apk add --no-cache curl
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### **10.4 Nginx Configuration**

```nginx
# nginx.conf

server {
    listen 80;
    server_name localhost;

    root /usr/share/nginx/html;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript;

    # API proxy (if needed)
    location /api {
        proxy_pass http://backend:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # React Router - all routes to index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### **10.5 Environment Variables**

```bash
# Backend (.env or docker-compose environment)
DB_USERNAME=postgres
DB_PASSWORD=postgres
SPRING_DATASOURCE_URL=jdbc:postgresql://postgres:5432/fitness_db
JWT_SECRET=your-secret-key-here
JWT_EXPIRATION=86400000
SPRING_PROFILES_ACTIVE=prod

# Frontend (.env.production)
VITE_API_BASE_URL=http://localhost:9090/api
VITE_APP_NAME=Fitness Platform
```

### **10.6 Production Deployment Checklist**

```
□ Security
  □ Change default database credentials
  □ Generate strong JWT secret
  □ Enable HTTPS/TLS
  □ Configure firewall rules
  □ Implement rate limiting
  □ Enable CORS for production domain only

□ Database
  □ Set up automated backups
  □ Configure connection pooling
  □ Optimize indexes
  □ Set up monitoring

□ Backend
  □ Set SPRING_PROFILES_ACTIVE=prod
  □ Configure logging to files
  □ Set up error tracking (Sentry)
  □ Enable actuator metrics
  □ Configure health checks

□ Frontend
  □ Build with production mode
  □ Enable compression (gzip/brotli)
  □ Configure CDN
  □ Set cache headers
  □ Minify assets

□ DevOps
  □ Set up CI/CD pipeline
  □ Configure Docker registry
  □ Implement blue-green deployment
  □ Set up monitoring (Prometheus/Grafana)
  □ Configure log aggregation (ELK stack)
```

---

## **11. FILE STRUCTURE**

### **11.1 Complete Project Structure**

```
fitness-platform/
│
├── .git/                            [Git repository]
├── .claude/                         [Claude Code settings]
│   └── settings.local.json
│
├── docker-compose.yml               [Container orchestration]
├── .gitignore                       [Git ignore rules]
├── .env.example                     [Environment template]
├── README.md                        [Project documentation]
├── IMPLEMENTATION_ROADMAP.md        [Feature roadmap]
├── TECHNICAL_DOCUMENTATION.md       [This document]
├── DOCKER_GUIDE.md                  [Docker instructions]
├── POSTMAN_TESTING_GUIDE.md         [API testing guide]
│
├── fitness-platform-backend/        [Spring Boot Application]
│   ├── .dockerignore
│   ├── .gitignore
│   ├── Dockerfile
│   ├── pom.xml                      [Maven dependencies]
│   ├── mvnw                         [Maven wrapper]
│   ├── mvnw.cmd
│   ├── .mvn/
│   │   └── wrapper/
│   │       └── maven-wrapper.properties
│   │
│   └── src/
│       ├── main/
│       │   ├── java/
│       │   │   └── com/fitness/platform/
│       │   │       ├── FitnessPlatformApplication.java
│       │   │       ├── config/
│       │   │       │   ├── SecurityConfig.java
│       │   │       │   └── JwtAuthenticationFilter.java
│       │   │       ├── controller/
│       │   │       │   ├── AuthController.java
│       │   │       │   └── UserController.java
│       │   │       ├── service/
│       │   │       │   ├── AuthService.java
│       │   │       │   ├── UserService.java
│       │   │       │   ├── JwtService.java
│       │   │       │   └── CustomUserDetailsService.java
│       │   │       ├── repository/
│       │   │       │   ├── UserRepository.java
│       │   │       │   ├── ExerciseRepository.java
│       │   │       │   ├── MuscleGroupRepository.java
│       │   │       │   ├── EquipmentRepository.java
│       │   │       │   ├── WorkoutProgramRepository.java
│       │   │       │   └── WorkoutSessionRepository.java
│       │   │       ├── entity/
│       │   │       │   ├── User.java
│       │   │       │   ├── Exercise.java
│       │   │       │   ├── MuscleGroup.java
│       │   │       │   ├── Equipment.java
│       │   │       │   ├── WorkoutProgram.java
│       │   │       │   ├── WorkoutSession.java
│       │   │       │   ├── SessionExercise.java
│       │   │       │   ├── UserProgress.java
│       │   │       │   ├── Gender.java
│       │   │       │   ├── ExperienceLevel.java
│       │   │       │   ├── PrimaryGoal.java
│       │   │       │   └── UserRole.java
│       │   │       ├── dto/
│       │   │       │   ├── AuthResponse.java
│       │   │       │   ├── LoginRequest.java
│       │   │       │   ├── RegisterRequest.java
│       │   │       │   ├── ProfileUpdateRequest.java
│       │   │       │   ├── UserCreateRequest.java
│       │   │       │   ├── UserUpdateRequest.java
│       │   │       │   └── UserResponse.java
│       │   │       ├── mapper/
│       │   │       │   └── UserMapper.java
│       │   │       └── exception/
│       │   │           ├── GlobalExceptionHandler.java
│       │   │           ├── EmailAlreadyExistsException.java
│       │   │           └── InvalidCredentialsException.java
│       │   │
│       │   └── resources/
│       │       └── application.properties
│       │
│       └── test/
│           └── java/
│               └── com/fitness/platform/
│                   └── FitnessPlatformApplicationTests.java
│
├── fitness-platform-frontend/       [React Application]
│   ├── .gitignore
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── eslint.config.js
│   ├── index.html
│   │
│   ├── public/
│   │   └── vite.svg
│   │
│   └── src/
│       ├── main.jsx                 [Entry point]
│       ├── App.jsx                  [Root component]
│       ├── App.css
│       ├── index.css
│       │
│       ├── components/
│       │   ├── ProtectedRoute.jsx
│       │   ├── UserList.jsx
│       │   ├── UserForm.jsx
│       │   └── UserDetails.jsx
│       │
│       ├── pages/
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   ├── CompleteProfile.jsx
│       │   ├── AdminDashboard.jsx
│       │   └── UserDashboard.jsx
│       │
│       ├── context/
│       │   └── AuthContext.jsx
│       │
│       ├── services/
│       │   ├── api.js
│       │   ├── authService.js
│       │   └── userService.js
│       │
│       └── assets/
│           └── react.svg
│
└── fitnessapp/                      [Legacy/Reference code]
    ├── backend/
    ├── frontend/
    └── docker-compose.yml
```

---

## **12. DATA FLOW**

### **12.1 User Registration Flow**

```
┌──────────────┐
│              │
│   BROWSER    │
│              │
└──────┬───────┘
       │
       │ 1. User fills form
       │    firstName, lastName,
       │    email, password
       │
       ↓
┌──────────────┐
│   Register   │
│   Component  │
└──────┬───────┘
       │
       │ 2. Form validation (client-side)
       │    - Password strength
       │    - Email format
       │    - Required fields
       │
       ↓
┌──────────────┐
│ authService  │
│   .register  │
└──────┬───────┘
       │
       │ 3. POST /api/auth/register
       │    {email, password, firstName, lastName}
       │
       ↓
┌──────────────┐
│  Axios →     │
│  Interceptor │
└──────┬───────┘
       │
       │ 4. HTTP Request
       │    Headers: Content-Type: application/json
       │
       ↓
┌──────────────────┐
│                  │
│  Spring Boot     │
│  Backend         │
│                  │
└──────┬───────────┘
       │
       │ 5. Request hits AuthController
       │
       ↓
┌──────────────────┐
│ @RestController  │
│ AuthController   │
│ .register()      │
└──────┬───────────┘
       │
       │ 6. @Valid validation
       │    Bean Validation API
       │
       ↓
┌──────────────────┐
│   AuthService    │
│   .register()    │
└──────┬───────────┘
       │
       │ 7. Business logic:
       │    - Check email uniqueness
       │    - Hash password (BCrypt)
       │    - Create User entity
       │
       ↓
┌──────────────────┐
│  UserRepository  │
│   .save()        │
└──────┬───────────┘
       │
       │ 8. JPA/Hibernate
       │    INSERT INTO users...
       │
       ↓
┌──────────────────┐
│   PostgreSQL     │
│   Database       │
└──────┬───────────┘
       │
       │ 9. Return saved User
       │
       ↓
┌──────────────────┐
│   JwtService     │
│  .generateToken  │
└──────┬───────────┘
       │
       │ 10. Create JWT
       │     - Add userId claim
       │     - Set expiration
       │     - Sign with secret
       │
       ↓
┌──────────────────┐
│  AuthResponse    │
│  DTO Builder     │
└──────┬───────────┘
       │
       │ 11. Build response:
       │     {token, userId, email,
       │      firstName, lastName,
       │      profileCompleted, role}
       │
       ↓
┌──────────────────┐
│  HTTP Response   │
│  201 Created     │
└──────┬───────────┘
       │
       │ 12. JSON response
       │
       ↓
┌──────────────────┐
│  Axios Response  │
│  Interceptor     │
└──────┬───────────┘
       │
       │ 13. response.data
       │
       ↓
┌──────────────────┐
│  authService     │
│  .register       │
└──────┬───────────┘
       │
       │ 14. Store in localStorage:
       │     - token
       │     - user object
       │
       ↓
┌──────────────────┐
│  AuthContext     │
│  .register()     │
└──────┬───────────┘
       │
       │ 15. Update React state:
       │     setUser(userData)
       │
       ↓
┌──────────────────┐
│  React Router    │
│  Navigate        │
└──────┬───────────┘
       │
       │ 16. Redirect to:
       │     /complete-profile
       │
       ↓
┌──────────────────┐
│                  │
│  BROWSER         │
│  Profile Page    │
│                  │
└──────────────────┘
```

### **12.2 Authenticated API Request Flow**

```
┌──────────────┐
│   BROWSER    │
│   Dashboard  │
└──────┬───────┘
       │
       │ 1. Click "My Programs"
       │
       ↓
┌──────────────┐
│  Component   │
│  useEffect   │
└──────┬───────┘
       │
       │ 2. Call API service
       │    programService.getMyPrograms()
       │
       ↓
┌──────────────┐
│  api.get()   │
│  Axios       │
└──────┬───────┘
       │
       │ 3. Request Interceptor:
       │    - Get token from localStorage
       │    - Add Authorization header
       │
       ↓
┌──────────────┐
│  HTTP GET    │
│  /api/programs
│  Headers:    │
│    Authorization: Bearer {token}
└──────┬───────┘
       │
       ↓
┌──────────────────────┐
│  Spring Boot         │
│  JwtAuthFilter       │
└──────┬───────────────┘
       │
       │ 4. Extract token from header
       │    "Bearer eyJhbGci..."
       │
       ↓
┌──────────────────────┐
│  JwtService          │
│  .validateToken()    │
└──────┬───────────────┘
       │
       │ 5. Validate JWT:
       │    - Check signature
       │    - Check expiration
       │    - Extract email
       │
       ↓
┌──────────────────────┐
│ UserDetailsService   │
│ .loadUserByUsername  │
└──────┬───────────────┘
       │
       │ 6. Load user from DB
       │    UserRepository.findByEmail()
       │
       ↓
┌──────────────────────┐
│  SecurityContext     │
│  setAuthentication   │
└──────┬───────────────┘
       │
       │ 7. Set authenticated user
       │    in Spring Security context
       │
       ↓
┌──────────────────────┐
│  ProgramController   │
│  .getMyPrograms()    │
└──────┬───────────────┘
       │
       │ 8. Controller method executes
       │    Get current user from SecurityContext
       │
       ↓
┌──────────────────────┐
│  ProgramService      │
│  .getUserPrograms()  │
└──────┬───────────────┘
       │
       │ 9. Query database:
       │    WHERE user_id = current_user_id
       │
       ↓
┌──────────────────────┐
│  PostgreSQL          │
│  SELECT * FROM       │
│  workout_programs... │
└──────┬───────────────┘
       │
       │ 10. Return List<WorkoutProgram>
       │
       ↓
┌──────────────────────┐
│  Mapper (MapStruct)  │
│  Entity → DTO        │
└──────┬───────────────┘
       │
       │ 11. Convert to DTOs
       │
       ↓
┌──────────────────────┐
│  HTTP Response       │
│  200 OK              │
│  JSON payload        │
└──────┬───────────────┘
       │
       │ 12. Return to frontend
       │
       ↓
┌──────────────────────┐
│  Axios Response      │
│  Interceptor         │
└──────┬───────────────┘
       │
       │ 13. response.data
       │
       ↓
┌──────────────────────┐
│  React Component     │
│  setState(programs)  │
└──────┬───────────────┘
       │
       │ 14. Trigger re-render
       │
       ↓
┌──────────────────────┐
│      BROWSER         │
│  Programs displayed  │
└──────────────────────┘
```

---

## **APPENDIX**

### **A. Key Configuration Files**

#### **application.properties**
```properties
# Server Configuration
server.port=8080

# Database Configuration
spring.datasource.url=${SPRING_DATASOURCE_URL:jdbc:postgresql://localhost:5432/fitness_db}
spring.datasource.username=${DB_USERNAME:postgres}
spring.datasource.password=${DB_PASSWORD:postgres}
spring.datasource.driver-class-name=org.postgresql.Driver

# JPA/Hibernate Configuration
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.open-in-view=false

# JWT Configuration
jwt.secret=${JWT_SECRET:404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970}
jwt.expiration=${JWT_EXPIRATION:86400000}

# Actuator Configuration
management.endpoints.web.exposure.include=health,info
management.endpoint.health.show-details=always

# Logging
logging.level.com.fitness.platform=DEBUG
logging.level.org.springframework.security=DEBUG
logging.level.org.hibernate.SQL=DEBUG
```

#### **package.json (Frontend)**
```json
{
  "name": "fitness-platform-frontend",
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "eslint ."
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^7.0.0",
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.0",
    "vite": "^7.2.2",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0",
    "eslint": "^8.55.0"
  }
}
```

### **B. Common Commands**

```bash
# Docker Commands
docker-compose up -d              # Start containers
docker-compose down               # Stop containers
docker-compose down -v            # Stop + remove volumes
docker-compose logs -f backend    # View backend logs
docker-compose ps                 # List containers
docker-compose build --no-cache   # Rebuild images

# Backend Commands
mvn clean install                 # Build project
mvn spring-boot:run              # Run locally
mvn test                         # Run tests
mvn dependency:tree              # View dependencies

# Frontend Commands
npm install                       # Install dependencies
npm run dev                       # Dev server
npm run build                     # Production build
npm run preview                   # Preview build

# Database Commands
docker exec -it fitness-platform-db psql -U postgres -d fitness_db
\dt                              # List tables
\d users                         # Describe users table
SELECT * FROM users;             # Query users

# Git Commands
git status                        # Check status
git add .                        # Stage all
git commit -m "message"          # Commit
git push origin main             # Push to GitHub
```

### **C. Troubleshooting**

```
Issue: Port already in use
Solution:
  - Check Windows excluded ports: netsh interface ipv4 show excludedportrange protocol=tcp
  - Change port in docker-compose.yml
  - Kill process: taskkill /PID <pid> /F

Issue: JWT token expired
Solution:
  - Login again to get new token
  - Increase expiration time in application.properties
  - Implement refresh tokens

Issue: CORS error
Solution:
  - Check SecurityConfig.java corsConfigurationSource()
  - Verify frontend URL in allowed origins
  - Check browser console for actual error

Issue: Database connection failed
Solution:
  - Verify PostgreSQL is running: docker-compose ps
  - Check connection string in application.properties
  - Verify database credentials

Issue: Frontend blank page
Solution:
  - Check browser console for errors
  - Verify API base URL in .env
  - Check network tab for failed requests
  - Clear browser cache

Issue: Build fails
Solution:
  - Backend: mvn clean install -U (update dependencies)
  - Frontend: rm -rf node_modules && npm install
  - Docker: docker-compose build --no-cache
```

---

## **CONCLUSION**

This technical documentation provides a complete overview of the Fitness Platform architecture, including:

✅ **System Architecture** - Multi-layered design with clear separation of concerns
✅ **Technology Stack** - Modern, production-ready technologies
✅ **Database Design** - Comprehensive schema with relationships
✅ **Security Implementation** - JWT authentication, RBAC, OWASP protection
✅ **API Documentation** - Complete endpoint specifications
✅ **Deployment Setup** - Docker-based containerization
✅ **Data Flow** - Step-by-step request/response cycles

**Current Status:**
- ✅ Authentication & Authorization complete
- ✅ User management working
- ✅ Role-based dashboards implemented
- ⏳ Exercise management (next phase)
- ⏳ Program generator (planned)
- ⏳ Progress tracking (planned)

**Access:**
- Frontend: http://localhost:3000
- Backend: http://localhost:9090
- Database: localhost:6100

**Repository:** https://github.com/marouanessdiki/fitness-platform

---

**Document Version:** 1.0
**Last Updated:** 2024-11-16
**Status:** Living Document (will be updated as features are implemented)
