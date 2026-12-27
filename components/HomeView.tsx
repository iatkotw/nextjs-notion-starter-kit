import Link from 'next/link'

import { Icon } from '@/components/Icons'
import { PageHead } from '@/components/PageHead'
import { ReadingPreview } from '@/components/ReadingList'
import { ContactLinks, Site } from '@/components/Site'
import { TopicPreview } from '@/components/Topics'
import { Highlights } from '@/components/Writing'
import { useChinese } from '@/lib/locale'
import type { Issue } from '@/lib/publication'
import type { Entry } from '@/lib/writing'

import { Inline, useSiteCopy } from './Identity'

export function HomeView({
  entries,
  latest
}: {
  entries: Entry[]
  latest: Issue | null
}) {
  const zh = useChinese()
  const copy = useSiteCopy()
  const posts = entries.filter((item) => item.group === 'Blog')
  return (
    <Site entries={entries} active='/'>
      <PageHead />
      <div className='wrap'>
        <section className='hero' aria-labelledby='name'>
          <div className='intro'>
            <h1 id='name'>{copy.name || 'Yonghai Gong'}</h1>
            {copy.bio.length > 0 && (
              <p>
                <Inline runs={copy.bio} />
              </p>
            )}
            <ContactLinks />
          </div>
          {copy.scene && (
            <img
              className='scene'
              referrerPolicy='no-referrer'
              src={copy.scene}
              width={1774}
              height={887}
              alt={
                copy.sceneAlt ||
                (copy.scene !== '/art/suzhou.webp'
                  ? ''
                  : zh
                  ? '苏州水巷、石桥与垂柳的蓝色水墨插画'
                  : 'Blue ink illustration of a canal, a stone bridge and willows in Suzhou')
              }
            />
          )}
        </section>
        <TopicPreview entries={entries} />
        {latest && <ReadingPreview issue={latest} />}
        {posts.length > 0 && (
          <section className='older' aria-labelledby='recent'>
            <div className='section-heading'>
              <h2 id='recent'>
                {copy.latest || (zh ? '最新博客' : 'Latest posts')}
              </h2>
              <Link href='/blog' className='text-link'>
                {zh ? '全部博客' : 'View all posts'}{' '}
                <Icon name='right' size={17} />
              </Link>
            </div>
            <Highlights items={posts.slice(0, 3)} />
          </section>
        )}
      </div>
    </Site>
  )
}
