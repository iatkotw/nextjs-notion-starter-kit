import Link from 'next/link'

import { useChinese } from '@/lib/locale'

import { PageHead } from './PageHead'

export function Page404() {
  const zh = useChinese()
  const title = zh ? '找不到页面' : 'Page not found'
  return (
    <main className='wrap inside personal'>
      <PageHead title={title} noIndex />
      <h1>{title}</h1>
      <p>
        {zh ? (
          <>
            你可以浏览<Link href='/topics'>专题</Link>和
            <Link href='/blog'>博客</Link>，或
          </>
        ) : (
          <>
            Browse the <Link href='/topics'>guides</Link> and{' '}
            <Link href='/blog'>blog</Link>, or{' '}
          </>
        )}
        <Link href='/'>{zh ? '回到首页' : 'return home'}</Link>
        {zh ? '。' : '.'}
      </p>
      <p>
        <Link locale={zh ? 'en' : 'zh'} href='/'>
          {zh ? 'English' : '中文'}
        </Link>
      </p>
    </main>
  )
}
