import type { GetStaticPropsContext } from 'next'

import { pageData } from '@/lib/page-data'
import { refreshSeconds } from '@/lib/publication'

export { BlogView as default } from '@/components/BlogView'
export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return { props: await pageData('blog', locale), revalidate: refreshSeconds }
}
