import { createRoot, type Root } from 'react-dom/client';
import type { ReactElement } from 'react';

type DeferredRoot = {
  root: Root;
  pendingUnmount: boolean;
};

const roots = new WeakMap<Element, DeferredRoot>();

function getRoot(container: Element): DeferredRoot {
  const existing = roots.get(container);
  if (existing) {
    return existing;
  }

  const created: DeferredRoot = {
    root: createRoot(container),
    pendingUnmount: false,
  };
  roots.set(container, created);
  return created;
}

export function renderDeferredRoot(element: ReactElement, container: Element) {
  const entry = getRoot(container);
  entry.pendingUnmount = false;
  entry.root.render(element);

  return {
    render(next: ReactElement) {
      entry.pendingUnmount = false;
      entry.root.render(next);
    },
    unmount() {
      entry.pendingUnmount = true;
      queueMicrotask(() => {
        const current = roots.get(container);
        if (!current?.pendingUnmount) {
          return;
        }
        current.root.unmount();
        roots.delete(container);
      });
    },
  };
}
