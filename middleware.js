/**
 * Password gate for the partner page (Vercel Routing Middleware).
 *
 * - The public teaser homepage on gng.hr (/ and /home) stays open.
 * - Every other HTML page asks for the partner password first. The page is
 *   only served once the password is right, so the content never reaches
 *   the browser without it.
 * - The password is stored only as a SHA-256 hash. To change it, put the
 *   hash of the new password in PASSWORD_HASH (and bump COOKIE_VALUE so old
 *   sessions are logged out).
 * - Query strings (?za=Brand&kat=...) and #hash survive the unlock.
 */
import { next, rewrite } from '@vercel/functions';

const PASSWORD_HASH = '2ff96d146ba7d8acc5de4a6f8c219ac8b3c8982d7cc31a2bf13e67d3d8580aa2';
const COOKIE = 'gng_partner';
const COOKIE_VALUE = 'v1-' + PASSWORD_HASH.slice(0, 24);
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export const config = {
  // assets are not secret and must load for the gate itself
  matcher: ['/((?!_astro/|video/|fonts/|favicon\\.svg|robots\\.txt).*)'],
};

async function sha256(text) {
  const data = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function safeReturnPath(value) {
  // only same-site paths, never an absolute URL
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return '/';
  return value;
}

const HOME_HOSTS = new Set(['gng.hr', 'www.gng.hr']);

export default async function middleware(request) {
  const url = new URL(request.url);

  // gng.hr / www.gng.hr: the public teaser homepage; /2027 goes to the partner page
  if (HOME_HOSTS.has(url.hostname)) {
    if (url.pathname === '/2027' || url.pathname.startsWith('/2027/')) {
      const target = new URL(url.pathname.replace(/^\/2027/, '') || '/', 'https://2027.gng.hr');
      target.search = url.search;
      return Response.redirect(target.toString(), 307);
    }
    if (url.pathname === '/home' || url.pathname === '/home/') {
      return Response.redirect(new URL('/', url).toString(), 308);
    }
    if (url.pathname === '/') return rewrite(new URL('/home/', url));
  }

  if (url.pathname === '/__unlock' && request.method === 'POST') {
    const form = await request.formData();
    const password = String(form.get('password') || '').trim().toLowerCase();
    const back = safeReturnPath(String(form.get('back') || '/'));
    const lang = form.get('lang') === 'en' ? 'en' : 'hr';
    if ((await sha256(password)) === PASSWORD_HASH) {
      return new Response(null, {
        status: 303,
        headers: {
          Location: back,
          'Set-Cookie': `${COOKIE}=${COOKIE_VALUE}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
          'Cache-Control': 'no-store',
        },
      });
    }
    return gate(back, lang, true);
  }

  const cookies = request.headers.get('cookie') || '';
  const unlocked = cookies.split(/;\s*/).includes(`${COOKIE}=${COOKIE_VALUE}`);
  if (unlocked) return next();

  const lang = url.pathname.startsWith('/hr') ? 'hr' : 'en';
  return gate(url.pathname + url.search, lang, false);
}

const copy = {
  hr: {
    title: 'GNG 2027 · Partnerstvo',
    kicker: 'Partnerstvo 2027',
    heading: 'Stranica za partnere.',
    text: 'Upišite lozinku koju ste dobili od GNG tima.',
    label: 'Lozinka',
    button: 'Otvori',
    wrong: 'Lozinka nije točna. Pokušajte ponovno.',
    help: 'Nemate lozinku? Pišite nam na',
  },
  en: {
    title: 'GNG 2027 · Partnership',
    kicker: 'Partnership 2027',
    heading: 'A page for partners.',
    text: 'Enter the password you received from the GNG team.',
    label: 'Password',
    button: 'Open',
    wrong: 'That password is not right. Please try again.',
    help: 'No password? Write to us at',
  },
};

function esc(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function gate(back, lang, wrong) {
  const t = copy[lang];
  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#FFF6D6">
<title>${t.title}</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
@font-face{font-family:'Archivo Gate';src:url(/fonts/archivo-latin-wdth.woff2) format('woff2');font-weight:100 900;font-stretch:62% 125%;font-display:swap;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:'Archivo Gate';src:url(/fonts/archivo-latin-ext-wdth.woff2) format('woff2');font-weight:100 900;font-stretch:62% 125%;font-display:swap;unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}
:root{--ink:#0E2F4F;--teal:#055E75;--cta:#D40062;--magenta:#B8005A;--cream:#FFF6D6}
*{box-sizing:border-box}
html,body{margin:0;min-height:100%;background:var(--cream)}
body{min-height:100svh;display:grid;place-items:center;padding:20px;color:var(--ink);
font-family:'Archivo Gate',system-ui,sans-serif;
background:radial-gradient(60% 55% at 15% 20%,#D8FBC9 0%,transparent 70%),radial-gradient(55% 60% at 85% 30%,#B9F3EC 0%,transparent 70%),radial-gradient(60% 60% at 50% 100%,#FFF0B8 0%,transparent 70%),var(--cream)}
.card{width:min(100%,440px);background:#fff;border-radius:32px;padding:36px 32px 30px;
box-shadow:0 30px 80px -30px rgba(14,47,79,.45);animation:in .32s cubic-bezier(.22,1,.36,1) both}
@media (prefers-reduced-motion:reduce){.card{animation:none}}
@keyframes in{from{opacity:0;transform:translateY(12px) scale(.97)}}
.k{margin:0 0 10px;font-weight:700;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--magenta);font-stretch:125%}
h1{margin:0 0 10px;font-size:32px;line-height:1.05;font-weight:800;text-transform:uppercase;font-stretch:125%;letter-spacing:-.01em}
p{margin:0 0 20px;font-size:16px;line-height:1.55}
label{display:block;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--teal);margin-bottom:8px}
input{width:100%;min-height:52px;padding:0 18px;border-radius:999px;border:1.5px solid var(--teal);font:inherit;font-size:16px;color:var(--ink);background:#fff}
input:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
button{margin-top:14px;width:100%;min-height:52px;border:0;border-radius:999px;background:var(--cta);color:#fff;font:inherit;font-weight:800;font-size:13px;letter-spacing:.06em;text-transform:uppercase;cursor:pointer;font-stretch:125%}
button:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
@media (hover:hover) and (pointer:fine){button:hover{background:var(--magenta)}}
.err{margin:12px 0 0;color:var(--magenta);font-weight:600;font-size:16px}
.help{margin:20px 0 0;font-size:13px;color:var(--teal)}
.help a{color:var(--teal)}
</style>
</head>
<body>
<main class="card" role="dialog" aria-modal="true" aria-labelledby="t">
<p class="k">${t.kicker}</p>
<h1 id="t">${t.heading}</h1>
<p>${t.text}</p>
<form method="post" action="/__unlock">
<label for="pw">${t.label}</label>
<input id="pw" name="password" type="password" autocomplete="current-password" required autofocus ${wrong ? 'aria-invalid="true" aria-describedby="err"' : ''}>
<input type="hidden" name="back" value="${esc(back)}">
<input type="hidden" name="lang" value="${lang}">
<script>document.currentScript.previousElementSibling.previousElementSibling.value=(${JSON.stringify(back)}.split('#')[0])+location.hash</script>
<button type="submit">${t.button}</button>
${wrong ? `<p class="err" id="err" role="alert">${t.wrong}</p>` : ''}
</form>
<p class="help">${t.help} <a href="mailto:boko.marko@gmail.com">boko.marko@gmail.com</a></p>
</main>
</body>
</html>`;
  return new Response(html, {
    status: wrong ? 401 : 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}
