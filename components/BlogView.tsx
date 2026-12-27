import { PageHead } from '@/components/PageHead'
import { Site } from '@/components/Site'
import { useChinese } from '@/lib/locale'
import type { Entry } from '@/lib/writing'

import { Archive } from './Writing'

export function BlogView({ entries }: { entries: Entry[] }) {
  const zh = useChinese()
  return (
    <Site entries={entries} active='/blog'>
      <PageHead title={zh ? '博客' : 'Blog'} pageId='blog' />
      <Archive items={entries.filter((item) => item.group === 'Blog')} />
    </Site>
  )
}
