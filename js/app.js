/**
 * IRONPULSE Main Application Controller
 * Features:
 * - Automatic Apple Health iOS Shortcut URL sync (?steps=...&weight=...&date=...)
 * - 1-Tap Quick Templates & Repeat Last Workout with smart previous weight memory
 * - Thumb-friendly +/- set steppers & zero-flicker live stepwise calorie updates
 */

import { store, todayISO } from './store.js';
import { QUICK_TEMPLATES, findGymExercise, findCardioType } from './catalog.js';
import { calculateWorkoutCalories, calculateStepsCalories, toKg, fromKg } from './calorieEngine.js';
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
  view: 'dashboard',
  period: 'weekly',
  periodOffset: 0,
  calYear: now.getFullYear(),
  calMonth: now.getMonth(),
  calFilter: 'all',
  selectedDate: todayISO(),
  modalWorkoutId: null,
  loggerCategory: 'all',
  loggerSearch: '',
  cardioSearch: '',
  showCustomGym: false,
  draftWorkout: createEmptyDraft(todayISO()),
};

function createEmptyDraft(date = todayISO()) {
  return {
    id: null,
    date,
    mode: 'self',
    effort: 'normal',
    watchKcal: 0,
    gymExercises: [],
    cardioExercises: [],
  };
}

function buildGymItemWithMemory(exId, customExercises) {
  const meta = findGymExercise(exId, customExercises);
  if (!meta) return null;
  const prevSets = store.getLastSetsForExercise(exId);
  const sets = prevSets
    ? prevSets
    : [
        { reps: meta.defaultReps || 10, weightKg: meta.defaultWeight ?? 30 },
        { reps: meta.defaultReps || 10, weightKg: meta.defaultWeight ?? 30 },
        { reps: meta.defaultReps || 10, weightKg: meta.defaultWeight ?? 30 },
      ];
  return {
    exerciseId: meta.id,
    name: meta.name,
    category: meta.category,
    sets,
  };
}

function applyTemplateToDraft(templateId) {
  const tpl = QUICK_TEMPLATES.find(t => t.id === templateId);
  if (!tpl) return;
  const state = store.getState();
  ui.draftWorkout.gymExercises = tpl.gym
    .map(id => buildGymItemWithMemory(id, state.customExercises))
    .filter(Boolean);
  ui.draftWorkout.cardioExercises = tpl.cardio
    .map(cId => {
      const cMeta = findCardioType(cId, state.customExercises);
      if (!cMeta) return null;
      return {
        cardioId: cMeta.id,
        name: cMeta.name,
        durationMin: cMeta.defaultDuration || 20,
        intensity: cMeta.defaultIntensity || 'moderate',
      };
    })
    .filter(Boolean);
}

function applyRepeatLastToDraft() {
  const state = store.getState();
  const last = state.workouts[0];
  if (!last) return false;
  ui.draftWorkout = {
    id: null,
    date: ui.draftWorkout.date || todayISO(),
    mode: last.mode || 'self',
    effort: last.effort || 'normal',
    watchKcal: 0,
    gymExercises: JSON.parse(JSON.stringify(last.gymExercises || [])),
    cardioExercises: JSON.parse(JSON.stringify(last.cardioExercises || [])),
  };
  return true;
}

// =========================================================================
// APPLE HEALTH iOS SHORTCUT URL INGESTION
// Supports: /?steps=8420&weight=75.4&date=2026-12-05&source=apple_health
// =========================================================================
function ingestHealthSyncFromURL() {
  if (typeof window === 'undefined' || !window.location?.search) return;
  const params = new URLSearchParams(window.location.search);
  const rawSteps = params.get('steps');
  const rawWeight = params.get('weight');
  const rawDate = params.get('date');
  const source = params.get('source') || 'apple_health';

  const date = rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : todayISO();
  const syncedParts = [];

  if (rawSteps !== null && rawSteps !== '') {
    const cleaned = Number(String(rawSteps).replace(/,/g, ''));
    if (!Number.isNaN(cleaned) && cleaned >= 0) {
      store.saveSteps(date, Math.round(cleaned), source);
      syncedParts.push(`${Math.round(cleaned).toLocaleString()} steps`);
    }
  }

  if (rawWeight !== null && rawWeight !== '') {
    const wNum = Number(String(rawWeight).replace(/,/g, ''));
    if (!Number.isNaN(wNum) && wNum > 20 && wNum < 350) {
      const unit = store.getState().calibration.unit || 'kg';
      store.saveWeight({ date, weightKg: Number(toKg(wNum, unit).toFixed(2)) });
      syncedParts.push(`${wNum} ${unit}`);
    }
  }

  if (syncedParts.length) {
    // Clean URL without reloading
    try {
      const cleanUrl = window.location.pathname;
      window.history.replaceState({}, document.title, cleanUrl);
    } catch {
      // ignore if restricted
    }
    setTimeout(() => {
      showToast(`🍎 Synced from Apple Health: ${syncedParts.join(' · ')}`);
    }, 150);
  }
}

// =========================================================================
// TOASTS & FLOATING TOOLTIPS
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
  }, 3200);
}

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
    if (left + rect.width > window.innerWidth - 12) left = e.clientX - rect.width - pad;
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
// ZERO-FLICKER LIVE CALORIE UPDATE IN LOGGER
// =========================================================================
function refreshLoggerLiveCalories() {
  const state = store.getState();
  const unit = state.calibration.unit || 'kg';
  const calc = calculateWorkoutCalories(ui.draftWorkout, state.calibration, state.customExercises);

  const host = document.getElementById('live-stepwise-ledger-host');
  if (host) {
    const ledgerEl = host.querySelector('.stepwise-ledger');
    const tmp = document.createElement('div');
    tmp.innerHTML = renderStepwiseLedgerHTML(calc, unit, false);
    if (ledgerEl && tmp.firstElementChild) {
      ledgerEl.replaceWith(tmp.firstElementChild);
    }
  }

  const saveBtn = document.querySelector('.view-header [data-action="save-workout"]');
  if (saveBtn) saveBtn.textContent = `✓ Save Workout (${calc.grandTotalKcal} kcal)`;

  const mobSaveNum = document.getElementById('mob-save-kcal-num');
  if (mobSaveNum) mobSaveNum.textContent = String(calc.grandTotalKcal);

  document.querySelectorAll('.draft-ex-card').forEach((card, exIdx) => {
    const breakdown = calc.gymBreakdowns[exIdx];
    if (!breakdown) return;
    const totalEl = card.querySelector('.ex-total-kcal');
    if (totalEl) totalEl.textContent = `${breakdown.totalKcal.toFixed(1)} kcal`;

    card.querySelectorAll('.set-live-kcal').forEach((el, sIdx) => {
      const sCalc = breakdown.sets[sIdx];
      if (sCalc) el.innerHTML = `🔥 ${sCalc.totalKcal.toFixed(1)} <small>kcal</small>`;
    });
  });

  document.querySelectorAll('.draft-cardio-card').forEach((card, cIdx) => {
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

  document.querySelectorAll('[data-nav-view]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-nav-view') === ui.view);
  });

  const sideCal = document.getElementById('sidebar-cal-summary');
  if (sideCal) {
    const u = state.calibration.unit || 'kg';
    const w = fromKg(state.calibration.weightKg, u).toFixed(1);
    const cloud = store.getCloudStatus();
    const syncTag = cloud.mode === 'synced' ? ' · ☁ Synced' : '';
    sideCal.textContent = `${w} ${u} · ${Number(state.calibration.personalFactor).toFixed(2)}×${syncTag}`;
  }

  const main = document.getElementById('app-main');
  if (!main) return;

  switch (ui.view) {
    case 'calendar':
      main.innerHTML = renderCalendarView(state, ui);
      break;
    case 'logger':
      main.innerHTML = renderLoggerView(state, ui);
      break;
    case 'analytics':
      main.innerHTML = renderAnalyticsView(state, ui);
      break;
    case 'weight':
      main.innerHTML = renderWeightView(state);
      break;
    case 'calibration':
      main.innerHTML = renderCalibrationView(state);
      break;
    case 'dashboard':
    default:
      main.innerHTML = renderDashboardView(state, ui);
      break;
  }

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
    const unit = state.calibration.unit || 'kg';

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

    if (['edit-workout', 'delete-workout', 'duplicate-workout'].includes(action)) {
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

      // DASHBOARD 1-TAP LAUNCHERS
      case 'start-template':
        ui.draftWorkout = createEmptyDraft(todayISO());
        applyTemplateToDraft(btn.getAttribute('data-template'));
        ui.view = 'logger';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;

      case 'start-repeat-last':
        ui.draftWorkout = createEmptyDraft(todayISO());
        if (applyRepeatLastToDraft()) {
          ui.view = 'logger';
          render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        break;

      // CALENDAR
      case 'shift-cal-month': {
        const d = new Date(ui.calYear, ui.calMonth + Number(btn.getAttribute('data-delta')), 1);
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

      // WORKOUT INSPECT / EDIT / DELETE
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
          store.saveWorkout(copy);
          ui.selectedDate = todayISO();
          showToast('Workout repeated for today!');
          render();
        }
        break;
      }

      case 'delete-workout': {
        if (confirm('Delete this workout?')) {
          store.deleteWorkout(btn.getAttribute('data-id'));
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

      // LOGGER MUTATIONS
      case 'draft-apply-template':
        applyTemplateToDraft(btn.getAttribute('data-template'));
        showToast('Template loaded — adjust sets/weights as needed');
        render();
        break;

      case 'draft-repeat-last':
        if (applyRepeatLastToDraft()) {
          showToast('Loaded your previous session!');
          render();
        }
        break;

      case 'draft-set-mode':
        ui.draftWorkout.mode = btn.getAttribute('data-mode');
        render();
        break;

      case 'draft-set-effort':
        ui.draftWorkout.effort = btn.getAttribute('data-effort');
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
          showToast('Enter an exercise name', 'warn');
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
          defaultWeight: 30,
        });
        ui.draftWorkout.gymExercises.push({
          exerciseId: created.id,
          name: created.name,
          category: created.category,
          sets: [
            { reps: 10, weightKg: 30 },
            { reps: 10, weightKg: 30 },
            { reps: 10, weightKg: 30 },
          ],
        });
        ui.showCustomGym = false;
        showToast(`Added "${name}"!`);
        render();
        break;
      }

      case 'draft-add-gym': {
        const item = buildGymItemWithMemory(btn.getAttribute('data-ex-id'), state.customExercises);
        if (!item) return;
        ui.draftWorkout.gymExercises.push(item);
        render();
        break;
      }

      case 'draft-remove-gym':
        ui.draftWorkout.gymExercises.splice(Number(btn.getAttribute('data-ex-idx')), 1);
        render();
        break;

      case 'step-set': {
        const exIdx = Number(btn.getAttribute('data-ex-idx'));
        const setIdx = Number(btn.getAttribute('data-set-idx'));
        const field = btn.getAttribute('data-field');
        const delta = Number(btn.getAttribute('data-delta'));
        const set = ui.draftWorkout.gymExercises[exIdx]?.sets?.[setIdx];
        if (!set) return;
        if (field === 'reps') {
          set.reps = Math.max(0, (Number(set.reps) || 0) + delta);
        } else if (field === 'weight') {
          const curDisp = fromKg(set.weightKg || 0, unit);
          const nextDisp = Math.max(0, Number((curDisp + delta).toFixed(1)));
          set.weightKg = toKg(nextDisp, unit);
        }
        render();
        break;
      }

      case 'draft-add-set': {
        const ex = ui.draftWorkout.gymExercises[Number(btn.getAttribute('data-ex-idx'))];
        if (!ex) return;
        const last = ex.sets[ex.sets.length - 1] || { reps: 10, weightKg: 30 };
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
        const ex = ui.draftWorkout.gymExercises[Number(btn.getAttribute('data-ex-idx'))];
        if (!ex) return;
        const count = Number(btn.getAttribute('data-sets'));
        const reps = Number(btn.getAttribute('data-reps'));
        const baseW = ex.sets[0]?.weightKg ?? 30;
        ex.sets = Array.from({ length: count }, () => ({ reps, weightKg: baseW }));
        render();
        break;
      }

      case 'draft-add-cardio': {
        const meta = findCardioType(btn.getAttribute('data-cardio-id'), state.customExercises);
        if (!meta) return;
        ui.draftWorkout.cardioExercises.push({
          cardioId: meta.id,
          name: meta.name,
          durationMin: meta.defaultDuration || 20,
          intensity: meta.defaultIntensity || 'moderate',
        });
        render();
        break;
      }

      case 'draft-remove-cardio':
        ui.draftWorkout.cardioExercises.splice(Number(btn.getAttribute('data-c-idx')), 1);
        render();
        break;

      case 'draft-set-cardio-dur': {
        const cItem = ui.draftWorkout.cardioExercises[Number(btn.getAttribute('data-c-idx'))];
        if (!cItem) return;
        cItem.durationMin = Number(btn.getAttribute('data-min'));
        render();
        break;
      }

      case 'draft-set-cardio-int': {
        const cItem = ui.draftWorkout.cardioExercises[Number(btn.getAttribute('data-c-idx'))];
        if (!cItem) return;
        cItem.intensity = btn.getAttribute('data-intensity');
        render();
        break;
      }

      case 'calibrate-from-draft-watch': {
        const watchVal = Number(ui.draftWorkout.watchKcal);
        const calc = calculateWorkoutCalories(ui.draftWorkout, state.calibration, state.customExercises);
        if (!watchVal || calc.grandTotalKcal <= 0) {
          showToast('Add exercises and enter your Apple Watch kcal first', 'warn');
          return;
        }
        const curFactor = Number(state.calibration.personalFactor) || 1.0;
        const nextFactor = Math.max(0.7, Math.min(1.4, Number(((watchVal / calc.grandTotalKcal) * curFactor).toFixed(2))));
        store.updateCalibration({ personalFactor: nextFactor });
        showToast(`⌚ Auto-calibrated to ${nextFactor.toFixed(2)}× based on your watch!`);
        render();
        break;
      }

      case 'save-workout': {
        const d = ui.draftWorkout;
        if (!d.gymExercises.length && !d.cardioExercises.length) {
          showToast('Tap at least one gym exercise or cardio type first!', 'warn');
          return;
        }
        store.saveWorkout(d);
        ui.selectedDate = d.date;
        ui.view = 'dashboard';
        showToast('Workout saved!');
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      }

      // WEIGHT & UNIT
      case 'set-unit':
        store.updateCalibration({ unit: btn.getAttribute('data-unit') });
        showToast(`Switched to ${btn.getAttribute('data-unit')}`);
        render();
        break;

      case 'delete-weight':
        store.deleteWeight(btn.getAttribute('data-id'));
        showToast('Weigh-in removed', 'info');
        render();
        break;

      // APPLE HEALTH SHORTCUT SYNC HELPERS
      case 'copy-sync-url': {
        const codeEl = document.getElementById('sync-url-code');
        const txt = codeEl?.textContent || '';
        if (navigator.clipboard && txt) {
          navigator.clipboard.writeText(txt).then(() => showToast('Sync URL copied! Paste into Apple Shortcuts.'));
        } else {
          showToast('Copy the URL shown in the box above', 'info');
        }
        break;
      }

      case 'run-ios-shortcut': {
        const scName = (state.calibration.shortcutName || 'Sync IronPulse Steps').trim();
        const shortcutUrl = `shortcuts://run-shortcut?name=${encodeURIComponent(scName)}`;
        showToast(`🍎 Launching "${scName}" Shortcut…`, 'info');

        // Auto-pull latest cloud steps the moment user returns from Shortcuts
        let pulled = false;
        const onReturn = async () => {
          if (pulled || (document.visibilityState && document.visibilityState !== 'visible')) return;
          pulled = true;
          document.removeEventListener('visibilitychange', onReturn);
          window.removeEventListener('focus', onReturn);
          await new Promise(r => setTimeout(r, 700));
          const st = await store.pullFromCloud();
          render();
          if (st.mode === 'synced') {
            const todaySteps = store.getState().steps[todayISO()]?.count || 0;
            const kcal = calculateStepsCalories(todaySteps, store.getState().calibration);
            showToast(`🍎 Synced ${todaySteps.toLocaleString()} steps (+${kcal} kcal)!`);
          }
        };
        document.addEventListener('visibilitychange', onReturn);
        window.addEventListener('focus', onReturn);

        window.location.href = shortcutUrl;
        break;
      }

      // BACKUP
      case 'export-json': {
        const blob = new Blob([store.exportJSON()], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ironpulse-backup-${todayISO()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('Backup exported!');
        break;
      }

      case 'clear-all-data':
        if (confirm('Reset all workouts, steps, and weight entries?')) {
          store.clearAll();
          showToast('All data cleared.');
          render();
        }
        break;
    }
  });

  // LIVE INPUT HANDLERS
  document.addEventListener('input', e => {
    const el = e.target;
    const state = store.getState();
    const unit = state.calibration.unit || 'kg';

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

    if (el.getAttribute('data-action') === 'cardio-search') {
      ui.cardioSearch = el.value;
      const pos = el.selectionStart;
      render();
      const nextInput = document.querySelector('[data-action="cardio-search"]');
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(pos, pos);
      }
      return;
    }

    if (el.hasAttribute('data-draft-field')) {
      const field = el.getAttribute('data-draft-field');
      ui.draftWorkout[field] = field === 'watchKcal' ? Math.max(0, Number(el.value) || 0) : el.value;
      if (field === 'watchKcal') refreshLoggerLiveCalories();
      return;
    }

    if (el.hasAttribute('data-draft-set-field')) {
      const field = el.getAttribute('data-draft-set-field');
      const exIdx = Number(el.getAttribute('data-ex-idx'));
      const setIdx = Number(el.getAttribute('data-set-idx'));
      const set = ui.draftWorkout.gymExercises[exIdx]?.sets?.[setIdx];
      if (!set) return;
      if (field === 'reps') set.reps = Math.max(0, Number(el.value) || 0);
      else if (field === 'weight') set.weightKg = toKg(Math.max(0, Number(el.value) || 0), unit);
      refreshLoggerLiveCalories();
      return;
    }

    if (el.hasAttribute('data-draft-cardio-field')) {
      const field = el.getAttribute('data-draft-cardio-field');
      const cIdx = Number(el.getAttribute('data-c-idx'));
      const item = ui.draftWorkout.cardioExercises[cIdx];
      if (!item) return;
      item[field] = Math.max(0, Number(el.value) || 0);
      refreshLoggerLiveCalories();
      return;
    }

    if (el.name === 'personalFactor') {
      const span = document.getElementById('cal-factor-val');
      if (span) span.textContent = `${Number(el.value).toFixed(2)}×`;
    } else if (el.name === 'trainerBoostPct') {
      const span = document.getElementById('cal-trainer-val');
      if (span) span.textContent = `+${el.value}%`;
    }
  });

  document.addEventListener('change', e => {
    const el = e.target;
    if (el.id === 'import-json-input' && el.files?.[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          store.importJSON(String(reader.result));
          showToast('Backup imported!');
          render();
        } catch {
          showToast('Invalid JSON backup file', 'warn');
        }
      };
      reader.readAsText(el.files[0]);
    }
  });

  // FORM SUBMISSIONS
  document.addEventListener('submit', async e => {
    const form = e.target;
    const state = store.getState();
    const unit = state.calibration.unit || 'kg';

    if (form.id === 'cloud-pin-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const pin = String(fd.get('syncPin') || '').trim();
      store.setSyncPin(pin);
      const status = await store.pullFromCloud();
      if (status.mode === 'synced') {
        showToast('☁ Connected & synced with your cloud database!');
      } else if (status.mode === 'auth_required') {
        showToast('PIN did not match SYNC_SECRET in Vercel', 'warn');
      } else {
        showToast('PIN saved! Connect Upstash Redis in Vercel Storage to activate cloud sync.', 'info');
      }
      render();
      return;
    }

    if (form.id === 'quick-steps-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const count = Math.round(Number(fd.get('steps')));
      if (Number.isNaN(count) || count < 0) return;
      store.saveSteps(todayISO(), count, 'manual');
      const kcal = calculateStepsCalories(count, state.calibration);
      showToast(`👟 Saved ${count.toLocaleString()} steps (+${kcal} kcal burnt)!`);
      render();
      return;
    }

    if (form.id === 'quick-weight-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const w = Number(fd.get('weight'));
      if (!w || w <= 0) return;
      store.saveWeight({ date: todayISO(), weightKg: Number(toKg(w, unit).toFixed(2)) });
      showToast(`Logged ${w} ${unit} & synced calorie calibration!`);
      render();
      return;
    }

    if (form.id === 'weight-log-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const weightKg = toKg(Number(fd.get('weight')), unit);
      store.saveWeight({
        date: String(fd.get('date')),
        weightKg: Number(weightKg.toFixed(2)),
      });
      showToast('Weight saved & synced!');
      render();
      return;
    }

    if (form.id === 'shortcut-name-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get('shortcutName') || '').trim() || 'Sync IronPulse Steps';
      store.updateCalibration({ shortcutName: name });
      showToast(`Saved Shortcut name: "${name}"`);
      render();
      return;
    }

    if (form.id === 'weight-goal-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const heightCm = Number(fd.get('heightCm'));
      if (heightCm >= 100 && heightCm <= 240) {
        store.updateCalibration({ heightCm });
      }
      store.updateGoals({
        startWeightKg: Number(toKg(Number(fd.get('startWeight')), unit).toFixed(2)),
        targetWeightKg: Number(toKg(Number(fd.get('targetWeight')), unit).toFixed(2)),
      });
      showToast('Height & weight goal saved — BMI updated!');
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
        includeEpoc: fd.get('includeEpoc') === 'on',
      });
      showToast('Calibration saved!');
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
        showToast(`⌚ Calibration updated to ${suggested.toFixed(2)}×!`);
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
        dailySteps: Number(fd.get('dailySteps')),
      });
      showToast('Goals saved!');
      render();
      return;
    }
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  ingestHealthSyncFromURL();
  initTooltips();
  bindEvents();
  render();
  // Silently check Vercel Cloud Sync (Upstash Redis) in background
  const status = await store.pullFromCloud();
  if (status.mode === 'synced') {
    render();
  }
});
