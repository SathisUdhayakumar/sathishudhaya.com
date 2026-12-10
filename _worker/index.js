// Passcode gate for locked case studies. Everything else is served straight from the static assets.
const LOCKED = {
  '/side-navigation/': { code: '0101', cookie: 'lk_sn', token: 'b2ddad29bf33b68d9081b53c2da3b213', page: '/locked/side-navigation/' },
};

function lockFor(path) {
  for (const p in LOCKED) if (path === p || path === p.slice(0, -1) || path.startsWith(p)) return [p, LOCKED[p]];
  return null;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const hit = lockFor(url.pathname);
    if (!hit) return env.ASSETS.fetch(req);
    const [base, L] = hit;
    const cookies = (req.headers.get('Cookie') || '').split(/;\s*/);
    if (req.method === 'POST') {
      let code = '';
      try { code = String((await req.formData()).get('code') || '').trim(); } catch (e) {}
      if (code === L.code) {
        return new Response(null, { status: 303, headers: {
          Location: base,
          'Set-Cookie': L.cookie + '=' + L.token + '; Path=' + base + '; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax',
          'Cache-Control': 'no-store' } });
      }
      return new Response(null, { status: 303, headers: { Location: base + '?wrong=1', 'Cache-Control': 'no-store' } });
    }
    if (cookies.includes(L.cookie + '=' + L.token)) {
      const res = await env.ASSETS.fetch(req);
      const out = new Response(res.body, res);
      out.headers.set('Cache-Control', 'private, no-store');
      out.headers.set('X-Robots-Tag', 'noindex');
      return out;
    }
    // Locked: show the passcode page (HTML only; any other file under the path is refused).
    const accept = req.headers.get('Accept') || '';
    if (url.pathname !== base && url.pathname !== base.slice(0, -1) && !accept.includes('text/html')) return new Response('Locked', { status: 401 });
    const page = await env.ASSETS.fetch(new Request(new URL(L.page, url.origin), { headers: { Accept: 'text/html' } }));
    const out = new Response(page.body, { status: 401, headers: page.headers });
    out.headers.set('Cache-Control', 'no-store');
    out.headers.set('X-Robots-Tag', 'noindex');
    return out;
  },
};
