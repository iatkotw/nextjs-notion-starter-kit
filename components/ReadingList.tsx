import Link from 'next/link'
import { useState } from 'react'

import type { Issue } from '@/lib/publication'
import { formatDate } from '@/lib/writing'

import { Icon } from './Icons'

export function ReadingPreview({ issue }: { issue: Issue }) {
  return (
    <Link href='/reading' className='reading-preview' prefetch={false}>
      <span className='reading-label'>
        <Icon name='book' size={19} /> Reading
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
  title
}: {
  issues: Issue[]
  title: string
}) {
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
    <div className='wrap inside reading-list'>
      <header className='reading-intro'>
        <div>
          <h1>{title}</h1>
          <p className='lede'>
            Each collection explores one research question.
          </p>
        </div>
        <div className='filters'>
          <label className='filter-query'>
            <Icon name='search' size={18} />
            <input
              type='search'
              placeholder='Find a paper…'
              aria-label='Find a paper'
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
      </header>
      <span className='sr-only' aria-live='polite'>
        {count} {count === 1 ? 'paper' : 'papers'}
      </span>
      {filtered.map((issue) => (
        <section key={issue.date + issue.title} className='reading-issue'>
          <header>
            <time dateTime={issue.date}>{formatDate(issue.date)}</time>
            <h2>{issue.title}</h2>
            <p>{issue.intro}</p>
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
              ? 'No papers match this search.'
              : 'The next reading list will appear here.'}
          </p>
          {query && (
            <button type='button' onClick={() => setQuery('')}>
              Clear search
            </button>
          )}
        </div>
      )}
    </div>
  )
}
