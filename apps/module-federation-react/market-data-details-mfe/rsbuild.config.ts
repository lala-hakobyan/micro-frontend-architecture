import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import moduleFederationConfig from './module-federation.config';

export default defineConfig({
  plugins: [pluginReact(), pluginModuleFederation(moduleFederationConfig)],
  server: {
    host: '127.0.0.1',
    port: 5014,
    strictPort: true,
    allowedHosts: ['market-data-details.local-fintech.com'],
    cors: { origin: ['http://shell.local-fintech.com:5010'] },
  },
  dev: {
    assetPrefix: 'http://market-data-details.local-fintech.com:5014/',
  },
});
