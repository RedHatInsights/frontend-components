const { execFileSync } = require('node:child_process');
const { mkdtempSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');

const dist = resolve(__dirname, '../../dist/@redhat-cloud-services');
const packages = ['frontend-components-config', 'frontend-components-config-utilities'];
const scratch = mkdtempSync(join(tmpdir(), 'fec-package-test-'));

try {
  const tarballs = packages.map((name) => {
    const report = JSON.parse(
      execFileSync('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', scratch], {
        cwd: join(dist, name),
        encoding: 'utf8',
      }),
    );
    return join(scratch, Object.values(report)[0].filename);
  });

  writeFileSync(join(scratch, 'package.json'), JSON.stringify({ private: true, overrides: { glob: '11.1.0' } }));
  execFileSync('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', ...tarballs], { cwd: scratch, stdio: 'inherit' });
  execFileSync(process.execPath, ['-e', packages.map((name) => `require('@redhat-cloud-services/${name}');`).join('\n')], {
    cwd: scratch,
    env: { ...process.env, NODE_PATH: '' },
    stdio: 'inherit',
  });
  console.log('Both packed FEC config packages load with the glob@11.1.0 override.');
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
