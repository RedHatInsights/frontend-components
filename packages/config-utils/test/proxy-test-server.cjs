// Run webpack-dev-server outside Jest's VM so its native ESM imports work.
require('ts-node/register/transpile-only');
const path = require('path');
const webpack = require('webpack');
const WebpackDevServer = require('webpack-dev-server');
const proxy = require('../src/proxy.ts');

(async () => {
  const { directory, target, bounce, history = true } = JSON.parse(process.argv[2]);
  const compiler = webpack({ mode: 'development', entry: path.join(directory, 'entry.js'), output: { path: path.join(directory, 'dist') } });
  const server = new WebpackDevServer(
    {
      ...proxy({
        env: 'prod-stable',
        useAgent: false,
        bounceProd: bounce,
        useProxy: true,
        target,
        localApps: '',
        appUrl: [/^\/apps\/regex\//g],
        publicPath: '/apps/local/',
        frontendCRDPath: path.join(directory, 'frontend.json'),
        routes: { '/api/custom': { host: target, on: { proxyRes() {} } } },
      }),
      host: '127.0.0.1',
      port: 0,
      static: { directory },
      ...(history && { historyApiFallback: { rewrites: [{ from: /^\/config/, to: '/404.html' }] } }),
      client: false,
      hot: false,
    },
    compiler,
  );
  await server.start();
  process.send({ port: server.server.address().port });
  process.on('message', async () => {
    await server.stop();
    process.exit(0);
  });
})().catch((error) => {
  process.send({ error: error.stack });
  process.exit(1);
});
