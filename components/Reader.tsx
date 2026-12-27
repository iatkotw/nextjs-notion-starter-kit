import * as React from 'react'
import Link from 'next/link'

import type { NotionContent } from '@/lib/resolve-notion-page'
import { type Entry, type Section, formatDate, topic } from '@/lib/writing'

import { Exercise } from './Exercise'
import { Icon } from './Icons'
import { NotionPage } from './NotionPage'

export type Reading = NotionContent | { parts: string[]; sections: Section[] }
const followUp: Record<string, string> = {
  'efficient-llm-inference-episode-1': 'efficient-llm-inference-episode-2',
  'efficient-llm-inference-episode-2': 'understanding-transformerkv-cache',
  'fedavg-client-drift': 'consensus-admm',
  'consensus-admm': 'operator',
  'federated-learning': 'fedavg-client-drift',
  'understanding-transformer': 'understanding-transformerstatistics',
  'understanding-transformerstatistics': 'understanding-transformerkv-cache',
  'understanding-transformerkv-cache': 'efficient-llm-inference-episode-1',
  operator: 'consensus-admm',
  'online-softmax': 'efficient-llm-inference-episode-1',
  'gumbel-softmax': 'online-softmax',
  'llm-large-language-model': 'efficient-llm-inference-episode-2',
  'personalized-federated-learning': 'statistical-learning',
  'statistical-learning': 'fedavg-client-drift',
  'game-theory': 'efficient-llm-inference-episode-2',
  'deep-learning': 'understanding-transformer',
  optimization: 'consensus-admm'
}
const references: Record<string, [string, string][]> = {
  'efficient-llm-inference-episode-1': [
    ['FlashAttention', 'https://arxiv.org/abs/2205.14135'],
    ['Ring Attention', 'https://arxiv.org/abs/2310.01889'],
    ['Star Attention', 'https://arxiv.org/abs/2411.17116']
  ],
  'understanding-transformer': [
    ['Attention Is All You Need', 'https://arxiv.org/abs/1706.03762']
  ],
  'meta-llama-family': [
    ['Grouped-query attention', 'https://aclanthology.org/2023.emnlp-main.298/']
  ],
  'online-softmax': [
    [
      'Online normalizer calculation for softmax',
      'https://arxiv.org/abs/1805.02867'
    ]
  ],
  operator: [
    [
      'Stanford EE364b lecture notes',
      'https://web.stanford.edu/class/ee364b/lectures.html'
    ],
    [
      'Proximal Algorithms',
      'https://web.stanford.edu/~boyd/papers/prox_algs.html'
    ]
  ],
  'subgradient-methods': [
    [
      'Stanford EE364b lecture notes',
      'https://web.stanford.edu/class/ee364b/lectures.html'
    ]
  ],
  'federated-learning': [
    ['Federated Machine Learning', 'https://arxiv.org/abs/1902.04885'],
    ['Federated Averaging', 'https://proceedings.mlr.press/v54/mcmahan17a.html']
  ]
}
function Contents({ sections }: { sections: Section[] }) {
  const [here, setHere] = React.useState('')
  React.useEffect(() => {
    const headings = sections.map((s) => document.getElementById(s.id))
    let frame = 0
    function update() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const pos = headings.filter(
          (h) => h && h.getBoundingClientRect().top <= window.innerHeight * 0.28
        )
        setHere(pos[pos.length - 1]?.id || headings[0]?.id || '')
      })
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      cancelAnimationFrame(frame)
    }
  }, [sections])
  if (sections.length < 2) return null
  return (
    <nav className='contents' aria-label='On this page'>
      <h2>On this page</h2>
      {sections.map((s) => (
        <a
          key={s.id}
          href={'#' + s.id}
          aria-current={here === s.id ? 'location' : undefined}
        >
          {s.text}
        </a>
      ))}
    </nav>
  )
}

export function Reader({
  entries,
  item,
  body
}: {
  entries: Entry[]
  item: Entry
  body: Reading
}) {
  const next = entries.find((e) => e.slug === followUp[item.slug])
  const post = item.group === 'Blog'
  const hasSections = body.sections.length > 1
  const Content = 'blocks' in body ? 'div' : 'article'
  return (
    <div className={'wrap reader' + (hasSections ? ' with-toc' : '')}>
      <Content className='reading-content'>
        <header className='reading-head'>
          <Link className='text-link' href={post ? '/blog' : '/notes'}>
            <Icon name='left' size={16} />
            {post ? 'All posts' : 'All notes'}
          </Link>
          <h1>{item.title}</h1>
          <div className='metadata'>
            <span>{topic(item)}</span>
            {item.date && (
              <>
                <i aria-hidden='true' />
                <time dateTime={item.date}>{formatDate(item.date)}</time>
              </>
            )}
            {item.updated && (
              <>
                <i aria-hidden='true' />
                <time dateTime={item.updated}>
                  Updated {formatDate(item.updated)}
                </time>
              </>
            )}
            {post && (
              <>
                <i aria-hidden='true' />
                Yonghai Gong
              </>
            )}
          </div>
        </header>
        {hasSections && (
          <details className='mobile-toc'>
            <summary>On this page</summary>
            {body.sections.map((s) => (
              <a
                key={s.id}
                href={'#' + s.id}
                onClick={(e) => {
                  e.currentTarget.closest('details').open = false
                }}
              >
                {s.text}
              </a>
            ))}
          </details>
        )}
        {'parts' in body ? (
          <div className='prose'>
            {body.parts.map((html, i) => (
              <React.Fragment key={i}>
                {i > 0 && <Exercise slug={item.slug} />}
                <div dangerouslySetInnerHTML={{ __html: html }} />
              </React.Fragment>
            ))}
          </div>
        ) : (
          <NotionPage blocks={body.blocks} entries={entries} />
        )}
        {Object.hasOwn(references, item.slug) && (
          <aside className='references' aria-label='Further reading'>
            <h2>Further reading</h2>
            {references[item.slug].map(([text, href]) => (
              <a key={href} href={href}>
                {text} <Icon name='arrow' size={15} />
              </a>
            ))}
          </aside>
        )}
        {next && (
          <Link className='next-read' href={'/' + next.slug} prefetch={false}>
            <small>Read next</small>
            <span>
              {next.title}
              <Icon name='right' size={22} />
            </span>
          </Link>
        )}
      </Content>
      {hasSections && <Contents sections={body.sections} />}
    </div>
  )
}
