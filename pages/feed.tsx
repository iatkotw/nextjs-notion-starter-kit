import type { GetServerSideProps } from 'next'

import RSS from 'rss'

import { description, host, language, name } from '@/lib/config'
import { getSiteMap } from '@/lib/get-site-map'

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const feed = new RSS({
    title: name,
    description,
    site_url: host,
    feed_url: host + '/feed',
    language,
    ttl: 60
  })
  const { entries } = await getSiteMap()
  for (const entry of entries) {
    if (entry.group !== 'Blog') continue
    feed.item({
      title: entry.title,
      url: host + '/' + entry.slug,
      date: new Date(entry.date),
      description: entry.description,
      categories: entry.tags
    })
  }
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=3600, stale-while-revalidate=3600'
  )
  res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8')
  res.end(feed.xml({ indent: true }))
  return { props: {} }
}
export default function Feed() {
  return null
}
