import type { GetStaticPropsContext } from 'next'
import Link from 'next/link'

import { Icon } from '@/components/Icons'
import { PageHead } from '@/components/PageHead'
import { ReadingPreview } from '@/components/ReadingList'
import { ContactLinks, Site } from '@/components/Site'
import { TopicPreview } from '@/components/Topics'
import { Highlights } from '@/components/Writing'
import { getSiteMap } from '@/lib/get-site-map'
import { useChinese } from '@/lib/locale'
import { type Issue, refreshSeconds } from '@/lib/publication'
import type { Entry } from '@/lib/writing'

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  const { entries, reading } = await getSiteMap(locale)
  return {
    props: { entries, latest: reading[0] || null },
    revalidate: refreshSeconds
  }
}

export default function Home({
  entries,
  latest
}: {
  entries: Entry[]
  latest: Issue | null
}) {
  const zh = useChinese()
  const posts = entries.filter((item) => item.group === 'Blog')
  return (
    <Site entries={entries} active='/'>
      <PageHead />
      <div className='wrap'>
        <section className='hero' aria-labelledby='name'>
          <div className='intro'>
            <h1 id='name'>Yonghai Gong</h1>
            <p>
              {zh ? (
                <>
                  我在<a href='https://www.ustc.edu.cn/'>中国科学技术大学</a>
                  攻读博士学位，研究方向是大语言模型的
                  {entries.some((e) => e.slug === 'kv-cache-management') ? (
                    <Link href='/kv-cache-management'> KV 缓存管理</Link>
                  ) : (
                    ' KV 缓存管理'
                  )}
                  。
                </>
              ) : (
                <>
                  I’m a PhD student at the{' '}
                  <a href='https://en.ustc.edu.cn/'>
                    University of Science and Technology of China
                  </a>
                  . I study{' '}
                  {entries.some((e) => e.slug === 'kv-cache-management') ? (
                    <Link href='/kv-cache-management'>KV cache management</Link>
                  ) : (
                    'KV cache management'
                  )}{' '}
                  for large language models.
                </>
              )}
            </p>
            <ContactLinks />
          </div>
          <img
            className='scene'
            src='/art/suzhou.webp'
            width={1774}
            height={887}
            alt={
              zh
                ? '苏州水巷、石桥与垂柳的蓝色水墨插画'
                : 'Blue ink illustration of a canal, a stone bridge and willows in Suzhou'
            }
          />
        </section>
        <TopicPreview entries={entries} />
        {latest && <ReadingPreview issue={latest} />}
        {posts.length > 0 && (
          <section className='older' aria-labelledby='recent'>
            <div className='section-heading'>
              <h2 id='recent'>{zh ? '最新博客' : 'Latest posts'}</h2>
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
