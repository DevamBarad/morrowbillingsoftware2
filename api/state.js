const crypto = require('node:crypto');

function safeEqual(a, b) {
  const left = Buffer.from(String(a || ''));
  const right = Buffer.from(String(b || ''));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET', 'PUT'].includes(req.method)) {
    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const password = process.env.BILLING_ACCESS_PASSWORD;
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!password || !supabaseUrl || !serviceKey) {
    return res.status(500).json({ error: 'Server is not configured. Add the required Vercel environment variables.' });
  }
  if (!safeEqual(req.headers['x-billing-password'], password)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const endpoint = `${supabaseUrl.replace(/\/$/, '')}/rest/v1/billing_state`;
  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'Content-Type': 'application/json'
  };

  try {
    if (req.method === 'GET') {
      const response = await fetch(`${endpoint}?id=eq.main&select=data`, { headers });
      if (!response.ok) throw new Error(await response.text());
      const rows = await response.json();
      return res.status(200).json({ data: rows[0]?.data || null });
    }

    const payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (!payload || !payload.data || typeof payload.data !== 'object') {
      return res.status(400).json({ error: 'Expected a data object.' });
    }
    const body = JSON.stringify({ id: 'main', data: payload.data, updated_at: new Date().toISOString() });
    if (body.length > 4_000_000) return res.status(413).json({ error: 'Workspace data is too large.' });

    const response = await fetch(`${endpoint}?on_conflict=id`, {
      method: 'POST',
      headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
      body
    });
    if (!response.ok) throw new Error(await response.text());
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Billing storage error:', error);
    return res.status(502).json({ error: 'Could not access cloud database.' });
  }
};
