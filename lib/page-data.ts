import { getTextContent } from 'notion-utils'

import type { Reading } from '@/components/Reader'
import { type ReadMode, getSiteMap, supplements } from '@/lib/get-site-map'
import { readPost } from '@/lib/markdown'
import { resolveNotionPage } from '@/lib/resolve-notion-page'
import { findEntry, newArticles } from '@/lib/writing'

export async function pageData(
  slug: string,
  locale?: string,
  mode: ReadMode = 'site'
) {
  const zh = locale === 'zh'
  const { entries, connected, reading, industry, copy } = await getSiteMap(
    locale,
    mode
  )
  if (slug === '') return { entries, copy, latest: reading[0] || null }
  if (slug === 'blog') return { entries, copy }
  const item = findEntry(entries, slug)
  if (!item) return null
  if (item.slug !== slug) return { redirect: item.slug }
  let body: Reading = null
  if (item.group !== 'Pages') {
    if (
      !connected &&
      (item.group === 'Guide' ||
        newArticles.some((article) => article.slug === slug))
    )
      body = readPost(slug, zh, item.group === 'Guide')
    else {
      const original = await resolveNotionPage(item, connected, zh)
      if (!original) return null
      const placeholder = original.blocks
        .slice(1)
        .every(
          (block) =>
            block.type === 'text' &&
            /^(todo)?$/i.test(getTextContent(block.properties?.title).trim())
        )
      body =
        supplements.has(slug) && placeholder && !connected
          ? readPost(slug, zh)
          : original
    }
  }

  return {
    entries,
    copy,
    item,
    body,
    reading:
      slug === 'reading' ? reading : slug === 'industry-watch' ? industry : []
  }
}
