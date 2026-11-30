const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const webpack = require('webpack');

const root = path.resolve(__dirname, '../..');
const dist = path.join(root, 'dist/@redhat-cloud-services/frontend-components-translations');
const tempRoot = path.join(root, 'tmp');
fs.mkdirSync(tempRoot, { recursive: true });
const scratch = fs.mkdtempSync(path.join(tempRoot, 'translations-package-'));
const marker = '__PACKED_LAZY_FRENCH__';

function pack(input, label) {
  const output = path.join(scratch, label);
  fs.mkdirSync(output);
  const report = JSON.parse(
    execFileSync('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', output], { cwd: input, encoding: 'utf8' }),
  );
  const packed = Object.values(report)[0];
  const files = packed.files.map(({ path }) => path);
  for (const prefix of ['', 'esm/']) {
    for (const file of ['loadMessages.js', 'loadMessages.d.ts', 'localization.js', 'locales/README.md']) {
      assert(files.includes(prefix + file), `npm archive missing ${prefix}${file}`);
    }
  }
  assert(!files.some((file) => /(^|\/)(generated|translatedMessages)(\/|$)|locales\/translations\.json$/.test(file)), 'legacy aggregate shipped');
  assert(!files.some((file) => /\.(test|spec)\./.test(file)), 'test files shipped');
  execFileSync('tar', ['-xzf', path.join(output, packed.filename), '-C', output]);
  return path.join(output, 'package');
}

function expectedFrenchCatalog(pkg, format) {
  const locales = path.join(pkg, format === 'esm' ? 'esm/locales' : 'locales');
  const file = ['fr-CA.json', 'fr.json'].map((name) => path.join(locales, name)).find((candidate) => fs.existsSync(candidate));
  return file ? JSON.parse(fs.readFileSync(file, 'utf8')) : undefined;
}

async function checkBundle(pkg, format, label, expected, checkLazyChunk = false) {
  const out = path.join(scratch, `${label}-${format}`);
  const compiler = webpack({
    mode: 'production',
    target: 'node22',
    entry: path.join(pkg, format === 'esm' ? 'esm/loadMessages.js' : 'loadMessages.js'),
    output: { path: out, filename: 'index.cjs', chunkFilename: '[name].cjs', library: { type: 'commonjs2' } },
    optimization: { minimize: false },
  });
  const stats = await new Promise((resolve, reject) =>
    compiler.run((error, stats) =>
      compiler.close((closeError) => {
        if (error || closeError) reject(error || closeError);
        else resolve(stats);
      }),
    ),
  );
  const info = stats.toJson({ all: false, errors: true, warnings: true, chunks: true });
  assert(!stats.hasErrors() && !stats.hasWarnings(), JSON.stringify(info));
  if (checkLazyChunk) {
    assert(!fs.readFileSync(path.join(out, 'index.cjs'), 'utf8').includes(marker), `${format} eagerly bundled French`);
    assert(
      info.chunks.some((chunk) => !chunk.initial && chunk.files.some((file) => fs.readFileSync(path.join(out, file), 'utf8').includes(marker))),
      `${format} missing lazy French chunk`,
    );
  }
  const load = require(path.join(out, 'index.cjs')).loadMessages;
  assert.deepEqual(await load('fr-CA'), expected);
  assert.equal(await load('en'), undefined);
  assert.equal(await load('zz-ZZ'), undefined);
  console.log(`PASS ${label} packed ${format} Webpack build and runtime fallback`);
}

function packFixture(label, french) {
  const input = path.join(scratch, `${label}-input`);
  fs.cpSync(dist, input, { recursive: true });
  for (const prefix of ['', 'esm']) {
    const locales = path.join(input, prefix, 'locales');
    fs.rmSync(path.join(locales, 'fr-CA.json'), { force: true });
    fs.rmSync(path.join(locales, 'fr.json'), { force: true });
    if (french) fs.writeFileSync(path.join(locales, 'fr.json'), JSON.stringify(french));
  }
  return pack(input, label);
}

async function main() {
  const formats = ['cjs', 'esm'];
  // Check the archive as shipped, regardless of which translations Phrase delivered.
  const pristine = pack(dist, 'pristine');
  for (const format of formats) await checkBundle(pristine, format, 'pristine', expectedFrenchCatalog(pristine, format));

  const absent = packFixture('absent');
  for (const format of formats) await checkBundle(absent, format, 'absent', undefined);

  const french = { 'test.package': marker };
  const pkg = packFixture('delivered', french);
  const native = require(path.join(pkg, 'loadMessages.js')).loadMessages;
  assert.deepEqual(await native('fr-CA'), french);
  assert.equal(await native('en-US'), undefined);
  assert.equal(await native('zz-ZZ'), undefined);
  console.log('PASS synthetic npm archive and native CJS locale loading/fallback');
  for (const format of formats) await checkBundle(pkg, format, 'delivered', french, true);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => fs.rmSync(scratch, { recursive: true, force: true }));
