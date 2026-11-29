// The English page remains usable before JavaScript and without browser storage.
document.addEventListener('DOMContentLoaded', () => {
  const copy = window.EDGEFOCUS_COPY;
  if (!copy) return;
  const supported = ['en', 'ru', 'ar', 'zh'];
  const select = document.querySelector('#language-select');
  const params = new URLSearchParams(location.search);
  const language = document.documentElement.lang;
  const legacyLanguage = params.get('lang');
  const localePath = code => code === 'en' ? '/' : `/${code}/`;
  let saved;
  try { saved = localStorage.getItem('edgefocus-lang'); } catch (_) { /* Optional preference. */ }
  const browserLanguage = (navigator.language || 'en').split('-')[0].toLowerCase();
  const preference = location.pathname === '/'
    ? [legacyLanguage, saved, browserLanguage].find(code => supported.includes(code))
    : legacyLanguage;
  if (supported.includes(preference) && (legacyLanguage || preference !== language)) {
    const url = new URL(location.href);
    url.pathname = localePath(preference);
    url.searchParams.delete('lang');
    if (legacyLanguage) {
      try { localStorage.setItem('edgefocus-lang', preference); } catch (_) { /* Compatibility still works. */ }
    }
    location.replace(url.href);
    return;
  }
  let unblocked = false;
  const toggle = document.querySelector('#demo-toggle');
  const status = document.querySelector('#demo-status');
  const result = document.querySelector('#demo-result');
  const workspace = document.querySelector('.demo-workspace');

  function translate() {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    select.value = language;
    document.querySelectorAll('[data-i18n]').forEach(element => {
      const text = copy[language][element.dataset.i18n];
      if (typeof text === 'string') element.textContent = text;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(element => {
      element.setAttribute('aria-label', copy[language][element.dataset.i18nAria]);
    });
    document.querySelectorAll('[data-i18n-content]').forEach(element => {
      element.setAttribute('content', copy[language][element.dataset.i18nContent]);
    });
    document.querySelectorAll('[data-retro-discovery]').forEach(link => {
      const retro = new URL(language === 'ru' ? '/retro/ru/' : '/retro/', 'https://landing.edgefocus.ru');
      retro.searchParams.set('utm_source', 'edgefocus');
      retro.searchParams.set('utm_medium', 'website');
      retro.searchParams.set('utm_campaign', 'edgefocus-retro-202610');
      if ([...params.keys()].some(key => ['qa', 'audit', 'verify', 'deploy'].includes(key.toLowerCase()))) retro.searchParams.set('qa', '1');
      link.href = retro.href;
    });
    const portfolioLink = document.querySelector('#portfolio-link');
    if (portfolioLink) {
      const prefix = language === 'en' ? '' : language + '/';
      portfolioLink.href = 'https://edgeivaikin.com/' + prefix + 'cases/';
    }
    document.dispatchEvent(new CustomEvent('edgefocus:locale'));
  }

  select.addEventListener('change', () => {
    if (!supported.includes(select.value)) return;
    try { localStorage.setItem('edgefocus-lang', select.value); } catch (_) { /* Navigation still works. */ }
    const url = new URL(location.href);
    url.pathname = localePath(select.value);
    url.searchParams.delete('lang');
    location.assign(url.href);
  });

  toggle.addEventListener('click', () => {
    unblocked = !unblocked;
    toggle.setAttribute('aria-pressed', String(unblocked));
    toggle.dataset.i18n = unblocked ? 'demoReset' : 'demoButton';
    status.dataset.i18n = unblocked ? 'demoReady' : 'demoBlocked';
    result.hidden = !unblocked;
    workspace.classList.toggle('is-unblocked', unblocked);
    translate();
    document.dispatchEvent(new CustomEvent('edgefocus:demo'));
  });
  translate();
});
