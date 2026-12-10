const ready = new Set();
const listeners = new Set();

export function markReady(selector) {
  if (ready.has(selector)) return;
  ready.add(selector);
  listeners.forEach((fn) => fn(selector));
}

export function onReady(fn) {
  ready.forEach(fn);
  listeners.add(fn);
  return () => listeners.delete(fn);
}
