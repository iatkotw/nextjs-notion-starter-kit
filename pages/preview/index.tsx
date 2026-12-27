import * as React from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'

import { FiArrowLeft } from '@react-icons/all-files/fi/FiArrowLeft'
import { FiEdit3 } from '@react-icons/all-files/fi/FiEdit3'
import { FiExternalLink } from '@react-icons/all-files/fi/FiExternalLink'
import { FiMonitor } from '@react-icons/all-files/fi/FiMonitor'
import { FiMousePointer } from '@react-icons/all-files/fi/FiMousePointer'
import { FiRefreshCw } from '@react-icons/all-files/fi/FiRefreshCw'
import { FiSmartphone } from '@react-icons/all-files/fi/FiSmartphone'

import { localPath } from '@/lib/locale'
import { type SourceIndex, editLink, validSlug } from '@/lib/preview'
import { type Destination, bindFrame } from '@/lib/preview-frame'
import ui from '@/styles/preview.module.css'

type Frame = { doc: Document; index: SourceIndex }
const control = { size: 16, 'aria-hidden': true } as const

export default function Preview() {
  const router = useRouter()
  const [route, setRoute] = React.useState<Destination>()
  const [back, setBack] = React.useState<Destination[]>([])
  const [phone, setPhone] = React.useState(false)
  const [pick, setPick] = React.useState(false)
  const [size, setSize] = React.useState({ width: 0, height: 0 })
  const [fresh, setFresh] = React.useState(true)
  const [tick, reload] = React.useReducer((n) => n + 1, 0)
  const [page, setPage] = React.useState<Frame>()
  const [error, setError] = React.useState(false)
  const stage = React.useRef<HTMLDivElement>(null)
  const scroll = React.useRef(0)
  const zh = route ? route.zh : router.locale === 'zh'
  const label = (en: string, cn: string) => (zh ? cn : en)
  const loading = !page && !error
  const slug = route?.slug || ''
  const live = localPath('/' + slug, zh)
  const source = page && editLink(page.index[slug])
  const width = phone ? 390 : Math.max(1170, size.width)
  const scale = size.width ? Math.min(1, size.width / width) : 1
  const path =
    localPath('/preview/frame', zh) +
    '?page=' +
    encodeURIComponent(slug) +
    (fresh ? '&refresh=1' : '')

  React.useEffect(() => {
    if (!router.isReady || route) return
    const param = router.query.page ?? ''
    setRoute({
      slug: validSlug(param) ? param : '',
      zh: router.locale === 'zh'
    })
  }, [router.isReady, router.query.page, router.locale, route])
  React.useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize({ width, height })
    })
    observer.observe(stage.current)
    return () => observer.disconnect()
  }, [])

  const load = React.useCallback(
    (dest: Destination, offset = 0, refresh = false) => {
      setFresh(refresh)
      setPage(undefined)
      setError(false)
      setRoute(dest)
      scroll.current = offset
      reload()
    },
    []
  )
  const visit = React.useCallback(
    (dest: Destination) => {
      setBack((prev) => [...prev.slice(-24), route])
      load(dest)
    },
    [load, route]
  )
  const refresh = React.useCallback(() => {
    if (route)
      load({ ...route, hash: '' }, page?.doc.defaultView?.scrollY || 0, true)
  }, [route, page, load])
  React.useEffect(() => {
    if (!page || !route) return
    return bindFrame(page.doc, page.index, route, pick, visit)
  }, [page, route, pick, visit])
  React.useEffect(() => {
    // Notion tabs can stay mounted. Re-read after returning from editing,
    // with no background polling or analytics calls.
    let hidden = 0
    function change() {
      if (document.hidden) hidden = Date.now()
      else if (hidden && Date.now() - hidden > 5000 && !loading) refresh()
    }
    function dismiss(e: KeyboardEvent) {
      if (e.key === 'Escape') setPick(false)
    }
    document.addEventListener('visibilitychange', change)
    document.addEventListener('keydown', dismiss)
    page?.doc.addEventListener('keydown', dismiss)
    return () => {
      document.removeEventListener('visibilitychange', change)
      document.removeEventListener('keydown', dismiss)
      page?.doc.removeEventListener('keydown', dismiss)
    }
  }, [page, refresh, loading])
  React.useEffect(() => {
    if (!loading) return
    const timeout = setTimeout(() => setError(true), 30000)
    return () => clearTimeout(timeout)
  }, [tick, loading])
  function ready(event: React.SyntheticEvent<HTMLIFrameElement>) {
    const child = event.currentTarget
    try {
      const doc = child.contentDocument
      const marker = doc?.getElementById('preview-page')
      if (!marker || marker.dataset.page !== slug || !marker.dataset.sources) {
        setError(true)
        return
      }
      const index = JSON.parse(marker.dataset.sources) as SourceIndex
      setError(false)
      setPage({ doc, index })
      const restore = () => {
        if (!child.isConnected) return
        if (route?.hash)
          doc.getElementById(route.hash.slice(1))?.scrollIntoView()
        else if (scroll.current) doc.defaultView.scrollTo(0, scroll.current)
      }
      void doc.fonts.ready.then(restore)
    } catch {
      setError(true)
    }
  }
  const device = label('Preview size', '预览尺寸')
  const edit = label('Edit in Notion', '在 Notion 编辑')
  const choose = label(
    'Pick a section to edit in Notion',
    '点选页面区域，打开对应的 Notion 原文'
  )
  const liveText = label('Open published page', '打开线上网页')
  const status = label(
    'Reading public pages from Notion…',
    '正在读取 Notion 的公开内容…'
  )
  return (
    <div className={ui.shell} lang={zh ? 'zh' : 'en'}>
      <Head>
        <title>Website preview · Yonghai Gong</title>
        <meta name='robots' content='noindex,nofollow' />
        <meta name='viewport' content='width=device-width, initial-scale=1' />
      </Head>
      <div
        className={ui.bar}
        role='group'
        aria-label={label('Preview controls', '网页预览工具')}
      >
        <div className={ui.actions}>
          <button
            type='button'
            disabled={!back.length}
            aria-label={label('Back', '返回')}
            onClick={() => {
              load(back[back.length - 1])
              setBack(back.slice(0, -1))
            }}
          >
            <FiArrowLeft {...control} />
          </button>
          <button
            type='button'
            onClick={refresh}
            disabled={loading}
            aria-label={label('Refresh from Notion', '从 Notion 刷新')}
            title={label('Refresh from Notion', '从 Notion 刷新')}
          >
            <FiRefreshCw className={loading ? ui.spin : ''} {...control} />
            <span>{label('Refresh', '刷新')}</span>
          </button>
        </div>
        <div className={ui.switch} role='group' aria-label={device}>
          <button
            type='button'
            onClick={() => setPhone(false)}
            aria-pressed={!phone}
            aria-label={label('Desktop', '电脑')}
            title={label('Desktop', '电脑')}
          >
            <FiMonitor {...control} />
          </button>
          <button
            type='button'
            onClick={() => setPhone(true)}
            aria-pressed={phone}
            aria-label={label('Phone', '手机')}
            title={label('Phone', '手机')}
          >
            <FiSmartphone {...control} />
          </button>
        </div>
        <div
          className={ui.switch}
          role='group'
          aria-label={label('Language', '语言')}
        >
          <button
            type='button'
            lang='en'
            aria-pressed={!zh}
            disabled={!route}
            onClick={() => zh && visit({ ...route, zh: false })}
          >
            EN
          </button>
          <button
            type='button'
            lang='zh'
            aria-pressed={zh}
            disabled={!route}
            onClick={() => !zh && visit({ ...route, zh: true })}
          >
            中文
          </button>
        </div>
        <div className={ui.actions}>
          <button
            type='button'
            title={choose}
            aria-label={choose}
            aria-pressed={pick}
            onClick={() => setPick(!pick)}
            disabled={!page}
          >
            <FiMousePointer {...control} />
            <span>{label('Pick to edit', '点选编辑')}</span>
          </button>
          {source && (
            <a
              href={source}
              rel='noreferrer'
              target='_blank'
              aria-label={edit}
              title={edit}
              className={ui.edit}
            >
              <FiEdit3 {...control} /> <span>{edit}</span>
            </a>
          )}
          <a
            href={live}
            title={liveText}
            aria-label={liveText}
            rel='noreferrer'
            target='_blank'
          >
            <FiExternalLink {...control} />
          </a>
        </div>
      </div>
      {pick && (
        <div role='status' className={ui.tip}>
          {label(
            'Select a highlighted section to open its source in Notion.',
            '点选高亮区域，在 Notion 原文中编辑。'
          )}{' '}
          <button onClick={() => setPick(false)}>
            {label('Done', '退出')}
          </button>
        </div>
      )}
      <div className={ui.stage} ref={stage} aria-busy={loading}>
        {route && size.width > 0 && (
          <iframe
            key={tick}
            title={label('Website preview', '网站预览')}
            src={path}
            onLoad={ready}
            referrerPolicy='no-referrer'
            style={{
              width,
              height: Math.floor(size.height / scale),
              transform: 'translateX(-50%) scale(' + scale + ')',
              visibility: page && !error ? 'visible' : 'hidden'
            }}
          />
        )}
        {loading && (
          <p className={ui.message} role='status'>
            {status}
          </p>
        )}
        {error && (
          <div className={ui.message} role='alert'>
            <p>
              {label(
                'Could not read this page. Check its public status or try again.',
                '未能读取本页，请检查发布状态或稍后重试。'
              )}
            </p>
            <button onClick={refresh}>{label('Try again', '重试')}</button>{' '}
            <a href={live} target='_blank' rel='noreferrer'>
              {liveText} ↗
            </a>
          </div>
        )}
      </div>
    </div>
  )
}
