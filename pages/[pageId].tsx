import type { GetStaticProps } from 'next'

import { rootNotionPageId } from '@/lib/config'
import { getSiteMap } from '@/lib/get-site-map'
import { localPath } from '@/lib/locale'
import { pageData } from '@/lib/page-data'
import { previousHome, refreshSeconds } from '@/lib/publication'

export { ArticleView as default } from '@/components/ArticleView'

export const getStaticProps: GetStaticProps = async ({ params, locale }) => {
  const zh = locale === 'zh'
  const slug = String(params.pageId)
  if ([rootNotionPageId, previousHome].includes(slug.replace(/-/g, '')))
    return { redirect: { destination: localPath('/', zh), permanent: true } }
  const data = await pageData(slug, locale)
  if (!data) return { notFound: true, revalidate: refreshSeconds }
  if (data.redirect)
    return {
      redirect: {
        destination: localPath('/' + data.redirect, zh),
        permanent: true
      }
    }
  return { props: data, revalidate: refreshSeconds }
}

export async function getStaticPaths() {
  const { entries } = await getSiteMap()
  return {
    paths: ['en', 'zh'].flatMap((locale) =>
      entries.map(({ slug }) => ({ params: { pageId: slug }, locale }))
    ),
    fallback: 'blocking'
  }
}
