const { execSync } = require('child_process');
const createConfig = require('./commitlint.rules.cjs');

function getNxProjects() {
  try {
    const output = execSync('npx nx show projects --json', {
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    return JSON.parse(output);
  } catch {
    return [];
  }
}

module.exports = createConfig(new Set(getNxProjects()));
