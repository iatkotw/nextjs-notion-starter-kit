import Link from 'next/link'

import { Icon } from '@/components/Icons'
import { PageHead } from '@/components/PageHead'
import { ReadingPreview } from '@/components/ReadingList'
import { ContactLinks, Site } from '@/components/Site'
import { Highlights, PostList } from '@/components/Writing'
import { getSiteMap } from '@/lib/get-site-map'
import { type Issue, refreshSeconds } from '@/lib/publication'
import type { Entry } from '@/lib/writing'

export async function getStaticProps() {
  const { entries, reading } = await getSiteMap()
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
  const posts = entries.filter((item) => item.group === 'Blog')
  return (
    <Site entries={entries} active='/'>
      <PageHead />
      <div className='wrap'>
        <section className='hero' aria-labelledby='name'>
          <div className='intro'>
            <h1 id='name'>Yonghai Gong</h1>
            <p>
              I’m a PhD student at the{' '}
              <a href='https://en.ustc.edu.cn/'>
                University of Science and Technology of China
              </a>
              . I study LLM inference, federated learning, and distributed
              optimization.
            </p>
            <ContactLinks />
          </div>
          <img
            className='scene'
            src='/art/suzhou.webp'
            width={1774}
            height={887}
            alt='Blue ink illustration of a canal, a stone bridge and willows in Suzhou'
          />
        </section>
        <section className='recent' aria-labelledby='recent'>
          <div className='section-heading'>
            <h2 id='recent'>Latest posts</h2>
            <Link href='/blog' className='text-link'>
              View all posts <Icon name='right' size={17} />
            </Link>
          </div>
          <Highlights items={posts.slice(0, 3)} />
        </section>
        {latest && <ReadingPreview issue={latest} />}
        {posts.length > 3 && (
          <section className='older' aria-labelledby='older'>
            <div className='section-heading'>
              <h2 id='older'>Earlier posts</h2>
              <a href='/feed' className='text-link'>
                <Icon name='rss' size={15} /> Subscribe
              </a>
            </div>
            <PostList items={posts.slice(3)} />
          </section>
        )}
      </div>
    </Site>
  )
}
