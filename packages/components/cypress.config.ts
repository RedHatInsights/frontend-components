import { defineConfig } from 'cypress';
import { nxComponentTestingPreset } from '@nx/react/plugins/component-testing';
import webpackConfig from '../../cypress.webpack.config';

const presets = nxComponentTestingPreset(__filename, {
  bundler: 'webpack',
});

export default defineConfig({
  component: {
    ...presets,
    specPattern: 'cypress/**/*.cy.{js,jsx,ts,tsx}',
    // Compile one spec at a time to reduce Webpack chunk-load failures.
    // Remove on Cypress 14+, where just-in-time compilation is the default.
    experimentalJustInTimeCompile: true,
    devServer: {
      ...presets.devServer,
      webpackConfig,
    },
  }
});
