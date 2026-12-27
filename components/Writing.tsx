import * as React from 'react'
import Link from 'next/link'

import { label, topicName, useChinese } from '@/lib/locale'
import { type Entry, formatDate, matches, topic } from '@/lib/writing'

import { Icon } from './Icons'

function Metadata({ entry }: { entry: Entry }) {
  const zh = useChinese()
  return (
    <div className='metadata'>
      <span>{topicName(entry, zh)}</span>
      <i aria-hidden='true' />
      <time dateTime={entry.date}>{formatDate(entry.date, zh)}</time>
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
  const zh = useChinese()
  return (
    <ul className='post-list'>
      {items.map((item) => (
        <li key={item.slug}>
          <Link href={'/' + item.slug} prefetch={false}>
            <time dateTime={item.date}>{formatDate(item.date, zh)}</time>
            <span className='post-title'>{item.title}</span>
            <span className='topic'>{topicName(item, zh)}</span>
            <Icon name='arrow' size={19} />
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function Archive({ items }: { items: Entry[] }) {
  const zh = useChinese()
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
      <h1>{zh ? '博客' : 'Blog'}</h1>
      <div className='filters'>
        <label className='filter-query'>
          <Icon name='search' size={19} />
          <input
            type='search'
            value={query}
            placeholder={zh ? '搜索博客…' : 'Find a post…'}
            aria-label={zh ? '搜索博客' : 'Find a post'}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className='filter-topic'>
          <select
            value={filter}
            aria-label={zh ? '按主题筛选' : 'Filter by topic'}
            onChange={(e) => setFilter(e.target.value)}
          >
            {topics.map((name) => (
              <option value={name} key={name}>
                {zh && name === 'All topics' ? '全部主题' : label(name, zh)}
              </option>
            ))}
          </select>
          <Icon name='down' size={16} />
        </label>
      </div>
      <span className='sr-only' role='status'>
        {visible.length} {zh ? '篇文章' : 'posts'}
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
          <p>
            {zh ? '没有符合筛选条件的文章。' : 'No posts match those filters.'}
          </p>
          <button
            type='button'
            onClick={() => {
              setFilter('All topics')
              setQuery('')
            }}
          >
            {zh ? '清除筛选' : 'Clear filters'}
          </button>
        </div>
      )}
    </div>
  )
}
