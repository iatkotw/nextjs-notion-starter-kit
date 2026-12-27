import * as React from 'react'
import Link from 'next/link'

import { label, useChinese } from '@/lib/locale'
import type { Entry } from '@/lib/writing'

import { Icon } from './Icons'
import { Inline, useSiteCopy } from './Identity'
import { ContactLinks } from './Site'

const groups = ['Research', 'Courses', 'Commands'] as const

export function Notes({ entries }: { entries: Entry[] }) {
  const zh = useChinese()
  const { notes } = useSiteCopy().sections
  return (
    <div className='wrap inside'>
      <h1>{notes.title || (zh ? '笔记' : 'Notes')}</h1>
      {notes.description && <p className='lede'>{notes.description}</p>}
      <div className='notebooks'>
        {groups.map((group) => (
          <section key={group}>
            <h2>
              <Icon
                name={
                  group === 'Research'
                    ? 'file'
                    : group === 'Courses'
                    ? 'book'
                    : 'terminal'
                }
                size={23}
              />
              {label(group, zh)}
            </h2>
            {entries
              .filter((entry) => entry.group === group)
              .map((item) => (
                <Link key={item.slug} href={'/' + item.slug} prefetch={false}>
                  {item.title}
                  <Icon name='right' size={18} />
                </Link>
              ))}
          </section>
        ))}
      </div>
    </div>
  )
}

export function About() {
  const zh = useChinese()
  const { about } = useSiteCopy()
  return (
    <div className='wrap inside personal'>
      <h1>{zh ? '关于' : 'About'}</h1>
      {about.intro.map((runs, index) => (
        <p key={index}>
          <Inline runs={runs} />
        </p>
      ))}
      <ContactLinks />
      {about.papers.length > 0 && (
        <section className='papers' aria-labelledby='papers'>
          <h2 id='papers'>
            {about.heading || (zh ? '精选论文' : 'Selected papers')}
          </h2>
          {about.papers.map((paper, i) => (
            <a key={i} href={paper.url}>
              <time dateTime={paper.year}>{paper.year}</time>
              <span>
                <strong>{paper.short}</strong>
                {paper.title}
                <small>
                  <Inline runs={paper.authors} />
                </small>
              </span>
              <Icon name='arrow' size={19} />
            </a>
          ))}
        </section>
      )}
      <img
        className='scene'
        width={1774}
        height={887}
        src='/art/suzhou.webp'
        alt={zh ? '蓝色水墨苏州' : 'Suzhou in blue ink'}
      />
    </div>
  )
}

export function Contact() {
  const zh = useChinese()
  const { greeting, email, github, location } = useSiteCopy().contact
  const [status, setStatus] = React.useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setStatus('Copied')
    } catch {
      setStatus('Select the email address to copy it.')
    }
  }
  return (
    <div className='wrap inside personal'>
      <h1>{zh ? '联系' : 'Contact'}</h1>
      {greeting.length > 0 && (
        <p>
          <Inline runs={greeting} />
        </p>
      )}
      {email && (
        <div className='contact-row'>
          <a href={'mailto:' + email}>
            <Icon name='mail' size={20} />
            {email}
          </a>
          <button
            type='button'
            className='icon-button'
            onClick={copy}
            aria-label={zh ? '复制邮箱地址' : 'Copy email address'}
          >
            <Icon name={status === 'Copied' ? 'check' : 'copy'} />
          </button>
          <small role='status'>
            {zh && status
              ? status === 'Copied'
                ? '已复制'
                : '请选中邮箱地址后复制。'
              : status}
          </small>
        </div>
      )}
      {github && (
        <div className='contact-row'>
          <a href={github}>
            <Icon name='github' size={20} />
            GitHub <Icon name='arrow' size={15} />
          </a>
        </div>
      )}
      {location && (
        <div className='contact-row'>
          <Icon name='pin' size={20} />
          {location}
        </div>
      )}
    </div>
  )
}
