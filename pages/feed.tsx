import type { GetServerSideProps } from 'next'

import RSS from 'rss'

import { description, host, name } from '@/lib/config'
import { getSiteMap } from '@/lib/get-site-map'
import { localPath, siteDescriptionZh } from '@/lib/locale'

export const getServerSideProps: GetServerSideProps = async ({
  res,
  locale
}) => {
  const zh = locale === 'zh'
  const feed = new RSS({
    title: name,
    description: zh ? siteDescriptionZh : description,
    site_url: host + localPath('/', zh),
    feed_url: host + localPath('/feed', zh),
    language: zh ? 'zh-CN' : 'en',
    ttl: 1
  })
  const { entries } = await getSiteMap(locale)
  for (const entry of entries) {
    if (entry.group !== 'Blog' && entry.group !== 'Guide') continue
    feed.item({
      title: entry.title,
      url: host + localPath('/' + entry.slug, zh),
      date: new Date(entry.date),
      description: entry.description,
      categories: entry.tags
    })
  }
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=60, stale-while-revalidate=60'
  )
  res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8')
  res.end(feed.xml({ indent: true }))
  return { props: {} }
}
export default function Feed() {
  return null
}
