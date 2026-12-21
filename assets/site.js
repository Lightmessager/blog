const $ = selector => document.querySelector(selector)
const root = document.body.dataset.root
const themeButton = $('#theme')
const html = document.documentElement
const en = html.lang === 'en'
function setTheme(night) {
  html.dataset.theme = night ? 'night' : 'day'
  themeButton.title = en ? (night ? 'Light mode' : 'Dark mode') : (night ? '切换日间模式' : '切换夜间模式')
  themeButton.setAttribute('aria-label', themeButton.title)
  $('meta[name="theme-color"]').content = night ? '#121024' : '#faf9fe'
}
setTheme(html.dataset.theme === 'night')
themeButton.onclick = () => {
  setTheme(html.dataset.theme !== 'night')
  try { localStorage.setItem('shiguang:theme', html.dataset.theme) } catch {}
}

const menu = $('#menu')
function setMenu(open) {
  $('#nav').classList.toggle('open', open)
  menu.setAttribute('aria-expanded', open)
}
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') === 'false')
document.addEventListener('click', e => { if (!e.target.closest('header')) setMenu(false) })

const sky = $('.petals')
if (sky && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  for (let i = 0; i < 13; i++) {
    const petal = document.createElement('i')
    petal.style.left = (12 + Math.random() * 105) + '%'
    petal.style.animationDuration = (10 + Math.random() * 9) + 's'
    petal.style.animationDelay = -Math.random() * 19 + 's'
    petal.style.scale = 0.5 + Math.random() * 0.7
    sky.append(petal)
  }
}

const filters = [...document.querySelectorAll('[data-tag]')]
function filter() {
  if (!filters.length) return
  const requested = new URLSearchParams(location.search).get('category')
  const active = filters.find(b => b.dataset.tag === requested) || filters[0]
  for (const b of filters) b.setAttribute('aria-pressed', active === b)
  for (const card of document.querySelectorAll('[data-category]')) {
    card.hidden = !!active.dataset.tag && active.dataset.tag !== card.dataset.category
  }
  for (const year of document.querySelectorAll('.year')) year.hidden = !year.querySelector('.entry:not([hidden])')
  const empty = $('.empty')
  empty.hidden = Boolean($('[data-category]:not([hidden])'))
  empty.textContent = empty.hidden ? '' : (active.dataset.tag ? '暂时还没有发布' + active.dataset.tag + '。' : '暂时还没有发布文章。')
}
for (const b of filters) b.onclick = () => {
  const url = new URL(location.href)
  if (b.dataset.tag) url.searchParams.set('category', b.dataset.tag)
  else url.searchParams.delete('category')
  history.replaceState(null, '', url)
  filter()
}
filter()
window.addEventListener('pageshow', filter)

const finder = $('#finder')
const input = $('#keywords')
const results = $('.results')
let index
function message(text) {
  const p = document.createElement('p')
  p.textContent = text
  results.replaceChildren(p)
}
function search() {
  if (!index) return
  const terms = input.value.toLowerCase().trim().split(/\s+/)
  const matches = index.filter(p => terms.every(t => p.key.includes(t)))
  if (!matches.length) return message(en ? 'No matching posts.' : '没有找到相关文章，试试别的关键词。')
  results.replaceChildren(...matches.map(p => {
    const link = document.createElement('a')
    link.href = root + p.path
    link.textContent = p.title
    const sub = document.createElement('small')
    const category = en ? ({'论文（非正式）':'Informal paper','随笔':'Essay','项目笔记':'Project notes'})[p.category] : p.category
    sub.textContent = category + ' · ' + p.date
    link.append(sub)
    return link
  }))
  results.scrollTop = 0
}
async function openSearch() {
  setMenu(false)
  if (finder.open) return
  finder.showModal()
  input.focus()
  input.select()
  if (!index) {
    message(en ? 'Loading…' : '正在读取文章…')
    try {
      const response = await fetch(root + 'search.json')
      if (!response.ok) throw Error('Index not found')
      const data = await response.json()
      index = data.map(p => ({...p, key:[p.title, p.category, p.date, p.text].join(' ').toLowerCase()}))
    } catch {
      message(en ? 'Search unavailable. Please try again.' : '暂时无法读取文章，请检查网络后重新打开搜索。')
      return
    }
  }
  search()
}
$('#search').onclick = openSearch
$('#dismiss').onclick = () => finder.close()
finder.onclick = e => {
  if (e.target !== finder) return
  const rect = finder.getBoundingClientRect()
  if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) finder.close()
}
input.oninput = search
input.onkeydown = e => {
  if (e.isComposing) return
  if (e.key === 'Enter') results.querySelector('a')?.click()
  if (e.key === 'ArrowDown') { e.preventDefault(); results.querySelector('a')?.focus() }
}
results.onkeydown = e => {
  if (!['ArrowDown','ArrowUp'].includes(e.key)) return
  e.preventDefault()
  if (e.key === 'ArrowDown') e.target.nextElementSibling?.focus()
  else (e.target.previousElementSibling || input).focus()
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !e.isComposing) {
    if (finder.open) {
      e.preventDefault()
      finder.close()
    }
    setMenu(false)
    return
  }
  if (e.isComposing || finder.open || e.target.closest('input,textarea,[contenteditable]')) return
  if (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
    e.preventDefault()
    openSearch()
  }
})
const share = $('#share')
if (share) {
  const bar = $('.progress')
  const progress = () => {
    const range = Math.max(1, document.documentElement.scrollHeight - innerHeight)
    bar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, scrollY / range)) + ')'
  }
  window.addEventListener('scroll', progress, {passive:true})
  window.addEventListener('resize', progress)
  progress()
  share.onclick = async () => {
    const url = location.href.split('#')[0]
    try {
      await navigator.clipboard.writeText(url)
      share.querySelector('span').textContent = en ? 'Link copied' : '链接已复制'
      setTimeout(() => { share.querySelector('span').textContent = en ? 'Copy link' : '复制链接' }, 2200)
    } catch { window.prompt(en ? 'Copy article link' : '复制文章链接', url) }
  }
}
