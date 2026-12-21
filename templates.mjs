export const BASE = 'https://lightmessager.github.io/blog/'
const github = 'https://github.com/Lightmessager'
const blog = '拾光手记'
export const formats = new Map([['随笔','essay'], ['论文（非正式）','paper'], ['项目笔记','project-note']])
const description = '写代码，读分子，记录生活里的微光。'
export const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')

const icons = {
  search: '<circle cx="10.8" cy="10.8" r="7.7"/><path d="m16.5 16.5 4.6 4.6"/>',
  moon: '<path d="M20.9 13.2A9 9 0 0 1 10.8 3.1 9.1 9.1 0 1 0 20.9 13.2Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  github: '<path fill="currentColor" stroke="none" d="M12 .8A11.4 11.4 0 0 0 8.4 23c.6.1.8-.3.8-.55v-2.2c-3.2.68-3.86-1.37-3.86-1.37-.52-1.3-1.27-1.64-1.27-1.64-1.02-.7.08-.7.08-.7 1.15.08 1.75 1.19 1.75 1.19 1.02 1.76 2.68 1.25 3.34.95.1-.74.4-1.25.73-1.54-2.55-.28-5.22-1.26-5.22-5.64 0-1.24.45-2.26 1.18-3.05-.12-.3-.5-1.46.1-3.01 0 0 .97-.31 3.15 1.16a10.9 10.9 0 0 1 5.73 0c2.18-1.47 3.14-1.16 3.14-1.16.62 1.55.23 2.71.12 3.01.73.79 1.17 1.81 1.17 3.05 0 4.39-2.69 5.35-5.23 5.64.42.36.79 1.05.79 2.13v3.18c0 .3.21.65.8.55A11.4 11.4 0 0 0 12 .8Z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  feather: '<path d="M3 21 15.6 8.4M6.5 17.5c0-5.2 1.4-9.3 6.8-12.4C16 3.6 19.1 3 22 2c-1.1 3.3-1.3 6.8-3.9 10l-4.9 1.8 3.1.3c-2.4 2.4-5.9 3.4-9.8 3.4Z"/>',
  rss: '<circle cx="5" cy="19" r="1" fill="currentColor"/><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M5 16H4a2 2 0 0 1-2-2V5a3 3 0 0 1 3-3h9a2 2 0 0 1 2 2v1"/>',
}
function icon(id) {
  return `<svg aria-hidden="true" class="icon i-${id}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">${icons[id]}</svg>`
}
const sections = [['', '首页'], ['archive/', '归档'], ['projects/', '项目'], ['about/', '关于']]
function nav(root, active, en) {
  const links = en ? [['', 'Home'], ['archive/', 'Archive'], ['projects/', 'Projects'], ['about/', 'About']] : sections
  return `<header><div class="wrap bar">
    <a class="brand" href="${root}"><img src="${root}assets/flower.svg" width="40" height="40" alt="">Lightmessager</a>
    <nav id="nav" aria-label="${en ? 'Navigation' : '主导航'}">${links.map(([path, name]) =>
      `<a href="${root + path}" ${active === path ? 'aria-current="page"' : ''}>${name}</a>`).join('')}</nav>
    <div class="actions">
      <button id="search" aria-label="${en?'Search':'搜索文章'}" title="${en?'Search':'搜索文章'} ( / )" aria-haspopup="dialog">${icon('search')}</button>
      <button id="theme" aria-label="${en?'Dark mode':'切换夜间模式'}">${icon('moon')}${icon('sun')}</button>
      <a class="git" href="${github}" target="_blank" rel="noopener" aria-label="GitHub" title="GitHub">${icon('github')}</a>
      <button id="menu" aria-label="${en?'Menu':'导航菜单'}" aria-controls="nav" aria-expanded="false">${icon('menu')}${icon('close')}</button>
    </div></div></header>`
}

export function page({path, title, intro = description, content, cover = 'wisteria.webp', type = 'website', format}) {
  const en = format === 'paper'
  const prompt = en ? 'Search posts' : '搜索标题、分类或正文'
  const root = path === undefined ? BASE : '../'.repeat(path.split('/').length - 1) || './'
  const name = esc(en ? title + ' · Lightmessager' : title ? title + ' · ' + blog : blog + ' · Lightmessager')
  return `<!doctype html>
<html lang="${en?'en':'zh-CN'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name}</title>
<meta name="description" content="${esc(intro)}">
<meta name="theme-color" content="#faf9ff">
${path !== undefined ? `<link rel="canonical" href="${BASE + path}">` : '<meta name="robots" content="noindex">'}
<meta property="og:title" content="${name}">
<meta property="og:type" content="${type}">
<meta property="og:description" content="${esc(intro)}">
<meta property="og:image" content="${BASE}assets/art/${cover}">
<link rel="alternate" type="application/rss+xml" title="${blog}" href="${root}feed.xml">
<link rel="icon" type="image/svg+xml" href="${root}assets/flower.svg">
${path === '' ? '<link rel="preload" as="font" type="font/woff2" href="./assets/fonts/ma-shan-zheng.woff2" crossorigin>' : ''}
<script>try {if(localStorage.getItem('shiguang:theme')==='night') document.documentElement.dataset.theme='night'}catch{}</script>
<link rel="stylesheet" href="${root}assets/style.css">
${en ? '<link rel="stylesheet" href="'+root+'assets/math.css">' : ''}
${format === 'essay' ? '<link rel="stylesheet" href="'+root+'assets/handwriting.css">' : ''}
${format === 'project-note' ? '<link rel="stylesheet" href="'+root+'assets/project-note.css">' : ''}
<script src="${root}assets/site.js" defer></script>
</head>
<body data-root="${root}">
<a class="skip" href="#main">${en?'Skip to content':'跳到正文'}</a>
${nav(root, path, en)}
<main id="main">${content}</main>
<footer class="wrap"><span>© 2026 Lightmessager</span><div>
<a href="${root}feed.xml">${icon('rss')} RSS</a><a href="${github}/blog">${en?'Source':'博客源码'}</a></div></footer>
<dialog id="finder" aria-label="${prompt}">
  <div class="query">${icon('search')}<input type="search" id="keywords" placeholder="${prompt}" autocomplete="off" aria-label="${prompt}" autofocus>
  <button aria-label="${en?'Close':'关闭搜索'}" id="dismiss">${icon('close')}</button></div>
  <div class="results" aria-live="polite"></div>
</dialog>
</body></html>`
}

function filters() {
  const categories = [...formats.keys()]
  return `<div class="filters" role="group" aria-label="文章分类"><button data-tag="" aria-pressed="true">全部</button>${
    categories.map(c => `<button data-tag="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('')}</div>`
}
function meta(p) {
  return `<div class="meta"><span class="tag">${esc(p.category)}</span>
  <time datetime="${p.date}">${icon('calendar')}${p.date.replaceAll('-', '.')}</time>
  <span>${icon('clock')}${p.minutes} 分钟</span></div>`
}
const plane = `<svg class="plane" viewBox="0 0 164 88" aria-hidden="true">
  <path d="M1 60C22 75 57 79 71 56C88 29 51 28 55 51C60 84 105 63 119 33" stroke="currentColor" stroke-width="2" stroke-dasharray="5 6" stroke-linecap="round" fill="none"/>
  <g transform="translate(107 5) rotate(6 20 20)">
    <path fill="#6843a9" d="m12 21 4 21 34-42z"/>
    <path fill="#b894f3" d="M0 16 50 0 13 23Z"/>
    <path fill="#9569db" d="M17 27 50 0 34 39z"/>
    <path fill="#543482" d="m16 42 1-15 7 5z"/>
  </g>
</svg>`

export function home(posts) {
  const cards = posts.map((p,i) => `<article class="card ${p.format}" data-category="${esc(p.category)}">
    <a href="./${p.path}">
      <div class="cover"><img ${i>2 ? 'loading="lazy"' : ''} src="./assets/art/${p.cover}" width="680" height="375" alt=""></div>
      <div class="card-copy">${meta(p)}<div ${p.format==='paper'?'lang="en"':''}><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p>
      ${p.author ? '<span class="byline">'+esc(p.author)+'</span>' : ''}</div></div>
    </a></article>`).join('')
  return { content: `
  <section class="hero" aria-labelledby="title">
    <div class="petals" aria-hidden="true"></div>
    <div class="wrap"><div class="hero-copy">
      <h1 id="title">${blog}${plane}</h1>
      <p>${description}</p>
    </div></div>
  </section>
  <section class="wrap latest" id="articles" aria-labelledby="latest">
    <div class="section-row"><h2 id="latest">${icon('feather')}最新文章</h2>${filters()}</div>
    <div class="grid">${cards}</div>
    <p class="empty" role="status" hidden></p>
  </section>` }
}
export function archive(posts) {
  const groups = Map.groupBy(posts, p => p.date.slice(0,4))
  return {title:'文章归档', content: `<section class="subpage wrap">
    <div class="section-row"><h1>文章归档</h1>${filters()}</div>
    <p class="empty" role="status" hidden></p>
    ${[...groups].map(([year, list]) => `<section class="year"><h2>${year}</h2>
      ${list.map(p => `<a class="entry" data-category="${esc(p.category)}" href="../${p.path}">
      <time datetime="${p.date}">${p.date.slice(5).replace('-','.')}</time>
      <strong class="${p.format}">${esc(p.title)}</strong><span class="tag">${esc(p.category)}</span></a>`).join('')}</section>`).join('')}
    </section>` }
}
export function article(p, older, newer) {
  const en = p.format === 'paper'
  const date = new Date(p.date).toLocaleDateString('en-GB', {timeZone:'UTC', day:'numeric', month:'long', year:'numeric'})
  const contents = en && p.sections.length > 1 ? `<details class="contents">
    <summary>Contents</summary>
    <nav aria-label="Contents">${p.sections.map(s=>`<a href="#${s.id}">${s.label}</a>`).join('')}</nav>
  </details>` : ''
  const heading = en ? `<div class="paper-heading">
    <div class="paper-type">Informal paper</div>
    <h1>${esc(p.title)}</h1>
    ${p.subtitle ? '<p class="subtitle">'+esc(p.subtitle)+'</p>' : ''}
    ${p.author ? '<p class="author">'+esc(p.author)+'</p>' : ''}
    <time datetime="${p.date}">${date}</time>
  </div>${contents}` : `${meta(p)}<h1>${esc(p.title)}</h1>
    <img class="feature" src="../../assets/art/${p.cover}" alt="">`
  const more = (post, label) => post ? `<a href="../../${post.path}"><small>${label}</small>${esc(post.title)}</a>` : ''
  return { title:p.title, intro:p.summary, cover:p.cover, format:p.format, type:'article', content: `
    <div class="progress" aria-hidden="true"></div>
    <article class="subpage reading wrap ${p.format}">
      ${heading}
      <div class="prose">${p.html}</div>
      <div class="post-tools"><a href="../../archive/">${en?'Archive':'文章归档'}</a><button id="share">${icon('copy')}<span aria-live="polite">${en?'Copy link':'复制链接'}</span></button></div>
      ${older || newer ? `<nav class="adjacent" aria-label="${en?'Keep reading':'继续阅读'}">${more(older, en?'Older':'下一篇')}${more(newer, en?'Newer':'上一篇')}</nav>` : ''}
    </article>` }
}
export function projects() {
  const list = [
    ['chemctl', 'chemctl', '把 Gaussian 和 ORCA 输出里的结构、频率和能量整理到本地，也可以跟踪远程计算任务。','lab'],
    ['chembench-studio', 'Chembench Studio', '从一个分子出发，定义要提交的答案，把计算结果做成可离线使用的化学评测题。','orbit'],
    ['lightning-taskbar', 'Lightning Taskbar', '给 Windows 11 做的玻璃任务栏。让雨落在桌面上，闪电照亮玻璃，雷声晚一点抵达。','rain']
  ]
  return {title:'项目',content:`<section class="subpage wrap projects"><h1>开源项目</h1>
    ${list.map(([slug,name,desc,img]) => `<a class="project" href="${github}/${slug}" target="_blank" rel="noopener">
    <img src="../assets/art/${img}.webp" alt=""><div><h2>${name} ${icon('github')}</h2><p>${desc}</p></div></a>`).join('')}</section>`}
}
export function about() {
  return {title:'关于我',content:`<section class="subpage wrap reading">
    <h1>你好，我是 Lightmessager</h1>
    <div class="about-art" role="img" aria-label="紫藤树下，旅人和白猫一同望向海面"></div>
    <div class="prose">
    <p>我叫 Yixuan Fan，喜欢紫色，研究计算化学，也写软件。</p>
    <p>在化学里，我关心镍催化反应会沿哪条路径发生。在代码里，我喜欢把那些反复要做的小事交给工具，比如从一叠计算日志里找到能量，再把它们排成一张能读懂的图。</p>
    <p>这里叫「拾光手记」。除了分子和代码，也留一点篇幅给窗外的天气、海边的电车，还有紫藤花下的那只白猫。</p>
    <p><a href="${github}">GitHub</a>　<a href="https://lightmessager.github.io/">个人主页</a>　<a href="../feed.xml">RSS 订阅</a></p>
    </div></section>`}
}
export function missing() {
  return {title:'找不到页面',content:`<section class="subpage wrap reading"><h1>找不到这一页</h1>
   <div class="about-art"></div><div class="prose"><a href="${BASE}">回到拾光手记</a>　<a href="${BASE}archive/">浏览归档</a></div></section>`}
}
