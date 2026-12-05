/**
 * Vercel Serverless Function: /api/steps
 * Enables SILENT background Apple Health Shortcuts sync (without even opening Safari!).
 *
 * Usage from iOS Shortcuts ("Get Contents of URL"):
 *   POST https://your-app.vercel.app/api/steps
 *   Headers: x-sync-key: <YOUR_SYNC_PIN>, Content-Type: application/json
 *   Body: { "steps": 8540, "weightKg": 75.2 }
 *
 * Or simple GET URL from Shortcuts:
 *   https://your-app.vercel.app/api/steps?key=<YOUR_SYNC_PIN>&steps=8540
 */

const REDIS_KEY = 'ironpulse:state:v2';

function getRedisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
  return { url: url.replace(/\/$/, ''), token };
}

async function redisGet(cfg, key) {
  const res = await fetch(`${cfg.url}/`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(['GET', key]),
  });
  if (!res.ok) throw new Error(`Redis GET failed: ${res.status}`);
  const data = await res.json();
  if (!data?.result) return null;
  return typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
}

async function redisSet(cfg, key, value) {
  const res = await fetch(`${cfg.url}/`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(['SET', key, JSON.stringify(value)]),
  });
  if (!res.ok) throw new Error(`Redis SET failed: ${res.status}`);
  return res.json();
}

function localTodayISO(timeZone = 'Asia/Kolkata') {
  try {
    // en-CA formats reliably as YYYY-MM-DD in the target IANA timezone
    return new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    // Fallback to IST (+05:30) if an invalid timezone string was passed
    const ist = new Date(Date.now() + 330 * 60 * 1000);
    return ist.toISOString().slice(0, 10);
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  const cfg = getRedisConfig();
  if (!cfg.url || !cfg.token) {
    return res.status(503).json({
      ok: false,
      error: 'Cloud database not connected yet. Add Upstash Redis (Free) in Vercel Storage.',
    });
  }

  const requiredSecret = (process.env.SYNC_SECRET || '').trim();
  const body = req.method === 'POST' && req.body
    ? (typeof req.body === 'string' ? JSON.parse(req.body) : req.body)
    : {};
  const providedSecret = String(req.headers['x-sync-key'] || req.query?.key || body.key || '').trim();

  if (requiredSecret && providedSecret !== requiredSecret) {
    return res.status(401).json({ ok: false, error: 'Invalid Sync PIN' });
  }

  const rawSteps = body.steps ?? req.query?.steps;
  const rawWeight = body.weightKg ?? body.weight ?? req.query?.weight;
  const rawDate = body.date ?? req.query?.date;
  const rawTz = body.tz ?? req.query?.tz;

  try {
    const existing = (await redisGet(cfg, REDIS_KEY)) || {};
    const state = existing.state || {
      version: 2,
      calibration: { weightKg: 75, heightCm: 175, age: 28, sex: 'male', personalFactor: 1.0, trainerBoostPct: 10, includeEpoc: true, unit: 'kg', timezone: 'Asia/Kolkata' },
      goals: { weeklyDays: 4, weeklyKcal: 2000, weeklySets: 50, monthlyDays: 16, monthlyKcal: 8500, monthlySets: 200, dailySteps: 8000, targetWeightKg: 72, startWeightKg: 75 },
      workouts: [],
      weights: [],
      steps: {},
      customExercises: [],
    };

    const tz = String(rawTz || state.calibration?.timezone || process.env.USER_TIMEZONE || 'Asia/Kolkata').trim();
    const date = rawDate && /^\d{4}-\d{2}-\d{2}$/.test(String(rawDate)) ? String(rawDate) : localTodayISO(tz);

    if (!state.steps || typeof state.steps !== 'object') state.steps = {};
    if (!Array.isArray(state.weights)) state.weights = [];

    const result = { ok: true, date, timezone: tz };

    if (rawSteps !== undefined && rawSteps !== '') {
      const stepsNum = Math.max(0, Math.round(Number(String(rawSteps).replace(/,/g, '')) || 0));
      state.steps[date] = {
        count: stepsNum,
        source: 'apple_health',
        updatedAt: new Date().toISOString(),
      };
      result.steps = stepsNum;
    }

    if (rawWeight !== undefined && rawWeight !== '') {
      const wNum = Number(String(rawWeight).replace(/,/g, ''));
      if (!Number.isNaN(wNum) && wNum > 20 && wNum < 350) {
        const idx = state.weights.findIndex(w => w.date === date);
        const rec = { id: `wt_ah_${date}`, date, weightKg: Number(wNum.toFixed(2)) };
        if (idx >= 0) state.weights[idx] = { ...state.weights[idx], weightKg: rec.weightKg };
        else state.weights.push(rec);
        state.weights.sort((a, b) => a.date.localeCompare(b.date));
        state.calibration = { ...(state.calibration || {}), weightKg: rec.weightKg };
        result.weightKg = rec.weightKg;
      }
    }

    const updatedAt = new Date().toISOString();
    await redisSet(cfg, REDIS_KEY, { state, updatedAt });
    return res.status(200).json({ ...result, updatedAt });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || 'Failed to sync steps' });
  }
}
