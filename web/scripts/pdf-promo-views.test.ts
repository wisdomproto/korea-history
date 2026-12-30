import { test } from 'node:test';
import assert from 'node:assert/strict';
import { observePromo } from '../lib/pdf-promo-views';

test('counts only continuous visible exposure or a quick click, once per banner', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const events: string[] = [];
  let dialog = false;
  let intersect: (fraction: number) => void = () => {};
  const doc = Object.assign(new EventTarget(), {
    visibilityState: 'visible', querySelector: () => dialog ? {} : null,
  });
  class Observer {
    constructor(callback: (entries: unknown[]) => void) {
      intersect = fraction => callback([{
        isIntersecting: fraction > 0, intersectionRatio: fraction, boundingClientRect: { width: 300, height: 140 },
      }]);
    }
    observe() {}
    disconnect() {}
  }
  const globals = {
    document: doc, IntersectionObserver: Observer,
    window: { gtag: (_: string, name: string) => events.push(name) },
  };
  for (const [key, value] of Object.entries(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => previous ? Object.defineProperty(globalThis, key, previous) : Reflect.deleteProperty(globalThis, key));
  }
  const link = new EventTarget() as HTMLAnchorElement;
  const tick = (ms = 1000) => t.mock.timers.tick(ms);
  const stop = observePromo(link, 'inline');
  intersect(0.49);
  tick();
  intersect(0.5);
  tick(900);
  intersect(0);
  tick();
  doc.visibilityState = 'hidden';
  doc.dispatchEvent(new Event('visibilitychange'));
  intersect(1);
  tick();
  dialog = true;
  doc.visibilityState = 'visible';
  doc.dispatchEvent(new Event('visibilitychange'));
  tick();
  dialog = false;
  doc.dispatchEvent(new Event('close'));
  tick(999);
  assert.equal(events.length, 0);
  tick(1);
  intersect(0);
  intersect(1);
  tick();
  stop();
  assert.deepEqual(events, ['pdf_banner_view_inline']);

  const unmount = observePromo(link, 'left');
  intersect(1);
  unmount();
  tick();
  const listeners = new Map<string, (event: unknown) => void>();
  const quick = {
    addEventListener: (name: string, fn: (event: unknown) => void) => listeners.set(name, fn),
    removeEventListener: (name: string) => listeners.delete(name),
  } as unknown as HTMLAnchorElement;
  observePromo(quick, 'right');
  intersect(1);
  listeners.get('click')!({ button: 0, isTrusted: true });
  tick();
  assert.deepEqual(events, ['pdf_banner_view_inline', 'pdf_banner_view_right']);
});
