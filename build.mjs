import { readFileSync, writeFileSync, readdirSync, mkdirSync, cpSync, existsSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { marked } from 'marked'
import { paperMarkdown } from './paper-markdown.mjs'
import { BASE, formats, esc, page, home, archive, projects, about, article, missing } from './templates.mjs'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))

// Only Markdown committed by the site owner is rendered, at build time.
function parsePost(file) {
  const slug = file.slice(0, -3)
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw Error('文章文件名请用小写英文、数字和连字符：' + file)
  const source = readFileSync('posts/' + file, 'utf8').replaceAll('\r\n', '\n')
  const match = source.match(/^---\n([\s\S]+?)\n---\n([\s\S]+)$/)
  if (!match) throw Error(file + ' 需要以 --- 分隔文章信息和正文')
  const meta = Object.fromEntries(match[1].trim().split('\n').map(row => {
    const at = row.indexOf(':')
    if (at <= 0) throw Error(file + ' 无法读取 ' + row)
    return [row.slice(0, at).trim(), row.slice(at + 1).trim()]
  }))
  if (meta.sample === 'true' || meta.draft === 'true') return null
  const { title, date, category, summary, cover = 'desk.webp', author = '', subtitle = '' } = meta
  const format = formats.get(category)
  if (!format) throw Error(file + ' 分类请使用随笔、论文（非正式）或项目笔记')
  if (!title || !category || !summary || !/^\d{4}-\d\d-\d\d$/.test(date) ||
      new Date(date).toISOString().slice(0, 10) !== date) throw Error(file + ' 信息不完整或日期格式错误')
  if (!/^[\w-]+\.(jpg|jpeg|png|webp|avif)$/.test(cover) || !existsSync('assets/art/' + cover))
    throw Error(file + ' 封面不存在：' + cover)
  const sections = []
  const parser = format === 'paper' ? paperMarkdown : marked
  const html = parser.parse(match[2].trim()).replace(/<h2>(.*?)<\/h2>/g, (_, heading) => {
    const id = 'section-' + (sections.length + 1)
    sections.push({id, label: heading.replace(/<[^>]+>/g, '')})
    return `<h2 id="${id}">${heading}</h2>`
  })
  const text = [author, subtitle, html.replace(/<[^>]+>/g, ' ')].join(' ').replace(/\s+/g, ' ').trim()
  const minutes = Math.max(1, Math.ceil(format === 'paper' ? text.split(/\s+/).length / 220 : text.length / 350))
  return { title, date, category, summary, cover, format, author, subtitle, sections, slug,
    path: 'posts/' + slug + '/', html, text, minutes, order: Number(meta.order || 0) }
}

const posts = readdirSync('posts').filter(f => f.endsWith('.md')).map(parsePost).filter(Boolean)
  .sort((a, b) => b.date.localeCompare(a.date) || b.order - a.order || a.slug.localeCompare(b.slug))

// Rebuild only this checkout's generated output, so unpublished articles disappear.
rmSync(new URL('./dist', import.meta.url), {recursive:true, force:true})
function write(name, contents) {
  mkdirSync('dist/' + name.split('/').slice(0, -1).join('/'), { recursive: true })
  writeFileSync('dist/' + name, contents)
}
cpSync('assets', 'dist/assets', { recursive: true })
// Keep the webfont's Unicode ranges. A browser only requests the subsets it needs.
const fontRoot = 'node_modules/lxgw-wenkai-webfont/'
const target = 'dist/assets/fonts/wenkai/'
mkdirSync(target+'files', {recursive:true})
for (const name of ['lxgwwenkai-regular.css','LICENSE','OFL.txt']) cpSync(fontRoot+name, target+name)
for (const name of readdirSync(fontRoot+'files')) {
  if (name.startsWith('lxgwwenkai-regular-')) cpSync(fontRoot+'files/'+name, target+'files/'+name)
}
const yozai = 'node_modules/cn-fontsource-yozai-regular/'
const yozaiCss = readFileSync(yozai+'font.css','utf8').replaceAll('@font-face {', '@font-face {font-display:swap;')
write('assets/fonts/yozai/font.css', yozaiCss)
for (const name of readdirSync(yozai).filter(f=>f.endsWith('.woff2'))) {
  cpSync(yozai+name, 'dist/assets/fonts/yozai/'+name)
}
const playpen = 'node_modules/@fontsource-variable/playpen-sans/'
for (const range of ['latin','latin-ext']) {
  const name = 'playpen-sans-'+range+'-wght-normal.woff2'
  cpSync(playpen+'files/'+name, 'dist/assets/fonts/'+name)
}
cpSync(playpen+'LICENSE', 'dist/assets/fonts/PlaypenSans-OFL.txt')
const mathStyles = readFileSync('node_modules/temml/dist/Temml-STIX2.css', 'utf8')
write('assets/math.css', mathStyles.replace(/@font-face\s*\{[^}]*\}/, `@font-face {
  font-family: STIX2;
  src: url("./fonts/STIXTwoMath-Regular.woff2") format("woff2");
  font-display: swap;
}`))
cpSync('node_modules/temml/LICENSE', 'dist/assets/fonts/Temml-LICENSE.txt')
function render(path, info) {
  write(path + 'index.html', page({ path, ...info }))
}
render('', home(posts))
render('archive/', archive(posts))
render('projects/', projects())
render('about/', about())
posts.forEach((post, i) => render(post.path, article(post, posts[i+1], posts[i-1])))
write('404.html', page(missing()))
write('search.json', JSON.stringify(posts.map(({ title, category, date, text, path }) =>
  ({ title, category, date, text, path }))))
write('feed.xml', `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>拾光手记 · Lightmessager</title><link>${BASE}</link>
<atom:link href="${BASE}feed.xml" rel="self" type="application/rss+xml"/>
<description>写代码，读分子，记录生活里的微光。</description><language>zh-CN</language>
${posts.map(p => `<item><title>${esc(p.title)}</title><description>${esc(p.summary)}</description>
<category>${esc(p.category)}</category><pubDate>${new Date(p.date).toUTCString()}</pubDate>
<link>${BASE + p.path}</link><guid>${BASE + p.path}</guid></item>`).join('\n')}
</channel></rss>`)
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', 'archive/', 'projects/', 'about/', ...posts.map(p => p.path)].map(path =>
  '<url><loc>' + BASE + path + '</loc></url>').join('\n')}
</urlset>`)
console.log('拾光手记 · 已生成 ' + posts.length + ' 篇文章及索引')
