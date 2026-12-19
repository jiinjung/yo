import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { mkdir, readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import syncWorker from './sync-worker.mjs';
import { migrate, databaseBinding } from './migrate.mjs';
import { startCampusBots } from './bots.mjs';

const MAX_BODY_BYTES = 4096;
const staticFiles = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/campus.js', ['campus.js', 'text/javascript; charset=utf-8']],
  ['/cafe.js', ['cafe.js', 'text/javascript; charset=utf-8']],
  ['/campus-scenes.js', ['campus-scenes.js', 'text/javascript; charset=utf-8']],
  ['/campus-map.png', ['campus-map.png', 'image/png']],
]);
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store',
};

function readBody(req) {
  return new Promise((resolveBody, reject) => {
    let size = 0;
    let oversized = Number(req.headers['content-length']) > MAX_BODY_BYTES;
    let chunks = [];
    if (oversized) reject(Object.assign(new Error('Request too large'), { status: 413 }));
    req.on('data', (chunk) => {
      if (oversized) return;
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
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
  const db = new DatabaseSync(databasePath);
  db.exec('PRAGMA journal_mode=WAL');
  try { migrate(db); } catch (error) { db.close(); throw error; }
  const DB = databaseBinding(db);
  const publish = (payload) => syncWorker.fetch(new Request('http://localhost/sync', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  }), { DB });
  let stopBots = null;
  const server = createServer(async (req, res) => {
    let isSync = false;
    try {
      const pathname = new URL(req.url, 'http://localhost').pathname;
      isSync = pathname === '/sync';
      if (isSync) {
        const body = await readBody(req);
        const response = await syncWorker.fetch(new Request('http://localhost/sync', {
          method: req.method,
          headers: req.headers,
          body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body,
        }), { DB });
        res.writeHead(response.status, Object.fromEntries(response.headers));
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
      if (!res.headersSent) res.writeHead(status, isSync ? cors : {});
      res.end(status === 413 ? 'Request too large' : status === 400 ? 'Bad request' : 'Server error');
    }
  });
  server.requestTimeout = 10000;
  server.headersTimeout = 10000;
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
    url: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((resolveClose, reject) => {
      Promise.resolve(stopBots?.()).catch(() => {}).finally(() => {
        server.close((error) => {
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
