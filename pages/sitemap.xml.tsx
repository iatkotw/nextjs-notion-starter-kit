import type { GetServerSideProps } from 'next'

import { host } from '@/lib/config'
import { getSiteMap } from '@/lib/get-site-map'
import { localPath } from '@/lib/locale'

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const { entries } = await getSiteMap()
  const urls = ['', 'blog', ...entries.map((entry) => entry.slug)].flatMap(
    (slug) =>
      [false, true].map((zh) => localPath('/' + encodeURIComponent(slug), zh))
  )
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=60, stale-while-revalidate=60'
  )
  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.end(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls
        .map((slug) => '<url><loc>' + host + slug + '</loc></url>')
        .join('\n') +
      '\n</urlset>'
  )
  return { props: {} }
}
export default function Sitemap() {
  return null
}
