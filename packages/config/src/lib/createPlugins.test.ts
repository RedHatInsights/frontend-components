import createPlugins from './createPlugins';
import ForkTsCheckerWebpackPlugin from 'fork-ts-checker-webpack-plugin';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

const DEFINE_PLUGIN = 2;

describe('plugins generations, no option', () => {
  const enabledPlugins = createPlugins({
    appName: 'foo',
    rootFolder: '/foo/bar',
  });

  it('should generate plugins', () => {
    expect(enabledPlugins.length).toBe(4);
  });

  it('should generate plugins with sourceMaps', () => {
    const enabledPlugins = createPlugins({
      appName: 'foo',
      generateSourceMaps: true,
      rootFolder: '/foo/bar',
    });
    expect(enabledPlugins.length).toBe(5);
  });
});

it.each([
  ['.', true],
  ['app', true],
  ['node_modules/example', false],
])('checks whether tsconfig.json in %s enables TypeScript checking', (directory, expected) => {
  const rootFolder = mkdtempSync(join(tmpdir(), 'fec-tsconfig-'));
  try {
    const folder = join(rootFolder, directory);
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, 'tsconfig.json'), '{}');

    const plugins = createPlugins({ appName: 'foo', rootFolder });

    expect(plugins.some((plugin) => plugin instanceof ForkTsCheckerWebpackPlugin)).toBe(expected);
  } finally {
    rmSync(rootFolder, { recursive: true, force: true });
  }
});

it('definePlugin should have default replace of CRC_APP_NAME', () => {
  const enabledPlugins = createPlugins({
    rootFolder: '/foo/bar',
    appName: 'test_app',
  });
  expect(enabledPlugins[DEFINE_PLUGIN].definitions.CRC_APP_NAME).toBe('"test_app"');
});

it('definePlugin should update', () => {
  const enabledPlugins = createPlugins({
    appName: 'foo',
    rootFolder: '/foo/bar',
    definePlugin: {
      SOME_VAR: JSON.stringify('test_val'),
    },
  });
  expect(enabledPlugins[DEFINE_PLUGIN].definitions.SOME_VAR).toBe('"test_val"');
});
