import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import moduleFederationConfig from './module-federation.config';

export default defineConfig({
  plugins: [pluginReact(), pluginModuleFederation(moduleFederationConfig)],
  html: {
    title: 'Market Data MFE: Fintech Federation App',
  },
  server: {
    host: '127.0.0.1',
    port: 5011,
    strictPort: true,
    allowedHosts: [
      'market-data.local-fintech-federation.com',
      'shell.local-fintech-federation.com',
    ],
    cors: { origin: ['http://shell.local-fintech-federation.com:5010'] },
  },
  dev: {
    assetPrefix: 'http://market-data.local-fintech-federation.com:5011/',
  },
});
