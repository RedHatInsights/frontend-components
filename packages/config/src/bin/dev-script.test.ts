import { spawn } from 'child_process';
import path from 'path';

jest.mock('child_process', () => ({ spawn: jest.fn() }));
jest.mock('./common', () => ({ getWebpackConfigPath: jest.fn(() => '/app/webpack.config.js'), setEnv: jest.fn() }));
jest.mock('./serve-chrome', () => jest.fn());

const devScript = require('./dev-script');
const originalEnv = process.env;

afterEach(() => {
  process.env = originalEnv;
  jest.clearAllMocks();
});

it.each([undefined, '', '/custom/webpack-dev-server'])('selects the config package server unless overridden: %s', async (override) => {
  process.env = { ...originalEnv, E2E_CI_RUN: 'true' };
  if (override === undefined) delete process.env.WEBPACK_DEV_SERVER_PACKAGE;
  else process.env.WEBPACK_DEV_SERVER_PACKAGE = override;

  await devScript({ webpackConfig: 'webpack.config.js', clouddotEnv: 'prod' }, '/app');

  expect(spawn).toHaveBeenCalledWith(
    expect.stringContaining('webpack serve'),
    [],
    expect.objectContaining({
      cwd: '/app',
      env: expect.objectContaining({
        WEBPACK_DEV_SERVER_PACKAGE: expect.any(String),
      }),
    }),
  );
  const selected = (spawn as jest.Mock).mock.calls[0][2].env.WEBPACK_DEV_SERVER_PACKAGE;
  if (override) expect(selected).toBe(override);
  else expect(require(path.join(selected, 'package.json')).version).toMatch(/^6\./);
});
