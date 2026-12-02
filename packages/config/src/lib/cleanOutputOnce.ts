import { existsSync, readdirSync, realpathSync, rmSync } from 'fs';
import { dirname, join } from 'path';
import type { Compiler } from 'webpack';

export function cleanOutputOnce(this: Compiler, compiler: Compiler) {
  let cleaned = false;
  compiler.hooks.emit.tap('FecCleanOutputOnce', (compilation) => {
    if (cleaned || compilation.getStats().hasErrors()) {
      return;
    }

    cleaned = true;
    if (!existsSync(compiler.outputPath)) {
      return;
    }

    const outputPath = realpathSync(compiler.outputPath);
    // Honor Webpack's output path regardless of cwd, but never clean a filesystem root.
    if (dirname(outputPath) === outputPath) {
      return;
    }

    // Keep the app shell and retain assets from subsequent watch builds.
    for (const name of readdirSync(outputPath)) {
      if (name !== 'index.html') {
        rmSync(join(outputPath, name), { recursive: true, force: true });
      }
    }
  });
}
