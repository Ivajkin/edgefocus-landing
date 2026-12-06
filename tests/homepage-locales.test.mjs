import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {existsSync, readFileSync} from 'node:fs'
import {test} from 'node:test'

const root = new URL('../', import.meta.url)
const read = path => readFileSync(new URL(path, root), 'utf8')
const origin = 'https://landing.edgefocus.ru'

test('localized homepages match the generator and have static localized canonical and social metadata', () => {
  execFileSync(process.execPath, [new URL('scripts/build-homepage-locales.mjs', root).pathname, '--check'])
  const sitemap = read('sitemap.xml')
  for (const lang of ['ru', 'ar', 'zh']) {
    const path = `/${lang}/`
    const html = read(`${lang}/index.html`)
    assert.ok(html.includes(`<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">`))
    assert.ok(html.includes(`rel="canonical" href="${origin}${path}"`))
    assert.ok(html.includes(`property="og:url" content="${origin}${path}"`))
    assert.ok(html.includes('href="#pricing"'))
    assert.ok(html.includes(`id="portfolio-link" href="https://edgeivaikin.com/${lang}/cases/"`))
    if (lang === 'ru') {
      assert.equal((html.match(/href="\/retro\/ru\/\?/g) || []).length, 2)
      assert.equal((html.match(/href="\/retro\/\?/g) || []).length, 0)
    }
    assert.ok(!html.includes('<base '))
    assert.ok(sitemap.includes(`${origin}${path}</loc>`))
    for (const target of html.matchAll(/\b(?:src|href)="(\/[^"#? ]+)[^"]*"/g)) {
      assert.ok(existsSync(new URL(target[1].slice(1), root)), `${lang}: missing ${target[1]}`)
    }
  }
})
