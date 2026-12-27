import type { NextApiRequest, NextApiResponse } from 'next'

import { author, host, rootNotionPageId } from '@/lib/config'
import { getSiteMap } from '@/lib/get-site-map'
import { findEntry, formatDate } from '@/lib/writing'

export default async function pageInfo(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') return res.status(405).end()
  const id = req.body?.pageId
  if (typeof id !== 'string') return res.status(400).end()
  const { entries } = await getSiteMap()
  const item = findEntry(entries, id)
  if (!item && id.replace(/-/g, '') !== rootNotionPageId)
    return res.status(404).end()
  return res.json({
    pageId: id,
    title: item?.title || author,
    image: host + '/art/suzhou.webp',
    imageObjectPosition: 'center',
    author,
    authorImage: null,
    detail: item?.date ? formatDate(item.date) : author
  })
}
