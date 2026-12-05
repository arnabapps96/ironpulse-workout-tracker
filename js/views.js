/**
 * UI View Renderers for IRONPULSE Workout Tracker
 * Views: dashboard | calendar | logger | analytics | weight | calibration
 */

import {
  GYM_CATEGORIES,
  CARDIO_INTENSITIES,
  getAllGymExercises,
  getAllCardioTypes,
  getCategoryMeta,
  getIntensityMeta,
} from './catalog.js';
import {
  calculateBMR,
  calculateWorkoutCalories,
  fromKg,
} from './calorieEngine.js';
import {
  computePeriodMetrics,
  computeStreaks,
  computePersonalRecords,
  computeWeightMetrics,
  formatNiceDate,
  todayISO,
  formatISO,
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
} from './charts.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function dispWeight(kg, unit, dec = 1) {
  return `${Number(fromKg(kg, unit).toFixed(dec))} ${unit}`;
}

function dispVolume(kg, unit) {
  const val = Math.round(fromKg(kg, unit));
  if (val >= 1000) return `${(val / 1000).toFixed(1)}k ${unit}`;
  return `${val.toLocaleString()} ${unit}`;
}

function renderModeBadge(mode, trainerName = '') {
  if (mode === 'trainer') {
    const label = trainerName ? `Trainer · ${esc(trainerName)}` : 'Trainer Enabled';
    return `<span class="mode-badge mode-trainer"><span class="mode-dot"></span>${label}</span>`;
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
 * Shared Stepwise Calorie Breakdown Ledger (used in Logger & Day/Workout Inspector)
 */
export function renderStepwiseLedgerHTML(calc, unit = 'kg', compact = false) {
  const total = Math.max(1, calc.grandTotalExact);
  const strPct = Math.round(((calc.strengthActiveKcal + calc.strengthMechanicalKcal) / total) * 100);
  const carPct = Math.round((calc.cardioBaseKcal / total) * 100);
  const epocPct = Math.max(0, 100 - strPct - carPct);

  const gymSteps = calc.gymBreakdowns
    .map((ex, idx) => {
      const cat = getCategoryMeta(ex.category);
      const setRows = ex.sets
        .map(
          s => `
          <div class="step-set-row">
            <span class="step-set-id">Set ${s.setNumber}</span>
            <span class="step-set-spec">${s.reps} reps${ex.bodyweight ? (s.weightKg > 0 ? ` + ${dispWeight(s.weightKg, unit, 1)}` : ' · BW') : ` × ${dispWeight(s.weightKg, unit, 1)}`}</span>
            <span class="step-set-detail" title="Time Under Tension + Mechanical Work + Recovery">
              ${s.activeKcal.toFixed(1)}<small>tut</small> + ${s.mechanicalKcal.toFixed(1)}<small>work</small> + ${s.recoveryKcal.toFixed(1)}<small>rec</small>
            </span>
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
              ? `<div class="step-epoc-row"><span>EPOC Afterburn (${ex.compound ? 'Compound 8.5%' : 'Isolation 4.5%'})</span><span>+${ex.epocKcal.toFixed(1)} kcal</span></div>`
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
              <span class="step-meta-pill">${c.durationMin} min · ${c.effectiveMet} MET</span>
            </div>
            <span class="step-subtotal cyan">${c.totalKcal.toFixed(1)} kcal</span>
          </div>
          <div class="step-set-row">
            <span class="step-set-id">Zone</span>
            <span class="step-set-spec">${esc(c.intensityLabel)}${c.distance ? ` · ${c.distance} ${c.unit}` : ''}</span>
            <span class="step-set-detail">${c.baseKcal.toFixed(1)} base${c.epocKcal > 0 ? ` + ${c.epocKcal.toFixed(1)} epoc` : ''}</span>
            <span class="step-set-kcal">${c.totalKcal.toFixed(1)} kcal</span>
          </div>
        </div>
      `;
    })
    .join('');

  const emptyState =
    !calc.gymBreakdowns.length && !calc.cardioBreakdowns.length
      ? `<div class="ledger-empty">Add gym exercises or cardio sessions to see live stepwise calorie calculations per set and rep.</div>`
      : '';

  return `
    <div class="stepwise-ledger ${compact ? 'compact' : ''}">
      <div class="ledger-hero">
        <div>
          <div class="ledger-eyebrow">CALIBRATED STEPWISE BURN</div>
          <div class="ledger-total-num">${calc.grandTotalKcal.toLocaleString()} <span>kcal</span></div>
        </div>
        <div class="ledger-mini-stats">
          <div><span>${calc.totalSets}</span><label>Sets</label></div>
          <div><span>${calc.totalReps}</span><label>Reps</label></div>
          <div><span>${calc.totalCardioMin}m</span><label>Cardio</label></div>
        </div>
      </div>

      <div class="burn-split-bar" title="Strength ${strPct}% · Cardio ${carPct}% · EPOC ${epocPct}%">
        <div style="width:${strPct}%;background:#C8FF2E"></div>
        <div style="width:${carPct}%;background:#00E5FF"></div>
        <div style="width:${epocPct}%;background:#FF5A36"></div>
      </div>
      <div class="burn-split-legend">
        <span><i style="background:#C8FF2E"></i>Strength ${Math.round(calc.strengthActiveKcal + calc.strengthMechanicalKcal)} kcal</span>
        <span><i style="background:#00E5FF"></i>Cardio ${Math.round(calc.cardioBaseKcal)} kcal</span>
        <span><i style="background:#FF5A36"></i>EPOC ${Math.round(calc.totalEpocKcal)} kcal</span>
      </div>

      <div class="calibration-step-chip">
        <span class="step-num cal">STEP 0 · CALIBRATION</span>
        <span>${dispWeight(calc.calibrationSnapshot.weightKg, unit, 1)} · BMR ${calc.bmr} · Factor ${calc.calibrationSnapshot.personalFactor.toFixed(2)}×${calc.calibrationSnapshot.trainerBoostApplied ? ` · Trainer +${calc.calibrationSnapshot.trainerBoostApplied}%` : ''} · RPE ${calc.calibrationSnapshot.rpe}/10</span>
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

  const trainerTotal = metrics.trainerStats.count + metrics.selfStats.count;
  const trainerPct = trainerTotal ? Math.round((metrics.trainerStats.count / trainerTotal) * 100) : 50;
  const selfPct = trainerTotal ? 100 - trainerPct : 50;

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
                <span>${esc(w.title || 'Workout Session')}</span>
                ${renderModeBadge(w.mode, w.trainerName)}
              </div>
              <div class="workout-row-sub">
                ${cats.slice(0, 4).map(c => `<span class="mini-tag">${esc(c)}</span>`).join('')}
                <span class="muted-meta">${calc.totalSets} sets · ${calc.totalReps} reps${calc.totalCardioMin ? ` · ${calc.totalCardioMin}m cardio` : ''}</span>
              </div>
            </div>
          </div>
          <div class="workout-row-right">
            <div class="kcal-pill">🔥 ${calc.grandTotalKcal} <span>kcal</span></div>
            <button class="icon-btn sm" data-action="edit-workout" data-id="${w.id}" title="Edit workout">✎</button>
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <section class="view-section">
      <div class="view-header">
        <div>
          <div class="eyebrow">COMMAND CENTER · ${ui.period.toUpperCase()} TELEMETRY</div>
          <h1 class="view-title">Athletic Status & Pulse</h1>
        </div>
        <div class="header-actions">
          ${renderPeriodControls(ui, metrics.range.label)}
          <button class="primary-btn" data-action="open-logger">
            <span>+</span> Log Workout
          </button>
        </div>
      </div>

      ${
        state.isDemo
          ? `<div class="demo-banner">
              <div><strong>Demo Telemetry Loaded:</strong> Explore 4 weeks of Trainer & Self workouts, muscle heatmaps, and stepwise calorie logs.</div>
              <div class="demo-banner-actions">
                <button class="ghost-btn sm" data-action="clear-all-data">Start Fresh (Clear Demo)</button>
              </div>
            </div>`
          : ''
      }

      <!-- TOP STATUS STRIP -->
      <div class="kpi-grid-4">
        <div class="glass-card kpi-card accent-coral">
          <div class="kpi-top">
            <span class="kpi-label">${ui.period === 'weekly' ? 'Weekly' : 'Monthly'} Burn</span>
            <span class="kpi-badge coral">${metrics.goals.kcalPct}% of goal</span>
          </div>
          <div class="kpi-val">${metrics.totalKcal.toLocaleString()} <small>kcal</small></div>
          <div class="kpi-sub">Strength ${metrics.strengthKcal} · Cardio ${metrics.cardioKcal} · EPOC ${metrics.epocKcal}</div>
        </div>

        <div class="glass-card kpi-card accent-lime">
          <div class="kpi-top">
            <span class="kpi-label">Active Workout Days</span>
            <span class="kpi-badge lime">Target ${metrics.goals.targetDays}d</span>
          </div>
          <div class="kpi-val">${metrics.activeDays} <small>/ ${metrics.totalDaysInPeriod} days</small></div>
          <div class="kpi-sub">${metrics.trainerStats.count} Trainer · ${metrics.selfStats.count} Self sessions</div>
        </div>

        <div class="glass-card kpi-card accent-cyan">
          <div class="kpi-top">
            <span class="kpi-label">Total Sets & Volume</span>
            <span class="kpi-badge cyan">${metrics.totalReps.toLocaleString()} reps</span>
          </div>
          <div class="kpi-val">${metrics.totalSets} <small>sets</small></div>
          <div class="kpi-sub">Moved ${dispVolume(metrics.totalVolumeKg, unit)} · ${metrics.totalCardioMin}m cardio</div>
        </div>

        <div class="glass-card kpi-card accent-violet">
          <div class="kpi-top">
            <span class="kpi-label">Momentum Streak</span>
            <span class="kpi-badge violet">${streaks.activeWeeksStreak} wk streak</span>
          </div>
          <div class="kpi-val">🔥 ${streaks.momentumSessions} <small>sessions</small></div>
          <div class="kpi-sub">${streaks.daysSinceLast === 0 ? 'Trained today — unstoppable!' : `Last trained ${streaks.daysSinceLast}d ago`}</div>
        </div>
      </div>

      <!-- HERO VISUALS ROW -->
      <div class="dashboard-hero-grid">
        <div class="glass-card rings-card">
          <div class="card-head">
            <div>
              <h3>Kinetic Status Rings</h3>
              <p class="card-sub">${metrics.statusTier.label} · ${ui.period === 'weekly' ? '7-Day' : 'Monthly'} Readiness</p>
            </div>
            <span class="status-pill" style="color:${metrics.statusTier.color};border-color:${metrics.statusTier.color}44;background:${metrics.statusTier.color}14">${metrics.statusTier.badge}</span>
          </div>
          <div class="rings-layout">
            ${renderKineticRingsSVG(metrics)}
            <div class="rings-legend">
              <div class="ring-metric">
                <span class="ring-dot" style="background:#FF5A36"></span>
                <div>
                  <div class="ring-m-label">Calories Burnt</div>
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
              <p class="card-sub">Stepwise Strength + Cardio + EPOC Afterburn (${ui.period})</p>
            </div>
            <div class="inline-legend">
              <span><i style="background:#C8FF2E"></i>Strength</span>
              <span><i style="background:#00E5FF"></i>Cardio</span>
              <span><i style="background:#FF5A36"></i>EPOC</span>
            </div>
          </div>
          <div class="chart-wrap">
            ${renderCalorieStackedChartSVG(metrics.dailySeries, ui.period)}
          </div>
        </div>
      </div>

      <!-- SECOND ROW: MUSCLE HEATMAP + TRAINER/SELF + WEIGHT SNAPSHOT -->
      <div class="dashboard-mid-grid">
        <div class="glass-card">
          <div class="card-head">
            <div>
              <h3>Anatomical Muscle Heatmap</h3>
              <p class="card-sub">Live thermal load by muscle group (${ui.period})</p>
            </div>
            <button class="ghost-btn sm" data-action="nav" data-view="analytics">Deep Radar →</button>
          </div>
          ${renderMuscleHeatmapSVG(metrics.muscleSets)}
        </div>

        <div class="glass-card split-weight-col">
          <div class="trainer-self-box">
            <div class="card-head">
              <div>
                <h3>Trainer Enabled vs Self</h3>
                <p class="card-sub">Coaching impact comparison</p>
              </div>
            </div>
            <div class="dual-beam-bar">
              <div class="beam-trainer" style="width:${trainerPct}%"></div>
              <div class="beam-self" style="width:${selfPct}%"></div>
            </div>
            <div class="dual-beam-labels">
              <span class="cyan-text"><strong>${trainerPct}%</strong> Trainer (${metrics.trainerStats.count})</span>
              <span class="lime-text"><strong>${selfPct}%</strong> Self (${metrics.selfStats.count})</span>
            </div>
            <div class="vs-mini-grid">
              <div class="vs-cell trainer">
                <div class="vs-k">Avg Burn (Trainer)</div>
                <div class="vs-v">${metrics.trainerStats.avgKcal} <small>kcal</small></div>
                <div class="vs-s">RPE ${metrics.trainerStats.avgRpe || '—'} · Vol ${dispVolume(metrics.trainerStats.avgVolumeKg, unit)}</div>
              </div>
              <div class="vs-cell self">
                <div class="vs-k">Avg Burn (Self)</div>
                <div class="vs-v">${metrics.selfStats.avgKcal} <small>kcal</small></div>
                <div class="vs-s">RPE ${metrics.selfStats.avgRpe || '—'} · Vol ${dispVolume(metrics.selfStats.avgVolumeKg, unit)}</div>
              </div>
            </div>
          </div>

          <div class="divider-h"></div>

          <div class="weight-mini-box">
            <div class="card-head">
              <div>
                <h3>Body Weight Sync</h3>
                <p class="card-sub">Feeds live into calorie calibration</p>
              </div>
              <button class="ghost-btn sm" data-action="nav" data-view="weight">Track →</button>
            </div>
            <div class="weight-mini-row">
              <div>
                <div class="weight-mini-num">${dispWeight(weightMetrics.currentKg, unit, 1)}</div>
                <div class="weight-mini-delta ${weightMetrics.delta30 <= 0 ? 'good' : 'warn'}">
                  ${weightMetrics.delta30 > 0 ? '+' : ''}${fromKg(weightMetrics.delta30, unit).toFixed(1)} ${unit} (30d) · Goal ${dispWeight(weightMetrics.targetKg, unit, 1)}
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
            <p class="card-sub">Click any session to inspect its full stepwise per-set calorie ledger</p>
          </div>
          <button class="ghost-btn sm" data-action="nav" data-view="calendar">Open Calendar →</button>
        </div>
        <div class="workouts-list">
          ${recentWorkouts || `<div class="empty-state">No workouts logged yet. Click <strong>+ Log Workout</strong> to start tracking!</div>`}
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
  const month = ui.calMonth; // 0-11
  const filter = ui.calFilter || 'all';

  const firstDay = new Date(year, month, 1, 12, 0, 0);
  const lastDay = new Date(year, month + 1, 0, 12, 0, 0);
  const monthLabel = firstDay.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const daysInMonth = lastDay.getDate();
  const startOffset = (firstDay.getDay() + 6) % 7; // Mon=0

  // Enrich all workouts for this month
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

  const filteredMonthWorkouts = allMonthWorkouts.filter(matchesFilter);

  const byDate = new Map();
  filteredMonthWorkouts.forEach(w => {
    if (!byDate.has(w.date)) byDate.set(w.date, []);
    byDate.get(w.date).push(w);
  });

  const weightsByDate = new Map();
  state.weights.forEach(wt => weightsByDate.set(wt.date, wt));

  // Monthly KPI summary
  const activeDaysSet = new Set(allMonthWorkouts.map(w => w.date));
  const trainerDays = new Set(allMonthWorkouts.filter(w => w.mode === 'trainer').map(w => w.date)).size;
  const selfDays = new Set(allMonthWorkouts.filter(w => w.mode !== 'trainer').map(w => w.date)).size;
  const totalKcal = allMonthWorkouts.reduce((s, w) => s + w.calc.grandTotalKcal, 0);
  const totalSets = allMonthWorkouts.reduce((s, w) => s + w.calc.totalSets, 0);

  const todayStr = todayISO();
  const cells = [];
  for (let i = 0; i < startOffset; i++) {
    cells.push(`<div class="cal-cell empty"></div>`);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${monthPrefix}-${String(d).padStart(2, '0')}`;
    const dayWorkouts = byDate.get(iso) || [];
    const dayKcal = dayWorkouts.reduce((s, w) => s + w.calc.grandTotalKcal, 0);
    const hasTrainer = dayWorkouts.some(w => w.mode === 'trainer');
    const hasSelf = dayWorkouts.some(w => w.mode !== 'trainer');
    const hasGym = dayWorkouts.some(w => (w.gymExercises || []).length > 0);
    const hasCardio = dayWorkouts.some(w => (w.cardioExercises || []).length > 0);
    const dayWeight = weightsByDate.get(iso);

    const isToday = iso === todayStr;
    const isSelected = iso === ui.selectedDate;
    const heatOpacity = dayKcal > 0 ? Math.min(0.28, 0.08 + (dayKcal / 900) * 0.2) : 0;
    const heatBg = hasTrainer && !hasSelf
      ? `rgba(0, 229, 255, ${heatOpacity.toFixed(2)})`
      : hasSelf && !hasTrainer
        ? `rgba(200, 255, 46, ${heatOpacity.toFixed(2)})`
        : dayKcal > 0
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
          ${dayWeight ? `<span class="cal-wt-dot" title="Weight logged: ${dispWeight(dayWeight.weightKg, unit, 1)}">⚖</span>` : ''}
        </div>
        ${
          dayWorkouts.length
            ? `
            <div class="cal-cell-badges">
              ${hasTrainer ? `<span class="cal-pill trainer">TRN</span>` : ''}
              ${hasSelf ? `<span class="cal-pill self">SELF</span>` : ''}
            </div>
            <div class="cal-cell-kcal">${dayKcal} <span>kcal</span></div>
            <div class="cal-type-dots">
              ${hasGym ? `<i class="dot-gym" title="Gym Strength"></i>` : ''}
              ${hasCardio ? `<i class="dot-cardio" title="Cardio"></i>` : ''}
            </div>
          `
            : `<div class="cal-rest-label"></div>`
        }
      </button>
    `);
  }

  // Selected Day Inspector
  const selDate = ui.selectedDate || todayStr;
  const selWorkouts = state.workouts
    .filter(w => w.date === selDate)
    .map(w => ({ ...w, calc: calculateWorkoutCalories(w, state.calibration, state.customExercises) }));
  const selWeight = weightsByDate.get(selDate);

  const dayInspectorContent = selWorkouts.length
    ? selWorkouts
        .map(
          w => `
          <div class="inspector-workout-card">
            <div class="inspector-w-head">
              <div>
                <h4>${esc(w.title || 'Workout Session')}</h4>
                <div class="inspector-meta">
                  ${renderModeBadge(w.mode, w.trainerName)}
                  <span class="muted-meta">${w.durationMin || 45} min · RPE ${w.rpe || 7}/10</span>
                </div>
              </div>
              <div class="inspector-actions">
                <button class="icon-btn sm" data-action="edit-workout" data-id="${w.id}" title="Edit">✎</button>
                <button class="icon-btn sm" data-action="duplicate-workout" data-id="${w.id}" title="Duplicate to Today">⧉</button>
                <button class="icon-btn sm danger" data-action="delete-workout" data-id="${w.id}" title="Delete">✕</button>
              </div>
            </div>
            ${w.notes ? `<p class="inspector-notes">"${esc(w.notes)}"</p>` : ''}
            ${renderStepwiseLedgerHTML(w.calc, unit, true)}
          </div>
        `
        )
        .join('')
    : `
      <div class="inspector-empty">
        <div class="empty-icon">📅</div>
        <h4>Rest / Unlogged Day</h4>
        <p>No workouts recorded for ${formatNiceDate(selDate)}.</p>
        <button class="primary-btn" data-action="open-logger-date" data-date="${selDate}">+ Log Workout on This Day</button>
      </div>
    `;

  return `
    <section class="view-section">
      <div class="view-header">
        <div>
          <div class="eyebrow">TRAINING SCHEDULE · MONTHLY GRID</div>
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

      <!-- MONTHLY SUMMARY STRIP -->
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
                    ${f === 'all' ? 'All Sessions' : f === 'trainer' ? 'Trainer Enabled' : f === 'self' ? 'Self' : f === 'gym' ? 'Gym Strength' : 'Cardio'}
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
              <p class="card-sub">${selDate}${selWeight ? ` · ⚖ ${dispWeight(selWeight.weightKg, unit, 1)}` : ''}</p>
            </div>
            <button class="ghost-btn sm" data-action="open-logger-date" data-date="${selDate}">+ Add</button>
          </div>
          ${dayInspectorContent}
        </div>
      </div>
    </section>
  `;
}

// =========================================================================
// 3. WORKOUT LOGGER STUDIO VIEW
// =========================================================================
export function renderLoggerView(state, ui) {
  const unit = state.calibration.unit || 'kg';
  const draft = ui.draftWorkout;
  const calc = calculateWorkoutCalories(draft, state.calibration, state.customExercises);
  const allGym = getAllGymExercises(state.customExercises);
  const allCardio = getAllCardioTypes(state.customExercises);

  const selectedCat = ui.loggerCategory || 'all';
  const search = (ui.loggerSearch || '').toLowerCase().trim();

  const filteredGym = allGym.filter(e => {
    const catOk = selectedCat === 'all' || e.category === selectedCat;
    const qOk = !search || e.name.toLowerCase().includes(search) || e.category.toLowerCase().includes(search);
    return catOk && qOk;
  });

  // Render Gym Exercise Cards in Draft
  const gymCards = (draft.gymExercises || [])
    .map((item, exIdx) => {
      const breakdown = calc.gymBreakdowns[exIdx];
      const catMeta = getCategoryMeta(breakdown?.category || 'fullbody');
      const setRows = (item.sets || [])
        .map((s, setIdx) => {
          const setCalc = breakdown?.sets?.[setIdx];
          const dispW = Number(fromKg(s.weightKg || 0, unit).toFixed(1));
          return `
            <div class="set-input-row">
              <span class="set-index-badge">Set ${setIdx + 1}</span>
              <div class="input-with-unit">
                <input type="number" min="0" max="500" step="1" value="${s.reps}" data-draft-set-field="reps" data-ex-idx="${exIdx}" data-set-idx="${setIdx}" aria-label="Reps" />
                <span>reps</span>
              </div>
              <div class="input-with-unit">
                <input type="number" min="0" max="1000" step="0.5" value="${dispW}" data-draft-set-field="weight" data-ex-idx="${exIdx}" data-set-idx="${setIdx}" aria-label="Weight" />
                <span>${breakdown?.bodyweight ? `+${unit}` : unit}</span>
              </div>
              <div class="set-live-kcal" title="Active ${setCalc?.activeKcal || 0} + Mechanical ${setCalc?.mechanicalKcal || 0} + Recovery ${setCalc?.recoveryKcal || 0}">
                🔥 ${(setCalc?.totalKcal || 0).toFixed(1)} <small>kcal</small>
              </div>
              <button class="icon-btn xs danger" data-action="draft-remove-set" data-ex-idx="${exIdx}" data-set-idx="${setIdx}" title="Remove set">✕</button>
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
              ${breakdown?.bodyweight ? `<span class="bw-pill">Bodyweight</span>` : ''}
            </div>
            <div class="draft-ex-head-right">
              <span class="ex-total-kcal">${(breakdown?.totalKcal || 0).toFixed(1)} kcal</span>
              <button class="icon-btn xs danger" data-action="draft-remove-gym" data-ex-idx="${exIdx}" title="Remove exercise">✕</button>
            </div>
          </div>

          <div class="sets-table-wrap">
            ${setRows}
          </div>

          <div class="draft-ex-footer">
            <button class="ghost-btn xs" data-action="draft-add-set" data-ex-idx="${exIdx}">+ Add Set</button>
            <div class="quick-presets">
              <span>Quick sets:</span>
              <button class="tiny-btn" data-action="draft-preset-sets" data-ex-idx="${exIdx}" data-sets="3" data-reps="12">3×12</button>
              <button class="tiny-btn" data-action="draft-preset-sets" data-ex-idx="${exIdx}" data-sets="4" data-reps="10">4×10</button>
              <button class="tiny-btn" data-action="draft-preset-sets" data-ex-idx="${exIdx}" data-sets="4" data-reps="8">4×8</button>
              <button class="tiny-btn" data-action="draft-preset-sets" data-ex-idx="${exIdx}" data-sets="5" data-reps="5">5×5</button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  // Render Cardio Cards in Draft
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
              <button class="icon-btn xs danger" data-action="draft-remove-cardio" data-c-idx="${cIdx}" title="Remove cardio">✕</button>
            </div>
          </div>
          <div class="cardio-inputs-grid">
            <label class="field-mini">
              <span>Duration (min)</span>
              <input type="number" min="1" max="300" value="${item.durationMin}" data-draft-cardio-field="durationMin" data-c-idx="${cIdx}" />
            </label>
            <label class="field-mini">
              <span>Intensity Zone</span>
              <select data-draft-cardio-field="intensity" data-c-idx="${cIdx}">
                ${CARDIO_INTENSITIES.map(
                  z => `<option value="${z.id}" ${item.intensity === z.id ? 'selected' : ''}>${z.label}</option>`
                ).join('')}
              </select>
            </label>
            <label class="field-mini">
              <span>Distance / Output (${breakdown?.unit || 'km'})</span>
              <input type="number" min="0" step="0.1" value="${item.distance || 0}" data-draft-cardio-field="distance" data-c-idx="${cIdx}" />
            </label>
          </div>
        </div>
      `;
    })
    .join('');

  const rpeLabels = ['', 'Very Light', 'Light', 'Easy', 'Moderate', 'Challenging', 'Hard', 'Vigorous', 'Very Hard', 'Near Max', 'All Out'];

  return `
    <section class="view-section">
      <div class="view-header">
        <div>
          <div class="eyebrow">${draft.id ? 'EDITING SESSION' : 'WORKOUT STUDIO'} · LIVE STEPWISE CALCULATOR</div>
          <h1 class="view-title">${draft.id ? 'Edit Workout Session' : 'Log Workout & Calories'}</h1>
        </div>
        <div class="header-actions">
          <button class="ghost-btn" data-action="cancel-logger">Cancel</button>
          <button class="primary-btn" data-action="save-workout">✓ Save Workout (${calc.grandTotalKcal} kcal)</button>
        </div>
      </div>

      <div class="logger-grid">
        <!-- LEFT: BUILDER -->
        <div class="logger-builder-col">
          <!-- SESSION DETAILS + TRAINER/SELF TAG -->
          <div class="glass-card">
            <div class="card-head">
              <h3>1. Session Tag & Info</h3>
              <span class="card-sub">Tag Trainer Enabled vs Self</span>
            </div>

            <div class="mode-selector-grid">
              <button class="mode-choice-btn trainer ${draft.mode === 'trainer' ? 'active' : ''}" data-action="draft-set-mode" data-mode="trainer">
                <span class="mode-choice-icon">⚡</span>
                <div>
                  <strong>Trainer Enabled</strong>
                  <small>Coached session${state.calibration.trainerBoostPct ? ` (+${state.calibration.trainerBoostPct}% intensity boost)` : ''}</small>
                </div>
              </button>
              <button class="mode-choice-btn self ${draft.mode !== 'trainer' ? 'active' : ''}" data-action="draft-set-mode" data-mode="self">
                <span class="mode-choice-icon">🎯</span>
                <div>
                  <strong>Self Workout</strong>
                  <small>Independent solo training session</small>
                </div>
              </button>
            </div>

            <div class="form-grid-3 mt-14">
              <label class="form-field span-2">
                <span>Session Title</span>
                <input type="text" placeholder="e.g., Push Day + Incline Walk" value="${esc(draft.title)}" data-draft-field="title" />
              </label>
              <label class="form-field">
                <span>Date</span>
                <input type="date" value="${esc(draft.date)}" data-draft-field="date" />
              </label>
            </div>

            <div class="form-grid-3 mt-12">
              ${
                draft.mode === 'trainer'
                  ? `<label class="form-field">
                      <span>Trainer Name (optional)</span>
                      <input type="text" placeholder="e.g., Coach Vikram" value="${esc(draft.trainerName || '')}" data-draft-field="trainerName" />
                    </label>`
                  : ''
              }
              <label class="form-field">
                <span>Duration (mins)</span>
                <input type="number" min="5" max="360" value="${draft.durationMin || 60}" data-draft-field="durationMin" />
              </label>
              <label class="form-field ${draft.mode === 'trainer' ? '' : 'span-2'}">
                <span>Effort / RPE: <strong id="rpe-readout">${draft.rpe || 7}/10 — ${rpeLabels[draft.rpe || 7]}</strong></span>
                <input type="range" min="1" max="10" step="1" value="${draft.rpe || 7}" data-draft-field="rpe" class="neon-slider" />
              </label>
            </div>
          </div>

          <!-- GYM STRENGTH EXERCISES -->
          <div class="glass-card">
            <div class="card-head">
              <div>
                <h3>2. Gym Strength Exercises</h3>
                <p class="card-sub">Specify # of sets, reps per set & weight — live calorie calculation per set</p>
              </div>
              <button class="ghost-btn sm" data-action="toggle-custom-gym">+ Custom Exercise</button>
            </div>

            ${
              ui.showCustomGym
                ? `
                <div class="custom-creator-box">
                  <div class="form-grid-3">
                    <input type="text" id="custom-gym-name" placeholder="Exercise Name (e.g., Hack Squat)" />
                    <select id="custom-gym-cat">
                      ${GYM_CATEGORIES.map(c => `<option value="${c.id}">${c.label}</option>`).join('')}
                    </select>
                    <button class="primary-btn sm" data-action="create-custom-gym">Add to Catalog</button>
                  </div>
                </div>
              `
                : ''
            }

            <div class="catalog-picker">
              <div class="picker-top">
                <input type="search" class="picker-search" placeholder="Search 55+ gym exercises (Bench, Squat, Deadlift, Pull-Ups...)" value="${esc(ui.loggerSearch || '')}" data-action="logger-search" />
              </div>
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
              ${gymCards || `<div class="empty-mini">Select any gym exercise above to start adding sets & reps.</div>`}
            </div>
          </div>

          <!-- CARDIO TYPES -->
          <div class="glass-card">
            <div class="card-head">
              <div>
                <h3>3. Cardio Modalities</h3>
                <p class="card-sub">Add steady-state or HIIT cardio to your session</p>
              </div>
            </div>

            <div class="picker-chips-scroll cardio-chips">
              ${allCardio
                .map(
                  c => `<button class="add-ex-chip cardio" data-action="draft-add-cardio" data-cardio-id="${c.id}">
                    <span class="cat-dot" style="background:#00E5FF"></span>
                    ${esc(c.name)}
                    <span class="plus-tag">+</span>
                  </button>`
                )
                .join('')}
            </div>

            <div class="draft-list">
              ${cardioCards || `<div class="empty-mini">Optional: click any cardio type above to include cardio burn.</div>`}
            </div>
          </div>

          <!-- NOTES -->
          <div class="glass-card">
            <label class="form-field">
              <span>Workout Notes / Coaching Feedback</span>
              <textarea rows="2" placeholder="How did energy, form, and recovery feel?" data-draft-field="notes">${esc(draft.notes || '')}</textarea>
            </label>
          </div>
        </div>

        <!-- RIGHT: STICKY LIVE STEPWISE CALORIE BREAKDOWN -->
        <aside class="logger-sticky-col">
          <div class="glass-card ledger-card" id="live-stepwise-ledger-host">
            <div class="card-head">
              <div>
                <h3>Stepwise Calorie Engine</h3>
                <p class="card-sub">Live breakdown per set & rep</p>
              </div>
              <button class="ghost-btn xs" data-action="nav" data-view="calibration">Calibrate ⚙</button>
            </div>
            ${renderStepwiseLedgerHTML(calc, unit, false)}
          </div>
        </aside>
      </div>
    </section>
  `;
}

// =========================================================================
// 4. ANALYTICS VIEW (CRAZY VISUALS — WEEKLY & MONTHLY)
// =========================================================================
export function renderAnalyticsView(state, ui) {
  const unit = state.calibration.unit || 'kg';
  const metrics = computePeriodMetrics(state, ui.period, ui.periodOffset);
  const prs = computePersonalRecords(state);

  const maxAvgKcal = Math.max(metrics.trainerStats.avgKcal, metrics.selfStats.avgKcal, 1);
  const maxAvgVol = Math.max(metrics.trainerStats.avgVolumeKg, metrics.selfStats.avgVolumeKg, 1);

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
                ${pr.bodyweight ? `${pr.reps} <small>reps max</small>` : `${dispWeight(pr.maxWeightKg, unit, 1)} <small>× ${pr.reps}</small>`}
              </div>
              <div class="pr-foot">
                <span>${pr.bodyweight ? 'Bodyweight PR' : `Est. 1RM: ${dispWeight(pr.est1RM, unit, 0)}`}</span>
                <span>${formatNiceDate(pr.date)}</span>
              </div>
            </div>
          `;
        })
        .join('')
    : `<div class="empty-state">Log weighted gym sets to unlock your Personal Records Trophy Board.</div>`;

  return `
    <section class="view-section">
      <div class="view-header">
        <div>
          <div class="eyebrow">PERFORMANCE LAB · ${ui.period.toUpperCase()} DEEP METRICS</div>
          <h1 class="view-title">Visual Metrics & Status</h1>
        </div>
        <div class="header-actions">
          ${renderPeriodControls(ui, metrics.range.label)}
        </div>
      </div>

      <!-- STATUS BANNER -->
      <div class="glass-card analytics-status-banner">
        <div class="status-banner-left">
          <span class="status-pill lg" style="color:${metrics.statusTier.color};border-color:${metrics.statusTier.color}55;background:${metrics.statusTier.color}18">${metrics.statusTier.badge} · ${metrics.readinessScore}/100</span>
          <div>
            <h3>${metrics.statusTier.label}</h3>
            <p class="card-sub">${metrics.activeDays} active days · ${metrics.totalKcal.toLocaleString()} calibrated kcal · ${metrics.totalSets} sets (${metrics.totalReps.toLocaleString()} reps) · ${metrics.totalCardioMin} cardio mins</p>
          </div>
        </div>
        <div class="status-mini-pills">
          <div class="stat-chip"><span>${metrics.totalDurationMin}m</span><label>Time Under Training</label></div>
          <div class="stat-chip"><span>${dispVolume(metrics.totalVolumeKg, unit)}</span><label>Tonnage Lifted</label></div>
          <div class="stat-chip"><span>${metrics.workouts.length ? Math.round(metrics.totalKcal / metrics.workouts.length) : 0}</span><label>Avg kcal / Session</label></div>
        </div>
      </div>

      <!-- ROW 1: DONUT + STACKED DAILY BURN -->
      <div class="analytics-row-1">
        <div class="glass-card donut-card">
          <div class="card-head">
            <div>
              <h3>Calorie Composition</h3>
              <p class="card-sub">Strength vs Cardio vs EPOC</p>
            </div>
          </div>
          <div class="donut-center">
            ${renderCalorieCompositionDonutSVG(metrics.strengthKcal, metrics.cardioKcal, metrics.epocKcal)}
          </div>
          <div class="donut-stats-list">
            <div><span><i style="background:#C8FF2E"></i>Strength Lifting</span><strong>${metrics.strengthKcal.toLocaleString()} kcal</strong></div>
            <div><span><i style="background:#00E5FF"></i>Cardio Engine</span><strong>${metrics.cardioKcal.toLocaleString()} kcal</strong></div>
            <div><span><i style="background:#FF5A36"></i>EPOC Afterburn</span><strong>${metrics.epocKcal.toLocaleString()} kcal</strong></div>
          </div>
        </div>

        <div class="glass-card">
          <div class="card-head">
            <div>
              <h3>${ui.period === 'weekly' ? 'Weekly' : 'Monthly'} Daily Calorie Matrix</h3>
              <p class="card-sub">Hover any bar for exact Strength, Cardio, EPOC & Trainer/Self split</p>
            </div>
          </div>
          <div class="chart-wrap">
            ${renderCalorieStackedChartSVG(metrics.dailySeries, ui.period)}
          </div>
        </div>
      </div>

      <!-- ROW 2: RADAR + ANATOMICAL MUSCLE HEATMAP -->
      <div class="analytics-row-2">
        <div class="glass-card">
          <div class="card-head">
            <div>
              <h3>7-Axis Muscle & Cardio Radar</h3>
              <p class="card-sub">Symmetry & volume distribution (${ui.period})</p>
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
              <p class="card-sub">Front & back intensity based on effective sets</p>
            </div>
          </div>
          ${renderMuscleHeatmapSVG(metrics.muscleSets)}
        </div>
      </div>

      <!-- ROW 3: TRAINER VS SELF HEAD-TO-HEAD + 12-WEEK PULSE MATRIX -->
      <div class="analytics-row-2">
        <div class="glass-card">
          <div class="card-head">
            <div>
              <h3>Trainer Enabled vs Self Arena</h3>
              <p class="card-sub">Head-to-head output comparison (${ui.period})</p>
            </div>
          </div>
          <div class="arena-bars">
            <div class="arena-metric">
              <div class="arena-head"><span>Sessions Completed</span><span><strong>${metrics.trainerStats.count}</strong> Trainer vs <strong>${metrics.selfStats.count}</strong> Self</span></div>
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
              <div class="arena-head"><span>Avg Volume Lifted</span><span><strong class="cyan-text">${dispVolume(metrics.trainerStats.avgVolumeKg, unit)}</strong> vs <strong class="lime-text">${dispVolume(metrics.selfStats.avgVolumeKg, unit)}</strong></span></div>
              <div class="arena-dual-rows">
                <div class="arena-single"><div class="arena-bar cyan" style="width:${Math.round((metrics.trainerStats.avgVolumeKg / maxAvgVol) * 100)}%"></div></div>
                <div class="arena-single"><div class="arena-bar lime" style="width:${Math.round((metrics.selfStats.avgVolumeKg / maxAvgVol) * 100)}%"></div></div>
              </div>
            </div>

            <div class="arena-metric">
              <div class="arena-head"><span>Avg Intensity (RPE)</span><span><strong class="cyan-text">${metrics.trainerStats.avgRpe}/10</strong> vs <strong class="lime-text">${metrics.selfStats.avgRpe}/10</strong></span></div>
              <div class="arena-dual-rows">
                <div class="arena-single"><div class="arena-bar cyan" style="width:${Math.round((metrics.trainerStats.avgRpe / 10) * 100)}%"></div></div>
                <div class="arena-single"><div class="arena-bar lime" style="width:${Math.round((metrics.selfStats.avgRpe / 10) * 100)}%"></div></div>
              </div>
            </div>
          </div>
        </div>

        <div class="glass-card">
          <div class="card-head">
            <div>
              <h3>12-Week Athletic Pulse Matrix</h3>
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

      <!-- ROW 4: PR TROPHY BOARD -->
      <div class="glass-card">
        <div class="card-head">
          <div>
            <h3>Personal Records (PR) Trophy Board</h3>
            <p class="card-sub">Highest estimated 1RM & best working sets across all time</p>
          </div>
        </div>
        <div class="pr-grid">${prCards}</div>
      </div>
    </section>
  `;
}

// =========================================================================
// 5. WEIGHT TRACKING VIEW
// =========================================================================
export function renderWeightView(state, ui) {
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
              ? '<span class="muted-meta">Baseline</span>'
              : `<span class="delta-pill ${delta <= 0 ? 'down' : 'up'}">${delta > 0 ? '+' : ''}${delta} ${unit}</span>`
          }</td>
          <td class="mono-val">${entry.bodyFatPct ? `${entry.bodyFatPct}%` : '—'}</td>
          <td class="muted-meta">${esc(entry.note || '—')}</td>
          <td class="text-right">
            <button class="icon-btn xs danger" data-action="delete-weight" data-id="${entry.id}" title="Delete weigh-in">✕</button>
          </td>
        </tr>
      `;
    })
    .join('');

  return `
    <section class="view-section">
      <div class="view-header">
        <div>
          <div class="eyebrow">BODY COMPOSITION · AUTO-SYNCED TO CALORIE ENGINE</div>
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
          <div class="kpi-val">${dispWeight(wm.currentKg, unit, 1)}</div>
          <div class="kpi-sub">${wm.current ? `Logged ${formatNiceDate(wm.current.date)}` : 'Using calibration default'}</div>
        </div>

        <div class="glass-card kpi-card accent-lime">
          <div class="kpi-top"><span class="kpi-label">Goal Progress</span><span class="kpi-badge lime">${wm.goalPct}%</span></div>
          <div class="kpi-val">${dispWeight(wm.targetKg, unit, 1)}</div>
          <div class="kpi-sub">${Math.abs(fromKg(wm.remainingKg, unit)).toFixed(1)} ${unit} ${wm.remainingKg > 0 ? 'to lose' : wm.remainingKg < 0 ? 'to gain' : 'at goal!'}</div>
        </div>

        <div class="glass-card kpi-card accent-cyan">
          <div class="kpi-top"><span class="kpi-label">7-Day / 30-Day Trend</span></div>
          <div class="kpi-val">${wm.delta7 > 0 ? '+' : ''}${fromKg(wm.delta7, unit).toFixed(1)} <small>${unit} (7d)</small></div>
          <div class="kpi-sub">30-day: ${wm.delta30 > 0 ? '+' : ''}${fromKg(wm.delta30, unit).toFixed(1)} ${unit} · All-time: ${wm.deltaAll > 0 ? '+' : ''}${fromKg(wm.deltaAll, unit).toFixed(1)} ${unit}</div>
        </div>

        <div class="glass-card kpi-card accent-violet">
          <div class="kpi-top"><span class="kpi-label">Body Mass Index (BMI)</span><span class="kpi-badge" style="color:${wm.bmiColor};background:${wm.bmiColor}1A">${wm.bmiLabel}</span></div>
          <div class="kpi-val">${wm.bmi}</div>
          <div class="kpi-sub">Height: ${state.calibration.heightCm} cm · BMR: ${calculateBMR(state.calibration)} kcal</div>
        </div>
      </div>

      <div class="weight-main-grid">
        <div class="glass-card">
          <div class="card-head">
            <div>
              <h3>Weight Trajectory & Goal Band</h3>
              <p class="card-sub">Smooth progression curve with dashed target benchmark</p>
            </div>
          </div>
          <div class="chart-wrap">
            ${renderWeightTrendChartSVG(wm, unit)}
          </div>
        </div>

        <div class="glass-card">
          <div class="card-head">
            <div>
              <h3>Log Weigh-In</h3>
              <p class="card-sub">Automatically updates your calorie calibration weight</p>
            </div>
          </div>

          <form id="weight-log-form" class="stacked-form">
            <label class="form-field">
              <span>Date</span>
              <input type="date" name="date" value="${todayISO()}" required />
            </label>
            <div class="form-grid-2">
              <label class="form-field">
                <span>Weight (${unit})</span>
                <input type="number" name="weight" step="0.1" min="25" max="400" value="${fromKg(wm.currentKg, unit).toFixed(1)}" required />
              </label>
              <label class="form-field">
                <span>Body Fat % (opt.)</span>
                <input type="number" name="bodyFatPct" step="0.1" min="3" max="60" placeholder="e.g. 17.5" />
              </label>
            </div>
            <label class="form-field">
              <span>Note (optional)</span>
              <input type="text" name="note" placeholder="e.g., Morning fasted weigh-in" />
            </label>
            <button type="submit" class="primary-btn full">⚖ Save Weigh-In</button>
          </form>

          <div class="divider-h"></div>

          <form id="weight-goal-form" class="stacked-form">
            <div class="form-grid-2">
              <label class="form-field">
                <span>Start Weight (${unit})</span>
                <input type="number" name="startWeight" step="0.1" value="${fromKg(wm.startKg, unit).toFixed(1)}" />
              </label>
              <label class="form-field">
                <span>Goal Weight (${unit})</span>
                <input type="number" name="targetWeight" step="0.1" value="${fromKg(wm.targetKg, unit).toFixed(1)}" />
              </label>
            </div>
            <button type="submit" class="ghost-btn full sm">Update Weight Goal</button>
          </form>
        </div>
      </div>

      <div class="glass-card">
        <div class="card-head">
          <div>
            <h3>Weigh-In History</h3>
            <p class="card-sub">${wm.entries.length} recorded measurements</p>
          </div>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Weight</th>
                <th>Change</th>
                <th>Body Fat</th>
                <th>Note</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${historyRows || `<tr><td colspan="6" class="empty-td">No weigh-ins yet. Log your first entry above!</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `;
}

// =========================================================================
// 6. CALIBRATION & SETTINGS VIEW
// =========================================================================
export function renderCalibrationView(state) {
  const cal = state.calibration;
  const goals = state.goals;
  const unit = cal.unit || 'kg';
  const bmr = calculateBMR(cal);

  return `
    <section class="view-section">
      <div class="view-header">
        <div>
          <div class="eyebrow">METABOLIC ENGINE · ACCURACY & GOALS</div>
          <h1 class="view-title">Calorie Calibration & Data</h1>
        </div>
      </div>

      <div class="calibration-grid">
        <!-- BIOMETRIC & STEPWISE ENGINE -->
        <div class="glass-card">
          <div class="card-head">
            <div>
              <h3>Metabolic & Stepwise Calibration</h3>
              <p class="card-sub">Every set, rep, lift load & cardio minute uses these parameters</p>
            </div>
            <span class="status-pill" style="color:#00E5FF;border-color:#00E5FF44;background:#00E5FF14">BMR: ${bmr} kcal/day</span>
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
                <span>Age (years)</span>
                <input type="number" step="1" name="age" value="${cal.age}" />
              </label>
              <label class="form-field">
                <span>Biological Sex (for BMR)</span>
                <select name="sex">
                  <option value="male" ${cal.sex === 'male' ? 'selected' : ''}>Male</option>
                  <option value="female" ${cal.sex === 'female' ? 'selected' : ''}>Female</option>
                  <option value="other" ${cal.sex === 'other' ? 'selected' : ''}>Prefer Neutral Avg</option>
                </select>
              </label>
            </div>

            <div class="slider-card">
              <label class="form-field">
                <span>Personal Calibration Multiplier: <strong id="cal-factor-val">${Number(cal.personalFactor).toFixed(2)}×</strong></span>
                <input type="range" min="0.70" max="1.40" step="0.01" name="personalFactor" value="${cal.personalFactor}" class="neon-slider" />
                <small class="muted-meta">Fine-tune up or down to match your Apple Watch / Whoop / Garmin / chest strap.</small>
              </label>

              <label class="form-field mt-12">
                <span>Trainer Enabled Intensity Boost: <strong id="cal-trainer-val">+${cal.trainerBoostPct}%</strong></span>
                <input type="range" min="0" max="25" step="1" name="trainerBoostPct" value="${cal.trainerBoostPct}" class="neon-slider" />
                <small class="muted-meta">Accounts for coached pacing & tighter rest intervals during Trainer sessions (set 0% to disable).</small>
              </label>

              <div class="form-grid-2 mt-12">
                <label class="form-field">
                  <span>Avg Rep Tempo: <strong id="cal-tempo-val">${cal.secPerRep}s / rep</strong></span>
                  <input type="range" min="2.0" max="6.0" step="0.5" name="secPerRep" value="${cal.secPerRep}" class="neon-slider" />
                </label>
                <label class="form-field">
                  <span>Inter-set Active Recovery: <strong id="cal-rest-val">${cal.restMinPerSet} min</strong></span>
                  <input type="range" min="0.5" max="2.5" step="0.15" name="restMinPerSet" value="${cal.restMinPerSet}" class="neon-slider" />
                </label>
              </div>

              <label class="checkbox-row mt-12">
                <input type="checkbox" name="includeEpoc" ${cal.includeEpoc ? 'checked' : ''} />
                <span>Include EPOC Post-Exercise Afterburn (+8.5% compound lifts, +4.5% isolation, +1.5–11% cardio)</span>
              </label>
            </div>

            <button type="submit" class="primary-btn">Save Calibration Profile</button>
          </form>
        </div>

        <!-- SMART WATCH WIZARD + GOALS + BACKUP -->
        <div class="cal-right-col">
          <div class="glass-card">
            <div class="card-head">
              <div>
                <h3>⌚ Smart Watch Calibration Wizard</h3>
                <p class="card-sub">Auto-compute your exact personal multiplier from a real workout</p>
              </div>
            </div>
            <form id="watch-wizard-form" class="stacked-form">
              <div class="form-grid-2">
                <label class="form-field">
                  <span>IronPulse Estimated (kcal)</span>
                  <input type="number" name="estimatedKcal" placeholder="e.g. 420" required />
                </label>
                <label class="form-field">
                  <span>Your Watch / HR Strap (kcal)</span>
                  <input type="number" name="actualKcal" placeholder="e.g. 475" required />
                </label>
              </div>
              <button type="submit" class="ghost-btn">Auto-Calibrate Multiplier</button>
            </form>
          </div>

          <div class="glass-card">
            <div class="card-head">
              <div>
                <h3>Weekly & Monthly Ring Targets</h3>
                <p class="card-sub">Controls your Kinetic Status Rings & Readiness Score</p>
              </div>
            </div>
            <form id="goals-form" class="stacked-form">
              <div class="form-grid-3">
                <label class="form-field"><span>Weekly Days</span><input type="number" name="weeklyDays" min="1" max="7" value="${goals.weeklyDays}" /></label>
                <label class="form-field"><span>Weekly kcal</span><input type="number" name="weeklyKcal" step="50" value="${goals.weeklyKcal}" /></label>
                <label class="form-field"><span>Weekly Sets</span><input type="number" name="weeklySets" value="${goals.weeklySets}" /></label>
                <label class="form-field"><span>Monthly Days</span><input type="number" name="monthlyDays" min="1" max="31" value="${goals.monthlyDays}" /></label>
                <label class="form-field"><span>Monthly kcal</span><input type="number" name="monthlyKcal" step="100" value="${goals.monthlyKcal}" /></label>
                <label class="form-field"><span>Monthly Sets</span><input type="number" name="monthlySets" value="${goals.monthlySets}" /></label>
              </div>
              <button type="submit" class="ghost-btn">Save Goal Targets</button>
            </form>
          </div>

          <div class="glass-card">
            <div class="card-head">
              <div>
                <h3>Data Portability & Demo Controls</h3>
                <p class="card-sub">Stored locally in browser · Export anytime for backup</p>
              </div>
            </div>
            <div class="data-btn-grid">
              <button class="ghost-btn" data-action="export-json">⬇ Export JSON Backup</button>
              <label class="ghost-btn file-btn">
                ⬆ Import JSON Backup
                <input type="file" accept="application/json" id="import-json-input" hidden />
              </label>
              <button class="ghost-btn" data-action="load-demo-data">↺ Reload Demo Data</button>
              <button class="ghost-btn danger" data-action="clear-all-data">✕ Clear All Data</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

// =========================================================================
// WORKOUT DETAIL INSPECTOR MODAL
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
            <div class="eyebrow">${formatNiceDate(workout.date)} · ${workout.durationMin || 45} MIN · RPE ${workout.rpe || 7}/10</div>
            <h2>${esc(workout.title || 'Workout Session')}</h2>
            <div class="mt-6">${renderModeBadge(workout.mode, workout.trainerName)}</div>
          </div>
          <div class="modal-head-actions">
            <button class="ghost-btn sm" data-action="edit-workout" data-id="${workout.id}">✎ Edit</button>
            <button class="icon-btn" data-action="close-modal">✕</button>
          </div>
        </div>
        ${workout.notes ? `<p class="inspector-notes">"${esc(workout.notes)}"</p>` : ''}
        ${renderStepwiseLedgerHTML(calc, unit, false)}
      </div>
    </div>
  `;
}
