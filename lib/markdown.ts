import { katex } from '@mdit/plugin-katex'
import MarkdownIt from 'markdown-it'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import type { Section } from './writing'

// Render only versioned Markdown here. Remote Notion content stays with its renderer.
const md = new MarkdownIt({ html: false, typographer: true }).use(katex, {
  trust: false,
  strict: 'error'
})

export function readPost(slug: string) {
  const text = readFileSync(
    join(process.cwd(), 'content/posts', slug + '.md'),
    'utf8'
  )
  const sections: Section[] = []
  const parts = text.split('<!-- interactive -->').map((part) => {
    const tokens = md.parse(part, {})
    tokens.forEach((token, i) => {
      if (token.type !== 'heading_open' || token.tag !== 'h2') return
      const text = tokens[i + 1].content
      const id = 'section-' + (sections.length + 1)
      token.attrSet('id', id)
      sections.push({ text, id })
    })
    const html = md.renderer.render(tokens, md.options, {})
    if (html.includes('katex-error')) throw Error('Invalid equation in ' + slug)
    return html
  })
  return { parts, sections }
}
