import * as React from 'react'
import Link from 'next/link'

import { github } from '@/lib/config'
import { type Entry, email } from '@/lib/writing'

import { Icon } from './Icons'
import { ContactLinks } from './Site'

const groups = ['Research', 'Courses', 'Commands'] as const

export function Notes({ entries }: { entries: Entry[] }) {
  return (
    <div className='wrap inside'>
      <h1>Notes</h1>
      <p className='lede'>
        My research notes, course material, and commands I use often.
      </p>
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
              {group}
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
  return (
    <div className='wrap inside personal'>
      <h1>About</h1>
      <p>
        Hello, I’m Yonghai Gong. I’m a PhD student at the{' '}
        <a href='https://en.ustc.edu.cn/'>
          University of Science and Technology of China
        </a>{' '}
        in Suzhou, China.
      </p>
      <p>
        My research interests include distributed optimization, federated
        learning, and LLM inference.
      </p>
      <p>
        I keep this site to share my <Link href='/notes'>learning notes</Link>{' '}
        and <Link href='/blog'>write about research</Link>. If you have a
        question about a post or are working on a related problem, I’d love to
        hear from you.
      </p>
      <ContactLinks />
      <section className='papers' aria-labelledby='papers'>
        <h2 id='papers'>Selected papers</h2>
        <a href='https://arxiv.org/abs/2612.39579'>
          <time dateTime='2026'>2026</time>
          <span>
            <strong>SluiceKV</strong>
            Coordinating KV Cache I/O and GPU Admission in LLM Serving
            <small>
              Zhuofan Zhao, Yang Xu, Hongli Xu and <b>Yonghai Gong</b> ·
              Preprint
            </small>
          </span>
          <Icon name='arrow' size={19} />
        </a>
        <a href='https://arxiv.org/abs/2204.03529'>
          <time dateTime='2022'>2022</time>
          <span>
            <strong>FedADMM</strong>A Robust Federated Deep Learning Framework
            with Adaptivity to System Heterogeneity
            <small>
              <b>Yonghai Gong</b>, Yichuan Li and Nikolaos M. Freris
            </small>
          </span>
          <Icon name='arrow' size={19} />
        </a>
      </section>
      <img
        className='scene'
        width={1774}
        height={887}
        src='/art/suzhou.webp'
        alt='Suzhou in blue ink'
      />
    </div>
  )
}

export function Contact() {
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
      <h1>Contact</h1>
      <p>The best way to get in touch with me is by email.</p>
      <div className='contact-row'>
        <a href={'mailto:' + email}>
          <Icon name='mail' size={20} />
          {email}
        </a>
        <button
          type='button'
          className='icon-button'
          onClick={copy}
          aria-label='Copy email address'
        >
          <Icon name={status === 'Copied' ? 'check' : 'copy'} />
        </button>
        <small role='status'>{status}</small>
      </div>
      <div className='contact-row'>
        <a href={'https://github.com/' + github}>
          <Icon name='github' size={20} />
          GitHub <Icon name='arrow' size={15} />
        </a>
      </div>
      <div className='contact-row'>
        <Icon name='pin' size={20} />
        Suzhou, China
      </div>
    </div>
  )
}
