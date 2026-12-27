import dynamic from 'next/dynamic'
import { useMemo } from 'react'

import katex from 'katex'
import type { Block, EquationBlock } from 'notion-types'
import { getTextContent, parsePageId } from 'notion-utils'
import { NotionRenderer } from 'react-notion-x'

import { rootNotionPageId, site } from '@/lib/config'
import { localPath, useChinese } from '@/lib/locale'
import { mapPageUrl } from '@/lib/map-page-url'
import { recordMapFor } from '@/lib/notion-blocks'
import { useDarkMode } from '@/lib/use-dark-mode'
import { type Entry, findEntry } from '@/lib/writing'

import { Code } from './Code'
import { Exercise } from './Exercise'

// Only reviewed local widgets can be inserted by publication.ts.
function Example({ block }: { block: Block }) {
  return <Exercise slug={getTextContent(block.properties?.title)} />
}

// Render expressions into the static HTML as well as on client transitions.
function Equation({
  math,
  block,
  inline = false,
  className = ''
}: {
  math?: string
  block?: EquationBlock
  inline?: boolean
  className?: string
}) {
  const source = math || getTextContent(block?.properties?.title)
  if (!source) return null
  const html = katex.renderToString(source, {
    displayMode: !inline,
    trust: false,
    throwOnError: false,
    strict: 'ignore'
  })
  return (
    <span
      className={
        'notion-equation notion-equation-' +
        (inline ? 'inline ' : 'block ') +
        className
      }
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

const Collection = dynamic(() =>
  import('react-notion-x/third-party/collection').then((m) => m.Collection)
)

export function NotionPage({
  blocks,
  entries
}: {
  blocks: Block[]
  entries: Entry[]
}) {
  const zh = useChinese()
  const { recordMap, paths } = useMemo(() => {
    const paths = new Map<string, string>()
    const raw = recordMapFor(blocks)
    const fallback = mapPageUrl(site, raw, new URLSearchParams())
    const pages = blocks.map((b) => {
      if (b.type !== 'page' || b === blocks[0]) return b
      const item =
        findEntry(entries, b.id) || findEntry(entries, fallback(b.id).slice(1))
      if (!item) return b
      paths.set(parsePageId(b.id), item.slug)
      return {
        ...b,
        properties: { ...b.properties, title: [[item.title]] }
      } as Block
    })
    return { recordMap: recordMapFor(pages), paths }
  }, [blocks, entries])
  const { isDarkMode } = useDarkMode()
  const fallback = mapPageUrl(site, recordMap, new URLSearchParams())
  function link(id: string) {
    if (parsePageId(id, { uuid: false }) === rootNotionPageId)
      return localPath('/', zh)
    const slug = paths.get(parsePageId(id)) || findEntry(entries, id)?.slug
    return localPath(slug ? '/' + slug : fallback(id), zh)
  }
  return (
    <NotionRenderer
      recordMap={recordMap}
      components={{ Code, Collection, Equation, Button: Example }}
      rootPageId={rootNotionPageId}
      rootDomain={site.domain}
      fullPage={false}
      mapPageUrl={link}
      mapImageUrl={(resolved, block) => {
        // react-notion-x resolves image URLs before invoking a custom mapper.
        // Local assets must use the source from the original block instead.
        const source =
          block.type === 'image' && block.properties?.source?.[0]?.[0]
        return source && source.startsWith('/figures/') ? source : resolved
      }}
      darkMode={isDarkMode}
      showCollectionViewDropdown={false}
    />
  )
}
