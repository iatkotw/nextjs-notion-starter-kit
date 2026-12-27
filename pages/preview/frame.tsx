import type { GetServerSideProps } from 'next'
import Head from 'next/head'

import { type ArticleProps, ArticleView } from '@/components/ArticleView'
import { BlogView } from '@/components/BlogView'
import { HomeView } from '@/components/HomeView'
import { rootNotionPageId } from '@/lib/config'
import { pageData } from '@/lib/page-data'
import { type SourceIndex, sources, validSlug } from '@/lib/preview'
import type { Issue } from '@/lib/publication'
import { topics } from '@/lib/topics'

import library from '../../content/library.json'
import website from '../../content/website.json'

// Serve the same components with the newest anonymous Notion read, independently
// of the public ISR cache. Accept site slugs, never a page ID or a remote URL.
export const getServerSideProps: GetServerSideProps = async ({
  locale,
  res,
  query
}) => {
  res.setHeader('Cache-Control', 'private, no-store')
  const slug = query.page ?? ''
  const zh = locale === 'zh'
  if (!validSlug(slug) || /^[\da-f]{32}$/.test(slug.replaceAll('-', '')))
    return { notFound: true }
  try {
    const data = await pageData(
      slug,
      locale,
      query.refresh === '1' ? 'refresh' : 'browse'
    )
    if (!data || data.redirect || !data.entries) return { notFound: true }
    const index = sources(
      data.entries,
      zh,
      zh ? website.zh : website.en,
      zh ? library.folders.translations : rootNotionPageId,
      library.articles['industry-watch'],
      topics.map((t) => t.slug)
    )
    return { props: { ...data, slug, index } }
  } catch {
    res.statusCode = 503
    return { props: { unavailable: true } }
  }
}

export default function PreviewFrame(
  props: ArticleProps & {
    slug: string
    index: SourceIndex
    latest: Issue | null
    unavailable?: boolean
  }
) {
  const { entries, slug, index, latest } = props
  if (props.unavailable)
    return (
      <p role='alert'>Notion is unavailable. Please refresh in a moment.</p>
    )
  return (
    <div
      id='preview-page'
      data-page={slug}
      data-sources={JSON.stringify(index)}
    >
      <Head>
        <meta name='robots' content='noindex,nofollow' />
      </Head>
      {slug === '' ? (
        <HomeView entries={entries} latest={latest} />
      ) : slug === 'blog' ? (
        <BlogView entries={entries} />
      ) : (
        <ArticleView {...props} />
      )}
    </div>
  )
}
