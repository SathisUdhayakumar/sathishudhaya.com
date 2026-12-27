/* Sends a short Telegram and Slack message when someone opens the site.
   Only /api/visit is handled here. Everything else is served as plain files.
   Settings (add them in Cloudflare as type Secret, never in this public repo):
     TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, SLACK_WEBHOOK_URL
   A platform with no settings is skipped. IP addresses are never sent or saved. */

const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|embedly|whatsapp\/|pingdom|uptime|python|curl|wget/i;

const NAMES = {
  '/': 'Home', '/app-shell': 'App shell', '/attendance': 'Attendance', '/autolog': 'AutoLog',
  '/custom-columns': 'Custom columns', '/deliveries': 'Deliveries', '/design-system': 'Design system',
  '/hanomi': 'Hanomi', '/spi': 'SPI Service', '/tasks': 'Tasks',
};

function pageName(path) {
  const p = String(path || '').replace(/\/+$/, '') || '/';
  if (NAMES[p]) return NAMES[p];
  const m = p.match(/^(\/[a-z-]+)\/(screens|components)$/);
  return m && NAMES[m[1]] ? `${NAMES[m[1]]}, ${m[2]}` : 'Other page';
}

function device(ua, touch) {
  if (/iPhone/.test(ua)) return 'iPhone';
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && touch)) return 'iPad';
  if (/Android/.test(ua)) return /Mobile/.test(ua) ? 'Android phone' : 'Android tablet';
  if (/Windows/.test(ua)) return 'Windows computer';
  if (/Macintosh/.test(ua)) return 'Mac';
  if (/CrOS/.test(ua)) return 'Chromebook';
  if (/Linux/.test(ua)) return 'Linux computer';
  return 'Unknown device';
}

function browser(ua) {
  const list = [[/LinkedInApp/, 'LinkedIn app'], [/Instagram/, 'Instagram app'], [/FBAN|FBAV/, 'Facebook app'],
    [/Edg/, 'Edge'], [/OPR\//, 'Opera'], [/SamsungBrowser/, 'Samsung Internet'], [/Firefox|FxiOS/, 'Firefox'],
    [/Chrome|CriOS/, 'Chrome'], [/Safari/, 'Safari']];
  const hit = list.find(([re]) => re.test(ua));
  return hit ? hit[1] : 'Unknown browser';
}

function place(cf) {
  let country = cf.country || '';
  try { country = new Intl.DisplayNames(['en'], { type: 'region' }).of(country) || country; } catch (e) {}
  return [cf.city, cf.region !== cf.city && cf.region, country].filter(Boolean).join(', ') || 'Unknown place';
}

/* Only plain characters pass, so nobody can put links or mentions in the alert. */
const clean = (v, allowed, max) => (typeof v === 'string' ? v.replace(allowed, '').slice(0, max) : '');

export function message(data, ua, cf) {
  const ref = clean(data.ref, /[^\w-]/g, 40);
  const from = clean(data.from, /[^\w.-]/g, 60);
  const count = Number.isInteger(data.count) && data.count > 1 && data.count < 1000 ? data.count : 1;
  return [
    ref ? `👀 Portfolio opened from the ${ref} link` : '👀 Portfolio opened',
    `📍 ${place(cf)}`,
    `📱 ${device(ua, data.touch === true)}, ${browser(ua)}`,
    `📄 ${pageName(data.page)}`,
    from && `🔗 Came from ${from}`,
    count > 1 && `🔁 Visit number ${count} from this browser`,
  ].filter(Boolean).join('\n');
}

async function post(name, url, body) {
  try {
    const r = await fetch(url, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body), signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) console.error(`${name} did not accept the alert, status ${r.status}`);
  } catch (e) { console.error(`${name} could not be reached`); } /* the address holds the token, so it is not logged */
}

function send(text, env) {
  const jobs = [];
  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    jobs.push(post('Telegram', `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN.trim()}/sendMessage`,
      { chat_id: env.TELEGRAM_CHAT_ID.trim(), text, link_preview_options: { is_disabled: true } }));
  }
  if (env.SLACK_WEBHOOK_URL) jobs.push(post('Slack', env.SLACK_WEBHOOK_URL.trim(), { text, unfurl_links: false }));
  return Promise.all(jobs);
}

async function visit(request, env, ctx) {
  const done = new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });
  if (request.method !== 'POST') return new Response('Not allowed', { status: 405 });
  if (request.headers.get('origin') !== new URL(request.url).origin) return new Response('Not allowed', { status: 403 });
  const ua = request.headers.get('user-agent') || '';
  if (!ua || BOTS.test(ua)) return done;
  if (env.VISIT_LIMIT) {
    const { success } = await env.VISIT_LIMIT.limit({ key: request.headers.get('cf-connecting-ip') || 'unknown' });
    if (!success) return done;
  }
  let data;
  try {
    const raw = await request.text();
    if (raw.length > 1000) return done;
    data = JSON.parse(raw);
  } catch (e) { return done; }
  if (!data || typeof data !== 'object') return done;
  ctx.waitUntil(send(message(data, ua, request.cf || {}), env));
  return done;
}

export default {
  fetch(request, env, ctx) {
    return new URL(request.url).pathname === '/api/visit' ? visit(request, env, ctx) : env.ASSETS.fetch(request);
  },
};
