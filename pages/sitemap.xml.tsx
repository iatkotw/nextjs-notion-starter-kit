import type { GetServerSideProps } from 'next'

import { host } from '@/lib/config'
import { getSiteMap } from '@/lib/get-site-map'

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const { entries } = await getSiteMap()
  const urls = ['', 'blog', ...entries.map((entry) => entry.slug)]
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=3600, stale-while-revalidate=3600'
  )
  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.end(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls
        .map(
          (slug) =>
            '<url><loc>' +
            host +
            '/' +
            encodeURIComponent(slug) +
            '</loc></url>'
        )
        .join('\n') +
      '\n</urlset>'
  )
  return { props: {} }
}
export default function Sitemap() {
  return null
}
