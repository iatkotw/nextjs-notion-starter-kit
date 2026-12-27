import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Block, ExtendedRecordMap } from 'notion-types'
import {
  getBlockTitle,
  getBlockValue,
  getPageProperty,
  parsePageId
} from 'notion-utils'

import { rootNotionPageId, rootNotionSpaceId } from './config'
import { getCanonicalPageId } from './get-canonical-page-id'
import { notion } from './notion-api'
import { type Entry, newArticles } from './writing'

// Pages linked from the public deployment, without Notion users, permissions
// or temporary file URLs. Keep the snapshot on the server.
type Archive = Record<string, Entry & { blocks: Block[] }>
export const archive: Archive = JSON.parse(
  readFileSync(join(process.cwd(), 'content/archive.json'), 'utf8')
)
export type Directory = { entries: Entry[]; connected: boolean }

const previous: Entry[] = Object.values(archive).map(
  ({ slug, id, title, description, date, group, tags }) => ({
    slug,
    id,
    title,
    description,
    date,
    group,
    tags
  })
)

// Only the Blog Posts data source on the configured homepage is publishable.
export const blogCollectionId = 'e15bb6c7-ccc8-44f3-b055-726f9ee2f224'
function collectPosts(root: ExtendedRecordMap) {
  const posts: Entry[] = []
  const ids = new Set<string>()
  const views = root.collection_query[blogCollectionId]
  if (!views || !Object.keys(views).length)
    throw new Error('Missing blog collection')
  for (const view of Object.values(views)) {
    const listed = view?.collection_group_results?.blockIds || view?.blockIds
    if (!Array.isArray(listed)) continue
    for (const id of listed) ids.add(id)
  }
  for (const id of ids) {
    const block = getBlockValue(root.block[id])
    if (
      block?.type !== 'page' ||
      block.alive === false ||
      block.parent_table !== 'collection' ||
      block.parent_id !== blogCollectionId ||
      getPageProperty('Public', block, root) !== true
    )
      continue
    const title = getBlockTitle(block, root)
    const date = getPageProperty<number>('Published', block, root)
    const slug =
      previous.find((page) => page.id === id)?.slug ||
      getCanonicalPageId(id, root, { uuid: false })
    if (
      !title ||
      !slug ||
      !/^[\p{L}\p{N}_-]+$/u.test(slug) ||
      [
        'blog',
        'feed',
        'notes',
        'contact',
        'about',
        'api',
        'yonghai-gong',
        '404',
        '500'
      ].includes(slug) ||
      Object.hasOwn(Object.prototype, slug) ||
      !Number.isFinite(date) ||
      date > Date.now()
    )
      continue
    posts.push({
      id,
      slug,
      title,
      date: new Date(date).toISOString().slice(0, 10),
      group: 'Blog',
      tags: getPageProperty<string[]>('Tags', block, root) || [],
      description: getPageProperty<string>('Description', block, root) || ''
    })
  }
  return posts
}

// Use these pieces only while the corresponding public pages are empty.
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

async function loadDirectory(): Promise<Directory> {
  let entries = previous
  let connected = false
  if (process.env.NOTION_OFFLINE !== '1') {
    try {
      const root = await notion.getPage(rootNotionPageId, {
        signFileUrls: false,
        throwOnCollectionErrors: true
      })
      const parent = getBlockValue(root.block[parsePageId(rootNotionPageId)])
      if (
        !parent ||
        parent.alive === false ||
        (rootNotionSpaceId && parent.space_id !== rootNotionSpaceId) ||
        !Object.keys(root.collection_query).length
      )
        throw new Error('Missing public collection')
      const posts = collectPosts(root)
      entries = [...previous.filter((page) => page.group !== 'Blog'), ...posts]
      connected = true
    } catch {
      console.warn('Notion unavailable. Using the published site archive.')
    }
  }
  const bySlug = new Map<string, Entry>()
  for (const item of [...newArticles, ...entries]) {
    if (bySlug.has(item.slug)) continue
    const fillEmpty = supplements.has(item.slug) && !item.description
    bySlug.set(
      item.slug,
      fillEmpty
        ? {
            ...item,
            description: supplements.get(item.slug),
            ...(item.group === 'Blog' ? { updated: '2026-12-27' } : {})
          }
        : item
    )
  }
  return {
    connected,
    entries: [...bySlug.values()].sort((a, b) =>
      (b.date || '').localeCompare(a.date || '')
    )
  }
}

// Cache in-flight requests as well, but allow new public Notion posts to appear.
let cache: { expires: number; promise: Promise<Directory> }
export function getSiteMap() {
  if (!cache || cache.expires < Date.now()) {
    cache = { expires: Date.now() + 300000, promise: loadDirectory() }
  }
  return cache.promise
}
