import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { BASE } from './templates.mjs'
import { paperMarkdown } from './paper-markdown.mjs'

const read = path => readFileSync('dist/' + path, 'utf8')
const posts = JSON.parse(read('search.json'))
const pages = ['', 'about/', 'archive/', 'projects/', ...posts.map(p => p.path)]
const sources = readdirSync('posts').filter(f => f.endsWith('.md')).filter(file =>
  !/^(sample|draft):\s*true\s*$/m.test(readFileSync('posts/'+file, 'utf8').split(/\r?\n---\r?\n/)[0]))
test('Only published posts are listed, searchable and linked in RSS', () => {
  assert.equal(posts.length, sources.length)
  assert.equal((read('feed.xml').match(/<item>/g) || []).length, sources.length)
  assert.equal((read('index.html').match(/<article /g) || []).length, sources.length)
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
  for (const sheet of ['assets/style.css', 'assets/handwriting.css', 'assets/fonts/wenkai/lxgwwenkai-regular.css',
    'assets/project-note.css', 'assets/fonts/yozai/font.css', 'assets/math.css']) {
    for (const [, url] of read(sheet).matchAll(/url\(['"]([^'"]+)['"]\)/g)) checkUrl(url, sheet)
  }
  assert.ok(read('assets/math.css').includes('STIXTwoMath-Regular.woff2'))
})
test('Paper notation renders as MathML and code stays literal', () => {
  const html = paperMarkdown.parse('Let $x ∈ D$.\n\n$$ Q(H_{\\text{available}}) \\tag{3} $$\n\n`$x$`')
  assert.match(html, /<math>.*<mo>∈<\/mo>/)
  assert.match(html, /<math display="block".*<msub>/)
  assert.ok(html.includes('<span class="eq-number">(3)</span>'))
  assert.ok(html.includes('<code>$x$</code>'))
})
test('English papers have working section and footnote anchors', () => {
  for (const post of posts.filter(p=>p.category === '论文（非正式）')) {
    const html = read(post.path+'index.html')
    assert.ok(html.includes('<html lang="en">'))
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes('id="' + id + '"'), id)
  }
})
