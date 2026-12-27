import type { Block } from 'notion-types'
import { getPageTableOfContents, uuidToId } from 'notion-utils'

import library from '../content/library.json'
import website from '../content/website.json'
import { archive } from './get-site-map'
import { recordMapFor } from './notion-blocks'
import { publicArticle } from './public-notion'
import { publicBlocks } from './publication'
import { translatedArchive } from './translated-archive'
import { type Entry, type Section } from './writing'

export type NotionContent = { blocks: Block[]; sections: Section[] }

// Resolve articles only along their approved path. A missing source is a
// withdrawal. Local article fixtures are limited to explicit offline builds.
export async function resolveNotionPage(
  entry: Entry,
  connected: boolean,
  zh = false
): Promise<NotionContent | null> {
  let items = archive[entry.slug]?.blocks
  if (connected && entry.group !== 'Pages') {
    const translation = zh && entry.translationId
    const parent = Object.hasOwn(website.en.items, entry.slug)
      ? translation
        ? website.zh.notes
        : website.en.notes
      : translation
      ? library.folders.translations
      : entry.track
      ? library.folders[entry.track]
      : undefined
    const source = await publicArticle(translation || entry.id, parent)
    if (!source) return null
    items = publicBlocks(source.root, source.tree, entry.slug, zh)
  } else if (zh && items) items = translatedArchive(items)
  if (!items?.length) return null
  const promote = !items.some((b) => b.type === 'header')
  const hasSubheadings = items.some((b) => b.type === 'sub_header')
  const blocks = items.map((item): Block => {
    const block = { ...item }
    delete block.parent_id
    if (zh && item.properties) {
      const p = { ...item.properties }
      for (const field of Object.keys(p)) {
        if (!Array.isArray(p[field])) continue
        p[field] = p[field].map(([s, styles]) =>
          styles
            ? [
                s,
                styles.map((t) =>
                  t[0] === 'a' && /^\/(?!\/|zh(?:\/|$))/.test(t[1])
                    ? ['a', '/zh' + t[1]]
                    : t
                )
              ]
            : [s]
        )
      }
      block.properties = p
    }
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
