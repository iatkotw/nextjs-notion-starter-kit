import type { Block, PageChunk } from 'notion-types'
import { getBlockValue, parsePageId } from 'notion-utils'

import { rootNotionPageId } from './config'
import { notion } from './notion-api'
import { directPages, isChild } from './publication'

export const publishingId = parsePageId(rootNotionPageId)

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
    const next = unpack(await notion.getBlocks(batch))
    for (const id of batch) if (next.has(id)) blocks.set(id, next.get(id))
  }
}

export async function publicIndex(readingId: string) {
  const records = unpack(await notion.getPageRaw(publishingId))
  const root = records.get(publishingId)
  // An explicit access loss must never trigger a fallback to old public pages.
  if (root?.type !== 'page' || !root.alive)
    return { pages: [], records, accessible: false }
  await complete(records, root.content || [])
  const pages = directPages(root, records)
  await complete(
    records,
    pages.flatMap((p) =>
      p.id === readingId ? p.content || [] : (p.content || []).slice(0, 2)
    )
  )
  return { pages, records, accessible: true }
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

export async function publicArticle(id: string) {
  const records = unpack(await notion.getPageRaw(id))
  const root = records.get(id)
  if (
    root?.type !== 'page' ||
    !root.alive ||
    root.parent_table !== 'block' ||
    root.parent_id !== publishingId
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
