/**
 * Complete catalog of Gym Strength Workout Types, Cardio Types,
 * and 1-Tap Quick Workout Templates for effortless daily logging.
 */

export const GYM_CATEGORIES = [
  { id: 'chest', label: 'Chest', color: '#FF5A36' },
  { id: 'back', label: 'Back', color: '#00E5FF' },
  { id: 'legs', label: 'Legs', color: '#C8FF2E' },
  { id: 'shoulders', label: 'Shoulders', color: '#8B5CF6' },
  { id: 'arms', label: 'Arms', color: '#F59E0B' },
  { id: 'core', label: 'Core', color: '#EC4899' },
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
    sub: 'Chest · Shoulders · Triceps',
    gym: ['bench_press', 'incline_db_press', 'lateral_raises', 'tricep_pushdown'],
    cardio: [],
  },
  {
    id: 'pull',
    label: 'Pull Day',
    sub: 'Back · Biceps',
    gym: ['lat_pulldown', 'seated_cable_row', 'face_pulls', 'hammer_curl'],
    cardio: [],
  },
  {
    id: 'legs',
    label: 'Leg Day',
    sub: 'Quads · Hamstrings · Calves',
    gym: ['barbell_squat', 'leg_press', 'hamstring_curl', 'calf_raises'],
    cardio: [],
  },
  {
    id: 'upper',
    label: 'Upper Body',
    sub: 'Chest · Back · Shoulders · Arms',
    gym: ['bench_press', 'lat_pulldown', 'db_shoulder_press', 'barbell_curl'],
    cardio: [],
  },
  {
    id: 'fullbody',
    label: 'Full Body',
    sub: 'Compounds + Core',
    gym: ['barbell_squat', 'bench_press', 'barbell_row', 'plank_reps'],
    cardio: [],
  },
  {
    id: 'cardio_core',
    label: 'Cardio + Core',
    sub: 'Run/Walk + Abs',
    gym: ['hanging_leg_raises', 'plank_reps'],
    cardio: ['incline_walk'],
  },
];

export const BUILTIN_GYM_EXERCISES = [
  // CHEST
  { id: 'bench_press', name: 'Barbell Bench Press', category: 'chest', muscles: ['chest', 'arms', 'shoulders'], met: 5.5, rom: 0.50, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 40 },
  { id: 'incline_db_press', name: 'Incline Dumbbell Press', category: 'chest', muscles: ['chest', 'shoulders', 'arms'], met: 5.2, rom: 0.52, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 25 },
  { id: 'decline_bench', name: 'Decline Bench Press', category: 'chest', muscles: ['chest', 'arms'], met: 5.2, rom: 0.46, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 40 },
  { id: 'db_flyes', name: 'Dumbbell Chest Flyes', category: 'chest', muscles: ['chest'], met: 4.0, rom: 0.65, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 16 },
  { id: 'cable_crossover', name: 'Cable Crossover', category: 'chest', muscles: ['chest'], met: 4.1, rom: 0.70, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 20 },
  { id: 'chest_press_machine', name: 'Chest Press Machine', category: 'chest', muscles: ['chest', 'arms'], met: 4.6, rom: 0.48, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 40 },
  { id: 'push_ups', name: 'Push-Ups', category: 'chest', muscles: ['chest', 'arms', 'core'], met: 5.0, rom: 0.42, compound: true, bodyweight: true, bwFactor: 0.64, defaultReps: 15, defaultWeight: 0 },
  { id: 'chest_dips', name: 'Parallel Bar Dips', category: 'chest', muscles: ['chest', 'arms', 'shoulders'], met: 5.8, rom: 0.48, compound: true, bodyweight: true, bwFactor: 0.90, defaultReps: 10, defaultWeight: 0 },

  // BACK
  { id: 'deadlift', name: 'Deadlift', category: 'back', muscles: ['back', 'legs', 'core'], met: 6.8, rom: 0.65, compound: true, bodyweight: false, defaultReps: 8, defaultWeight: 60 },
  { id: 'pull_ups', name: 'Pull-Ups / Chin-Ups', category: 'back', muscles: ['back', 'arms', 'core'], met: 6.2, rom: 0.60, compound: true, bodyweight: true, bwFactor: 0.95, defaultReps: 8, defaultWeight: 0 },
  { id: 'lat_pulldown', name: 'Lat Pulldown', category: 'back', muscles: ['back', 'arms'], met: 4.8, rom: 0.62, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 40 },
  { id: 'barbell_row', name: 'Barbell Bent-Over Row', category: 'back', muscles: ['back', 'arms', 'core'], met: 5.8, rom: 0.55, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 40 },
  { id: 'seated_cable_row', name: 'Seated Cable Row', category: 'back', muscles: ['back', 'arms'], met: 4.9, rom: 0.58, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 40 },
  { id: 'single_arm_db_row', name: 'Single-Arm Dumbbell Row', category: 'back', muscles: ['back', 'arms'], met: 5.0, rom: 0.55, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 20 },
  { id: 't_bar_row', name: 'T-Bar Row', category: 'back', muscles: ['back', 'arms'], met: 5.5, rom: 0.52, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 40 },
  { id: 'face_pulls', name: 'Cable Face Pulls', category: 'back', muscles: ['back', 'shoulders'], met: 3.8, rom: 0.50, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 18 },
  { id: 'back_extensions', name: 'Back Extensions', category: 'back', muscles: ['back', 'legs'], met: 4.2, rom: 0.45, compound: false, bodyweight: true, bwFactor: 0.45, defaultReps: 15, defaultWeight: 0 },

  // LEGS
  { id: 'barbell_squat', name: 'Barbell Back Squat', category: 'legs', muscles: ['legs', 'core', 'back'], met: 6.5, rom: 0.68, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 50 },
  { id: 'front_squat', name: 'Barbell Front Squat', category: 'legs', muscles: ['legs', 'core'], met: 6.4, rom: 0.68, compound: true, bodyweight: false, defaultReps: 8, defaultWeight: 40 },
  { id: 'leg_press', name: 'Leg Press', category: 'legs', muscles: ['legs'], met: 5.6, rom: 0.55, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 90 },
  { id: 'romanian_deadlift', name: 'Romanian Deadlift (RDL)', category: 'legs', muscles: ['legs', 'back'], met: 5.9, rom: 0.62, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 50 },
  { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat', category: 'legs', muscles: ['legs', 'core'], met: 6.0, rom: 0.58, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 20 },
  { id: 'walking_lunges', name: 'Walking Lunges', category: 'legs', muscles: ['legs', 'core'], met: 6.1, rom: 0.55, compound: true, bodyweight: false, defaultReps: 16, defaultWeight: 20 },
  { id: 'leg_extension', name: 'Leg Extension', category: 'legs', muscles: ['legs'], met: 4.1, rom: 0.48, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 35 },
  { id: 'hamstring_curl', name: 'Hamstring Curl', category: 'legs', muscles: ['legs'], met: 4.1, rom: 0.46, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 35 },
  { id: 'hip_thrust', name: 'Hip Thrust', category: 'legs', muscles: ['legs', 'core'], met: 5.4, rom: 0.40, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 60 },
  { id: 'calf_raises', name: 'Calf Raises', category: 'legs', muscles: ['legs'], met: 3.6, rom: 0.16, compound: false, bodyweight: false, defaultReps: 16, defaultWeight: 40 },

  // SHOULDERS
  { id: 'ohp', name: 'Overhead Barbell Press', category: 'shoulders', muscles: ['shoulders', 'arms', 'core'], met: 5.5, rom: 0.62, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 30 },
  { id: 'db_shoulder_press', name: 'Dumbbell Shoulder Press', category: 'shoulders', muscles: ['shoulders', 'arms'], met: 5.1, rom: 0.56, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 24 },
  { id: 'arnold_press', name: 'Arnold Press', category: 'shoulders', muscles: ['shoulders', 'arms'], met: 5.0, rom: 0.56, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 20 },
  { id: 'lateral_raises', name: 'Lateral Raises', category: 'shoulders', muscles: ['shoulders'], met: 3.9, rom: 0.62, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 12 },
  { id: 'front_raises', name: 'Front Raises', category: 'shoulders', muscles: ['shoulders'], met: 3.8, rom: 0.62, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 12 },
  { id: 'rear_delt_flyes', name: 'Rear Delt Flyes', category: 'shoulders', muscles: ['shoulders', 'back'], met: 3.8, rom: 0.58, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 12 },
  { id: 'upright_row', name: 'Upright Row', category: 'shoulders', muscles: ['shoulders', 'back'], met: 4.5, rom: 0.45, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 25 },
  { id: 'shrugs', name: 'Shrugs', category: 'shoulders', muscles: ['shoulders', 'back'], met: 4.0, rom: 0.15, compound: false, bodyweight: false, defaultReps: 15, defaultWeight: 40 },

  // ARMS
  { id: 'barbell_curl', name: 'Barbell Bicep Curl', category: 'arms', muscles: ['arms'], met: 3.9, rom: 0.55, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 20 },
  { id: 'hammer_curl', name: 'Dumbbell Hammer Curls', category: 'arms', muscles: ['arms'], met: 3.9, rom: 0.55, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 18 },
  { id: 'preacher_curl', name: 'Preacher Curl', category: 'arms', muscles: ['arms'], met: 3.7, rom: 0.50, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 20 },
  { id: 'cable_curl', name: 'Cable Bicep Curl', category: 'arms', muscles: ['arms'], met: 3.8, rom: 0.52, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 20 },
  { id: 'tricep_pushdown', name: 'Tricep Rope Pushdown', category: 'arms', muscles: ['arms'], met: 3.9, rom: 0.48, compound: false, bodyweight: false, defaultReps: 14, defaultWeight: 22 },
  { id: 'skull_crushers', name: 'Skull Crushers', category: 'arms', muscles: ['arms'], met: 4.1, rom: 0.50, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 20 },
  { id: 'overhead_tricep_ext', name: 'Overhead Tricep Extension', category: 'arms', muscles: ['arms'], met: 4.0, rom: 0.54, compound: false, bodyweight: false, defaultReps: 12, defaultWeight: 18 },
  { id: 'close_grip_bench', name: 'Close-Grip Bench Press', category: 'arms', muscles: ['arms', 'chest'], met: 5.2, rom: 0.48, compound: true, bodyweight: false, defaultReps: 10, defaultWeight: 40 },

  // CORE
  { id: 'hanging_leg_raises', name: 'Hanging Leg Raises', category: 'core', muscles: ['core'], met: 5.0, rom: 0.70, compound: false, bodyweight: true, bwFactor: 0.35, defaultReps: 12, defaultWeight: 0 },
  { id: 'cable_crunches', name: 'Cable Crunches', category: 'core', muscles: ['core'], met: 4.3, rom: 0.40, compound: false, bodyweight: false, defaultReps: 16, defaultWeight: 25 },
  { id: 'ab_wheel', name: 'Ab Wheel Rollout', category: 'core', muscles: ['core', 'shoulders'], met: 5.2, rom: 0.65, compound: true, bodyweight: true, bwFactor: 0.50, defaultReps: 10, defaultWeight: 0 },
  { id: 'russian_twists', name: 'Russian Twists', category: 'core', muscles: ['core'], met: 4.5, rom: 0.45, compound: false, bodyweight: false, defaultReps: 20, defaultWeight: 8 },
  { id: 'plank_reps', name: 'Plank (1 rep = 5 sec)', category: 'core', muscles: ['core', 'shoulders'], met: 4.4, rom: 0.15, compound: false, bodyweight: true, bwFactor: 0.55, defaultReps: 12, defaultWeight: 0 },
  { id: 'bicycle_crunches', name: 'Bicycle Crunches', category: 'core', muscles: ['core'], met: 4.6, rom: 0.40, compound: false, bodyweight: true, bwFactor: 0.25, defaultReps: 20, defaultWeight: 0 },
  { id: 'mountain_climbers', name: 'Mountain Climbers', category: 'core', muscles: ['core', 'legs'], met: 6.2, rom: 0.45, compound: true, bodyweight: true, bwFactor: 0.55, defaultReps: 24, defaultWeight: 0 },

  // FULL BODY
  { id: 'kb_swings', name: 'Kettlebell Swings', category: 'fullbody', muscles: ['legs', 'back', 'core', 'shoulders'], met: 7.4, rom: 0.85, compound: true, bodyweight: false, defaultReps: 20, defaultWeight: 16 },
  { id: 'clean_and_press', name: 'Clean & Press', category: 'fullbody', muscles: ['legs', 'back', 'shoulders', 'arms'], met: 7.5, rom: 1.25, compound: true, bodyweight: false, defaultReps: 8, defaultWeight: 35 },
  { id: 'thrusters', name: 'Thrusters', category: 'fullbody', muscles: ['legs', 'shoulders', 'core'], met: 7.6, rom: 1.15, compound: true, bodyweight: false, defaultReps: 12, defaultWeight: 25 },
  { id: 'farmers_walk', name: "Farmer's Walk", category: 'fullbody', muscles: ['core', 'back', 'legs', 'arms'], met: 6.5, rom: 0.50, compound: true, bodyweight: false, defaultReps: 4, defaultWeight: 40 },
  { id: 'burpees', name: 'Burpees', category: 'fullbody', muscles: ['legs', 'chest', 'core'], met: 8.0, rom: 0.90, compound: true, bodyweight: true, bwFactor: 0.85, defaultReps: 12, defaultWeight: 0 },
  { id: 'box_jumps', name: 'Box Jumps', category: 'fullbody', muscles: ['legs', 'core'], met: 7.2, rom: 0.65, compound: true, bodyweight: true, bwFactor: 0.95, defaultReps: 10, defaultWeight: 0 },
  { id: 'sled_push', name: 'Sled Push', category: 'fullbody', muscles: ['legs', 'core', 'chest'], met: 7.8, rom: 0.80, compound: true, bodyweight: false, defaultReps: 4, defaultWeight: 60 },
];

export const BUILTIN_CARDIO_TYPES = [
  { id: 'incline_walk', name: 'Incline Walk', baseMet: 6.2, defaultDuration: 20, defaultIntensity: 'moderate' },
  { id: 'treadmill_run', name: 'Running', baseMet: 9.8, defaultDuration: 25, defaultIntensity: 'moderate' },
  { id: 'cycling_spin', name: 'Cycling / Spin', baseMet: 8.2, defaultDuration: 25, defaultIntensity: 'moderate' },
  { id: 'stair_climber', name: 'Stair Climber', baseMet: 9.0, defaultDuration: 15, defaultIntensity: 'moderate' },
  { id: 'rowing_erg', name: 'Rowing Machine', baseMet: 8.8, defaultDuration: 15, defaultIntensity: 'vigorous' },
  { id: 'hiit_circuit', name: 'HIIT Circuit', baseMet: 10.5, defaultDuration: 15, defaultIntensity: 'vigorous' },
  { id: 'elliptical', name: 'Elliptical', baseMet: 6.8, defaultDuration: 20, defaultIntensity: 'moderate' },
  { id: 'jump_rope', name: 'Jump Rope', baseMet: 11.0, defaultDuration: 10, defaultIntensity: 'vigorous' },
  { id: 'swimming', name: 'Swimming', baseMet: 8.6, defaultDuration: 25, defaultIntensity: 'moderate' },
  { id: 'assault_bike', name: 'Air / Assault Bike', baseMet: 10.8, defaultDuration: 12, defaultIntensity: 'vigorous' },
  { id: 'battle_ropes', name: 'Battle Ropes', baseMet: 9.8, defaultDuration: 10, defaultIntensity: 'vigorous' },
  { id: 'boxing_bag', name: 'Boxing / Heavy Bag', baseMet: 9.2, defaultDuration: 15, defaultIntensity: 'vigorous' },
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
  // Backwards-compatible mapping if old 'max' exists
  if (intensityId === 'max') return CARDIO_INTENSITIES[2];
  return CARDIO_INTENSITIES.find(i => i.id === intensityId) || CARDIO_INTENSITIES[1];
}

export function getEffortMeta(effortId) {
  return EFFORT_LEVELS.find(e => e.id === effortId) || EFFORT_LEVELS[1];
}
