/**
 * IRONPULSE Main Application Controller
 * Handles routing, live zero-flicker stepwise calorie updates, floating SVG tooltips,
 * modal inspection, toast feedback, and store mutations.
 */

import { store, todayISO } from './store.js';
import { findGymExercise, findCardioType } from './catalog.js';
import { calculateWorkoutCalories, toKg, fromKg } from './calorieEngine.js';
import {
  renderDashboardView,
  renderCalendarView,
  renderLoggerView,
  renderAnalyticsView,
  renderWeightView,
  renderCalibrationView,
  renderWorkoutModal,
  renderStepwiseLedgerHTML,
} from './views.js';

const now = new Date();

const ui = {
  view: 'dashboard', // dashboard | calendar | logger | analytics | weight | calibration
  period: 'weekly', // weekly | monthly
  periodOffset: 0,
  calYear: now.getFullYear(),
  calMonth: now.getMonth(),
  calFilter: 'all',
  selectedDate: todayISO(),
  modalWorkoutId: null,
  loggerCategory: 'all',
  loggerSearch: '',
  showCustomGym: false,
  draftWorkout: createEmptyDraft(todayISO()),
};

function createEmptyDraft(date = todayISO()) {
  return {
    id: null,
    date,
    title: '',
    mode: 'self', // 'trainer' | 'self'
    trainerName: '',
    durationMin: 60,
    rpe: 7,
    notes: '',
    gymExercises: [],
    cardioExercises: [],
  };
}

// =========================================================================
// TOAST NOTIFICATIONS
// =========================================================================
function showToast(message, type = 'success') {
  const host = document.getElementById('toast-host');
  if (!host) return;
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.innerHTML = `<span class="toast-dot"></span><span>${message}</span>`;
  host.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 260);
  }, 3000);
}

// =========================================================================
// FLOATING INTERACTIVE TOOLTIP FOR ALL SVG CHARTS & HEATMAPS
// =========================================================================
function initTooltips() {
  const tip = document.getElementById('floating-tooltip');
  if (!tip) return;

  document.addEventListener('mousemove', e => {
    const target = e.target.closest('[data-tooltip]');
    if (!target) {
      tip.classList.remove('visible');
      return;
    }
    const text = target.getAttribute('data-tooltip');
    if (!text) return;
    tip.textContent = text;
    tip.classList.add('visible');
    const pad = 14;
    let left = e.clientX + pad;
    let top = e.clientY - 38;
    const rect = tip.getBoundingClientRect();
    if (left + rect.width > window.innerWidth - 12) {
      left = e.clientX - rect.width - pad;
    }
    if (top < 12) top = e.clientY + pad;
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  });

  document.addEventListener('mouseout', e => {
    if (e.target.closest && e.target.closest('[data-tooltip]')) {
      tip.classList.remove('visible');
    }
  });
}

// =========================================================================
// LIVE PARTIAL UPDATE FOR WORKOUT LOGGER (ZERO FOCUS LOSS!)
// =========================================================================
function refreshLoggerLiveCalories() {
  const state = store.getState();
  const unit = state.calibration.unit || 'kg';
  const calc = calculateWorkoutCalories(ui.draftWorkout, state.calibration, state.customExercises);

  // 1. Update Sticky Stepwise Ledger
  const host = document.getElementById('live-stepwise-ledger-host');
  if (host) {
    const ledgerEl = host.querySelector('.stepwise-ledger');
    const tmp = document.createElement('div');
    tmp.innerHTML = renderStepwiseLedgerHTML(calc, unit, false);
    if (ledgerEl && tmp.firstElementChild) {
      ledgerEl.replaceWith(tmp.firstElementChild);
    }
  }

  // 2. Update Save button kcal readout
  const saveBtn = document.querySelector('[data-action="save-workout"]');
  if (saveBtn) {
    saveBtn.textContent = `✓ Save Workout (${calc.grandTotalKcal} kcal)`;
  }

  // 3. Update every gym exercise card total + individual set kcal pills
  const gymCards = document.querySelectorAll('.draft-ex-card');
  gymCards.forEach((card, exIdx) => {
    const breakdown = calc.gymBreakdowns[exIdx];
    if (!breakdown) return;
    const totalEl = card.querySelector('.ex-total-kcal');
    if (totalEl) totalEl.textContent = `${breakdown.totalKcal.toFixed(1)} kcal`;

    const setKcalEls = card.querySelectorAll('.set-live-kcal');
    setKcalEls.forEach((el, sIdx) => {
      const sCalc = breakdown.sets[sIdx];
      if (sCalc) {
        el.innerHTML = `🔥 ${sCalc.totalKcal.toFixed(1)} <small>kcal</small>`;
        el.title = `Active ${sCalc.activeKcal} + Mechanical ${sCalc.mechanicalKcal} + Recovery ${sCalc.recoveryKcal}`;
      }
    });
  });

  // 4. Update every cardio card total
  const cardioCards = document.querySelectorAll('.draft-cardio-card');
  cardioCards.forEach((card, cIdx) => {
    const breakdown = calc.cardioBreakdowns[cIdx];
    if (!breakdown) return;
    const totalEl = card.querySelector('.ex-total-kcal');
    if (totalEl) totalEl.textContent = `${breakdown.totalKcal.toFixed(1)} kcal`;
  });
}

// =========================================================================
// MAIN RENDER
// =========================================================================
function render() {
  const state = store.getState();

  // Sync nav active state
  document.querySelectorAll('[data-nav-view]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-nav-view') === ui.view);
  });

  // Update sidebar quick calibration pill
  const sideCal = document.getElementById('sidebar-cal-summary');
  if (sideCal) {
    const u = state.calibration.unit || 'kg';
    const w = fromKg(state.calibration.weightKg, u).toFixed(1);
    sideCal.textContent = `${w} ${u} · ${Number(state.calibration.personalFactor).toFixed(2)}× cal`;
  }

  const main = document.getElementById('app-main');
  if (!main) return;

  let html = '';
  switch (ui.view) {
    case 'calendar':
      html = renderCalendarView(state, ui);
      break;
    case 'logger':
      html = renderLoggerView(state, ui);
      break;
    case 'analytics':
      html = renderAnalyticsView(state, ui);
      break;
    case 'weight':
      html = renderWeightView(state, ui);
      break;
    case 'calibration':
      html = renderCalibrationView(state);
      break;
    case 'dashboard':
    default:
      html = renderDashboardView(state, ui);
      break;
  }

  main.innerHTML = html;

  // Render modal if active
  const modalHost = document.getElementById('modal-host');
  if (modalHost) {
    modalHost.innerHTML = ui.modalWorkoutId ? renderWorkoutModal(state, ui.modalWorkoutId) : '';
  }
}

// =========================================================================
// EVENT DELEGATION
// =========================================================================
function bindEvents() {
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-action], [data-nav-view]');
    if (!btn) return;

    const state = store.getState();

    // Top-level Navigation
    if (btn.hasAttribute('data-nav-view')) {
      const targetView = btn.getAttribute('data-nav-view');
      if (targetView === 'logger' && ui.view !== 'logger') {
        ui.draftWorkout = createEmptyDraft(todayISO());
      }
      ui.view = targetView;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const action = btn.getAttribute('data-action');
    if (!action) return;

    // Prevent bubbling when clicking edit inside workout row card
    if (action === 'edit-workout' || action === 'delete-workout' || action === 'duplicate-workout') {
      e.stopPropagation();
    }

    switch (action) {
      case 'nav':
        ui.view = btn.getAttribute('data-view');
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;

      case 'set-period':
        ui.period = btn.getAttribute('data-period');
        ui.periodOffset = 0;
        render();
        break;

      case 'shift-period':
        ui.periodOffset += Number(btn.getAttribute('data-delta'));
        if (ui.periodOffset > 0) ui.periodOffset = 0;
        render();
        break;

      case 'reset-period':
        ui.periodOffset = 0;
        render();
        break;

      // CALENDAR ACTIONS
      case 'shift-cal-month': {
        const delta = Number(btn.getAttribute('data-delta'));
        const d = new Date(ui.calYear, ui.calMonth + delta, 1);
        ui.calYear = d.getFullYear();
        ui.calMonth = d.getMonth();
        render();
        break;
      }

      case 'cal-today': {
        const t = new Date();
        ui.calYear = t.getFullYear();
        ui.calMonth = t.getMonth();
        ui.selectedDate = todayISO();
        render();
        break;
      }

      case 'set-cal-filter':
        ui.calFilter = btn.getAttribute('data-filter');
        render();
        break;

      case 'select-cal-date':
        ui.selectedDate = btn.getAttribute('data-date');
        render();
        break;

      // WORKOUT INSPECT / EDIT / DELETE / DUPLICATE
      case 'inspect-workout':
        ui.modalWorkoutId = btn.getAttribute('data-id');
        render();
        break;

      case 'close-modal':
        ui.modalWorkoutId = null;
        render();
        break;

      case 'open-logger':
        ui.draftWorkout = createEmptyDraft(todayISO());
        ui.view = 'logger';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;

      case 'open-logger-date':
        ui.draftWorkout = createEmptyDraft(btn.getAttribute('data-date') || todayISO());
        ui.view = 'logger';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;

      case 'edit-workout': {
        const w = store.getWorkoutById(btn.getAttribute('data-id'));
        if (w) {
          ui.draftWorkout = JSON.parse(JSON.stringify(w));
          ui.modalWorkoutId = null;
          ui.view = 'logger';
          render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        break;
      }

      case 'duplicate-workout': {
        const w = store.getWorkoutById(btn.getAttribute('data-id'));
        if (w) {
          const copy = JSON.parse(JSON.stringify(w));
          copy.id = null;
          copy.date = todayISO();
          copy.title = `${copy.title || 'Workout'} (Repeat)`;
          store.saveWorkout(copy);
          ui.selectedDate = todayISO();
          showToast('Workout duplicated to today!');
          render();
        }
        break;
      }

      case 'delete-workout': {
        const id = btn.getAttribute('data-id');
        if (confirm('Delete this workout session?')) {
          store.deleteWorkout(id);
          ui.modalWorkoutId = null;
          showToast('Workout deleted', 'info');
          render();
        }
        break;
      }

      case 'cancel-logger':
        ui.view = 'dashboard';
        render();
        break;

      // LOGGER DRAFT MUTATIONS
      case 'draft-set-mode':
        ui.draftWorkout.mode = btn.getAttribute('data-mode');
        render();
        break;

      case 'set-logger-cat':
        ui.loggerCategory = btn.getAttribute('data-cat');
        render();
        break;

      case 'toggle-custom-gym':
        ui.showCustomGym = !ui.showCustomGym;
        render();
        break;

      case 'create-custom-gym': {
        const nameEl = document.getElementById('custom-gym-name');
        const catEl = document.getElementById('custom-gym-cat');
        const name = nameEl?.value?.trim();
        const category = catEl?.value || 'fullbody';
        if (!name) {
          showToast('Please enter an exercise name', 'warn');
          return;
        }
        const created = store.addCustomExercise({
          type: 'gym',
          name,
          category,
          muscles: [category],
          met: 5.2,
          rom: 0.55,
          compound: true,
          bodyweight: false,
          defaultReps: 10,
          defaultWeight: 40,
        });
        ui.draftWorkout.gymExercises.push({
          exerciseId: created.id,
          name: created.name,
          category: created.category,
          sets: [
            { reps: 10, weightKg: 40 },
            { reps: 10, weightKg: 40 },
            { reps: 10, weightKg: 40 },
          ],
        });
        ui.showCustomGym = false;
        showToast(`Added "${name}" to catalog & workout!`);
        render();
        break;
      }

      case 'draft-add-gym': {
        const exId = btn.getAttribute('data-ex-id');
        const meta = findGymExercise(exId, state.customExercises);
        if (!meta) return;
        ui.draftWorkout.gymExercises.push({
          exerciseId: meta.id,
          name: meta.name,
          category: meta.category,
          sets: [
            { reps: meta.defaultReps || 10, weightKg: meta.defaultWeight ?? 40 },
            { reps: meta.defaultReps || 10, weightKg: meta.defaultWeight ?? 40 },
            { reps: meta.defaultReps || 10, weightKg: meta.defaultWeight ?? 40 },
          ],
        });
        render();
        break;
      }

      case 'draft-remove-gym': {
        const idx = Number(btn.getAttribute('data-ex-idx'));
        ui.draftWorkout.gymExercises.splice(idx, 1);
        render();
        break;
      }

      case 'draft-add-set': {
        const idx = Number(btn.getAttribute('data-ex-idx'));
        const ex = ui.draftWorkout.gymExercises[idx];
        if (!ex) return;
        const last = ex.sets[ex.sets.length - 1] || { reps: 10, weightKg: 40 };
        ex.sets.push({ reps: last.reps, weightKg: last.weightKg });
        render();
        break;
      }

      case 'draft-remove-set': {
        const exIdx = Number(btn.getAttribute('data-ex-idx'));
        const setIdx = Number(btn.getAttribute('data-set-idx'));
        const ex = ui.draftWorkout.gymExercises[exIdx];
        if (!ex) return;
        ex.sets.splice(setIdx, 1);
        if (ex.sets.length === 0) ui.draftWorkout.gymExercises.splice(exIdx, 1);
        render();
        break;
      }

      case 'draft-preset-sets': {
        const exIdx = Number(btn.getAttribute('data-ex-idx'));
        const count = Number(btn.getAttribute('data-sets'));
        const reps = Number(btn.getAttribute('data-reps'));
        const ex = ui.draftWorkout.gymExercises[exIdx];
        if (!ex) return;
        const baseW = ex.sets[0]?.weightKg ?? 40;
        ex.sets = Array.from({ length: count }, () => ({ reps, weightKg: baseW }));
        render();
        break;
      }

      case 'draft-add-cardio': {
        const cId = btn.getAttribute('data-cardio-id');
        const meta = findCardioType(cId, state.customExercises);
        if (!meta) return;
        ui.draftWorkout.cardioExercises.push({
          cardioId: meta.id,
          name: meta.name,
          durationMin: meta.defaultDuration || 20,
          intensity: meta.defaultIntensity || 'moderate',
          distance: meta.defaultDistance || 0,
        });
        render();
        break;
      }

      case 'draft-remove-cardio': {
        const cIdx = Number(btn.getAttribute('data-c-idx'));
        ui.draftWorkout.cardioExercises.splice(cIdx, 1);
        render();
        break;
      }

      case 'save-workout': {
        const d = ui.draftWorkout;
        if (!d.gymExercises.length && !d.cardioExercises.length) {
          showToast('Add at least one gym exercise or cardio modality first!', 'warn');
          return;
        }
        if (!d.title?.trim()) {
          const firstGym = d.gymExercises[0]?.name;
          const firstCardio = d.cardioExercises[0]?.name;
          d.title = firstGym && firstCardio ? `${firstGym} & Cardio` : firstGym || firstCardio || 'Workout Session';
        }
        store.saveWorkout(d);
        ui.selectedDate = d.date;
        ui.view = 'dashboard';
        showToast('Workout saved & stepwise calories logged!');
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      }

      // WEIGHT & UNIT ACTIONS
      case 'set-unit':
        store.updateCalibration({ unit: btn.getAttribute('data-unit') });
        showToast(`Units switched to ${btn.getAttribute('data-unit')}`);
        render();
        break;

      case 'delete-weight': {
        const id = btn.getAttribute('data-id');
        store.deleteWeight(id);
        showToast('Weigh-in entry removed', 'info');
        render();
        break;
      }

      // DATA MANAGEMENT
      case 'export-json': {
        const blob = new Blob([store.exportJSON()], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ironpulse-backup-${todayISO()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('JSON backup exported!');
        break;
      }

      case 'load-demo-data':
        store.loadDemo();
        showToast('Demo dataset reloaded!');
        render();
        break;

      case 'clear-all-data':
        if (confirm('Clear all workouts and weight entries to start fresh?')) {
          store.clearAll();
          showToast('Cleared! Ready for your real workouts.');
          render();
        }
        break;
    }
  });

  // LIVE INPUT HANDLERS (ZERO-FLICKER STEPWISE UPDATES!)
  document.addEventListener('input', e => {
    const el = e.target;
    const state = store.getState();
    const unit = state.calibration.unit || 'kg';

    // Logger search (re-render only picker chips)
    if (el.getAttribute('data-action') === 'logger-search') {
      ui.loggerSearch = el.value;
      const pos = el.selectionStart;
      render();
      const nextInput = document.querySelector('[data-action="logger-search"]');
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(pos, pos);
      }
      return;
    }

    // Draft top-level fields
    if (el.hasAttribute('data-draft-field')) {
      const field = el.getAttribute('data-draft-field');
      ui.draftWorkout[field] = field === 'durationMin' || field === 'rpe' ? Number(el.value) : el.value;
      if (field === 'rpe') {
        const labels = ['', 'Very Light', 'Light', 'Easy', 'Moderate', 'Challenging', 'Hard', 'Vigorous', 'Very Hard', 'Near Max', 'All Out'];
        const readout = document.getElementById('rpe-readout');
        if (readout) readout.textContent = `${el.value}/10 — ${labels[Number(el.value)] || ''}`;
        refreshLoggerLiveCalories();
      }
      return;
    }

    // Draft gym set reps / weight
    if (el.hasAttribute('data-draft-set-field')) {
      const field = el.getAttribute('data-draft-set-field');
      const exIdx = Number(el.getAttribute('data-ex-idx'));
      const setIdx = Number(el.getAttribute('data-set-idx'));
      const set = ui.draftWorkout.gymExercises[exIdx]?.sets?.[setIdx];
      if (!set) return;
      if (field === 'reps') {
        set.reps = Math.max(0, Number(el.value) || 0);
      } else if (field === 'weight') {
        set.weightKg = toKg(Math.max(0, Number(el.value) || 0), unit);
      }
      refreshLoggerLiveCalories();
      return;
    }

    // Draft cardio fields
    if (el.hasAttribute('data-draft-cardio-field')) {
      const field = el.getAttribute('data-draft-cardio-field');
      const cIdx = Number(el.getAttribute('data-c-idx'));
      const item = ui.draftWorkout.cardioExercises[cIdx];
      if (!item) return;
      item[field] = field === 'intensity' ? el.value : Math.max(0, Number(el.value) || 0);
      refreshLoggerLiveCalories();
      return;
    }

    // Calibration sliders live readouts
    if (el.name === 'personalFactor') {
      const span = document.getElementById('cal-factor-val');
      if (span) span.textContent = `${Number(el.value).toFixed(2)}×`;
    } else if (el.name === 'trainerBoostPct') {
      const span = document.getElementById('cal-trainer-val');
      if (span) span.textContent = `+${el.value}%`;
    } else if (el.name === 'secPerRep') {
      const span = document.getElementById('cal-tempo-val');
      if (span) span.textContent = `${el.value}s / rep`;
    } else if (el.name === 'restMinPerSet') {
      const span = document.getElementById('cal-rest-val');
      if (span) span.textContent = `${el.value} min`;
    }
  });

  // Select change for cardio intensity
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.hasAttribute('data-draft-cardio-field')) {
      const field = el.getAttribute('data-draft-cardio-field');
      const cIdx = Number(el.getAttribute('data-c-idx'));
      const item = ui.draftWorkout.cardioExercises[cIdx];
      if (item) {
        item[field] = el.value;
        refreshLoggerLiveCalories();
      }
    }

    // Import JSON file
    if (el.id === 'import-json-input' && el.files?.[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          store.importJSON(String(reader.result));
          showToast('Backup imported successfully!');
          render();
        } catch {
          showToast('Invalid JSON backup file', 'warn');
        }
      };
      reader.readAsText(el.files[0]);
    }
  });

  // FORM SUBMISSIONS
  document.addEventListener('submit', e => {
    const form = e.target;
    const state = store.getState();
    const unit = state.calibration.unit || 'kg';

    if (form.id === 'weight-log-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const weightKg = toKg(Number(fd.get('weight')), unit);
      store.saveWeight({
        date: String(fd.get('date')),
        weightKg: Number(weightKg.toFixed(2)),
        bodyFatPct: fd.get('bodyFatPct') ? Number(fd.get('bodyFatPct')) : null,
        note: String(fd.get('note') || '').trim(),
      });
      showToast('Weigh-in saved & synced to calorie engine!');
      render();
      return;
    }

    if (form.id === 'weight-goal-form') {
      e.preventDefault();
      const fd = new FormData(form);
      store.updateGoals({
        startWeightKg: Number(toKg(Number(fd.get('startWeight')), unit).toFixed(2)),
        targetWeightKg: Number(toKg(Number(fd.get('targetWeight')), unit).toFixed(2)),
      });
      showToast('Weight goal updated!');
      render();
      return;
    }

    if (form.id === 'calibration-form') {
      e.preventDefault();
      const fd = new FormData(form);
      store.updateCalibration({
        weightKg: Number(toKg(Number(fd.get('weight')), unit).toFixed(2)),
        heightCm: Number(fd.get('heightCm')),
        age: Number(fd.get('age')),
        sex: String(fd.get('sex')),
        personalFactor: Number(fd.get('personalFactor')),
        trainerBoostPct: Number(fd.get('trainerBoostPct')),
        secPerRep: Number(fd.get('secPerRep')),
        restMinPerSet: Number(fd.get('restMinPerSet')),
        includeEpoc: fd.get('includeEpoc') === 'on',
      });
      showToast('Calibration profile saved! All metrics updated.');
      render();
      return;
    }

    if (form.id === 'watch-wizard-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const est = Number(fd.get('estimatedKcal'));
      const act = Number(fd.get('actualKcal'));
      if (est > 0 && act > 0) {
        const currentFactor = Number(state.calibration.personalFactor) || 1.0;
        const suggested = Math.max(0.7, Math.min(1.4, Number(((act / est) * currentFactor).toFixed(2))));
        store.updateCalibration({ personalFactor: suggested });
        showToast(`Auto-calibrated multiplier set to ${suggested.toFixed(2)}×!`);
        render();
      }
      return;
    }

    if (form.id === 'goals-form') {
      e.preventDefault();
      const fd = new FormData(form);
      store.updateGoals({
        weeklyDays: Number(fd.get('weeklyDays')),
        weeklyKcal: Number(fd.get('weeklyKcal')),
        weeklySets: Number(fd.get('weeklySets')),
        monthlyDays: Number(fd.get('monthlyDays')),
        monthlyKcal: Number(fd.get('monthlyKcal')),
        monthlySets: Number(fd.get('monthlySets')),
      });
      showToast('Weekly & Monthly targets updated!');
      render();
      return;
    }
  });
}

// =========================================================================
// BOOTSTRAP
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
  initTooltips();
  bindEvents();
  render();
});
