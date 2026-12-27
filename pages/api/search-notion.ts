import type { NextApiRequest, NextApiResponse } from 'next'

import { getSiteMap } from '@/lib/get-site-map'
import { matches } from '@/lib/writing'

// Keep search restricted to the same public catalog as the site dialog.
export default async function search(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') return res.status(405).end()
  const query = req.body?.query
  if (typeof query !== 'string' || query.length > 256)
    return res.status(400).json({ error: 'Invalid query' })
  const { entries } = await getSiteMap()
  const results = entries
    .filter((item) => matches(item, query))
    .map(({ title, slug, description, group }) => ({
      title,
      url: '/' + slug,
      description,
      group
    }))
  res.json({ results, total: results.length })
}
