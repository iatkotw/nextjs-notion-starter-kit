export type Group = 'Blog' | 'Research' | 'Courses' | 'Commands' | 'Pages'

export type Entry = {
  slug: string
  id?: string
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

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

export function matches(entry: Entry, text: string) {
  const words = [entry.title, entry.description, entry.group, ...entry.tags]
    .join(' ')
    .toLowerCase()
  return text
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((term) => words.includes(term))
}

export function findEntry(entries: Entry[], id: string) {
  return entries.find(
    (item) =>
      item.slug === id ||
      (item.id && item.id.replace(/-/g, '') === id.replace(/-/g, ''))
  )
}

export function topic(entry: Entry) {
  if (entry.group !== 'Blog') return entry.group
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
