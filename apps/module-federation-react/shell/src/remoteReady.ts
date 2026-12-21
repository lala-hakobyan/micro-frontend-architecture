let remoteReady = false;
let readyWaiters: Array<() => void> = [];

export function markRemoteLoading() {
  remoteReady = false;
}

export function markRemoteReady() {
  remoteReady = true;
  const waiters = readyWaiters;
  readyWaiters = [];
  waiters.forEach((resolve) => resolve());
}

export function waitForRemoteReady() {
  if (remoteReady) {
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    readyWaiters.push(resolve);
  });
}

export function waitForNextPaint() {
  return new Promise<void>((resolve) => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => resolve());
    });
  });
}

let lcpRegistered = false;

export function waitForLcp() {
  if (lcpRegistered || performance.getEntriesByType('largest-contentful-paint').length > 0) {
    lcpRegistered = true;
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    const observer = new PerformanceObserver((list) => {
      if (list.getEntries().length === 0) {
        return;
      }

      lcpRegistered = true;
      observer.disconnect();
      resolve();
    });

    observer.observe({ type: 'largest-contentful-paint', buffered: true });
  });
}

export function hasRegisteredLcp() {
  return lcpRegistered || performance.getEntriesByType('largest-contentful-paint').length > 0;
}
