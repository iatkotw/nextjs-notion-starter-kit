import dynamic from 'next/dynamic'
import { useMemo } from 'react'

import katex from 'katex'
import type { Block, EquationBlock } from 'notion-types'
import { getTextContent, parsePageId } from 'notion-utils'
import { NotionRenderer } from 'react-notion-x'

import { rootNotionPageId, site } from '@/lib/config'
import { mapPageUrl } from '@/lib/map-page-url'
import { recordMapFor } from '@/lib/notion-blocks'
import { useDarkMode } from '@/lib/use-dark-mode'
import { type Entry, findEntry } from '@/lib/writing'

import { Code } from './Code'
import { Exercise } from './Exercise'

// Only the four reviewed local widgets can be inserted by publication.ts.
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
  const recordMap = useMemo(() => recordMapFor(blocks), [blocks])
  const { isDarkMode } = useDarkMode()
  const fallback = mapPageUrl(site, recordMap, new URLSearchParams())
  function link(id: string) {
    if (parsePageId(id, { uuid: false }) === rootNotionPageId) return '/'
    const item = findEntry(entries, id)
    return item ? '/' + item.slug : fallback(id)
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
