import * as React from 'react'
import Link from 'next/link'

import { github } from '@/lib/config'
import { label, useChinese } from '@/lib/locale'
import { type Entry, email } from '@/lib/writing'

import { Icon } from './Icons'
import { ContactLinks } from './Site'

const groups = ['Research', 'Courses', 'Commands'] as const

export function Notes({ entries }: { entries: Entry[] }) {
  const zh = useChinese()
  return (
    <div className='wrap inside'>
      <h1>{zh ? '笔记' : 'Notes'}</h1>
      <p className='lede'>
        {zh
          ? '研究笔记、课程资料与常用命令。'
          : 'Research notes, course material and commands I use often.'}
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
  return (
    <div className='wrap inside personal'>
      <h1>{zh ? '关于' : 'About'}</h1>
      {zh ? (
        <>
          <p>
            你好，我是 Yonghai Gong，在苏州就读于
            <a href='https://www.ustc.edu.cn/'>中国科学技术大学</a>
            ，目前是一名博士生。
          </p>
          <p>
            我的研究聚焦于大语言模型的{' '}
            <Link href='/kv-cache-management'>KV 缓存管理</Link>
            。我也关注联邦学习与分布式优化。
          </p>
          <p>
            这里整理了我的<Link href='/topics'>专题文章</Link>、
            <Link href='/blog'>博客</Link>和<Link href='/notes'>学习笔记</Link>
            。欢迎就文章内容或相关研究与我交流。
          </p>
        </>
      ) : (
        <>
          <p>
            Hello, I’m Yonghai Gong. I’m a PhD student at the{' '}
            <a href='https://en.ustc.edu.cn/'>
              University of Science and Technology of China
            </a>{' '}
            in Suzhou, China.
          </p>
          <p>
            I study <Link href='/kv-cache-management'>KV cache management</Link>{' '}
            for large language models. My other interests include federated
            learning and distributed optimization.
          </p>
          <p>
            I keep this site to share my{' '}
            <Link href='/notes'>learning notes</Link> and{' '}
            <Link href='/blog'>write about research</Link>. If you have a
            question about a post or are working on a related problem, I’d love
            to hear from you.
          </p>
        </>
      )}
      <ContactLinks />
      <section className='papers' aria-labelledby='papers'>
        <h2 id='papers'>{zh ? '精选论文' : 'Selected papers'}</h2>
        <a href='https://arxiv.org/abs/2612.39579'>
          <time dateTime='2026'>2026</time>
          <span>
            <strong>SluiceKV</strong>
            Coordinating KV Cache I/O and GPU Admission in LLM Serving
            <small>
              Zhuofan Zhao, Yang Xu, Hongli Xu and <b>Yonghai Gong</b> ·
              {zh ? '预印本' : 'Preprint'}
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
        alt={zh ? '蓝色水墨苏州' : 'Suzhou in blue ink'}
      />
    </div>
  )
}

export function Contact() {
  const zh = useChinese()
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
      <p>
        {zh
          ? '欢迎通过电子邮件与我联系。'
          : 'The best way to get in touch with me is by email.'}
      </p>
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
      <div className='contact-row'>
        <a href={'https://github.com/' + github}>
          <Icon name='github' size={20} />
          GitHub <Icon name='arrow' size={15} />
        </a>
      </div>
      <div className='contact-row'>
        <Icon name='pin' size={20} />
        {zh ? '中国苏州' : 'Suzhou, China'}
      </div>
    </div>
  )
}
