import Link from 'next/link'
import { Fragment, createContext, useContext } from 'react'

import type { Appearance } from '@/lib/appearance'

export const SiteCopy = createContext<Appearance>(null)
export const useSiteCopy = () => useContext(SiteCopy)

// Keep public profile text as escaped React children. Only a small subset
// of Notion rich text (including localised internal links) is needed here.
export function Inline({ runs }: { runs: Appearance['bio'] }) {
  return (
    <>
      {runs.map(({ text, bold, italic, href }, i) => {
        let value = <>{text}</>
        if (bold) value = <b>{value}</b>
        if (italic) value = <em>{value}</em>
        if (href)
          value = href.startsWith('/') ? (
            <Link href={href} prefetch={false}>
              {value}
            </Link>
          ) : (
            <a href={href}>{value}</a>
          )
        return <Fragment key={i}>{value}</Fragment>
      })}
    </>
  )
}
