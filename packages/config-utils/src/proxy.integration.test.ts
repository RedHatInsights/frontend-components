import { mkdtempSync, rmSync, writeFileSync } from 'fs';
import http from 'http';
import os from 'os';
import path from 'path';
import { gzipSync } from 'zlib';
import jws from 'jws';
import fetch from 'node-fetch';
import { ChildProcess, fork } from 'child_process';

type Received = { url?: string; method?: string; headers: http.IncomingHttpHeaders; body: string };

describe('webpack dev server proxy integration', () => {
  let directory: string;
  let upstream: http.Server;
  let upstreamUrl: string;
  let server: ChildProcess | undefined;
  let received: Received[];

  beforeEach(async () => {
    directory = mkdtempSync(path.join(os.tmpdir(), 'fec-proxy-'));
    writeFileSync(path.join(directory, 'entry.js'), 'console.log("ready");');
    writeFileSync(path.join(directory, 'index.html'), 'local index');
    writeFileSync(
      path.join(directory, 'frontend.json'),
      JSON.stringify({
        objects: [
          {
            metadata: { name: 'local' },
            spec: { feoConfigEnabled: true, module: { moduleID: 'localModule' }, frontend: { paths: ['/apps/local'] } },
          },
        ],
      }),
    );
    received = [];
    upstream = http.createServer((req, res) => {
      let body = '';
      req.on('data', (chunk) => (body += chunk));
      req.on('end', () => {
        received.push({ url: req.url, method: req.method, headers: req.headers, body });
        if (req.url?.includes('disconnect=1')) {
          req.socket.destroy();
        } else if (req.url?.includes('encoded=1')) {
          res.writeHead(201, { 'content-type': 'application/json', 'content-encoding': 'gzip' });
          res.end(gzipSync('{}'));
        } else if (req.url?.includes('fed-modules-generated.json')) {
          res.writeHead(201, { 'content-type': 'application/json', etag: 'upstream-etag' });
          res.write('{');
          setTimeout(() => res.end('}'), 10);
        } else {
          res.writeHead(201, { 'content-type': 'application/json', etag: 'upstream-etag' });
          res.end(JSON.stringify({ upstream: true }));
        }
      });
    });
    await new Promise<void>((resolve) => upstream.listen(0, '127.0.0.1', resolve));
    upstreamUrl = `http://127.0.0.1:${(upstream.address() as import('net').AddressInfo).port}/`;
  });

  afterEach(async () => {
    try {
      if (server && server.exitCode === null && server.signalCode === null) {
        const child = server;
        await new Promise<void>((resolve) => {
          let forceTimer: NodeJS.Timeout;
          const finish = () => {
            clearTimeout(timer);
            clearTimeout(forceTimer);
            child.removeListener('exit', finish);
            resolve();
          };
          const timer = setTimeout(() => {
            child.kill('SIGKILL');
            forceTimer = setTimeout(finish, 2000);
          }, 2000);
          child.once('exit', finish);
          if (child.connected) child.send('stop', () => undefined);
        });
      }
    } finally {
      server = undefined;
      try {
        await new Promise<void>((resolve, reject) => upstream.close((error) => (error ? reject(error) : resolve())));
      } finally {
        rmSync(directory, { recursive: true, force: true });
      }
    }
  });

  async function start(bounceProd: boolean, target = upstreamUrl, history = true) {
    server = fork(path.join(__dirname, '../test/proxy-test-server.cjs'), [JSON.stringify({ directory, target, bounce: bounceProd, history })], {
      env: { ...process.env, TS_NODE_PROJECT: path.resolve(__dirname, '../tsconfig.json') },
      stdio: ['ignore', 'ignore', 'ignore', 'ipc'],
    });
    const port = await new Promise<number>((resolve, reject) => {
      server!.once('message', (message: { port?: number; error?: string }) =>
        message.error ? reject(new Error(message.error)) : resolve(message.port!),
      );
      server!.once('error', reject);
      server!.once('exit', (code, signal) => reject(new Error(`Proxy test server exited before ready: ${code ?? signal}`)));
    });
    return `http://127.0.0.1:${port}`;
  }

  it('serves local navigation without history fallback and keeps repeated regex-matched assets local', async () => {
    const origin = await start(false, upstreamUrl, false);
    const navigation = await fetch(`${origin}/apps/local/deep?file=foo.js`, { headers: { accept: 'text/html' } });
    expect(await navigation.text()).toBe('local index');
    for (let i = 0; i < 3; i++) {
      const asset = await fetch(`${origin}/apps/regex/missing.js`);
      expect(asset.status).toBe(404);
    }
    expect(received).toHaveLength(0);
  }, 30000);

  it.each([
    ['application/json', '{"value": 42}'],
    ['application/json', '{malformed'],
    ['application/x-www-form-urlencoded', 'value=a%20b&value=c'],
    ['text/plain', 'raw text'],
    ['application/octet-stream', '\u0000\u0001bytes'],
  ])(
    'forwards bounced %s body unchanged',
    async (contentType, body) => {
      const origin = await start(true);
      const response = await fetch(`${origin}/api/body`, { method: 'POST', headers: { 'content-type': contentType }, body });
      expect(response.status).toBe(201);
      expect(received).toHaveLength(1);
      expect(received[0].body).toBe(body);
      expect(received[0].headers['content-type']).toBe(contentType);
    },
    30000,
  );

  it('returns 502 without retrying a failed bounce', async () => {
    const origin = await start(true);
    const response = await fetch(`${origin}/api/body?disconnect=1`, { method: 'POST', body: 'test' });
    expect(response.status).toBe(502);
    expect(received).toHaveLength(1);
  }, 30000);

  it.each(['gateway', 'gateway/'])(
    'preserves target prefix %s for bounced requests',
    async (prefix) => {
      const origin = await start(true, `${upstreamUrl}${prefix}`);
      const response = await fetch(`${origin}/api/items?x=1`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: 'session=authenticated' },
        body: JSON.stringify({ value: 42 }),
      });
      expect(response.status).toBe(201);
      expect(received[0]).toMatchObject({ url: '/gateway/api/items?x=1', method: 'POST', body: '{"value":42}' });
      expect(received[0].headers.cookie).toBe('session=authenticated');
    },
    30000,
  );

  it.each([false, true])(
    'serves navigation and proxies API requests (bounce=%s)',
    async (bounce) => {
      const origin = await start(bounce);
      const navigation = await fetch(`${origin}/config/deep-link`, { headers: { accept: 'text/html' } });
      expect(await navigation.text()).toBe('local index');
      expect(received).toHaveLength(0);

      const response = await fetch(`${origin}/api/thing?x=1`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: 'session=authenticated' },
        body: JSON.stringify({ value: 42 }),
      });
      expect(response.status).toBe(201);
      expect(await response.json()).toEqual({ upstream: true });
      expect(received[0]).toMatchObject({ url: '/api/thing?x=1', method: 'POST', body: '{"value":42}' });
      expect(received[0].headers.cookie).toBe('session=authenticated');

      if (bounce) {
        const status = await new Promise<number | undefined>((resolve, reject) => {
          const request = http.request(
            `${origin}/`,
            { method: 'POST', path: '//attacker.invalid/api/thing', headers: { cookie: 'session=authenticated' } },
            (res) => {
              res.resume();
              res.on('end', () => resolve(res.statusCode));
            },
          );
          request.on('error', reject);
          request.end();
        });
        expect(status).toBe(400);
        expect(received).toHaveLength(1);
      }

      const token = jws.sign({ header: { alg: 'HS256' }, payload: { username: 'test', account_number: '1' }, secret: 'test' });
      const custom = await fetch(`${origin}/api/custom`, { method: 'POST', headers: { cookie: `cs_jwt=${token}` }, body: 'local route' });
      expect(custom.status).toBe(201);
      expect(received[1]).toMatchObject({ url: '/api/custom', body: 'local route' });
      expect(received[1].headers['x-rh-identity']).toBeDefined();

      const registry = await fetch(`${origin}/api/chrome-service/v1/static/fed-modules-generated.json`);
      expect(await registry.json()).toMatchObject({ localModule: { cdnPath: '/apps/local' } });
      expect(registry.headers.get('etag')).toBeNull();
      expect(registry.headers.get('cache-control')).toBe('no-store');
      expect(received[2].headers['accept-encoding']).toBe('identity');

      // An upstream that ignores identity encoding must not be corrupted.
      const encoded = await fetch(`${origin}/api/chrome-service/v1/static/fed-modules-generated.json?encoded=1`);
      expect(await encoded.json()).toEqual({});

      if (!bounce) {
        // Allow chokidar to finish its initial scan before editing the CRD.
        await new Promise((resolve) => setTimeout(resolve, 200));
        writeFileSync(
          path.join(directory, 'frontend.json'),
          JSON.stringify({
            objects: [
              { metadata: { name: 'local' }, spec: { feoConfigEnabled: true, module: { moduleID: 'updated' }, frontend: { paths: ['/apps/new'] } } },
            ],
          }),
        );
        let updated = false;
        for (let attempt = 0; attempt < 40 && !updated; attempt++) {
          await new Promise((resolve) => setTimeout(resolve, 100));
          const refreshed = await fetch(`${origin}/api/chrome-service/v1/static/fed-modules-generated.json`);
          updated = Boolean((await refreshed.json()).updated);
        }
        expect(updated).toBe(true);
      }
    },
    30000,
  );
});
