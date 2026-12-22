const { spawnSync } = require('node:child_process');
const { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { delimiter, dirname, join, relative, resolve, sep } = require('node:path');
const { ESLint } = require('eslint');
const { sourceLint } = require('./catalog-validation.json');

const root = resolve(__dirname, '..');

// Exercise the actual npm extractor in a disposable repository layout, not a
// second implementation of its globs. Synthetic messages never enter catalogs.
describe('repository-wide catalog extraction', () => {
  let fixture;
  const write = (path, source) => {
    const target = join(fixture, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, source);
  };
  const descriptor = (id) => `import { defineMessages } from 'react-intl';
    export default defineMessages({ label: { id: '${id}', defaultMessage: 'Fixture label' } });`;

  beforeEach(() => {
    fixture = mkdtempSync(join(tmpdir(), 'frontend-components-extraction-'));
    write('package.json', JSON.stringify({ private: true, workspaces: ['packages/translations'] }));
    write('packages/translations/package.json', readFileSync(join(root, 'packages/translations/package.json'), 'utf8'));
  });

  afterEach(() => rmSync(fixture, { recursive: true, force: true }));

  test('finds all four production extensions, other runtime packages, and future packages; excludes test-only sources', async () => {
    const production = [
      'packages/components/src/Example.js',
      'packages/advisor-components/src/Example.jsx',
      'packages/chrome/src/Example.ts',
      'packages/notifications/src/Example.tsx',
      'packages/new-runtime-package/src/nested/Example.tsx',
    ];
    const excluded = [
      'packages/components/src/Example.test.js',
      'packages/advisor-components/src/Example.spec.jsx',
      'packages/components/src/Example.stories.tsx',
      'packages/translations/src/test-setup.ts',
      'packages/components/src/Example.d.ts',
      'packages/chrome/src/ChromeProvider/__mocks__/Example.tsx',
      'packages/components/src/nested/__tests__/Example.jsx',
      'packages/components/src/nested/__fixtures__/Example.js',
      'packages/components/src/nested/fixtures/Example.ts',
      'packages/utils/src/TestingUtils/Example.tsx',
    ];
    production.forEach((path, i) => write(path, descriptor(`fixture.production${i}`)));
    excluded.forEach((path, i) => write(path, descriptor(`fixture.excluded${i}`)));
    const output = join(fixture, 'messages.json');
    const npmCli = process.env.npm_execpath;
    if (!npmCli) throw new Error('Run the catalog tests with npm run translations:test-catalogs.');
    const result = spawnSync(
      process.execPath,
      [npmCli, 'run', 'extract', '--workspace=@redhat-cloud-services/frontend-components-translations', '--', '--out-file', output],
      {
        cwd: fixture,
        encoding: 'utf8',
        env: { ...process.env, PATH: [join(root, 'node_modules', '.bin'), process.env.PATH].filter(Boolean).join(delimiter) },
      },
    );
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`Extraction failed: ${result.stdout}\n${result.stderr}`);
    expect(Object.keys(JSON.parse(readFileSync(output, 'utf8'))).sort()).toEqual(production.map((_, i) => `fixture.production${i}`).sort());

    // Match the validator's ESLint configuration, not a different glob engine.
    const eslint = new ESLint({
      cwd: fixture,
      overrideConfigFile: true,
      overrideConfig: [{ ignores: sourceLint.ignores }, { files: sourceLint.files }],
    });
    const linted = await eslint.lintFiles(sourceLint.files);
    const lintFiles = linted.map(({ filePath }) => relative(fixture, filePath).split(sep).join('/'));
    expect(lintFiles.sort()).toEqual(production.sort());
  }, 30000);
});
