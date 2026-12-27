import type { Block, Decoration } from 'notion-types'
import { getTextContent } from 'notion-utils'

import type { Entry } from './writing'

export type Paper = {
  label: string
  by: string
  text: string
  url: string
  zhText?: string
}
export type Issue = {
  anchor: string
  date: string
  title: string
  intro: string
  zhIntro?: string
  zhTitle?: string
  papers: Paper[]
}

export const refreshSeconds = 60
export const previousHome = '62961c9bfc7d44729c100e8d09aaf458'
export const siteOrigin = 'https://www.yonghaigong.top'
const dated = /^(\d{4}-\d\d-\d\d)\s*[·|]\s*(.+)$/

export function isChild(block: Block, parent: Block) {
  return !!(
    parent &&
    block?.alive === true &&
    block.parent_table === 'block' &&
    block.parent_id === parent.id &&
    (!parent.space_id || parent.space_id === block.space_id)
  )
}

export function directPages(root: Block, records: Map<string, Block>) {
  if (root?.type !== 'page' || !root.alive) return []
  const result: Block[] = []
  for (const id of new Set(root.content || [])) {
    const block = records.get(id)
    if (isChild(block, root) && block.type === 'page' && block.id === id)
      result.push(block)
  }
  return result
}

export function dayInChina(timestamp: number) {
  return new Date(timestamp + 8 * 3600000).toISOString().slice(0, 10)
}

function datedLine(text: string) {
  const m = text.trim().match(dated)
  if (
    !m ||
    !Number.isFinite(Date.parse(m[1])) ||
    new Date(m[1]).toISOString().slice(0, 10) !== m[1]
  )
    return null
  return { date: m[1], label: m[2].trim() }
}

// A pasted URL is often also its own visible label. Filtering the link
// decoration alone would still expose that label in titles and body copy.
function safeLabel(text: string): string {
  return text.replace(/https?:\/\/[^\s<>"'\u3000-\u303f]+/giu, (s) =>
    webUrl(s) ? s : ''
  )
}

export function plain(b?: Block) {
  return safeLabel(getTextContent(b?.properties?.title)).trim()
}

export function metadata(page: Block, blocks: Map<string, Block>) {
  const [first, second] = (page.content || [])
    .slice(0, 2)
    .map((id) => blocks.get(id))
  const line =
    isChild(first, page) && first.type === 'text' && datedLine(plain(first))
  const summary =
    line &&
    isChild(second, page) &&
    second.type === 'quote' &&
    !second.content?.length
  const leadCount = line ? (summary ? 2 : 1) : 0
  const [localTitle, localSummary] = (page.content || [])
    .slice(leadCount, leadCount + 2)
    .map((id) => blocks.get(id))
  const zhTitle =
    (isChild(localTitle, page) &&
      localTitle.type === 'text' &&
      plain(localTitle).match(/^中文\s*·\s*(.+)$/)?.[1]) ||
    ''
  const zhDescription =
    (zhTitle &&
      isChild(localSummary, page) &&
      localSummary.type === 'quote' &&
      !localSummary.content?.length &&
      plain(localSummary)) ||
    ''
  const skip = leadCount + (zhTitle ? (zhDescription ? 2 : 1) : 0)
  return {
    zhTitle,
    zhDescription,
    date: line ? line.date : '',
    label: line ? line.label : '',
    description: summary ? plain(second) : '',
    lead:
      !line && isChild(first, page) && first.type === 'text'
        ? plain(first).slice(0, 220)
        : '',
    skip
  }
}

// For new articles, a stable identifier keeps old links valid after a title edit.
export function postSlug(title: string, id: string) {
  const words = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 65)
    .replace(/^-+|-+$/g, '')
  return (words || 'post') + '-' + id.replaceAll('-', '').slice(-12)
}

export function publishedEntry(
  page: Block,
  blocks: Map<string, Block>,
  original?: Entry,
  now = Date.now()
): Entry | null {
  const title = plain(page)
  if (
    !title ||
    !page.content?.length ||
    /^(?:\[draft\]|【草稿】|untitled$|无标题$)/i.test(title)
  )
    return null
  const meta = metadata(page, blocks)
  if (page.content.length <= meta.skip) return null
  const date =
    meta.date || original?.date || dayInChina(page.created_time || now)
  if (date > dayInChina(now)) return null
  const subject = meta.label
  const tags = Array.from(
    new Set([subject, ...(original?.tags || [])].filter(Boolean))
  )
  return {
    ...original,
    ...(original?.id && original.id !== page.id
      ? { legacyId: original.id }
      : {}),
    id: page.id,
    slug: original?.slug || postSlug(title, page.id),
    title,
    ...(meta.zhTitle
      ? { zhTitle: meta.zhTitle, zhDescription: meta.zhDescription }
      : {}),
    group: 'Blog',
    tags,
    subject,
    description: meta.description || meta.lead || original?.description || '',
    date
  }
}

export function webUrl(raw: string) {
  if (!raw || /[\p{Cc}\\]/u.test(raw)) return ''
  try {
    const url = new URL(raw)
    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.username ||
      url.password
    )
      return ''
    if (
      /^(?:localhost|127\.0\.0\.1|\[::1\])$|(?:^|\.)(?:notion\.(?:com|so|site)|gemini\.google\.com|notebooklm\.google\.com|drive\.google\.com|docs\.google\.com|icloud\.com)$/i.test(
        url.hostname.replace(/\.$/, '')
      )
    )
      return ''
    return url.href
  } catch {
    return ''
  }
}

export function firstLink(parts: Decoration[] = []) {
  for (const [label, styles] of parts) {
    const link = styles?.find((s) => s[0] === 'a')
    const url = webUrl(link?.[1] || label)
    const display = safeLabel(label).trim()
    if (url && display) return { label: display, url }
  }
  return null
}

function sourceKey(href: string) {
  const url = new URL(href)
  const host = url.hostname.toLowerCase().replace(/^www\./, '')
  const paper = /^(?:export\.)?arxiv\.org$/.test(host)
    ? url.pathname.match(
        /^\/(?:abs|pdf|html)\/(\d{4}\.\d{4,5})(?:v\d+)?(?:\.pdf)?\/?$/i
      )
    : host === 'doi.org' &&
      url.pathname.match(/^\/10\.48550\/arxiv\.(\d{4}\.\d{4,5})(?:v\d+)?$/i)
  if (paper) return 'arxiv:' + paper[1]
  url.hash = ''
  for (const key of [...url.searchParams.keys()])
    if (key.startsWith('utm_')) url.searchParams.delete(key)
  return url.href.replace(/\/$/, '')
}

// Each issue starts with a dated heading. A linked title and the following
// paragraph make one item. Never copy Notion account or workspace metadata.
export function parseReading(blocks: Block[]): Issue[] {
  const issues: Issue[] = []
  const seen = new Set<string>()
  let issue: Issue, paper: Paper
  let skipping = false
  for (const b of blocks) {
    if (
      !b ||
      ![
        'header',
        'sub_header',
        'sub_sub_header',
        'text',
        'bulleted_list',
        'numbered_list',
        'quote'
      ].includes(b.type)
    )
      continue
    const raw = getTextContent(b.properties?.title).trim()
    if (!raw) continue
    const text = safeLabel(raw)
    const head = datedLine(text)
    if (head) {
      const [title, zhTitle] = head.label.split(/\s+\|\s+/, 2)
      issue = {
        // A title, date or language change keeps the original Notion heading ID.
        anchor: 'issue-' + b.id.replaceAll('-', '').slice(-12),
        date: head.date,
        title,
        ...(zhTitle ? { zhTitle } : {}),
        intro: '',
        papers: []
      }
      issues.push(issue)
      paper = null
      skipping = false
      continue
    }
    if (!issue) continue
    const link = firstLink(b.properties?.title)
    const linked = b.properties?.title?.[0]?.[1]?.some((s) => s[0] === 'a')
    // Ignore an unsupported source and its description as one unit.
    if (!link && (linked || /^https?:\/\//i.test(raw))) {
      paper = null
      skipping = true
      continue
    }
    if (!text || (skipping && (!link || !text.startsWith(link.label)))) continue
    const zh = text.match(/^中文\s*·\s*(.+)$/s)?.[1]
    if (zh) {
      if (paper) paper.zhText = [paper.zhText, zh].filter(Boolean).join('\n')
      else if (!issue.papers.length) issue.zhIntro = zh
      continue
    }
    if (link && text.startsWith(link.label)) {
      const key = sourceKey(link.url)
      if (seen.has(key)) {
        paper = null
        skipping = true
        continue
      }
      skipping = false
      seen.add(key)
      const by = text.slice(link.label.length).replace(/^\s*[·|–—-]?\s*/, '')
      paper = { ...link, by, text: '' }
      issue.papers.push(paper)
    } else if (paper) paper.text = [paper.text, text].filter(Boolean).join('\n')
    else if (!issue.papers.length)
      issue.intro = [issue.intro, text].filter(Boolean).join('\n')
  }
  return (
    issues
      .map((issue) => ({
        ...issue,
        papers: issue.papers.filter((p) => p.text)
      }))
      .filter((i) => i.papers.length > 0)
      // Editors append collections. Show the later addition first on a tie.
      .reverse()
      .sort((a, b) => b.date.localeCompare(a.date))
  )
}

// The import preserves LaTeX source in inline code spans. Also accept native
// Notion equations on future edits. Leave program code and prices untouched.
function inlineText(parts: Decoration[], math: boolean): Decoration[] {
  return parts.map(([text, styles = []]): Decoration => {
    if (math && styles.some((s) => s[0] === 'c') && /^\$[^$]+\$$/s.test(text)) {
      return ['⁍', [['e', text.slice(1, -1)]]]
    }
    const clean: NonNullable<Decoration[1]> = []
    for (const s of styles) {
      if (s[0] === 'a') {
        const link = webUrl(s[1])
        if (link)
          clean.push([
            'a',
            link.startsWith(siteOrigin + '/')
              ? link.slice(siteOrigin.length)
              : link
          ])
      } else if (s[0] === 'e' && typeof s[1] === 'string')
        clean.push(['e', s[1]])
      else if (['b', 'i', 's', '_', 'c'].includes(s[0]))
        clean.push([s[0]] as typeof s)
      else if (s[0] === 'h' && typeof s[1] === 'string') clean.push(['h', s[1]])
    }
    const label = safeLabel(text)
    return clean.length ? [label, clean] : [label]
  })
}

const layout = new Set([
  'table_block_column_order',
  'table_block_column_format',
  'table_block_column_header',
  'table_block_row_header',
  'block_width',
  'block_alignment',
  'block_aspect_ratio',
  'column_ratio',
  'list_start_index',
  'toggleable',
  'block_height',
  'block_color'
])
const displayTypes = new Set([
  'text',
  'header',
  'sub_header',
  'sub_sub_header',
  'quote',
  'code',
  'equation',
  'bulleted_list',
  'numbered_list',
  'divider',
  'toggle',
  'image',
  'table',
  'table_row',
  'to_do',
  'callout',
  'column',
  'column_list',
  'bookmark'
])
const publicFields = new Set([
  'title',
  'caption',
  'alt_text',
  'language',
  'checked',
  'description'
])
const interactive = new Set([
  'gumbel-softmax',
  'fedavg-client-drift',
  'consensus-admm',
  'efficient-llm-inference-episode-2',
  'mha-mqa-gqa',
  'moe-routing',
  'multi-agent-coordination'
])

function publicImage(source: string) {
  if (/^attachment:[\da-f-]{32,36}:/i.test(source)) return source
  const href = webUrl(source)
  if (href.startsWith(siteOrigin + '/figures/'))
    return href.slice(siteOrigin.length)
  return href
}

// Keep only display data. In particular, a page reference, a private subpage,
// its nested blocks, database fields and Notion users must never be serialized.
export function publicBlocks(
  root: Block,
  tree: Map<string, Block>,
  slug: string,
  zh = false
): Block[] {
  const { skip, zhTitle } = metadata(root, tree)
  const ids = (root.content || []).slice(skip)
  const split = ids.findIndex((id) => {
    const h = tree.get(id)
    return (
      isChild(h, root) &&
      ['header', 'sub_header', 'sub_sub_header'].includes(h.type) &&
      plain(h) === '中文'
    )
  })
  // A single language is serialized. A bilingual page with a broken divider
  // should be fixed in Notion rather than concatenating the two editions.
  if (zhTitle && split < 0)
    throw new Error('Missing Chinese section heading on ' + slug)
  const selected =
    split < 0 ? ids : zh ? ids.slice(split + 1) : ids.slice(0, split)
  const result: Block[] = []
  const seen = new Set<string>()
  let added = false
  function visit(b: Block, parent?: Block) {
    if (!b || seen.has(b.id)) return false
    const top = b === root
    if (!top && (!isChild(b, parent) || !displayTypes.has(b.type))) return false
    seen.add(b.id)
    const out = { id: b.id, type: b.type } as Block
    const display = b.type === 'text' && plain(b).match(/^\$\$([\s\S]+)\$\$$/)
    const marker =
      interactive.has(slug) &&
      b.type === 'text' &&
      parent === root &&
      firstLink(b.properties?.title)?.url ===
        siteOrigin + '/' + slug + '#example'
    if (marker) {
      if (added) return false
      added = true
      out.type = 'button'
      out.properties = { title: [[slug]] }
    } else if (display) {
      out.type = 'equation'
      out.properties = { title: [[display[1].trim()]] }
    } else if (top) {
      out.properties = { title: [[zh && zhTitle ? zhTitle : plain(b)]] }
    } else {
      const props: Record<string, Decoration[]> = {}
      for (const [field, parts] of Object.entries(b.properties || {})) {
        if (!Array.isArray(parts)) continue
        if (b.type === 'table_row' || publicFields.has(field))
          props[field] = inlineText(
            parts,
            b.type !== 'code' && b.type !== 'equation'
          )
      }
      if (b.type === 'image') {
        const src = publicImage(b.properties?.source?.[0]?.[0] || '')
        if (!src) return false
        props.source = [[src]]
      }
      if (b.type === 'bookmark') {
        const link = webUrl(getTextContent(b.properties.link))
        if (!link) return false
        props.link = [[link]]
      }
      if (Object.keys(props).length) out.properties = props
      if (b.format) {
        const format = Object.fromEntries(
          Object.entries(b.format).filter(([key]) => layout.has(key))
        )
        if (Object.keys(format).length) out.format = format
      }
    }
    result.push(out)
    if (b.content?.length)
      out.content = (top ? selected : b.content).filter((id) =>
        visit(tree.get(id), b)
      )
    return true
  }
  visit(root)
  return result
}
