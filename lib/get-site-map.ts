import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Block } from 'notion-types'

import sample from '../content/appearance.json'
import offlineWatch from '../content/industry.json'
import library from '../content/library.json'
import published from '../content/published.json'
import offlineReading from '../content/reading.json'
import series from '../content/series.json'
import website from '../content/website.json'
import zhEntries from '../content/zh/entries.json'
import { type Appearance, appearance } from './appearance'
import { building, prepareBuild, publicIndex } from './public-notion'
import {
  type Issue,
  isChild,
  parseReading,
  plain,
  publicBlocks,
  publishedEntry
} from './publication'
import { topics, topicsEntry, trackTitle } from './topics'
import { type Entry, newArticles } from './writing'

type Archive = Record<string, Entry & { blocks: Block[] }>
export const archive: Archive = JSON.parse(
  readFileSync(join(process.cwd(), 'content/archive.json'), 'utf8')
)
export type Directory = {
  copy: Appearance
  entries: Entry[]
  connected: boolean
  reading: Issue[]
  industry: Issue[]
}

type Snapshot = Omit<Directory, 'copy'> & {
  copy: { en: Appearance; zh: Appearance }
  available: Set<string>
}

function siteContent(
  lang: 'en' | 'zh',
  pages: Map<string, Block>,
  records: Map<string, Block>
) {
  const edition = website[lang]
  function content(key: 'home' | 'contact' | 'about' | 'sections') {
    const root = pages.get(edition[key])
    return root ? publicBlocks(root, records, key, lang === 'zh') : []
  }
  return appearance(
    edition.fields,
    {
      home: content('home'),
      about: content('about'),
      contact: content('contact'),
      sections: content('sections')
    },
    topics.map((t) => t.slug)
  )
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
    zhTitle: '论文导读',
    zhDescription: '从一个研究问题出发，串起论文、系统设计与评测方法。',
    description:
      issues[0]?.title ||
      'Papers and research notes on machine learning systems.',
    tags: ['Reading', ...issues.flatMap((i) => i.papers.map((p) => p.label))]
  }
}

function issuesOn(page: Block, records: Map<string, Block>) {
  return parseReading(
    (page.content || [])
      .map((id) => records.get(id))
      .filter((b) => isChild(b, page))
  )
}

function guideEntry(
  source: typeof series[number],
  page?: Block,
  records?: Map<string, Block>
): Entry | null {
  const base: Entry = {
    ...source,
    group: 'Guide',
    id: library.articles[source.slug],
    date: '2026-12-27',
    subject: trackTitle(source.track)
  }
  if (!page) return base
  if (page.parent_id !== library.folders[source.track]) return null
  const entry = publishedEntry(page, records)
  if (!entry) return null
  return {
    ...base,
    date: entry.date,
    title: entry.title.replace(/^\d+\s*·\s*/, ''),
    description: entry.description,
    zhTitle: entry.zhTitle || '',
    zhDescription: entry.zhDescription || ''
  }
}

async function loadDirectory(): Promise<Snapshot> {
  let copy: Snapshot['copy'] = sample
  let available = new Set<string>()
  const connected = process.env.NOTION_OFFLINE !== '1'
  const entries = connected
    ? kept.filter((e) => e.group === 'Pages')
    : [...kept]
  let reading: Issue[] = []
  let industry: Issue[] = []
  let showWatch = false
  if (!connected) {
    entries.push(
      ...originals.map((p) => ({
        ...p,
        id: published[p.slug],
        ...(p.id ? { legacyId: p.id } : {})
      }))
    )
    entries.push(...series.map((item) => guideEntry(item)))
    industry = offlineWatch
    showWatch = true
    reading = offlineReading
    entries.push(readingEntry(reading, 'Reading'))
  } else {
    const { pages, libraryPages, visualPages, records, accessible } =
      await publicIndex(published.reading)
    if (!accessible)
      console.warn('The Notion publishing directory is no longer public.')
    copy = {
      en: siteContent('en', visualPages, records),
      zh: siteContent('zh', visualPages, records)
    }
    available = new Set(visualPages.keys())
    for (const note of kept) {
      if (note.group === 'Pages') continue
      const page = visualPages.get(website.en.items[note.slug])
      if (!page?.content?.length || !plain(page)) continue
      const translation = visualPages.get(website.zh.items[note.slug])
      entries.push({
        ...note,
        id: page.id,
        legacyId: note.id,
        title: plain(page),
        ...(translation?.content?.length && plain(translation)
          ? { translationId: translation.id, zhTitle: plain(translation) }
          : {})
      })
    }
    const reviewed = new Map<string, Block>(
      libraryPages.map((p) => [p.id, p] as const)
    )
    const watch = reviewed.get(library.articles['industry-watch'])
    if (watch) {
      showWatch = true
      industry = issuesOn(watch, records)
    }
    for (const source of series) {
      const page = reviewed.get(library.articles[source.slug])
      if (!page) continue
      const guide = guideEntry(source, page, records)
      if (guide) entries.push(guide)
    }
    const slugs = new Set(entries.map((e) => e.slug))
    for (const page of pages) {
      if (page.id === published.reading) {
        reading = issuesOn(page, records)
        entries.push(readingEntry(reading, plain(page)))
        continue
      }
      const post = publishedEntry(page, records, originalById.get(page.id))
      if (!post || slugs.has(post.slug)) continue
      const translation = reviewed.get(library.articles['zh/' + post.slug])
      if (
        translation?.parent_id === library.folders.translations &&
        !post.zhTitle
      ) {
        const record = publishedEntry(translation, records)
        if (record) {
          post.zhTitle = record.title
          post.zhDescription = record.description
          post.translationId = translation.id
        }
      }
      slugs.add(post.slug)
      entries.push(post)
    }
    await prepareBuild(
      records,
      entries
        .filter((e) => e.group !== 'Pages')
        .flatMap((e) => [e.id, e.translationId].filter(Boolean))
    )
  }
  const activeTopics = topics.filter((t) =>
    t.slug === 'industry-watch'
      ? showWatch
      : entries.some((e) => e.track === t.slug)
  )
  if (activeTopics.length) {
    entries.push(
      topicsEntry,
      ...activeTopics.map((t) =>
        t.slug === 'industry-watch'
          ? {
              ...t,
              tags: [
                ...t.tags,
                ...industry.flatMap((i) => [
                  i.title,
                  i.zhTitle || '',
                  ...i.papers.flatMap((p) => [p.label, p.by])
                ])
              ]
            }
          : t
      )
    )
  }
  entries.sort(
    (a, b) =>
      (b.date || '').localeCompare(a.date || '') ||
      (order.get(a.slug) ?? -1) - (order.get(b.slug) ?? -1)
  )
  return { entries, connected, reading, industry, copy, available }
}

// Coalesce concurrent pre-renders without extending the page's ISR window.
// Reject transient errors so Next keeps the last successful revalidation.
export type ReadMode = 'site' | 'browse' | 'refresh'
let cache: { loaded: number; promise: Promise<Snapshot> }
function directory(mode: ReadMode) {
  // Ordinary preview navigation reuses a recent public index. Refresh and
  // returning from the editor request a fresh one, coalescing double clicks.
  const maxAge = building
    ? 180000
    : mode === 'refresh'
    ? 2000
    : mode === 'browse'
    ? 45000
    : 10000
  if (!cache || Date.now() - cache.loaded > maxAge) {
    const promise = loadDirectory()
    cache = { loaded: Date.now(), promise }
    promise.catch(() => {
      if (cache?.promise === promise) cache = undefined
    })
  }
  return cache.promise
}

function localIssue(issue: Issue, zh: boolean): Issue {
  return {
    anchor: issue.anchor,
    date: issue.date,
    title: zh ? issue.zhTitle || issue.title : issue.title,
    intro: zh ? issue.zhIntro || issue.intro : issue.intro,
    papers: issue.papers.map(({ url, label, by, text, zhText }) => ({
      url,
      label,
      by: zh ? by.replace('Preprint', '预印本') : by,
      text: zh ? zhText || text : text
    }))
  }
}

export async function getSiteMap(
  locale = 'en',
  mode: ReadMode = 'site'
): Promise<Directory> {
  const {
    connected,
    entries,
    reading,
    industry,
    copy: editions,
    available
  } = await directory(mode)
  const zh = locale === 'zh'
  const lang = zh ? 'zh' : 'en'
  const copy = editions[lang]
  return {
    connected,
    copy,
    entries: entries
      .filter(
        (item) =>
          !connected ||
          !['about', 'contact'].includes(item.slug) ||
          available.has(website[lang][item.slug])
      )
      .map((item) => {
        const { zhTitle, zhDescription, ...rest } = item
        const section = copy.sections[item.slug]
        if (section && Object.hasOwn(copy.sections, item.slug)) {
          return {
            ...rest,
            ...(zh ? { originalTitle: item.title } : {}),
            title: section.title || (zh && zhTitle) || item.title,
            description: section.description
          }
        }
        if (!zh) return rest
        const local =
          (!connected || item.group === 'Pages' || !!item.translationId) &&
          Object.hasOwn(zhEntries, item.slug)
            ? zhEntries[item.slug]
            : null
        const title = zhTitle || local?.[0]
        if (!title) return { ...rest, originalOnly: true }
        return {
          ...rest,
          originalTitle: item.title,
          title,
          description: zhDescription || local?.[1] || item.description
        }
      }),
    reading: reading.map((i) => localIssue(i, zh)),
    industry: industry.map((i) => localIssue(i, zh))
  }
}
