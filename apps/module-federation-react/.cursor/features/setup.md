# React Microfrontend Architecture Specification (CLI + Rsbuild + Module Federation 2.0)

* **Workspace Scope:** Strictly inside `module-federation-react/`
* **React Version:** Latest (React 19)
* **Bundler:** Rsbuild (stable), not Modern.js (canary)
* **Shell Origin:** `http://shell.local-fintech.com:5010`

| Folder | MF `name` | Role | Hostname | Port | Shell Route | Bridge `basename` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `shell` | `shell` | Consumer | `shell.local-fintech.com` | `5010` | `/` -> `/market-data` | N/A |
| `market-data-mfe` | `market_data_mfe` | Provider | `market-data.local-fintech.com` | `5011` | `/market-data` | `/market-data` |
| `portfolio-mfe` | `portfolio_mfe` | Provider | `portfolio.local-fintech.com` | `5012` | `/portfolio/*` | `/portfolio` |
| `trading-mfe` | `trading_mfe` | Provider | `trading.local-fintech.com` | `5013` | `/trading/*` | `/trading` |
| `market-data-details-mfe` | `market_data_details_mfe` | Provider | `market-data-details.local-fintech.com` | `5014` | `/market-data/:id/*` | `/market-data` |

## Step 1: Hosts file

Make sure the Windows hosts file (`C:\Windows\System32\drivers\etc\hosts`) contains:

```
127.0.0.1 shell.local-fintech.com
127.0.0.1 market-data.local-fintech.com
127.0.0.1 portfolio.local-fintech.com
127.0.0.1 trading.local-fintech.com
127.0.0.1 market-data-details.local-fintech.com
```

## Step 2: Workspace root

In `module-federation-react/` create:

`pnpm-workspace.yaml`:

```yaml
packages:
  - 'shell'
  - '*-mfe'
```

`package.json`:

```json
{
  "name": "module-federation-react",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "pnpm -r --parallel dev",
    "build": "pnpm -r build"
  }
}
```

`.gitignore`:

```gitignore
# dependencies
node_modules

# build output
dist
```

## Step 3: Scaffold the five apps

From `module-federation-react/`, run:

```
pnpm create module-federation@latest -d shell -n shell -r consumer
pnpm create module-federation@latest -d market-data-mfe -n market_data_mfe -r provider
pnpm create module-federation@latest -d portfolio-mfe -n portfolio_mfe -r provider
pnpm create module-federation@latest -d trading-mfe -n trading_mfe -r provider
pnpm create module-federation@latest -d market-data-details-mfe -n market_data_details_mfe -r provider
```

- Do not pass `-t`; it scaffolds Modern.js with canary packages and React 18.
- If prompted, choose **Application** -> **Rsbuild**.

## Step 4: Install packages

```
pnpm install
pnpm -r add @module-federation/bridge-react@latest react-router@^7
pnpm --filter shell add @module-federation/enhanced@latest
```

- Use `react-router@^7`, not `react-router-dom`: the bridge plugin's router alias breaks with `react-router-dom`, and v8 is not supported.

## Step 5: package.json of every app

In `shell`, `market-data-mfe`, `portfolio-mfe`, `trading-mfe` and `market-data-details-mfe` `package.json`:

- Add `"type": "module"`.
- Change `"dev": "rsbuild dev --open"` to `"dev": "rsbuild dev"`.

## Step 6: Shell (`shell/`)

`shell/rsbuild.config.ts`:

```ts
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import moduleFederationConfig from './module-federation.config';

export default defineConfig({
  plugins: [pluginReact(), pluginModuleFederation(moduleFederationConfig)],
  server: {
    host: '127.0.0.1',
    port: 5010,
    strictPort: true,
    allowedHosts: ['shell.local-fintech.com'],
  },
});
```

`shell/module-federation.config.ts`:

```ts
import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

const {
  MARKET_DATA_URL = 'http://market-data.local-fintech.com:5011',
  PORTFOLIO_URL = 'http://portfolio.local-fintech.com:5012',
  TRADING_URL = 'http://trading.local-fintech.com:5013',
  MARKET_DATA_DETAILS_URL = 'http://market-data-details.local-fintech.com:5014',
} = process.env;

export default createModuleFederationConfig({
  name: 'shell',
  remotes: {
    market_data_mfe: `market_data_mfe@${MARKET_DATA_URL}/mf-manifest.json`,
    portfolio_mfe: `portfolio_mfe@${PORTFOLIO_URL}/mf-manifest.json`,
    trading_mfe: `trading_mfe@${TRADING_URL}/mf-manifest.json`,
    market_data_details_mfe: `market_data_details_mfe@${MARKET_DATA_DETAILS_URL}/mf-manifest.json`,
  },
  shared: {
    react: { singleton: true },
    'react-dom': { singleton: true },
    'react-dom/': { singleton: true },
  },
});
```

`shell/src/App.tsx`:

```tsx
import './App.css';
import { createRemoteAppComponent } from '@module-federation/bridge-react';
import { loadRemote } from '@module-federation/enhanced/runtime';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router';

const createRemote = (id: string, label: string) =>
  createRemoteAppComponent({
    loader: () => loadRemote(id) as Promise<any>,
    loading: <div>Loading {label}...</div>,
    fallback: ({ error }) => (
      <div>
        {label} error: {error.message}
      </div>
    ),
  });

const MarketDataApp = createRemote('market_data_mfe/export-app', 'Market Data');
const MarketDataDetailsApp = createRemote('market_data_details_mfe/export-app', 'Market Data Details');
const PortfolioApp = createRemote('portfolio_mfe/export-app', 'Portfolio');
const TradingApp = createRemote('trading_mfe/export-app', 'Trading');

const App = () => {
  return (
    <BrowserRouter>
      <nav className="nav">
        <Link to="/market-data">Market Data</Link>
        <Link to="/market-data/AAPL">Market Data Details</Link>
        <Link to="/portfolio">Portfolio</Link>
        <Link to="/trading">Trading</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Navigate replace to="/market-data" />} />
        <Route path="/market-data" element={<MarketDataApp basename="/market-data" />} />
        <Route path="/market-data/:id/*" element={<MarketDataDetailsApp basename="/market-data" />} />
        <Route path="/portfolio/*" element={<PortfolioApp basename="/portfolio" />} />
        <Route path="/trading/*" element={<TradingApp basename="/trading" />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
```

`shell/src/App.css`: add after the `body` rule:

```css
.nav {
  display: flex;
  gap: 24px;
  padding: 16px 24px;
}

.nav a {
  color: #fff;
}
```

## Step 7: Market Data (`market-data-mfe/`)

`market-data-mfe/rsbuild.config.ts`:

```ts
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import moduleFederationConfig from './module-federation.config';

export default defineConfig({
  plugins: [pluginReact(), pluginModuleFederation(moduleFederationConfig)],
  server: {
    host: '127.0.0.1',
    port: 5011,
    strictPort: true,
    allowedHosts: ['market-data.local-fintech.com'],
    cors: { origin: ['http://shell.local-fintech.com:5010'] },
  },
  dev: {
    assetPrefix: 'http://market-data.local-fintech.com:5011/',
  },
});
```

`market-data-mfe/module-federation.config.ts`:

```ts
import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'market_data_mfe',
  exposes: {
    './export-app': './src/export-app.tsx',
  },
  shared: {
    react: { singleton: true },
    'react-dom': { singleton: true },
    'react-dom/': { singleton: true },
  },
  bridge: {
    enableBridgeRouter: true,
  },
});
```

Create `market-data-mfe/src/export-app.tsx`:

```tsx
import { createBridgeComponent } from '@module-federation/bridge-react/v19';
import App from './App';

export default createBridgeComponent({
  rootComponent: App,
});
```

`market-data-mfe/src/App.tsx`:

```tsx
import './App.css';
import { BrowserRouter, Route, Routes } from 'react-router';

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<div className="content">This is Market Data</div>} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
```

Delete `market-data-mfe/src/components/`.

## Step 8: Portfolio (`portfolio-mfe/`)

`portfolio-mfe/rsbuild.config.ts`:

```ts
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import moduleFederationConfig from './module-federation.config';

export default defineConfig({
  plugins: [pluginReact(), pluginModuleFederation(moduleFederationConfig)],
  server: {
    host: '127.0.0.1',
    port: 5012,
    strictPort: true,
    allowedHosts: ['portfolio.local-fintech.com'],
    cors: { origin: ['http://shell.local-fintech.com:5010'] },
  },
  dev: {
    assetPrefix: 'http://portfolio.local-fintech.com:5012/',
  },
});
```

`portfolio-mfe/module-federation.config.ts`:

```ts
import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'portfolio_mfe',
  exposes: {
    './export-app': './src/export-app.tsx',
  },
  shared: {
    react: { singleton: true },
    'react-dom': { singleton: true },
    'react-dom/': { singleton: true },
  },
  bridge: {
    enableBridgeRouter: true,
  },
});
```

Create `portfolio-mfe/src/export-app.tsx`:

```tsx
import { createBridgeComponent } from '@module-federation/bridge-react/v19';
import App from './App';

export default createBridgeComponent({
  rootComponent: App,
});
```

`portfolio-mfe/src/App.tsx`:

```tsx
import './App.css';
import { BrowserRouter, Route, Routes } from 'react-router';

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<div className="content">This is Portfolio</div>} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
```

Delete `portfolio-mfe/src/components/`.

## Step 9: Trading (`trading-mfe/`)

`trading-mfe/rsbuild.config.ts`:

```ts
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import moduleFederationConfig from './module-federation.config';

export default defineConfig({
  plugins: [pluginReact(), pluginModuleFederation(moduleFederationConfig)],
  server: {
    host: '127.0.0.1',
    port: 5013,
    strictPort: true,
    allowedHosts: ['trading.local-fintech.com'],
    cors: { origin: ['http://shell.local-fintech.com:5010'] },
  },
  dev: {
    assetPrefix: 'http://trading.local-fintech.com:5013/',
  },
});
```

`trading-mfe/module-federation.config.ts`:

```ts
import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'trading_mfe',
  exposes: {
    './export-app': './src/export-app.tsx',
  },
  shared: {
    react: { singleton: true },
    'react-dom': { singleton: true },
    'react-dom/': { singleton: true },
  },
  bridge: {
    enableBridgeRouter: true,
  },
});
```

Create `trading-mfe/src/export-app.tsx`:

```tsx
import { createBridgeComponent } from '@module-federation/bridge-react/v19';
import App from './App';

export default createBridgeComponent({
  rootComponent: App,
});
```

`trading-mfe/src/App.tsx`:

```tsx
import './App.css';
import { BrowserRouter, Route, Routes } from 'react-router';

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<div className="content">This is Trading</div>} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
```

Delete `trading-mfe/src/components/`.

## Step 10: Market Data Details (`market-data-details-mfe/`)

`market-data-details-mfe/rsbuild.config.ts`:

```ts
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
```

`market-data-details-mfe/module-federation.config.ts`:

```ts
import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

export default createModuleFederationConfig({
  name: 'market_data_details_mfe',
  exposes: {
    './export-app': './src/export-app.tsx',
  },
  shared: {
    react: { singleton: true },
    'react-dom': { singleton: true },
    'react-dom/': { singleton: true },
  },
  bridge: {
    enableBridgeRouter: true,
  },
});
```

Create `market-data-details-mfe/src/export-app.tsx`:

```tsx
import { createBridgeComponent } from '@module-federation/bridge-react/v19';
import App from './App';

export default createBridgeComponent({
  rootComponent: App,
});
```

`market-data-details-mfe/src/App.tsx`:

```tsx
import './App.css';
import { BrowserRouter, Route, Routes } from 'react-router';

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/:id" element={<div className="content">This is Market Data Details</div>} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
```

Delete `market-data-details-mfe/src/components/`.

## Step 11: Run and verify

- From `module-federation-react/`, run `pnpm build`. All five apps must build.
- Run `pnpm -r exec tsc --noEmit -p .`. No type errors.
- Run `pnpm dev`. Each of these must return JSON:
  - `http://market-data.local-fintech.com:5011/mf-manifest.json`
  - `http://portfolio.local-fintech.com:5012/mf-manifest.json`
  - `http://trading.local-fintech.com:5013/mf-manifest.json`
  - `http://market-data-details.local-fintech.com:5014/mf-manifest.json`
- Open `http://shell.local-fintech.com:5010`:
  - it redirects to `/market-data` and shows "This is Market Data"
  - Market Data Details, Portfolio and Trading nav links show their text without a full page reload
  - a direct refresh on `/market-data/AAPL` shows "This is Market Data Details"
