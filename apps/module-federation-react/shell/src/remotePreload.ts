import { preloadRemote } from '@module-federation/enhanced/runtime';

export const REMOTE_EXPOSE = 'export-app';

const REMOTE_MANIFEST_URL: Record<string, string> = {
  market_data_mfe: 'http://market-data.local-fintech-federation.com:5011/mf-manifest.json',
  portfolio_mfe: 'http://portfolio.local-fintech-federation.com:5012/mf-manifest.json',
  trading_mfe: 'http://trading.local-fintech-federation.com:5013/mf-manifest.json',
  market_data_details_mfe:
    'http://market-data-details.local-fintech-federation.com:5014/mf-manifest.json',
};

const SHARED_SKIP = new Set(['react', 'react-dom', 'react-dom/client', 'react-dom/']);

type ManifestAssets = {
  js?: { sync?: string[]; async?: string[] };
  css?: { sync?: string[]; async?: string[] };
};

type RemoteManifest = {
  metaData?: {
    publicPath?: string;
    remoteEntry?: { name?: string; path?: string };
  };
  shared?: Array<{ name?: string; assets?: ManifestAssets }>;
  exposes?: Array<{ name?: string; assets?: ManifestAssets }>;
};

const prefetched = new Set<string>();
const prerendered = new Set<string>();

export function getRemoteForPath(pathname: string): string | undefined {
  if (/^\/market-data\/[^/]+/.test(pathname)) {
    return 'market_data_details_mfe';
  }

  if (pathname === '/' || pathname === '/market-data' || pathname === '/market-data/') {
    return 'market_data_mfe';
  }

  if (pathname.startsWith('/portfolio')) {
    return 'portfolio_mfe';
  }

  if (pathname.startsWith('/trading')) {
    return 'trading_mfe';
  }

  return undefined;
}

export function getPredictedNextRemote(pathname: string): string | undefined {
  const currentRemote = getRemoteForPath(pathname);

  if (currentRemote === 'market_data_mfe') {
    return 'market_data_details_mfe';
  }

  if (currentRemote === 'trading_mfe' || currentRemote === 'market_data_details_mfe') {
    return 'market_data_mfe';
  }

  if (currentRemote === 'portfolio_mfe') {
    return 'trading_mfe';
  }

  return undefined;
}

export function isRemotePrerendered(remoteName: string) {
  return prerendered.has(remoteName);
}

function collectAssetPaths(assets: ManifestAssets | undefined, category: 'js' | 'css') {
  return [...(assets?.[category]?.sync ?? []), ...(assets?.[category]?.async ?? [])];
}

function resolveAssetUrl(manifestUrl: string, publicPath: string | undefined, assetPath: string) {
  if (/^https?:\/\//.test(assetPath)) {
    return assetPath;
  }

  const base = publicPath && publicPath !== 'auto' ? publicPath : new URL('.', manifestUrl).href;
  return new URL(assetPath, base.endsWith('/') ? base : `${base}/`).href;
}

function insertPrefetchLink(href: string, as: 'script' | 'style') {
  const existing = document.querySelector(`link[rel="prefetch"][href="${href}"]`);

  if (existing) {
    return;
  }

  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = href;
  link.as = as;
  link.fetchPriority = 'low';
  document.head.appendChild(link);
}

async function prefetchRemoteByName(remoteName: string) {
  if (prefetched.has(remoteName) || prerendered.has(remoteName)) {
    return;
  }

  const manifestUrl = REMOTE_MANIFEST_URL[remoteName];

  if (!manifestUrl) {
    return;
  }

  prefetched.add(remoteName);

  try {
    const response = await fetch(manifestUrl);

    if (!response.ok) {
      throw new Error(`Failed to fetch ${manifestUrl}`);
    }

    const manifest = (await response.json()) as RemoteManifest;
    const publicPath = manifest.metaData?.publicPath;
    const remoteEntry = manifest.metaData?.remoteEntry;
    const expose = manifest.exposes?.find((item) => item.name === REMOTE_EXPOSE);
    const sharedSkip = new Set(
      (manifest.shared ?? [])
        .filter((item) => item.name && SHARED_SKIP.has(item.name))
        .flatMap((item) => [
          ...collectAssetPaths(item.assets, 'js'),
          ...collectAssetPaths(item.assets, 'css'),
        ]),
    );

    if (remoteEntry?.name) {
      const entryPath = `${remoteEntry.path ?? ''}${remoteEntry.name}`;
      insertPrefetchLink(resolveAssetUrl(manifestUrl, publicPath, entryPath), 'script');
    }

    for (const assetPath of collectAssetPaths(expose?.assets, 'js')) {
      if (!sharedSkip.has(assetPath)) {
        insertPrefetchLink(resolveAssetUrl(manifestUrl, publicPath, assetPath), 'script');
      }
    }

    for (const assetPath of collectAssetPaths(expose?.assets, 'css')) {
      if (!sharedSkip.has(assetPath)) {
        insertPrefetchLink(resolveAssetUrl(manifestUrl, publicPath, assetPath), 'style');
      }
    }
  } catch {
    prefetched.delete(remoteName);
  }
}

export function preloadRemoteByName(remoteName: string) {
  if (prerendered.has(remoteName)) {
    return;
  }

  prerendered.add(remoteName);

  preloadRemote([
    {
      nameOrAlias: remoteName,
      exposes: [REMOTE_EXPOSE],
      resourceCategory: 'all',
    },
  ]).catch(() => {
    prerendered.delete(remoteName);
  });
}

export function preloadPredictedNextRemote(pathname: string) {
  const nextRemote = getPredictedNextRemote(pathname);

  if (nextRemote) {
    void prefetchRemoteByName(nextRemote);
  }
}
