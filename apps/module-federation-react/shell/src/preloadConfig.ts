export type PreloadStrategy = 'onLoad' | 'hover';

const PRELOAD_STRATEGIES: PreloadStrategy[] = ['onLoad', 'hover'];
const DEFAULT_HOVER_PRELOAD_INTERVAL_MS = 100;

function parsePreloading(value: string | undefined): PreloadStrategy[] {
  if (!value) {
    return [];
  }

  return value
    .split(',')
    .map((item) => item.trim())
    .filter((item): item is PreloadStrategy =>
      PRELOAD_STRATEGIES.includes(item as PreloadStrategy),
    );
}

function parseHoverPreloadInterval(value: string | undefined) {
  if (!value) {
    return DEFAULT_HOVER_PRELOAD_INTERVAL_MS;
  }

  const match = value.trim().match(/^(\d+)(ms)?$/);

  if (!match) {
    return DEFAULT_HOVER_PRELOAD_INTERVAL_MS;
  }

  return Number(match[1]);
}

export const preloadConfig = {
  preloading: parsePreloading(import.meta.env.PUBLIC_PRELOADING),
  hoverPreloadInterval: parseHoverPreloadInterval(
    import.meta.env.PUBLIC_HOVER_PRELOAD_INTERVAL,
  ),
};

export function isPreloadEnabled(strategy: PreloadStrategy) {
  return preloadConfig.preloading.includes(strategy);
}
