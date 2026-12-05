/**
 * Vercel Serverless Function: /api/sync
 * Zero-dependency cloud persistence backed by Upstash Redis Free Tier (Vercel Marketplace).
 * Automatically uses UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN (or KV_REST_API_URL / KV_REST_API_TOKEN).
 * Secured by SYNC_SECRET environment variable (your personal Sync PIN).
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

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  const cfg = getRedisConfig();
  if (!cfg.url || !cfg.token) {
    return res.status(200).json({
      configured: false,
      message: 'Cloud database not connected yet. Add Upstash Redis (Free) in Vercel Storage.',
    });
  }

  const requiredSecret = (process.env.SYNC_SECRET || '').trim();
  const providedSecret = String(req.headers['x-sync-key'] || req.query?.key || '').trim();
  if (requiredSecret && providedSecret !== requiredSecret) {
    return res.status(401).json({ configured: true, error: 'Invalid Sync PIN' });
  }

  try {
    if (req.method === 'GET') {
      const payload = await redisGet(cfg, REDIS_KEY);
      return res.status(200).json({
        configured: true,
        state: payload?.state || null,
        updatedAt: payload?.updatedAt || null,
      });
    }

    if (req.method === 'PUT' || req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!body || !body.state || typeof body.state !== 'object') {
        return res.status(400).json({ error: 'Missing state object' });
      }
      const updatedAt = new Date().toISOString();
      await redisSet(cfg, REDIS_KEY, { state: body.state, updatedAt });
      return res.status(200).json({ ok: true, configured: true, updatedAt });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Cloud sync error' });
  }
}
