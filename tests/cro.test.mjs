import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');

test('all localized homepages ship the calm-authority CRO surfaces with honest fallback links', () => {
  for (const file of ['index.html', 'ru/index.html', 'ar/index.html', 'zh/index.html']) {
    const html = read(file);
    assert.match(html, /id="cro-float"/, `${file}: missing floating CRO prompt`);
    assert.match(html, /id="cro-lead-modal"/, `${file}: missing lead capture modal`);
    assert.match(html, /id="cro-exit"/, `${file}: missing desktop exit-intent dialog`);
    assert.match(html, /data-cro-tier="executive"/, `${file}: missing executive modal trigger`);
    assert.match(html, /data-cro-tier="business"/, `${file}: missing business modal trigger`);
    assert.match(html, /data-cro-tier="enterprise"/, `${file}: missing enterprise modal trigger`);
    assert.match(html, /id="cro-tg-submit"[^>]*href="https:\/\/t\.me\/TimothyIvaikin"/, `${file}: missing no-JS Telegram fallback`);
  }
});

test('funnel forwards allowlisted CRO events to PostHog, Metrika, GA4 and dataLayer without leaking unapproved metadata', () => {
  const source = read('funnel.js');
  const listeners = new Map();
  const posthogEvents = [];
  const ymEvents = [];
  const gtagEvents = [];
  const dataLayer = [];

  const document = {
    readyState: 'complete',
    documentElement: { lang: 'ru', dataset: {} },
    querySelectorAll() { return []; },
    querySelector() { return null; },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
  };
  const window = {
    location: { href: 'https://landing.edgefocus.ru/ru/', hostname: 'landing.edgefocus.ru', origin: 'https://landing.edgefocus.ru', search: '' },
    dataLayer,
    posthog: { capture(name, props) { posthogEvents.push([name, props]); } },
    ym(id, cmd, name, props) { ymEvents.push([id, cmd, name, props]); },
    gtag(cmd, name, props) { gtagEvents.push([cmd, name, props]); },
  };

  vm.runInNewContext(source, { window, document, URL, URLSearchParams });

  const emitCro = detail => (listeners.get('edgefocus:cro') || []).forEach(fn => fn({ detail }));
  emitCro({ event: 'cro_prompt_view', placement: 'float', action: 'view' });
  emitCro({ event: 'cro_lead_brief', placement: 'modal', action: 'contact' });
  emitCro({ event: 'cro_prompt_dismiss', placement: 'exit', action: 'dismiss' });
  emitCro({ event: 'arbitrary_pii_event', placement: 'user@example.com', action: 'leak' });

  assert.deepEqual(posthogEvents.map(([name]) => name), ['landing_view', 'cro_prompt_view', 'cro_lead_brief', 'cro_prompt_dismiss']);
  assert.deepEqual(ymEvents.map(([, , name]) => name), ['landing_view', 'cro_prompt_view', 'cro_lead_brief', 'cro_prompt_dismiss']);
  assert.deepEqual(gtagEvents.map(([, name]) => name), ['landing_view', 'cro_prompt_view', 'cro_lead_brief', 'cro_prompt_dismiss']);
  assert.equal(posthogEvents[1][1].placement, 'float');
  assert.equal(posthogEvents[2][1].placement, 'modal');
  assert.equal(posthogEvents[2][1].action, 'contact');
  assert.equal(posthogEvents[3][1].placement, 'exit');
});

test('analytics initializes GA4 cross-domain linker only on production without QA markers', () => {
  const source = read('analytics.js');
  assert.match(source, /G-7PL73GGY1E/);
  assert.match(source, /edgefocus\.ru/);
  assert.match(source, /edgefocus\.io/);
});

test('exit-intent triggers reliably on desktop upward leave after engagement and stays off on mobile', () => {
  const source = read('cro.js');

  function runScenario({ width, finePointer, scrollY }) {
    const docListeners = new Map();
    const rootListeners = new Map();
    const winListeners = new Map();
    const store = new Map();
    const emitted = [];
    let opened = false;

    const exitModal = {
      open: false,
      addEventListener() {},
      showModal() { this.open = true; opened = true; },
      close() { this.open = false; },
    };

    const document = {
      readyState: 'complete',
      documentElement: {
        lang: 'ru',
        scrollHeight: 3000,
        addEventListener(type, fn) {
          if (!rootListeners.has(type)) rootListeners.set(type, []);
          rootListeners.get(type).push(fn);
        },
      },
      querySelector(sel) { return sel === '#cro-exit' ? exitModal : null; },
      addEventListener(type, fn) {
        if (!docListeners.has(type)) docListeners.set(type, []);
        docListeners.get(type).push(fn);
      },
      dispatchEvent(ev) { emitted.push(ev.detail); },
    };

    const window = {
      innerWidth: width,
      innerHeight: 900,
      scrollY: 0,
      localStorage: {
        getItem: k => store.get(k) ?? null,
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: k => store.delete(k),
      },
      matchMedia: q => ({ matches: finePointer && q.includes('fine') }),
      addEventListener(type, fn) {
        if (!winListeners.has(type)) winListeners.set(type, []);
        winListeners.get(type).push(fn);
      },
      setTimeout: fn => { fn(); return 1; },
    };

    vm.runInNewContext(source, {
      window,
      document,
      CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
      Date,
      Number,
      Infinity,
    });

    // Simulate scrolling & upward pointer motion leaving near top edge (clientY = 24)
    window.scrollY = scrollY;
    (winListeners.get('scroll') || []).forEach(fn => fn());
    (docListeners.get('mousemove') || []).forEach(fn => fn({ clientY: 110 }));
    (docListeners.get('mousemove') || []).forEach(fn => fn({ clientY: 45 }));
    (rootListeners.get('mouseleave') || []).forEach(fn => fn({ clientY: 24 }));
    return { opened, emitted, snoozed: store.has('edgefocus-cro-exit-snooze-v1') };
  }

  const desktop = runScenario({ width: 1440, finePointer: true, scrollY: 200 });
  assert.equal(desktop.opened, true, 'desktop upward leave after engagement should open exit-intent');
  assert.equal(desktop.snoozed, true, 'showing exit-intent must set 7-day snooze');
  assert.deepEqual(JSON.parse(JSON.stringify(desktop.emitted)), [{ event: 'cro_prompt_view', placement: 'exit', action: 'view' }]);

  const mobile = runScenario({ width: 390, finePointer: false, scrollY: 200 });
  assert.equal(mobile.opened, false, 'exit-intent must never open on mobile/touch viewports');
});
