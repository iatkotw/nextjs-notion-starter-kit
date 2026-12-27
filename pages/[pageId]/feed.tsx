import type { GetServerSideProps } from 'next'

import { host, name } from '@/lib/config'
import { getSiteMap } from '@/lib/get-site-map'
import { issueFeed, sendFeed } from '@/lib/issue-feed'
import { localPath } from '@/lib/locale'

export const getServerSideProps: GetServerSideProps = async ({
  res,
  params,
  locale
}) => {
  const slug = params.pageId
  if (slug !== 'reading' && slug !== 'industry-watch') return { notFound: true }
  const { entries, reading, industry } = await getSiteMap(locale)
  const section = entries.find((e) => e.slug === slug)
  if (!section) return { notFound: true }
  const zh = locale === 'zh'
  sendFeed(
    res,
    issueFeed({
      title: section.title + ' · ' + name,
      description: section.description,
      url: host + localPath('/' + slug, zh),
      zh,
      issues: slug === 'reading' ? reading : industry
    })
  )
  return { props: {} }
}

export default function SectionFeed() {
  return null
}
