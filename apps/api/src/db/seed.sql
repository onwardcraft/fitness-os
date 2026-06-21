-- Global exercise library + starter food DB (user_id = NULL => visible to everyone).
-- Idempotent: clears global rows first.
DELETE FROM exercises WHERE user_id IS NULL;
DELETE FROM food_items WHERE user_id IS NULL;

INSERT INTO exercises (id, user_id, name, category, primary_muscle, equipment, is_compound, created_at) VALUES
('ex_bench',  NULL, 'Bench Press', 'chest', 'Chest', 'barbell', 1, 1700000000000),
('ex_inclidb',NULL, 'Incline Dumbbell Press', 'chest', 'Upper Chest', 'dumbbell', 1, 1700000000000),
('ex_ohp',    NULL, 'Overhead Press', 'shoulders', 'Shoulders', 'barbell', 1, 1700000000000),
('ex_tripush',NULL, 'Triceps Pushdown', 'triceps', 'Triceps', 'cable', 0, 1700000000000),
('ex_dead',   NULL, 'Deadlift', 'back', 'Posterior Chain', 'barbell', 1, 1700000000000),
('ex_pullup', NULL, 'Pull Up', 'back', 'Lats', 'bodyweight', 1, 1700000000000),
('ex_row',    NULL, 'Barbell Row', 'back', 'Back', 'barbell', 1, 1700000000000),
('ex_curl',   NULL, 'Barbell Curl', 'biceps', 'Biceps', 'barbell', 0, 1700000000000),
('ex_squat',  NULL, 'Back Squat', 'legs', 'Quads', 'barbell', 1, 1700000000000),
('ex_rdl',    NULL, 'Romanian Deadlift', 'legs', 'Hamstrings', 'barbell', 1, 1700000000000),
('ex_legpress',NULL,'Leg Press', 'legs', 'Quads', 'machine', 1, 1700000000000),
('ex_calf',   NULL, 'Standing Calf Raise', 'legs', 'Calves', 'machine', 0, 1700000000000),
('ex_latpull',NULL, 'Lat Pulldown', 'back', 'Lats', 'cable', 1, 1700000000000),
('ex_legraise',NULL,'Hanging Leg Raise', 'core', 'Abs', 'bodyweight', 0, 1700000000000),
('ex_dbpress',NULL, 'Dumbbell Shoulder Press', 'shoulders', 'Shoulders', 'dumbbell', 1, 1700000000000),
('ex_latraise',NULL,'Lateral Raise', 'shoulders', 'Side Delts', 'dumbbell', 0, 1700000000000),
('ex_facepull',NULL,'Face Pull', 'shoulders', 'Rear Delts', 'cable', 0, 1700000000000),
('ex_dip',    NULL, 'Dip', 'chest', 'Lower Chest', 'bodyweight', 1, 1700000000000),
('ex_legcurl',NULL, 'Leg Curl', 'legs', 'Hamstrings', 'machine', 0, 1700000000000),
('ex_plank',  NULL, 'Plank', 'core', 'Abs', 'bodyweight', 0, 1700000000000);

INSERT INTO food_items (id, user_id, name, serving_size, serving_unit, calories, protein_g, carbs_g, fat_g, created_at) VALUES
('fd_chicken', NULL, 'Chicken Breast (cooked)', 100, 'g', 165, 31, 0, 3.6, 1700000000000),
('fd_egg',     NULL, 'Egg (whole)', 1, 'piece', 78, 6.3, 0.6, 5.3, 1700000000000),
('fd_whey',    NULL, 'Whey Protein', 30, 'g', 120, 24, 3, 1.5, 1700000000000),
('fd_curd',    NULL, 'Curd / Yogurt', 100, 'g', 98, 11, 3.4, 4.3, 1700000000000),
('fd_oats',    NULL, 'Oats (dry)', 40, 'g', 150, 5, 27, 3, 1700000000000),
('fd_rice',    NULL, 'Rice (cooked)', 100, 'g', 130, 2.7, 28, 0.3, 1700000000000),
('fd_chapati', NULL, 'Chapati', 1, 'piece', 104, 3, 18, 2.5, 1700000000000),
('fd_potato',  NULL, 'Potato (boiled)', 100, 'g', 87, 1.9, 20, 0.1, 1700000000000),
('fd_banana',  NULL, 'Banana', 1, 'piece', 105, 1.3, 27, 0.4, 1700000000000),
('fd_apple',   NULL, 'Apple', 1, 'piece', 95, 0.5, 25, 0.3, 1700000000000),
('fd_pb',      NULL, 'Peanut Butter', 15, 'g', 94, 4, 3, 8, 1700000000000),
('fd_almond',  NULL, 'Almonds', 28, 'g', 164, 6, 6, 14, 1700000000000),
('fd_cashew',  NULL, 'Cashews', 28, 'g', 157, 5, 9, 12, 1700000000000),
('fd_paneer',  NULL, 'Paneer', 100, 'g', 265, 18, 1.2, 21, 1700000000000),
('fd_milk',    NULL, 'Milk (full fat)', 250, 'ml', 150, 8, 12, 8, 1700000000000),
('fd_dal',     NULL, 'Dal (cooked)', 100, 'g', 116, 9, 20, 0.4, 1700000000000);
