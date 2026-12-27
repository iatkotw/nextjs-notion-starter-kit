import { PageHead } from '@/components/PageHead'
import { About, Contact, Notes } from '@/components/Profile'
import { Reader, type Reading } from '@/components/Reader'
import { ReadingList } from '@/components/ReadingList'
import { Site } from '@/components/Site'
import { Topics, Track } from '@/components/Topics'
import type { Issue } from '@/lib/publication'
import { topics } from '@/lib/topics'
import type { Entry } from '@/lib/writing'

export type ArticleProps = {
  entries: Entry[]
  item: Entry
  body: Reading | null
  reading: Issue[]
}

export function ArticleView({ entries, item, body, reading }: ArticleProps) {
  const subject = topics.some((t) => t.slug === item.slug)
  const active =
    subject || item.track
      ? '/topics'
      : item.group === 'Blog'
      ? '/blog'
      : item.group === 'Pages'
      ? '/' + item.slug
      : '/notes'
  return (
    <Site
      key={item.slug}
      entries={entries}
      active={active}
      hasNotionMain={!!body && 'blocks' in body}
    >
      <PageHead
        title={item.title}
        pageId={item.slug}
        description={item.description}
        article={item.group === 'Blog' || item.group === 'Guide'}
      />
      {item.slug === 'reading' || item.slug === 'industry-watch' ? (
        <ReadingList
          issues={reading}
          title={item.title}
          watch={item.slug === 'industry-watch'}
        />
      ) : item.slug === 'topics' ? (
        <Topics entries={entries} />
      ) : subject ? (
        <Track entries={entries} item={item} />
      ) : item.slug === 'about' ? (
        <About />
      ) : item.slug === 'contact' ? (
        <Contact />
      ) : item.slug === 'notes' ? (
        <Notes entries={entries} />
      ) : (
        <Reader entries={entries} item={item} body={body} />
      )}
    </Site>
  )
}
