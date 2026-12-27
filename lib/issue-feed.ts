import type { ServerResponse } from 'node:http'
import RSS from 'rss'

import type { Issue } from './publication'

// RSS descriptions contain HTML. Notion titles and body text stay plain text.
export function feedText(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function issueFeed({
  title,
  description,
  url,
  zh,
  issues
}: {
  title: string
  description: string
  url: string
  zh: boolean
  issues: Issue[]
}) {
  const feed = new RSS({
    title,
    description,
    language: zh ? 'zh-CN' : 'en',
    site_url: url,
    feed_url: url + '/feed',
    ttl: 1
  })
  for (const issue of issues) {
    const intro = issue.intro ? '<p>' + feedText(issue.intro) + '</p>' : ''
    const notes = issue.papers
      .map((p) => {
        const source =
          '<a href="' + feedText(p.url) + '">' + feedText(p.label) + '</a>'
        const by = p.by ? ' · ' + feedText(p.by) : ''
        return '<p>' + source + by + '</p><p>' + feedText(p.text) + '</p>'
      })
      .join('')
    feed.item({
      title: issue.title,
      description: intro + notes,
      date: new Date(issue.date),
      url: url + '#' + issue.anchor
    })
  }
  return feed.xml({ indent: true })
}

export function sendFeed(res: ServerResponse, xml: string) {
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=60, stale-while-revalidate=60'
  )
  res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8')
  res.end(xml)
}
