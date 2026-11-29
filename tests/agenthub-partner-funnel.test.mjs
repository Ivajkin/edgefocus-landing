import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const route = (locale, step) => `/${locale}/agenthub-partners/${step === 1 ? '' : step + '/'}`;

for (const locale of ['en', 'ru']) {
  test(`${locale} invitation and each Hunt stage have independent, connected pages`, () => {
    for (let step = 1; step <= 7; step++) {
      const path = route(locale, step);
      const html = read(path.slice(1) + 'index.html');
      assert.ok(html.includes(`<html lang="${locale}" data-agenthub-step="${step}">`));
      assert.ok(html.includes(`rel="canonical" href="https://landing.edgefocus.ru${path}"`));
      assert.ok(html.includes(`href="${route(locale === 'en' ? 'ru' : 'en', step)}"`));
      assert.equal((html.match(/<h1\b/g) || []).length, 1);
      assert.equal(html.includes('noindex,follow'), step > 1);
      const actions = [...html.matchAll(/class="button primary" href="([^"]+)"/g)].map(match => match[1].replaceAll('&amp;', '&'));
      assert.equal(actions.length, 1);
      if (step < 7) assert.equal(actions[0], route(locale, step + 1));
      else {
        const target = new URL(actions[0]);
        assert.equal(target.origin, 'https://edgefocus.ru');
        assert.equal(target.pathname, '/register');
        assert.equal(target.searchParams.get('intent'), 'developer');
        assert.equal(target.searchParams.get('utm_campaign'), 'agenthub-partners-202611');
        assert.match(html, /https:\/\/edgeivaikin\.com\/(ru\/)?partners\/\?track=technology[^"]*#apply/);
      }
      if (step < 7) assert.ok(html.includes(`href="${route(locale, 7)}"`));
      if (step === 4) assert.ok(html.includes('intent=marketplace'));
    }
    for (const page of ['partners', 'developers']) {
      assert.ok(read(`${locale}/${page}/index.html`).includes(`href="${route(locale, 1)}"`));
    }
    assert.ok(read('sitemap.xml').includes('https://landing.edgefocus.ru' + route(locale, 1)));
  });
}

test('generated pages match the maintained copy and template', () => {
  execFileSync(process.execPath, ['scripts/build-agenthub-partners.mjs', '--check'], {cwd: new URL('../', import.meta.url)});
});

function runFunnel({step = 7, search = '', hostname = 'landing.edgefocus.ru', storage = new Map()} = {}) {
  const events = [];
  const handlers = {};
  const link = {href: 'https://edgefocus.ru/register?intent=developer&utm_campaign=agenthub-partners-202611'};
  const location = {hostname, search};
  const window = {posthog: {capture: (event, props) => events.push([event, JSON.stringify(props)])}};
  runInNewContext(read('agenthub-partners.js'), {
    window,
    document: {
      documentElement: {lang: 'en', dataset: {agenthubStep: String(step)}},
      addEventListener: (name, fn) => {handlers[name] = fn;},
      querySelector: () => null,
      querySelectorAll: () => [link],
    },
    location,
    URL,
    URLSearchParams,
    sessionStorage: {getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value)},
  });
  return {events, link, click: action => handlers.click({target: {closest: () => ({dataset: {funnelAction: action}})}})};
}

test('counts landing stages and outbound actions once per visit with fixed metadata', () => {
  const storage = new Map();
  const first = runFunnel({storage});
  first.click('unknown');
  first.click('publish');
  first.click('publish');
  first.click('application');
  assert.deepEqual(first.events.map(([name]) => name), [
    'ladder_7_publish_page', 'ladder_6_intent', 'agenthub_partner_publish_entry', 'agenthub_partner_application_entry',
  ]);
  for (const [, props] of first.events) {
    assert.deepEqual(JSON.parse(props), {campaign: 'agenthub-partners-202611', surface: 'agenthub_partner_funnel', locale: 'en', funnel_step: 7});
  }
  assert.equal(runFunnel({storage}).events.length, 0);
});

test('shares the site QA marker contract and keeps QA on handoff links', () => {
  for (const marker of ['qa', 'audit', 'verify', 'deploy']) {
    const visit = runFunnel({search: '?' + marker + '=1'});
    visit.click('publish');
    assert.equal(visit.events.length, 0);
    assert.equal(new URL(visit.link.href).searchParams.get('qa'), '1');
  }
  assert.equal(runFunnel({hostname: '127.0.0.1'}).events.length, 0);
});

test('looking at preparation does not count as publishing intent', () => {
  const visit = runFunnel({step: 6});
  assert.deepEqual(visit.events.map(([name]) => name), ['ladder_6_preparation']);
  visit.click('intent');
  assert.deepEqual(visit.events.map(([name]) => name), ['ladder_6_preparation', 'ladder_6_intent']);
});

test('both analytics layers ignore invitation URLs containing unapproved query or fragment values', () => {
  for (const url of [
    'https://landing.edgefocus.ru/en/agenthub-partners/?email=private@example.com',
    'https://landing.edgefocus.ru/en/agenthub-partners/#private',
  ]) {
    const location = new URL(url);
    const documentElement = {lang: 'en', dataset: {agenthubStep: '1'}};
    for (const script of ['analytics.js', 'agenthub-partners.js']) {
      runInNewContext(read(script), {
        location,
        URLSearchParams,
        window: {posthog: {capture: () => assert.fail('should not capture')}},
        document: {documentElement, querySelector: () => null, addEventListener() {}},
      });
    }
  }
});
