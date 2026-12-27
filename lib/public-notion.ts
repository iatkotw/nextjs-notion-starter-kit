import type { Block, PageChunk } from 'notion-types'
import { getBlockValue, parsePageId } from 'notion-utils'

import library from '../content/library.json'
import website from '../content/website.json'
import { rootNotionPageId } from './config'
import { notion } from './notion-api'
import { directPages, isChild } from './publication'
import { publicRead } from './read-timeout'

export const publishingId = parsePageId(rootNotionPageId)
export const building = process.env.NEXT_PHASE === 'phase-production-build'
let buildRecords: Map<string, Block> | undefined

function unpack(chunk: PageChunk) {
  const blocks = new Map<string, Block>()
  for (const [id, record] of Object.entries(chunk.recordMap?.block || {})) {
    const value = getBlockValue<Block>(record)
    if (value?.id === id) blocks.set(id, value)
  }
  return blocks
}

// Notion limits the initial page chunk even for long articles. Fetch only
// missing IDs in the current tree, never follow aliases, embeds or databases.
async function complete(blocks: Map<string, Block>, ids: string[]) {
  const missing = [...new Set(ids)].filter((id) => !blocks.has(id))
  for (let offset = 0; offset < missing.length; offset += 200) {
    const batch = missing.slice(offset, offset + 200)
    const next = unpack(await publicRead(() => notion.getBlocks(batch)))
    for (const id of batch) if (next.has(id)) blocks.set(id, next.get(id))
  }
}

// Website lives under Knowledge. Only the two approved note folders and
// four content pages per language are eligible. Never follow a link, look up
// an ID supplied by the browser or read across workspace boundaries.
async function websitePages(
  root: Block,
  records: Map<string, Block>,
  result: Map<string, Block>
) {
  const top = directPages(root, records)
  const editions = [website.en, website.zh]
  const pageIds = new Set(
    editions.flatMap((p) => [p.home, p.about, p.contact, p.sections])
  )
  const pages = top.filter((b) => pageIds.has(b.id))
  const notes = top.filter((b) => editions.some((e) => e.notes === b.id))
  for (const b of [...pages, ...notes]) result.set(b.id, b)
  await complete(
    records,
    [...pages, ...notes].flatMap((p) => p.content || [])
  )
  for (const folder of notes) {
    const ids = new Set(
      Object.values(editions.find((e) => e.notes === folder.id).items)
    )
    for (const child of directPages(folder, records))
      if (ids.has(child.id)) result.set(child.id, child)
  }
  // Native Notion columns may be rearranged without changing a field ID.
  const seen = new Set<string>()
  let parents = pages
  while (parents.length) {
    const next: Block[] = []
    for (const p of parents)
      for (const key of p.content || []) {
        const col = records.get(key)
        if (
          isChild(col, p) &&
          !seen.has(key) &&
          ['column', 'column_list'].includes(col.type)
        ) {
          seen.add(key)
          next.push(col)
        }
      }
    if (next.length)
      await complete(
        records,
        next.flatMap((c) => c.content || [])
      )
    parents = next
  }
}

export async function publicIndex(readingId: string) {
  const visualPages = new Map<string, Block>()
  const records = unpack(
    await publicRead(() => notion.getPageRaw(publishingId))
  )
  const root = records.get(publishingId)
  // An explicit access loss must never trigger a fallback to old public pages.
  if (root?.type !== 'page' || !root.alive)
    return {
      pages: [],
      libraryPages: [],
      visualPages,
      records,
      accessible: false
    }
  await complete(records, root.content || [])
  const children = directPages(root, records)
  const directory = children.find((p) => p.id === library.id)
  const pages = children.filter(
    (p) => p.id !== library.id && p.id !== website.id
  )
  const folders = new Set<string>(Object.values(library.folders))
  const accepted = new Set<string>(Object.values(library.articles))
  const libraryPages: Block[] = []
  if (directory) {
    // Resolve only the configured, public children along each complete path.
    // Unrelated pages, shortcuts and imported ZIP reports are never indexed.
    await complete(records, directory.content || [])
    const sections = directPages(directory, records)
    const watch = sections.find(
      (p) => p.id === library.articles['industry-watch']
    )
    if (watch) libraryPages.push(watch)
    const visual = sections.find((p) => p.id === website.id)
    const active = sections.filter((p) => folders.has(p.id))
    await complete(
      records,
      [...active, ...(visual ? [visual] : [])].flatMap((p) => p.content || [])
    )
    if (visual) await websitePages(visual, records, visualPages)
    for (const folder of active)
      for (const page of directPages(folder, records))
        if (accepted.has(page.id)) libraryPages.push(page)
  }
  await complete(
    records,
    [...pages, ...libraryPages].flatMap((p) =>
      p.id === readingId || p.id === library.articles['industry-watch']
        ? p.content || []
        : (p.content || []).slice(0, 4)
    )
  )
  return { pages, libraryPages, visualPages, records, accessible: true }
}

const containers = new Set([
  'text',
  'numbered_list',
  'bulleted_list',
  'toggle',
  'quote',
  'to_do',
  'callout',
  'column_list',
  'column',
  'table',
  'header',
  'sub_header',
  'sub_sub_header'
])

// Bulk-read visible articles in batches during a static build. A shared guide
// is read once for both languages. Normal ISR only fetches the requested page.
export async function prepareBuild(records: Map<string, Block>, ids: string[]) {
  if (!building) return
  const seen = new Set(ids)
  let parents = ids
    .map((id) => records.get(id))
    .filter((b) => b?.type === 'page' && b.alive)
  while (parents.length) {
    await complete(
      records,
      parents.flatMap((b) => b.content || [])
    )
    const next: Block[] = []
    for (const parent of parents) {
      for (const key of parent.content || []) {
        const b = records.get(key)
        if (
          !isChild(b, parent) ||
          seen.has(key) ||
          !containers.has(b.type) ||
          !b.content?.length
        )
          continue
        seen.add(key)
        next.push(b)
      }
    }
    parents = next
  }
  buildRecords = records
}

export async function publicArticle(id: string, parentId = publishingId) {
  const records =
    buildRecords || unpack(await publicRead(() => notion.getPageRaw(id)))
  const root = records.get(id)
  if (
    root?.type !== 'page' ||
    !root.alive ||
    root.parent_table !== 'block' ||
    root.parent_id !== parentId
  )
    return null
  const tree = new Map<string, Block>([[root.id, root]])
  let parents: Block[] = [root]
  while (parents.length) {
    await complete(
      records,
      parents.flatMap((b) => b.content || [])
    )
    const next: Block[] = []
    for (const parent of parents)
      for (const key of parent.content || []) {
        const b = records.get(key)
        if (tree.has(key) || !isChild(b, parent) || b.type === 'page') continue
        tree.set(key, b)
        if (b.content?.length && containers.has(b.type)) next.push(b)
      }
    parents = next
  }
  return { root, tree }
}
