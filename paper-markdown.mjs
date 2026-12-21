import { Marked } from 'marked'
import temml from 'temml'

// Parse math as Markdown tokens so code samples keep their literal dollar signs.
function render(tex, displayMode) {
  return temml.renderToString(tex, {displayMode, throwOnError:true, trust:false})
}

const inline = {
  name: 'inlineMath',
  level: 'inline',
  start(src) { return src.indexOf('$') },
  tokenizer(src) {
    const match = /^\$(?!\s)((?:\\.|[^$\\\n])+?)\$(?!\d)/.exec(src)
    if (match && !/\s$/.test(match[1])) return {type:'inlineMath', raw:match[0], tex:match[1]}
  },
  renderer(token) { return render(token.tex, false) }
}

const display = {
  name: 'displayMath',
  level: 'block',
  start(src) { return src.indexOf('$$') },
  tokenizer(src) {
    const match = /^\$\$([\s\S]*?)\$\$[ \t]*(?:\n|$)/.exec(src)
    if (!match) return
    const tag = /\\tag\{(\d+(?:\.\d+)*)\}\s*$/.exec(match[1])
    const tex = (tag ? match[1].slice(0, tag.index) : match[1]).trim()
    return {type:'displayMath', raw:match[0], tex, number:tag?.[1]}
  },
  renderer({tex, number}) {
    const label = number ? '     <span class="eq-number">(' + number + ')</span>' : ''
    return '<p class="equation"><span class="formula">' + render(tex, true) + '</span>' + label + '</p>\n'
  }
}

export const paperMarkdown = new Marked({extensions:[inline, display]})
