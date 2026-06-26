// gorgon-api Worker — gorgon.live cloud persistence
// Routes:
//   GET  /health                 -> { ok: true, ts }
//   GET  /system/state           -> { state, lastModified } | 404 if never written
//   PUT  /system/state           -> { ok: true, lastModified } ; body: { state, lastModified }
//
// Auth: every route except /health requires `Authorization: Bearer <DEVICE_TOKEN>`.
// DEVICE_TOKEN is a Cloudflare secret. CORS allows gorgon.live and *.github.io.

const ALLOWED_ORIGINS = [
  'https://gorgon.live',
  'https://www.gorgon.live',
  'https://countbrackmoor.github.io',
];

function corsHeaders(origin) {
  const allow = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'GET, PUT, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(origin) },
  });
}

function checkAuth(request, env) {
  const header = request.headers.get('Authorization') || '';
  const match = header.match(/^Bearer\s+(.+)$/);
  if (!match) return false;
  if (!env.DEVICE_TOKEN) return false;
  return match[1] === env.DEVICE_TOKEN;
}

async function handleSystemState(request, env, origin) {
  if (request.method === 'GET') {
    const raw = await env.GORGON_KV.get('system:state');
    if (!raw) return json({ state: null, lastModified: null }, 200, origin);
    try {
      const parsed = JSON.parse(raw);
      return json(parsed, 200, origin);
    } catch (e) {
      return json({ error: 'corrupt_state' }, 500, origin);
    }
  }
  if (request.method === 'PUT') {
    let body;
    try { body = await request.json(); }
    catch (e) { return json({ error: 'invalid_json' }, 400, origin); }
    if (!body || typeof body !== 'object' || !body.state) {
      return json({ error: 'missing_state' }, 400, origin);
    }
    const lastModified = body.lastModified || new Date().toISOString();
    const payload = JSON.stringify({ state: body.state, lastModified });
    await env.GORGON_KV.put('system:state', payload);
    return json({ ok: true, lastModified }, 200, origin);
  }
  return json({ error: 'method_not_allowed' }, 405, origin);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    if (url.pathname === '/health') {
      return json({ ok: true, ts: new Date().toISOString() }, 200, origin);
    }

    if (!checkAuth(request, env)) {
      return json({ error: 'unauthorized' }, 401, origin);
    }

    if (url.pathname === '/system/state') {
      return handleSystemState(request, env, origin);
    }

    return json({ error: 'not_found', path: url.pathname }, 404, origin);
  },
};
