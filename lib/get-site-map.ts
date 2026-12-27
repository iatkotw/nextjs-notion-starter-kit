import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Block } from 'notion-types'

import published from '../content/published.json'
import offlineReading from '../content/reading.json'
import { publicIndex } from './public-notion'
import {
  type Issue,
  isChild,
  parseReading,
  plain,
  publishedEntry
} from './publication'
import { type Entry, newArticles } from './writing'

type Archive = Record<string, Entry & { blocks: Block[] }>
export const archive: Archive = JSON.parse(
  readFileSync(join(process.cwd(), 'content/archive.json'), 'utf8')
)
export type Directory = {
  entries: Entry[]
  connected: boolean
  reading: Issue[]
}

export const supplements = new Map([
  [
    'gumbel-softmax',
    'Sampling, temperature and gradients for a categorical choice.'
  ],
  [
    'personalized-federated-learning',
    'How a global model anchors personal predictors in Ditto.'
  ],
  [
    'statistical-learning',
    'Pooled accuracy, client averages and evaluation on unseen clients.'
  ],
  [
    'game-theory',
    'A routing game with two inference servers, Nash equilibria and a shared coin.'
  ]
])

const previous: Entry[] = Object.values(archive).map(
  ({ slug, id, title, description, date, group, tags }) => ({
    slug,
    id,
    title,
    description: description || supplements.get(slug) || '',
    date,
    group,
    tags,
    ...(slug === 'gumbel-softmax' ? { updated: '2026-12-27' } : {})
  })
)
const kept = previous.filter((e) => e.group !== 'Blog')
const originals = [
  ...newArticles,
  ...previous.filter((e) => e.group === 'Blog')
]
const originalById = new Map(originals.map((p) => [published[p.slug], p]))
const order = new Map(originals.map((item, i) => [item.slug, i]))

function readingEntry(issues: Issue[], title: string): Entry {
  return {
    slug: 'reading',
    id: published.reading,
    group: 'Pages',
    date: null,
    title: title || 'Reading',
    description:
      issues[0]?.title ||
      'Papers and research notes on machine learning systems.',
    tags: ['Reading', ...issues.flatMap((i) => i.papers.map((p) => p.label))]
  }
}

async function loadDirectory(): Promise<Directory> {
  const connected = process.env.NOTION_OFFLINE !== '1'
  const entries = [...kept]
  let reading: Issue[] = []
  if (!connected) {
    entries.push(
      ...originals.map((p) => ({
        ...p,
        id: published[p.slug],
        ...(p.id ? { legacyId: p.id } : {})
      }))
    )
    reading = offlineReading
    entries.push(readingEntry(reading, 'Reading'))
  } else {
    const { pages, records, accessible } = await publicIndex(published.reading)
    if (!accessible)
      console.warn('The Notion publishing directory is no longer public.')
    const slugs = new Set(entries.map((e) => e.slug))
    for (const page of pages) {
      if (page.id === published.reading) {
        reading = parseReading(
          (page.content || [])
            .map((id) => records.get(id))
            .filter((b) => isChild(b, page))
        )
        entries.push(readingEntry(reading, plain(page)))
        continue
      }
      const post = publishedEntry(page, records, originalById.get(page.id))
      if (!post || slugs.has(post.slug)) continue
      slugs.add(post.slug)
      entries.push(post)
    }
  }
  entries.sort(
    (a, b) =>
      (b.date || '').localeCompare(a.date || '') ||
      (order.get(a.slug) ?? -1) - (order.get(b.slug) ?? -1)
  )
  return { entries, connected, reading }
}

// Coalesce concurrent pre-renders without extending the page's ISR window.
// Reject transient errors so Next keeps the last successful revalidation.
let cache: { expires: number; promise: Promise<Directory> }
export function getSiteMap() {
  if (!cache || cache.expires < Date.now()) {
    const promise = loadDirectory()
    cache = { expires: Date.now() + 10000, promise }
    promise.catch(() => {
      if (cache?.promise === promise) cache = undefined
    })
  }
  return cache.promise
}
