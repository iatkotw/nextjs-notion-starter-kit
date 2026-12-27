import type { GetStaticProps } from 'next'

import { getTextContent } from 'notion-utils'

import { PageHead } from '@/components/PageHead'
import { About, Contact, Notes } from '@/components/Profile'
import { Reader, type Reading } from '@/components/Reader'
import { ReadingList } from '@/components/ReadingList'
import { Site } from '@/components/Site'
import { Topics, Track } from '@/components/Topics'
import { rootNotionPageId } from '@/lib/config'
import { getSiteMap, supplements } from '@/lib/get-site-map'
import { localPath } from '@/lib/locale'
import { readPost } from '@/lib/markdown'
import { type Issue, previousHome, refreshSeconds } from '@/lib/publication'
import { resolveNotionPage } from '@/lib/resolve-notion-page'
import { topics } from '@/lib/topics'
import { type Entry, findEntry, newArticles } from '@/lib/writing'

type Props = {
  entries: Entry[]
  item: Entry
  body: Reading | null
  reading: Issue[]
}

export const getStaticProps: GetStaticProps<
  Props,
  { pageId: string }
> = async ({ params, locale }) => {
  const zh = locale === 'zh'
  const slug = params.pageId
  if ([rootNotionPageId, previousHome].includes(slug.replace(/-/g, '')))
    return { redirect: { destination: localPath('/', zh), permanent: true } }
  const { entries, connected, reading, industry } = await getSiteMap(locale)
  const item = findEntry(entries, slug)
  if (!item) return { notFound: true, revalidate: refreshSeconds }
  if (slug !== item.slug)
    return {
      redirect: { destination: localPath('/' + item.slug, zh), permanent: true }
    }
  let body: Reading = null
  if (item.group !== 'Pages') {
    if (
      !connected &&
      (item.group === 'Guide' ||
        newArticles.some((article) => article.slug === slug))
    )
      body = readPost(slug, zh, item.group === 'Guide')
    else {
      const original = await resolveNotionPage(item, connected, zh)
      if (!original) return { notFound: true, revalidate: refreshSeconds }
      const placeholder = original.blocks
        .slice(1)
        .every(
          (block) =>
            block.type === 'text' &&
            /^(todo)?$/i.test(getTextContent(block.properties?.title).trim())
        )
      body =
        supplements.has(slug) &&
        placeholder &&
        (!connected || item.group !== 'Blog')
          ? readPost(slug, zh)
          : original
    }
  }
  return {
    props: {
      entries,
      item,
      body,
      reading:
        slug === 'reading' ? reading : slug === 'industry-watch' ? industry : []
    },
    revalidate: refreshSeconds
  }
}

export async function getStaticPaths() {
  const { entries } = await getSiteMap()
  return {
    paths: ['en', 'zh'].flatMap((locale) =>
      entries.map(({ slug }) => ({ params: { pageId: slug }, locale }))
    ),
    fallback: 'blocking'
  }
}

export default function Page({ entries, item, body, reading }: Props) {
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
