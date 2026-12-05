/**
 * Stepwise Calorie Calibration Engine (Practical & Wearable-Calibrated)
 *
 * Uses only metrics a normal person knows or gets from Apple Watch / Pebble:
 * - Body Weight (auto-synced from Weight Tracker), Height, Age, Sex
 * - Personal Calibration Multiplier (auto-tuned from Apple Watch / Pebble active kcal)
 * - Optional Trainer Session Intensity Boost
 * - Stepwise per-exercise -> per-set -> per-rep burn + Afterburn (EPOC) + Cardio + Daily Steps
 */

import { findGymExercise, findCardioType, getIntensityMeta, getEffortMeta } from './catalog.js';

// Physiological constants kept clean under the hood (no need for user to measure)
const AVG_SEC_PER_REP = 3.5;
const AVG_REST_MIN_PER_SET = 1.1;

const DETECTED_TZ =
  (typeof Intl !== 'undefined' && Intl.DateTimeFormat?.().resolvedOptions?.().timeZone) || 'Asia/Kolkata';

export const DEFAULT_CALIBRATION = {
  weightKg: 75,
  heightCm: 175,
  age: 28,
  sex: 'male',
  personalFactor: 1.0, // 0.70 to 1.40 — auto-tunable against Apple Watch / Pebble
  trainerBoostPct: 10, // +10% default for Trainer Enabled pacing
  includeEpoc: true,
  unit: 'kg',
  shortcutName: 'Sync IronPulse Steps',
  timezone: DETECTED_TZ,
};

export function calculateBMR(cal) {
  const w = Number(cal.weightKg) || 75;
  const h = Number(cal.heightCm) || 175;
  const a = Number(cal.age) || 28;
  const base = 10 * w + 6.25 * h - 5 * a;
  if (cal.sex === 'female') return Math.round(base - 161);
  if (cal.sex === 'other') return Math.round(base - 78);
  return Math.round(base + 5);
}

export function getBmrScaleFactor(cal) {
  const bmr = calculateBMR(cal);
  const ratio = bmr / 1720;
  return Math.max(0.85, Math.min(1.22, 0.75 + 0.25 * ratio));
}

export function toKg(val, unit = 'kg') {
  const n = Number(val) || 0;
  return unit === 'lbs' ? n * 0.45359237 : n;
}

export function fromKg(kg, unit = 'kg') {
  const n = Number(kg) || 0;
  return unit === 'lbs' ? n * 2.20462262 : n;
}

/**
 * Daily Steps Calorie Estimate (~0.04 kcal/step at 70kg, scaled by user body weight)
 */
export function calculateStepsCalories(stepsCount, calibration) {
  const steps = Math.max(0, Number(stepsCount) || 0);
  if (!steps) return 0;
  const weightRatio = (Number(calibration.weightKg) || 75) / 70;
  const factor = Number(calibration.personalFactor) || 1.0;
  return Math.round(steps * 0.04 * weightRatio * factor);
}

/**
 * Stepwise calorie calculation for a single Strength Set
 */
export function calculateSetCalories(set, exerciseMeta, calibration, isTrainer = false, effort = 'normal') {
  const reps = Math.max(0, Number(set.reps) || 0);
  if (reps === 0) {
    return {
      reps: 0,
      weightKg: Number(set.weightKg) || 0,
      totalKcal: 0,
      volumeKg: 0,
    };
  }

  const bodyWeightKg = Math.max(35, Number(calibration.weightKg) || 75);
  const personalFactor = Math.max(0.5, Math.min(1.8, Number(calibration.personalFactor) || 1.0));
  const trainerMultiplier = isTrainer ? 1 + (Number(calibration.trainerBoostPct) || 0) / 100 : 1.0;
  const effortMultiplier = getEffortMeta(effort).multiplier;
  const bmrScale = getBmrScaleFactor(calibration);

  const isBodyweight = Boolean(exerciseMeta?.bodyweight);
  const addedWeightKg = Math.max(0, Number(set.weightKg) || 0);
  const effectiveLoadKg = isBodyweight
    ? bodyWeightKg * (exerciseMeta?.bwFactor || 0.65) + addedWeightKg
    : addedWeightKg;

  const baseMet = exerciseMeta?.met || 4.8;
  const romMeters = exerciseMeta?.rom || 0.55;

  const loadRatio = Math.min(effectiveLoadKg / bodyWeightKg, 1.8);
  const effectiveMet = baseMet * (1 + 0.32 * loadRatio);

  // Active Time Under Tension + Mechanical Work + Inter-Set Recovery
  const activeMinutes = (reps * AVG_SEC_PER_REP) / 60;
  const rawActiveKcal = ((effectiveMet * 3.5 * bodyWeightKg) / 200) * activeMinutes;
  const rawMechanicalKcal = (effectiveLoadKg * 9.81 * (romMeters * 1.35) * reps) / (4184 * 0.22);
  const recoveryMet = exerciseMeta?.compound ? 2.3 : 1.85;
  const rawRecoveryKcal = ((recoveryMet * 3.5 * bodyWeightKg) / 200) * AVG_REST_MIN_PER_SET;

  const scale = personalFactor * trainerMultiplier * effortMultiplier * bmrScale;
  const totalKcal = (rawActiveKcal + rawMechanicalKcal + rawRecoveryKcal) * scale;

  return {
    reps,
    weightKg: addedWeightKg,
    totalKcal: Number(totalKcal.toFixed(1)),
    volumeKg: Math.round(reps * (isBodyweight ? effectiveLoadKg : addedWeightKg)),
  };
}

/**
 * Stepwise breakdown for one Gym Strength Exercise (all sets + Afterburn)
 */
export function calculateGymExerciseCalories(item, calibration, isTrainer = false, effort = 'normal', customExercises = []) {
  const meta = findGymExercise(item.exerciseId, customExercises) || {
    id: item.exerciseId,
    name: item.name || 'Strength Exercise',
    category: item.category || 'fullbody',
    muscles: [item.category || 'fullbody'],
    met: 5.0,
    rom: 0.55,
    compound: true,
    bodyweight: false,
  };

  const sets = (item.sets || []).map((s, idx) => ({
    setNumber: idx + 1,
    ...calculateSetCalories(s, meta, calibration, isTrainer, effort),
  }));

  const setsSubtotal = sets.reduce((sum, s) => sum + s.totalKcal, 0);
  const epocRate = calibration.includeEpoc ? (meta.compound ? 0.08 : 0.04) : 0;
  const epocKcal = setsSubtotal * epocRate;
  const totalKcal = setsSubtotal + epocKcal;

  return {
    type: 'gym',
    exerciseId: meta.id,
    name: item.name || meta.name,
    category: meta.category,
    muscles: meta.muscles || [meta.category],
    compound: Boolean(meta.compound),
    bodyweight: Boolean(meta.bodyweight),
    setsCount: sets.length,
    totalReps: sets.reduce((sum, s) => sum + s.reps, 0),
    totalVolumeKg: sets.reduce((sum, s) => sum + s.volumeKg, 0),
    maxWeightKg: sets.reduce((max, s) => Math.max(max, s.weightKg), 0),
    sets,
    setsSubtotal: Number(setsSubtotal.toFixed(1)),
    epocKcal: Number(epocKcal.toFixed(1)),
    totalKcal: Number(totalKcal.toFixed(1)),
  };
}

/**
 * Stepwise breakdown for a Cardio Entry
 */
export function calculateCardioCalories(item, calibration, isTrainer = false, customExercises = []) {
  const meta = findCardioType(item.cardioId, customExercises) || {
    id: item.cardioId,
    name: item.name || 'Cardio',
    baseMet: 8.0,
  };

  const durationMin = Math.max(0, Number(item.durationMin) || 0);
  const intensity = getIntensityMeta(item.intensity || 'moderate');
  const bodyWeightKg = Math.max(35, Number(calibration.weightKg) || 75);
  const personalFactor = Math.max(0.5, Math.min(1.8, Number(calibration.personalFactor) || 1.0));
  const trainerMultiplier = isTrainer ? 1 + (Number(calibration.trainerBoostPct) || 0) / 100 : 1.0;
  const bmrScale = getBmrScaleFactor(calibration);

  const effectiveMet = meta.baseMet * intensity.multiplier;
  const baseKcal = ((effectiveMet * 3.5 * bodyWeightKg) / 200) * durationMin * personalFactor * trainerMultiplier * bmrScale;
  const epocRate = !calibration.includeEpoc ? 0 : intensity.id === 'vigorous' ? 0.07 : intensity.id === 'moderate' ? 0.035 : 0.015;
  const epocKcal = baseKcal * epocRate;

  return {
    type: 'cardio',
    cardioId: meta.id,
    name: item.name || meta.name,
    durationMin,
    intensity: intensity.id,
    intensityLabel: intensity.label,
    baseKcal: Number(baseKcal.toFixed(1)),
    epocKcal: Number(epocKcal.toFixed(1)),
    totalKcal: Number((baseKcal + epocKcal).toFixed(1)),
  };
}

/**
 * Complete stepwise calorie breakdown for a Workout Session
 */
export function calculateWorkoutCalories(workout, calibration, customExercises = []) {
  const isTrainer = workout.mode === 'trainer';
  const effort = workout.effort || 'normal';

  const gymBreakdowns = (workout.gymExercises || []).map(item =>
    calculateGymExerciseCalories(item, calibration, isTrainer, effort, customExercises)
  );

  const cardioBreakdowns = (workout.cardioExercises || []).map(item =>
    calculateCardioCalories(item, calibration, isTrainer, customExercises)
  );

  const strengthBaseKcal = gymBreakdowns.reduce((s, e) => s + e.setsSubtotal, 0);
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
  const estDurationMin = Math.round(totalSets * 2.1 + totalCardioMin);

  return {
    bmr: calculateBMR(calibration),
    calibrationSnapshot: {
      weightKg: calibration.weightKg,
      personalFactor: calibration.personalFactor,
      trainerBoostApplied: isTrainer ? calibration.trainerBoostPct : 0,
      effortLabel: getEffortMeta(effort).label,
    },
    gymBreakdowns,
    cardioBreakdowns,
    strengthBaseKcal: Number(strengthBaseKcal.toFixed(1)),
    totalStrengthKcal: Number(totalStrengthKcal.toFixed(1)),
    cardioBaseKcal: Number(cardioBaseKcal.toFixed(1)),
    totalCardioKcal: Number(totalCardioKcal.toFixed(1)),
    totalEpocKcal: Number(totalEpocKcal.toFixed(1)),
    grandTotalKcal: Math.round(grandTotalKcal),
    grandTotalExact: Number(grandTotalKcal.toFixed(1)),
    watchKcal: Number(workout.watchKcal) || 0,
    totalSets,
    totalReps,
    totalVolumeKg,
    totalCardioMin,
    estDurationMin,
  };
}
