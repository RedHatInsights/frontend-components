import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import createFecConfig from './index';

const crdMockPath = join(__dirname, 'crd-mock.yaml');

const createTempApp = (entryFiles: string[]) => {
  const rootFolder = mkdtempSync(join(tmpdir(), 'fec-entry-'));
  mkdirSync(join(rootFolder, 'src'), { recursive: true });
  writeFileSync(join(rootFolder, 'package.json'), JSON.stringify({ insights: { appname: 'entry-test' } }));
  entryFiles.forEach((file) => writeFileSync(join(rootFolder, file), ''));
  return rootFolder;
};

const createConfigFrom = (rootFolder: string, isProd: boolean) =>
  createFecConfig({ rootFolder, appName: 'entry-test', frontendCRDPath: crdMockPath, isProd }).config;

it.each([
  ['resolves src/entry.* outside production', ['src/entry.tsx'], false, 'src/entry.tsx'],
  ['prefers entry-dev outside production', ['src/entry-dev.js', 'src/entry.tsx'], false, 'src/entry-dev.js'],
  ['ignores entry-dev in production', ['src/entry-dev.js', 'src/entry.tsx'], true, 'src/entry.tsx'],
])('%s', (_name, entryFiles, isProd, expected) => {
  const rootFolder = createTempApp(entryFiles);
  try {
    expect(createConfigFrom(rootFolder, isProd).entry).toEqual({ App: join(rootFolder, expected) });
  } finally {
    rmSync(rootFolder, { recursive: true, force: true });
  }
});

it('picks the first entry-dev file deterministically', () => {
  const rootFolder = createTempApp(['src/entry-dev.tsx', 'src/entry-dev.js']);
  // tinyglobby returns matches in filesystem order, which is not alphabetical.
  const globSync = jest.spyOn(require('tinyglobby'), 'globSync').mockReturnValue(['src/entry-dev.tsx', 'src/entry-dev.js']);
  try {
    expect(createConfigFrom(rootFolder, false).entry).toEqual({ App: join(rootFolder, 'src/entry-dev.js') });
  } finally {
    globSync.mockRestore();
    rmSync(rootFolder, { recursive: true, force: true });
  }
});
