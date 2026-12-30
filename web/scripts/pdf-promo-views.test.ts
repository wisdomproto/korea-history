import { test } from 'node:test';
import assert from 'node:assert/strict';
import { observePromo } from '../lib/pdf-promo-views';

test('counts only continuous visible exposure or a quick click, once per banner', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const events: string[] = [];
  let dialog = false;
  let insideDialog = false;
  let intersect: (fraction: number) => void = () => {};
  const doc = Object.assign(new EventTarget(), {
    visibilityState: 'visible', querySelectorAll: () => dialog ? [{ contains: () => insideDialog }] : [],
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
    window: { location: { hostname: 'gcnote.co.kr' }, gtag: (_: string, name: string) => events.push(name) },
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
  const dispose = observePromo(quick, 'right');
  intersect(1);
  listeners.get('click')!({ button: 0, isTrusted: true });
  tick();
  listeners.get('click')!({ button: 0, isTrusted: false });
  listeners.get('auxclick')!({ button: 2, isTrusted: true });
  assert.deepEqual(events, ['pdf_banner_view_inline', 'pdf_banner_view_right', 'pdf_banner_click_right']);
  dispose();
  assert.equal(listeners.size, 0);

  const disposeLeft = observePromo(quick, 'left');
  intersect(1);
  tick();
  listeners.get('auxclick')!({ button: 1, isTrusted: true });
  assert.deepEqual(events.slice(3), ['pdf_banner_view_left', 'pdf_banner_click_left']);
  disposeLeft();
  dialog = true;
  insideDialog = true;
  const stopQuiz = observePromo(link, 'inline');
  intersect(1);
  tick();
  stopQuiz();
  assert.deepEqual(events.slice(5), ['pdf_banner_view_inline']);
  globals.window.location.hostname = 'localhost';
  observePromo(quick, 'inline');
  assert.equal(listeners.size, 0);
});
