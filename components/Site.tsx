import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'

import { localPath, topicName, useChinese } from '@/lib/locale'
import { useDarkMode } from '@/lib/use-dark-mode'
import { type Entry, matches } from '@/lib/writing'

import { Icon } from './Icons'
import { useSiteCopy } from './Identity'

const links = [
  ['/', 'Home', '首页'],
  ['/topics', 'Topics', '专题'],
  ['/blog', 'Blog', '博客'],
  ['/reading', 'Reading', '导读'],
  ['/notes', 'Notes', '笔记'],
  ['/about', 'About', '关于'],
  ['/contact', 'Contact', '联系']
]

// The two editions have different line lengths and independent Notion IDs.
// Preserve a visible exercise or the relative position within the section.
function landmarks() {
  return Array.from(
    document.querySelectorAll<HTMLElement>(
      '.reading-content h2, .reading-content #example'
    )
  )
}
function capturePosition(fragment: string) {
  if (fragment.startsWith('#issue-'))
    return () => document.getElementById(fragment.slice(1))?.scrollIntoView()
  if (window.scrollY < 80) return null
  const nodes = landmarks()
  const axis = window.innerHeight * 0.32
  const example = nodes.find((e) => e.id === 'example')?.getBoundingClientRect()
  if (example && example.top < window.innerHeight && example.bottom > axis)
    return () => {
      const el = document.getElementById('example')
      if (el) window.scrollBy(0, el.getBoundingClientRect().top - example.top)
    }
  const tops = nodes.map((el) => el.getBoundingClientRect().top)
  const idx = tops.filter((y) => y <= axis).length - 1
  if (idx < 0) return null
  const offset = axis - tops[idx]
  const extent = tops[idx + 1] - tops[idx]
  return () => {
    const translated = landmarks()
    if (translated.length !== tops.length) return
    const top = translated[idx].getBoundingClientRect().top
    const next = translated[idx + 1]?.getBoundingClientRect().top
    const delta = extent > 0 ? (offset * (next - top)) / extent : offset
    window.scrollBy(0, top + delta - axis)
  }
}

function LanguageSwitch() {
  const { locale, asPath } = useRouter()
  // Native links between issues update location.hash without notifying
  // the Next router. Take the fragment from the browser after hydration.
  const [fragment, setFragment] = React.useState('')
  const restore = React.useRef<() => void>(null)
  React.useEffect(() => {
    function syncFragment() {
      const hash = window.location.hash
      setFragment(
        /^#(?:issue-[a-f0-9]{12}|example|section-\d+)$/.test(hash) ? hash : ''
      )
    }
    syncFragment()
    window.addEventListener('hashchange', syncFragment)
    return () => window.removeEventListener('hashchange', syncFragment)
  }, [asPath, locale])
  React.useLayoutEffect(() => {
    const align = restore.current
    restore.current = null
    if (!align) return
    // Next updates the document language after rendering. Recheck once the
    // newly active fonts and line heights are applied.
    align()
    const frame = requestAnimationFrame(align)
    return () => cancelAnimationFrame(frame)
  }, [locale])
  return (
    <div
      className='languages'
      role='group'
      aria-label={locale === 'zh' ? '选择语言' : 'Language'}
    >
      {['en', 'zh'].map((lang) => (
        <Link
          key={lang}
          lang={lang}
          hrefLang={lang}
          locale={lang}
          href={asPath.split('#')[0] + fragment}
          prefetch={false}
          scroll={false}
          aria-current={locale === lang ? 'true' : undefined}
          aria-label={lang === 'en' ? 'English' : '中文'}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
            restore.current = lang !== locale ? capturePosition(fragment) : null
            try {
              window.localStorage.setItem('preferredLanguage', lang)
            } catch {
              /* URL switching works without storage. */
            }
          }}
        >
          {lang === 'zh' ? '中文' : 'EN'}
        </Link>
      ))}
    </div>
  )
}

function Search({ entries }: { entries: Entry[] }) {
  const zh = useChinese()
  const dialog = React.useRef<HTMLDialogElement>(null)
  const field = React.useRef<HTMLInputElement>(null)
  const list = React.useRef<HTMLDivElement>(null)
  const [query, setQuery] = React.useState('')
  const [position, setPosition] = React.useState(0)
  const hits = entries.filter((item) => matches(item, query))
  function open() {
    setQuery('')
    setPosition(0)
    dialog.current?.showModal()
    field.current?.focus()
    list.current?.scrollTo(0, 0)
  }

  React.useEffect(() => {
    function shortcuts(event: KeyboardEvent) {
      const typing =
        event.target instanceof HTMLElement &&
        event.target.matches('input,textarea,[contenteditable]')
      if (
        !dialog.current?.open &&
        !typing &&
        ((event.key === 'k' && (event.metaKey || event.ctrlKey)) ||
          (event.key === '/' &&
            !event.metaKey &&
            !event.ctrlKey &&
            !event.altKey))
      ) {
        event.preventDefault()
        open()
      }
    }
    window.addEventListener('keydown', shortcuts)
    return () => window.removeEventListener('keydown', shortcuts)
  }, [])

  function navigate(event: React.KeyboardEvent) {
    if (!hits.length || event.nativeEvent.isComposing) return
    if (event.key === 'Enter') {
      event.preventDefault()
      list.current?.querySelectorAll('a')[position]?.click()
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const next =
        (position + (event.key === 'ArrowDown' ? 1 : -1) + hits.length) %
        hits.length
      setPosition(next)
      list.current?.children[next].scrollIntoView({ block: 'nearest' })
    }
  }
  return (
    <>
      <button
        className='icon-button'
        onClick={open}
        type='button'
        aria-label={zh ? '搜索全站' : 'Search this site'}
        title={zh ? '搜索（⌘ K 或 Ctrl K）' : 'Search (⌘ K or Ctrl K)'}
      >
        <Icon name='search' size={20} />
      </button>
      <dialog
        ref={dialog}
        className='search-panel'
        aria-label={zh ? '搜索全站' : 'Search this site'}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <div>
          <div className='search-box'>
            <Icon name='search' size={22} />
            <input
              ref={field}
              type='search'
              value={query}
              placeholder={
                zh ? '搜索专题、博客和笔记…' : 'Search guides, posts and notes…'
              }
              aria-label={zh ? '按标题或主题搜索' : 'Search by title or topic'}
              autoComplete='off'
              onChange={(e) => {
                setQuery(e.target.value)
                setPosition(0)
                list.current?.scrollTo(0, 0)
              }}
              onKeyDown={navigate}
            />
            <button
              className='icon-button'
              type='button'
              onClick={() => dialog.current?.close()}
              aria-label={zh ? '关闭搜索' : 'Close search'}
            >
              <Icon name='close' />
            </button>
          </div>
          <div ref={list} className='results'>
            {hits.map((item, i) => (
              <Link
                href={'/' + item.slug}
                key={item.slug}
                prefetch={false}
                className={i === position ? 'selected' : ''}
                onMouseMove={() => setPosition(i)}
                onClick={() => dialog.current.close()}
              >
                <Icon name={item.date ? 'file' : 'book'} />
                <span>{item.title}</span>
                <small>{topicName(item, zh)}</small>
              </Link>
            ))}
            {!hits.length && (
              <p>
                {zh
                  ? '没有匹配内容。试试“KV 缓存”或“优化”。'
                  : 'No matches. Try “KV cache” or “optimization”.'}
              </p>
            )}
          </div>
          <div className='search-status'>
            <span aria-live='polite'>
              {hits.length}{' '}
              {zh ? '条结果' : hits.length === 1 ? 'result' : 'results'}
            </span>
            <span>
              {zh
                ? '↑ ↓ 选择 · ↵ 打开 · Esc 关闭'
                : '↑ ↓ Navigate · ↵ Open · Esc Close'}
            </span>
          </div>
        </div>
      </dialog>
    </>
  )
}

export function ContactLinks() {
  const zh = useChinese()
  const { location, github, email } = useSiteCopy().contact
  return (
    <div className='contact-links'>
      {location && (
        <span>
          <Icon name='pin' size={17} />
          {location}
        </span>
      )}
      {email && (
        <a href={'mailto:' + email}>
          <Icon name='mail' />
          {zh ? '邮件' : 'Email'}
        </a>
      )}
      {github && (
        <a href={github}>
          <Icon name='github' />
          GitHub
        </a>
      )}
    </div>
  )
}

export function Site({
  entries,
  active,
  hasNotionMain = false,
  children
}: {
  entries: Entry[]
  active: string
  hasNotionMain?: boolean
  children: React.ReactNode
}) {
  const zh = useChinese()
  const copy = useSiteCopy()
  const Container = hasNotionMain ? 'div' : 'main'
  const [menu, setMenu] = React.useState(false)
  const { isDarkMode, toggleDarkMode } = useDarkMode()
  const menuButton = React.useRef<HTMLButtonElement>(null)
  const router = useRouter()
  React.useEffect(() => {
    setMenu(false)
  }, [router.asPath, router.locale])
  return (
    <div className='site' id='top'>
      <a className='skip' href='#main'>
        {zh ? '跳至正文' : 'Skip to content'}
      </a>
      <header
        className='masthead'
        onKeyDown={(e) => {
          if (menu && e.key === 'Escape') {
            setMenu(false)
            menuButton.current?.focus()
          }
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false)
        }}
      >
        <div className='wrap bar'>
          <Link
            href='/'
            className='signature'
            aria-label={zh ? 'Yonghai Gong 首页' : 'Yonghai Gong home'}
          >
            <img src='/mark.svg' width='65' height='50' alt='' />
          </Link>
          <nav
            className={'nav' + (menu ? ' visible' : '')}
            id='nav'
            aria-label={zh ? '主导航' : 'Main'}
          >
            {links
              .filter(
                ([path]) =>
                  ['/', '/blog'].includes(path) ||
                  entries.some((e) => '/' + e.slug === path)
              )
              .map(([path, text, cn]) => (
                <Link
                  key={path}
                  href={path}
                  prefetch={false}
                  aria-current={active === path ? 'page' : undefined}
                  onClick={() => setMenu(false)}
                >
                  {copy?.navigation?.[path] || (zh ? cn : text)}
                </Link>
              ))}
          </nav>
          <div className='tools'>
            <LanguageSwitch />
            <Search entries={entries} />
            <button
              type='button'
              className='icon-button'
              aria-label={
                zh
                  ? isDarkMode
                    ? '切换至浅色模式'
                    : '切换至深色模式'
                  : isDarkMode
                  ? 'Switch to light mode'
                  : 'Switch to dark mode'
              }
              onClick={toggleDarkMode}
            >
              <Icon name={isDarkMode ? 'sun' : 'moon'} size={19} />
            </button>
            <button
              type='button'
              className='icon-button menu-button'
              ref={menuButton}
              aria-label={
                zh
                  ? menu
                    ? '关闭菜单'
                    : '打开菜单'
                  : menu
                  ? 'Close menu'
                  : 'Open menu'
              }
              aria-expanded={menu}
              aria-controls='nav'
              onClick={() => setMenu(!menu)}
            >
              <Icon name={menu ? 'close' : 'menu'} size={22} />
            </button>
          </div>
        </div>
      </header>
      <Container id='main'>{children}</Container>
      <footer className='site-footer wrap'>
        <span>
          © {new Date().getUTCFullYear()} {copy?.name || 'Yonghai Gong'}
        </span>
        <div>
          <a href={localPath('/feed', zh)}>
            <Icon name='rss' size={15} /> RSS
          </a>
          <a href='#top'>
            {zh ? '回到顶部' : 'Back to top'} <Icon name='up' size={15} />
          </a>
        </div>
      </footer>
    </div>
  )
}
