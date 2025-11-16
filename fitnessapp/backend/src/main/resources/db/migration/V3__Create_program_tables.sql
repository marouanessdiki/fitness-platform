CREATE TABLE workout_programs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    objective VARCHAR(50) CHECK (objective IN ('MUSCLE_GAIN', 'FAT_LOSS', 'STRENGTH', 'ENDURANCE', 'GENERAL_FITNESS')),
    experience_level VARCHAR(20) CHECK (experience_level IN ('BEGINNER', 'INTERMEDIATE', 'ADVANCED')),
    weeks_duration INTEGER DEFAULT 8,
    days_per_week INTEGER NOT NULL CHECK (days_per_week BETWEEN 1 AND 7),
    is_active BOOLEAN DEFAULT true,
    is_template BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE workout_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    program_id UUID NOT NULL REFERENCES workout_programs(id) ON DELETE CASCADE,
    day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 1 AND 7),
    session_type VARCHAR(50) NOT NULL, -- 'PUSH', 'PULL', 'LEGS', 'FULL_BODY', 'UPPER', 'LOWER', etc.
    name VARCHAR(255) NOT NULL,
    description TEXT,
    estimated_duration_minutes INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE session_exercises (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
    exercise_id UUID NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
    sets INTEGER NOT NULL CHECK (sets > 0),
    reps_min INTEGER CHECK (reps_min > 0),
    reps_max INTEGER CHECK (reps_max >= reps_min),
    weight_percentage DECIMAL(5,2), -- Percentage of 1RM
    rest_seconds INTEGER DEFAULT 60 CHECK (rest_seconds > 0),
    order_index INTEGER NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_exercise_id UUID NOT NULL REFERENCES session_exercises(id) ON DELETE CASCADE,
    workout_date DATE NOT NULL,
    actual_sets INTEGER CHECK (actual_sets > 0),
    actual_reps INTEGER CHECK (actual_reps > 0),
    actual_weight DECIMAL(7,2) CHECK (actual_weight >= 0),
    rpe INTEGER CHECK (rpe BETWEEN 1 AND 10), -- Rate of Perceived Exertion
    notes TEXT,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_workout_programs_user ON workout_programs(user_id);
CREATE INDEX idx_workout_programs_active ON workout_programs(is_active);
CREATE INDEX idx_workout_sessions_program ON workout_sessions(program_id);
CREATE INDEX idx_workout_sessions_day ON workout_sessions(day_of_week);
CREATE INDEX idx_session_exercises_session ON session_exercises(session_id);
CREATE INDEX idx_session_exercises_exercise ON session_exercises(exercise_id);
CREATE INDEX idx_user_progress_user ON user_progress(user_id);
CREATE INDEX idx_user_progress_date ON user_progress(workout_date);