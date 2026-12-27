import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'

import { github } from '@/lib/config'
import { useDarkMode } from '@/lib/use-dark-mode'
import { type Entry, email, matches, topic } from '@/lib/writing'

import { Icon } from './Icons'

const links = [
  ['/', 'Home'],
  ['/blog', 'Blog'],
  ['/reading', 'Reading'],
  ['/notes', 'Notes'],
  ['/about', 'About'],
  ['/contact', 'Contact']
]

function Search({ entries }: { entries: Entry[] }) {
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
        aria-label='Search posts and notes'
        title='Search (⌘ K or Ctrl K)'
      >
        <Icon name='search' size={20} />
      </button>
      <dialog
        ref={dialog}
        className='search-panel'
        aria-label='Search posts and notes'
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
              placeholder='Search posts and notes…'
              aria-label='Search by title or topic'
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
              aria-label='Close search'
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
                <small>{topic(item)}</small>
              </Link>
            ))}
            {!hits.length && (
              <p>No matches. Try “KV cache” or “optimization”.</p>
            )}
          </div>
          <div className='search-status'>
            <span aria-live='polite'>
              {hits.length} {hits.length === 1 ? 'result' : 'results'}
            </span>
            <span>↑ ↓ Navigate · ↵ Open · Esc Close</span>
          </div>
        </div>
      </dialog>
    </>
  )
}

export function ContactLinks() {
  return (
    <div className='contact-links'>
      <span>
        <Icon name='pin' size={17} />
        Suzhou, China
      </span>
      <a href={'mailto:' + email}>
        <Icon name='mail' />
        Email
      </a>
      <a href={'https://github.com/' + github}>
        <Icon name='github' />
        GitHub
      </a>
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
  const Container = hasNotionMain ? 'div' : 'main'
  const [menu, setMenu] = React.useState(false)
  const { isDarkMode, toggleDarkMode } = useDarkMode()
  const menuButton = React.useRef<HTMLButtonElement>(null)
  const router = useRouter()
  React.useEffect(() => {
    setMenu(false)
  }, [router.asPath])
  return (
    <div className='site' id='top'>
      <a className='skip' href='#main'>
        Skip to content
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
          <Link href='/' className='signature' aria-label='Yonghai Gong home'>
            <img src='/mark.svg' width='65' height='50' alt='' />
          </Link>
          <nav
            className={'nav' + (menu ? ' visible' : '')}
            id='nav'
            aria-label='Main'
          >
            {links
              .filter(
                ([path]) =>
                  path !== '/reading' ||
                  entries.some((e) => e.slug === 'reading')
              )
              .map(([path, text]) => (
                <Link
                  key={path}
                  href={path}
                  prefetch={false}
                  aria-current={active === path ? 'page' : undefined}
                  onClick={() => setMenu(false)}
                >
                  {text}
                </Link>
              ))}
          </nav>
          <div className='tools'>
            <Search entries={entries} />
            <button
              type='button'
              className='icon-button'
              aria-label={
                isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'
              }
              onClick={toggleDarkMode}
            >
              <Icon name={isDarkMode ? 'sun' : 'moon'} size={19} />
            </button>
            <button
              type='button'
              className='icon-button menu-button'
              ref={menuButton}
              aria-label={menu ? 'Close menu' : 'Open menu'}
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
        <span>© {new Date().getUTCFullYear()} Yonghai Gong</span>
        <div>
          <a href='/feed'>
            <Icon name='rss' size={15} /> RSS
          </a>
          <a href='#top'>
            Back to top <Icon name='up' size={15} />
          </a>
        </div>
      </footer>
    </div>
  )
}
