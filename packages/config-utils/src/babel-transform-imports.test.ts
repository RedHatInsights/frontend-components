import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { globSync } from 'tinyglobby';
import createPfReactTransform from './babel-transform-imports';

jest.mock('tinyglobby');
const mockGlobSync = jest.mocked(globSync);
const laterRoot = '/0-later';
const coreDirectory = '/node_modules/@patternfly/react-core/dist/esm';
const firstCore = `${process.cwd()}${coreDirectory}`;
const laterCore = `${laterRoot}${coreDirectory}`;

function mockMatches(matches: Record<string, string[]>) {
  mockGlobSync.mockImplementation((pattern, options) => {
    if (typeof pattern !== 'string') return [];
    if (pattern.includes('/dist/dynamic/')) return [pattern];
    return matches[`${options?.cwd}/${pattern}`] ?? [];
  });
}

it('prefers the current component when glob returns the deprecated match first in the same root', () => {
  mockMatches({
    [`${firstCore}/**/Modal.js`]: [`${firstCore}/deprecated/components/Modal/Modal.js`, `${firstCore}/components/Modal/Modal.js`],
  });
  const transforms = createPfReactTransform().find((entry) => typeof entry !== 'string')!;

  expect(transforms['@patternfly/react-core'].transform('Modal')).toBe('@patternfly/react-core/dist/dynamic/components/Modal');
});

it('prefers the first matching root even when a later root has a pathname that sorts first', () => {
  mockMatches({
    [`${firstCore}/**/Wizard.js`]: [`${firstCore}/deprecated/components/Wizard/Wizard.js`],
    [`${laterCore}/**/Wizard.js`]: [`${laterCore}/components/Wizard/Wizard.js`],
  });
  const transforms = createPfReactTransform([laterRoot]).find((entry) => typeof entry !== 'string')!;

  expect(transforms['@patternfly/react-core'].transform('Wizard')).toBe('@patternfly/react-core/dist/dynamic/deprecated/components/Wizard');
});

it('finds PatternFly overrides and components in an app path containing parentheses', () => {
  const originalCwd = process.cwd();
  const sandbox = mkdtempSync(join(tmpdir(), 'fec-pf-lookup-'));
  const app = join(sandbox, 'app(1)');
  const core = join(app, 'node_modules/@patternfly/react-core/dist');

  try {
    for (const override of [
      'helpers/resizeObserver',
      'helpers/OUIA/ouia',
      'helpers/KeyboardHandler',
      'components/Icon',
      'components/TreeView',
      'components/ClipboardCopy',
    ]) {
      mkdirSync(join(core, 'dynamic', override), { recursive: true });
      writeFileSync(join(core, 'dynamic', override, 'index.js'), '');
    }
    mkdirSync(join(core, 'esm/components/Modal'), { recursive: true });
    writeFileSync(join(core, 'esm/components/Modal/Modal.js'), '');
    process.chdir(app);

    jest.isolateModules(() => {
      jest.mocked(require('tinyglobby').globSync).mockImplementation(jest.requireActual('tinyglobby').globSync);
      const createTransform: typeof createPfReactTransform = require('./babel-transform-imports');
      const transforms = createTransform().find((entry) => typeof entry !== 'string')!;

      expect(transforms['@patternfly/react-core'].transform('Modal')).toBe('@patternfly/react-core/dist/dynamic/components/Modal');
    });
  } finally {
    process.chdir(originalCwd);
    rmSync(sandbox, { recursive: true, force: true });
  }
});
