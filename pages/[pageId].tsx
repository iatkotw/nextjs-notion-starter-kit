import type { GetStaticProps } from 'next'

import { getTextContent } from 'notion-utils'

import { PageHead } from '@/components/PageHead'
import { About, Contact, Notes } from '@/components/Profile'
import { Reader, type Reading } from '@/components/Reader'
import { Site } from '@/components/Site'
import { rootNotionPageId } from '@/lib/config'
import { getSiteMap, supplements } from '@/lib/get-site-map'
import { readPost } from '@/lib/markdown'
import { resolveNotionPage } from '@/lib/resolve-notion-page'
import { type Entry, findEntry, newArticles } from '@/lib/writing'

type Props = { entries: Entry[]; item: Entry; body: Reading | null }

export const getStaticProps: GetStaticProps<
  Props,
  { pageId: string }
> = async ({ params }) => {
  const slug = params.pageId
  if (slug.replace(/-/g, '') === rootNotionPageId)
    return { redirect: { destination: '/', permanent: true } }
  const { entries, connected } = await getSiteMap()
  const item = findEntry(entries, slug)
  if (!item) return { notFound: true, revalidate: 300 }
  if (slug !== item.slug)
    return { redirect: { destination: '/' + item.slug, permanent: true } }
  let body: Reading = null
  if (item.group !== 'Pages') {
    if (newArticles.some((article) => article.slug === slug))
      body = readPost(slug)
    else {
      const original = await resolveNotionPage(item, connected)
      if (!original) return { notFound: true, revalidate: 300 }
      const placeholder = original.blocks
        .slice(1)
        .every(
          (block) =>
            block.type === 'text' &&
            /^(todo)?$/i.test(getTextContent(block.properties?.title).trim())
        )
      body = supplements.has(slug) && placeholder ? readPost(slug) : original
    }
  }
  return { props: { entries, item, body }, revalidate: 300 }
}

export async function getStaticPaths() {
  const { entries } = await getSiteMap()
  return {
    paths: entries.map(({ slug }) => ({ params: { pageId: slug } })),
    fallback: 'blocking'
  }
}

export default function Page({ entries, item, body }: Props) {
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
      {item.slug === 'about' ? (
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
