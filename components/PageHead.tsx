import Head from 'next/head'

import { author, site as defaultSite, host } from '@/lib/config'
import { getSocialImageUrl } from '@/lib/get-social-image-url'
import { localPath, siteDescriptionZh, useChinese } from '@/lib/locale'
import type { PageProps } from '@/lib/types'

export function PageHead({
  site = defaultSite,
  title,
  description,
  pageId,
  url,
  article,
  noIndex
}: PageProps & {
  title?: string
  description?: string
  url?: string
  article?: boolean
  noIndex?: boolean
}) {
  const name =
    title && title !== site.name ? title + ' · ' + site.name : site.name
  const zh = useChinese()
  const summary = description || (zh ? siteDescriptionZh : site.description)
  const path = '/' + (pageId || '')
  const canonical = url || host + localPath(path, zh)
  const image = getSocialImageUrl(pageId || 'home')
  return (
    <Head>
      <title>{name}</title>
      <meta name='viewport' content='width=device-width, initial-scale=1' />
      <meta name='author' content={author} />
      <meta name='description' content={summary} />
      {noIndex && <meta name='robots' content='noindex' />}
      <link rel='canonical' href={canonical} />
      {!noIndex &&
        ['en', 'zh', 'x-default'].map((lang) => (
          <link
            key={lang}
            rel='alternate'
            hrefLang={lang}
            href={host + localPath(path, lang === 'zh')}
          />
        ))}
      <meta property='og:locale' content={zh ? 'zh_CN' : 'en_US'} />
      <link
        rel='alternate'
        type='application/rss+xml'
        href={host + localPath('/feed', zh)}
        title={site.name}
      />
      {(pageId === 'reading' || pageId === 'industry-watch') && (
        <link
          rel='alternate'
          type='application/rss+xml'
          href={canonical + '/feed'}
          title={name}
        />
      )}
      <meta property='og:type' content={article ? 'article' : 'website'} />
      <meta property='og:site_name' content={site.name} />
      <meta property='og:url' content={canonical} />
      <meta property='og:title' content={name} />
      <meta property='og:description' content={summary} />
      <meta property='og:image' content={image} />
      <meta name='twitter:card' content='summary_large_image' />
      <meta name='twitter:image' content={image} />
      <meta name='twitter:title' content={name} />
      <meta name='twitter:description' content={summary} />
    </Head>
  )
}
