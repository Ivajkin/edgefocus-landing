import {readFileSync, writeFileSync, mkdirSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const root = new URL('../', import.meta.url)
const read = path => readFileSync(new URL(path, root), 'utf8')
const source = read('index.html')
const browser = {window: {}}
runInNewContext(read('translations.js'), browser)
const copy = browser.window.EDGEFOCUS_COPY
const origin = 'https://landing.edgefocus.ru/'
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

function render(language) {
  const messages = copy[language]
  function localized(key) {
    const value = messages[key]
    if (typeof value !== 'string') throw new Error(`Missing landing copy: ${language}.${key}`)
    return escape(value)
  }
  const canonical = origin + language + '/'
  let count = 0
  const localizedHtml = source
    .replace('<html lang="en" dir="ltr">', `<html lang="${language}" dir="${language === 'ar' ? 'rtl' : 'ltr'}">`)
    .replace(`<option value="${language}">`, `<option value="${language}" selected>`)
    .replace(`<link rel="canonical" href="${origin}">`, `<link rel="canonical" href="${canonical}">`)
    .replace(`property="og:url" content="${origin}"`, `property="og:url" content="${canonical}"`)
    .replace(/(<([\w-]+)\b[^>]*\bdata-i18n="([^"]+)"[^>]*>)([^<]*)(<\/\2>)/g, (_, open, tag, key, current, end) => {
      count++
      return open + localized(key) + end
    })
    .replace(/<[^>]+\bdata-i18n-(aria|content)="[^"]+"[^>]*>/g, tag => {
      const [, kind, key] = tag.match(/\bdata-i18n-(aria|content)="([^"]+)"/)
      const attr = kind === 'aria' ? 'aria-label' : 'content'
      const pattern = new RegExp(`\\s${attr}="[^"]*"`)
      const replacement = ` ${attr}="${localized(key)}"`
      return pattern.test(tag) ? tag.replace(pattern, () => replacement) : tag.replace(/>$/, replacement + '>')
    })
    .replace(/href="en\/(eva|developers|partners)\//g, (href, page) => language === 'ru' ? `href="ru/${page}/` : href)
    .replace(/(\b(?:href|src)=")(?![a-z][a-z+.-]*:|[\/#])([^"]+)"/gi, (_, prefix, path) => prefix + '/' + path + '"')
    .replace(/content="assets\/icons\/mstile-150x150\.png"/, 'content="/assets/icons/mstile-150x150.png"')
    .replace(/href="\/retro\/\?([^"]+)"/g, (href, query) => language === 'ru' ? `href="/retro/ru/?${query}"` : href)
    .replace('id="portfolio-link" href="https://edgeivaikin.com/cases/"', `id="portfolio-link" href="https://edgeivaikin.com/${language}/cases/"`)
    .replace('href="https://edgeivaikin.com/?utm_source=edgefocus', `href="https://edgeivaikin.com/${language}/?utm_source=edgefocus`)
  if (count !== [...source.matchAll(/\bdata-i18n="/g)].length) {
    throw new Error('Translatable homepage elements must contain plain text')
  }
  return localizedHtml
}

for (const language of ['ru', 'ar', 'zh']) {
  const folder = new URL(language + '/', root)
  const file = new URL('index.html', folder)
  const localized = render(language)
  if (process.argv.includes('--check')) {
    if (readFileSync(file, 'utf8') !== localized) throw new Error(`Outdated homepage: ${language}. Run node scripts/build-homepage-locales.mjs`)
  } else {
    mkdirSync(folder, {recursive: true})
    writeFileSync(file, localized)
  }
}
