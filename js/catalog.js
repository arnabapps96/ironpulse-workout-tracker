/**
 * Exhaustive Commercial Gym & Cardio Exercise Catalog
 * 115+ Gym Strength exercises across all major muscle groups + 23 Cardio modalities
 * plus 1-Tap Quick Workout Templates.
 */

export const GYM_CATEGORIES = [
  { id: 'chest', label: 'Chest', color: '#FF5A36' },
  { id: 'back', label: 'Back', color: '#00E5FF' },
  { id: 'legs', label: 'Legs & Glutes', color: '#C8FF2E' },
  { id: 'shoulders', label: 'Shoulders', color: '#8B5CF6' },
  { id: 'arms', label: 'Arms', color: '#F59E0B' },
  { id: 'core', label: 'Core & Abs', color: '#EC4899' },
  { id: 'fullbody', label: 'Full Body', color: '#10B981' },
];

export const EFFORT_LEVELS = [
  { id: 'light', label: 'Light', multiplier: 0.90, color: '#10B981' },
  { id: 'normal', label: 'Moderate', multiplier: 1.0, color: '#00E5FF' },
  { id: 'hard', label: 'Hard', multiplier: 1.15, color: '#FF5A36' },
];

export const CARDIO_INTENSITIES = [
  { id: 'low', label: 'Easy', multiplier: 0.80, color: '#10B981' },
  { id: 'moderate', label: 'Moderate', multiplier: 1.0, color: '#00E5FF' },
  { id: 'vigorous', label: 'Hard', multiplier: 1.28, color: '#FF5A36' },
];

export const QUICK_TEMPLATES = [
  {
    id: 'push',
    label: 'Push Day',
    sub: 'Bench · Incline · Pec Fly · Lateral Raise · Triceps',
    gym: ['bench_press', 'incline_db_press', 'pec_deck_fly', 'lateral_raises', 'tricep_pushdown'],
    cardio: [],
  },
  {
    id: 'pull',
    label: 'Pull Day',
    sub: 'Lat Pulldown · Cable Row · Reverse Pec Fly · Biceps',
    gym: ['lat_pulldown', 'seated_cable_row', 'reverse_pec_fly', 'hammer_curl'],
    cardio: [],
  },
  {
    id: 'legs',
    label: 'Leg Day',
    sub: 'Squat · Leg Press · Leg Ext · Ham Curl · Calves',
    gym: ['barbell_squat', 'leg_press', 'leg_extension', 'hamstring_curl', 'calf_raises'],
    cardio: [],
  },
  {
    id: 'upper',
    label: 'Upper Body',
    sub: 'Chest · Back · Shoulders · Arms',
    gym: ['bench_press', 'lat_pulldown', 'db_shoulder_press', 'pec_deck_fly', 'barbell_curl'],
    cardio: [],
  },
  {
    id: 'fullbody',
    label: 'Full Body',
    sub: 'Compounds + Core',
    gym: ['barbell_squat', 'bench_press', 'barbell_row', 'db_shoulder_press', 'plank_reps'],
    cardio: [],
  },
  {
    id: 'cardio_core',
    label: 'Cardio + Core',
    sub: 'Walking/Running + Core',
    gym: ['hanging_leg_raises', 'plank_reps'],
    cardio: ['treadmill_run'],
  },
];

export const BUILTIN_GYM_EXERCISES = [
  // =========================================================================
  // CHEST (20)
  // =========================================================================
  { id: 'pec_deck_fly', name: 'Pectoral Fly (Pec Deck Machine)', category: 'chest', muscles: ['chest'], met: 4.2, rom: 0.62, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 35 },
  { id: 'bench_press', name: 'Barbell Bench Press', category: 'chest', muscles: ['chest', 'arms', 'shoulders'], met: 5.5, rom: 0.50, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 40 },
  { id: 'incline_barbell_press', name: 'Incline Barbell Bench Press', category: 'chest', muscles: ['chest', 'shoulders', 'arms'], met: 5.4, rom: 0.50, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 35 },
  { id: 'decline_bench', name: 'Decline Barbell Bench Press', category: 'chest', muscles: ['chest', 'arms'], met: 5.2, rom: 0.46, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 40 },
  { id: 'flat_db_press', name: 'Flat Dumbbell Chest Press', category: 'chest', muscles: ['chest', 'arms', 'shoulders'], met: 5.2, rom: 0.52, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 25 },
  { id: 'incline_db_press', name: 'Incline Dumbbell Press', category: 'chest', muscles: ['chest', 'shoulders', 'arms'], met: 5.2, rom: 0.52, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 24 },
  { id: 'decline_db_press', name: 'Decline Dumbbell Press', category: 'chest', muscles: ['chest', 'arms'], met: 5.0, rom: 0.48, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 24 },
  { id: 'db_flyes', name: 'Dumbbell Chest Fly', category: 'chest', muscles: ['chest'], met: 4.1, rom: 0.65, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 16 },
  { id: 'incline_db_fly', name: 'Incline Dumbbell Fly', category: 'chest', muscles: ['chest', 'shoulders'], met: 4.1, rom: 0.65, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 14 },
  { id: 'cable_crossover', name: 'Cable Chest Fly / Crossover', category: 'chest', muscles: ['chest'], met: 4.2, rom: 0.70, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 20 },
  { id: 'low_to_high_cable_fly', name: 'Low-to-High Cable Chest Fly', category: 'chest', muscles: ['chest', 'shoulders'], met: 4.1, rom: 0.68, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 15 },
  { id: 'high_to_low_cable_fly', name: 'High-to-Low Cable Chest Fly', category: 'chest', muscles: ['chest'], met: 4.1, rom: 0.68, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 20 },
  { id: 'chest_press_machine', name: 'Seated Chest Press Machine', category: 'chest', muscles: ['chest', 'arms'], met: 4.7, rom: 0.48, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 40 },
  { id: 'incline_chest_machine', name: 'Incline Chest Press Machine', category: 'chest', muscles: ['chest', 'shoulders'], met: 4.7, rom: 0.48, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 35 },
  { id: 'smith_bench_press', name: 'Smith Machine Bench Press', category: 'chest', muscles: ['chest', 'arms'], met: 5.0, rom: 0.48, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 40 },
  { id: 'smith_incline_press', name: 'Smith Machine Incline Press', category: 'chest', muscles: ['chest', 'shoulders'], met: 5.0, rom: 0.48, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 35 },
  { id: 'push_ups', name: 'Push-Ups', category: 'chest', muscles: ['chest', 'arms', 'core'], met: 5.0, rom: 0.42, compound: true, bodyweight: true, bwFactor: 0.64, defaultReps: 15, defaultWeight: 0 },
  { id: 'diamond_push_ups', name: 'Diamond / Close Push-Ups', category: 'chest', muscles: ['chest', 'arms'], met: 5.2, rom: 0.42, compound: true, bodyweight: true, bwFactor: 0.64, defaultReps: 12, defaultWeight: 0 },
  { id: 'chest_dips', name: 'Parallel Bar Chest Dips', category: 'chest', muscles: ['chest', 'arms', 'shoulders'], met: 5.8, rom: 0.48, compound: true, bodyweight: true, bwFactor: 0.90, defaultReps: 10, defaultWeight: 0 },
  { id: 'db_pullover', name: 'Dumbbell Pullover', category: 'chest', muscles: ['chest', 'back'], met: 4.4, rom: 0.65, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 20 },

  // =========================================================================
  // BACK (21)
  // =========================================================================
  { id: 'reverse_pec_fly', name: 'Reverse Pectoral Fly (Rear Delt Machine)', category: 'back', muscles: ['back', 'shoulders'], met: 4.0, rom: 0.58, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 25 },
  { id: 'deadlift', name: 'Conventional Deadlift', category: 'back', muscles: ['back', 'legs', 'core'], met: 6.8, rom: 0.65, compound: true, bodyweight: false, defaultReps: 8, defaultWeight: 60 },
  { id: 'sumo_deadlift', name: 'Sumo Deadlift', category: 'back', muscles: ['back', 'legs', 'core'], met: 6.6, rom: 0.56, compound: true, bodyweight: false, defaultReps: 8, defaultWeight: 60 },
  { id: 'rack_pulls', name: 'Barbell Rack Pulls', category: 'back', muscles: ['back', 'legs'], met: 5.9, rom: 0.38, compound: true, bodyweight: false, defaultReps: 8, defaultWeight: 80 },
  { id: 'pull_ups', name: 'Pull-Ups (Wide / Overhand)', category: 'back', muscles: ['back', 'arms', 'core'], met: 6.2, rom: 0.60, compound: true, bodyweight: true, bwFactor: 0.95, defaultReps: 8, defaultWeight: 0 },
  { id: 'chin_ups', name: 'Chin-Ups (Underhand)', category: 'back', muscles: ['back', 'arms'], met: 6.0, rom: 0.60, compound: true, bodyweight: true, bwFactor: 0.95, defaultReps: 8, defaultWeight: 0 },
  { id: 'assisted_pull_up', name: 'Assisted Pull-Up Machine', category: 'back', muscles: ['back', 'arms'], met: 5.0, rom: 0.58, compound: true, bodyweight: true, bwFactor: 0.60, defaultReps: 10, defaultWeight: 0 },
  { id: 'lat_pulldown', name: 'Lat Pulldown (Wide Grip)', category: 'back', muscles: ['back', 'arms'], met: 4.8, rom: 0.62, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 40 },
  { id: 'close_grip_pulldown', name: 'Close-Grip / V-Bar Lat Pulldown', category: 'back', muscles: ['back', 'arms'], met: 4.8, rom: 0.60, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 40 },
  { id: 'reverse_grip_pulldown', name: 'Reverse-Grip Lat Pulldown', category: 'back', muscles: ['back', 'arms'], met: 4.8, rom: 0.60, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 40 },
  { id: 'barbell_row', name: 'Barbell Bent-Over Row', category: 'back', muscles: ['back', 'arms', 'core'], met: 5.8, rom: 0.55, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 40 },
  { id: 'pendlay_row', name: 'Pendlay Row', category: 'back', muscles: ['back', 'arms', 'core'], met: 6.0, rom: 0.55, compound: true, bodyweight: false, defaultReps: 8, defaultWeight: 45 },
  { id: 'seated_cable_row', name: 'Seated Cable Row', category: 'back', muscles: ['back', 'arms'], met: 4.9, rom: 0.58, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 40 },
  { id: 'single_arm_db_row', name: 'Single-Arm Dumbbell Row', category: 'back', muscles: ['back', 'arms'], met: 5.0, rom: 0.55, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 20 },
  { id: 'chest_supported_row', name: 'Chest-Supported Machine Row', category: 'back', muscles: ['back', 'arms'], met: 4.8, rom: 0.52, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 40 },
  { id: 't_bar_row', name: 'T-Bar Row', category: 'back', muscles: ['back', 'arms'], met: 5.5, rom: 0.52, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 40 },
  { id: 'straight_arm_pulldown', name: 'Straight-Arm Cable Pulldown', category: 'back', muscles: ['back', 'core'], met: 4.1, rom: 0.65, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 22 },
  { id: 'face_pulls', name: 'Cable Face Pulls', category: 'back', muscles: ['back', 'shoulders'], met: 3.9, rom: 0.50, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 18 },
  { id: 'back_extensions', name: 'Back Extensions / Hyperextensions', category: 'back', muscles: ['back', 'legs'], met: 4.2, rom: 0.45, compound: false, bodyweight: true, bwFactor: 0.45, defaultReps: 15, defaultWeight: 0 },
  { id: 'inverted_row', name: 'Inverted Bodyweight Row', category: 'back', muscles: ['back', 'arms', 'core'], met: 4.9, rom: 0.48, compound: true, bodyweight: true, bwFactor: 0.60, defaultReps: 12, defaultWeight: 0 },
  { id: 'barbell_shrugs', name: 'Barbell / Dumbbell Shrugs', category: 'back', muscles: ['back', 'shoulders'], met: 4.0, rom: 0.16, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 40 },

  // =========================================================================
  // LEGS & GLUTES (23)
  // =========================================================================
  { id: 'barbell_squat', name: 'Barbell Back Squat', category: 'legs', muscles: ['legs', 'core', 'back'], met: 6.5, rom: 0.68, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 50 },
  { id: 'front_squat', name: 'Barbell Front Squat', category: 'legs', muscles: ['legs', 'core'], met: 6.4, rom: 0.68, compound: true, bodyweight: false, defaultReps: 8, defaultWeight: 40 },
  { id: 'goblet_squat', name: 'Dumbbell / KB Goblet Squat', category: 'legs', muscles: ['legs', 'core'], met: 5.8, rom: 0.62, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 20 },
  { id: 'hack_squat', name: 'Hack Squat Machine', category: 'legs', muscles: ['legs'], met: 5.9, rom: 0.60, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 60 },
  { id: 'smith_squat', name: 'Smith Machine Squat', category: 'legs', muscles: ['legs', 'core'], met: 5.8, rom: 0.62, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 50 },
  { id: 'bodyweight_squat', name: 'Bodyweight Squats', category: 'legs', muscles: ['legs', 'core'], met: 5.0, rom: 0.58, compound: true, bodyweight: true, bwFactor: 0.72, defaultReps: 20, defaultWeight: 0 },
  { id: 'leg_press', name: '45° Leg Press Machine', category: 'legs', muscles: ['legs'], met: 5.6, rom: 0.55, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 90 },
  { id: 'horizontal_leg_press', name: 'Seated Horizontal Leg Press', category: 'legs', muscles: ['legs'], met: 5.3, rom: 0.52, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 80 },
  { id: 'romanian_deadlift', name: 'Barbell Romanian Deadlift (RDL)', category: 'legs', muscles: ['legs', 'back'], met: 5.9, rom: 0.62, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 50 },
  { id: 'db_rdl', name: 'Dumbbell Romanian Deadlift', category: 'legs', muscles: ['legs', 'back'], met: 5.7, rom: 0.60, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 32 },
  { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat', category: 'legs', muscles: ['legs', 'core'], met: 6.0, rom: 0.58, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 20 },
  { id: 'walking_lunges', name: 'Walking Lunges', category: 'legs', muscles: ['legs', 'core'], met: 6.1, rom: 0.55, compound: true, bodyweight: false, defaultReps: 16, defaultWeight: 20 },
  { id: 'reverse_lunges', name: 'Reverse Lunges', category: 'legs', muscles: ['legs', 'core'], met: 5.9, rom: 0.55, compound: true, bodyweight: false, defaultReps: 14, defaultWeight: 20 },
  { id: 'step_ups', name: 'Dumbbell Step-Ups', category: 'legs', muscles: ['legs', 'core'], met: 5.9, rom: 0.52, compound: true, bodyweight: false, defaultReps: 14, defaultWeight: 16 },
  { id: 'leg_extension', name: 'Leg Extension Machine', category: 'legs', muscles: ['legs'], met: 4.1, rom: 0.48, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 35 },
  { id: 'hamstring_curl', name: 'Lying Hamstring Curl Machine', category: 'legs', muscles: ['legs'], met: 4.1, rom: 0.46, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 35 },
  { id: 'seated_ham_curl', name: 'Seated Hamstring Curl Machine', category: 'legs', muscles: ['legs'], met: 4.1, rom: 0.46, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 35 },
  { id: 'hip_thrust', name: 'Barbell / Machine Hip Thrust', category: 'legs', muscles: ['legs', 'core'], met: 5.4, rom: 0.40, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 60 },
  { id: 'glute_bridge', name: 'Glute Bridges', category: 'legs', muscles: ['legs', 'core'], met: 4.6, rom: 0.35, compound: false, bodyweight: true, bwFactor: 0.55, defaultReps: 16, defaultWeight: 0 },
  { id: 'cable_glute_kickback', name: 'Cable Glute Kickbacks', category: 'legs', muscles: ['legs'], met: 4.0, rom: 0.55, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 15 },
  { id: 'hip_abductor', name: 'Hip Abductor Machine (Outer Thigh)', category: 'legs', muscles: ['legs'], met: 3.7, rom: 0.35, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 35 },
  { id: 'hip_adductor', name: 'Hip Adductor Machine (Inner Thigh)', category: 'legs', muscles: ['legs'], met: 3.7, rom: 0.35, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 35 },
  { id: 'calf_raises', name: 'Standing / Seated Calf Raises', category: 'legs', muscles: ['legs'], met: 3.6, rom: 0.16, compound: false, bodyweight: false, defaultReps: 16, defaultWeight: 40 },

  // =========================================================================
  // SHOULDERS (15)
  // =========================================================================
  { id: 'ohp', name: 'Overhead Barbell Press (OHP)', category: 'shoulders', muscles: ['shoulders', 'arms', 'core'], met: 5.5, rom: 0.62, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 30 },
  { id: 'db_shoulder_press', name: 'Seated Dumbbell Shoulder Press', category: 'shoulders', muscles: ['shoulders', 'arms'], met: 5.1, rom: 0.56, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 24 },
  { id: 'shoulder_press_machine', name: 'Shoulder Press Machine', category: 'shoulders', muscles: ['shoulders', 'arms'], met: 4.8, rom: 0.52, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 30 },
  { id: 'smith_shoulder_press', name: 'Smith Machine Shoulder Press', category: 'shoulders', muscles: ['shoulders', 'arms'], met: 4.9, rom: 0.54, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 30 },
  { id: 'arnold_press', name: 'Arnold Dumbbell Press', category: 'shoulders', muscles: ['shoulders', 'arms'], met: 5.0, rom: 0.56, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 20 },
  { id: 'lateral_raises', name: 'Dumbbell Lateral Raises', category: 'shoulders', muscles: ['shoulders'], met: 3.9, rom: 0.62, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 12 },
  { id: 'cable_lateral_raise', name: 'Cable Lateral Raises', category: 'shoulders', muscles: ['shoulders'], met: 3.9, rom: 0.62, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 10 },
  { id: 'machine_lateral_raise', name: 'Lateral Raise Machine', category: 'shoulders', muscles: ['shoulders'], met: 3.8, rom: 0.55, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 25 },
  { id: 'front_raises', name: 'Dumbbell / Plate Front Raises', category: 'shoulders', muscles: ['shoulders'], met: 3.8, rom: 0.62, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 12 },
  { id: 'cable_front_raise', name: 'Cable Front Raises', category: 'shoulders', muscles: ['shoulders'], met: 3.8, rom: 0.60, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 12 },
  { id: 'rear_delt_flyes', name: 'Bent-Over Rear Delt Dumbbell Fly', category: 'shoulders', muscles: ['shoulders', 'back'], met: 3.9, rom: 0.58, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 12 },
  { id: 'rear_delt_cable_fly', name: 'Reverse Cable Rear Delt Fly', category: 'shoulders', muscles: ['shoulders', 'back'], met: 3.9, rom: 0.60, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 10 },
  { id: 'upright_row', name: 'Barbell / Cable Upright Row', category: 'shoulders', muscles: ['shoulders', 'back'], met: 4.5, rom: 0.45, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 25 },
  { id: 'landmine_press', name: 'Single-Arm Landmine Press', category: 'shoulders', muscles: ['shoulders', 'chest', 'core'], met: 5.0, rom: 0.55, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 20 },
  { id: 'shrugs', name: 'Dumbbell Shrugs', category: 'shoulders', muscles: ['shoulders', 'back'], met: 4.0, rom: 0.15, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 36 },

  // =========================================================================
  // ARMS — BICEPS, TRICEPS & FOREARMS (20)
  // =========================================================================
  { id: 'barbell_curl', name: 'Barbell Bicep Curl', category: 'arms', muscles: ['arms'], met: 3.9, rom: 0.55, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 20 },
  { id: 'ez_bar_curl', name: 'EZ-Bar Bicep Curl', category: 'arms', muscles: ['arms'], met: 3.9, rom: 0.54, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 22 },
  { id: 'db_bicep_curl', name: 'Dumbbell Bicep Curl', category: 'arms', muscles: ['arms'], met: 3.9, rom: 0.55, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 18 },
  { id: 'hammer_curl', name: 'Dumbbell Hammer Curls', category: 'arms', muscles: ['arms'], met: 3.9, rom: 0.55, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 18 },
  { id: 'incline_db_curl', name: 'Incline Dumbbell Curl', category: 'arms', muscles: ['arms'], met: 3.8, rom: 0.58, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 16 },
  { id: 'concentration_curl', name: 'Concentration Curl', category: 'arms', muscles: ['arms'], met: 3.6, rom: 0.50, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 10 },
  { id: 'preacher_curl', name: 'Preacher Curl (Bar / Machine)', category: 'arms', muscles: ['arms'], met: 3.7, rom: 0.50, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 20 },
  { id: 'cable_curl', name: 'Cable Bicep Curl', category: 'arms', muscles: ['arms'], met: 3.8, rom: 0.52, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 20 },
  { id: 'reverse_curl', name: 'Reverse-Grip Barbell / Cable Curl', category: 'arms', muscles: ['arms'], met: 3.7, rom: 0.50, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 16 },
  { id: 'spider_curl', name: 'Spider Curl', category: 'arms', muscles: ['arms'], met: 3.7, rom: 0.50, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 16 },
  { id: 'tricep_pushdown', name: 'Tricep Rope Pushdown', category: 'arms', muscles: ['arms'], met: 3.9, rom: 0.48, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 22 },
  { id: 'tricep_bar_pushdown', name: 'Straight-Bar Tricep Pushdown', category: 'arms', muscles: ['arms'], met: 3.9, rom: 0.48, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 25 },
  { id: 'single_arm_pushdown', name: 'Single-Arm Cable Tricep Pushdown', category: 'arms', muscles: ['arms'], met: 3.8, rom: 0.48, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 10 },
  { id: 'overhead_tricep_ext', name: 'Overhead Dumbbell Tricep Extension', category: 'arms', muscles: ['arms'], met: 4.0, rom: 0.54, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 18 },
  { id: 'overhead_cable_tricep', name: 'Overhead Rope Cable Tricep Ext', category: 'arms', muscles: ['arms'], met: 4.0, rom: 0.55, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 20 },
  { id: 'skull_crushers', name: 'EZ-Bar / DB Skull Crushers', category: 'arms', muscles: ['arms'], met: 4.1, rom: 0.50, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 20 },
  { id: 'close_grip_bench', name: 'Close-Grip Bench Press', category: 'arms', muscles: ['arms', 'chest'], met: 5.2, rom: 0.48, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 40 },
  { id: 'tricep_dip_machine', name: 'Seated Tricep Dip Machine', category: 'arms', muscles: ['arms', 'chest'], met: 4.5, rom: 0.45, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 45 },
  { id: 'bench_dips', name: 'Bench Dips', category: 'arms', muscles: ['arms', 'chest'], met: 4.6, rom: 0.40, compound: true, bodyweight: true, bwFactor: 0.55, defaultReps: 15, defaultWeight: 0 },
  { id: 'wrist_curls', name: 'Forearm / Wrist Curls', category: 'arms', muscles: ['arms'], met: 3.2, rom: 0.20, compound: false, bodyweight: false, defaultReps: 16, defaultWeight: 14 },

  // =========================================================================
  // CORE & ABS (15)
  // =========================================================================
  { id: 'plank_reps', name: 'Plank Hold (1 rep = 5 sec)', category: 'core', muscles: ['core', 'shoulders'], met: 4.4, rom: 0.15, compound: false, bodyweight: true, bwFactor: 0.55, defaultReps: 12, defaultWeight: 0 },
  { id: 'side_plank', name: 'Side Plank (1 rep = 5 sec)', category: 'core', muscles: ['core'], met: 4.3, rom: 0.15, compound: false, bodyweight: true, bwFactor: 0.50, defaultReps: 10, defaultWeight: 0 },
  { id: 'hanging_leg_raises', name: 'Hanging Leg / Knee Raises', category: 'core', muscles: ['core'], met: 5.0, rom: 0.70, compound: false, bodyweight: true, bwFactor: 0.35, defaultReps: 12, defaultWeight: 0 },
  { id: 'captains_chair_raises', name: "Captain's Chair Leg Raises", category: 'core', muscles: ['core'], met: 4.8, rom: 0.65, compound: false, bodyweight: true, bwFactor: 0.35, defaultReps: 14, defaultWeight: 0 },
  { id: 'lying_leg_raises', name: 'Lying Leg Raises', category: 'core', muscles: ['core'], met: 4.5, rom: 0.60, compound: false, bodyweight: true, bwFactor: 0.30, defaultReps: 15, defaultWeight: 0 },
  { id: 'cable_crunches', name: 'Kneeling Cable Crunches', category: 'core', muscles: ['core'], met: 4.3, rom: 0.40, compound: false, bodyweight: false, defaultReps: 16, defaultWeight: 25 },
  { id: 'ab_crunch_machine', name: 'Ab Crunch Machine', category: 'core', muscles: ['core'], met: 4.2, rom: 0.38, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 30 },
  { id: 'torso_rotation_machine', name: 'Torso Rotation Machine', category: 'core', muscles: ['core'], met: 3.9, rom: 0.40, compound: false, bodyweight: false, defaultReps: 16, defaultWeight: 25 },
  { id: 'ab_wheel', name: 'Ab Wheel Rollout', category: 'core', muscles: ['core', 'shoulders'], met: 5.2, rom: 0.65, compound: true, bodyweight: true, bwFactor: 0.50, defaultReps: 10, defaultWeight: 0 },
  { id: 'russian_twists', name: 'Russian Twists', category: 'core', muscles: ['core'], met: 4.5, rom: 0.45, compound: false, bodyweight: false, defaultReps: 20, defaultWeight: 8 },
  { id: 'bicycle_crunches', name: 'Bicycle Crunches', category: 'core', muscles: ['core'], met: 4.6, rom: 0.40, compound: false, bodyweight: true, bwFactor: 0.25, defaultReps: 20, defaultWeight: 0 },
  { id: 'decline_situps', name: 'Decline Bench Sit-Ups', category: 'core', muscles: ['core'], met: 4.8, rom: 0.50, compound: false, bodyweight: true, bwFactor: 0.45, defaultReps: 15, defaultWeight: 0 },
  { id: 'mountain_climbers', name: 'Mountain Climbers', category: 'core', muscles: ['core', 'legs'], met: 6.2, rom: 0.45, compound: true, bodyweight: true, bwFactor: 0.55, defaultReps: 24, defaultWeight: 0 },
  { id: 'cable_woodchopper', name: 'Cable Woodchoppers', category: 'core', muscles: ['core', 'shoulders'], met: 4.6, rom: 0.65, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 15 },
  { id: 'pallof_press', name: 'Cable Pallof Press', category: 'core', muscles: ['core'], met: 4.0, rom: 0.40, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 15 },

  // =========================================================================
  // FULL BODY / FUNCTIONAL (10)
  // =========================================================================
  { id: 'kb_swings', name: 'Kettlebell Swings', category: 'fullbody', muscles: ['legs', 'back', 'core', 'shoulders'], met: 7.4, rom: 0.85, compound: true, bodyweight: false, defaultReps: 20, defaultWeight: 16 },
  { id: 'clean_and_press', name: 'Barbell Clean & Press', category: 'fullbody', muscles: ['legs', 'back', 'shoulders', 'arms'], met: 7.5, rom: 1.25, compound: true, bodyweight: false, defaultReps: 8, defaultWeight: 35 },
  { id: 'thrusters', name: 'Dumbbell / Barbell Thrusters', category: 'fullbody', muscles: ['legs', 'shoulders', 'core'], met: 7.6, rom: 1.15, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 25 },
  { id: 'farmers_walk', name: "Farmer's Walk", category: 'fullbody', muscles: ['core', 'back', 'legs', 'arms'], met: 6.5, rom: 0.50, compound: true, bodyweight: false, defaultReps: 4, defaultWeight: 40 },
  { id: 'burpees', name: 'Burpees', category: 'fullbody', muscles: ['legs', 'chest', 'core'], met: 8.0, rom: 0.90, compound: true, bodyweight: true, bwFactor: 0.85, defaultReps: 12, defaultWeight: 0 },
  { id: 'box_jumps', name: 'Plyo Box Jumps', category: 'fullbody', muscles: ['legs', 'core'], met: 7.2, rom: 0.65, compound: true, bodyweight: true, bwFactor: 0.95, defaultReps: 10, defaultWeight: 0 },
  { id: 'sled_push', name: 'Prowler Sled Push', category: 'fullbody', muscles: ['legs', 'core', 'chest'], met: 7.8, rom: 0.80, compound: true, bodyweight: false, defaultReps: 4, defaultWeight: 60 },
  { id: 'sled_pull', name: 'Sled Pull / Rope Pull', category: 'fullbody', muscles: ['back', 'legs', 'arms'], met: 7.4, rom: 0.75, compound: true, bodyweight: false, defaultReps: 4, defaultWeight: 50 },
  { id: 'med_ball_slams', name: 'Medicine Ball Slams', category: 'fullbody', muscles: ['core', 'shoulders', 'back'], met: 7.2, rom: 1.00, compound: true, bodyweight: false, defaultReps: 15, defaultWeight: 8 },
  { id: 'wall_balls', name: 'Wall Balls', category: 'fullbody', muscles: ['legs', 'shoulders', 'core'], met: 7.5, rom: 1.10, compound: true, bodyweight: false, defaultReps: 15, defaultWeight: 8 },
];

export const BUILTIN_CARDIO_TYPES = [
  // Walking & Hiking
  { id: 'outdoor_walk', name: 'Walking (Outdoor / Brisk)', baseMet: 4.3, defaultDuration: 30, defaultIntensity: 'moderate' },
  { id: 'treadmill_walk', name: 'Walking (Treadmill Flat)', baseMet: 4.2, defaultDuration: 25, defaultIntensity: 'moderate' },
  { id: 'incline_walk', name: 'Incline Treadmill Walk', baseMet: 6.4, defaultDuration: 20, defaultIntensity: 'moderate' },
  { id: 'hiking', name: 'Hiking / Trail Walk', baseMet: 6.5, defaultDuration: 45, defaultIntensity: 'moderate' },

  // Running & Sprints
  { id: 'outdoor_run', name: 'Running (Outdoor / Jog)', baseMet: 9.8, defaultDuration: 25, defaultIntensity: 'moderate' },
  { id: 'treadmill_run', name: 'Running (Treadmill)', baseMet: 9.5, defaultDuration: 25, defaultIntensity: 'moderate' },
  { id: 'sprint_intervals', name: 'Sprint Intervals / Track', baseMet: 12.0, defaultDuration: 15, defaultIntensity: 'vigorous' },

  // Swimming
  { id: 'swimming', name: 'Swimming (Freestyle / Laps)', baseMet: 8.8, defaultDuration: 30, defaultIntensity: 'moderate' },
  { id: 'swimming_easy', name: 'Swimming (Easy / Breaststroke)', baseMet: 6.2, defaultDuration: 30, defaultIntensity: 'low' },

  // Cycling & Machines
  { id: 'cycling_outdoor', name: 'Cycling (Outdoor)', baseMet: 8.0, defaultDuration: 35, defaultIntensity: 'moderate' },
  { id: 'cycling_spin', name: 'Stationary / Spin Bike', baseMet: 8.4, defaultDuration: 25, defaultIntensity: 'moderate' },
  { id: 'recumbent_bike', name: 'Recumbent Bike', baseMet: 6.0, defaultDuration: 25, defaultIntensity: 'moderate' },
  { id: 'assault_bike', name: 'Air / Assault Bike', baseMet: 10.8, defaultDuration: 12, defaultIntensity: 'vigorous' },
  { id: 'elliptical', name: 'Elliptical Cross-Trainer', baseMet: 6.8, defaultDuration: 25, defaultIntensity: 'moderate' },
  { id: 'stair_climber', name: 'Stair Climber / StepMill', baseMet: 9.0, defaultDuration: 15, defaultIntensity: 'moderate' },
  { id: 'rowing_erg', name: 'Rowing Machine (Erg)', baseMet: 8.8, defaultDuration: 15, defaultIntensity: 'vigorous' },

  // Conditioning & Sports
  { id: 'hiit_circuit', name: 'HIIT / Tabata Circuit', baseMet: 10.5, defaultDuration: 15, defaultIntensity: 'vigorous' },
  { id: 'jump_rope', name: 'Jump Rope / Skipping', baseMet: 11.0, defaultDuration: 10, defaultIntensity: 'vigorous' },
  { id: 'battle_ropes', name: 'Battle Ropes', baseMet: 9.8, defaultDuration: 10, defaultIntensity: 'vigorous' },
  { id: 'boxing_bag', name: 'Boxing / Heavy Bag', baseMet: 9.2, defaultDuration: 20, defaultIntensity: 'vigorous' },
  { id: 'kickboxing', name: 'Kickboxing / Shadowboxing', baseMet: 8.6, defaultDuration: 20, defaultIntensity: 'moderate' },
  { id: 'racquet_sports', name: 'Badminton / Tennis / Squash', baseMet: 7.5, defaultDuration: 45, defaultIntensity: 'moderate' },
  { id: 'team_sports', name: 'Basketball / Football / Turf', baseMet: 8.2, defaultDuration: 45, defaultIntensity: 'moderate' },
];

export function getAllGymExercises(customExercises = []) {
  return [...BUILTIN_GYM_EXERCISES, ...customExercises.filter(e => e.type === 'gym')];
}

export function getAllCardioTypes(customExercises = []) {
  return [...BUILTIN_CARDIO_TYPES, ...customExercises.filter(e => e.type === 'cardio')];
}

export function findGymExercise(id, customExercises = []) {
  return getAllGymExercises(customExercises).find(e => e.id === id);
}

export function findCardioType(id, customExercises = []) {
  return getAllCardioTypes(customExercises).find(c => c.id === id);
}

export function getCategoryMeta(categoryId) {
  return GYM_CATEGORIES.find(c => c.id === categoryId) || { id: categoryId, label: categoryId, color: '#00E5FF' };
}

export function getIntensityMeta(intensityId) {
  if (intensityId === 'max') return CARDIO_INTENSITIES[2];
  return CARDIO_INTENSITIES.find(i => i.id === intensityId) || CARDIO_INTENSITIES[1];
}

export function getEffortMeta(effortId) {
  return EFFORT_LEVELS.find(e => e.id === effortId) || EFFORT_LEVELS[1];
}
