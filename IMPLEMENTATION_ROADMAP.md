# 🏗️ FITNESS PLATFORM - COMPLETE IMPLEMENTATION ROADMAP

## **CURRENT STATUS** ✅

### **Completed:**
1. ✅ User authentication system (JWT)
2. ✅ Role-based access control (USER, ADMIN)
3. ✅ User profile management
4. ✅ Admin and User dashboards
5. ✅ Base entities from fitnessapp:
   - Exercise, MuscleGroup, Equipment
   - WorkoutProgram, WorkoutSession, SessionExercise
   - UserProgress

### **Database Entities (Existing):**
- User (enhanced with roles)
- Exercise (with muscle groups & equipment)
- MuscleGroup
- Equipment
- WorkoutProgram
- WorkoutSession
- SessionExercise
- UserProgress

---

## **PHASE 1: REPOSITORIES & BASIC CRUD** 🎯

### 1.1 Create Repositories
```java
// Already have: UserRepository
- ExerciseRepository
- MuscleGroupRepository
- EquipmentRepository
- WorkoutProgramRepository
- WorkoutSessionRepository
- SessionExerciseRepository
- UserProgressRepository
```

### 1.2 Create DTOs
```java
Exercise DTOs:
- ExerciseDTO (response)
- ExerciseCreateRequest
- ExerciseUpdateRequest
- ExerciseFilterRequest

Program DTOs:
- ProgramDTO
- ProgramCreateRequest
- SessionDTO
- SessionExerciseDTO

Progress DTOs:
- ProgressDTO
- ProgressCreateRequest
```

### 1.3 Create Services
```java
- ExerciseService (CRUD + search/filter)
- MuscleGroupService
- EquipmentService
- WorkoutProgramService
- UserProgressService
```

### 1.4 Create Controllers (REST API)
```
POST   /api/exercises - Create exercise (ADMIN)
GET    /api/exercises - List exercises (paginated, filtered)
GET    /api/exercises/{id} - Get exercise details
PUT    /api/exercises/{id} - Update exercise (ADMIN)
DELETE /api/exercises/{id} - Delete exercise (ADMIN)

GET    /api/muscle-groups - List muscle groups
GET    /api/equipment - List equipment

POST   /api/programs/generate - Generate personalized program
GET    /api/programs - List user programs
GET    /api/programs/{id} - Get program details
POST   /api/programs - Create custom program
DELETE /api/programs/{id} - Delete program

POST   /api/progress - Log progress entry
GET    /api/progress - Get user progress history
```

---

## **PHASE 2: ARTICLE SYSTEM** 📚

### 2.1 Create Article Entities
```java
@Entity ArticleCategory {
    UUID id
    String name
    String description
}

@Entity Article {
    UUID id
    String title
    String content
    String summary
    UUID categoryId
    String author
    String sourceUrl
    Boolean isScientific
    Boolean isVerified
    LocalDateTime publicationDate
    Integer viewsCount
    Integer likesCount
}

@Entity ArticleTag {
    UUID id
    String name
}

@Entity ArticleTagMapping {
    UUID articleId
    UUID tagId
}
```

### 2.2 Article API Endpoints
```
POST   /api/articles - Create article (ADMIN)
GET    /api/articles - List articles (paginated)
GET    /api/articles/{id} - Get article
PUT    /api/articles/{id} - Update article (ADMIN)
DELETE /api/articles/{id} - Delete article (ADMIN)
POST   /api/articles/{id}/like - Like article
GET    /api/articles/categories - List categories
GET    /api/articles/tags - List tags
```

---

## **PHASE 3: PROGRAM GENERATOR ALGORITHM** 🤖

### 3.1 Generator Service
```java
@Service
public class ProgramGeneratorService {

    public WorkoutProgram generateProgram(ProgramGenerationRequest request) {
        // 1. Determine split type based on days/week
        SplitType split = determineSplit(request.getDaysPerWeek());

        // 2. Select exercises based on:
        //    - Available equipment
        //    - Experience level
        //    - Goal (muscle gain, strength, endurance)
        //    - Focus areas

        // 3. Calculate volume (sets × reps)
        //    MUSCLE_GAIN: 3-4 sets × 8-12 reps
        //    STRENGTH: 4-5 sets × 4-6 reps
        //    ENDURANCE: 2-3 sets × 15-20 reps

        // 4. Assign rest periods

        // 5. Create program structure
        return buildProgram(split, exercises, volumeParams);
    }

    private SplitType determineSplit(int daysPerWeek) {
        return switch(daysPerWeek) {
            case 3 -> SplitType.FULL_BODY;
            case 4 -> SplitType.UPPER_LOWER;
            case 5, 6 -> SplitType.PUSH_PULL_LEGS;
            default -> SplitType.FULL_BODY;
        };
    }
}
```

### 3.2 Split Templates
```
FULL_BODY (3 days):
- Day 1: Full Body A (Compound focus)
- Day 2: Full Body B (Isolation focus)
- Day 3: Full Body C (Strength focus)

UPPER_LOWER (4 days):
- Day 1: Upper Body
- Day 2: Lower Body
- Day 3: Upper Body
- Day 4: Lower Body

PUSH_PULL_LEGS (5-6 days):
- Day 1: Push (Chest, Shoulders, Triceps)
- Day 2: Pull (Back, Biceps)
- Day 3: Legs (Quads, Hamstrings, Calves)
- Day 4: Push
- Day 5: Pull
- Day 6: Legs (optional)
```

---

## **PHASE 4: PROGRESS TRACKING** 📊

### 4.1 Workout Logging
```java
@Entity WorkoutLog {
    UUID id
    UUID userId
    UUID sessionId
    LocalDate date
    Integer durationMinutes
    Boolean completed
    String notes
}

@Entity ExerciseLog {
    UUID id
    UUID workoutLogId
    UUID exerciseId
    Integer setNumber
    Integer reps
    BigDecimal weight
    Boolean completed
}
```

### 4.2 Progress API
```
POST   /api/workouts/log - Log workout
GET    /api/workouts/history - Get workout history
GET    /api/workouts/stats - Get statistics

POST   /api/progress/measurements - Log body measurements
GET    /api/progress/chart - Get progress chart data
```

---

## **PHASE 5: FRONTEND COMPONENTS** 🎨

### 5.1 Exercise Catalog Pages
```
/exercises - Browse all exercises
  - Filter by muscle group
  - Filter by equipment
  - Filter by difficulty
  - Search by name

/exercises/{id} - Exercise detail page
  - Full description
  - Instructions
  - Video/images
  - Muscle groups worked
  - Equipment needed
```

### 5.2 Program Generator Flow
```
/programs/generate - Generation wizard
  Step 1: Goals & Experience
  Step 2: Schedule (days/week)
  Step 3: Equipment Available
  Step 4: Focus Areas
  Step 5: Generate & Review
  Step 6: Save Program

/programs - My Programs
  - Active program
  - Past programs
  - Program templates

/programs/{id} - Program View
  - Weekly schedule
  - Daily sessions
  - Exercise details
  - Start workout button
```

### 5.3 Workout Execution
```
/workout/session/{id} - Active workout
  - Exercise list
  - Log sets/reps/weight
  - Rest timer
  - Mark complete
  - Add notes
```

### 5.4 Progress Tracking
```
/progress - Progress Dashboard
  - Weight chart
  - Body measurements
  - Workout history
  - Personal records
  - Statistics
```

### 5.5 Articles/Knowledge Base
```
/articles - Article listing
  - Categories
  - Tags
  - Search
  - Filter

/articles/{id} - Article view
  - Full content
  - Related articles
  - Like/share
```

### 5.6 Admin Pages
```
/admin/exercises - Manage exercises
  - Create/edit/delete
  - Bulk import
  - Assign muscle groups
  - Set difficulty

/admin/articles - Manage articles
  - Create/edit/delete
  - Categories/tags
  - Verification status

/admin/users - User management (already exists)
/admin/analytics - Platform statistics
```

---

## **PHASE 6: WEB SCRAPING (OPTIONAL)** 🕷️

### 6.1 Exercise Scraping
```java
@Service
public class ExerciseScraper {
    // Scrape from fitness websites
    // Parse and validate
    // Import to database
}
```

### 6.2 Article Scraping
```java
@Service
public class ArticleScraper {
    // Scrape scientific articles
    // Extract relevant content
    // Categorize and tag
}
```

---

## **IMPLEMENTATION PRIORITY** 🔥

### **Sprint 1 (Week 1-2):**
1. Create all repositories
2. Implement Exercise CRUD (service + controller)
3. Build Exercise catalog frontend
4. Admin exercise management

### **Sprint 2 (Week 3-4):**
1. Implement Program Generator algorithm
2. Program API endpoints
3. Program generation wizard (frontend)
4. Display generated programs

### **Sprint 3 (Week 5-6):**
1. Article system (backend + frontend)
2. Progress tracking (backend)
3. Progress dashboard (frontend)

### **Sprint 4 (Week 7-8):**
1. Workout logging
2. Active workout interface
3. Statistics and charts
4. Polish and testing

---

## **TECH STACK SUMMARY**

### Backend:
- Spring Boot 3.5.7
- PostgreSQL
- Spring Data JPA
- Spring Security + JWT
- Lombok
- MapStruct (for DTO mapping)

### Frontend:
- React 18
- React Router v7
- Axios
- Tailwind CSS
- Chart.js (for progress charts)
- React Hook Form (for forms)

### DevOps:
- Docker & Docker Compose
- PostgreSQL on port 6100
- Backend on port 9090
- Frontend on port 3000

---

## **DATABASE INIT DATA NEEDED**

### Muscle Groups:
- Chest, Back, Shoulders
- Biceps, Triceps, Forearms
- Quads, Hamstrings, Glutes, Calves
- Abs, Obliques, Lower Back

### Equipment:
- Barbell, Dumbbell, EZ-Bar
- Bench (Flat, Incline, Decline)
- Cable Machine, Pull-up Bar
- Leg Press, Squat Rack
- Bodyweight (no equipment)

### Sample Exercises:
- Bench Press (Chest, Barbell)
- Squat (Legs, Barbell)
- Deadlift (Back/Legs, Barbell)
- Pull-ups (Back, Bodyweight)
- etc.

---

## **API DOCUMENTATION (Swagger)**

Add Swagger/OpenAPI documentation:
```xml
<dependency>
    <groupId>org.springdoc</groupId>
    <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
    <version>2.2.0</version>
</dependency>
```

Access at: `http://localhost:9090/swagger-ui.html`

---

## **NEXT IMMEDIATE STEPS**

1. ✅ Check Docker build status
2. ✅ Commit current role-based access implementation
3. 📝 Create repositories for all entities
4. 📝 Implement Exercise service and controller
5. 📝 Build Exercise catalog frontend
6. 📝 Create program generator algorithm
7. 📝 Implement program generation flow

---

**This roadmap provides a complete path from current state to a fully-featured fitness coaching platform!**
