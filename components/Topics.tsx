import Link from 'next/link'

import { useChinese } from '@/lib/locale'
import { focus, guides, topics } from '@/lib/topics'
import type { Entry } from '@/lib/writing'

import { Icon } from './Icons'
import { useSiteCopy } from './Identity'
import { TopicDrawing } from './TopicDrawing'

const related: Record<string, string[]> = {
  'kv-cache-management': [
    'understanding-transformerkv-cache',
    'efficient-llm-inference-episode-1',
    'efficient-llm-inference-episode-2',
    'reading'
  ],
  'ai-infra': [
    'understanding-transformer',
    'understanding-transformerstatistics',
    'meta-llama-family',
    'online-softmax',
    'gumbel-softmax'
  ],
  'agent-infra': ['model-context-protocol-mcp', 'industry-watch']
}

function activeTopics(entries: Entry[]) {
  return topics
    .map((t) => entries.find((e) => e.slug === t.slug))
    .filter(Boolean)
}

export function TopicPreview({ entries }: { entries: Entry[] }) {
  const zh = useChinese()
  const { research } = useSiteCopy()
  const current = activeTopics(entries)
  if (!current.length) return null
  return (
    <section className='recent topics-home' aria-labelledby='topics'>
      <div className='section-heading'>
        <h2 id='topics'>
          {research || (zh ? '研究与学习' : 'Research & learning')}
        </h2>
        <Link href='/topics' className='text-link'>
          {zh ? '全部专题' : 'All topics'}
          <Icon name='right' size={17} />
        </Link>
      </div>
      <div className='topic-grid'>
        {current.map((item) => (
          <Link
            className='topic-card'
            key={item.slug}
            href={'/' + item.slug}
            prefetch={false}
          >
            <TopicDrawing slug={item.slug} />
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}

export function Topics({ entries }: { entries: Entry[] }) {
  const { topics: section } = useSiteCopy().sections
  const zh = useChinese()
  return (
    <div className='wrap inside subjects'>
      <h1>{section.title || (zh ? '知识专题' : 'Topics')}</h1>
      {section.description && <p className='lede'>{section.description}</p>}
      {activeTopics(entries).map((item) => {
        const chapters = guides(entries, item.slug)
        return (
          <section className='subject-list' key={item.slug}>
            <Link
              href={'/' + item.slug}
              prefetch={false}
              className='subject-title'
            >
              <TopicDrawing slug={item.slug} />
              <span className='eyebrow'>
                {item.slug === focus
                  ? zh
                    ? '研究方向'
                    : 'Research focus'
                  : chapters.length
                  ? zh
                    ? '学习路线'
                    : 'Learning path'
                  : zh
                  ? '行业跟踪'
                  : 'Release timeline'}
              </span>
              <h2>
                {item.title} <Icon name='right' size={21} />
              </h2>
            </Link>
            {chapters.length ? (
              <ol>
                {chapters.map((g) => (
                  <li key={g.slug}>
                    <Link prefetch={false} href={'/' + g.slug}>
                      <span>{String(g.order).padStart(2, '0')}</span>
                      {g.title}
                      <Icon name='right' />
                    </Link>
                  </li>
                ))}
              </ol>
            ) : (
              <div className='watch-teaser'>
                <p>{item.description}</p>
                <Link className='text-link' href='/industry-watch'>
                  {zh ? '查看动态' : 'Browse updates'}
                  <Icon name='right' />
                </Link>
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}

export function Track({ entries, item }: { entries: Entry[]; item: Entry }) {
  const zh = useChinese()
  const chapters = guides(entries, item.slug)
  const more = related[item.slug]
    .map((slug) => entries.find((e) => e.slug === slug))
    .filter(Boolean)
  return (
    <div className='wrap inside track'>
      <Link href='/topics' className='text-link'>
        <Icon name='left' size={17} />
        {zh ? '全部专题' : 'All topics'}
      </Link>
      <header className='track-heading'>
        <div>
          <span className='eyebrow'>
            {item.slug === focus
              ? zh
                ? '研究方向'
                : 'Research focus'
              : zh
              ? '学习路线'
              : 'Learning path'}{' '}
            · {chapters.length} {zh ? '篇' : 'guides'}
          </span>
          <h1>{item.title}</h1>
          <p className='lede'>{item.description}</p>
        </div>
        <TopicDrawing slug={item.slug} />
      </header>
      <ol className='chapters'>
        {chapters.map((g) => (
          <li key={g.slug}>
            <Link prefetch={false} href={'/' + g.slug}>
              <span>{String(g.order).padStart(2, '0')}</span>
              <div>
                <h2>{g.title}</h2>
                <p>{g.description}</p>
              </div>
              <Icon name='right' size={22} />
            </Link>
          </li>
        ))}
      </ol>
      {more.length > 0 && (
        <aside className='related'>
          <h2>{zh ? '延伸阅读' : 'Related reading'}</h2>
          {more.map((e) => (
            <Link key={e.slug} href={'/' + e.slug} prefetch={false}>
              {e.title}
              <Icon name='right' />
            </Link>
          ))}
        </aside>
      )}
    </div>
  )
}
