import Link from 'next/link'

import { PageHead } from './PageHead'

export function Page404() {
  return (
    <main className='wrap inside personal'>
      <PageHead title='Page not found' noIndex />
      <h1>Page not found</h1>
      <p>
        Try the <Link href='/blog'>blog archive</Link>, browse{' '}
        <Link href='/notes'>notes</Link>, or <Link href='/'>return home</Link>.
      </p>
    </main>
  )
}
