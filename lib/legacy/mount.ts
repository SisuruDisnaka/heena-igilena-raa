// @ts-nocheck (DOM prototype patching is awkward to type; verify with `npm run typecheck` and tighten when convenient)
/* Runs the ported effect scripts and returns a cleanup function.
   While the scripts initialise we record every listener, observer and canvas they create; on unmount we remove them,
   and requestAnimationFrame loops are stopped by swapping in a wrapper that refuses to schedule after disposal. */
export function mountLegacy(inits: Array<() => void>): () => void {
  let alive = true;
  const listeners: Array<[EventTarget, string, EventListenerOrEventListenerObject, boolean | AddEventListenerOptions | undefined]> = [];
  const observers: Array<{ disconnect(): void }> = [];
  const canvases: HTMLCanvasElement[] = [];
  const rafIds = new Set<number>();

  const origAdd = EventTarget.prototype.addEventListener;
  const origRAF = window.requestAnimationFrame.bind(window);
  const origCreate = document.createElement.bind(document);
  const OrigIO = window.IntersectionObserver;
  const OrigRO = window.ResizeObserver;

  window.requestAnimationFrame = (cb: FrameRequestCallback) => {
    if (!alive) return 0;
    const id = origRAF((t) => { rafIds.delete(id); if (alive) cb(t); });
    rafIds.add(id);
    return id;
  };

  EventTarget.prototype.addEventListener = function (this: EventTarget, type: string, l: EventListenerOrEventListenerObject, o?: boolean | AddEventListenerOptions) {
    listeners.push([this, type, l, o]);
    return origAdd.call(this, type, l, o);
  } as typeof EventTarget.prototype.addEventListener;
  document.createElement = ((tag: string, opts?: ElementCreationOptions) => {
    const el = origCreate(tag, opts);
    if (tag === 'canvas') canvases.push(el as HTMLCanvasElement);
    return el;
  }) as typeof document.createElement;
  window.IntersectionObserver = class extends OrigIO { constructor(cb: IntersectionObserverCallback, o?: IntersectionObserverInit) { super(cb, o); observers.push(this); } };
  window.ResizeObserver = class extends OrigRO { constructor(cb: ResizeObserverCallback) { super(cb); observers.push(this); } };

  try {
    inits.forEach((fn) => fn());
  } finally {
    // stop recording; keep the rAF wrapper until cleanup so the animation loops can reschedule themselves
    EventTarget.prototype.addEventListener = origAdd;
    document.createElement = origCreate;
    window.IntersectionObserver = OrigIO;
    window.ResizeObserver = OrigRO;
  }

  return () => {
    alive = false;
    rafIds.forEach((id) => cancelAnimationFrame(id));
    listeners.forEach(([t, type, l, o]) => t.removeEventListener(type, l, o));
    observers.forEach((o) => o.disconnect());
    canvases.forEach((c) => c.remove());
    window.requestAnimationFrame = origRAF;
  };
}
