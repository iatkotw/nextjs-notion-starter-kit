import * as React from 'react'
import Link from 'next/link'

import { type Entry, formatDate, matches, topic } from '@/lib/writing'

import { Icon } from './Icons'

function Metadata({ entry }: { entry: Entry }) {
  return (
    <div className='metadata'>
      <span>{topic(entry)}</span>
      <i aria-hidden='true' />
      <time dateTime={entry.date}>{formatDate(entry.date)}</time>
    </div>
  )
}

export function Highlights({ items }: { items: Entry[] }) {
  return (
    <div className='highlights'>
      {items.map((item) => (
        <Link
          className='feature'
          key={item.slug}
          href={'/' + item.slug}
          prefetch={false}
        >
          <div className='cover'>
            <img
              src={'/art/' + (item.cover || 'cache') + '.webp'}
              width={800}
              height={388}
              alt=''
            />
          </div>
          <Metadata entry={item} />
          <h3>{item.title}</h3>
          <p>{item.description}</p>
        </Link>
      ))}
    </div>
  )
}

export function PostList({ items }: { items: Entry[] }) {
  return (
    <ul className='post-list'>
      {items.map((item) => (
        <li key={item.slug}>
          <Link href={'/' + item.slug} prefetch={false}>
            <time dateTime={item.date}>{formatDate(item.date)}</time>
            <span className='post-title'>{item.title}</span>
            <span className='topic'>{topic(item)}</span>
            <Icon name='arrow' size={19} />
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function Archive({ items }: { items: Entry[] }) {
  const [filter, setFilter] = React.useState('All topics')
  const [query, setQuery] = React.useState('')
  const topics = ['All topics', ...new Set(items.map(topic))]
  const visible = items.filter(
    (item) =>
      (filter === 'All topics' || topic(item) === filter) &&
      matches(item, query)
  )
  const years = [...new Set(visible.map((item) => item.date.slice(0, 4)))]
  return (
    <div className='wrap inside archive'>
      <h1>Blog</h1>
      <div className='filters'>
        <label className='filter-query'>
          <Icon name='search' size={19} />
          <input
            type='search'
            value={query}
            placeholder='Find a post…'
            aria-label='Find a post'
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className='filter-topic'>
          <select
            value={filter}
            aria-label='Filter by topic'
            onChange={(e) => setFilter(e.target.value)}
          >
            {topics.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
          <Icon name='down' size={16} />
        </label>
      </div>
      <span className='sr-only' role='status'>
        {visible.length} posts
      </span>
      {years.map((year) => (
        <section key={year} className='year'>
          <h2>{year}</h2>
          <PostList
            items={visible.filter((item) => item.date.startsWith(year))}
          />
        </section>
      ))}
      {!visible.length && (
        <div className='no-results'>
          <p>No posts match those filters.</p>
          <button
            type='button'
            onClick={() => {
              setFilter('All topics')
              setQuery('')
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  )
}
