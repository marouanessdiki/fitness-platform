-- Insert muscle groups
INSERT INTO muscle_groups (name, description) VALUES
('Chest', 'Pectoral muscles including upper, middle, and lower chest'),
('Back', 'Latissimus dorsi, rhomboids, trapezius, and erector spinae'),
('Shoulders', 'Deltoids (anterior, lateral, posterior) and rotator cuff'),
('Biceps', 'Biceps brachii and brachialis muscles'),
('Triceps', 'Triceps brachii muscles'),
('Legs', 'Quadriceps, hamstrings, glutes, and calves'),
('Abdominals', 'Core muscles including rectus abdominis, obliques, and transverse abdominis'),
('Forearms', 'Forearm flexors and extensors'),
('Full Body', 'Exercises that engage multiple major muscle groups');

-- Insert equipment
INSERT INTO equipment (name, description) VALUES
('Bodyweight', 'Exercises using only body weight for resistance'),
('Dumbbells', 'Hand-held weights for resistance training'),
('Barbell', 'Long bar with weight plates for compound movements'),
('Kettlebells', 'Cast iron weights with handles for dynamic movements'),
('Resistance Bands', 'Elastic bands providing variable resistance'),
('Pull-up Bar', 'Bar for hanging exercises and pull movements'),
('Bench', 'Exercise bench for support and various exercises'),
('Squat Rack', 'Rack for safe squatting and overhead pressing'),
('Cable Machine', 'Machine with adjustable pulleys and weight stack'),
('Leg Press Machine', 'Machine for lower body pressing movements'),
('Lat Pulldown Machine', 'Machine for back and lat exercises'),
('Elliptical', 'Cardio machine providing low-impact full-body workout'),
('Treadmill', 'Machine for running and walking cardio'),
('Stationary Bike', 'Bicycle machine for lower body cardio'),
('Rowing Machine', 'Machine for full-body cardio and back engagement');

-- Insert article categories
INSERT INTO article_categories (name, description) VALUES
('Training', 'Articles about workout techniques, programming, and exercise science'),
('Nutrition', 'Articles about diet, supplements, and nutritional strategies'),
('Recovery', 'Articles about rest, sleep, and recovery methods'),
('Injury Prevention', 'Articles about preventing and managing workout-related injuries'),
('Motivation', 'Articles about staying motivated and overcoming mental barriers'),
('Beginner Guides', 'Articles specifically for fitness beginners'),
('Advanced Techniques', 'Articles for experienced athletes and advanced training methods');

-- Insert article tags
INSERT INTO article_tags (name) VALUES
('strength-training'),
('hypertrophy'),
('fat-loss'),
('cardio'),
('flexibility'),
('mobility'),
('recovery'),
('nutrition'),
('supplements'),
('motivation'),
('beginner'),
('advanced'),
('home-workout'),
('gym-workout'),
('weightlifting'),
('powerlifting'),
('crossfit'),
('yoga'),
('stretching'),
('injury-prevention');