import type { NextApiRequest, NextApiResponse } from 'next'
import { ImageResponse } from 'next/og'

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { author, domain } from '@/lib/config'
import { getSiteMap } from '@/lib/get-site-map'
import { findEntry, topic } from '@/lib/writing'

export default async function socialImage(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { entries } = await getSiteMap()
  const entry = findEntry(entries, String(req.query.id || ''))
  const title = entry?.title || author
  const font = await readFile(
    join(process.cwd(), 'public/fonts/Inter-SemiBold.ttf')
  )
  const response = new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          height: '100%',
          background: '#fbfaf6',
          color: '#172a43',
          padding: 80,
          fontFamily: 'Inter',
          justifyContent: 'space-between'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            color: '#2958a1',
            fontSize: 32
          }}
        >
          <span
            style={{
              height: 24,
              width: 24,
              borderRadius: 24,
              background: '#e65c4b',
              marginRight: 18
            }}
          />
          {entry ? topic(entry) : 'Research & notes'}
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: title.length > 64 ? 58 : 80,
            lineHeight: 1.12,
            letterSpacing: -3
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: 'flex',
            borderTop: '2px solid #c2cbda',
            paddingTop: 26,
            justifyContent: 'space-between',
            fontSize: 28
          }}
        >
          <span>{author}</span>
          <span>{domain}</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [{ name: 'Inter', data: font, weight: 600 }]
    }
  )
  res.setHeader('Content-Type', 'image/png')
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=86400, stale-while-revalidate=86400'
  )
  res.end(Buffer.from(await response.arrayBuffer()))
}
