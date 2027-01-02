import { execFileSync } from 'node:child_process';
import { createServer as createHttpServer } from 'node:http';
import { createServer as createHttpsServer } from 'node:https';
import { createServer as createTcpServer } from 'node:net';
import { DatabaseSync } from 'node:sqlite';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { mkdir, readFile, writeFile, unlink } from 'node:fs/promises';
import { hostname, networkInterfaces } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { photoLimit } from './photos.mjs';
import syncWorker from './sync-worker.mjs';
import { migrate, databaseBinding } from './migrate.mjs';
import { startCampusBots } from './bots.mjs';

const MAX_BODY_BYTES = 4096;
const PROTOCOL_DETECTION_TIMEOUT_MS = 5000;
const staticFiles = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/salon-motion.js', ['salon-motion.js', 'text/javascript; charset=utf-8']],
  ['/salon.js', ['salon.js', 'text/javascript; charset=utf-8']],
  ['/salon.css', ['salon.css', 'text/css; charset=utf-8']],
  ['/human-model.js', ['human-model.js', 'text/javascript; charset=utf-8']],
  ['/human-art.js', ['human-art.js', 'text/javascript; charset=utf-8']],
  ['/human-editor.js', ['human-editor.js', 'text/javascript; charset=utf-8']],
  ['/human.css', ['human.css', 'text/css; charset=utf-8']],
  ['/agenda.js', ['agenda.js', 'text/javascript; charset=utf-8']],
  ['/agenda.css', ['agenda.css', 'text/css; charset=utf-8']],
  ['/sharing.js', ['sharing.js', 'text/javascript; charset=utf-8']],
  ['/mate-model.js', ['mate-model.js', 'text/javascript; charset=utf-8']],
  ['/mate-art.js', ['mate-art.js', 'text/javascript; charset=utf-8']],
  ['/mates.js', ['mates.js', 'text/javascript; charset=utf-8']],
  ['/mates.css', ['mates.css', 'text/css; charset=utf-8']],
  ['/planner.js', ['planner.js', 'text/javascript; charset=utf-8']],
  ['/planner.css', ['planner.css', 'text/css; charset=utf-8']],
  ['/study.js', ['study.js', 'text/javascript; charset=utf-8']],
  ['/studio-plan.js', ['studio-plan.js', 'text/javascript; charset=utf-8']],
  ['/studio-art.js', ['studio-art.js', 'text/javascript; charset=utf-8']],
  ['/studio.js', ['studio.js', 'text/javascript; charset=utf-8']],
  ['/ikea-catalog.js', ['ikea-catalog.js', 'text/javascript; charset=utf-8']],
  ['/ikea-art.js', ['ikea-art.js', 'text/javascript; charset=utf-8']],
  ['/ikea.js', ['ikea.js', 'text/javascript; charset=utf-8']],
  ['/ikea.css', ['ikea.css', 'text/css; charset=utf-8']],
  ['/studio.css', ['studio.css', 'text/css; charset=utf-8']],
  ['/campus.js', ['campus.js', 'text/javascript; charset=utf-8']],
  ['/aritzia.js', ['aritzia.js', 'text/javascript; charset=utf-8']],
  ['/wardrobe.js', ['wardrobe.js', 'text/javascript; charset=utf-8']],
  ['/calendar.js', ['calendar.js', 'text/javascript; charset=utf-8']],
  ['/alerts.js', ['alerts.js', 'text/javascript; charset=utf-8']],
  ['/shop.js', ['shop.js', 'text/javascript; charset=utf-8']],
  ['/inbox.js', ['inbox.js', 'text/javascript; charset=utf-8']],
  ['/extras.js', ['extras.js', 'text/javascript; charset=utf-8']],
  ['/extras.css', ['extras.css', 'text/css; charset=utf-8']],
  ['/phone.js', ['phone.js', 'text/javascript; charset=utf-8']],
  ['/phone-art.js', ['phone-art.js', 'text/javascript; charset=utf-8']],
  ['/phone.css', ['phone.css', 'text/css; charset=utf-8']],
  ['/alo.js', ['alo.js', 'text/javascript; charset=utf-8']],
  ['/cafe.js', ['cafe.js', 'text/javascript; charset=utf-8']],
  ['/favicon.svg', ['favicon.svg', 'image/svg+xml']],
  ['/coho.js', ['coho.js', 'text/javascript; charset=utf-8']],
  ['/blue-bottle.js', ['blue-bottle.js', 'text/javascript; charset=utf-8']],
  ['/ralph.js', ['ralph.js', 'text/javascript; charset=utf-8']],
  ['/pet-art.js', ['pet-art.js', 'text/javascript; charset=utf-8']],
  ['/pet-breeds.js', ['pet-breeds.js', 'text/javascript; charset=utf-8']],
  ['/companions.js', ['companions.js', 'text/javascript; charset=utf-8']],
  ['/companions.css', ['companions.css', 'text/css; charset=utf-8']],
  ['/ralph-art.js', ['ralph-art.js', 'text/javascript; charset=utf-8']],
  ['/ralph.css', ['ralph.css', 'text/css; charset=utf-8']],
  ['/watch.js', ['watch.js', 'text/javascript; charset=utf-8']],
  ['/campus-scenes.js', ['campus-scenes.js', 'text/javascript; charset=utf-8']],
  ['/campus-map.svg', ['campus-map.svg', 'image/svg+xml']],
  ['/campus-map.png', ['campus-map.png', 'image/png']],
]);
const OWNER_COOKIE = 'quadOwner';
const TOKEN = /^[a-f0-9-]{36}$/;

function isLocalRoomHost(hostname) {
  if (['localhost', '127.0.0.1', '[::1]', '::1'].includes(hostname) || hostname.endsWith('.local')) return true;
  const parts = hostname.split('.').map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return false;
  const [a, b] = parts;
  return a === 10 || a === 127 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31) || (a === 169 && b === 254);
}

function allowedOrigin(origin, serverPort) {
  if (!origin) return '';
  let url;
  try { url = new URL(origin); } catch { return null; }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  if (!isLocalRoomHost(url.hostname)) return null;
  const originPort = url.port || (url.protocol === 'https:' ? '443' : '80');
  if (![String(serverPort), '5500', '5501'].includes(originPort)) return null;
  return url.origin;
}

function corsHeaders(origin) {
  const headers = {
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'no-store',
  };
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Credentials'] = 'true';
    headers.Vary = 'Origin';
  }
  return headers;
}

function readCookie(header, name) {
  if (!header) return '';
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return rest.join('=');
  }
  return '';
}

function ownerCookie(token) {
  return `${OWNER_COOKIE}=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=86400`;
}

function localTlsNames() {
  const names = new Set(['localhost', hostname()]);
  if (!hostname().endsWith('.local')) names.add(hostname() + '.local');
  const ips = new Set(['127.0.0.1']);
  for (const addresses of Object.values(networkInterfaces())) {
    for (const address of addresses || []) {
      if (address.family === 'IPv4' && isLocalRoomHost(address.address)) ips.add(address.address);
    }
  }
  return { names: [...names].sort(), ips: [...ips].sort() };
}

function ensureLocalCertificate(directory) {
  const keyPath = join(directory, 'lan-key.pem');
  const certPath = join(directory, 'lan-cert.pem');
  const metaPath = join(directory, 'lan-cert.json');
  const identity = localTlsNames();
  const stamp = JSON.stringify(identity);
  if (existsSync(keyPath) && existsSync(certPath) && existsSync(metaPath) && readFileSync(metaPath, 'utf8') === stamp) {
    return { key: readFileSync(keyPath), cert: readFileSync(certPath) };
  }
  const altNames = [
    ...identity.names.map((name) => 'DNS:' + name),
    ...identity.ips.map((ip) => 'IP:' + ip),
  ].join(',');
  execFileSync('openssl', [
    'req', '-x509', '-newkey', 'rsa:2048', '-sha256', '-days', '30', '-nodes',
    '-keyout', keyPath, '-out', certPath,
    '-subj', '/CN=Palm Quad local',
    '-addext', 'subjectAltName=' + altNames,
  ], { stdio: 'ignore' });
  writeFileSync(metaPath, stamp);
  return { key: readFileSync(keyPath), cert: readFileSync(certPath) };
}

function hostName(hostHeader) {
  if (!hostHeader) return '';
  if (hostHeader.startsWith('[')) {
    const end = hostHeader.indexOf(']');
    return end === -1 ? '' : hostHeader.slice(1, end);
  }
  return hostHeader.replace(/:\d+$/, '');
}

function redirectToHttps(req, res) {
  const host = req.headers.host || '';
  if (!isLocalRoomHost(hostName(host))) {
    res.writeHead(403, { 'Cache-Control': 'no-store' });
    res.end('Forbidden');
    return;
  }
  res.writeHead(308, {
    Location: 'https://' + host + (req.url || '/'),
    'Cache-Control': 'no-store',
  });
  res.end();
}

function rememberOwner(db, owner) {
  db.prepare('INSERT OR IGNORE INTO task_cookies (owner) VALUES (?)').run(owner);
}

function bindTaskOwner(db, req, payload) {
  const cookieOwner = readCookie(req.headers.cookie, OWNER_COOKIE);
  const legacyOwner = typeof payload?.owner === 'string' && TOKEN.test(payload.owner) ? payload.owner : '';
  let owner = TOKEN.test(cookieOwner) ? cookieOwner : '';
  if (owner) rememberOwner(db, owner);
  else if (legacyOwner && !db.prepare('SELECT 1 FROM task_cookies WHERE owner = ?').get(legacyOwner)) {
    owner = crypto.randomUUID();
    db.prepare('UPDATE tasks SET owner = ? WHERE owner = ?').run(owner, legacyOwner);
    rememberOwner(db, owner);
  } else {
    owner = crypto.randomUUID();
    rememberOwner(db, owner);
  }
  if (payload && typeof payload === 'object') payload.owner = owner;
  return owner;
}

function readBody(req, limit = MAX_BODY_BYTES) {
  return new Promise((resolveBody, reject) => {
    let size = 0;
    let oversized = Number(req.headers['content-length']) > limit;
    let chunks = [];
    if (oversized) reject(Object.assign(new Error('Request too large'), { status: 413 }));
    req.on('data', (chunk) => {
      if (oversized) return;
      size += chunk.length;
      if (size > limit) {
        oversized = true;
        chunks = [];
        reject(Object.assign(new Error('Request too large'), { status: 413 }));
      } else chunks.push(chunk);
    });
    req.once('end', () => { if (!oversized) resolveBody(Buffer.concat(chunks)); });
    req.once('error', reject);
    req.once('aborted', () => reject(Object.assign(new Error('Request aborted'), { status: 400 })));
  });
}

export async function startServer({
  projectRoot = fileURLToPath(new URL('../', import.meta.url)),
  databasePath = join(projectRoot, '.local/palm-quad.sqlite'),
  port = 5501,
  bots = false,
  botOptions = {},
} = {}) {
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('Invalid port');
  await mkdir(dirname(databasePath), { recursive: true });
  const tls = ensureLocalCertificate(dirname(databasePath));
  const db = new DatabaseSync(databasePath);
  db.exec('PRAGMA journal_mode=WAL');
  try { migrate(db); } catch (error) { db.close(); throw error; }
  const DB = databaseBinding(db);
  const folder = join(dirname(databasePath),'photos');
  const BUCKET = {
    async put(key, bytes) { await mkdir(folder,{recursive:true}); await writeFile(join(folder,key),bytes); },
    async get(key) {
      try { return { body: await readFile(join(folder,key)) }; }
      catch (err) { if (err.code === 'ENOENT') return null; throw err; }
    },
    delete(key) { return unlink(join(folder,key)); },
  };
  const publish = (payload) => syncWorker.fetch(new Request('http://localhost/sync', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  }), { DB });
  let stopBots = null;
  let server;
  const httpsServer = createHttpsServer(tls, async (req, res) => {
    let isSync = false;
    let origin = '';
    try {
      const pathname = new URL(req.url, 'http://localhost').pathname;
      isSync = pathname === '/sync' || pathname === '/study' || pathname === '/studio' || pathname === '/pets' || pathname === '/photos' || pathname.startsWith('/photos/') || pathname === '/calendar' || pathname === '/shop' || pathname === '/inbox' || pathname.startsWith('/auth/');
      if (isSync) {
        origin = allowedOrigin(req.headers.origin, req.socket.localPort);
        if (origin === null) {
          res.writeHead(403, { 'Cache-Control': 'no-store' });
          res.end('Forbidden');
          return;
        }
        const body = await readBody(req,pathname === '/photos' ? photoLimit : MAX_BODY_BYTES);
        let payload = null;
        let owner = '';
        if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS' && body.length) {
          try { payload = JSON.parse(body.toString('utf8')); } catch { payload = null; }
          if (pathname === '/sync' && payload && typeof payload === 'object') owner = bindTaskOwner(db, req, payload);
        }
        const response = await syncWorker.fetch(new Request('https://' + req.headers.host + pathname, {
          method: req.method,
          headers: req.headers,
          body: req.method === 'GET' || req.method === 'HEAD' ? undefined : payload ? JSON.stringify(payload) : body,
        }), { DB, BUCKET });
        const headers = Object.fromEntries(response.headers);
        for (const key of Object.keys(headers)) {
          if (key.toLowerCase().startsWith('access-control-') || key.toLowerCase() === 'vary') delete headers[key];
        }
        Object.assign(headers, corsHeaders(origin));
        if (owner) headers['Set-Cookie'] = ownerCookie(owner);
        res.writeHead(response.status, headers);
        res.end(Buffer.from(await response.arrayBuffer()));
        return;
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { Allow: 'GET, HEAD' });
        res.end('Method not allowed');
        return;
      }
      const asset = staticFiles.get(pathname);
      if (!asset) { res.writeHead(404); res.end('Not found'); return; }
      let contents;
      try { contents = await readFile(join(projectRoot, asset[0])); }
      catch (error) {
        if (error.code === 'ENOENT') { res.writeHead(404); res.end('Not found'); return; }
        throw error;
      }
      res.writeHead(200, { 'Content-Type': asset[1], 'Cache-Control': 'no-store' });
      res.end(req.method === 'HEAD' ? undefined : contents);
    } catch (error) {
      const status = error.status || 500;
      if (status === 500) console.error('Local server request failed:', error.message);
      if (!res.headersSent) res.writeHead(status, isSync ? corsHeaders(origin || '') : {});
      res.end(status === 413 ? 'Request too large' : status === 400 ? 'Bad request' : 'Server error');
    }
  });
  httpsServer.requestTimeout = 10000;
  httpsServer.headersTimeout = 10000;
  const httpServer = createHttpServer(redirectToHttps);
  server = createTcpServer((socket) => {
    socket.on('error', () => {});
    // HTTP/TLS timeouts only apply after handoff. Bound the initial wait too.
    const detectionTimer = setTimeout(() => socket.destroy(), PROTOCOL_DETECTION_TIMEOUT_MS);
    detectionTimer.unref();
    const clearDetectionTimer = () => clearTimeout(detectionTimer);
    socket.once('close', clearDetectionTimer);
    socket.once('readable', () => {
      clearDetectionTimer();
      socket.removeListener('close', clearDetectionTimer);
      const chunk = socket.read(1);
      if (!chunk) {
        socket.destroy();
        return;
      }
      socket.unshift(chunk);
      if (chunk[0] === 0x16) httpsServer.emit('connection', socket);
      else httpServer.emit('connection', socket);
    });
  });
  try {
    await new Promise((resolveListen, reject) => {
      server.once('error', reject);
      server.listen(port, '0.0.0.0', () => {
        server.removeListener('error', reject);
        resolveListen();
      });
    });
  } catch (error) { db.close(); throw error; }
  if (bots) stopBots = startCampusBots({ db, publish, ...botOptions });
  return {
    server,
    db,
    url: `https://127.0.0.1:${server.address().port}`,
    close: () => new Promise((resolveClose, reject) => {
      Promise.resolve(stopBots?.()).catch(() => {}).finally(() => {
        server.close((error) => {
          httpsServer.close();
          httpServer.close();
          try { db.close(); } catch (closeError) { reject(closeError); return; }
          if (error) reject(error); else resolveClose();
        });
      });
    }),
  };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const flagIndex = process.argv.indexOf('--port');
  const port = Number(flagIndex >= 0 ? process.argv[flagIndex + 1] : process.env.PORT || 5501);
  const running = await startServer({ port, bots: true });
  console.log(`Palm Quad is running at ${running.url}`);
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => running.close().then(() => process.exit(0), () => process.exit(1)));
  }
}
