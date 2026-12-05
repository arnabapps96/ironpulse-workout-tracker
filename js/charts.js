/**
 * Custom High-Craft SVG Data Visualization Engine
 * - Kinetic Triple Progress Rings (Calories, Days, Sets)
 * - Front & Back Anatomical Muscle Heatmap SVG
 * - 7-Axis Muscle Balance Radar Chart
 * - Weekly & Monthly Stacked Calorie Burn Bar Chart (Strength / Cardio / EPOC)
 * - Calorie Composition Glow Donut
 * - Weight Trajectory Smooth Area Chart + Goal Target Band
 * - 12-Week Athletic Consistency Pulse Matrix
 */

import { fromKg } from './calorieEngine.js';
import { formatISO, todayISO } from './store.js';

/**
 * 1. Kinetic Triple Progress Rings (Apple Fitness / Whoop inspired)
 */
export function renderKineticRingsSVG(metrics) {
  const { goals, readinessScore, statusTier } = metrics;

  const rings = [
    { r: 86, pct: goals.kcalPct, color: '#FF5A36', glow: 'rgba(255,90,54,0.55)', track: 'rgba(255,90,54,0.14)', label: 'Calories' },
    { r: 68, pct: goals.daysPct, color: '#C8FF2E', glow: 'rgba(200,255,46,0.5)', track: 'rgba(200,255,46,0.14)', label: 'Days' },
    { r: 50, pct: goals.setsPct, color: '#00E5FF', glow: 'rgba(0,229,255,0.5)', track: 'rgba(0,229,255,0.14)', label: 'Sets' },
  ];

  const ringMarkup = rings
    .map((ring, idx) => {
      const circ = 2 * Math.PI * ring.r;
      const safePct = Math.max(0, Math.min(100, ring.pct));
      const dashOffset = circ * (1 - safePct / 100);
      return `
        <circle cx="110" cy="110" r="${ring.r}" fill="none" stroke="${ring.track}" stroke-width="11" />
        <circle
          class="kinetic-ring-arc"
          cx="110" cy="110" r="${ring.r}"
          fill="none"
          stroke="url(#ringGrad${idx})"
          stroke-width="11"
          stroke-linecap="round"
          stroke-dasharray="${circ.toFixed(1)}"
          stroke-dashoffset="${dashOffset.toFixed(1)}"
          transform="rotate(-90 110 110)"
          style="filter: drop-shadow(0 0 6px ${ring.glow});"
        />
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 220 220" class="kinetic-rings-svg" role="img" aria-label="Kinetic status rings">
      <defs>
        <linearGradient id="ringGrad0" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FF8A3D" />
          <stop offset="100%" stop-color="#FF3D5A" />
        </linearGradient>
        <linearGradient id="ringGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#E2FF66" />
          <stop offset="100%" stop-color="#7CFF2B" />
        </linearGradient>
        <linearGradient id="ringGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#38F2FF" />
          <stop offset="100%" stop-color="#6366F1" />
        </linearGradient>
      </defs>
      ${ringMarkup}
      <text x="110" y="102" text-anchor="middle" fill="#F8FAFC" font-family="'Space Grotesk', sans-serif" font-size="30" font-weight="700">${readinessScore}</text>
      <text x="110" y="121" text-anchor="middle" fill="${statusTier.color}" font-family="'JetBrains Mono', monospace" font-size="9.5" font-weight="700" letter-spacing="1.4">${statusTier.badge}</text>
      <text x="110" y="135" text-anchor="middle" fill="#94A3B8" font-family="'Inter', sans-serif" font-size="8.5">PULSE SCORE</text>
    </svg>
  `;
}

/**
 * 2. Anatomical Muscle Heatmap SVG (Front & Back Athlete Silhouette)
 */
function heatColor(sets, maxSets) {
  if (!sets || sets <= 0) return { fill: '#172033', stroke: 'rgba(148,163,184,0.22)', glow: 'none', level: 'Rested' };
  const ratio = sets / Math.max(maxSets, 6);
  if (ratio >= 0.8) return { fill: '#FF5A36', stroke: '#FF9E7D', glow: 'drop-shadow(0 0 8px rgba(255,90,54,0.8))', level: 'Peak Load' };
  if (ratio >= 0.55) return { fill: '#F59E0B', stroke: '#FCD34D', glow: 'drop-shadow(0 0 6px rgba(245,158,11,0.65))', level: 'High Volume' };
  if (ratio >= 0.3) return { fill: '#8B5CF6', stroke: '#C4B5FD', glow: 'drop-shadow(0 0 6px rgba(139,92,246,0.65))', level: 'Moderate' };
  return { fill: '#00E5FF', stroke: '#7DF9FF', glow: 'drop-shadow(0 0 5px rgba(0,229,255,0.55))', level: 'Primed' };
}

export function renderMuscleHeatmapSVG(muscleSets) {
  const keys = ['chest', 'back', 'legs', 'shoulders', 'arms', 'core'];
  const maxSets = Math.max(...keys.map(k => muscleSets[k] || 0), 4);

  const c = {
    chest: heatColor(muscleSets.chest, maxSets),
    back: heatColor(muscleSets.back, maxSets),
    legs: heatColor(muscleSets.legs, maxSets),
    shoulders: heatColor(muscleSets.shoulders, maxSets),
    arms: heatColor(muscleSets.arms, maxSets),
    core: heatColor(muscleSets.core, maxSets),
  };

  const tt = (name, key) =>
    `data-tooltip="${name}: ${muscleSets[key] || 0} effective sets (${c[key].level})"`;

  return `
    <div class="heatmap-container">
      <svg viewBox="0 0 340 245" class="muscle-heatmap-svg" role="img" aria-label="Anatomical muscle heatmap">
        <!-- FRONT SILHOUETTE (x center ~85) -->
        <g transform="translate(10, 6)">
          <text x="75" y="12" text-anchor="middle" fill="#64748B" font-family="'JetBrains Mono', monospace" font-size="9" letter-spacing="1.8">FRONT</text>
          <!-- Head & Neck -->
          <circle cx="75" cy="34" r="12" fill="#131B2E" stroke="rgba(148,163,184,0.28)" stroke-width="1.2" />
          <rect x="70" y="46" width="10" height="7" rx="2" fill="#131B2E" />

          <!-- Shoulders (Front Delts) -->
          <path ${tt('Shoulders', 'shoulders')} d="M48 56 C42 58 37 66 38 75 L48 77 L53 60 Z" fill="${c.shoulders.fill}" stroke="${c.shoulders.stroke}" stroke-width="1.2" style="filter:${c.shoulders.glow}" class="muscle-zone" />
          <path ${tt('Shoulders', 'shoulders')} d="M102 56 C108 58 113 66 112 75 L102 77 L97 60 Z" fill="${c.shoulders.fill}" stroke="${c.shoulders.stroke}" stroke-width="1.2" style="filter:${c.shoulders.glow}" class="muscle-zone" />

          <!-- Chest (Pecs) -->
          <path ${tt('Chest', 'chest')} d="M53 56 L73 56 L73 82 C62 84 52 80 50 72 Z" fill="${c.chest.fill}" stroke="${c.chest.stroke}" stroke-width="1.2" style="filter:${c.chest.glow}" class="muscle-zone" />
          <path ${tt('Chest', 'chest')} d="M97 56 L77 56 L77 82 C88 84 98 80 100 72 Z" fill="${c.chest.fill}" stroke="${c.chest.stroke}" stroke-width="1.2" style="filter:${c.chest.glow}" class="muscle-zone" />

          <!-- Arms (Biceps & Forearms) -->
          <path ${tt('Arms', 'arms')} d="M38 77 L48 78 L45 104 L34 102 Z" fill="${c.arms.fill}" stroke="${c.arms.stroke}" stroke-width="1.1" style="filter:${c.arms.glow}" class="muscle-zone" />
          <path ${tt('Arms', 'arms')} d="M34 105 L44 107 L39 132 L31 130 Z" fill="${c.arms.fill}" stroke="${c.arms.stroke}" stroke-width="1.1" opacity="0.82" class="muscle-zone" />
          <path ${tt('Arms', 'arms')} d="M112 77 L102 78 L105 104 L116 102 Z" fill="${c.arms.fill}" stroke="${c.arms.stroke}" stroke-width="1.1" style="filter:${c.arms.glow}" class="muscle-zone" />
          <path ${tt('Arms', 'arms')} d="M116 105 L106 107 L111 132 L119 130 Z" fill="${c.arms.fill}" stroke="${c.arms.stroke}" stroke-width="1.1" opacity="0.82" class="muscle-zone" />

          <!-- Core & Abs -->
          <g ${tt('Core & Abs', 'core')} class="muscle-zone" style="filter:${c.core.glow}">
            <rect x="59" y="86" width="14" height="11" rx="3" fill="${c.core.fill}" stroke="${c.core.stroke}" stroke-width="1" />
            <rect x="77" y="86" width="14" height="11" rx="3" fill="${c.core.fill}" stroke="${c.core.stroke}" stroke-width="1" />
            <rect x="60" y="100" width="13" height="11" rx="3" fill="${c.core.fill}" stroke="${c.core.stroke}" stroke-width="1" />
            <rect x="77" y="100" width="13" height="11" rx="3" fill="${c.core.fill}" stroke="${c.core.stroke}" stroke-width="1" />
            <rect x="62" y="114" width="11" height="11" rx="3" fill="${c.core.fill}" stroke="${c.core.stroke}" stroke-width="1" />
            <rect x="77" y="114" width="11" height="11" rx="3" fill="${c.core.fill}" stroke="${c.core.stroke}" stroke-width="1" />
          </g>

          <!-- Legs (Quads & Calves) -->
          <path ${tt('Legs', 'legs')} d="M53 130 L73 132 L71 178 L55 176 C51 160 51 142 53 130 Z" fill="${c.legs.fill}" stroke="${c.legs.stroke}" stroke-width="1.2" style="filter:${c.legs.glow}" class="muscle-zone" />
          <path ${tt('Legs', 'legs')} d="M97 130 L77 132 L79 178 L95 176 C99 160 99 142 97 130 Z" fill="${c.legs.fill}" stroke="${c.legs.stroke}" stroke-width="1.2" style="filter:${c.legs.glow}" class="muscle-zone" />
          <path ${tt('Legs', 'legs')} d="M56 182 L70 183 L68 224 L58 224 Z" fill="${c.legs.fill}" stroke="${c.legs.stroke}" stroke-width="1.1" opacity="0.82" class="muscle-zone" />
          <path ${tt('Legs', 'legs')} d="M94 182 L80 183 L82 224 L92 224 Z" fill="${c.legs.fill}" stroke="${c.legs.stroke}" stroke-width="1.1" opacity="0.82" class="muscle-zone" />
        </g>

        <!-- Divider -->
        <line x1="170" y1="24" x2="170" y2="230" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 4" />

        <!-- BACK SILHOUETTE (x center ~255) -->
        <g transform="translate(180, 6)">
          <text x="75" y="12" text-anchor="middle" fill="#64748B" font-family="'JetBrains Mono', monospace" font-size="9" letter-spacing="1.8">BACK</text>
          <!-- Head & Neck -->
          <circle cx="75" cy="34" r="12" fill="#131B2E" stroke="rgba(148,163,184,0.28)" stroke-width="1.2" />
          <rect x="70" y="46" width="10" height="7" rx="2" fill="#131B2E" />

          <!-- Rear Delts / Shoulders -->
          <path ${tt('Shoulders', 'shoulders')} d="M48 56 C42 58 37 66 38 75 L48 77 L53 60 Z" fill="${c.shoulders.fill}" stroke="${c.shoulders.stroke}" stroke-width="1.2" style="filter:${c.shoulders.glow}" class="muscle-zone" />
          <path ${tt('Shoulders', 'shoulders')} d="M102 56 C108 58 113 66 112 75 L102 77 L97 60 Z" fill="${c.shoulders.fill}" stroke="${c.shoulders.stroke}" stroke-width="1.2" style="filter:${c.shoulders.glow}" class="muscle-zone" />

          <!-- Upper Back & Lats -->
          <path ${tt('Back (Traps & Lats)', 'back')} d="M54 55 L75 52 L96 55 L101 82 L88 106 L75 108 L62 106 L49 82 Z" fill="${c.back.fill}" stroke="${c.back.stroke}" stroke-width="1.2" style="filter:${c.back.glow}" class="muscle-zone" />
          <!-- Lower Back -->
          <path ${tt('Lower Back', 'back')} d="M62 109 L88 109 L85 126 L65 126 Z" fill="${c.back.fill}" stroke="${c.back.stroke}" stroke-width="1.1" opacity="0.88" class="muscle-zone" />

          <!-- Triceps & Forearms -->
          <path ${tt('Arms (Triceps)', 'arms')} d="M38 77 L48 78 L45 104 L34 102 Z" fill="${c.arms.fill}" stroke="${c.arms.stroke}" stroke-width="1.1" style="filter:${c.arms.glow}" class="muscle-zone" />
          <path ${tt('Arms', 'arms')} d="M34 105 L44 107 L39 132 L31 130 Z" fill="${c.arms.fill}" stroke="${c.arms.stroke}" stroke-width="1.1" opacity="0.82" class="muscle-zone" />
          <path ${tt('Arms (Triceps)', 'arms')} d="M112 77 L102 78 L105 104 L116 102 Z" fill="${c.arms.fill}" stroke="${c.arms.stroke}" stroke-width="1.1" style="filter:${c.arms.glow}" class="muscle-zone" />
          <path ${tt('Arms', 'arms')} d="M116 105 L106 107 L111 132 L119 130 Z" fill="${c.arms.fill}" stroke="${c.arms.stroke}" stroke-width="1.1" opacity="0.82" class="muscle-zone" />

          <!-- Glutes & Hamstrings & Calves -->
          <path ${tt('Legs (Glutes)', 'legs')} d="M54 128 L74 129 L74 150 C63 152 55 147 53 139 Z" fill="${c.legs.fill}" stroke="${c.legs.stroke}" stroke-width="1.2" style="filter:${c.legs.glow}" class="muscle-zone" />
          <path ${tt('Legs (Glutes)', 'legs')} d="M96 128 L76 129 L76 150 C87 152 95 147 97 139 Z" fill="${c.legs.fill}" stroke="${c.legs.stroke}" stroke-width="1.2" style="filter:${c.legs.glow}" class="muscle-zone" />
          <path ${tt('Legs (Hamstrings)', 'legs')} d="M55 152 L73 152 L71 180 L57 179 Z" fill="${c.legs.fill}" stroke="${c.legs.stroke}" stroke-width="1.1" style="filter:${c.legs.glow}" class="muscle-zone" />
          <path ${tt('Legs (Hamstrings)', 'legs')} d="M95 152 L77 152 L79 180 L93 179 Z" fill="${c.legs.fill}" stroke="${c.legs.stroke}" stroke-width="1.1" style="filter:${c.legs.glow}" class="muscle-zone" />
          <path ${tt('Legs (Calves)', 'legs')} d="M57 184 L70 185 L68 224 L59 224 Z" fill="${c.legs.fill}" stroke="${c.legs.stroke}" stroke-width="1.1" opacity="0.84" class="muscle-zone" />
          <path ${tt('Legs (Calves)', 'legs')} d="M93 184 L80 185 L82 224 L91 224 Z" fill="${c.legs.fill}" stroke="${c.legs.stroke}" stroke-width="1.1" opacity="0.84" class="muscle-zone" />
        </g>
      </svg>

      <div class="heatmap-legend">
        <span class="legend-item"><i style="background:#172033;border:1px solid rgba(148,163,184,0.3)"></i>Rested</span>
        <span class="legend-item"><i style="background:#00E5FF"></i>Primed</span>
        <span class="legend-item"><i style="background:#8B5CF6"></i>Moderate</span>
        <span class="legend-item"><i style="background:#F59E0B"></i>High</span>
        <span class="legend-item"><i style="background:#FF5A36"></i>Peak</span>
      </div>
    </div>
  `;
}

/**
 * 3. 7-Axis Muscle & Cardio Balance Radar Chart
 */
export function renderMuscleRadarSVG(muscleSets) {
  const axes = [
    { key: 'chest', label: 'Chest' },
    { key: 'back', label: 'Back' },
    { key: 'legs', label: 'Legs' },
    { key: 'shoulders', label: 'Shoulders' },
    { key: 'arms', label: 'Arms' },
    { key: 'core', label: 'Core' },
    { key: 'cardio', label: 'Cardio' },
  ];

  const cx = 150;
  const cy = 135;
  const maxR = 92;
  const maxVal = Math.max(...axes.map(a => muscleSets[a.key] || 0), 6);

  const pointAt = (idx, ratio) => {
    const angle = (Math.PI * 2 * idx) / axes.length - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    };
  };

  // Concentric polygon rings
  const webs = [0.25, 0.5, 0.75, 1.0]
    .map(lvl => {
      const pts = axes.map((_, i) => {
        const p = pointAt(i, lvl);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      }).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1" />`;
    })
    .join('');

  // Spokes + Labels
  const spokes = axes
    .map((a, i) => {
      const end = pointAt(i, 1);
      const lbl = pointAt(i, 1.24);
      const val = muscleSets[a.key] || 0;
      return `
        <line x1="${cx}" y1="${cy}" x2="${end.x.toFixed(1)}" y2="${end.y.toFixed(1)}" stroke="rgba(255,255,255,0.07)" stroke-width="1" />
        <text x="${lbl.x.toFixed(1)}" y="${(lbl.y - 3).toFixed(1)}" text-anchor="middle" fill="#CBD5E1" font-family="'Inter', sans-serif" font-size="10" font-weight="600">${a.label}</text>
        <text x="${lbl.x.toFixed(1)}" y="${(lbl.y + 9).toFixed(1)}" text-anchor="middle" fill="#00E5FF" font-family="'JetBrains Mono', monospace" font-size="9">${val}</text>
      `;
    })
    .join('');

  // Data polygon
  const dataPoints = axes.map((a, i) => {
    const ratio = Math.max(0.08, (muscleSets[a.key] || 0) / maxVal);
    return pointAt(i, ratio);
  });
  const polyStr = dataPoints.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  const dots = dataPoints
    .map((p, i) => {
      const a = axes[i];
      const val = muscleSets[a.key] || 0;
      return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="#C8FF2E" stroke="#07090F" stroke-width="1.5" data-tooltip="${a.label}: ${val} sets/units" style="filter: drop-shadow(0 0 5px rgba(200,255,46,0.85));" />`;
    })
    .join('');

  return `
    <svg viewBox="0 0 300 272" class="radar-svg" role="img" aria-label="Muscle balance radar">
      <defs>
        <linearGradient id="radarFill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="rgba(0, 229, 255, 0.36)" />
          <stop offset="100%" stop-color="rgba(200, 255, 46, 0.28)" />
        </linearGradient>
      </defs>
      ${webs}
      ${spokes}
      <polygon points="${polyStr}" fill="url(#radarFill)" stroke="#00E5FF" stroke-width="2" style="filter: drop-shadow(0 0 10px rgba(0,229,255,0.35));" />
      ${dots}
    </svg>
  `;
}

/**
 * 4. Stacked Calorie Burn Bar Chart (Weekly 7-day or Monthly 28-31-day)
 */
export function renderCalorieStackedChartSVG(dailySeries, period = 'weekly') {
  const width = 680;
  const height = 240;
  const padL = 44;
  const padR = 16;
  const padT = 22;
  const padB = 38;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxDayKcal = Math.max(...dailySeries.map(d => d.totalKcal), 400);
  const niceMax = Math.ceil(maxDayKcal / 100) * 100;

  // Horizontal grid lines
  const gridSteps = [0, 0.25, 0.5, 0.75, 1];
  const grid = gridSteps
    .map(r => {
      const y = padT + plotH * (1 - r);
      const val = Math.round(niceMax * r);
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="${r === 0 ? '' : '3 4'}" />
        <text x="${padL - 8}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="#64748B" font-family="'JetBrains Mono', monospace" font-size="9.5">${val}</text>
      `;
    })
    .join('');

  const n = dailySeries.length;
  const slotW = plotW / Math.max(n, 1);
  const barW = period === 'weekly' ? Math.min(42, slotW * 0.52) : Math.max(8, Math.min(16, slotW * 0.66));

  const bars = dailySeries
    .map((d, idx) => {
      const cx = padL + slotW * idx + slotW / 2;
      const x = cx - barW / 2;

      const stKcal = d.stepsKcal || 0;
      const sH = (d.strengthKcal / niceMax) * plotH;
      const cH = (d.cardioKcal / niceMax) * plotH;
      const stH = (stKcal / niceMax) * plotH;
      const eH = (d.epocKcal / niceMax) * plotH;

      const yStrength = padT + plotH - sH;
      const yCardio = yStrength - cH;
      const ySteps = yCardio - stH;
      const yEpoc = ySteps - eH;

      const modeTag = d.hasTrainer && d.hasSelf ? 'Trainer + Self' : d.hasTrainer ? 'Trainer' : d.hasSelf ? 'Self' : stKcal > 0 ? 'Steps Active' : 'Rest Day';
      const tooltipText = `${d.iso} (${modeTag}) • Total: ${d.totalKcal} kcal (Strength ${d.strengthKcal} · Cardio ${d.cardioKcal} · Steps ${stKcal} · Afterburn ${d.epocKcal})`;

      const showLabel = period === 'weekly' || idx === 0 || idx === n - 1 || (idx + 1) % 5 === 0 || d.isToday;
      const labelColor = d.isToday ? '#C8FF2E' : '#94A3B8';

      // Mode badge dot beneath bar
      const modeDot = d.count > 0
        ? `<circle cx="${cx.toFixed(1)}" cy="${padT + plotH + 9}" r="3" fill="${d.hasTrainer ? '#00E5FF' : '#C8FF2E'}" />`
        : stKcal > 0
          ? `<circle cx="${cx.toFixed(1)}" cy="${padT + plotH + 9}" r="2.5" fill="#8B5CF6" />`
          : '';

      const totalValLabel =
        period === 'weekly' && d.totalKcal > 0
          ? `<text x="${cx.toFixed(1)}" y="${Math.max(12, yEpoc - 6).toFixed(1)}" text-anchor="middle" fill="#E2E8F0" font-family="'JetBrains Mono', monospace" font-size="9.5" font-weight="600">${d.totalKcal}</text>`
          : '';

      return `
        <g class="bar-group" data-tooltip="${tooltipText}" data-date="${d.iso}">
          <rect x="${(cx - slotW / 2).toFixed(1)}" y="${padT}" width="${slotW.toFixed(1)}" height="${plotH}" fill="transparent" />
          ${d.totalKcal === 0 ? `<rect x="${x.toFixed(1)}" y="${(padT + plotH - 3).toFixed(1)}" width="${barW.toFixed(1)}" height="3" rx="1.5" fill="rgba(255,255,255,0.08)" />` : ''}
          ${sH > 0 ? `<rect x="${x.toFixed(1)}" y="${yStrength.toFixed(1)}" width="${barW.toFixed(1)}" height="${sH.toFixed(1)}" rx="3" fill="url(#barLime)" />` : ''}
          ${cH > 0 ? `<rect x="${x.toFixed(1)}" y="${yCardio.toFixed(1)}" width="${barW.toFixed(1)}" height="${cH.toFixed(1)}" rx="3" fill="url(#barCyan)" />` : ''}
          ${stH > 0 ? `<rect x="${x.toFixed(1)}" y="${ySteps.toFixed(1)}" width="${barW.toFixed(1)}" height="${stH.toFixed(1)}" rx="3" fill="url(#barViolet)" />` : ''}
          ${eH > 0 ? `<rect x="${x.toFixed(1)}" y="${yEpoc.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(2, eH).toFixed(1)}" rx="3" fill="url(#barCoral)" />` : ''}
          ${totalValLabel}
          ${modeDot}
          ${showLabel ? `<text x="${cx.toFixed(1)}" y="${height - 8}" text-anchor="middle" fill="${labelColor}" font-family="'Inter', sans-serif" font-size="10" font-weight="${d.isToday ? '700' : '500'}">${d.label}</text>` : ''}
        </g>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${width} ${height}" class="stacked-bar-svg" role="img" aria-label="Calorie burn breakdown chart">
      <defs>
        <linearGradient id="barLime" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#C8FF2E" />
          <stop offset="100%" stop-color="#65A30D" />
        </linearGradient>
        <linearGradient id="barCyan" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#00E5FF" />
          <stop offset="100%" stop-color="#2563EB" />
        </linearGradient>
        <linearGradient id="barViolet" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#A78BFA" />
          <stop offset="100%" stop-color="#7C3AED" />
        </linearGradient>
        <linearGradient id="barCoral" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#FF8A3D" />
          <stop offset="100%" stop-color="#FF3D5A" />
        </linearGradient>
      </defs>
      ${grid}
      ${bars}
    </svg>
  `;
}

/**
 * 5. Calorie Composition Glow Donut
 */
export function renderCalorieCompositionDonutSVG(strengthKcal, cardioKcal, epocKcal, stepsKcal = 0) {
  const total = Math.max(1, strengthKcal + cardioKcal + epocKcal + stepsKcal);
  const r = 68;
  const circ = 2 * Math.PI * r;

  const segs = [
    { val: strengthKcal, color: '#C8FF2E', label: 'Strength' },
    { val: cardioKcal, color: '#00E5FF', label: 'Cardio' },
    { val: stepsKcal, color: '#8B5CF6', label: 'Daily Steps' },
    { val: epocKcal, color: '#FF5A36', label: 'Afterburn' },
  ];

  let offset = 0;
  const arcs = segs
    .map(s => {
      const frac = s.val / total;
      const len = frac * circ;
      const curOffset = offset;
      offset += len;
      if (s.val <= 0) return '';
      return `
        <circle
          cx="95" cy="95" r="${r}"
          fill="none"
          stroke="${s.color}"
          stroke-width="15"
          stroke-dasharray="${Math.max(0, len - 3).toFixed(1)} ${(circ - Math.max(0, len - 3)).toFixed(1)}"
          stroke-dashoffset="${(-curOffset).toFixed(1)}"
          transform="rotate(-90 95 95)"
          data-tooltip="${s.label}: ${s.val} kcal (${Math.round(frac * 100)}%)"
        />
      `;
    })
    .join('');

  const displayTotal = strengthKcal + cardioKcal + epocKcal + stepsKcal;
  return `
    <svg viewBox="0 0 190 190" class="donut-svg" role="img" aria-label="Calorie composition donut">
      <circle cx="95" cy="95" r="${r}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="15" />
      ${arcs}
      <text x="95" y="92" text-anchor="middle" fill="#F8FAFC" font-family="'Space Grotesk', sans-serif" font-size="23" font-weight="700">${displayTotal.toLocaleString()}</text>
      <text x="95" y="110" text-anchor="middle" fill="#94A3B8" font-family="'JetBrains Mono', monospace" font-size="9.5" letter-spacing="1.2">TOTAL KCAL</text>
    </svg>
  `;
}

/**
 * 6. Smooth Body Weight Trajectory Area Chart with Goal Target Line
 */
export function renderWeightTrendChartSVG(weightMetrics, unit = 'kg') {
  const { entries, targetKg } = weightMetrics;
  const width = 680;
  const height = 245;
  const padL = 52;
  const padR = 24;
  const padT = 24;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  if (!entries.length) {
    return `<div class="empty-chart">Log your first weigh-in to unlock the Weight Trajectory Chart.</div>`;
  }

  const values = entries.map(e => fromKg(e.weightKg, unit));
  const targetVal = fromKg(targetKg, unit);
  const allVals = [...values, targetVal];
  const minVal = Math.floor(Math.min(...allVals) - 1.2);
  const maxVal = Math.ceil(Math.max(...allVals) + 1.2);
  const span = Math.max(1, maxVal - minVal);

  const xFor = i => (entries.length === 1 ? padL + plotW / 2 : padL + (i / (entries.length - 1)) * plotW);
  const yFor = v => padT + plotH - ((v - minVal) / span) * plotH;

  // Grid lines
  const grid = [0, 0.25, 0.5, 0.75, 1]
    .map(r => {
      const val = minVal + span * r;
      const y = yFor(val);
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 4" />
        <text x="${padL - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="#64748B" font-family="'JetBrains Mono', monospace" font-size="9.5">${val.toFixed(1)}</text>
      `;
    })
    .join('');

  // Smooth Catmull-Rom / cubic path
  const pts = entries.map((e, i) => ({ x: xFor(i), y: yFor(fromKg(e.weightKg, unit)), entry: e }));
  let linePath = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const midX = ((p0.x + p1.x) / 2).toFixed(1);
    linePath += ` C ${midX} ${p0.y.toFixed(1)}, ${midX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }

  const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  // Target line
  const targetY = yFor(targetVal);
  const targetLine = `
    <line x1="${padL}" y1="${targetY.toFixed(1)}" x2="${width - padR}" y2="${targetY.toFixed(1)}" stroke="#C8FF2E" stroke-width="1.4" stroke-dasharray="6 4" opacity="0.8" />
    <rect x="${width - padR - 92}" y="${(targetY - 19).toFixed(1)}" width="90" height="16" rx="4" fill="rgba(200,255,46,0.16)" stroke="rgba(200,255,46,0.4)" />
    <text x="${width - padR - 47}" y="${(targetY - 8).toFixed(1)}" text-anchor="middle" fill="#C8FF2E" font-family="'JetBrains Mono', monospace" font-size="9" font-weight="600">GOAL ${targetVal.toFixed(1)} ${unit}</text>
  `;

  // Points & X-axis labels
  const stepLabel = Math.max(1, Math.ceil(entries.length / 7));
  const nodes = pts
    .map((p, idx) => {
      const wDisp = fromKg(p.entry.weightKg, unit).toFixed(1);
      const tip = `${p.entry.date}: ${wDisp} ${unit}`;
      const showLbl = idx === 0 || idx === pts.length - 1 || idx % stepLabel === 0;
      const shortDate = p.entry.date.slice(5);
      return `
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.8" fill="#07090F" stroke="#10B981" stroke-width="2.5" data-tooltip="${tip}" style="cursor:pointer; filter: drop-shadow(0 0 6px rgba(16,185,129,0.75));" />
        ${showLbl ? `<text x="${p.x.toFixed(1)}" y="${height - 10}" text-anchor="middle" fill="#94A3B8" font-family="'JetBrains Mono', monospace" font-size="9.5">${shortDate}</text>` : ''}
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${width} ${height}" class="weight-chart-svg" role="img" aria-label="Weight trajectory chart">
      <defs>
        <linearGradient id="weightAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="rgba(16, 185, 129, 0.34)" />
          <stop offset="100%" stop-color="rgba(16, 185, 129, 0.0)" />
        </linearGradient>
      </defs>
      ${grid}
      ${targetLine}
      <path d="${areaPath}" fill="url(#weightAreaGrad)" />
      <path d="${linePath}" fill="none" stroke="#10B981" stroke-width="2.8" stroke-linecap="round" style="filter: drop-shadow(0 0 8px rgba(16,185,129,0.5));" />
      ${nodes}
    </svg>
  `;
}

/**
 * 7. Compact Weight Sparkline for Dashboard
 */
export function renderMiniWeightSparklineSVG(entries, unit = 'kg') {
  if (!entries || entries.length < 2) return '';
  const recent = entries.slice(-10);
  const vals = recent.map(e => fromKg(e.weightKg, unit));
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = Math.max(0.5, max - min);
  const w = 160;
  const h = 44;
  const pts = vals.map((v, i) => ({
    x: 4 + (i / (vals.length - 1)) * (w - 8),
    y: 6 + (1 - (v - min) / span) * (h - 12),
  }));
  const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const last = pts[pts.length - 1];
  return `
    <svg viewBox="0 0 ${w} ${h}" class="sparkline-svg">
      <path d="${d}" fill="none" stroke="#10B981" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="3.5" fill="#C8FF2E" />
    </svg>
  `;
}

/**
 * 8. 12-Week Athletic Consistency Pulse Matrix (84 days)
 */
export function renderConsistencyMatrixSVG(workouts) {
  const byDate = new Map();
  workouts.forEach(w => {
    const cur = byDate.get(w.date) || { count: 0, trainer: false, self: false };
    cur.count += 1;
    if (w.mode === 'trainer') cur.trainer = true;
    else cur.self = true;
    byDate.set(w.date, cur);
  });

  // Build 12 weeks ending at this week's Sunday
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const dayOfWeek = (today.getDay() + 6) % 7;
  const endSun = new Date(today);
  endSun.setDate(today.getDate() + (6 - dayOfWeek));

  const startMon = new Date(endSun);
  startMon.setDate(endSun.getDate() - (12 * 7 - 1));

  const todayStr = todayISO();
  const cell = 14;
  const gap = 4;
  const cells = [];

  for (let wIdx = 0; wIdx < 12; wIdx++) {
    for (let dIdx = 0; dIdx < 7; dIdx++) {
      const cur = new Date(startMon);
      cur.setDate(startMon.getDate() + wIdx * 7 + dIdx);
      const iso = formatISO(cur);
      const info = byDate.get(iso);
      const isFuture = iso > todayStr;

      let fill = 'rgba(255,255,255,0.05)';
      let glow = '';
      let label = `${iso}: Rest Day`;
      if (isFuture) {
        fill = 'rgba(255,255,255,0.02)';
        label = `${iso}: Upcoming`;
      } else if (info) {
        if (info.trainer && info.self) {
          fill = '#8B5CF6';
          glow = 'filter:drop-shadow(0 0 4px rgba(139,92,246,0.75))';
          label = `${iso}: Trainer + Self (${info.count} sessions)`;
        } else if (info.trainer) {
          fill = '#00E5FF';
          glow = 'filter:drop-shadow(0 0 4px rgba(0,229,255,0.7))';
          label = `${iso}: Trainer Enabled (${info.count} session)`;
        } else {
          fill = '#C8FF2E';
          glow = 'filter:drop-shadow(0 0 4px rgba(200,255,46,0.7))';
          label = `${iso}: Self Workout (${info.count} session)`;
        }
      }

      const x = 26 + wIdx * (cell + gap);
      const y = 10 + dIdx * (cell + gap);
      const stroke = iso === todayStr ? 'stroke="#F8FAFC" stroke-width="1.4"' : '';

      cells.push(
        `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3.5" fill="${fill}" ${stroke} style="${glow}" data-tooltip="${label}" />`
      );
    }
  }

  const dayLabels = ['M', '', 'W', '', 'F', '', 'S']
    .map((l, idx) =>
      l ? `<text x="14" y="${21 + idx * (cell + gap)}" text-anchor="middle" fill="#64748B" font-family="'JetBrains Mono', monospace" font-size="9">${l}</text>` : ''
    )
    .join('');

  return `
    <svg viewBox="0 0 248 142" class="consistency-matrix-svg" role="img" aria-label="12 week workout consistency matrix">
      ${dayLabels}
      ${cells.join('')}
    </svg>
  `;
}

/**
 * 9. Daily Steps Bar Chart (Weekly or Monthly) with Daily Goal Target Line
 */
export function renderStepsBarChartSVG(dailySeries, stepGoal = 8000, period = 'weekly') {
  const width = 680;
  const height = 195;
  const padL = 48;
  const padR = 16;
  const padT = 22;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxSteps = Math.max(...dailySeries.map(d => d.steps || 0), stepGoal, 2000);
  const niceMax = Math.ceil(maxSteps / 2000) * 2000;

  const yFor = v => padT + plotH - (v / niceMax) * plotH;
  const goalY = yFor(stepGoal);

  const grid = [0, 0.5, 1]
    .map(r => {
      const val = Math.round(niceMax * r);
      const y = yFor(val);
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="${r === 0 ? '' : '3 4'}" />
        <text x="${padL - 8}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="#64748B" font-family="'JetBrains Mono', monospace" font-size="9">${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}</text>
      `;
    })
    .join('');

  const n = dailySeries.length;
  const slotW = plotW / Math.max(n, 1);
  const barW = period === 'weekly' ? Math.min(38, slotW * 0.5) : Math.max(8, Math.min(15, slotW * 0.65));

  const bars = dailySeries
    .map((d, idx) => {
      const steps = d.steps || 0;
      const cx = padL + slotW * idx + slotW / 2;
      const x = cx - barW / 2;
      const h = (steps / niceMax) * plotH;
      const y = padT + plotH - h;
      const hitGoal = steps >= stepGoal;
      const showLabel = period === 'weekly' || idx === 0 || idx === n - 1 || (idx + 1) % 5 === 0 || d.isToday;
      const tip = `${d.iso}: ${steps.toLocaleString()} steps${hitGoal ? ' (Goal hit!)' : ''}`;
      return `
        <g class="bar-group" data-tooltip="${tip}">
          <rect x="${(cx - slotW / 2).toFixed(1)}" y="${padT}" width="${slotW.toFixed(1)}" height="${plotH}" fill="transparent" />
          ${steps === 0 ? `<rect x="${x.toFixed(1)}" y="${(padT + plotH - 3).toFixed(1)}" width="${barW.toFixed(1)}" height="3" rx="1.5" fill="rgba(255,255,255,0.07)" />` : `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="3.5" fill="${hitGoal ? 'url(#stepHitGrad)' : 'url(#stepBaseGrad)'}" />`}
          ${period === 'weekly' && steps > 0 ? `<text x="${cx.toFixed(1)}" y="${Math.max(12, y - 5).toFixed(1)}" text-anchor="middle" fill="#E2E8F0" font-family="'JetBrains Mono', monospace" font-size="9">${steps >= 1000 ? `${(steps / 1000).toFixed(1)}k` : steps}</text>` : ''}
          ${showLabel ? `<text x="${cx.toFixed(1)}" y="${height - 8}" text-anchor="middle" fill="${d.isToday ? '#C8FF2E' : '#94A3B8'}" font-family="'Inter', sans-serif" font-size="10">${d.label}</text>` : ''}
        </g>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${width} ${height}" class="stacked-bar-svg" role="img" aria-label="Daily steps chart">
      <defs>
        <linearGradient id="stepHitGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#C8FF2E" />
          <stop offset="100%" stop-color="#10B981" />
        </linearGradient>
        <linearGradient id="stepBaseGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#6366F1" />
        </linearGradient>
      </defs>
      ${grid}
      <line x1="${padL}" y1="${goalY.toFixed(1)}" x2="${width - padR}" y2="${goalY.toFixed(1)}" stroke="#C8FF2E" stroke-width="1.2" stroke-dasharray="5 4" opacity="0.7" />
      ${bars}
    </svg>
  `;
}
