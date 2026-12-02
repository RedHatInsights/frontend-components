import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join, parse } from 'path';
import { setImmediate } from 'timers';
import webpack, { Compiler } from 'webpack';
import { cleanOutputOnce } from './cleanOutputOnce';

const run = (compiler: Compiler) =>
  new Promise<void>((resolve, reject) => {
    compiler.run((error, stats) => {
      if (error || !stats || stats.hasErrors()) {
        reject(error ?? new Error(stats?.toString({ all: false, errors: true })));
      } else {
        resolve();
      }
    });
  });

beforeAll(() => {
  global.setImmediate = setImmediate;
});

afterAll(() => {
  Reflect.deleteProperty(global, 'setImmediate');
});

it.each(['project', 'external', 'working directory'] as const)('cleans %s output only on the first successful emit', async (location) => {
  const cwd = process.cwd();
  const sandbox = realpathSync(mkdtempSync(join(tmpdir(), 'fec-clean-test-')));
  const root = join(sandbox, 'app');
  const output = location === 'project' ? join(root, 'dist') : join(sandbox, 'output');
  mkdirSync(join(output, 'chunks'), { recursive: true });
  mkdirSync(root, { recursive: true });
  writeFileSync(join(output, 'index.html'), '<html></html>');
  writeFileSync(join(output, 'chunks', 'stale.js'), '');
  writeFileSync(join(output, '.stale'), '');
  const compiler = webpack({
    mode: 'development',
    optimization: { emitOnErrors: true },
    context: root,
    entry: './entry.js',
    output: { path: output, filename: 'bundle.js' },
    plugins: [cleanOutputOnce],
  });

  try {
    process.chdir(location === 'working directory' ? output : root);
    await expect(run(compiler)).rejects.toThrow('entry.js');
    expect(existsSync(join(output, 'chunks', 'stale.js'))).toBe(true);

    writeFileSync(join(root, 'entry.js'), 'console.log("entry");');
    await run(compiler);
    expect(readFileSync(join(output, 'index.html'), 'utf8')).toBe('<html></html>');
    expect(existsSync(join(output, 'chunks'))).toBe(false);
    expect(existsSync(join(output, '.stale'))).toBe(false);
    expect(existsSync(join(output, 'bundle.js'))).toBe(true);

    writeFileSync(join(output, 'watch-asset.js'), '');
    await run(compiler);
    expect(existsSync(join(output, 'watch-asset.js'))).toBe(true);
  } finally {
    try {
      await new Promise<void>((resolve, reject) => compiler.close((error) => (error ? reject(error) : resolve())));
    } finally {
      process.chdir(cwd);
      rmSync(sandbox, { recursive: true, force: true });
    }
  }
});

it.each([true, false])('skips enumeration and deletion for unsafe or missing output (exists: %s)', (exists) => {
  const outputPath = parse(process.cwd()).root;
  const realpathSync = jest.fn().mockReturnValue(outputPath);
  const readdirSync = jest.fn().mockReturnValue(['sentinel']);
  const rmSync = jest.fn();
  const tap = jest.fn();

  try {
    jest.isolateModules(() => {
      jest.doMock('fs', () => ({ existsSync: () => exists, realpathSync, readdirSync, rmSync }));
      const { cleanOutputOnce }: typeof import('./cleanOutputOnce') = require('./cleanOutputOnce');
      const compiler = { outputPath, hooks: { emit: { tap } } } as unknown as Compiler;
      cleanOutputOnce.call(compiler, compiler);
      const emit = tap.mock.calls[0][1];
      emit({ getStats: () => ({ hasErrors: () => false }) });
    });

    expect(realpathSync).toHaveBeenCalledTimes(exists ? 1 : 0);
    expect(readdirSync).not.toHaveBeenCalled();
    expect(rmSync).not.toHaveBeenCalled();
  } finally {
    jest.dontMock('fs');
  }
});
