import * as React from 'react'
import Link from 'next/link'

import { topicName, useChinese } from '@/lib/locale'
import type { NotionContent } from '@/lib/resolve-notion-page'
import { guides, trackTitle } from '@/lib/topics'
import { type Entry, type Section, formatDate } from '@/lib/writing'

import { Exercise, ExerciseScope } from './Exercise'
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
  const zh = useChinese()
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
    <nav className='contents' aria-label={zh ? '本页目录' : 'On this page'}>
      <h2>{zh ? '本页目录' : 'On this page'}</h2>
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
  const zh = useChinese()
  const sequence = item.track ? guides(entries, item.track) : []
  const index = sequence.findIndex((g) => g.slug === item.slug)
  const next = item.track
    ? sequence[index + 1] ||
      entries.find(
        (e) =>
          e.slug ===
          {
            'kv-cache-management': 'efficient-llm-inference-episode-2',
            'ai-infra': 'kv-cache-management',
            'agent-infra': 'industry-watch'
          }[item.track]
      )
    : entries.find((e) => e.slug === followUp[item.slug])
  const previous = index > 0 ? sequence[index - 1] : null
  const post = item.group === 'Blog'
  const hasSections = body.sections.length > 1
  const Content = 'blocks' in body ? 'div' : 'article'
  return (
    <div className={'wrap reader' + (hasSections ? ' with-toc' : '')}>
      <Content className='reading-content'>
        <header className='reading-head'>
          <Link
            className='text-link'
            href={item.track ? '/' + item.track : post ? '/blog' : '/notes'}
          >
            <Icon name='left' size={16} />
            {item.track
              ? trackTitle(item.track, zh)
              : post
              ? zh
                ? '全部博客'
                : 'All posts'
              : zh
              ? '全部笔记'
              : 'All notes'}
          </Link>
          <h1>{item.title}</h1>
          <div className='metadata'>
            <span>
              {item.track
                ? zh
                  ? '第 ' + (index + 1) + ' 篇，共 ' + sequence.length + ' 篇'
                  : 'Part ' + (index + 1) + ' of ' + sequence.length
                : topicName(item, zh)}
            </span>
            {item.date && (
              <>
                <i aria-hidden='true' />
                <time dateTime={item.date}>{formatDate(item.date, zh)}</time>
              </>
            )}
            {item.updated && (
              <>
                <i aria-hidden='true' />
                <time dateTime={item.updated}>
                  {zh ? '更新于' : 'Updated'} {formatDate(item.updated, zh)}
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
            <summary>{zh ? '本页目录' : 'On this page'}</summary>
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
        {zh && item.originalOnly && (
          <p className='reader-note'>这篇文章暂时只有英文原文。</p>
        )}
        {item.slug === 'understanding-transformerstatistics' && (
          <aside className='reader-note'>
            <strong>{zh ? '核算提示' : 'A check on the dimensions'}</strong>
            <p>
              {zh
                ? '用 a 表示头数，h 表示总隐藏维度。每头的 Q 与 K 宽度为 h/a，分数矩阵形状为 [b, a, s, s]。计算 QKᵀ 与分数乘 V 的开销各约为 2bs²h FLOPs。需同时保存的分数与 V 合计为 2bs²a + 2bsh 字节。下文部分中间式有笔误，计算时请用这些维度，并只计一次共享嵌入表。'
                : 'With a heads and hidden width h, each head has width h/a. Scores have shape [b, a, s, s]. QKᵀ and the product with V each cost about 2bs²h FLOPs. If retained together, scores and V occupy 2bs²a + 2bsh bytes at half precision. Use these dimensions to correct the intermediate expressions below and count a shared embedding table only once.'}
            </p>
          </aside>
        )}
        <ExerciseScope key={item.slug}>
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
        </ExerciseScope>
        {Object.hasOwn(references, item.slug) && (
          <aside
            className='references'
            aria-label={zh ? '延伸阅读' : 'Further reading'}
          >
            <h2>{zh ? '延伸阅读' : 'Further reading'}</h2>
            {references[item.slug].map(([text, href]) => (
              <a key={href} href={href}>
                {text} <Icon name='arrow' size={15} />
              </a>
            ))}
          </aside>
        )}
        {previous && (
          <Link
            href={'/' + previous.slug}
            className='previous-guide text-link'
            prefetch={false}
          >
            <Icon name='left' size={16} />
            {zh ? '上一篇' : 'Previous'} · {previous.title}
          </Link>
        )}
        {next && (
          <Link className='next-read' href={'/' + next.slug} prefetch={false}>
            <small>{zh ? '接着读' : 'Read next'}</small>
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
