/**
 * Application State Store, LocalStorage Persistence, Period Aggregators (Weekly / Monthly),
 * Personal Records Engine, Streak Calculator, and JSON Import/Export.
 */

import { DEFAULT_CALIBRATION, calculateWorkoutCalories } from './calorieEngine.js';
import { generateDemoData } from './demoData.js';

const STORAGE_KEY = 'ironpulse_tracker_v1';

export const DEFAULT_GOALS = {
  weeklyDays: 4,
  weeklyKcal: 2200,
  weeklySets: 55,
  monthlyDays: 16,
  monthlyKcal: 9000,
  monthlySets: 220,
  targetWeightKg: 73.0,
  startWeightKg: 79.4,
};

function createDefaultState() {
  const demo = generateDemoData();
  const latestWeight = demo.weights[demo.weights.length - 1]?.weightKg || DEFAULT_CALIBRATION.weightKg;
  return {
    version: 1,
    isDemo: true,
    calibration: { ...DEFAULT_CALIBRATION, weightKg: latestWeight },
    goals: { ...DEFAULT_GOALS },
    workouts: demo.workouts,
    weights: demo.weights,
    customExercises: [],
  };
}

class Store {
  constructor() {
    this.state = this.load();
    this.listeners = new Set();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = createDefaultState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
      const parsed = JSON.parse(raw);
      return {
        version: 1,
        isDemo: Boolean(parsed.isDemo),
        calibration: { ...DEFAULT_CALIBRATION, ...(parsed.calibration || {}) },
        goals: { ...DEFAULT_GOALS, ...(parsed.goals || {}) },
        workouts: Array.isArray(parsed.workouts) ? parsed.workouts : [],
        weights: Array.isArray(parsed.weights) ? parsed.weights : [],
        customExercises: Array.isArray(parsed.customExercises) ? parsed.customExercises : [],
      };
    } catch {
      return createDefaultState();
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (err) {
      console.error('Failed to persist state:', err);
    }
    this.listeners.forEach(fn => fn(this.state));
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getState() {
    return this.state;
  }

  // --- WORKOUT CRUD ---
  saveWorkout(workout) {
    const id = workout.id || `w_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const record = { ...workout, id };
    const idx = this.state.workouts.findIndex(w => w.id === id);
    if (idx >= 0) {
      this.state.workouts[idx] = record;
    } else {
      this.state.workouts.push(record);
    }
    this.state.workouts.sort((a, b) => b.date.localeCompare(a.date));
    this.state.isDemo = false;
    this.save();
    return record;
  }

  deleteWorkout(id) {
    this.state.workouts = this.state.workouts.filter(w => w.id !== id);
    this.save();
  }

  getWorkoutById(id) {
    return this.state.workouts.find(w => w.id === id) || null;
  }

  // --- WEIGHT CRUD ---
  saveWeight(entry) {
    const id = entry.id || `wt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const record = {
      id,
      date: entry.date,
      weightKg: Number(entry.weightKg),
      bodyFatPct: entry.bodyFatPct ? Number(entry.bodyFatPct) : null,
      note: entry.note || '',
    };
    const existingIdx = this.state.weights.findIndex(w => w.id === id || w.date === record.date);
    if (existingIdx >= 0) {
      this.state.weights[existingIdx] = { ...this.state.weights[existingIdx], ...record, id: this.state.weights[existingIdx].id };
    } else {
      this.state.weights.push(record);
    }
    this.state.weights.sort((a, b) => a.date.localeCompare(b.date));
    // Auto-sync latest weight to calorie calibration engine!
    const latest = this.state.weights[this.state.weights.length - 1];
    if (latest) {
      this.state.calibration.weightKg = latest.weightKg;
    }
    this.state.isDemo = false;
    this.save();
    return record;
  }

  deleteWeight(id) {
    this.state.weights = this.state.weights.filter(w => w.id !== id);
    const latest = this.state.weights[this.state.weights.length - 1];
    if (latest) {
      this.state.calibration.weightKg = latest.weightKg;
    }
    this.save();
  }

  // --- CALIBRATION & GOALS ---
  updateCalibration(partial) {
    this.state.calibration = { ...this.state.calibration, ...partial };
    this.save();
  }

  updateGoals(partial) {
    this.state.goals = { ...this.state.goals, ...partial };
    this.save();
  }

  addCustomExercise(ex) {
    const id = `custom_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    const record = { ...ex, id, custom: true };
    this.state.customExercises.push(record);
    this.save();
    return record;
  }

  // --- DATA MANAGEMENT ---
  loadDemo() {
    this.state = createDefaultState();
    this.save();
  }

  clearAll() {
    this.state = {
      version: 1,
      isDemo: false,
      calibration: { ...this.state.calibration },
      goals: { ...this.state.goals },
      workouts: [],
      weights: [],
      customExercises: [],
    };
    this.save();
  }

  exportJSON() {
    return JSON.stringify(this.state, null, 2);
  }

  importJSON(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== 'object') throw new Error('Invalid JSON backup');
    this.state = {
      version: 1,
      isDemo: false,
      calibration: { ...DEFAULT_CALIBRATION, ...(parsed.calibration || {}) },
      goals: { ...DEFAULT_GOALS, ...(parsed.goals || {}) },
      workouts: Array.isArray(parsed.workouts) ? parsed.workouts : [],
      weights: Array.isArray(parsed.weights) ? parsed.weights : [],
      customExercises: Array.isArray(parsed.customExercises) ? parsed.customExercises : [],
    };
    this.save();
  }
}

export const store = new Store();

// =========================================================================
// DATE & ANALYTICS HELPERS
// =========================================================================

export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function parseISO(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

export function formatISO(dateObj) {
  return `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;
}

export function formatNiceDate(iso) {
  if (!iso) return '';
  const d = parseISO(iso);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

/**
 * Get date range for Weekly (Mon-Sun) or Monthly view with offset (0 = current, -1 = previous, etc.)
 */
export function getPeriodRange(period = 'weekly', offset = 0) {
  const now = new Date();
  now.setHours(12, 0, 0, 0);

  if (period === 'weekly') {
    const dayOfWeek = (now.getDay() + 6) % 7; // Mon=0 ... Sun=6
    const start = new Date(now);
    start.setDate(now.getDate() - dayOfWeek + offset * 7);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);

    const days = [];
    for (let i = 0; i < 7; i++) {
      const cur = new Date(start);
      cur.setDate(start.getDate() + i);
      days.push({
        iso: formatISO(cur),
        label: cur.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNum: cur.getDate(),
        isToday: formatISO(cur) === todayISO(),
      });
    }

    const label =
      offset === 0
        ? `This Week (${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})`
        : `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;

    return { startISO: formatISO(start), endISO: formatISO(end), days, label };
  }

  // Monthly
  const start = new Date(now.getFullYear(), now.getMonth() + offset, 1, 12, 0, 0);
  const end = new Date(now.getFullYear(), now.getMonth() + offset + 1, 0, 12, 0, 0);
  const totalDays = end.getDate();
  const days = [];
  for (let i = 1; i <= totalDays; i++) {
    const cur = new Date(start.getFullYear(), start.getMonth(), i, 12, 0, 0);
    days.push({
      iso: formatISO(cur),
      label: String(i),
      dayNum: i,
      isToday: formatISO(cur) === todayISO(),
    });
  }
  const label = start.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  return { startISO: formatISO(start), endISO: formatISO(end), days, label };
}

/**
 * Compute comprehensive metrics for a period (Weekly or Monthly)
 */
export function computePeriodMetrics(state, period = 'weekly', offset = 0) {
  const range = getPeriodRange(period, offset);
  const enrichedWorkouts = state.workouts
    .filter(w => w.date >= range.startISO && w.date <= range.endISO)
    .map(w => ({
      ...w,
      calc: calculateWorkoutCalories(w, state.calibration, state.customExercises),
    }));

  const uniqueActiveDays = new Set(enrichedWorkouts.map(w => w.date));
  const trainerWorkouts = enrichedWorkouts.filter(w => w.mode === 'trainer');
  const selfWorkouts = enrichedWorkouts.filter(w => w.mode !== 'trainer');

  const totalKcal = enrichedWorkouts.reduce((s, w) => s + w.calc.grandTotalKcal, 0);
  const strengthKcal = Math.round(enrichedWorkouts.reduce((s, w) => s + w.calc.strengthActiveKcal + w.calc.strengthMechanicalKcal, 0));
  const cardioKcal = Math.round(enrichedWorkouts.reduce((s, w) => s + w.calc.cardioBaseKcal, 0));
  const epocKcal = Math.round(enrichedWorkouts.reduce((s, w) => s + w.calc.totalEpocKcal, 0));

  const totalSets = enrichedWorkouts.reduce((s, w) => s + w.calc.totalSets, 0);
  const totalReps = enrichedWorkouts.reduce((s, w) => s + w.calc.totalReps, 0);
  const totalVolumeKg = enrichedWorkouts.reduce((s, w) => s + w.calc.totalVolumeKg, 0);
  const totalCardioMin = enrichedWorkouts.reduce((s, w) => s + w.calc.totalCardioMin, 0);
  const totalDurationMin = enrichedWorkouts.reduce((s, w) => s + (Number(w.durationMin) || 45), 0);

  // Muscle set counts (for Heatmap + Radar)
  const muscleSets = {
    chest: 0,
    back: 0,
    legs: 0,
    shoulders: 0,
    arms: 0,
    core: 0,
    cardio: 0,
  };

  enrichedWorkouts.forEach(w => {
    w.calc.gymBreakdowns.forEach(ex => {
      const cat = ex.category === 'fullbody' ? null : ex.category;
      if (cat && muscleSets[cat] !== undefined) {
        muscleSets[cat] += ex.setsCount;
      }
      (ex.muscles || []).forEach(m => {
        if (m !== cat && muscleSets[m] !== undefined) {
          muscleSets[m] += ex.setsCount * (ex.category === 'fullbody' ? 0.65 : 0.35);
        }
      });
    });
    w.calc.cardioBreakdowns.forEach(c => {
      muscleSets.cardio += Math.max(1, Math.round(c.durationMin / 8));
    });
  });

  Object.keys(muscleSets).forEach(k => {
    muscleSets[k] = Number(muscleSets[k].toFixed(1));
  });

  // Daily series for charts
  const dailySeries = range.days.map(d => {
    const dayWorkouts = enrichedWorkouts.filter(w => w.date === d.iso);
    const sKcal = Math.round(dayWorkouts.reduce((s, w) => s + w.calc.strengthActiveKcal + w.calc.strengthMechanicalKcal, 0));
    const cKcal = Math.round(dayWorkouts.reduce((s, w) => s + w.calc.cardioBaseKcal, 0));
    const eKcal = Math.round(dayWorkouts.reduce((s, w) => s + w.calc.totalEpocKcal, 0));
    const total = dayWorkouts.reduce((s, w) => s + w.calc.grandTotalKcal, 0);
    const hasTrainer = dayWorkouts.some(w => w.mode === 'trainer');
    const hasSelf = dayWorkouts.some(w => w.mode !== 'trainer');
    return {
      ...d,
      workouts: dayWorkouts,
      count: dayWorkouts.length,
      strengthKcal: sKcal,
      cardioKcal: cKcal,
      epocKcal: eKcal,
      totalKcal: total,
      hasTrainer,
      hasSelf,
    };
  });

  // Trainer vs Self comparison
  const trainerStats = {
    count: trainerWorkouts.length,
    totalKcal: trainerWorkouts.reduce((s, w) => s + w.calc.grandTotalKcal, 0),
    avgKcal: trainerWorkouts.length ? Math.round(trainerWorkouts.reduce((s, w) => s + w.calc.grandTotalKcal, 0) / trainerWorkouts.length) : 0,
    avgVolumeKg: trainerWorkouts.length ? Math.round(trainerWorkouts.reduce((s, w) => s + w.calc.totalVolumeKg, 0) / trainerWorkouts.length) : 0,
    avgRpe: trainerWorkouts.length ? Number((trainerWorkouts.reduce((s, w) => s + (Number(w.rpe) || 7), 0) / trainerWorkouts.length).toFixed(1)) : 0,
  };

  const selfStats = {
    count: selfWorkouts.length,
    totalKcal: selfWorkouts.reduce((s, w) => s + w.calc.grandTotalKcal, 0),
    avgKcal: selfWorkouts.length ? Math.round(selfWorkouts.reduce((s, w) => s + w.calc.grandTotalKcal, 0) / selfWorkouts.length) : 0,
    avgVolumeKg: selfWorkouts.length ? Math.round(selfWorkouts.reduce((s, w) => s + w.calc.totalVolumeKg, 0) / selfWorkouts.length) : 0,
    avgRpe: selfWorkouts.length ? Number((selfWorkouts.reduce((s, w) => s + (Number(w.rpe) || 7), 0) / selfWorkouts.length).toFixed(1)) : 0,
  };

  // Goal targets & Athlete Status Tier
  const targetDays = period === 'weekly' ? state.goals.weeklyDays : state.goals.monthlyDays;
  const targetKcal = period === 'weekly' ? state.goals.weeklyKcal : state.goals.monthlyKcal;
  const targetSets = period === 'weekly' ? state.goals.weeklySets : state.goals.monthlySets;

  const daysPct = Math.min(100, Math.round((uniqueActiveDays.size / Math.max(1, targetDays)) * 100));
  const kcalPct = Math.min(100, Math.round((totalKcal / Math.max(1, targetKcal)) * 100));
  const setsPct = Math.min(100, Math.round((totalSets / Math.max(1, targetSets)) * 100));
  const readinessScore = Math.round(daysPct * 0.4 + kcalPct * 0.35 + setsPct * 0.25);

  let statusTier = { label: 'Recovery Mode', color: '#94A3B8', badge: 'RESTING' };
  if (readinessScore >= 90) statusTier = { label: 'Peak Velocity', color: '#C8FF2E', badge: 'ELITE' };
  else if (readinessScore >= 70) statusTier = { label: 'High Momentum', color: '#00E5FF', badge: 'LOCKED IN' };
  else if (readinessScore >= 45) statusTier = { label: 'Steady Build', color: '#8B5CF6', badge: 'BUILDING' };
  else if (readinessScore > 0) statusTier = { label: 'Warming Up', color: '#F59E0B', badge: 'IGNITING' };

  return {
    period,
    range,
    workouts: enrichedWorkouts,
    activeDays: uniqueActiveDays.size,
    totalDaysInPeriod: range.days.length,
    totalKcal,
    strengthKcal,
    cardioKcal,
    epocKcal,
    totalSets,
    totalReps,
    totalVolumeKg,
    totalCardioMin,
    totalDurationMin,
    muscleSets,
    dailySeries,
    trainerStats,
    selfStats,
    goals: { targetDays, targetKcal, targetSets, daysPct, kcalPct, setsPct },
    readinessScore,
    statusTier,
  };
}

/**
 * Compute Current & Longest Workout Streaks (consecutive weeks or active cadence + active day streak)
 */
export function computeStreaks(workouts) {
  const uniqueDates = [...new Set(workouts.map(w => w.date))].sort();
  if (uniqueDates.length === 0) return { currentDays: 0, longestDays: 0, activeWeeksStreak: 0, totalWorkouts: 0 };

  // Active day streak (allowing up to 1 rest day gap = athletic momentum streak, plus strict consecutive)
  let longestStrict = 1;
  let curStrict = 1;
  for (let i = 1; i < uniqueDates.length; i++) {
    const diff = Math.round((parseISO(uniqueDates[i]) - parseISO(uniqueDates[i - 1])) / 86400000);
    if (diff === 1) {
      curStrict++;
      longestStrict = Math.max(longestStrict, curStrict);
    } else {
      curStrict = 1;
    }
  }

  // Momentum streak (consecutive workouts with max 2 rest days between sessions)
  let momentumCount = 1;
  const today = parseISO(todayISO());
  const lastWorkoutDate = parseISO(uniqueDates[uniqueDates.length - 1]);
  const daysSinceLast = Math.round((today - lastWorkoutDate) / 86400000);

  if (daysSinceLast > 3) {
    momentumCount = 0;
  } else {
    for (let i = uniqueDates.length - 1; i > 0; i--) {
      const diff = Math.round((parseISO(uniqueDates[i]) - parseISO(uniqueDates[i - 1])) / 86400000);
      if (diff <= 3) momentumCount++;
      else break;
    }
  }

  // Consecutive active weeks
  const weekKey = iso => {
    const d = parseISO(iso);
    const day = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - day);
    return formatISO(d);
  };
  const uniqueWeeks = [...new Set(uniqueDates.map(weekKey))].sort();
  let activeWeeksStreak = 0;
  if (uniqueWeeks.length) {
    const thisWeek = weekKey(todayISO());
    const lastWeek = uniqueWeeks[uniqueWeeks.length - 1];
    const diffWeeks = Math.round((parseISO(thisWeek) - parseISO(lastWeek)) / (7 * 86400000));
    if (diffWeeks <= 1) {
      activeWeeksStreak = 1;
      for (let i = uniqueWeeks.length - 1; i > 0; i--) {
        const wDiff = Math.round((parseISO(uniqueWeeks[i]) - parseISO(uniqueWeeks[i - 1])) / (7 * 86400000));
        if (wDiff === 1) activeWeeksStreak++;
        else break;
      }
    }
  }

  return {
    momentumSessions: momentumCount,
    longestStrictDays: longestStrict,
    activeWeeksStreak,
    totalWorkouts: workouts.length,
    daysSinceLast: Math.max(0, daysSinceLast),
  };
}

/**
 * Extract Personal Records (top lifts by weight & estimated 1RM via Epley formula)
 */
export function computePersonalRecords(state) {
  const prs = new Map();
  state.workouts.forEach(w => {
    const calc = calculateWorkoutCalories(w, state.calibration, state.customExercises);
    calc.gymBreakdowns.forEach(ex => {
      ex.sets.forEach(s => {
        if (s.weightKg <= 0 && !ex.bodyweight) return;
        const scoreWeight = ex.bodyweight ? s.reps : s.weightKg;
        const est1RM = ex.bodyweight ? s.reps : Math.round(s.weightKg * (1 + s.reps / 30));
        const existing = prs.get(ex.exerciseId);
        if (!existing || est1RM > existing.est1RM || (est1RM === existing.est1RM && scoreWeight > existing.maxWeightKg)) {
          prs.set(ex.exerciseId, {
            exerciseId: ex.exerciseId,
            name: ex.name,
            category: ex.category,
            bodyweight: ex.bodyweight,
            maxWeightKg: s.weightKg,
            reps: s.reps,
            est1RM,
            date: w.date,
            mode: w.mode,
          });
        }
      });
    });
  });

  return [...prs.values()].sort((a, b) => b.est1RM - a.est1RM).slice(0, 8);
}

/**
 * Weight Tracker Stats & BMI
 */
export function computeWeightMetrics(state) {
  const sorted = [...state.weights].sort((a, b) => a.date.localeCompare(b.date));
  const current = sorted.length ? sorted[sorted.length - 1] : null;
  const first = sorted.length ? sorted[0] : null;
  const heightM = (Number(state.calibration.heightCm) || 175) / 100;
  const currentKg = current ? current.weightKg : state.calibration.weightKg;
  const bmi = Number((currentKg / (heightM * heightM)).toFixed(1));

  let bmiLabel = 'Healthy';
  let bmiColor = '#10B981';
  if (bmi < 18.5) { bmiLabel = 'Underweight'; bmiColor = '#00E5FF'; }
  else if (bmi >= 25 && bmi < 30) { bmiLabel = 'Overweight'; bmiColor = '#F59E0B'; }
  else if (bmi >= 30) { bmiLabel = 'Obese'; bmiColor = '#FF5A36'; }

  // 7-day & 30-day delta
  const findNearDaysAgo = days => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const iso = formatISO(cutoff);
    const past = sorted.filter(w => w.date <= iso);
    return past.length ? past[past.length - 1] : first;
  };

  const ref7 = findNearDaysAgo(7);
  const ref30 = findNearDaysAgo(30);
  const delta7 = current && ref7 ? Number((current.weightKg - ref7.weightKg).toFixed(1)) : 0;
  const delta30 = current && ref30 ? Number((current.weightKg - ref30.weightKg).toFixed(1)) : 0;
  const deltaAll = current && first ? Number((current.weightKg - first.weightKg).toFixed(1)) : 0;

  // Goal progress
  const startKg = Number(state.goals.startWeightKg) || (first ? first.weightKg : currentKg);
  const targetKg = Number(state.goals.targetWeightKg) || currentKg;
  const totalNeeded = Math.abs(targetKg - startKg);
  let goalPct = 100;
  if (totalNeeded > 0.05) {
    const movedToward = targetKg < startKg ? startKg - currentKg : currentKg - startKg;
    goalPct = Math.max(0, Math.min(100, Math.round((movedToward / totalNeeded) * 100)));
  }

  return {
    entries: sorted,
    current,
    currentKg,
    startKg,
    targetKg,
    remainingKg: Number((currentKg - targetKg).toFixed(1)),
    bmi,
    bmiLabel,
    bmiColor,
    delta7,
    delta30,
    deltaAll,
    goalPct,
  };
}
