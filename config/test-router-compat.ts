import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const targets = {
  components: [
    'packages/components/src/Breadcrumbs/ConnectedBreadcrumbs.router.test.tsx',
    'packages/components/src/InsightsLink/InsightsLink.router.test.tsx',
    'packages/components/src/TableView/hooks/useOptionalSearchParams.test.ts',
  ],
  chrome: ['packages/chrome/src/ChromeProvider/ChromeProvider.test.tsx'],
  // Run the entire utilities suite, including every router-dependent helper test.
  utils: null,
};

for (const major of ['v6', 'v7']) {
  for (const [pkg, files] of Object.entries(targets)) {
    console.log(`React Router ${major}: ${pkg}`);
    const result = spawnSync(
      process.execPath,
      [
        'node_modules/jest/bin/jest.js',
        '--config',
        `packages/${pkg}/jest.config.ts`,
        '--runInBand',
        ...(files ? ['--runTestsByPath', ...files] : []),
      ],
      {
        cwd: root,
        env: { ...process.env, FEC_TEST_ROUTER: major },
        stdio: 'inherit',
      },
    );
    if (result.status !== 0) {
      if (result.error) console.error(result.error);
      process.exit(result.status ?? 1);
    }
  }
}
