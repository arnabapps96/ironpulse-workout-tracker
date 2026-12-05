/**
 * Clean Production Store (Zero Dummy Data!)
 * LocalStorage persistence for Workouts, Body Weight, Daily Steps (Apple Health / Pebble / Manual),
 * Custom Exercises, Calibration, Goals, Smart Previous-Exercise Memory & JSON Export/Import.
 */

import { DEFAULT_CALIBRATION, calculateWorkoutCalories, calculateStepsCalories } from './calorieEngine.js';
import { getCategoryMeta, findGymExercise } from './catalog.js';

const STORAGE_KEY = 'ironpulse_live_v2';
const SYNC_PIN_KEY = 'ironpulse_sync_pin_v1';

export const DEFAULT_GOALS = {
  weeklyDays: 4,
  weeklyKcal: 2000,
  weeklySets: 50,
  monthlyDays: 16,
  monthlyKcal: 8500,
  monthlySets: 200,
  dailySteps: 8000,
  targetWeightKg: 72.0,
  startWeightKg: 75.0,
};

function createCleanState() {
  return {
    version: 2,
    calibration: { ...DEFAULT_CALIBRATION },
    goals: { ...DEFAULT_GOALS },
    workouts: [],
    weights: [],
    steps: {}, // { 'YYYY-MM-DD': { count: 8420, source: 'apple_health' | 'pebble' | 'manual', updatedAt: ISO } }
    customExercises: [],
  };
}

class Store {
  constructor() {
    this.state = this.load();
    this.listeners = new Set();
    this.cloudStatus = { mode: 'local', lastSyncedAt: null, message: 'Local device storage' };
    this._pushTimer = null;
  }

  getSyncPin() {
    try {
      return localStorage.getItem(SYNC_PIN_KEY) || '';
    } catch {
      return '';
    }
  }

  setSyncPin(pin) {
    try {
      const clean = String(pin || '').trim();
      if (clean) localStorage.setItem(SYNC_PIN_KEY, clean);
      else localStorage.removeItem(SYNC_PIN_KEY);
    } catch {
      // ignore
    }
  }

  getCloudStatus() {
    return this.cloudStatus;
  }

  async pullFromCloud() {
    if (typeof fetch !== 'function' || typeof window === 'undefined') return this.cloudStatus;
    try {
      const pin = this.getSyncPin();
      const headers = pin ? { 'x-sync-key': pin } : {};
      const res = await fetch('/api/sync', { headers, cache: 'no-store' });
      if (!res.ok) {
        if (res.status === 401) {
          this.cloudStatus = { mode: 'auth_required', lastSyncedAt: null, message: 'Enter your Sync PIN in Sync & Calib' };
        } else {
          this.cloudStatus = { mode: 'local', lastSyncedAt: null, message: 'Local device storage' };
        }
        return this.cloudStatus;
      }
      const data = await res.json();
      if (!data || data.configured === false) {
        this.cloudStatus = { mode: 'local', lastSyncedAt: null, message: 'Local storage (add Upstash Redis in Vercel for cloud sync)' };
        return this.cloudStatus;
      }

      if (data.state && typeof data.state === 'object') {
        // Hydrate from cloud if cloud has data; if cloud is empty and local has data, push local up
        const cloudHasData =
          (data.state.workouts?.length || 0) > 0 ||
          (data.state.weights?.length || 0) > 0 ||
          Object.keys(data.state.steps || {}).length > 0;
        const localHasData =
          this.state.workouts.length > 0 ||
          this.state.weights.length > 0 ||
          Object.keys(this.state.steps || {}).length > 0;

        if (cloudHasData) {
          this.state = {
            version: 2,
            calibration: { ...DEFAULT_CALIBRATION, ...(data.state.calibration || {}) },
            goals: { ...DEFAULT_GOALS, ...(data.state.goals || {}) },
            workouts: Array.isArray(data.state.workouts) ? data.state.workouts : [],
            weights: Array.isArray(data.state.weights) ? data.state.weights : [],
            steps: data.state.steps && typeof data.state.steps === 'object' ? data.state.steps : {},
            customExercises: Array.isArray(data.state.customExercises) ? data.state.customExercises : [],
          };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
        } else if (localHasData) {
          await this.pushToCloud();
        }
      }

      this.cloudStatus = {
        mode: 'synced',
        lastSyncedAt: data.updatedAt || new Date().toISOString(),
        message: 'Cloud Synced (Vercel + Upstash)',
      };
      this.listeners.forEach(fn => fn(this.state));
      return this.cloudStatus;
    } catch {
      this.cloudStatus = { mode: 'local', lastSyncedAt: null, message: 'Local device storage' };
      return this.cloudStatus;
    }
  }

  async pushToCloud() {
    if (typeof fetch !== 'function' || typeof window === 'undefined') return false;
    try {
      const pin = this.getSyncPin();
      const headers = { 'Content-Type': 'application/json' };
      if (pin) headers['x-sync-key'] = pin;
      const res = await fetch('/api/sync', {
        method: 'PUT',
        headers,
        body: JSON.stringify({ state: this.state }),
      });
      if (!res.ok) {
        if (res.status === 401) {
          this.cloudStatus = { mode: 'auth_required', lastSyncedAt: null, message: 'Invalid Sync PIN' };
        }
        return false;
      }
      const data = await res.json();
      if (data?.configured === false) return false;
      this.cloudStatus = {
        mode: 'synced',
        lastSyncedAt: data.updatedAt || new Date().toISOString(),
        message: 'Cloud Synced (Vercel + Upstash)',
      };
      return true;
    } catch {
      return false;
    }
  }

  scheduleCloudPush() {
    if (this.cloudStatus.mode !== 'synced') return;
    clearTimeout(this._pushTimer);
    this._pushTimer = setTimeout(() => {
      this.pushToCloud();
    }, 350);
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = createCleanState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
      const parsed = JSON.parse(raw);
      return {
        version: 2,
        calibration: { ...DEFAULT_CALIBRATION, ...(parsed.calibration || {}) },
        goals: { ...DEFAULT_GOALS, ...(parsed.goals || {}) },
        workouts: Array.isArray(parsed.workouts) ? parsed.workouts : [],
        weights: Array.isArray(parsed.weights) ? parsed.weights : [],
        steps: parsed.steps && typeof parsed.steps === 'object' ? parsed.steps : {},
        customExercises: Array.isArray(parsed.customExercises) ? parsed.customExercises : [],
      };
    } catch {
      return createCleanState();
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (err) {
      console.error('Failed to persist state:', err);
    }
    this.scheduleCloudPush();
    this.listeners.forEach(fn => fn(this.state));
  }

  getState() {
    return this.state;
  }

  // --- WORKOUT CRUD ---
  saveWorkout(workout) {
    const id = workout.id || `w_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const autoTitle = autoNameWorkout(workout, this.state.customExercises);
    const record = {
      id,
      date: workout.date,
      title: autoTitle,
      mode: workout.mode === 'trainer' ? 'trainer' : 'self',
      effort: workout.effort || 'normal',
      watchKcal: Number(workout.watchKcal) || 0,
      gymExercises: workout.gymExercises || [],
      cardioExercises: workout.cardioExercises || [],
    };
    const idx = this.state.workouts.findIndex(w => w.id === id);
    if (idx >= 0) this.state.workouts[idx] = record;
    else this.state.workouts.push(record);
    this.state.workouts.sort((a, b) => b.date.localeCompare(a.date));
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

  /**
   * Smart memory: returns the user's most recent sets for an exercise so re-logging is instant!
   */
  getLastSetsForExercise(exerciseId) {
    for (const w of this.state.workouts) {
      const match = (w.gymExercises || []).find(e => e.exerciseId === exerciseId);
      if (match && Array.isArray(match.sets) && match.sets.length) {
        return match.sets.map(s => ({ reps: s.reps, weightKg: s.weightKg }));
      }
    }
    return null;
  }

  // --- WEIGHT CRUD ---
  saveWeight(entry) {
    const id = entry.id || `wt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const weightKg = Number(entry.weightKg);
    const record = {
      id,
      date: entry.date,
      weightKg,
    };
    const existingIdx = this.state.weights.findIndex(w => w.id === id || w.date === record.date);
    if (existingIdx >= 0) {
      this.state.weights[existingIdx] = { ...this.state.weights[existingIdx], ...record, id: this.state.weights[existingIdx].id };
    } else {
      this.state.weights.push(record);
    }
    this.state.weights.sort((a, b) => a.date.localeCompare(b.date));

    // Set startWeightKg cleanly on very first weigh-in
    if (this.state.weights.length === 1) {
      this.state.goals.startWeightKg = weightKg;
    }
    // Auto-sync latest weight into calorie calibration
    const latest = this.state.weights[this.state.weights.length - 1];
    if (latest) this.state.calibration.weightKg = latest.weightKg;
    this.save();
    return record;
  }

  deleteWeight(id) {
    this.state.weights = this.state.weights.filter(w => w.id !== id);
    const latest = this.state.weights[this.state.weights.length - 1];
    if (latest) this.state.calibration.weightKg = latest.weightKg;
    this.save();
  }

  // --- DAILY STEPS (Apple Health Shortcut / Pebble / Manual) ---
  saveSteps(date, count, source = 'manual') {
    const cleanCount = Math.max(0, Math.round(Number(count) || 0));
    this.state.steps[date] = {
      count: cleanCount,
      source,
      updatedAt: new Date().toISOString(),
    };
    this.save();
    return this.state.steps[date];
  }

  getSteps(date) {
    return this.state.steps[date] || null;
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
  clearAll() {
    this.state = {
      ...createCleanState(),
      calibration: { ...this.state.calibration },
      goals: { ...this.state.goals },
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
      version: 2,
      calibration: { ...DEFAULT_CALIBRATION, ...(parsed.calibration || {}) },
      goals: { ...DEFAULT_GOALS, ...(parsed.goals || {}) },
      workouts: Array.isArray(parsed.workouts) ? parsed.workouts : [],
      weights: Array.isArray(parsed.weights) ? parsed.weights : [],
      steps: parsed.steps && typeof parsed.steps === 'object' ? parsed.steps : {},
      customExercises: Array.isArray(parsed.customExercises) ? parsed.customExercises : [],
    };
    this.save();
  }
}

export const store = new Store();

// =========================================================================
// AUTO-NAME & DATE / ANALYTICS HELPERS
// =========================================================================

export function autoNameWorkout(workout, customExercises = []) {
  const gymCats = [];
  (workout.gymExercises || []).forEach(g => {
    const meta = findGymExercise(g.exerciseId, customExercises);
    const lbl = getCategoryMeta(meta?.category || g.category || 'fullbody').label;
    if (!gymCats.includes(lbl)) gymCats.push(lbl);
  });
  const hasCardio = (workout.cardioExercises || []).length > 0;
  if (gymCats.length === 0 && hasCardio) {
    const first = workout.cardioExercises[0]?.name;
    return workout.cardioExercises.length === 1 && first ? first : 'Cardio Session';
  }
  const base = gymCats.slice(0, 2).join(' & ') || 'Gym Workout';
  return hasCardio ? `${base} + Cardio` : `${base} Workout`;
}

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

export function getPeriodRange(period = 'weekly', offset = 0) {
  const now = new Date();
  now.setHours(12, 0, 0, 0);

  if (period === 'weekly') {
    const dayOfWeek = (now.getDay() + 6) % 7;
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

  const workoutKcal = enrichedWorkouts.reduce((s, w) => s + w.calc.grandTotalKcal, 0);
  const strengthKcal = Math.round(enrichedWorkouts.reduce((s, w) => s + w.calc.strengthBaseKcal, 0));
  const cardioKcal = Math.round(enrichedWorkouts.reduce((s, w) => s + w.calc.cardioBaseKcal, 0));
  const epocKcal = Math.round(enrichedWorkouts.reduce((s, w) => s + w.calc.totalEpocKcal, 0));

  const totalSets = enrichedWorkouts.reduce((s, w) => s + w.calc.totalSets, 0);
  const totalReps = enrichedWorkouts.reduce((s, w) => s + w.calc.totalReps, 0);
  const totalVolumeKg = enrichedWorkouts.reduce((s, w) => s + w.calc.totalVolumeKg, 0);
  const totalCardioMin = enrichedWorkouts.reduce((s, w) => s + w.calc.totalCardioMin, 0);
  const totalDurationMin = enrichedWorkouts.reduce((s, w) => s + w.calc.estDurationMin, 0);

  // Daily steps stats & calories burnt in period
  let totalSteps = 0;
  let stepDaysLogged = 0;
  let stepsKcal = 0;
  range.days.forEach(d => {
    const st = state.steps[d.iso];
    if (st && st.count > 0) {
      totalSteps += st.count;
      stepDaysLogged += 1;
      stepsKcal += calculateStepsCalories(st.count, state.calibration);
    }
  });
  const avgDailySteps = stepDaysLogged ? Math.round(totalSteps / stepDaysLogged) : 0;
  const totalKcal = workoutKcal + stepsKcal;

  const muscleSets = { chest: 0, back: 0, legs: 0, shoulders: 0, arms: 0, core: 0, cardio: 0 };
  enrichedWorkouts.forEach(w => {
    w.calc.gymBreakdowns.forEach(ex => {
      const cat = ex.category === 'fullbody' ? null : ex.category;
      if (cat && muscleSets[cat] !== undefined) muscleSets[cat] += ex.setsCount;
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

  const dailySeries = range.days.map(d => {
    const dayWorkouts = enrichedWorkouts.filter(w => w.date === d.iso);
    const sKcal = Math.round(dayWorkouts.reduce((s, w) => s + w.calc.strengthBaseKcal, 0));
    const cKcal = Math.round(dayWorkouts.reduce((s, w) => s + w.calc.cardioBaseKcal, 0));
    const eKcal = Math.round(dayWorkouts.reduce((s, w) => s + w.calc.totalEpocKcal, 0));
    const dayWorkoutKcal = dayWorkouts.reduce((s, w) => s + w.calc.grandTotalKcal, 0);
    const daySteps = state.steps[d.iso]?.count || 0;
    const dayStepsKcal = calculateStepsCalories(daySteps, state.calibration);
    const total = dayWorkoutKcal + dayStepsKcal;
    return {
      ...d,
      workouts: dayWorkouts,
      count: dayWorkouts.length,
      strengthKcal: sKcal,
      cardioKcal: cKcal,
      stepsKcal: dayStepsKcal,
      epocKcal: eKcal,
      totalKcal: total,
      steps: daySteps,
      hasTrainer: dayWorkouts.some(w => w.mode === 'trainer'),
      hasSelf: dayWorkouts.some(w => w.mode !== 'trainer'),
    };
  });

  const trainerStats = {
    count: trainerWorkouts.length,
    totalKcal: trainerWorkouts.reduce((s, w) => s + w.calc.grandTotalKcal, 0),
    avgKcal: trainerWorkouts.length ? Math.round(trainerWorkouts.reduce((s, w) => s + w.calc.grandTotalKcal, 0) / trainerWorkouts.length) : 0,
    avgVolumeKg: trainerWorkouts.length ? Math.round(trainerWorkouts.reduce((s, w) => s + w.calc.totalVolumeKg, 0) / trainerWorkouts.length) : 0,
    avgSets: trainerWorkouts.length ? Math.round(trainerWorkouts.reduce((s, w) => s + w.calc.totalSets, 0) / trainerWorkouts.length) : 0,
  };

  const selfStats = {
    count: selfWorkouts.length,
    totalKcal: selfWorkouts.reduce((s, w) => s + w.calc.grandTotalKcal, 0),
    avgKcal: selfWorkouts.length ? Math.round(selfWorkouts.reduce((s, w) => s + w.calc.grandTotalKcal, 0) / selfWorkouts.length) : 0,
    avgVolumeKg: selfWorkouts.length ? Math.round(selfWorkouts.reduce((s, w) => s + w.calc.totalVolumeKg, 0) / selfWorkouts.length) : 0,
    avgSets: selfWorkouts.length ? Math.round(selfWorkouts.reduce((s, w) => s + w.calc.totalSets, 0) / selfWorkouts.length) : 0,
  };

  const targetDays = period === 'weekly' ? state.goals.weeklyDays : state.goals.monthlyDays;
  const targetKcal = period === 'weekly' ? state.goals.weeklyKcal : state.goals.monthlyKcal;
  const targetSets = period === 'weekly' ? state.goals.weeklySets : state.goals.monthlySets;

  const daysPct = Math.min(100, Math.round((uniqueActiveDays.size / Math.max(1, targetDays)) * 100));
  const kcalPct = Math.min(100, Math.round((totalKcal / Math.max(1, targetKcal)) * 100));
  const setsPct = Math.min(100, Math.round((totalSets / Math.max(1, targetSets)) * 100));
  const readinessScore = Math.round(daysPct * 0.4 + kcalPct * 0.35 + setsPct * 0.25);

  let statusTier = { label: 'Ready to Start', color: '#94A3B8', badge: 'FRESH' };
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
    workoutKcal,
    totalKcal,
    strengthKcal,
    cardioKcal,
    epocKcal,
    totalSets,
    totalReps,
    totalVolumeKg,
    totalCardioMin,
    totalDurationMin,
    totalSteps,
    avgDailySteps,
    stepsKcal,
    muscleSets,
    dailySeries,
    trainerStats,
    selfStats,
    goals: { targetDays, targetKcal, targetSets, daysPct, kcalPct, setsPct },
    readinessScore,
    statusTier,
  };
}

export function computeStreaks(workouts) {
  const uniqueDates = [...new Set(workouts.map(w => w.date))].sort();
  if (uniqueDates.length === 0) {
    return { momentumSessions: 0, activeWeeksStreak: 0, totalWorkouts: 0, daysSinceLast: null };
  }

  let momentumCount = 1;
  const today = parseISO(todayISO());
  const lastWorkoutDate = parseISO(uniqueDates[uniqueDates.length - 1]);
  const daysSinceLast = Math.max(0, Math.round((today - lastWorkoutDate) / 86400000));

  if (daysSinceLast > 3) {
    momentumCount = 0;
  } else {
    for (let i = uniqueDates.length - 1; i > 0; i--) {
      const diff = Math.round((parseISO(uniqueDates[i]) - parseISO(uniqueDates[i - 1])) / 86400000);
      if (diff <= 3) momentumCount++;
      else break;
    }
  }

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
    activeWeeksStreak,
    totalWorkouts: workouts.length,
    daysSinceLast,
  };
}

/**
 * Best Lifts (simple heaviest weight × reps — no clinical 1RM jargon)
 */
export function computePersonalRecords(state) {
  const prs = new Map();
  state.workouts.forEach(w => {
    const calc = calculateWorkoutCalories(w, state.calibration, state.customExercises);
    calc.gymBreakdowns.forEach(ex => {
      ex.sets.forEach(s => {
        if (s.reps <= 0) return;
        const score = ex.bodyweight ? s.reps : s.weightKg * 100 + s.reps;
        const existing = prs.get(ex.exerciseId);
        if (!existing || score > existing.score) {
          prs.set(ex.exerciseId, {
            exerciseId: ex.exerciseId,
            name: ex.name,
            category: ex.category,
            bodyweight: ex.bodyweight,
            maxWeightKg: s.weightKg,
            reps: s.reps,
            score,
            date: w.date,
            mode: w.mode,
          });
        }
      });
    });
  });

  return [...prs.values()].sort((a, b) => b.maxWeightKg - a.maxWeightKg || b.reps - a.reps).slice(0, 8);
}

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

  const startKg = Number(state.goals.startWeightKg) || (first ? first.weightKg : currentKg);
  const targetKg = Number(state.goals.targetWeightKg) || currentKg;
  const totalNeeded = Math.abs(targetKg - startKg);
  let goalPct = 0;
  if (sorted.length > 0) {
    if (totalNeeded <= 0.05) goalPct = 100;
    else {
      const movedToward = targetKg < startKg ? startKg - currentKg : currentKg - startKg;
      goalPct = Math.max(0, Math.min(100, Math.round((movedToward / totalNeeded) * 100)));
    }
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
