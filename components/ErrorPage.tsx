import Link from 'next/link'

import { useChinese } from '@/lib/locale'

import { PageHead } from './PageHead'

export function ErrorPage() {
  const zh = useChinese()
  const title = zh ? '无法加载此页' : 'Unable to load this page'
  return (
    <main className='wrap inside personal'>
      <PageHead title={title} noIndex />
      <h1>{title}</h1>
      <p>
        {zh ? '请稍后再试，或' : 'Please try again in a moment or '}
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
