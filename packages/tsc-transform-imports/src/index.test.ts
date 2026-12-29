import * as ts from 'typescript';
import transformer from './index';

function compile(source: string, compilerOptions: ts.CompilerOptions = {}) {
  return ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext, ...compilerOptions },
    transformers: { before: [transformer as unknown as ts.TransformerFactory<ts.SourceFile>] },
  }).outputText;
}

describe('tsc-transform-imports', () => {
  it('rewrites value imports to dynamic modules', () => {
    const output = compile(`
      import { Button, Modal as PFModal } from '@patternfly/react-core';
      import { CogIcon } from '@patternfly/react-icons';
      console.log(Button, PFModal, CogIcon);
    `);

    expect(output).toContain('import { Button } from "@patternfly/react-core/dist/dynamic/components/Button"');
    expect(output).toContain('import { Modal as PFModal } from "@patternfly/react-core/dist/dynamic/components/Modal"');
    expect(output).toContain('import CogIcon from "@patternfly/react-icons/dist/dynamic/icons/cog-icon"');
  });

  describe.each([
    ['default options', {}],
    ['verbatimModuleSyntax', { verbatimModuleSyntax: true }],
  ])('type imports with %s', (_name, options) => {
    it.each([
      ["import type { ButtonProps } from '@patternfly/react-core';"],
      ["import type { ButtonProps as Props } from '@patternfly/react-core';"],
      ["import { type ButtonProps, type ModalProps as Props } from '@patternfly/react-core';"],
      ["import type { SVGIconProps } from '@patternfly/react-icons';"],
      ["import { type SVGIconProps } from '@patternfly/react-icons';"],
    ])('emits nothing for %s', (source) => {
      expect(compile(source, options)).not.toContain('@patternfly');
    });

    it('keeps only the values of a mixed react-core import', () => {
      const output = compile(
        `
          import { Button, type ButtonProps, type ModalProps as Props } from '@patternfly/react-core';
          console.log(Button);
        `,
        options,
      );

      expect(output.match(/^import .*$/gm)).toEqual(['import { Button } from "@patternfly/react-core/dist/dynamic/components/Button";']);
    });

    it('keeps only the values of a mixed react-icons import', () => {
      const output = compile(
        `
          import { CogIcon, type SVGIconProps } from '@patternfly/react-icons';
          console.log(CogIcon);
        `,
        options,
      );

      expect(output.match(/^import .*$/gm)).toEqual(['import CogIcon from "@patternfly/react-icons/dist/dynamic/icons/cog-icon";']);
    });
  });
});
