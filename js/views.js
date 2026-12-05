/**
 * Streamlined UI Views for IRONPULSE (Production Ready — Zero Dummy Data)
 * Designed for 15-second daily adoption on iPhone / Desktop + Apple Watch / Pebble Core 2 Duo.
 */

import {
  GYM_CATEGORIES,
  EFFORT_LEVELS,
  CARDIO_INTENSITIES,
  QUICK_TEMPLATES,
  getAllGymExercises,
  getAllCardioTypes,
  getCategoryMeta,
  getIntensityMeta,
} from './catalog.js';
import {
  calculateBMR,
  calculateWorkoutCalories,
  calculateStepsCalories,
  fromKg,
} from './calorieEngine.js';
import {
  store,
  computePeriodMetrics,
  computeStreaks,
  computePersonalRecords,
  computeWeightMetrics,
  formatNiceDate,
  todayISO,
} from './store.js';
import {
  renderKineticRingsSVG,
  renderMuscleHeatmapSVG,
  renderMuscleRadarSVG,
  renderCalorieStackedChartSVG,
  renderCalorieCompositionDonutSVG,
  renderWeightTrendChartSVG,
  renderMiniWeightSparklineSVG,
  renderConsistencyMatrixSVG,
  renderStepsBarChartSVG,
} from './charts.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cmToFeetInches(cm) {
  const totalInches = Math.round((Number(cm) || 175) / 2.54);
  const ft = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return `${ft}'${inches}"`;
}

function dispWeight(kg, unit, dec = 1) {
  return `${Number(fromKg(kg, unit).toFixed(dec))} ${unit}`;
}

function dispVolume(kg, unit) {
  const val = Math.round(fromKg(kg, unit));
  if (val >= 1000) return `${(val / 1000).toFixed(1)}k ${unit}`;
  return `${val.toLocaleString()} ${unit}`;
}

function renderModeBadge(mode) {
  if (mode === 'trainer') {
    return `<span class="mode-badge mode-trainer"><span class="mode-dot"></span>Trainer</span>`;
  }
  return `<span class="mode-badge mode-self"><span class="mode-dot"></span>Self</span>`;
}

function renderPeriodControls(ui, rangeLabel) {
  return `
    <div class="period-controls">
      <div class="segmented-control">
        <button class="seg-btn ${ui.period === 'weekly' ? 'active' : ''}" data-action="set-period" data-period="weekly">Weekly</button>
        <button class="seg-btn ${ui.period === 'monthly' ? 'active' : ''}" data-action="set-period" data-period="monthly">Monthly</button>
      </div>
      <div class="period-nav">
        <button class="icon-btn" data-action="shift-period" data-delta="-1" title="Previous ${ui.period}">‹</button>
        <span class="period-label">${esc(rangeLabel)}</span>
        <button class="icon-btn" data-action="shift-period" data-delta="1" title="Next ${ui.period}" ${ui.periodOffset >= 0 ? 'disabled' : ''}>›</button>
        ${ui.periodOffset !== 0 ? `<button class="ghost-btn sm" data-action="reset-period">Current</button>` : ''}
      </div>
    </div>
  `;
}

/**
 * Clean, Human-Readable Stepwise Calorie Breakdown Ledger
 */
export function renderStepwiseLedgerHTML(calc, unit = 'kg', compact = false) {
  const total = Math.max(1, calc.grandTotalExact);
  const strPct = Math.round((calc.strengthBaseKcal / total) * 100);
  const carPct = Math.round((calc.cardioBaseKcal / total) * 100);
  const epocPct = Math.max(0, 100 - strPct - carPct);

  const gymSteps = calc.gymBreakdowns
    .map((ex, idx) => {
      const cat = getCategoryMeta(ex.category);
      const setRows = ex.sets
        .map(
          s => `
          <div class="step-set-row simple">
            <span class="step-set-id">Set ${s.setNumber}</span>
            <span class="step-set-spec">${s.reps} reps${ex.bodyweight ? (s.weightKg > 0 ? ` + ${dispWeight(s.weightKg, unit, 1)}` : ' · Bodyweight') : ` × ${dispWeight(s.weightKg, unit, 1)}`}</span>
            <span class="step-set-kcal">${s.totalKcal.toFixed(1)} kcal</span>
          </div>
        `
        )
        .join('');

      return `
        <div class="step-block">
          <div class="step-block-head">
            <div class="step-title-wrap">
              <span class="step-num">STEP ${idx + 1}</span>
              <span class="cat-dot" style="background:${cat.color}"></span>
              <strong>${esc(ex.name)}</strong>
              <span class="step-meta-pill">${ex.setsCount} sets · ${ex.totalReps} reps</span>
            </div>
            <span class="step-subtotal">${ex.totalKcal.toFixed(1)} kcal</span>
          </div>
          <div class="step-sets-list">${setRows}</div>
          ${
            ex.epocKcal > 0
              ? `<div class="step-epoc-row"><span>Afterburn (EPOC)</span><span>+${ex.epocKcal.toFixed(1)} kcal</span></div>`
              : ''
          }
        </div>
      `;
    })
    .join('');

  const cardioStartIdx = calc.gymBreakdowns.length;
  const cardioSteps = calc.cardioBreakdowns
    .map((c, idx) => {
      const intMeta = getIntensityMeta(c.intensity);
      return `
        <div class="step-block step-cardio">
          <div class="step-block-head">
            <div class="step-title-wrap">
              <span class="step-num cardio">STEP ${cardioStartIdx + idx + 1}</span>
              <span class="cat-dot" style="background:${intMeta.color}"></span>
              <strong>${esc(c.name)}</strong>
              <span class="step-meta-pill">${c.durationMin} min · ${esc(c.intensityLabel)}</span>
            </div>
            <span class="step-subtotal cyan">${c.totalKcal.toFixed(1)} kcal</span>
          </div>
        </div>
      `;
    })
    .join('');

  const emptyState =
    !calc.gymBreakdowns.length && !calc.cardioBreakdowns.length
      ? `<div class="ledger-empty">Tap a quick split template or any exercise to watch your stepwise calorie breakdown build live per set.</div>`
      : '';

  return `
    <div class="stepwise-ledger ${compact ? 'compact' : ''}">
      <div class="ledger-hero">
        <div>
          <div class="ledger-eyebrow">STEPWISE CALORIES BURNT</div>
          <div class="ledger-total-num">${calc.grandTotalKcal.toLocaleString()} <span>kcal</span></div>
          ${calc.watchKcal > 0 ? `<div class="watch-compare-tag">⌚ Watch readout: ${calc.watchKcal} kcal</div>` : ''}
        </div>
        <div class="ledger-mini-stats">
          <div><span>${calc.totalSets}</span><label>Sets</label></div>
          <div><span>${calc.totalReps}</span><label>Reps</label></div>
          <div><span>${calc.totalCardioMin}m</span><label>Cardio</label></div>
        </div>
      </div>

      <div class="burn-split-bar">
        <div style="width:${strPct}%;background:#C8FF2E"></div>
        <div style="width:${carPct}%;background:#00E5FF"></div>
        <div style="width:${epocPct}%;background:#FF5A36"></div>
      </div>
      <div class="burn-split-legend">
        <span><i style="background:#C8FF2E"></i>Strength ${Math.round(calc.strengthBaseKcal)}</span>
        <span><i style="background:#00E5FF"></i>Cardio ${Math.round(calc.cardioBaseKcal)}</span>
        <span><i style="background:#FF5A36"></i>Afterburn ${Math.round(calc.totalEpocKcal)}</span>
      </div>

      <div class="calibration-step-chip">
        <span class="step-num cal">CALIBRATION</span>
        <span>${dispWeight(calc.calibrationSnapshot.weightKg, unit, 1)} · ${calc.calibrationSnapshot.personalFactor.toFixed(2)}× factor${calc.calibrationSnapshot.trainerBoostApplied ? ` · Trainer +${calc.calibrationSnapshot.trainerBoostApplied}%` : ''} · ${calc.calibrationSnapshot.effortLabel}</span>
      </div>

      <div class="ledger-steps-scroll">
        ${emptyState}
        ${gymSteps}
        ${cardioSteps}
      </div>
    </div>
  `;
}

// =========================================================================
// 1. DASHBOARD VIEW
// =========================================================================
export function renderDashboardView(state, ui) {
  const unit = state.calibration.unit || 'kg';
  const metrics = computePeriodMetrics(state, ui.period, ui.periodOffset);
  const streaks = computeStreaks(state.workouts);
  const weightMetrics = computeWeightMetrics(state);
  const today = todayISO();
  const todayStepsObj = state.steps[today];
  const todaySteps = todayStepsObj?.count || 0;
  const stepGoal = state.goals.dailySteps || 8000;
  const stepPct = Math.min(100, Math.round((todaySteps / Math.max(1, stepGoal)) * 100));
  const todayStepsKcal = calculateStepsCalories(todaySteps, state.calibration);

  const trainerTotal = metrics.trainerStats.count + metrics.selfStats.count;
  const trainerPct = trainerTotal ? Math.round((metrics.trainerStats.count / trainerTotal) * 100) : 0;
  const selfPct = trainerTotal ? 100 - trainerPct : 0;

  const recentWorkouts = state.workouts
    .slice(0, 5)
    .map(w => {
      const calc = calculateWorkoutCalories(w, state.calibration, state.customExercises);
      const cats = [...new Set(calc.gymBreakdowns.map(g => getCategoryMeta(g.category).label))];
      if (calc.cardioBreakdowns.length) cats.push('Cardio');
      return `
        <div class="workout-row-card" data-action="inspect-workout" data-id="${w.id}">
          <div class="workout-row-left">
            <div class="workout-date-pill">${formatNiceDate(w.date)}</div>
            <div class="workout-row-info">
              <div class="workout-row-title">
                <span>${esc(w.title || 'Workout')}</span>
                ${renderModeBadge(w.mode)}
              </div>
              <div class="workout-row-sub">
                ${cats.slice(0, 4).map(c => `<span class="mini-tag">${esc(c)}</span>`).join('')}
                <span class="muted-meta">${calc.totalSets} sets · ${calc.totalReps} reps${calc.totalCardioMin ? ` · ${calc.totalCardioMin}m cardio` : ''}</span>
              </div>
            </div>
          </div>
          <div class="workout-row-right">
            <div class="kcal-pill">🔥 ${calc.grandTotalKcal} <span>kcal</span></div>
            <button class="icon-btn sm" data-action="edit-workout" data-id="${w.id}" title="Edit">✎</button>
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <section class="view-section">
      <div class="view-header">
        <div>
          <div class="eyebrow">COMMAND CENTER · ${ui.period.toUpperCase()}</div>
          <h1 class="view-title">Workout & Steps Pulse</h1>
        </div>
        <div class="header-actions">
          ${renderPeriodControls(ui, metrics.range.label)}
          <button class="primary-btn" data-action="open-logger">
            <span>+</span> Log Workout
          </button>
        </div>
      </div>

      <!-- FAST 3-SECOND DAILY CHECK-IN STRIP (Steps + Weight + Quick Log) -->
      <div class="quick-checkin-grid">
        <form id="quick-steps-form" class="glass-card quick-pill-card">
          <div class="quick-pill-head">
            <div>
              <span class="quick-label">👟 Today's Steps</span>
              <span class="source-tag">${todayStepsObj?.source === 'apple_health' ? 'Apple Health' : todayStepsObj?.source === 'pebble' ? 'Pebble' : 'Manual'}</span>
            </div>
            <div class="quick-head-right">
              ${todayStepsKcal ? `<span class="step-kcal-badge">🔥 ${todayStepsKcal} kcal</span>` : ''}
              <button type="button" class="sync-health-btn" data-action="run-ios-shortcut" title="Run '${esc(state.calibration.shortcutName || 'Sync IronPulse Steps')}' iOS Shortcut">
                ↻ Sync Health
              </button>
            </div>
          </div>
          <div class="quick-inline-row">
            <input type="number" name="steps" min="0" max="200000" step="1" inputmode="numeric" value="${todaySteps || ''}" placeholder="e.g. 5254" aria-label="Today's Steps" />
            <button type="submit" class="ghost-btn sm">Save</button>
          </div>
          <div class="mini-progress-wrap">
            <div class="goal-track-bar"><div class="goal-track-fill cyan-fill" style="width:${stepPct}%"></div></div>
            <span class="muted-meta">${todaySteps.toLocaleString()} / ${stepGoal.toLocaleString()} (${stepPct}%)${todayStepsKcal ? ` · ${todayStepsKcal} kcal burnt` : ''}</span>
          </div>
        </form>

        <form id="quick-weight-form" class="glass-card quick-pill-card">
          <div class="quick-pill-head">
            <span class="quick-label">⚖ Today's Weight (${unit})</span>
            <button type="button" class="link-btn" data-action="nav" data-view="weight">Trend Chart ↗</button>
          </div>
          <div class="quick-inline-row">
            <input type="number" name="weight" step="0.1" min="25" max="350" value="${weightMetrics.current ? fromKg(weightMetrics.currentKg, unit).toFixed(1) : ''}" placeholder="e.g. 75.0" aria-label="Today's Weight" />
            <button type="submit" class="ghost-btn sm">Log</button>
          </div>
          <div class="muted-meta mt-6">
            ${weightMetrics.current ? `Latest: ${dispWeight(weightMetrics.currentKg, unit, 1)} · Goal ${dispWeight(weightMetrics.targetKg, unit, 1)}` : 'Log once to auto-sync your calorie calibration weight'}
          </div>
        </form>

        <div class="glass-card quick-pill-card quick-launch-card">
          <div class="quick-pill-head">
            <span class="quick-label">⚡ 1-Tap Workout Start</span>
          </div>
          <div class="quick-launch-btns">
            ${state.workouts.length ? `<button class="chip-btn active" data-action="start-repeat-last">↺ Repeat Last</button>` : ''}
            <button class="chip-btn" data-action="start-template" data-template="push">Push</button>
            <button class="chip-btn" data-action="start-template" data-template="pull">Pull</button>
            <button class="chip-btn" data-action="start-template" data-template="legs">Legs</button>
            <button class="chip-btn" data-action="start-template" data-template="cardio_core">Cardio</button>
          </div>
        </div>
      </div>

      <!-- TOP STATUS STRIP -->
      <div class="kpi-grid-4">
        <div class="glass-card kpi-card accent-coral">
          <div class="kpi-top">
            <span class="kpi-label">${ui.period === 'weekly' ? 'Weekly' : 'Monthly'} Total Burn</span>
            <span class="kpi-badge coral">${metrics.goals.kcalPct}%</span>
          </div>
          <div class="kpi-val">${metrics.totalKcal.toLocaleString()} <small>kcal</small></div>
          <div class="kpi-sub">Workouts ${metrics.workoutKcal.toLocaleString()} · Steps ${metrics.stepsKcal.toLocaleString()} kcal</div>
        </div>

        <div class="glass-card kpi-card accent-lime">
          <div class="kpi-top">
            <span class="kpi-label">Active Workout Days</span>
            <span class="kpi-badge lime">Goal ${metrics.goals.targetDays}d</span>
          </div>
          <div class="kpi-val">${metrics.activeDays} <small>/ ${metrics.totalDaysInPeriod} days</small></div>
          <div class="kpi-sub">${metrics.trainerStats.count} Trainer · ${metrics.selfStats.count} Self sessions</div>
        </div>

        <div class="glass-card kpi-card accent-cyan">
          <div class="kpi-top">
            <span class="kpi-label">Sets & Volume</span>
            <span class="kpi-badge cyan">${metrics.totalReps.toLocaleString()} reps</span>
          </div>
          <div class="kpi-val">${metrics.totalSets} <small>sets</small></div>
          <div class="kpi-sub">Moved ${dispVolume(metrics.totalVolumeKg, unit)} · ${metrics.totalCardioMin}m cardio</div>
        </div>

        <div class="glass-card kpi-card accent-violet">
          <div class="kpi-top">
            <span class="kpi-label">Streak & Steps</span>
            <span class="kpi-badge violet">${streaks.activeWeeksStreak} wk streak</span>
          </div>
          <div class="kpi-val">🔥 ${streaks.momentumSessions} <small>sessions</small></div>
          <div class="kpi-sub">${metrics.avgDailySteps ? `Avg ${metrics.avgDailySteps.toLocaleString()} steps/day` : 'Sync or log steps above'}</div>
        </div>
      </div>

      <!-- HERO VISUALS ROW -->
      <div class="dashboard-hero-grid">
        <div class="glass-card rings-card">
          <div class="card-head">
            <div>
              <h3>Kinetic Status Rings</h3>
              <p class="card-sub">${metrics.statusTier.label} · ${ui.period === 'weekly' ? '7-Day' : 'Monthly'} Goals</p>
            </div>
            <span class="status-pill" style="color:${metrics.statusTier.color};border-color:${metrics.statusTier.color}44;background:${metrics.statusTier.color}14">${metrics.statusTier.badge}</span>
          </div>
          <div class="rings-layout">
            ${renderKineticRingsSVG(metrics)}
            <div class="rings-legend">
              <div class="ring-metric">
                <span class="ring-dot" style="background:#FF5A36"></span>
                <div>
                  <div class="ring-m-label">Total Calories Burnt</div>
                  <div class="ring-m-val">${metrics.totalKcal.toLocaleString()} / ${metrics.goals.targetKcal.toLocaleString()} kcal</div>
                </div>
                <span class="ring-m-pct">${metrics.goals.kcalPct}%</span>
              </div>
              <div class="ring-metric">
                <span class="ring-dot" style="background:#C8FF2E"></span>
                <div>
                  <div class="ring-m-label">Workout Days</div>
                  <div class="ring-m-val">${metrics.activeDays} / ${metrics.goals.targetDays} days</div>
                </div>
                <span class="ring-m-pct">${metrics.goals.daysPct}%</span>
              </div>
              <div class="ring-metric">
                <span class="ring-dot" style="background:#00E5FF"></span>
                <div>
                  <div class="ring-m-label">Strength Sets</div>
                  <div class="ring-m-val">${metrics.totalSets} / ${metrics.goals.targetSets} sets</div>
                </div>
                <span class="ring-m-pct">${metrics.goals.setsPct}%</span>
              </div>
            </div>
          </div>
        </div>

        <div class="glass-card chart-card">
          <div class="card-head">
            <div>
              <h3>Calorie Burn Trajectory</h3>
              <p class="card-sub">Strength + Cardio + Steps + Afterburn (${ui.period})</p>
            </div>
            <div class="inline-legend">
              <span><i style="background:#C8FF2E"></i>Strength</span>
              <span><i style="background:#00E5FF"></i>Cardio</span>
              <span><i style="background:#8B5CF6"></i>Steps</span>
              <span><i style="background:#FF5A36"></i>Afterburn</span>
            </div>
          </div>
          <div class="chart-wrap">
            ${renderCalorieStackedChartSVG(metrics.dailySeries, ui.period)}
          </div>
        </div>
      </div>

      <!-- SECOND ROW: MUSCLE HEATMAP + TRAINER/SELF + WEIGHT -->
      <div class="dashboard-mid-grid">
        <div class="glass-card">
          <div class="card-head">
            <div>
              <h3>Anatomical Muscle Heatmap</h3>
              <p class="card-sub">Lights up automatically as you log sets (${ui.period})</p>
            </div>
            <button class="ghost-btn sm" data-action="nav" data-view="analytics">Metrics Lab →</button>
          </div>
          ${renderMuscleHeatmapSVG(metrics.muscleSets)}
        </div>

        <div class="glass-card split-weight-col">
          <div class="trainer-self-box">
            <div class="card-head">
              <div>
                <h3>Trainer vs Self Split</h3>
                <p class="card-sub">Session mix & average burn</p>
              </div>
            </div>
            <div class="dual-beam-bar">
              <div class="beam-trainer" style="width:${trainerTotal ? trainerPct : 50}%"></div>
              <div class="beam-self" style="width:${trainerTotal ? selfPct : 50}%"></div>
            </div>
            <div class="dual-beam-labels">
              <span class="cyan-text"><strong>${trainerPct}%</strong> Trainer (${metrics.trainerStats.count})</span>
              <span class="lime-text"><strong>${selfPct}%</strong> Self (${metrics.selfStats.count})</span>
            </div>
            <div class="vs-mini-grid">
              <div class="vs-cell trainer">
                <div class="vs-k">Avg Burn (Trainer)</div>
                <div class="vs-v">${metrics.trainerStats.avgKcal} <small>kcal</small></div>
                <div class="vs-s">${metrics.trainerStats.avgSets} sets · ${dispVolume(metrics.trainerStats.avgVolumeKg, unit)}</div>
              </div>
              <div class="vs-cell self">
                <div class="vs-k">Avg Burn (Self)</div>
                <div class="vs-v">${metrics.selfStats.avgKcal} <small>kcal</small></div>
                <div class="vs-s">${metrics.selfStats.avgSets} sets · ${dispVolume(metrics.selfStats.avgVolumeKg, unit)}</div>
              </div>
            </div>
          </div>

          <div class="divider-h"></div>

          <div class="weight-mini-box">
            <div class="card-head">
              <div>
                <h3>Body Weight</h3>
                <p class="card-sub">Auto-synced to calorie calibration</p>
              </div>
              <button class="ghost-btn sm" data-action="nav" data-view="weight">Weight Track →</button>
            </div>
            <div class="weight-mini-row">
              <div>
                <div class="weight-mini-num">${weightMetrics.current ? dispWeight(weightMetrics.currentKg, unit, 1) : '—'}</div>
                <div class="weight-mini-delta ${weightMetrics.delta30 <= 0 ? 'good' : 'warn'}">
                  ${
                    weightMetrics.current
                      ? `${weightMetrics.delta30 > 0 ? '+' : ''}${fromKg(weightMetrics.delta30, unit).toFixed(1)} ${unit} (30d) · Goal ${dispWeight(weightMetrics.targetKg, unit, 1)}`
                      : `Goal: ${dispWeight(weightMetrics.targetKg, unit, 1)} · Log your first weigh-in above`
                  }
                </div>
              </div>
              ${renderMiniWeightSparklineSVG(weightMetrics.entries, unit)}
            </div>
            <div class="goal-track-bar">
              <div class="goal-track-fill" style="width:${weightMetrics.goalPct}%"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- RECENT WORKOUTS -->
      <div class="glass-card">
        <div class="card-head">
          <div>
            <h3>Recent Sessions</h3>
            <p class="card-sub">Tap any session to view its stepwise per-set calorie ledger</p>
          </div>
          <button class="ghost-btn sm" data-action="nav" data-view="calendar">Calendar →</button>
        </div>
        <div class="workouts-list">
          ${
            recentWorkouts ||
            `<div class="empty-state">
              <p><strong>No workouts logged yet — you're all set for Day 1!</strong></p>
              <p class="muted-meta">Use a 1-tap Push / Pull / Legs / Cardio button above or tap Log Workout to record your first session in seconds.</p>
              <button class="primary-btn mt-12" data-action="open-logger">+ Log First Workout</button>
            </div>`
          }
        </div>
      </div>
    </section>
  `;
}

// =========================================================================
// 2. CALENDAR VIEW
// =========================================================================
export function renderCalendarView(state, ui) {
  const unit = state.calibration.unit || 'kg';
  const year = ui.calYear;
  const month = ui.calMonth;
  const filter = ui.calFilter || 'all';

  const firstDay = new Date(year, month, 1, 12, 0, 0);
  const lastDay = new Date(year, month + 1, 0, 12, 0, 0);
  const monthLabel = firstDay.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const daysInMonth = lastDay.getDate();
  const startOffset = (firstDay.getDay() + 6) % 7;

  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const allMonthWorkouts = state.workouts
    .filter(w => w.date.startsWith(monthPrefix))
    .map(w => ({
      ...w,
      calc: calculateWorkoutCalories(w, state.calibration, state.customExercises),
    }));

  const matchesFilter = w => {
    if (filter === 'trainer') return w.mode === 'trainer';
    if (filter === 'self') return w.mode !== 'trainer';
    if (filter === 'gym') return (w.gymExercises || []).length > 0;
    if (filter === 'cardio') return (w.cardioExercises || []).length > 0;
    return true;
  };

  const byDate = new Map();
  allMonthWorkouts.filter(matchesFilter).forEach(w => {
    if (!byDate.has(w.date)) byDate.set(w.date, []);
    byDate.get(w.date).push(w);
  });

  const weightsByDate = new Map();
  state.weights.forEach(wt => weightsByDate.set(wt.date, wt));

  const activeDaysSet = new Set(allMonthWorkouts.map(w => w.date));
  const trainerDays = new Set(allMonthWorkouts.filter(w => w.mode === 'trainer').map(w => w.date)).size;
  const selfDays = new Set(allMonthWorkouts.filter(w => w.mode !== 'trainer').map(w => w.date)).size;
  const monthStepsKcal = Object.entries(state.steps || {})
    .filter(([iso]) => iso.startsWith(monthPrefix))
    .reduce((sum, [, st]) => sum + calculateStepsCalories(st?.count || 0, state.calibration), 0);
  const totalKcal = allMonthWorkouts.reduce((s, w) => s + w.calc.grandTotalKcal, 0) + monthStepsKcal;
  const totalSets = allMonthWorkouts.reduce((s, w) => s + w.calc.totalSets, 0);

  const todayStr = todayISO();
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(`<div class="cal-cell empty"></div>`);

  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${monthPrefix}-${String(d).padStart(2, '0')}`;
    const dayWorkouts = byDate.get(iso) || [];
    const dayKcal = dayWorkouts.reduce((s, w) => s + w.calc.grandTotalKcal, 0);
    const hasTrainer = dayWorkouts.some(w => w.mode === 'trainer');
    const hasSelf = dayWorkouts.some(w => w.mode !== 'trainer');
    const hasGym = dayWorkouts.some(w => (w.gymExercises || []).length > 0);
    const hasCardio = dayWorkouts.some(w => (w.cardioExercises || []).length > 0);
    const dayWeight = weightsByDate.get(iso);
    const daySteps = state.steps[iso]?.count || 0;
    const dayStepsKcal = calculateStepsCalories(daySteps, state.calibration);
    const combinedDayKcal = dayKcal + dayStepsKcal;

    const isToday = iso === todayStr;
    const isSelected = iso === ui.selectedDate;
    const heatOpacity = combinedDayKcal > 0 ? Math.min(0.28, 0.08 + (combinedDayKcal / 900) * 0.2) : 0;
    const heatBg = hasTrainer && !hasSelf
      ? `rgba(0, 229, 255, ${heatOpacity.toFixed(2)})`
      : hasSelf && !hasTrainer
        ? `rgba(200, 255, 46, ${heatOpacity.toFixed(2)})`
        : combinedDayKcal > 0
          ? `rgba(139, 92, 246, ${heatOpacity.toFixed(2)})`
          : 'transparent';

    cells.push(`
      <button
        class="cal-cell ${dayWorkouts.length ? 'has-workout' : ''} ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}"
        style="background:${heatBg}"
        data-action="select-cal-date"
        data-date="${iso}"
      >
        <div class="cal-cell-top">
          <span class="cal-day-num">${d}</span>
          <span class="cal-top-icons">
            ${dayWeight ? `<span class="cal-wt-dot" title="Weight: ${dispWeight(dayWeight.weightKg, unit, 1)}">⚖</span>` : ''}
          </span>
        </div>
        ${
          dayWorkouts.length
            ? `
            <div class="cal-cell-badges">
              ${hasTrainer ? `<span class="cal-pill trainer">TRN</span>` : ''}
              ${hasSelf ? `<span class="cal-pill self">SELF</span>` : ''}
            </div>
            <div class="cal-cell-kcal">${combinedDayKcal} <span>kcal</span></div>
            <div class="cal-type-dots">
              ${hasGym ? `<i class="dot-gym" title="Gym"></i>` : ''}
              ${hasCardio ? `<i class="dot-cardio" title="Cardio"></i>` : ''}
              ${daySteps ? `<span class="cal-steps-mini">👟${(daySteps / 1000).toFixed(1)}k</span>` : ''}
            </div>
          `
            : daySteps
              ? `<div class="cal-steps-only">👟 ${(daySteps / 1000).toFixed(1)}k<div class="cal-cell-kcal">${dayStepsKcal} <span>kcal</span></div></div>`
              : `<div class="cal-rest-label"></div>`
        }
      </button>
    `);
  }

  const selDate = ui.selectedDate || todayStr;
  const selWorkouts = state.workouts
    .filter(w => w.date === selDate)
    .map(w => ({ ...w, calc: calculateWorkoutCalories(w, state.calibration, state.customExercises) }));
  const selWeight = weightsByDate.get(selDate);
  const selSteps = state.steps[selDate]?.count || 0;
  const selStepsKcal = calculateStepsCalories(selSteps, state.calibration);

  const selStepsBanner = selSteps > 0
    ? `<div class="steps-burn-banner">
        <div>
          <strong>👟 Daily Steps Burn</strong>
          <div class="muted-meta">${selSteps.toLocaleString()} steps · calibrated to ${dispWeight(state.calibration.weightKg, unit, 1)}</div>
        </div>
        <span class="step-kcal-badge">🔥 ${selStepsKcal} kcal</span>
      </div>`
    : '';

  const dayInspectorContent = selWorkouts.length
    ? selWorkouts
        .map(
          w => `
          <div class="inspector-workout-card">
            <div class="inspector-w-head">
              <div>
                <h4>${esc(w.title || 'Workout')}</h4>
                <div class="inspector-meta">
                  ${renderModeBadge(w.mode)}
                  <span class="muted-meta">~${w.calc.estDurationMin} min</span>
                </div>
              </div>
              <div class="inspector-actions">
                <button class="icon-btn sm" data-action="edit-workout" data-id="${w.id}" title="Edit">✎</button>
                <button class="icon-btn sm" data-action="duplicate-workout" data-id="${w.id}" title="Repeat Today">⧉</button>
                <button class="icon-btn sm danger" data-action="delete-workout" data-id="${w.id}" title="Delete">✕</button>
              </div>
            </div>
            ${renderStepwiseLedgerHTML(w.calc, unit, true)}
          </div>
        `
        )
        .join('')
    : `
      <div class="inspector-empty">
        <div class="empty-icon">📅</div>
        <h4>No Workout Logged</h4>
        <p>${formatNiceDate(selDate)}</p>
        <button class="primary-btn" data-action="open-logger-date" data-date="${selDate}">+ Log Workout on This Day</button>
      </div>
    `;

  return `
    <section class="view-section">
      <div class="view-header">
        <div>
          <div class="eyebrow">TRAINING SCHEDULE</div>
          <h1 class="view-title">Workout Calendar</h1>
        </div>
        <div class="header-actions">
          <div class="cal-nav-bar">
            <button class="icon-btn" data-action="shift-cal-month" data-delta="-1">‹</button>
            <span class="cal-month-title">${esc(monthLabel)}</span>
            <button class="icon-btn" data-action="shift-cal-month" data-delta="1">›</button>
            <button class="ghost-btn sm" data-action="cal-today">Today</button>
          </div>
          <button class="primary-btn" data-action="open-logger-date" data-date="${selDate}">+ Log Workout</button>
        </div>
      </div>

      <div class="cal-kpi-strip">
        <div class="strip-item"><span>${activeDaysSet.size}</span><label>Active Days</label></div>
        <div class="strip-item cyan"><span>${trainerDays}</span><label>Trainer Days</label></div>
        <div class="strip-item lime"><span>${selfDays}</span><label>Self Days</label></div>
        <div class="strip-item coral"><span>${totalKcal.toLocaleString()}</span><label>Monthly kcal</label></div>
        <div class="strip-item"><span>${totalSets}</span><label>Total Sets</label></div>
      </div>

      <div class="cal-layout">
        <div class="glass-card cal-main-card">
          <div class="cal-filter-bar">
            <div class="filter-chips">
              ${['all', 'trainer', 'self', 'gym', 'cardio']
                .map(
                  f => `<button class="chip-btn ${filter === f ? 'active' : ''}" data-action="set-cal-filter" data-filter="${f}">
                    ${f === 'all' ? 'All' : f === 'trainer' ? 'Trainer' : f === 'self' ? 'Self' : f === 'gym' ? 'Gym' : 'Cardio'}
                  </button>`
                )
                .join('')}
            </div>
            <div class="cal-legend-inline">
              <span><i class="cal-pill trainer">TRN</i> Trainer</span>
              <span><i class="cal-pill self">SELF</i> Self</span>
              <span><i class="dot-gym"></i> Gym</span>
              <span><i class="dot-cardio"></i> Cardio</span>
            </div>
          </div>

          <div class="cal-weekdays">
            <span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span>
          </div>
          <div class="cal-grid">
            ${cells.join('')}
          </div>
        </div>

        <div class="glass-card cal-inspector-card">
          <div class="card-head">
            <div>
              <h3>${formatNiceDate(selDate)}</h3>
              <p class="card-sub">
                ${selDate}${selWeight ? ` · ⚖ ${dispWeight(selWeight.weightKg, unit, 1)}` : ''}${selSteps ? ` · 👟 ${selSteps.toLocaleString()} steps` : ''}
              </p>
            </div>
            <button class="ghost-btn sm" data-action="open-logger-date" data-date="${selDate}">+ Add</button>
          </div>
          ${selStepsBanner}
          ${dayInspectorContent}
        </div>
      </div>
    </section>
  `;
}

// =========================================================================
// 3. EFFORTLESS 1-TAP WORKOUT LOGGER STUDIO
// =========================================================================
export function renderLoggerView(state, ui) {
  const unit = state.calibration.unit || 'kg';
  const weightStep = unit === 'lbs' ? 5 : 2.5;
  const draft = ui.draftWorkout;
  const calc = calculateWorkoutCalories(draft, state.calibration, state.customExercises);
  const allGym = getAllGymExercises(state.customExercises);
  const allCardio = getAllCardioTypes(state.customExercises);

  const selectedCat = ui.loggerCategory || 'all';
  const search = (ui.loggerSearch || '').toLowerCase().trim();
  const cardioSearch = (ui.cardioSearch || '').toLowerCase().trim();

  const filteredGym = allGym.filter(e => {
    const catOk = selectedCat === 'all' || e.category === selectedCat;
    const qOk = !search || e.name.toLowerCase().includes(search) || e.category.toLowerCase().includes(search);
    return catOk && qOk;
  });

  const filteredCardio = allCardio.filter(c => !cardioSearch || c.name.toLowerCase().includes(cardioSearch));

  const gymCards = (draft.gymExercises || [])
    .map((item, exIdx) => {
      const breakdown = calc.gymBreakdowns[exIdx];
      const catMeta = getCategoryMeta(breakdown?.category || 'fullbody');
      const setRows = (item.sets || [])
        .map((s, setIdx) => {
          const setCalc = breakdown?.sets?.[setIdx];
          const dispW = Number(fromKg(s.weightKg || 0, unit).toFixed(1));
          return `
            <div class="set-stepper-row">
              <div class="set-row-top">
                <span class="set-index-badge">Set ${setIdx + 1}</span>
                <div class="set-live-kcal">🔥 ${(setCalc?.totalKcal || 0).toFixed(1)} <small>kcal</small></div>
                <button type="button" class="icon-btn xs danger" data-action="draft-remove-set" data-ex-idx="${exIdx}" data-set-idx="${setIdx}" title="Remove set">✕</button>
              </div>

              <div class="set-row-inputs">
                <div class="stepper-box">
                  <button type="button" class="step-btn" data-action="step-set" data-field="reps" data-delta="-1" data-ex-idx="${exIdx}" data-set-idx="${setIdx}">−</button>
                  <input type="number" min="0" max="500" step="1" inputmode="numeric" value="${s.reps}" data-draft-set-field="reps" data-ex-idx="${exIdx}" data-set-idx="${setIdx}" aria-label="Reps" />
                  <span class="unit-mini">reps</span>
                  <button type="button" class="step-btn" data-action="step-set" data-field="reps" data-delta="1" data-ex-idx="${exIdx}" data-set-idx="${setIdx}">+</button>
                </div>

                <div class="stepper-box">
                  <button type="button" class="step-btn" data-action="step-set" data-field="weight" data-delta="${-weightStep}" data-ex-idx="${exIdx}" data-set-idx="${setIdx}">−</button>
                  <input type="number" min="0" max="1000" step="0.5" inputmode="decimal" value="${dispW}" data-draft-set-field="weight" data-ex-idx="${exIdx}" data-set-idx="${setIdx}" aria-label="Weight" />
                  <span class="unit-mini">${breakdown?.bodyweight ? `+${unit}` : unit}</span>
                  <button type="button" class="step-btn" data-action="step-set" data-field="weight" data-delta="${weightStep}" data-ex-idx="${exIdx}" data-set-idx="${setIdx}">+</button>
                </div>
              </div>
            </div>
          `;
        })
        .join('');

      return `
        <div class="draft-ex-card" style="border-left: 3px solid ${catMeta.color}">
          <div class="draft-ex-head">
            <div>
              <span class="cat-pill" style="color:${catMeta.color};background:${catMeta.color}1A">${catMeta.label}</span>
              <strong>${esc(breakdown?.name || item.name || item.exerciseId)}</strong>
              ${breakdown?.bodyweight ? `<span class="bw-pill">BW</span>` : ''}
            </div>
            <div class="draft-ex-head-right">
              <span class="ex-total-kcal">${(breakdown?.totalKcal || 0).toFixed(1)} kcal</span>
              <button class="icon-btn xs danger" data-action="draft-remove-gym" data-ex-idx="${exIdx}" title="Remove">✕</button>
            </div>
          </div>

          <div class="sets-table-wrap">${setRows}</div>

          <div class="draft-ex-footer">
            <button class="ghost-btn xs" data-action="draft-add-set" data-ex-idx="${exIdx}">+ Add Set</button>
            <div class="quick-presets">
              <button class="tiny-btn" data-action="draft-preset-sets" data-ex-idx="${exIdx}" data-sets="3" data-reps="10">3×10</button>
              <button class="tiny-btn" data-action="draft-preset-sets" data-ex-idx="${exIdx}" data-sets="3" data-reps="12">3×12</button>
              <button class="tiny-btn" data-action="draft-preset-sets" data-ex-idx="${exIdx}" data-sets="4" data-reps="10">4×10</button>
              <button class="tiny-btn" data-action="draft-preset-sets" data-ex-idx="${exIdx}" data-sets="4" data-reps="8">4×8</button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  const cardioCards = (draft.cardioExercises || [])
    .map((item, cIdx) => {
      const breakdown = calc.cardioBreakdowns[cIdx];
      return `
        <div class="draft-cardio-card">
          <div class="draft-ex-head">
            <div>
              <span class="cat-pill" style="color:#00E5FF;background:rgba(0,229,255,0.14)">Cardio</span>
              <strong>${esc(breakdown?.name || item.name || item.cardioId)}</strong>
            </div>
            <div class="draft-ex-head-right">
              <span class="ex-total-kcal cyan">${(breakdown?.totalKcal || 0).toFixed(1)} kcal</span>
              <button class="icon-btn xs danger" data-action="draft-remove-cardio" data-c-idx="${cIdx}" title="Remove">✕</button>
            </div>
          </div>
          <div class="cardio-fast-row">
            <div class="cardio-dur-group">
              <div class="quick-dur-chips">
                ${[10, 15, 20, 30, 45]
                  .map(
                    m => `<button type="button" class="tiny-btn ${Number(item.durationMin) === m ? 'active' : ''}" data-action="draft-set-cardio-dur" data-c-idx="${cIdx}" data-min="${m}">${m}m</button>`
                  )
                  .join('')}
              </div>
              <div class="input-with-unit compact-unit">
                <input type="number" min="1" max="240" value="${item.durationMin}" data-draft-cardio-field="durationMin" data-c-idx="${cIdx}" />
                <span>min</span>
              </div>
            </div>
            <div class="segmented-control">
              ${CARDIO_INTENSITIES.map(
                z => `<button type="button" class="seg-btn sm ${item.intensity === z.id ? 'active' : ''}" data-action="draft-set-cardio-int" data-c-idx="${cIdx}" data-intensity="${z.id}">${z.label}</button>`
              ).join('')}
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <section class="view-section">
      <div class="view-header">
        <div>
          <div class="eyebrow">${draft.id ? 'EDITING WORKOUT' : 'FAST LOGGER'} · ZERO TYPING NEEDED</div>
          <h1 class="view-title">${draft.id ? 'Edit Workout' : 'Log Workout'}</h1>
        </div>
        <div class="header-actions">
          <button class="ghost-btn" data-action="cancel-logger">Cancel</button>
          <button class="primary-btn" data-action="save-workout">✓ Save Workout (${calc.grandTotalKcal} kcal)</button>
        </div>
      </div>

      <!-- 1-TAP QUICK START TEMPLATES -->
      <div class="glass-card quick-templates-card">
        <div class="templates-row">
          <span class="quick-label">⚡ Quick Fill:</span>
          ${state.workouts.length ? `<button class="chip-btn active" data-action="draft-repeat-last">↺ Repeat Last Session</button>` : ''}
          ${QUICK_TEMPLATES.map(
            t => `<button class="chip-btn" data-action="draft-apply-template" data-template="${t.id}" title="${t.sub}">${t.label}</button>`
          ).join('')}
        </div>
      </div>

      <div class="logger-grid">
        <!-- LEFT: BUILDER -->
        <div class="logger-builder-col">
          <!-- COMPACT SESSION TAG BAR (No trainer name, no title, no notes!) -->
          <div class="glass-card compact-tag-card">
            <div class="mode-selector-grid">
              <button class="mode-choice-btn trainer ${draft.mode === 'trainer' ? 'active' : ''}" data-action="draft-set-mode" data-mode="trainer">
                <span class="mode-choice-icon">⚡</span>
                <div>
                  <strong>Trainer Enabled</strong>
                  <small>Guided session${state.calibration.trainerBoostPct ? ` (+${state.calibration.trainerBoostPct}% burn)` : ''}</small>
                </div>
              </button>
              <button class="mode-choice-btn self ${draft.mode !== 'trainer' ? 'active' : ''}" data-action="draft-set-mode" data-mode="self">
                <span class="mode-choice-icon">🎯</span>
                <div>
                  <strong>Self Workout</strong>
                  <small>Solo training session</small>
                </div>
              </button>
            </div>

            <div class="compact-meta-row mt-12">
              <label class="form-field">
                <span>Date</span>
                <input type="date" value="${esc(draft.date)}" data-draft-field="date" />
              </label>

              <div class="form-field">
                <span>Session Effort</span>
                <div class="segmented-control full-seg">
                  ${EFFORT_LEVELS.map(
                    ef => `<button type="button" class="seg-btn ${draft.effort === ef.id ? 'active' : ''}" data-action="draft-set-effort" data-effort="${ef.id}">${ef.label}</button>`
                  ).join('')}
                </div>
              </div>
            </div>
          </div>

          <!-- GYM EXERCISES -->
          <div class="glass-card">
            <div class="card-head">
              <div>
                <h3>Gym Exercises</h3>
                <p class="card-sub">Tap exercises below — remembers your previous weights & reps automatically</p>
              </div>
              <button class="ghost-btn sm" data-action="toggle-custom-gym">+ Custom</button>
            </div>

            ${
              ui.showCustomGym
                ? `
                <div class="custom-creator-box">
                  <div class="form-grid-3">
                    <input type="text" id="custom-gym-name" placeholder="Exercise Name" />
                    <select id="custom-gym-cat">
                      ${GYM_CATEGORIES.map(c => `<option value="${c.id}">${c.label}</option>`).join('')}
                    </select>
                    <button class="primary-btn sm" data-action="create-custom-gym">Add</button>
                  </div>
                </div>
              `
                : ''
            }

            <div class="catalog-picker">
              <input type="search" class="picker-search" placeholder="Search 120+ gym exercises (Pectoral Fly, Reverse Pec Fly, Bench, Squat...)" value="${esc(ui.loggerSearch || '')}" data-action="logger-search" />
              <div class="cat-tabs">
                <button class="cat-tab ${selectedCat === 'all' ? 'active' : ''}" data-action="set-logger-cat" data-cat="all">All</button>
                ${GYM_CATEGORIES.map(
                  c => `<button class="cat-tab ${selectedCat === c.id ? 'active' : ''}" data-action="set-logger-cat" data-cat="${c.id}">${c.label}</button>`
                ).join('')}
              </div>
              <div class="picker-chips-scroll">
                ${filteredGym
                  .map(
                    ex => `<button class="add-ex-chip" data-action="draft-add-gym" data-ex-id="${ex.id}">
                      <span class="cat-dot" style="background:${getCategoryMeta(ex.category).color}"></span>
                      ${esc(ex.name)}
                      <span class="plus-tag">+</span>
                    </button>`
                  )
                  .join('')}
              </div>
            </div>

            <div class="draft-list">
              ${gymCards || `<div class="empty-mini">Tap a Quick Fill split above or pick exercises to start logging sets.</div>`}
            </div>
          </div>

          <!-- CARDIO -->
          <div class="glass-card">
            <div class="card-head">
              <div>
                <h3>Cardio (23 Types)</h3>
                <p class="card-sub">Walking, Running, Swimming, Cycling, Machines & Sports — tap to add</p>
              </div>
            </div>

            <div class="catalog-picker">
              <input type="search" class="picker-search" placeholder="Search cardio (Walking, Running, Swimming, Cycling, Rowing, HIIT...)" value="${esc(ui.cardioSearch || '')}" data-action="cardio-search" />
              <div class="picker-chips-scroll cardio-chips">
                ${filteredCardio
                  .map(
                    c => `<button class="add-ex-chip cardio" data-action="draft-add-cardio" data-cardio-id="${c.id}">
                      <span class="cat-dot" style="background:#00E5FF"></span>
                      ${esc(c.name)}
                      <span class="plus-tag">+</span>
                    </button>`
                  )
                  .join('')}
              </div>
            </div>

            <div class="draft-list">
              ${cardioCards || `<div class="empty-mini">Optional: tap any cardio type above to include cardio burn.</div>`}
            </div>
          </div>
        </div>

        <!-- RIGHT: STICKY LIVE STEPWISE CALORIE BREAKDOWN + WATCH CALIBRATION -->
        <aside class="logger-sticky-col">
          <div class="glass-card ledger-card" id="live-stepwise-ledger-host">
            <div class="card-head">
              <div>
                <h3>Stepwise Calorie Engine</h3>
                <p class="card-sub">Live burn per set & rep</p>
              </div>
              <button class="ghost-btn xs" data-action="nav" data-view="calibration">Calibrate ⚙</button>
            </div>
            ${renderStepwiseLedgerHTML(calc, unit, false)}

            <div class="watch-quick-cal">
              <label class="form-field">
                <span>⌚ Apple Watch / Pebble Active kcal (optional)</span>
                <div class="quick-inline-row">
                  <input type="number" min="0" max="5000" inputmode="numeric" placeholder="e.g. 380" value="${draft.watchKcal || ''}" data-draft-field="watchKcal" />
                  <button type="button" class="ghost-btn xs" data-action="calibrate-from-draft-watch" title="Tune your personal multiplier to match your watch">Auto-Tune</button>
                </div>
              </label>
            </div>
          </div>
        </aside>
      </div>

      <!-- MOBILE STICKY SAVE BAR -->
      <div class="mobile-logger-savebar">
        <div class="mob-save-kcal">🔥 <strong id="mob-save-kcal-num">${calc.grandTotalKcal}</strong> <span>kcal</span></div>
        <button class="primary-btn" data-action="save-workout">✓ Save Workout</button>
      </div>
    </section>
  `;
}

// =========================================================================
// 4. ANALYTICS LAB VIEW (WEEKLY & MONTHLY)
// =========================================================================
export function renderAnalyticsView(state, ui) {
  const unit = state.calibration.unit || 'kg';
  const metrics = computePeriodMetrics(state, ui.period, ui.periodOffset);
  const prs = computePersonalRecords(state);

  const maxAvgKcal = Math.max(metrics.trainerStats.avgKcal, metrics.selfStats.avgKcal, 1);
  const maxAvgVol = Math.max(metrics.trainerStats.avgVolumeKg, metrics.selfStats.avgVolumeKg, 1);
  const maxAvgSets = Math.max(metrics.trainerStats.avgSets, metrics.selfStats.avgSets, 1);

  const prCards = prs.length
    ? prs
        .map(pr => {
          const cat = getCategoryMeta(pr.category);
          return `
            <div class="pr-card">
              <div class="pr-top">
                <span class="cat-pill" style="color:${cat.color};background:${cat.color}1A">${cat.label}</span>
                ${renderModeBadge(pr.mode)}
              </div>
              <div class="pr-name">${esc(pr.name)}</div>
              <div class="pr-val">
                ${pr.bodyweight ? `${pr.reps} <small>reps</small>` : `${dispWeight(pr.maxWeightKg, unit, 1)} <small>× ${pr.reps}</small>`}
              </div>
              <div class="pr-foot">
                <span>Best Set</span>
                <span>${formatNiceDate(pr.date)}</span>
              </div>
            </div>
          `;
        })
        .join('')
    : `<div class="empty-state">Log your gym workouts to see your Best Lifts board build automatically.</div>`;

  return `
    <section class="view-section">
      <div class="view-header">
        <div>
          <div class="eyebrow">PERFORMANCE LAB · ${ui.period.toUpperCase()}</div>
          <h1 class="view-title">Visual Metrics & Status</h1>
        </div>
        <div class="header-actions">
          ${renderPeriodControls(ui, metrics.range.label)}
        </div>
      </div>

      <div class="glass-card analytics-status-banner">
        <div class="status-banner-left">
          <span class="status-pill lg" style="color:${metrics.statusTier.color};border-color:${metrics.statusTier.color}55;background:${metrics.statusTier.color}18">${metrics.statusTier.badge} · ${metrics.readinessScore}/100</span>
          <div>
            <h3>${metrics.statusTier.label}</h3>
            <p class="card-sub">${metrics.activeDays} active days · ${metrics.totalKcal.toLocaleString()} workout kcal · ${metrics.totalSets} sets · ${metrics.totalSteps.toLocaleString()} steps</p>
          </div>
        </div>
        <div class="status-mini-pills">
          <div class="stat-chip"><span>${dispVolume(metrics.totalVolumeKg, unit)}</span><label>Total Lifted</label></div>
          <div class="stat-chip"><span>${metrics.workouts.length ? Math.round(metrics.totalKcal / metrics.workouts.length) : 0}</span><label>Avg kcal / Session</label></div>
          <div class="stat-chip"><span>${metrics.avgDailySteps ? metrics.avgDailySteps.toLocaleString() : '0'}</span><label>Avg Steps / Day</label></div>
        </div>
      </div>

      <!-- ROW 1: DONUT + STACKED DAILY BURN -->
      <div class="analytics-row-1">
        <div class="glass-card donut-card">
          <div class="card-head">
            <div>
              <h3>Calorie Composition</h3>
              <p class="card-sub">Strength vs Cardio vs Afterburn</p>
            </div>
          </div>
          <div class="donut-center">
            ${renderCalorieCompositionDonutSVG(metrics.strengthKcal, metrics.cardioKcal, metrics.epocKcal, metrics.stepsKcal)}
          </div>
          <div class="donut-stats-list">
            <div><span><i style="background:#C8FF2E"></i>Strength</span><strong>${metrics.strengthKcal.toLocaleString()} kcal</strong></div>
            <div><span><i style="background:#00E5FF"></i>Cardio</span><strong>${metrics.cardioKcal.toLocaleString()} kcal</strong></div>
            <div><span><i style="background:#8B5CF6"></i>Daily Steps</span><strong>${metrics.stepsKcal.toLocaleString()} kcal</strong></div>
            <div><span><i style="background:#FF5A36"></i>Afterburn</span><strong>${metrics.epocKcal.toLocaleString()} kcal</strong></div>
          </div>
        </div>

        <div class="glass-card">
          <div class="card-head">
            <div>
              <h3>${ui.period === 'weekly' ? 'Weekly' : 'Monthly'} Daily Calorie Matrix</h3>
              <p class="card-sub">Strength + Cardio + Afterburn per day</p>
            </div>
          </div>
          <div class="chart-wrap">
            ${renderCalorieStackedChartSVG(metrics.dailySeries, ui.period)}
          </div>
        </div>
      </div>

      <!-- DAILY STEPS CHART -->
      <div class="glass-card">
        <div class="card-head">
          <div>
            <h3>Daily Steps (${ui.period === 'weekly' ? 'Weekly' : 'Monthly'})</h3>
            <p class="card-sub">Synced from Apple Health Shortcut / Pebble · Goal ${(state.goals.dailySteps || 8000).toLocaleString()} steps/day${metrics.stepsKcal ? ` · ~${metrics.stepsKcal.toLocaleString()} step kcal` : ''}</p>
          </div>
          <button class="ghost-btn sm" data-action="nav" data-view="calibration">Apple Health Sync ⚙</button>
        </div>
        <div class="chart-wrap">
          ${renderStepsBarChartSVG(metrics.dailySeries, state.goals.dailySteps || 8000, ui.period)}
        </div>
      </div>

      <!-- ROW 2: RADAR + ANATOMICAL MUSCLE HEATMAP -->
      <div class="analytics-row-2">
        <div class="glass-card">
          <div class="card-head">
            <div>
              <h3>Muscle & Cardio Balance Radar</h3>
              <p class="card-sub">Volume balance across muscle groups (${ui.period})</p>
            </div>
          </div>
          <div class="radar-wrap">
            ${renderMuscleRadarSVG(metrics.muscleSets)}
          </div>
        </div>

        <div class="glass-card">
          <div class="card-head">
            <div>
              <h3>Anatomical Muscle Thermal Map</h3>
              <p class="card-sub">Front & back intensity based on sets logged</p>
            </div>
          </div>
          ${renderMuscleHeatmapSVG(metrics.muscleSets)}
        </div>
      </div>

      <!-- ROW 3: TRAINER VS SELF + 12-WEEK PULSE MATRIX -->
      <div class="analytics-row-2">
        <div class="glass-card">
          <div class="card-head">
            <div>
              <h3>Trainer vs Self Arena</h3>
              <p class="card-sub">Side-by-side output comparison (${ui.period})</p>
            </div>
          </div>
          <div class="arena-bars">
            <div class="arena-metric">
              <div class="arena-head"><span>Sessions</span><span><strong class="cyan-text">${metrics.trainerStats.count}</strong> Trainer vs <strong class="lime-text">${metrics.selfStats.count}</strong> Self</span></div>
              <div class="arena-track">
                <div class="arena-bar cyan" style="width:${Math.round((metrics.trainerStats.count / Math.max(1, metrics.trainerStats.count + metrics.selfStats.count)) * 100)}%"></div>
                <div class="arena-bar lime" style="width:${Math.round((metrics.selfStats.count / Math.max(1, metrics.trainerStats.count + metrics.selfStats.count)) * 100)}%"></div>
              </div>
            </div>

            <div class="arena-metric">
              <div class="arena-head"><span>Avg Calories / Session</span><span><strong class="cyan-text">${metrics.trainerStats.avgKcal}</strong> vs <strong class="lime-text">${metrics.selfStats.avgKcal}</strong> kcal</span></div>
              <div class="arena-dual-rows">
                <div class="arena-single"><div class="arena-bar cyan" style="width:${Math.round((metrics.trainerStats.avgKcal / maxAvgKcal) * 100)}%"></div></div>
                <div class="arena-single"><div class="arena-bar lime" style="width:${Math.round((metrics.selfStats.avgKcal / maxAvgKcal) * 100)}%"></div></div>
              </div>
            </div>

            <div class="arena-metric">
              <div class="arena-head"><span>Avg Sets / Session</span><span><strong class="cyan-text">${metrics.trainerStats.avgSets}</strong> vs <strong class="lime-text">${metrics.selfStats.avgSets}</strong> sets</span></div>
              <div class="arena-dual-rows">
                <div class="arena-single"><div class="arena-bar cyan" style="width:${Math.round((metrics.trainerStats.avgSets / maxAvgSets) * 100)}%"></div></div>
                <div class="arena-single"><div class="arena-bar lime" style="width:${Math.round((metrics.selfStats.avgSets / maxAvgSets) * 100)}%"></div></div>
              </div>
            </div>

            <div class="arena-metric">
              <div class="arena-head"><span>Avg Volume Lifted</span><span><strong class="cyan-text">${dispVolume(metrics.trainerStats.avgVolumeKg, unit)}</strong> vs <strong class="lime-text">${dispVolume(metrics.selfStats.avgVolumeKg, unit)}</strong></span></div>
              <div class="arena-dual-rows">
                <div class="arena-single"><div class="arena-bar cyan" style="width:${Math.round((metrics.trainerStats.avgVolumeKg / maxAvgVol) * 100)}%"></div></div>
                <div class="arena-single"><div class="arena-bar lime" style="width:${Math.round((metrics.selfStats.avgVolumeKg / maxAvgVol) * 100)}%"></div></div>
              </div>
            </div>
          </div>
        </div>

        <div class="glass-card">
          <div class="card-head">
            <div>
              <h3>12-Week Consistency Matrix</h3>
              <p class="card-sub">Every active day over the last 84 days</p>
            </div>
          </div>
          <div class="matrix-wrap">
            ${renderConsistencyMatrixSVG(state.workouts)}
          </div>
          <div class="heatmap-legend mt-12">
            <span class="legend-item"><i style="background:rgba(255,255,255,0.08)"></i>Rest</span>
            <span class="legend-item"><i style="background:#00E5FF"></i>Trainer</span>
            <span class="legend-item"><i style="background:#C8FF2E"></i>Self</span>
            <span class="legend-item"><i style="background:#8B5CF6"></i>Both</span>
          </div>
        </div>
      </div>

      <!-- ROW 4: BEST LIFTS -->
      <div class="glass-card">
        <div class="card-head">
          <div>
            <h3>Best Lifts Board</h3>
            <p class="card-sub">Your heaviest sets recorded across exercises</p>
          </div>
        </div>
        <div class="pr-grid">${prCards}</div>
      </div>
    </section>
  `;
}

// =========================================================================
// 5. WEIGHT TRACKER VIEW (Simple — No Body Fat % or Notes Clutter)
// =========================================================================
export function renderWeightView(state) {
  const unit = state.calibration.unit || 'kg';
  const wm = computeWeightMetrics(state);

  const historyRows = [...wm.entries]
    .reverse()
    .map((entry, idx, arr) => {
      const prev = arr[idx + 1];
      const delta = prev ? Number(fromKg(entry.weightKg - prev.weightKg, unit).toFixed(1)) : null;
      return `
        <tr>
          <td><strong>${formatNiceDate(entry.date)}</strong> <span class="muted-meta">${entry.date}</span></td>
          <td class="mono-val">${dispWeight(entry.weightKg, unit, 1)}</td>
          <td>${
            delta === null
              ? '<span class="muted-meta">Start</span>'
              : `<span class="delta-pill ${delta <= 0 ? 'down' : 'up'}">${delta > 0 ? '+' : ''}${delta} ${unit}</span>`
          }</td>
          <td class="text-right">
            <button class="icon-btn xs danger" data-action="delete-weight" data-id="${entry.id}" title="Delete">✕</button>
          </td>
        </tr>
      `;
    })
    .join('');

  return `
    <section class="view-section">
      <div class="view-header">
        <div>
          <div class="eyebrow">BODY WEIGHT · AUTO-SYNCED TO CALORIES</div>
          <h1 class="view-title">Weight Tracker</h1>
        </div>
        <div class="header-actions">
          <div class="segmented-control">
            <button class="seg-btn ${unit === 'kg' ? 'active' : ''}" data-action="set-unit" data-unit="kg">kg</button>
            <button class="seg-btn ${unit === 'lbs' ? 'active' : ''}" data-action="set-unit" data-unit="lbs">lbs</button>
          </div>
        </div>
      </div>

      <div class="kpi-grid-4">
        <div class="glass-card kpi-card accent-emerald">
          <div class="kpi-top"><span class="kpi-label">Current Weight</span><span class="kpi-badge emerald">Live Synced</span></div>
          <div class="kpi-val">${wm.current ? dispWeight(wm.currentKg, unit, 1) : '—'}</div>
          <div class="kpi-sub">${wm.current ? `Logged ${formatNiceDate(wm.current.date)}` : 'Log your first weigh-in below'}</div>
        </div>

        <div class="glass-card kpi-card accent-lime">
          <div class="kpi-top"><span class="kpi-label">Goal Weight</span><span class="kpi-badge lime">${wm.goalPct}%</span></div>
          <div class="kpi-val">${dispWeight(wm.targetKg, unit, 1)}</div>
          <div class="kpi-sub">${wm.current ? `${Math.abs(fromKg(wm.remainingKg, unit)).toFixed(1)} ${unit} ${wm.remainingKg > 0 ? 'to go' : wm.remainingKg < 0 ? 'to gain' : 'at goal!'}` : 'Set your target weight'}</div>
        </div>

        <div class="glass-card kpi-card accent-cyan">
          <div class="kpi-top"><span class="kpi-label">7-Day / 30-Day Change</span></div>
          <div class="kpi-val">${wm.delta7 > 0 ? '+' : ''}${fromKg(wm.delta7, unit).toFixed(1)} <small>${unit} (7d)</small></div>
          <div class="kpi-sub">30d: ${wm.delta30 > 0 ? '+' : ''}${fromKg(wm.delta30, unit).toFixed(1)} ${unit} · Total: ${wm.deltaAll > 0 ? '+' : ''}${fromKg(wm.deltaAll, unit).toFixed(1)} ${unit}</div>
        </div>

        <div class="glass-card kpi-card accent-violet">
          <div class="kpi-top"><span class="kpi-label">Real BMI</span><span class="kpi-badge" style="color:${wm.bmiColor};background:${wm.bmiColor}1A">${wm.bmiLabel}</span></div>
          <div class="kpi-val">${wm.bmi}</div>
          <div class="kpi-sub">Height: ${state.calibration.heightCm} cm (${cmToFeetInches(state.calibration.heightCm)}) · BMR: ${calculateBMR(state.calibration)}</div>
        </div>
      </div>

      <div class="weight-main-grid">
        <div class="glass-card">
          <div class="card-head">
            <div>
              <h3>Weight Trajectory</h3>
              <p class="card-sub">Progress curve with target benchmark</p>
            </div>
          </div>
          <div class="chart-wrap">
            ${renderWeightTrendChartSVG(wm, unit)}
          </div>
        </div>

        <div class="glass-card">
          <div class="card-head">
            <div>
              <h3>Quick Weigh-In</h3>
              <p class="card-sub">Automatically updates your calorie calibration</p>
            </div>
          </div>

          <form id="weight-log-form" class="stacked-form">
            <div class="form-grid-2">
              <label class="form-field">
                <span>Date</span>
                <input type="date" name="date" value="${todayISO()}" required />
              </label>
              <label class="form-field">
                <span>Weight (${unit})</span>
                <input type="number" name="weight" step="0.1" min="25" max="400" value="${wm.current ? fromKg(wm.currentKg, unit).toFixed(1) : ''}" placeholder="75.0" required />
              </label>
            </div>
            <button type="submit" class="primary-btn full">⚖ Save Weight</button>
          </form>

          <div class="divider-h"></div>

          <form id="weight-goal-form" class="stacked-form">
            <div class="form-grid-3">
              <label class="form-field">
                <span>Height (cm) · ${cmToFeetInches(state.calibration.heightCm)}</span>
                <input type="number" name="heightCm" step="1" min="100" max="240" inputmode="numeric" value="${state.calibration.heightCm}" required />
              </label>
              <label class="form-field">
                <span>Start (${unit})</span>
                <input type="number" name="startWeight" step="0.1" inputmode="decimal" value="${fromKg(wm.startKg, unit).toFixed(1)}" />
              </label>
              <label class="form-field">
                <span>Goal (${unit})</span>
                <input type="number" name="targetWeight" step="0.1" inputmode="decimal" value="${fromKg(wm.targetKg, unit).toFixed(1)}" />
              </label>
            </div>
            <button type="submit" class="ghost-btn full sm">Save Height & Weight Target</button>
          </form>
        </div>
      </div>

      <div class="glass-card">
        <div class="card-head">
          <div>
            <h3>Weigh-In History</h3>
            <p class="card-sub">${wm.entries.length} recorded entries</p>
          </div>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Weight</th>
                <th>Change</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${historyRows || `<tr><td colspan="4" class="empty-td">No weigh-ins yet. Log your weight above to start tracking!</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `;
}

// =========================================================================
// 6. APPLE HEALTH SYNC & CALIBRATION VIEW
// =========================================================================
export function renderCalibrationView(state) {
  const cal = state.calibration;
  const goals = state.goals;
  const unit = cal.unit || 'kg';
  const bmr = calculateBMR(cal);
  const cloud = store.getCloudStatus();
  const savedPin = store.getSyncPin();
  const origin = typeof window !== 'undefined' && window.location?.origin && window.location.origin !== 'null'
    ? window.location.origin
    : 'https://your-app.vercel.app';
  const pinPlaceholder = savedPin || 'YOUR_SYNC_PIN';
  const tzParam = encodeURIComponent(cal.timezone || 'Asia/Kolkata');
  const syncTemplateUrl = cloud.mode === 'synced'
    ? `${origin}/api/steps?key=${pinPlaceholder}&tz=${tzParam}&steps=[Steps]`
    : `${origin}/?steps=[Steps]&source=apple_health`;

  const cloudBadgeColor = cloud.mode === 'synced' ? '#C8FF2E' : cloud.mode === 'auth_required' ? '#F59E0B' : '#00E5FF';
  const cloudBadgeLabel = cloud.mode === 'synced' ? '☁ CLOUD SYNCED' : cloud.mode === 'auth_required' ? 'PIN NEEDED' : 'LOCAL ONLY';

  return `
    <section class="view-section">
      <div class="view-header">
        <div>
          <div class="eyebrow">FREE CLOUD SYNC · APPLE HEALTH · WEARABLE CALIBRATION</div>
          <h1 class="view-title">Sync & Calibration</h1>
        </div>
      </div>

      <!-- FREE VERCEL + UPSTASH REDIS CLOUD SYNC CARD -->
      <div class="glass-card cloud-sync-card">
        <div class="card-head">
          <div>
            <h3>☁ Free Cross-Device Cloud Sync (iPhone ↔ Mac)</h3>
            <p class="card-sub">${esc(cloud.message)} · 100% Free forever via Vercel Storage (Upstash Redis Free Tier)</p>
          </div>
          <span class="status-pill" style="color:${cloudBadgeColor};border-color:${cloudBadgeColor}55;background:${cloudBadgeColor}14">${cloudBadgeLabel}</span>
        </div>

        <div class="cloud-sync-layout">
          <form id="cloud-pin-form" class="stacked-form">
            <label class="form-field">
              <span>Your Personal Sync PIN (matches <code>SYNC_SECRET</code> in Vercel)</span>
              <div class="quick-inline-row">
                <input type="text" name="syncPin" value="${esc(savedPin)}" placeholder="e.g. my-iron-2026" autocomplete="off" />
                <button type="submit" class="primary-btn sm">Save & Sync Now</button>
              </div>
            </label>
          </form>

          <div class="cloud-steps-mini">
            <div><strong>How to enable (2 mins, \$0):</strong></div>
            <div>1. Deploy this repo on <strong>Vercel</strong> → Open project → <strong>Storage</strong> → Create <strong>Upstash Redis (Free)</strong>.</div>
            <div>2. In Vercel <strong>Settings → Environment Variables</strong>, add <code>SYNC_SECRET</code> = your chosen PIN, then Redeploy.</div>
            <div>3. Enter that same PIN here on your iPhone & Mac — everything auto-syncs + Apple Health syncs silently!</div>
          </div>
        </div>
      </div>

      <!-- APPLE HEALTH SHORTCUT SYNC BRIDGE -->
      <div class="glass-card health-sync-card">
        <div class="card-head">
          <div>
            <h3>🍎 Apple Health Automatic Step Sync (iPhone Shortcut)</h3>
            <p class="card-sub">${cloud.mode === 'synced' ? 'Cloud Sync is active — your iPhone Shortcut can push steps SILENTLY in the background via Get Contents of URL!' : 'Works locally via Open URL right now, or silently in the background once Cloud Sync is connected!'}</p>
          </div>
          <span class="status-pill" style="color:#C8FF2E;border-color:#C8FF2E55;background:#C8FF2E14">READY</span>
        </div>

        <div class="sync-steps-grid">
          <div class="sync-step">
            <span class="step-num cal">1</span>
            <div><strong>Add to Home Screen</strong><p>Deploy on Vercel, open in iPhone Safari, tap Share → <em>Add to Home Screen</em>.</p></div>
          </div>
          <div class="sync-step">
            <span class="step-num cal">2</span>
            <div><strong>Create iOS Shortcut</strong><p>Open Apple <strong>Shortcuts</strong> → New Shortcut → Add action <em>Find Health Samples</em> (Type: <strong>Steps</strong>, Start Date: <strong>is Today</strong>).</p></div>
          </div>
          <div class="sync-step">
            <span class="step-num cal">3</span>
            <div><strong>Calculate Sum + Open URL</strong><p>Add <em>Calculate Statistics → Sum</em> on Health Samples, then add <em>Open URL</em> using the sync URL below (replace <code>[Steps]</code> with the Sum variable).</p></div>
          </div>
          <div class="sync-step">
            <span class="step-num cal">4</span>
            <div><strong>Optional: Nightly Automation</strong><p>In Shortcuts → <em>Automation</em>, run it daily at 9 PM — or tap it anytime to push Apple Health steps (& optional <code>&amp;weight=75.2</code>) straight into IRONPULSE!</p></div>
          </div>
        </div>

        <div class="sync-url-box mt-12">
          <code id="sync-url-code">${esc(syncTemplateUrl)}</code>
          <div class="sync-url-actions">
            <button class="ghost-btn sm" data-action="copy-sync-url">Copy Sync URL</button>
            <button class="primary-btn sm" data-action="run-ios-shortcut">↻ Run iOS Shortcut Now</button>
          </div>
        </div>
        <form id="shortcut-name-form" class="quick-inline-row mt-12">
          <input type="text" name="shortcutName" value="${esc(cal.shortcutName || 'Sync IronPulse Steps')}" placeholder="Shortcut Name (e.g. Sync IronPulse Steps)" aria-label="Apple Shortcut Name" />
          <button type="submit" class="ghost-btn sm">Save Name</button>
        </form>
        <p class="muted-meta mt-6">Tapping <strong>↻ Sync Health</strong> on your Dashboard launches your Apple Shortcut directly and auto-refreshes steps when you return.</p>
      </div>

      <div class="calibration-grid">
        <!-- SIMPLE PROFILE CALIBRATION -->
        <div class="glass-card">
          <div class="card-head">
            <div>
              <h3>Body & Calorie Calibration</h3>
              <p class="card-sub">Only real-world basics — no lab measurements needed</p>
            </div>
            <span class="status-pill" style="color:#00E5FF;border-color:#00E5FF44;background:#00E5FF14">BMR: ${bmr} kcal</span>
          </div>

          <form id="calibration-form" class="stacked-form">
            <div class="form-grid-2">
              <label class="form-field">
                <span>Body Weight (${unit})</span>
                <input type="number" step="0.1" name="weight" value="${fromKg(cal.weightKg, unit).toFixed(1)}" />
              </label>
              <label class="form-field">
                <span>Height (cm)</span>
                <input type="number" step="1" name="heightCm" value="${cal.heightCm}" />
              </label>
              <label class="form-field">
                <span>Age</span>
                <input type="number" step="1" name="age" value="${cal.age}" />
              </label>
              <label class="form-field">
                <span>Sex (for BMR)</span>
                <select name="sex">
                  <option value="male" ${cal.sex === 'male' ? 'selected' : ''}>Male</option>
                  <option value="female" ${cal.sex === 'female' ? 'selected' : ''}>Female</option>
                  <option value="other" ${cal.sex === 'other' ? 'selected' : ''}>Neutral Avg</option>
                </select>
              </label>
            </div>

            <div class="slider-card">
              <label class="form-field">
                <span>Watch Calibration Factor: <strong id="cal-factor-val">${Number(cal.personalFactor).toFixed(2)}×</strong></span>
                <input type="range" min="0.70" max="1.40" step="0.01" name="personalFactor" value="${cal.personalFactor}" class="neon-slider" />
                <small class="muted-meta">Matches our stepwise math to your Apple Watch or Pebble readings.</small>
              </label>

              <label class="form-field mt-12">
                <span>Trainer Session Boost: <strong id="cal-trainer-val">+${cal.trainerBoostPct}%</strong></span>
                <input type="range" min="0" max="20" step="1" name="trainerBoostPct" value="${cal.trainerBoostPct}" class="neon-slider" />
                <small class="muted-meta">Higher pacing & tighter rest on Trainer days (set 0% to disable).</small>
              </label>

              <label class="checkbox-row mt-12">
                <input type="checkbox" name="includeEpoc" ${cal.includeEpoc ? 'checked' : ''} />
                <span>Include post-workout Afterburn (EPOC) in totals</span>
              </label>
            </div>

            <button type="submit" class="primary-btn">Save Calibration</button>
          </form>
        </div>

        <!-- WATCH WIZARD + GOALS + BACKUP -->
        <div class="cal-right-col">
          <div class="glass-card">
            <div class="card-head">
              <div>
                <h3>⌚ Apple Watch / Pebble Auto-Calibrator</h3>
                <p class="card-sub">Compare one workout to auto-tune your exact multiplier</p>
              </div>
            </div>
            <form id="watch-wizard-form" class="stacked-form">
              <div class="form-grid-2">
                <label class="form-field">
                  <span>IronPulse Estimate (kcal)</span>
                  <input type="number" name="estimatedKcal" placeholder="e.g. 340" required />
                </label>
                <label class="form-field">
                  <span>Apple Watch Active (kcal)</span>
                  <input type="number" name="actualKcal" placeholder="e.g. 385" required />
                </label>
              </div>
              <button type="submit" class="ghost-btn">Auto-Calibrate Multiplier</button>
            </form>
          </div>

          <div class="glass-card">
            <div class="card-head">
              <div>
                <h3>Targets & Goals</h3>
                <p class="card-sub">Controls your Kinetic Rings & daily step bar</p>
              </div>
            </div>
            <form id="goals-form" class="stacked-form">
              <div class="form-grid-3">
                <label class="form-field"><span>Weekly Days</span><input type="number" name="weeklyDays" min="1" max="7" value="${goals.weeklyDays}" /></label>
                <label class="form-field"><span>Weekly kcal</span><input type="number" name="weeklyKcal" step="50" value="${goals.weeklyKcal}" /></label>
                <label class="form-field"><span>Weekly Sets</span><input type="number" name="weeklySets" value="${goals.weeklySets}" /></label>
                <label class="form-field"><span>Monthly Days</span><input type="number" name="monthlyDays" min="1" max="31" value="${goals.monthlyDays}" /></label>
                <label class="form-field"><span>Monthly kcal</span><input type="number" name="monthlyKcal" step="100" value="${goals.monthlyKcal}" /></label>
                <label class="form-field"><span>Daily Steps</span><input type="number" name="dailySteps" step="500" value="${goals.dailySteps || 8000}" /></label>
              </div>
              <button type="submit" class="ghost-btn">Save Goals</button>
            </form>
          </div>

          <div class="glass-card">
            <div class="card-head">
              <div>
                <h3>Backup & Portability</h3>
                <p class="card-sub">Stored locally on your device — export JSON anytime</p>
              </div>
            </div>
            <div class="data-btn-grid">
              <button class="ghost-btn" data-action="export-json">⬇ Export JSON</button>
              <label class="ghost-btn file-btn">
                ⬆ Import JSON
                <input type="file" accept="application/json" id="import-json-input" hidden />
              </label>
              <button class="ghost-btn danger span-2" data-action="clear-all-data">✕ Reset All Data</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

// =========================================================================
// WORKOUT DETAIL MODAL
// =========================================================================
export function renderWorkoutModal(state, workoutId) {
  const workout = state.workouts.find(w => w.id === workoutId);
  if (!workout) return '';
  const unit = state.calibration.unit || 'kg';
  const calc = calculateWorkoutCalories(workout, state.calibration, state.customExercises);

  return `
    <div class="modal-backdrop" data-action="close-modal">
      <div class="modal-panel glass-card" onclick="event.stopPropagation()">
        <div class="modal-head">
          <div>
            <div class="eyebrow">${formatNiceDate(workout.date)} · ~${calc.estDurationMin} MIN</div>
            <h2>${esc(workout.title || 'Workout')}</h2>
            <div class="mt-6">${renderModeBadge(workout.mode)}</div>
          </div>
          <div class="modal-head-actions">
            <button class="ghost-btn sm" data-action="edit-workout" data-id="${workout.id}">✎ Edit</button>
            <button class="icon-btn" data-action="close-modal">✕</button>
          </div>
        </div>
        ${renderStepwiseLedgerHTML(calc, unit, false)}
      </div>
    </div>
  `;
}
