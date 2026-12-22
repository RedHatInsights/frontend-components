// Webpack proxy and express config for `useProxy: true` or `standalone: true`
import { execSync } from 'child_process';
import fetch from 'node-fetch';
import express from 'express';
import path from 'path';
import type { Configuration, MiddlewareHandler } from 'webpack-dev-server';
import { HttpsProxyAgent } from 'https-proxy-agent';
import chokidar from 'chokidar';
import cookieTransform from './cookieTransform';
import { isInterceptAbleRequest } from './feo/check-outgoing-requests';
import { hasFEOFeaturesEnabled, readFrontendCRD } from './feo/crd-check';
import fecLogger, { LogType } from './fec-logger';
import { modifyRequest } from './feo/modify-response';
import { FrontendCRD } from './feo/feo-types';

const defaultReposDir = path.join(__dirname, 'repos');

const checkLocalAppHost = (appName: string, hostUrl: string, port: number | string) => {
  const check = execSync(`curl --max-time 5 --silent --head ${hostUrl} | awk '/^HTTP/{print $2}'`).toString().trim();

  if (check !== '200') {
    console.error('\n' + appName[0].toUpperCase() + appName.substring(1) + ' is not running or available via ' + hostUrl);
    console.log(
      '\nMake sure to run `npm run start -- --port=' +
        port +
        '` in the ' +
        appName +
        " application directory to start it's webpack dev server and the bundle is built.\n",
    );

    return false;
  } else {
    return true;
  }
};

type ProxyConfigItem = import('webpack-dev-server').ProxyConfigArrayItem;

const buildRoutes = (
  routes: {
    [route: string]: ProxyConfigItem & { host?: string };
  },
  target: string,
) =>
  Object.entries(routes || {}).map(([route, redirect]) => {
    const currTarget = typeof redirect === 'object' ? redirect.host : redirect;
    if (typeof redirect === 'object') {
      delete redirect.host;
    }
    const result: ProxyConfigItem = {
      context: (path: string) => path.includes(route),
      target: currTarget === 'PORTAL_BACKEND_MARKER' ? target : currTarget || undefined,
      secure: false,
      changeOrigin: true,
      autoRewrite: true,
      ws: true,
      ...(typeof redirect === 'object' ? redirect : {}),
      on: { proxyReq: cookieTransform as NonNullable<ProxyConfigItem['on']>['proxyReq'], ...(typeof redirect === 'object' ? redirect.on : {}) },
    };

    return result;
  });

const buildLocalAppRoutes = (localApps: string | string[], defaultLocalAppHost: string, target: string) =>
  buildRoutes(
    (!Array.isArray(localApps) ? localApps.split(',') : localApps).reduce((acc, curr) => {
      const [appName, appConfig] = (curr || '').split(':');
      const [appPort = 8003, protocol = 'http'] = appConfig.split('~');
      const appUrl = `${protocol}://${defaultLocalAppHost}:${appPort}`;

      if (checkLocalAppHost(appName, appUrl, appPort)) {
        console.log('Creating app proxy routes for: ' + appName + ' to ' + appUrl);

        return {
          ...acc,
          [`/apps/${appName}`]: {
            host: appUrl,
          },
        };
      } else {
        process.exit();
      }
    }, {}),
    target,
  );

export type ProxyOptions = {
  env?: 'prod-stable' | 'stage-stable' | string;
  customProxy?: ProxyConfigItem[];
  routes?: { routes?: { [route: string]: ProxyConfigItem } } & { [route: string]: ProxyConfigItem };
  routesPath?: string;
  useProxy?: boolean;
  proxyURL?: string;
  standalone?: boolean;
  port?: number;
  reposDir?: string;
  localChrome?: string;
  appUrl?: (string | RegExp)[];
  publicPath: string;
  proxyVerbose?: boolean;
  useCloud?: boolean;
  target?: string;
  keycloakUri?: string;
  registry?: ((...args: any[]) => void)[];
  /** @deprecated Is now turned on by default */
  isChrome?: boolean;
  onBeforeSetupMiddleware?: (opts: { chromePath?: string }) => void;
  bounceProd?: boolean;
  useAgent?: boolean;
  useDevBuild?: boolean;
  localApps?: string;
  /**
   * Used to block running chrome from build repos.
   * Chrome should be running from container from now on.
   */
  blockLegacyChrome?: boolean;
  // needs to be passed from the config directly to proxy
  frontendCRDPath?: string;
};

const proxy = ({
  env = 'stage-stable',
  customProxy = [],
  routes,
  routesPath,
  useProxy,
  proxyURL = 'http://squid.corp.redhat.com:3128',
  appUrl = [],
  publicPath,
  proxyVerbose,
  useCloud = false,
  target = '',
  bounceProd = false,
  useAgent = true,
  localApps = process.env.LOCAL_APPS,
  frontendCRDPath = path.resolve(process.cwd(), 'deploy/frontend.yaml'),
}: ProxyOptions) => {
  const frontendCrdRef: { current?: FrontendCRD } = { current: undefined };
  let FEOFeaturesEnabled = false;
  try {
    frontendCrdRef.current = readFrontendCRD(frontendCRDPath);
    FEOFeaturesEnabled = hasFEOFeaturesEnabled(frontendCrdRef.current);
  } catch (e) {
    fecLogger(
      LogType.warn,
      `FEO features are not enabled. Unable to find frontend CRD file at ${frontendCRDPath}. If you want FEO features for local development, make sure to have a "deploy/frontend.yaml" file in your project or specify its location via "frontendCRDPath" attribute.`,
    );
  }
  const proxy: ProxyConfigItem[] = [];
  const majorEnv = env.split('-')[0];
  const defaultLocalAppHost = process.env.LOCAL_APP_HOST || majorEnv + '.foo.redhat.com';

  if (FEOFeaturesEnabled && frontendCrdRef?.current) {
    fecLogger(LogType.info, 'Watching frontend CRC file for changes');
    const watcher = chokidar.watch(frontendCRDPath).on('change', () => {
      fecLogger(LogType.info, 'Frontend CRD has changed, reloading the file');
      try {
        frontendCrdRef.current = readFrontendCRD(frontendCRDPath);
      } catch (error) {
        fecLogger(LogType.error, 'Error reloading frontend CRD file', error);
      }
    });

    // close the watcher on webserver shutdown
    process.on('SIGTERM', () => {
      fecLogger(LogType.info, 'Closing frontend CRD watcher');
      watcher.close();
    });
    process.on('SIGINT', () => {
      fecLogger(LogType.info, 'Closing frontend CRD watcher');
      watcher.close();
    });
  }

  if (target === '') {
    target += 'https://';
    if (!['prod', 'stage', 'dev'].includes(majorEnv)) {
      target += majorEnv + '.';
    }

    target += useCloud ? 'cloud' : 'console';
    if (['stage', 'dev'].includes(majorEnv)) {
      target += `.${majorEnv}`;
    }

    target += '.redhat.com/';
  }

  let agent;

  const isProd = env.startsWith('prod');
  const isStage = env.startsWith('stage');
  const isEphemeral = env.startsWith('ephemeral');

  const shouldBounceProdRequests = isProd && bounceProd && !useAgent;

  if (isStage || isEphemeral || (isProd && useAgent)) {
    // stage is deployed with Akamai which requires a corporate proxy
    agent = new HttpsProxyAgent(proxyURL);
  }

  if (isStage) {
    // stage-stable branches don't exist in build repos
    // Currently stage pulls from QA
    env = env.replace('stage', 'qa');
  }

  if (isEphemeral) {
    env = env.replace('ephemeral', 'qa');
  }

  if (!Array.isArray(appUrl)) {
    appUrl = [appUrl];
  }

  appUrl.push(publicPath);

  const isLocalAppUrl = (url: string) =>
    appUrl.some((u) => {
      if (typeof u === 'string') return url.startsWith(u);
      const lastIndex = u.lastIndex;
      u.lastIndex = 0;
      const matches = u.test(url);
      u.lastIndex = lastIndex;
      return matches;
    });
  const isNavigation = (url: string, accept?: string) => {
    const pathname = url.split('?')[0];
    return !pathname.match(/\/api\//) && !pathname.match(/\./) && accept?.includes('text/html');
  };

  if (routesPath) {
    routes = require(routesPath);
  }

  if (routes) {
    routes = routes.routes || routes;
    proxy.push(...buildRoutes(routes, target));
  }

  if (localApps && localApps.length > 0) {
    proxy.push(...buildLocalAppRoutes(localApps, defaultLocalAppHost, target));
  }

  if (customProxy) {
    proxy.push(...customProxy);
  }

  if (useProxy) {
    // Catch-all
    proxy.push({
      secure: false,
      changeOrigin: true,
      autoRewrite: true,
      on: {
        proxyReq: (proxyReq, req) => {
          if (FEOFeaturesEnabled && req.url && isInterceptAbleRequest(req.url)) proxyReq.setHeader('accept-encoding', 'identity');
        },
        proxyRes: (proxyRes, req, res) => {
          // Rewrite the aggregated bundle registry generated by chrome service.

          if (
            FEOFeaturesEnabled &&
            frontendCrdRef.current &&
            req.method === 'GET' &&
            req.url &&
            isInterceptAbleRequest(req.url) &&
            (!proxyRes.headers['content-encoding'] || proxyRes.headers['content-encoding'] === 'identity')
          ) {
            const requestUrl = req.url;
            const originalEnd = res.end;
            const chunks: Buffer[] = [];
            // httpxy copies upstream headers after this event. The transformed
            // body has a different length and must not retain stale validators.
            delete proxyRes.headers['content-length'];
            delete proxyRes.headers['transfer-encoding'];
            delete proxyRes.headers.etag;
            delete proxyRes.headers['last-modified'];
            proxyRes.headers['cache-control'] = 'no-store';
            res.write = ((chunk: string | Buffer) => {
              chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
              return true;
            }) as typeof res.write;
            res.end = ((chunk?: string | Buffer) => {
              if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
              const body = Buffer.concat(chunks).toString('utf8');
              let payload = body;
              try {
                payload = modifyRequest(body, requestUrl, frontendCrdRef.current!);
              } catch {
                // Preserve the upstream response if it is not valid JSON.
              }
              res.setHeader('content-length', Buffer.byteLength(payload));
              return originalEnd.call(res, payload, 'utf8');
            }) as typeof res.end;
          }
        },
      },
      context: (url: string, req) => {
        const shouldProxy = !isLocalAppUrl(url) && !isNavigation(url, req.headers.accept);
        if (shouldProxy) {
          if (proxyVerbose) {
            console.log('proxy', url);
          }

          return true;
        }

        return false;
      },
      target,
      ...(agent
        ? {
            agent,
            headers: {
              // Set FEO gzip headers here to prevent issues with setting headers after response was closed
              'accept-encoding': 'gzip;q=0,deflate,sdch',
              // Staging Akamai CORS gives 403s for non-GET requests from non-origin hosts
              Host: target.replace('https://', ''),
              // Origin format is protocol://hostname:port only, remove any trailing slash
              Origin: target.replace(/\/$/, ''),
            },
          }
        : {
            'accept-encoding': 'gzip;q=0,deflate,sdch',
          }),
    });
  }

  const config: Configuration = {
    ...(proxy.length > 0 && { proxy }),
    onListening(server) {
      if (useProxy) {
        // Dev is just a prod but SSO does not allow dev.foo.redhat.com origin
        const host = useProxy ? `${majorEnv === 'dev' ? 'prod' : majorEnv}.foo.redhat.com` : 'localhost';
        const origin = `https://${host}:${server.options.port}`;
        console.log('App should run on:');

        console.log('\u001b[34m'); // Use same webpack-dev-server blue
        if (appUrl.length > 0) {
          appUrl.slice(0, appUrl.length - 1).forEach((url) => console.log(`  - ${origin}${url}`));

          console.log('\x1b[0m');
          console.log('Static assets are available at:');
          console.log('\u001b[34m'); // Use same webpack-dev-server blue
          console.log(`  - ${origin}${appUrl[appUrl.length - 1]}`);
        } else {
          console.log(`  - ${origin}`);
        }

        console.log('\u001b[0m');
      }
    },
    setupMiddlewares(middlewares, { app }) {
      app?.enable('strict routing'); // trailing slashes are mean

      if (useProxy) {
        // Insert immediately before the catch-all proxy, after custom/local routes.
        const catchAll = middlewares.map((middleware) => middleware.name).lastIndexOf('http-proxy-middleware');
        if (catchAll < 0) throw new Error('Unable to locate the catch-all proxy middleware');
        middlewares.splice(catchAll, 0, {
          name: 'fec-navigation-fallback',
          middleware: ((req: express.Request, _res: express.Response, next: express.NextFunction) => {
            if (isNavigation(req.url, req.headers.accept)) req.url = '/';
            next();
          }) as unknown as MiddlewareHandler,
        });
        if (!shouldBounceProdRequests) return middlewares;
        middlewares.splice(catchAll + 1, 0, {
          name: 'fec-bounce-prod',
          middleware: (async (req: express.Request, res: express.Response, next: express.NextFunction) => {
            if (req.method === 'GET' || isLocalAppUrl(req.url) || isNavigation(req.url, req.headers.accept)) return next();
            try {
              const targetUrl = new URL(target);
              const destination = new URL(req.url, targetUrl);
              // A protocol-relative or absolute request target must not redirect cookies to another host.
              if (destination.origin !== targetUrl.origin) return res.status(400).send('Invalid proxy request target');
              destination.pathname = `${targetUrl.pathname.replace(/\/$/, '')}/${destination.pathname.replace(/^\//, '')}`;
              const result = await fetch(destination.toString(), {
                method: req.method,
                body: req.method === 'HEAD' ? undefined : req,
                headers: {
                  ...(req.headers.cookie && { cookie: req.headers.cookie }),
                  ...(req.headers['content-type'] && { 'content-type': req.headers['content-type'] }),
                  ...(req.headers['content-length'] && { 'content-length': req.headers['content-length'] }),
                },
              });
              res.status(result.status);
              if (result.headers.has('content-type')) res.setHeader('content-type', result.headers.get('content-type')!);
              result.body.on('error', () => res.destroy());
              result.body.pipe(res);
            } catch {
              // Never pass a consumed request to the WDS proxy error middleware.
              res.status(502).send('Unable to reach proxy target');
            }
          }) as unknown as MiddlewareHandler,
        });
      }

      return middlewares;
    },
  };

  return config;
};

export default proxy;
module.exports = proxy;
