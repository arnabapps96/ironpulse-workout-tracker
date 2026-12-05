/**
 * Stepwise Calorie Calibration Engine
 *
 * Calculates transparent, itemized calories burnt:
 * 1) Basal Metabolic Calibration (Mifflin-St Jeor BMR + Body Weight + Personal Calibration Factor + Trainer Boost)
 * 2) Per-Exercise -> Per-Set -> Per-Rep Strength Burn:
 *    - Active Time-Under-Tension MET burn (reps * secPerRep * load-adjusted MET)
 *    - Mechanical Work energy (reps * load_kg * g * ROM / human mechanical efficiency 22%)
 *    - Inter-Set Elevated Heart Rate Recovery burn
 *    - EPOC (Excess Post-Exercise Oxygen Consumption / Afterburn) per exercise
 * 3) Cardio Burn:
 *    - Modality Base MET * Intensity Multiplier * Duration * Body Weight * Calibration
 *    - Plus Cardio EPOC for Vigorous / Max Effort zones
 */

import { findGymExercise, findCardioType, getIntensityMeta } from './catalog.js';

export const DEFAULT_CALIBRATION = {
  weightKg: 76,
  heightCm: 176,
  age: 28,
  sex: 'male', // 'male' | 'female' | 'other'
  personalFactor: 1.0, // 0.70 to 1.40 (can be auto-tuned via Watch Calibration Wizard)
  trainerBoostPct: 10, // +10% default for Trainer Enabled intensity / tighter rest
  secPerRep: 3.5, // average seconds per repetition (concentric + eccentric)
  restMinPerSet: 1.15, // average elevated-HR rest duration between sets
  includeEpoc: true,
  unit: 'kg', // 'kg' | 'lbs'
};

/**
 * Mifflin-St Jeor Basal Metabolic Rate (kcal/day)
 */
export function calculateBMR(cal) {
  const w = Number(cal.weightKg) || 75;
  const h = Number(cal.heightCm) || 175;
  const a = Number(cal.age) || 28;
  const base = 10 * w + 6.25 * h - 5 * a;
  if (cal.sex === 'female') return Math.round(base - 161);
  if (cal.sex === 'other') return Math.round(base - 78);
  return Math.round(base + 5);
}

/**
 * Metabolic scaling factor relative to standard reference physiology (1700 kcal BMR).
 * Clamped gently [0.85, 1.25] so age/height refine accuracy without distorting MET formulas.
 */
export function getBmrScaleFactor(cal) {
  const bmr = calculateBMR(cal);
  const ratio = bmr / 1720;
  return Math.max(0.85, Math.min(1.22, 0.75 + 0.25 * ratio));
}

/**
 * Convert display weight to kg for physics/MET calculation
 */
export function toKg(val, unit = 'kg') {
  const n = Number(val) || 0;
  return unit === 'lbs' ? n * 0.45359237 : n;
}

export function fromKg(kg, unit = 'kg') {
  const n = Number(kg) || 0;
  return unit === 'lbs' ? n * 2.20462262 : n;
}

export function formatWeightValue(kg, unit = 'kg', decimals = 1) {
  const val = fromKg(kg, unit);
  return Number(val.toFixed(decimals));
}

/**
 * Calculate stepwise calorie breakdown for a single Strength Set
 */
export function calculateSetCalories(set, exerciseMeta, calibration, isTrainer = false, rpe = 7) {
  const reps = Math.max(0, Number(set.reps) || 0);
  if (reps === 0) {
    return {
      reps: 0,
      weightKg: Number(set.weightKg) || 0,
      activeMinutes: 0,
      activeKcal: 0,
      mechanicalKcal: 0,
      recoveryKcal: 0,
      totalKcal: 0,
      effectiveMet: exerciseMeta?.met || 4.8,
      volumeKg: 0,
    };
  }

  const bodyWeightKg = Math.max(35, Number(calibration.weightKg) || 75);
  const secPerRep = Math.max(1.5, Number(calibration.secPerRep) || 3.5);
  const restMin = Math.max(0, Number(calibration.restMinPerSet) || 1.15);
  const personalFactor = Math.max(0.5, Math.min(1.8, Number(calibration.personalFactor) || 1.0));
  const trainerMultiplier = isTrainer ? 1 + (Number(calibration.trainerBoostPct) || 0) / 100 : 1.0;
  const rpeMultiplier = 0.86 + (Math.max(1, Math.min(10, Number(rpe) || 7)) / 10) * 0.24; // RPE 7 ≈ 1.028
  const bmrScale = getBmrScaleFactor(calibration);

  const isBodyweight = Boolean(exerciseMeta?.bodyweight);
  const addedWeightKg = Math.max(0, Number(set.weightKg) || 0);
  const effectiveLoadKg = isBodyweight
    ? bodyWeightKg * (exerciseMeta?.bwFactor || 0.65) + addedWeightKg
    : addedWeightKg;

  const baseMet = exerciseMeta?.met || 4.8;
  const romMeters = exerciseMeta?.rom || 0.55;

  // Load intensity factor scales MET based on weight moved relative to body weight
  const loadRatio = Math.min(effectiveLoadKg / bodyWeightKg, 1.8);
  const effectiveMet = baseMet * (1 + 0.32 * loadRatio);

  // Step A: Active Time-Under-Tension MET burn
  // Standard ACSM formula: kcal/min = MET * 3.5 * bodyWeight(kg) / 200
  const activeSeconds = reps * secPerRep;
  const activeMinutes = activeSeconds / 60;
  const rawActiveKcal = (effectiveMet * 3.5 * bodyWeightKg) / 200 * activeMinutes;

  // Step B: Direct Mechanical Work Energy (Joules -> kcal at 22% human muscular efficiency)
  // Work = Force (m * g) * distance (ROM * 1.35 concentric+eccentric factor) * reps
  const mechanicalJoules = effectiveLoadKg * 9.81 * (romMeters * 1.35) * reps;
  const rawMechanicalKcal = mechanicalJoules / (4184 * 0.22);

  // Step C: Inter-set Elevated Heart Rate Recovery burn (MET ~ 2.15 during rest between sets)
  const recoveryMet = exerciseMeta?.compound ? 2.35 : 1.9;
  const rawRecoveryKcal = (recoveryMet * 3.5 * bodyWeightKg) / 200 * restMin;

  const combinedScale = personalFactor * trainerMultiplier * rpeMultiplier * bmrScale;

  const activeKcal = rawActiveKcal * combinedScale;
  const mechanicalKcal = rawMechanicalKcal * combinedScale;
  const recoveryKcal = rawRecoveryKcal * combinedScale;
  const totalKcal = activeKcal + mechanicalKcal + recoveryKcal;

  return {
    reps,
    weightKg: addedWeightKg,
    effectiveLoadKg: Number(effectiveLoadKg.toFixed(1)),
    activeSeconds: Math.round(activeSeconds),
    activeMinutes: Number(activeMinutes.toFixed(2)),
    effectiveMet: Number(effectiveMet.toFixed(2)),
    activeKcal: Number(activeKcal.toFixed(2)),
    mechanicalKcal: Number(mechanicalKcal.toFixed(2)),
    recoveryKcal: Number(recoveryKcal.toFixed(2)),
    totalKcal: Number(totalKcal.toFixed(2)),
    volumeKg: Math.round(reps * (isBodyweight ? effectiveLoadKg : addedWeightKg)),
  };
}

/**
 * Calculate stepwise breakdown for an entire Gym Strength Exercise (all sets + EPOC)
 */
export function calculateGymExerciseCalories(item, calibration, isTrainer = false, rpe = 7, customExercises = []) {
  const meta = findGymExercise(item.exerciseId, customExercises) || {
    id: item.exerciseId,
    name: item.name || 'Custom Strength Exercise',
    category: item.category || 'fullbody',
    muscles: [item.category || 'fullbody'],
    met: 5.0,
    rom: 0.55,
    compound: true,
    bodyweight: false,
  };

  const sets = (item.sets || []).map((s, idx) => ({
    setNumber: idx + 1,
    ...calculateSetCalories(s, meta, calibration, isTrainer, rpe),
  }));

  const activeKcal = sets.reduce((sum, s) => sum + s.activeKcal, 0);
  const mechanicalKcal = sets.reduce((sum, s) => sum + s.mechanicalKcal, 0);
  const recoveryKcal = sets.reduce((sum, s) => sum + s.recoveryKcal, 0);
  const setsSubtotal = activeKcal + mechanicalKcal + recoveryKcal;

  // Step D: EPOC (Post-exercise afterburn) — higher for heavy compound movements
  const epocRate = calibration.includeEpoc ? (meta.compound ? 0.085 : 0.045) : 0;
  const epocKcal = setsSubtotal * epocRate;

  const totalKcal = setsSubtotal + epocKcal;
  const totalReps = sets.reduce((sum, s) => sum + s.reps, 0);
  const totalVolumeKg = sets.reduce((sum, s) => sum + s.volumeKg, 0);
  const maxWeightKg = sets.reduce((max, s) => Math.max(max, s.weightKg), 0);

  return {
    type: 'gym',
    exerciseId: meta.id,
    name: item.name || meta.name,
    category: meta.category,
    muscles: meta.muscles || [meta.category],
    compound: Boolean(meta.compound),
    bodyweight: Boolean(meta.bodyweight),
    setsCount: sets.length,
    totalReps,
    totalVolumeKg,
    maxWeightKg,
    sets,
    activeKcal: Number(activeKcal.toFixed(1)),
    mechanicalKcal: Number(mechanicalKcal.toFixed(1)),
    recoveryKcal: Number(recoveryKcal.toFixed(1)),
    epocKcal: Number(epocKcal.toFixed(1)),
    totalKcal: Number(totalKcal.toFixed(1)),
  };
}

/**
 * Calculate stepwise breakdown for a Cardio Entry
 */
export function calculateCardioCalories(item, calibration, isTrainer = false, customExercises = []) {
  const meta = findCardioType(item.cardioId, customExercises) || {
    id: item.cardioId,
    name: item.name || 'Cardio Session',
    baseMet: 8.0,
    unit: 'km',
  };

  const durationMin = Math.max(0, Number(item.durationMin) || 0);
  const intensity = getIntensityMeta(item.intensity || 'moderate');
  const bodyWeightKg = Math.max(35, Number(calibration.weightKg) || 75);
  const personalFactor = Math.max(0.5, Math.min(1.8, Number(calibration.personalFactor) || 1.0));
  const trainerMultiplier = isTrainer ? 1 + (Number(calibration.trainerBoostPct) || 0) / 100 : 1.0;
  const bmrScale = getBmrScaleFactor(calibration);

  const effectiveMet = meta.baseMet * intensity.multiplier;
  const rawCardioKcal = (effectiveMet * 3.5 * bodyWeightKg) / 200 * durationMin;
  const baseKcal = rawCardioKcal * personalFactor * trainerMultiplier * bmrScale;

  // Cardio EPOC scales with intensity zone
  const epocRate = !calibration.includeEpoc
    ? 0
    : item.intensity === 'max'
      ? 0.11
      : item.intensity === 'vigorous'
        ? 0.075
        : item.intensity === 'moderate'
          ? 0.035
          : 0.015;
  const epocKcal = baseKcal * epocRate;
  const totalKcal = baseKcal + epocKcal;

  return {
    type: 'cardio',
    cardioId: meta.id,
    name: item.name || meta.name,
    durationMin,
    intensity: intensity.id,
    intensityLabel: intensity.label,
    distance: Number(item.distance) || 0,
    unit: meta.unit || 'km',
    effectiveMet: Number(effectiveMet.toFixed(2)),
    baseKcal: Number(baseKcal.toFixed(1)),
    epocKcal: Number(epocKcal.toFixed(1)),
    totalKcal: Number(totalKcal.toFixed(1)),
  };
}

/**
 * Calculate complete stepwise calorie ledger for an entire Workout Session
 */
export function calculateWorkoutCalories(workout, calibration, customExercises = []) {
  const isTrainer = workout.mode === 'trainer';
  const rpe = Number(workout.rpe) || 7;

  const gymBreakdowns = (workout.gymExercises || []).map(item =>
    calculateGymExerciseCalories(item, calibration, isTrainer, rpe, customExercises)
  );

  const cardioBreakdowns = (workout.cardioExercises || []).map(item =>
    calculateCardioCalories(item, calibration, isTrainer, customExercises)
  );

  const strengthActiveKcal = gymBreakdowns.reduce((s, e) => s + e.activeKcal + e.recoveryKcal, 0);
  const strengthMechanicalKcal = gymBreakdowns.reduce((s, e) => s + e.mechanicalKcal, 0);
  const strengthEpocKcal = gymBreakdowns.reduce((s, e) => s + e.epocKcal, 0);
  const totalStrengthKcal = gymBreakdowns.reduce((s, e) => s + e.totalKcal, 0);

  const cardioBaseKcal = cardioBreakdowns.reduce((s, c) => s + c.baseKcal, 0);
  const cardioEpocKcal = cardioBreakdowns.reduce((s, c) => s + c.epocKcal, 0);
  const totalCardioKcal = cardioBreakdowns.reduce((s, c) => s + c.totalKcal, 0);

  const totalEpocKcal = strengthEpocKcal + cardioEpocKcal;
  const grandTotalKcal = totalStrengthKcal + totalCardioKcal;

  const totalSets = gymBreakdowns.reduce((s, e) => s + e.setsCount, 0);
  const totalReps = gymBreakdowns.reduce((s, e) => s + e.totalReps, 0);
  const totalVolumeKg = gymBreakdowns.reduce((s, e) => s + e.totalVolumeKg, 0);
  const totalCardioMin = cardioBreakdowns.reduce((s, c) => s + c.durationMin, 0);

  return {
    bmr: calculateBMR(calibration),
    calibrationSnapshot: {
      weightKg: calibration.weightKg,
      personalFactor: calibration.personalFactor,
      trainerBoostApplied: isTrainer ? calibration.trainerBoostPct : 0,
      secPerRep: calibration.secPerRep,
      rpe,
    },
    gymBreakdowns,
    cardioBreakdowns,
    strengthActiveKcal: Number(strengthActiveKcal.toFixed(1)),
    strengthMechanicalKcal: Number(strengthMechanicalKcal.toFixed(1)),
    totalStrengthKcal: Number(totalStrengthKcal.toFixed(1)),
    cardioBaseKcal: Number(cardioBaseKcal.toFixed(1)),
    totalCardioKcal: Number(totalCardioKcal.toFixed(1)),
    totalEpocKcal: Number(totalEpocKcal.toFixed(1)),
    grandTotalKcal: Math.round(grandTotalKcal),
    grandTotalExact: Number(grandTotalKcal.toFixed(1)),
    totalSets,
    totalReps,
    totalVolumeKg,
    totalCardioMin,
  };
}
