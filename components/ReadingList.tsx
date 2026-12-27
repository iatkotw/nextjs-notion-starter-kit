import Link from 'next/link'
import { useState } from 'react'

import { localPath, useChinese } from '@/lib/locale'
import type { Issue } from '@/lib/publication'
import { formatDate } from '@/lib/writing'

import { Icon } from './Icons'
import { useSiteCopy } from './Identity'

export function ReadingPreview({ issue }: { issue: Issue }) {
  const { reading } = useSiteCopy()
  const zh = useChinese()
  return (
    <Link href='/reading' className='reading-preview' prefetch={false}>
      <span className='reading-label'>
        <Icon name='book' size={19} />{' '}
        {reading || (zh ? '论文导读' : 'Reading')}
      </span>
      <span className='reading-preview-text'>
        <strong>{issue.title}</strong>
        <span>
          {issue.papers
            .slice(0, 3)
            .map((p) => p.label)
            .join(' · ')}
          {issue.papers.length > 3 ? ' · +' + (issue.papers.length - 3) : ''}
        </span>
      </span>
      <Icon name='right' size={22} />
    </Link>
  )
}

export function ReadingList({
  issues,
  watch = false,
  title
}: {
  issues: Issue[]
  watch?: boolean
  title: string
}) {
  const zh = useChinese()
  const searchLabel = watch
    ? zh
      ? '搜索动态或机构'
      : 'Find a release or team'
    : zh
    ? '搜索论文'
    : 'Find a paper'
  const [query, setQuery] = useState('')
  const words = query.toLowerCase().trim().split(/\s+/)
  const filtered = issues
    .map((i) => ({
      ...i,
      papers: i.papers.filter((p) => {
        const text = [i.date, i.title, p.label, p.by, p.text, p.url]
          .join(' ')
          .toLowerCase()
        return words.every((w) => text.includes(w))
      })
    }))
    .filter((i) => i.papers.length > 0)
  const count = filtered.reduce((n, i) => n + i.papers.length, 0)
  return (
    <div className={'wrap inside reading-list' + (watch ? ' watch' : '')}>
      {watch && (
        <Link href='/topics' className='text-link'>
          <Icon name='left' size={16} />
          {zh ? '全部专题' : 'All topics'}
        </Link>
      )}
      <header className='reading-intro'>
        <div>
          <div className='feed-heading'>
            <h1>{title}</h1>
            <a
              className='text-link section-rss'
              aria-label={zh ? '订阅' + title : 'Subscribe to ' + title}
              href={localPath(
                watch ? '/industry-watch/feed' : '/reading/feed',
                zh
              )}
            >
              <Icon name='rss' size={14} /> RSS
            </a>
          </div>
          <p className='lede'>
            {watch
              ? zh
                ? '关注模型、推理系统与 Agent 工具。日期以原始发布为准。'
                : 'Models, serving systems and agent tools, dated by the original release.'
              : zh
              ? '每期从一个研究问题出发，串起几篇值得对照阅读的论文。'
              : 'Each collection explores one research question.'}
          </p>
        </div>
        <div className='filters'>
          <label className='filter-query'>
            <Icon name='search' size={18} />
            <input
              type='search'
              placeholder={searchLabel + '…'}
              aria-label={searchLabel}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
      </header>
      <span className='sr-only' aria-live='polite'>
        {count}{' '}
        {zh
          ? watch
            ? '条动态'
            : '篇论文'
          : watch
          ? count === 1
            ? 'update'
            : 'updates'
          : count === 1
          ? 'paper'
          : 'papers'}
      </span>
      {filtered.map((issue) => (
        <section id={issue.anchor} key={issue.anchor} className='reading-issue'>
          <header>
            <a
              href={'#' + issue.anchor}
              className='issue-link'
              aria-label={(zh ? '本期链接 · ' : 'Permalink · ') + issue.title}
            >
              <time dateTime={issue.date}>{formatDate(issue.date, zh)}</time>
              <span aria-hidden='true'>#</span>
            </a>
            <h2>{issue.title}</h2>
            {issue.intro && <p>{issue.intro}</p>}
          </header>
          <ol className='paper-list'>
            {issue.papers.map((p) => (
              <li key={p.url}>
                <h3>
                  <a href={p.url}>
                    {p.label} <Icon name='arrow' size={18} />
                  </a>
                </h3>
                <small>{p.by}</small>
                <p>{p.text}</p>
              </li>
            ))}
          </ol>
        </section>
      ))}
      {!count && (
        <div className='no-results'>
          <p>
            {issues.length
              ? zh
                ? '没有匹配的内容。'
                : watch
                ? 'No updates match this search.'
                : 'No papers match this search.'
              : zh
              ? '下一期内容将在这里显示。'
              : 'The next collection will appear here.'}
          </p>
          {query && (
            <button type='button' onClick={() => setQuery('')}>
              {zh ? '清除搜索' : 'Clear search'}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
