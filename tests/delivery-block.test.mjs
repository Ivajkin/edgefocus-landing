import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'

const root = new URL('../', import.meta.url)
const read = path => readFileSync(new URL(path, root), 'utf8')
const locales = {en: 'index.html', ru: 'ru/index.html', ar: 'ar/index.html', zh: 'zh/index.html'}

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)]
    .map(([, key, double, single]) => [key, (double ?? single).replaceAll('&amp;', '&')]))
}

test('every locale links to Edge delivery between the FAQ and the final call to action', () => {
  for (const [lang, file] of Object.entries(locales)) {
    const html = read(file)
    const block = html.match(/<section class="launch-paths" id="delivery">([\s\S]*?)<\/section>/)
    assert.ok(block, `${lang}: delivery block exists`)
    const links = [...block[1].matchAll(/<a\b[^>]*>/g)].map(([tag]) => attributes(tag))
    assert.equal(links.length, 1, `${lang}: exactly one delivery link`)
    const url = new URL(links[0].href)
    assert.equal(url.hostname, 'edgeivaikin.com')
    assert.equal(url.pathname, lang === 'en' ? '/' : `/${lang}/`, `${lang}: matching language version`)
    assert.equal(url.searchParams.get('utm_source'), 'edgefocus')
    assert.equal(url.searchParams.get('utm_campaign'), 'edgeivaikin-cross-202612')
    assert.ok(links[0]['data-cta'] === 'delivery')
    const position = html.indexOf('id="delivery"')
    assert.ok(position < html.indexOf('class="final-cta"'), `${lang}: sits before the final CTA`)
  }
})

test('delivery copy is translated in all four locales and the hero is untouched', () => {
  const copy = read('translations.js')
  for (const key of ['deliveryTitle', 'deliveryBody', 'deliveryAction']) {
    assert.equal((copy.match(new RegExp(`"${key}"`, 'g')) || []).length, 4, `${key} exists four times`)
  }
  assert.ok(copy.includes('Поставка и внедрение'))
  assert.ok(copy.includes('التسليم والتشغيل'))
  assert.ok(copy.includes('交付与上线'))
  assert.ok(!read('index.html').includes('heroTitle">Delivery'))
})
