import type { Block, ExtendedRecordMap } from 'notion-types'
import {
  getBlockValue,
  getPageContentBlockIds,
  getPageProperty,
  getPageTableOfContents,
  uuidToId
} from 'notion-utils'

import { pageAcl } from './acl'
import { site } from './config'
import { archive, blogCollectionId } from './get-site-map'
import { getPage } from './notion'
import { recordMapFor } from './notion-blocks'
import { type Entry, type Section } from './writing'

export type NotionContent = {
  blocks: Block[]
  sections: Section[]
}

// Only the information used by the reader may be sent to a visitor. In
// particular, leave page database fields, permissions and account records out.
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

function pageBlocks(entry: Entry, map: ExtendedRecordMap) {
  const snapshot = new Map(archive[entry.slug]?.blocks.map((b) => [b.id, b]))
  return getPageContentBlockIds(map, entry.id).flatMap((id) => {
    const block = getBlockValue(map.block[id])
    if (!block || block.alive === false) return []
    // Existing illustrations and typeset formulas do not depend on temporary
    // Notion file URLs. Replacing an image block in Notion assigns a new ID.
    if (block.type === 'image' && snapshot.has(id)) return [snapshot.get(id)]
    const out = { id, type: block.type } as Block
    if (block.content && (id === entry.id || block.type !== 'page'))
      out.content = block.content
    if (block.type === 'page') {
      if (block.properties?.title)
        out.properties = { title: block.properties.title }
    } else if (block.properties) out.properties = block.properties
    if (block.format) {
      const format = Object.fromEntries(
        Object.entries(block.format).filter(([key]) => layout.has(key))
      )
      if (Object.keys(format).length) out.format = format
    }
    return [out]
  })
}

// Resolve only entries in the public directory, never arbitrary Notion UUIDs.
export async function resolveNotionPage(
  entry: Entry,
  connected: boolean
): Promise<NotionContent | null> {
  let items = archive[entry.slug]?.blocks
  if (connected && entry.id) {
    try {
      const recordMap = await getPage(entry.id)
      const root = getBlockValue(recordMap.block[entry.id])
      const access = await pageAcl({ site, recordMap, pageId: entry.id })
      if (!root || root.alive === false || access?.error) return null
      if (
        entry.group === 'Blog' &&
        (root.parent_id !== blogCollectionId ||
          getPageProperty('Public', root, recordMap) === false)
      )
        return null
      items = pageBlocks(entry, recordMap)
    } catch (error) {
      if (!items) throw error
    }
  }
  if (!items?.length) return null
  const promote = !items.some((block) => block.type === 'header')
  const hasSubheadings = items.some((block) => block.type === 'sub_header')
  const blocks = items.map((item): Block => {
    const block = { ...item }
    delete block.parent_id
    // Some old notes start at the second heading level. Keep both levels
    // aligned with the article title while preserving the original anchors.
    if (promote && block.type === 'sub_header')
      return { ...block, type: 'header' }
    if (promote && block.type === 'sub_sub_header')
      return { ...block, type: hasSubheadings ? 'sub_header' : 'header' }
    return block
  })
  const page = blocks[0]
  const headings =
    page.type === 'page'
      ? getPageTableOfContents(page, recordMapFor(blocks))
      : []
  const sections = headings
    .filter((h) => h.indentLevel === 0 && h.text)
    .map(({ id, text }) => ({ id: uuidToId(id), text }))
  return { blocks, sections }
}
