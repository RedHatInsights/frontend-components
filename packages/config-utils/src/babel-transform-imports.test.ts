import { globSync } from 'tinyglobby';
import createPfReactTransform from './babel-transform-imports';

jest.mock('tinyglobby');
const mockGlobSync = jest.mocked(globSync);
const laterRoot = '/0-later';
const coreDirectory = '/node_modules/@patternfly/react-core/dist/esm';
const firstCore = `${process.cwd()}${coreDirectory}`;
const laterCore = `${laterRoot}${coreDirectory}`;

function mockMatches(matches: Record<string, string[]>) {
  mockGlobSync.mockImplementation((pattern) => {
    if (typeof pattern !== 'string') return [];
    if (pattern.includes('/dist/dynamic/')) return [pattern];
    return matches[pattern] ?? [];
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
