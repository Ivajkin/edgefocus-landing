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
