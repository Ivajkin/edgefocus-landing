(() => {
  'use strict';

  const campaign = 'agenthub-partners-202611';
  const stageEvents = [
    'ladder_1_landing',
    'ladder_2_problem',
    'ladder_3_solution',
    'ladder_4_proof',
    'ladder_5_offer',
    'ladder_6_preparation',
    'ladder_7_publish_page',
  ];
  const actions = {
    intent: 'ladder_6_intent',
    browse: 'agenthub_partner_catalog_entry',
    publish: 'agenthub_partner_publish_entry',
    application: 'agenthub_partner_application_entry',
  };
  const step = Number(document.documentElement.dataset.agenthubStep);
  const stage = stageEvents[step - 1];
  if (!stage) return;
  const locale = document.documentElement.lang === 'ru' ? 'ru' : 'en';
  const query = new URLSearchParams(location.search);
  const qa = ['qa', 'audit', 'verify', 'deploy'].some(key => query.has(key));
  const visited = new Set();

  function track(event) {
    if (visited.has(event)) return;
    visited.add(event);
    if (location.hostname !== 'landing.edgefocus.ru' || query.size || (location.hash && location.hash !== '#main')) return;

    const now = Date.now();
    const key = campaign + ':' + event;
    try {
      if (Number(sessionStorage.getItem(key)) > now) return;
      sessionStorage.setItem(key, String(now + 30 * 60 * 1000));
    } catch { /* Analytics remain optional when storage is restricted. */ }

    const properties = {campaign, surface: 'agenthub_partner_funnel', locale, funnel_step: step};
    try { (window.dataLayer ||= []).push({event, ...properties}); } catch {}
    try { window.posthog?.capture(event, properties); } catch {}
    try { window.ym?.(108284737, 'reachGoal', event, properties); } catch {}
  }

  if (qa) {
    for (const link of document.querySelectorAll('[data-funnel-link]')) {
      const target = new URL(link.href);
      target.searchParams.set('qa', '1');
      link.href = target.toString();
    }
  }

  document.addEventListener('click', event => {
    const action = event.target.closest?.('a[data-funnel-action]')?.dataset.funnelAction;
    if (!Object.hasOwn(actions, action)) return;
    track(stage);
    if (action === 'publish' || action === 'application') track('ladder_6_intent');
    track(actions[action]);
  });

  const headline = document.querySelector('h1');
  if (!headline || !('IntersectionObserver' in window)) {
    track(stage);
    return;
  }

  let timer;
  let inView = false;
  function trackWhenVisible() {
    clearTimeout(timer);
    if (inView && document.visibilityState === 'visible') {
      timer = setTimeout(() => {
        track(stage);
        observer.disconnect();
        document.removeEventListener('visibilitychange', trackWhenVisible);
      }, 500);
    }
  }
  const observer = new IntersectionObserver(entries => {
    inView = entries.some(entry => entry.intersectionRatio >= 0.5);
    trackWhenVisible();
  }, {threshold: 0.5});
  document.addEventListener('visibilitychange', trackWhenVisible);
  observer.observe(headline);
})();
