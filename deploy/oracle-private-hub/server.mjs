import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 8096);
const DIST_DIR = path.resolve(process.env.DIST_DIR || path.join(process.cwd(), 'dist'));
const ACCESS_SALT = process.env.ACCESS_SALT || '';
const ACCESS_SCRYPT_HASH = process.env.ACCESS_SCRYPT_HASH || '';
const SESSION_SECRET = process.env.SESSION_SECRET || '';

if (!ACCESS_SALT || !ACCESS_SCRYPT_HASH || !SESSION_SECRET) {
  console.error('FATAL: ACCESS_SALT, ACCESS_SCRYPT_HASH, and SESSION_SECRET must be set.');
  process.exit(1);
}

const COOKIE_NAME = 'qk61_session';
const SESSION_TTL_SEC = 60 * 60 * 24 * 30; // 30 days
const MAX_ATTEMPTS = 6;
const WINDOW_MS = 10 * 60 * 1000;
const failedByIp = new Map();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.glb': 'model/gltf-binary',
  '.bin': 'application/octet-stream',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

function getClientIp(req) {
  const cf = req.headers['cf-connecting-ip'];
  if (typeof cf === 'string' && cf.trim()) return cf.trim();
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) return xff.split(',')[0].trim();
  return req.socket.remoteAddress || 'unknown';
}

function isRateLimited(ip) {
  const now = Date.now();
  const entry = failedByIp.get(ip);
  if (!entry) return false;
  if (now - entry.firstAt > WINDOW_MS) {
    failedByIp.delete(ip);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(ip) {
  const now = Date.now();
  if (failedByIp.size > 2000) failedByIp.clear();
  const entry = failedByIp.get(ip);
  if (!entry || now - entry.firstAt > WINDOW_MS) {
    failedByIp.set(ip, {count: 1, firstAt: now});
  } else {
    entry.count += 1;
  }
}

function clearFailures(ip) {
  failedByIp.delete(ip);
}

function verifyPassword(password) {
  if (typeof password !== 'string' || password.length === 0 || password.length > 256) {
    return false;
  }
  const derived = crypto.scryptSync(password, ACCESS_SALT, 32);
  const expected = Buffer.from(ACCESS_SCRYPT_HASH, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signSession(expEpochSec) {
  const payload = Buffer.from(JSON.stringify({exp: expEpochSec, v: 1})).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyCookie(cookieHeader) {
  if (!cookieHeader) return false;
  const parts = cookieHeader.split(';');
  let token = '';
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    if (k === COOKIE_NAME) {
      token = part.slice(idx + 1).trim();
      break;
    }
  }
  if (!token) return false;
  const dot = token.indexOf('.');
  if (dot <= 0) return false;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof parsed.exp === 'number' && parsed.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

function isHttpsRequest(req) {
  const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  const visitor = String(req.headers['cf-visitor'] || '').toLowerCase();
  return proto.includes('https') || visitor.includes('https');
}

function renderLoginHtml() {
  return `<!doctype html>
<html lang="uk">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex,nofollow,noarchive" />
  <title>CIDOO QK61 V2 · Private Hub</title>
  <style>
    :root { color-scheme: dark; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: radial-gradient(circle at 50% 30%, #1d1a26 0%, #0d0e12 68%);
      color: #eef0f6;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 20px;
    }
    .card {
      width: 100%;
      max-width: 390px;
      padding: 28px 26px;
      border-radius: 18px;
      background: rgba(23, 25, 32, 0.9);
      border: 1px solid rgba(255, 255, 255, 0.1);
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55);
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      background: rgba(255, 56, 130, 0.14);
      color: #ff80b0;
      border: 1px solid rgba(255, 56, 130, 0.35);
      margin-bottom: 14px;
    }
    h1 { margin: 0 0 8px; font-size: 20px; font-weight: 600; }
    p { margin: 0 0 18px; font-size: 13px; line-height: 1.5; color: #9ea5b8; }
    label { display: block; font-size: 12px; color: #b7bdd0; margin-bottom: 6px; }
    input {
      width: 100%;
      height: 42px;
      padding: 0 13px;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: #101218;
      color: #fff;
      font-size: 14px;
      outline: none;
    }
    input:focus { border-color: #ff5b9a; }
    button {
      margin-top: 14px;
      width: 100%;
      height: 42px;
      border: 0;
      border-radius: 10px;
      background: #ffffff;
      color: #111318;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover { background: #eceff6; }
    button:disabled { opacity: 0.6; cursor: wait; }
    .err {
      margin-top: 12px;
      font-size: 12px;
      color: #ff8599;
      min-height: 18px;
    }
  </style>
</head>
<body>
  <form class="card" id="loginForm">
    <div class="badge">CIDOO QK61 V2 · Private Hub</div>
    <h1>Вхід до конфігуратора</h1>
    <p>Персональний веб-драйвер захищено ключем доступу. Введіть пароль один раз — сесія збережеться на 30 днів.</p>
    <label for="pw">Ключ доступу</label>
    <input id="pw" name="password" type="password" autocomplete="current-password" autofocus required placeholder="••••••••••••" />
    <button type="submit" id="submitBtn">Увійти</button>
    <div class="err" id="errBox"></div>
  </form>
  <script>
    const form = document.getElementById('loginForm');
    const pw = document.getElementById('pw');
    const err = document.getElementById('errBox');
    const btn = document.getElementById('submitBtn');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      err.textContent = '';
      btn.disabled = true;
      try {
        const res = await fetch('/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: pw.value }),
          credentials: 'same-origin',
        });
        if (res.ok) {
          window.location.href = '/';
          return;
        }
        const data = await res.json().catch(() => ({}));
        err.textContent = data.error || 'Невірний ключ доступу.';
        pw.select();
      } catch {
        err.textContent = 'Помилка мережі. Спробуйте ще раз.';
      } finally {
        btn.disabled = false;
      }
    });
  </script>
</body>
</html>`;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > 4096) {
        reject(new Error('Body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
    ...extraHeaders,
  });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(reqUrl.pathname);

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');

  if (pathname === '/healthz') {
    res.writeHead(200, {'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store'});
    res.end('ok\n');
    return;
  }

  if (pathname === '/robots.txt') {
    res.writeHead(200, {'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store'});
    res.end('User-agent: *\nDisallow: /\n');
    return;
  }

  const isAuthed = verifyCookie(req.headers.cookie);

  if (pathname === '/auth/status' && req.method === 'GET') {
    sendJson(res, 200, {protected: true, authenticated: isAuthed});
    return;
  }

  if (pathname === '/auth/logout' && req.method === 'POST') {
    const secureFlag = isHttpsRequest(req) ? '; Secure' : '';
    sendJson(res, 200, {ok: true}, {
      'Set-Cookie': `${COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secureFlag}`,
    });
    return;
  }

  if (pathname === '/auth/login' && req.method === 'POST') {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      sendJson(res, 429, {error: 'Забагато невдалих спроб. Спробуйте через 10 хвилин.'});
      return;
    }

    let password = '';
    try {
      const raw = await readBody(req);
      const ct = String(req.headers['content-type'] || '');
      if (ct.includes('application/json')) {
        password = String(JSON.parse(raw).password || '');
      } else {
        password = String(new URLSearchParams(raw).get('password') || '');
      }
    } catch {
      sendJson(res, 400, {error: 'Некоректний запит.'});
      return;
    }

    if (!verifyPassword(password)) {
      recordFailure(ip);
      sendJson(res, 401, {error: 'Невірний ключ доступу.'});
      return;
    }

    clearFailures(ip);
    const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC;
    const cookieVal = signSession(exp);
    const secureFlag = isHttpsRequest(req) ? '; Secure' : '';
    sendJson(res, 200, {ok: true}, {
      'Set-Cookie': `${COOKIE_NAME}=${cookieVal}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_SEC}${secureFlag}`,
    });
    return;
  }

  if (!isAuthed) {
    const accept = String(req.headers.accept || '');
    const isAsset = pathname.startsWith('/assets/') || pathname.startsWith('/firmware/') || /\.(js|css|glb|bin|png|jpg|svg|ico|json)$/i.test(pathname);
    if (!isAsset && (accept.includes('text/html') || accept.includes('*/*') || pathname === '/')) {
      res.writeHead(401, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(renderLoginHtml());
      return;
    }
    res.writeHead(401, {'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store'});
    res.end('Unauthorized');
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, {'Content-Type': 'text/plain; charset=utf-8'});
    res.end('Method Not Allowed');
    return;
  }

  const relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  let targetFile = path.resolve(DIST_DIR, relPath);
  if (targetFile !== DIST_DIR && !targetFile.startsWith(DIST_DIR + path.sep)) {
    res.writeHead(403, {'Content-Type': 'text/plain; charset=utf-8'});
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(targetFile) || fs.statSync(targetFile).isDirectory()) {
    // SPA fallback only for non-file routes
    if (path.extname(relPath)) {
      res.writeHead(404, {'Content-Type': 'text/plain; charset=utf-8'});
      res.end('Not Found');
      return;
    }
    targetFile = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(targetFile).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  const stat = fs.statSync(targetFile);
  const cacheControl =
    pathname.startsWith('/assets/')
      ? 'public, max-age=31536000, immutable'
      : 'no-cache';

  res.writeHead(200, {
    'Content-Type': mime,
    'Content-Length': stat.size,
    'Cache-Control': cacheControl,
  });

  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  fs.createReadStream(targetFile).pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log(`[qk61-hub] Listening on http://${HOST}:${PORT} serving ${DIST_DIR}`);
});
