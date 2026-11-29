import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {copy} from './agenthub-partner-copy.mjs';

const site = 'https://landing.edgefocus.ru';
const campaign = 'agenthub-partners-202611';
const route = (locale, step) => '/' + locale + '/agenthub-partners/' + (step === 1 ? '' : step + '/');
const file = path => new URL('../' + path.slice(1) + 'index.html', import.meta.url);
const escape = value => value.replace(/[&<>"']/g, char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[char]);
const app = (page, intent) => 'https://edgefocus.ru/' + page + '?intent=' + intent + '&utm_campaign=' + campaign;
const application = locale => 'https://edgeivaikin.com/' + (locale === 'ru' ? 'ru/' : '') + 'partners/?track=technology&utm_source=edgefocus&utm_medium=website&utm_campaign=edge-partners-202610&utm_content=apply#apply';

function render(locale, text, stage, step) {
  const current = route(locale, step);
  const title = stage.title + ' | AgentHub';
  const next = step === 7 ? app('register', 'developer') : route(locale, step + 1);
  const row = ([name, description]) => '          <div><dt>' + escape(name) + '</dt><dd>' + escape(description) + '</dd></div>';
  const link = (href, label, action) => '<a href="' + escape(href) + '" data-funnel-link' + (action ? ' data-funnel-action="' + action + '"' : '') + '>' + escape(label) + '</a>';
  const steps = text.stages.map(({label}, index) =>
    '      <li><a href="' + route(locale, index + 1) + '" data-funnel-link' + (step === index + 1 ? ' aria-current="step"' : '') + '><span>' + (index + 1) + '</span>' + escape(label) + '</a></li>',
  ).join('\n');
  const alternate = ['en', 'ru'].map(language => '<link rel="alternate" hreflang="' + language + '" href="' + site + route(language, step) + '">').join('\n');
  const related = step === 7
    ? link(app('login', 'developer'), text.signIn, 'publish')
    : link(route(locale, 7), text.fast, 'intent');

  return [
    '<!doctype html>',
    '<html lang="' + locale + '" data-agenthub-step="' + step + '">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="theme-color" content="#03080f">',
    '<title>' + escape(title) + '</title>',
    '<meta name="description" content="' + escape(stage.intro) + '">',
    step > 1 ? '<meta name="robots" content="noindex,follow">' : '',
    '<link rel="canonical" href="' + site + current + '">',
    alternate,
    '<link rel="alternate" hreflang="x-default" href="' + site + route('en', step) + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:title" content="' + escape(title) + '">',
    '<meta property="og:description" content="' + escape(stage.intro) + '">',
    '<meta property="og:url" content="' + site + current + '">',
    '<meta property="og:image" content="' + site + '/assets/social.png">',
    '<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">',
    '<link rel="stylesheet" href="/launch.css">',
    '<link rel="stylesheet" href="/agenthub-partners.css">',
    '<script src="/analytics.js" defer></script>',
    '<script src="/agenthub-partners.js" defer></script>',
    '</head>',
    '<body>',
    '<a class="skip" href="#main">' + text.skip + '</a>',
    '<header class="masthead"><div class="wrap">',
    '  <a class="brand" href="/' + locale + '/partners/" data-funnel-link><img src="/assets/edge-logo.svg" alt="" width="32" height="32">EdgeFocus</a>',
    '  <nav class="languages" aria-label="' + (locale === 'ru' ? 'Язык' : 'Language') + '">',
    ...['en', 'ru'].map(language => '    <a href="' + route(language, step) + '" lang="' + language + '" hreflang="' + language + '" data-funnel-link' + (language === locale ? ' aria-current="page"' : '') + '>' + language.toUpperCase() + '</a>'),
    '  </nav>',
    '</div></header>',
    '<main id="main">',
    '  <section class="hero agenthub-hero"><div class="wrap hero-grid">',
    '    <div>',
    '      <p class="agenthub-position">AgentHub <span>' + step + ' / 7</span></p>',
    '      <h1>' + escape(stage.title) + '</h1>',
    '      <p class="lede">' + escape(stage.intro) + '</p>',
    '      <div class="actions">',
    '        <a class="button primary" href="' + escape(next) + '" data-funnel-link' + (step >= 6 ? ' data-funnel-action="' + (step === 7 ? 'publish' : 'intent') + '"' : '') + '>' + escape(stage.next) + '</a>',
    '      </div>',
    '      <p class="agenthub-fast">' + related + '</p>',
    '    </div>',
    '    <aside class="agenthub-panel" aria-labelledby="panel-title">',
    step === 4 ? '      <p class="agenthub-sample">' + text.sample + '</p>' : '',
    '      <h2 id="panel-title">' + escape(stage.panel) + '</h2>',
    '      <dl>',
    stage.items.map(row).join('\n'),
    '      </dl>',
    step === 4 ? '      <p>' + link(app('login', 'marketplace'), text.browse, 'browse') + '</p>' : '',
    step === 7 ? '      <p>' + link(application(locale), text.apply, 'application') + '</p>' : '',
    '    </aside>',
    '  </div></section>',
    '  <nav class="wrap agenthub-steps" aria-label="' + text.nav + '">',
    '    <h2>' + text.routeTitle + '</h2>',
    '    <ol>',
    steps,
    '    </ol>',
    step > 1 ? '    <p class="agenthub-back">' + link(route(locale, step - 1), text.back) + '</p>' : '',
    '  </nav>',
    '</main>',
    '<footer class="footer"><div class="wrap">',
    '  <a href="/' + locale + '/partners/" data-funnel-link>' + text.partners + '</a>',
    '  <a href="https://edgefocus.ru/privacy">' + text.privacy + '</a>',
    '</div></footer>',
    '</body>',
    '</html>',
    '',
  ].filter(line => line !== '').join('\n') + '\n';
}

for (const [locale, text] of Object.entries(copy)) {
  text.stages.forEach((stage, index) => {
    const target = file(route(locale, index + 1));
    const html = render(locale, text, stage, index + 1);
    if (process.argv.includes('--check')) {
      if (readFileSync(target, 'utf8') !== html) throw new Error('Regenerate ' + target.pathname);
    } else {
      mkdirSync(new URL('./', target), {recursive: true});
      writeFileSync(target, html);
    }
  });
}
