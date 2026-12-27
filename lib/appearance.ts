import type { Block, Decoration } from 'notion-types'
import { defaultMapImageUrl, getTextContent } from 'notion-utils'

type Run = { text: string; href?: string; bold?: boolean; italic?: boolean }
type Publication = {
  short: string
  year: string
  title: string
  url: string
  authors: Run[]
}
export type Appearance = {
  navigation: Record<string, string>
  name: string
  scene: string
  sceneAlt: string
  bio: Run[]
  research: string
  latest: string
  reading: string
  contact: { greeting: Run[]; email: string; github: string; location: string }
  about: { intro: Run[][]; heading: string; papers: Publication[] }
  sections: Record<string, { title: string; description: string }>
}
const textOf = (b?: Block) => getTextContent(b?.properties?.title).trim()
const heading = (b: Block) =>
  ['header', 'sub_header', 'sub_sub_header'].includes(b.type)
const local = (url: string) =>
  '/' + url.replace(/^\/zh(?=\/|$)/, '').replace(/^\/+/, '')

// Only called with already filtered display blocks. A Notion mention, user
// record, attachment and editor metadata cannot turn into a profile field.
function spans(b: Block): Run[] {
  return (b?.properties?.title || [])
    .map(([text, marks = []]: Decoration) => {
      const link = marks.find((m) => m[0] === 'a')?.[1]
      return {
        text,
        ...(link && /^(https?:\/\/|\/(?!\/))/.test(link)
          ? { href: link.startsWith('/') ? local(link) : link }
          : {}),
        ...(marks.some((m) => m[0] === 'b') ? { bold: true } : {}),
        ...(marks.some((m) => m[0] === 'i') ? { italic: true } : {})
      }
    })
    .filter((r) => r.text && r.text !== '‣')
}

function biography(blocks: Block[]): Appearance['about'] {
  const intro: Run[][] = []
  const papers: Publication[] = []
  let headingText = ''
  let i = 1
  for (; i < blocks.length; i++) {
    const b = blocks[i]
    if (heading(b)) {
      headingText = textOf(b)
      break
    }
    if (b.type === 'text' && textOf(b)) intro.push(spans(b))
  }
  for (; i < blocks.length; i++) {
    const b = blocks[i]
    if (!heading(b)) continue
    const match = textOf(b).match(/^(\d{4})\s*·\s*(.+)$/)
    const link = spans(b).find((r) => r.href?.startsWith('https://'))
    const title = blocks[i + 1],
      by = blocks[i + 2]
    if (
      !match ||
      !link ||
      title?.type !== 'text' ||
      by?.type !== 'text' ||
      !textOf(title) ||
      !textOf(by)
    )
      continue
    papers.push({
      short: match[2],
      year: match[1],
      title: textOf(title),
      url: link.href,
      authors: spans(by).map(({ text, bold }) =>
        bold ? { text, bold } : { text }
      )
    })
    i += 2
  }
  return { intro, heading: headingText, papers }
}

function illustration(block?: Block) {
  const raw = block?.properties?.source?.[0]?.[0] || ''
  if (raw === 'https://www.yonghaigong.top/art/suzhou.webp')
    return '/art/suzhou.webp'
  if (raw.startsWith('attachment:'))
    return (
      defaultMapImageUrl(raw, { ...block, parent_table: 'block' } as Block) ||
      ''
    )
  // Exclude expiring, signed and credential-bearing URLs from page props.
  if (/^https:\/\/[^?#]+$/i.test(raw)) return raw
  return ''
}

export function appearance(
  fields: Record<string, string>,
  pages: { home: Block[]; about: Block[]; contact: Block[]; sections: Block[] },
  paths: string[]
): Appearance {
  // Bind by block identity. Inserting a paragraph or rearranging a column
  // must not silently turn a private reminder into a different site field.
  const group = (items: Block[]) => {
    const byId = new Map(
      items.filter((b) => b.type === 'text' || heading(b)).map((b) => [b.id, b])
    )
    return (key: string) => byId.get(fields[key])
  }
  const home = group(pages.home),
    contact = group(pages.contact),
    section = group(pages.sections)
  const navigation: Record<string, string> = {}
  for (const run of spans(home('navigation'))) {
    if (
      run.href &&
      /^\/(?:topics|reading|blog|about|notes|contact)?$/.test(run.href) &&
      run.text.trim()
    ) {
      navigation[run.href] = run.text.trim().slice(0, 36)
    }
  }
  const email = textOf(contact('email'))
  const github = textOf(contact('github'))
  const sections: Appearance['sections'] = {}
  for (const key of [...paths, 'topics', 'notes']) {
    const field = paths.includes(key) ? home : section
    sections[key] = {
      title: textOf(field(key)),
      description: textOf(field(key + '-description'))
    }
  }
  const scene = pages.home.find(
    (b) => b.id === fields.scene && b.type === 'image'
  )
  return {
    scene: illustration(scene),
    sceneAlt: getTextContent(scene?.properties?.alt_text).trim(),
    navigation,
    name: textOf(home('name')),
    bio: spans(home('bio')),
    research: textOf(home('research')),
    reading: textOf(home('reading')),
    latest: textOf(home('latest')),
    contact: {
      greeting: spans(contact('greeting')),
      email: /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(email) ? email : '',
      github: /^https:\/\/github\.com\/[a-z\d-]+\/?$/i.test(github)
        ? github
        : '',
      location: textOf(contact('location'))
    },
    about: biography(pages.about),
    sections
  }
}
