import { PageHead } from '@/components/PageHead'
import { Site } from '@/components/Site'
import { Archive } from '@/components/Writing'
import { getSiteMap } from '@/lib/get-site-map'
import { refreshSeconds } from '@/lib/publication'
import type { Entry } from '@/lib/writing'

export async function getStaticProps() {
  const { entries } = await getSiteMap()
  return { props: { entries }, revalidate: refreshSeconds }
}
export default function Blog({ entries }: { entries: Entry[] }) {
  return (
    <Site entries={entries} active='/blog'>
      <PageHead title='Blog' pageId='blog' />
      <Archive items={entries.filter((item) => item.group === 'Blog')} />
    </Site>
  )
}
