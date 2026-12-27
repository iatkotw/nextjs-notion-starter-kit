import type { GetStaticProps } from 'next'

import { getTextContent } from 'notion-utils'

import { PageHead } from '@/components/PageHead'
import { About, Contact, Notes } from '@/components/Profile'
import { Reader, type Reading } from '@/components/Reader'
import { ReadingList } from '@/components/ReadingList'
import { Site } from '@/components/Site'
import { rootNotionPageId } from '@/lib/config'
import { getSiteMap, supplements } from '@/lib/get-site-map'
import { readPost } from '@/lib/markdown'
import { type Issue, previousHome, refreshSeconds } from '@/lib/publication'
import { resolveNotionPage } from '@/lib/resolve-notion-page'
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
> = async ({ params }) => {
  const slug = params.pageId
  if ([rootNotionPageId, previousHome].includes(slug.replace(/-/g, '')))
    return { redirect: { destination: '/', permanent: true } }
  const { entries, connected, reading } = await getSiteMap()
  const item = findEntry(entries, slug)
  if (!item) return { notFound: true, revalidate: refreshSeconds }
  if (slug !== item.slug)
    return { redirect: { destination: '/' + item.slug, permanent: true } }
  let body: Reading = null
  if (item.group !== 'Pages') {
    if (!connected && newArticles.some((article) => article.slug === slug))
      body = readPost(slug)
    else {
      const original = await resolveNotionPage(item, connected)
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
          ? readPost(slug)
          : original
    }
  }
  return {
    props: { entries, item, body, reading: slug === 'reading' ? reading : [] },
    revalidate: refreshSeconds
  }
}

export async function getStaticPaths() {
  const { entries } = await getSiteMap()
  return {
    paths: entries.map(({ slug }) => ({ params: { pageId: slug } })),
    fallback: 'blocking'
  }
}

export default function Page({ entries, item, body, reading }: Props) {
  const active =
    item.group === 'Blog'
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
        article={item.group === 'Blog'}
      />
      {item.slug === 'reading' ? (
        <ReadingList issues={reading} title={item.title} />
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
