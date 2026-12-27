import type { GetStaticPropsContext } from 'next'

import { pageData } from '@/lib/page-data'
import { refreshSeconds } from '@/lib/publication'

export { HomeView as default } from '@/components/HomeView'
export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return { props: await pageData('', locale), revalidate: refreshSeconds }
}
