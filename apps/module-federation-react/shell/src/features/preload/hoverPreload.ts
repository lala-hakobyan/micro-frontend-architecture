import { preloadConfig } from '../preload/preloadConfig';
import { getRemoteForPath, isRemotePrerendered, preloadRemoteByName } from './remotePreload';

function getLinkFromEvent(event: Event) {
  const target = event.target;

  if (!(target instanceof Element)) {
    return null;
  }

  return target.closest('a[href]');
}

function getRemoteForLink(link: Element) {
  const href = link.getAttribute('href');

  if (!href || href.startsWith('http') && !href.includes(window.location.host)) {
    return undefined;
  }

  try {
    const url = new URL(href, window.location.origin);
    return getRemoteForPath(url.pathname);
  } catch {
    return undefined;
  }
}

export function attachHoverPreload() {
  let hoverTimer: number | undefined;
  let hoveredRemote: string | undefined;

  const clearPendingHover = () => {
    if (hoverTimer !== undefined) {
      window.clearTimeout(hoverTimer);
      hoverTimer = undefined;
    }

    hoveredRemote = undefined;
  };

  const onMouseOver = (event: MouseEvent) => {
    const link = getLinkFromEvent(event);

    if (!link) {
      return;
    }

    const remoteName = getRemoteForLink(link);
    const currentRemote = getRemoteForPath(window.location.pathname);

    if (
      !remoteName ||
      remoteName === currentRemote ||
      isRemotePrerendered(remoteName) ||
      remoteName === hoveredRemote
    ) {
      return;
    }

    clearPendingHover();
    hoveredRemote = remoteName;
    hoverTimer = window.setTimeout(() => {
      hoverTimer = undefined;
      preloadRemoteByName(remoteName);
    }, preloadConfig.hoverPreloadInterval);
  };

  const onMouseOut = (event: MouseEvent) => {
    const link = getLinkFromEvent(event);

    if (!link) {
      return;
    }

    const nextTarget = event.relatedTarget;

    if (nextTarget instanceof Node && link.contains(nextTarget)) {
      return;
    }

    if (hoverTimer !== undefined) {
      clearPendingHover();
    }
  };

  document.addEventListener('mouseover', onMouseOver);
  document.addEventListener('mouseout', onMouseOut);

  return () => {
    clearPendingHover();
    document.removeEventListener('mouseover', onMouseOver);
    document.removeEventListener('mouseout', onMouseOut);
  };
}
