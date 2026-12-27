import Link from 'next/link'

import { PageHead } from './PageHead'

export function ErrorPage() {
  return (
    <main className='wrap inside personal'>
      <PageHead title='Unable to load page' noIndex />
      <h1>Unable to load this page</h1>
      <p>
        Please try again in a moment or <Link href='/'>return home</Link>.
      </p>
    </main>
  )
}
