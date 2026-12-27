import type { GetStaticPropsContext } from 'next'

import { PageHead } from '@/components/PageHead'
import { Site } from '@/components/Site'
import { Archive } from '@/components/Writing'
import { getSiteMap } from '@/lib/get-site-map'
import { useChinese } from '@/lib/locale'
import { refreshSeconds } from '@/lib/publication'
import type { Entry } from '@/lib/writing'

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  const { entries } = await getSiteMap(locale)
  return { props: { entries }, revalidate: refreshSeconds }
}
export default function Blog({ entries }: { entries: Entry[] }) {
  const zh = useChinese()
  return (
    <Site entries={entries} active='/blog'>
      <PageHead title={zh ? '博客' : 'Blog'} pageId='blog' />
      <Archive items={entries.filter((item) => item.group === 'Blog')} />
    </Site>
  )
}
