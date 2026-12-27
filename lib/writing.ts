export type Group =
  | 'Blog'
  | 'Research'
  | 'Courses'
  | 'Commands'
  | 'Pages'
  | 'Guide'

export type Entry = {
  slug: string
  id?: string
  legacyId?: string
  subject?: string
  track?: string
  order?: number
  translationId?: string
  zhTitle?: string
  zhDescription?: string
  originalTitle?: string
  originalOnly?: boolean
  title: string
  description: string
  tags: string[]
  group: Group
  date: string | null
  updated?: string
  cover?: 'cache' | 'federation' | 'contours'
}

export type Section = { text: string; id: string }

export const email = 'gongyh@mail.ustc.edu.cn'
export const newArticles: Entry[] = [
  {
    slug: 'efficient-llm-inference-episode-2',
    group: 'Blog',
    title: 'When should we recompute the KV cache?',
    description:
      'A byte-by-byte comparison of fetching a cached prefix and running prefill again.',
    tags: [
      'LLM inference',
      'KV cache',
      'TTFT',
      'Efficient LLM inference (Episode 2)',
      'SluiceKV'
    ],
    date: '2026-12-27',
    cover: 'cache'
  },
  {
    slug: 'fedavg-client-drift',
    group: 'Blog',
    title: 'How local steps change FedAvg',
    description:
      'Two clients, two loss functions and a global model that moves away from the optimum.',
    tags: ['Federated learning', 'FedAvg', 'Client drift', 'FedADMM'],
    date: '2026-12-27',
    cover: 'federation'
  },
  {
    slug: 'consensus-admm',
    group: 'Blog',
    title: 'Consensus ADMM, one round at a time',
    description:
      'Follow the local solutions, dual variables and residuals in a two-worker example.',
    tags: ['Optimization', 'Distributed optimization', 'ADMM', 'FedADMM'],
    date: '2026-12-27',
    cover: 'contours'
  }
]

export function formatDate(iso: string, zh = false) {
  return new Date(iso).toLocaleDateString(zh ? 'zh-CN' : 'en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

export function matches(entry: Entry, text: string) {
  const words = [
    entry.title,
    entry.originalTitle,
    entry.zhTitle,
    entry.description,
    entry.group,
    entry.slug,
    entry.track,
    ...entry.tags
  ]
    .join(' ')
    .toLowerCase()
  return text
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((term) => words.includes(term))
}

export function findEntry(entries: Entry[], id: string) {
  const clean = id.replace(/-/g, '').toLowerCase()
  return (
    entries.find((item) => item.slug === id) ||
    entries.find(
      (item) =>
        [item.id, item.legacyId, item.translationId].some(
          (value) => value && value.replace(/-/g, '') === clean
        ) ||
        (item.group === 'Blog' &&
          item.id &&
          /-[a-f0-9]{12}$/.test(item.slug) &&
          id.endsWith(item.slug.slice(-13)))
    )
  )
}

export function topic(entry: Entry) {
  if (entry.slug === 'reading') return 'Reading'
  if (entry.slug === 'industry-watch') return 'Industry watch'
  if (entry.group === 'Guide') return entry.subject || 'Guide'
  if (
    entry.slug === 'efficient-llm-inference-episode-2' ||
    entry.slug === 'understanding-transformerkv-cache'
  )
    return 'KV cache'
  if (entry.group !== 'Blog') return entry.group
  if (entry.subject) return entry.subject
  if (entry.tags.includes('Federated learning')) return 'Federated learning'
  if (entry.tags.includes('Optimization')) return 'Optimization'
  if (entry.tags.includes('Probability')) return 'Probability'
  if (
    entry.tags.includes('LLM inference') ||
    entry.tags.includes('Inference') ||
    entry.slug.includes('kv-cache')
  )
    return 'LLM inference'
  return entry.tags.includes('LLM') ? 'LLMs' : entry.tags[0] || 'Research'
}
