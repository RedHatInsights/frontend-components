const { globSync, readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const createConfig = require('../../commitlint.rules.cjs');

const root = resolve(__dirname, '../..');
const manifests = globSync(['project.json', 'packages/*/project.json', 'examples/*/project.json'], { cwd: root });
const projects = manifests.map((file) => JSON.parse(readFileSync(resolve(root, file), 'utf8')).name);

module.exports = createConfig(new Set(projects));
