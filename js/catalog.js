/**
 * Complete catalog of Gym Strength Workout Types and Cardio Types.
 * Each strength exercise carries scientifically grounded MET baseline,
 * average range-of-motion (romMeters), compound flag (for EPOC afterburn),
 * and primary/secondary muscle mapping for anatomical heatmap & radar visuals.
 */

export const GYM_CATEGORIES = [
  { id: 'chest', label: 'Chest', color: '#FF5A36', icon: 'chest' },
  { id: 'back', label: 'Back', color: '#00E5FF', icon: 'back' },
  { id: 'legs', label: 'Legs', color: '#C8FF2E', icon: 'legs' },
  { id: 'shoulders', label: 'Shoulders', color: '#8B5CF6', icon: 'shoulders' },
  { id: 'arms', label: 'Arms', color: '#F59E0B', icon: 'arms' },
  { id: 'core', label: 'Core & Abs', color: '#EC4899', icon: 'core' },
  { id: 'fullbody', label: 'Full Body', color: '#10B981', icon: 'fullbody' },
];

export const CARDIO_INTENSITIES = [
  { id: 'low', label: 'Easy / Zone 2', multiplier: 0.78, color: '#10B981', desc: 'Conversational pace, steady aerobic burn' },
  { id: 'moderate', label: 'Moderate / Zone 3', multiplier: 1.0, color: '#00E5FF', desc: 'Challenging steady effort' },
  { id: 'vigorous', label: 'Vigorous / Zone 4', multiplier: 1.24, color: '#F59E0B', desc: 'Hard tempo / threshold pace' },
  { id: 'max', label: 'Max Effort / Zone 5', multiplier: 1.48, color: '#FF5A36', desc: 'All-out sprints & peak intervals' },
];

export const BUILTIN_GYM_EXERCISES = [
  // CHEST
  { id: 'bench_press', name: 'Barbell Bench Press', category: 'chest', muscles: ['chest', 'arms', 'shoulders'], met: 5.5, rom: 0.50, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 60 },
  { id: 'incline_db_press', name: 'Incline Dumbbell Press', category: 'chest', muscles: ['chest', 'shoulders', 'arms'], met: 5.2, rom: 0.52, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 44 },
  { id: 'decline_bench', name: 'Decline Bench Press', category: 'chest', muscles: ['chest', 'arms'], met: 5.2, rom: 0.46, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 55 },
  { id: 'db_flyes', name: 'Dumbbell Chest Flyes', category: 'chest', muscles: ['chest'], met: 4.0, rom: 0.65, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 24 },
  { id: 'cable_crossover', name: 'Cable Crossover', category: 'chest', muscles: ['chest'], met: 4.1, rom: 0.70, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 25 },
  { id: 'chest_press_machine', name: 'Seated Chest Press Machine', category: 'chest', muscles: ['chest', 'arms'], met: 4.6, rom: 0.48, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 55 },
  { id: 'push_ups', name: 'Push-Ups', category: 'chest', muscles: ['chest', 'arms', 'core'], met: 5.0, rom: 0.42, compound: true, bodyweight: true, bwFactor: 0.64, defaultReps: 18, defaultWeight: 0 },
  { id: 'chest_dips', name: 'Parallel Bar Dips', category: 'chest', muscles: ['chest', 'arms', 'shoulders'], met: 5.8, rom: 0.48, compound: true, bodyweight: true, bwFactor: 0.90, defaultReps: 12, defaultWeight: 0 },

  // BACK
  { id: 'deadlift', name: 'Conventional Deadlift', category: 'back', muscles: ['back', 'legs', 'core'], met: 6.8, rom: 0.65, compound: true, bodyweight: false, defaultReps: 6, defaultWeight: 100 },
  { id: 'pull_ups', name: 'Pull-Ups / Chin-Ups', category: 'back', muscles: ['back', 'arms', 'core'], met: 6.2, rom: 0.60, compound: true, bodyweight: true, bwFactor: 0.95, defaultReps: 10, defaultWeight: 0 },
  { id: 'lat_pulldown', name: 'Lat Pulldown', category: 'back', muscles: ['back', 'arms'], met: 4.8, rom: 0.62, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 55 },
  { id: 'barbell_row', name: 'Barbell Bent-Over Row', category: 'back', muscles: ['back', 'arms', 'core'], met: 5.8, rom: 0.55, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 60 },
  { id: 'seated_cable_row', name: 'Seated Cable Row', category: 'back', muscles: ['back', 'arms'], met: 4.9, rom: 0.58, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 55 },
  { id: 'single_arm_db_row', name: 'Single-Arm Dumbbell Row', category: 'back', muscles: ['back', 'arms'], met: 5.0, rom: 0.55, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 28 },
  { id: 't_bar_row', name: 'T-Bar Row', category: 'back', muscles: ['back', 'arms'], met: 5.5, rom: 0.52, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 55 },
  { id: 'face_pulls', name: 'Cable Face Pulls', category: 'back', muscles: ['back', 'shoulders'], met: 3.8, rom: 0.50, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 22 },
  { id: 'back_extensions', name: 'Back Extensions / Hyperextensions', category: 'back', muscles: ['back', 'legs'], met: 4.2, rom: 0.45, compound: false, bodyweight: true, bwFactor: 0.45, defaultReps: 15, defaultWeight: 10 },

  // LEGS
  { id: 'barbell_squat', name: 'Barbell Back Squat', category: 'legs', muscles: ['legs', 'core', 'back'], met: 6.5, rom: 0.68, compound: true, bodyweight: false, defaultReps: 8, defaultWeight: 85 },
  { id: 'front_squat', name: 'Barbell Front Squat', category: 'legs', muscles: ['legs', 'core'], met: 6.4, rom: 0.68, compound: true, bodyweight: false, defaultReps: 8, defaultWeight: 65 },
  { id: 'leg_press', name: '45° Leg Press', category: 'legs', muscles: ['legs'], met: 5.6, rom: 0.55, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 140 },
  { id: 'romanian_deadlift', name: 'Romanian Deadlift (RDL)', category: 'legs', muscles: ['legs', 'back'], met: 5.9, rom: 0.62, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 70 },
  { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat', category: 'legs', muscles: ['legs', 'core'], met: 6.0, rom: 0.58, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 32 },
  { id: 'walking_lunges', name: 'Dumbbell Walking Lunges', category: 'legs', muscles: ['legs', 'core'], met: 6.1, rom: 0.55, compound: true, bodyweight: false, defaultReps: 16, defaultWeight: 30 },
  { id: 'leg_extension', name: 'Leg Extension Machine', category: 'legs', muscles: ['legs'], met: 4.1, rom: 0.48, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 50 },
  { id: 'hamstring_curl', name: 'Lying / Seated Hamstring Curl', category: 'legs', muscles: ['legs'], met: 4.1, rom: 0.46, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 45 },
  { id: 'hip_thrust', name: 'Barbell Hip Thrust', category: 'legs', muscles: ['legs', 'core'], met: 5.4, rom: 0.40, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 90 },
  { id: 'calf_raises', name: 'Standing / Seated Calf Raises', category: 'legs', muscles: ['legs'], met: 3.6, rom: 0.16, compound: false, bodyweight: false, defaultReps: 18, defaultWeight: 60 },

  // SHOULDERS
  { id: 'ohp', name: 'Overhead Barbell Press', category: 'shoulders', muscles: ['shoulders', 'arms', 'core'], met: 5.5, rom: 0.62, compound: true, bodyweight: false, defaultReps: 8, defaultWeight: 45 },
  { id: 'db_shoulder_press', name: 'Seated Dumbbell Shoulder Press', category: 'shoulders', muscles: ['shoulders', 'arms'], met: 5.1, rom: 0.56, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 36 },
  { id: 'arnold_press', name: 'Arnold Press', category: 'shoulders', muscles: ['shoulders', 'arms'], met: 5.0, rom: 0.56, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 32 },
  { id: 'lateral_raises', name: 'Dumbbell Lateral Raises', category: 'shoulders', muscles: ['shoulders'], met: 3.9, rom: 0.62, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 16 },
  { id: 'front_raises', name: 'Front Plate / DB Raises', category: 'shoulders', muscles: ['shoulders'], met: 3.8, rom: 0.62, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 16 },
  { id: 'rear_delt_flyes', name: 'Rear Delt Reverse Flyes', category: 'shoulders', muscles: ['shoulders', 'back'], met: 3.8, rom: 0.58, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 16 },
  { id: 'upright_row', name: 'Barbell / Cable Upright Row', category: 'shoulders', muscles: ['shoulders', 'back'], met: 4.5, rom: 0.45, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 35 },
  { id: 'shrugs', name: 'Dumbbell / Barbell Shrugs', category: 'shoulders', muscles: ['shoulders', 'back'], met: 4.0, rom: 0.15, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 60 },

  // ARMS
  { id: 'barbell_curl', name: 'Barbell Bicep Curl', category: 'arms', muscles: ['arms'], met: 3.9, rom: 0.55, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 30 },
  { id: 'hammer_curl', name: 'Dumbbell Hammer Curls', category: 'arms', muscles: ['arms'], met: 3.9, rom: 0.55, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 26 },
  { id: 'preacher_curl', name: 'EZ-Bar Preacher Curl', category: 'arms', muscles: ['arms'], met: 3.7, rom: 0.50, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 25 },
  { id: 'cable_curl', name: 'Cable Bicep Curl', category: 'arms', muscles: ['arms'], met: 3.8, rom: 0.52, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 25 },
  { id: 'tricep_pushdown', name: 'Tricep Rope Pushdown', category: 'arms', muscles: ['arms'], met: 3.9, rom: 0.48, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 28 },
  { id: 'skull_crushers', name: 'EZ-Bar Skull Crushers', category: 'arms', muscles: ['arms'], met: 4.1, rom: 0.50, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 28 },
  { id: 'overhead_tricep_ext', name: 'Overhead Tricep Extension', category: 'arms', muscles: ['arms'], met: 4.0, rom: 0.54, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 24 },
  { id: 'close_grip_bench', name: 'Close-Grip Bench Press', category: 'arms', muscles: ['arms', 'chest'], met: 5.2, rom: 0.48, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 55 },

  // CORE & ABS
  { id: 'hanging_leg_raises', name: 'Hanging Leg Raises', category: 'core', muscles: ['core'], met: 5.0, rom: 0.70, compound: false, bodyweight: true, bwFactor: 0.35, defaultReps: 14, defaultWeight: 0 },
  { id: 'cable_crunches', name: 'Kneeling Cable Crunches', category: 'core', muscles: ['core'], met: 4.3, rom: 0.40, compound: false, bodyweight: false, defaultReps: 18, defaultWeight: 35 },
  { id: 'ab_wheel', name: 'Ab Wheel Rollout', category: 'core', muscles: ['core', 'shoulders'], met: 5.2, rom: 0.65, compound: true, bodyweight: true, bwFactor: 0.50, defaultReps: 12, defaultWeight: 0 },
  { id: 'russian_twists', name: 'Weighted Russian Twists', category: 'core', muscles: ['core'], met: 4.5, rom: 0.45, compound: false, bodyweight: false, defaultReps: 24, defaultWeight: 10 },
  { id: 'plank_reps', name: 'Plank Holds (1 rep = 5 sec)', category: 'core', muscles: ['core', 'shoulders'], met: 4.4, rom: 0.15, compound: false, bodyweight: true, bwFactor: 0.55, defaultReps: 12, defaultWeight: 0 },
  { id: 'bicycle_crunches', name: 'Bicycle Crunches', category: 'core', muscles: ['core'], met: 4.6, rom: 0.40, compound: false, bodyweight: true, bwFactor: 0.25, defaultReps: 24, defaultWeight: 0 },
  { id: 'mountain_climbers', name: 'Mountain Climbers', category: 'core', muscles: ['core', 'legs'], met: 6.2, rom: 0.45, compound: true, bodyweight: true, bwFactor: 0.55, defaultReps: 30, defaultWeight: 0 },

  // FULL BODY / FUNCTIONAL
  { id: 'kb_swings', name: 'Kettlebell Swings', category: 'fullbody', muscles: ['legs', 'back', 'core', 'shoulders'], met: 7.4, rom: 0.85, compound: true, bodyweight: false, defaultReps: 20, defaultWeight: 20 },
  { id: 'clean_and_press', name: 'Barbell Clean & Press', category: 'fullbody', muscles: ['legs', 'back', 'shoulders', 'arms'], met: 7.5, rom: 1.25, compound: true, bodyweight: false, defaultReps: 8, defaultWeight: 50 },
  { id: 'thrusters', name: 'Dumbbell / Barbell Thrusters', category: 'fullbody', muscles: ['legs', 'shoulders', 'core'], met: 7.6, rom: 1.15, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 35 },
  { id: 'farmers_walk', name: "Farmer's Walk (1 rep = 10m)", category: 'fullbody', muscles: ['core', 'back', 'legs', 'arms'], met: 6.5, rom: 0.50, compound: true, bodyweight: false, defaultReps: 4, defaultWeight: 56 },
  { id: 'burpees', name: 'Burpees', category: 'fullbody', muscles: ['legs', 'chest', 'core'], met: 8.0, rom: 0.90, compound: true, bodyweight: true, bwFactor: 0.85, defaultReps: 15, defaultWeight: 0 },
  { id: 'box_jumps', name: 'Plyo Box Jumps', category: 'fullbody', muscles: ['legs', 'core'], met: 7.2, rom: 0.65, compound: true, bodyweight: true, bwFactor: 0.95, defaultReps: 12, defaultWeight: 0 },
  { id: 'sled_push', name: 'Prowler Sled Push (1 rep = 10m)', category: 'fullbody', muscles: ['legs', 'core', 'chest'], met: 7.8, rom: 0.80, compound: true, bodyweight: false, defaultReps: 4, defaultWeight: 90 },
];

export const BUILTIN_CARDIO_TYPES = [
  { id: 'treadmill_run', name: 'Running (Treadmill / Outdoor)', baseMet: 9.8, defaultDuration: 25, defaultIntensity: 'moderate', trackDistance: true, unit: 'km', defaultDistance: 4.0 },
  { id: 'incline_walk', name: 'Incline Treadmill Walk', baseMet: 6.2, defaultDuration: 25, defaultIntensity: 'moderate', trackDistance: true, unit: 'km', defaultDistance: 2.2 },
  { id: 'cycling_spin', name: 'Cycling / Spin Bike', baseMet: 8.2, defaultDuration: 30, defaultIntensity: 'moderate', trackDistance: true, unit: 'km', defaultDistance: 12.0 },
  { id: 'rowing_erg', name: 'Rowing Machine (Erg)', baseMet: 8.8, defaultDuration: 15, defaultIntensity: 'vigorous', trackDistance: true, unit: 'km', defaultDistance: 3.2 },
  { id: 'hiit_circuit', name: 'HIIT / Tabata Circuit', baseMet: 10.5, defaultDuration: 20, defaultIntensity: 'vigorous', trackDistance: false, unit: 'rounds', defaultDistance: 8 },
  { id: 'jump_rope', name: 'Jump Rope / Skipping', baseMet: 11.0, defaultDuration: 12, defaultIntensity: 'vigorous', trackDistance: false, unit: 'skips', defaultDistance: 1000 },
  { id: 'stair_climber', name: 'Stair Climber / StepMill', baseMet: 9.0, defaultDuration: 20, defaultIntensity: 'moderate', trackDistance: false, unit: 'floors', defaultDistance: 65 },
  { id: 'elliptical', name: 'Elliptical Cross-Trainer', baseMet: 6.8, defaultDuration: 25, defaultIntensity: 'moderate', trackDistance: true, unit: 'km', defaultDistance: 3.5 },
  { id: 'swimming', name: 'Swimming Laps', baseMet: 8.6, defaultDuration: 30, defaultIntensity: 'moderate', trackDistance: true, unit: 'km', defaultDistance: 1.0 },
  { id: 'assault_bike', name: 'Assault / Air Bike', baseMet: 10.8, defaultDuration: 15, defaultIntensity: 'vigorous', trackDistance: false, unit: 'cal', defaultDistance: 160 },
  { id: 'battle_ropes', name: 'Battle Ropes Intervals', baseMet: 9.8, defaultDuration: 12, defaultIntensity: 'vigorous', trackDistance: false, unit: 'rounds', defaultDistance: 10 },
  { id: 'boxing_bag', name: 'Boxing / Heavy Bag', baseMet: 9.2, defaultDuration: 20, defaultIntensity: 'vigorous', trackDistance: false, unit: 'rounds', defaultDistance: 6 },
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
  return CARDIO_INTENSITIES.find(i => i.id === intensityId) || CARDIO_INTENSITIES[1];
}
