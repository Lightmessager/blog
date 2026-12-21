import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { BASE } from './templates.mjs'

const read = path => readFileSync('dist/' + path, 'utf8')
const posts = JSON.parse(read('search.json'))
const pages = ['', 'about/', 'archive/', 'projects/', ...posts.map(p => p.path)]
const sources = readdirSync('posts').filter(f => f.endsWith('.md'))
test('Every Markdown post is listed, searchable and linked in RSS', () => {
  assert.equal(posts.length, sources.length)
  for (const p of posts) {
    assert.ok(sources.includes(p.path.split('/')[1] + '.md'))
    assert.ok(p.text.length > 0)
    assert.ok(read('index.html').includes('href="./' + p.path + '"'))
    assert.ok(read('archive/index.html').includes('href="../' + p.path + '"'))
    assert.ok(read('feed.xml').includes('<guid>' + BASE + p.path + '</guid>'))
  }
})
function checkUrl(url, path) {
  const dest = new URL(url, BASE + path)
  if (!dest.href.startsWith(BASE)) return
  const name = decodeURIComponent(dest.pathname.slice(new URL(BASE).pathname.length))
  assert.ok(existsSync('dist/' + name + (name.endsWith('/') || !name ? 'index.html' : '')), path + ' broken link: ' + url)
}
test('Canonical URLs and internal links work under the project subpath', () => {
  for (const path of [...pages.map(p => p + 'index.html'), '404.html']) {
    const html = read(path)
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1)
    if (path !== '404.html') {
      const canonical = BASE + path.slice(0, -10)
      assert.ok(html.includes('rel="canonical" href="' + canonical + '"'))
      assert.ok(read('sitemap.xml').includes('<loc>' + canonical + '</loc>'))
    }
    for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) checkUrl(url, path)
  }
})
test('Every referenced illustration and font is available offline', () => {
  for (const [, url] of read('assets/style.css').matchAll(/url\("([^"]+)"\)/g)) {
    checkUrl(url, 'assets/style.css')
  }
})
