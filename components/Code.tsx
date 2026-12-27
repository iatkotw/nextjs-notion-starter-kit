import { useEffect, useState } from 'react'

import type { CodeBlock } from 'notion-types'
import { getTextContent } from 'notion-utils'

import { useChinese } from '@/lib/locale'

import { Icon } from './Icons'

async function highlight(source: string, language: string) {
  const { default: Prism } = await import('prismjs')
  if (language === 'bash') await import('prismjs/components/prism-bash.js')
  if (language === 'python') await import('prismjs/components/prism-python.js')
  if (language === 'cpp') {
    await import('prismjs/components/prism-c.js')
    await import('prismjs/components/prism-cpp.js')
  }
  if (language === 'markdown')
    await import('prismjs/components/prism-markdown.js')
  if (language === 'yaml') await import('prismjs/components/prism-yaml.js')
  const grammar = Prism.languages[language]
  return grammar && typeof grammar === 'object'
    ? Prism.highlight(source, grammar, language)
    : ''
}

// Start with the same plain code on the server and client. Load the grammar
// after hydration and let React update this block, without a document-wide scan.
export function Code({ block }: { block: CodeBlock }) {
  const zh = useChinese()
  const source = getTextContent(block.properties?.title)
  const name = getTextContent(block.properties?.language) || 'Text'
  const caption = getTextContent(block.properties?.caption)
  const [html, setHtml] = useState('')
  const [status, setStatus] = useState('Copy')
  useEffect(() => {
    const language = name
      .toLowerCase()
      .replace(/^shell$/, 'bash')
      .replace(/^c\+\+$/, 'cpp')
    let active = true
    setHtml('')
    highlight(source, language)
      .then((markup) => {
        if (active) setHtml(markup)
      })
      .catch(() => {}) // Keep the selectable plain text if the optional grammar fails.
    return () => {
      active = false
    }
  }, [source, name])
  useEffect(() => {
    if (status === 'Copy') return
    const timer = window.setTimeout(() => setStatus('Copy'), 2000)
    return () => window.clearTimeout(timer)
  }, [status])
  async function copy() {
    try {
      await navigator.clipboard.writeText(source)
      setStatus('Copied')
    } catch {
      setStatus('Select code to copy')
    }
  }
  return (
    <figure className='snippet'>
      <div className='snippet-bar'>
        <span>{name}</span>
        <button type='button' onClick={copy} aria-live='polite'>
          <Icon name={status === 'Copied' ? 'check' : 'copy'} size={14} />
          {zh
            ? status === 'Copy'
              ? '复制'
              : status === 'Copied'
              ? '已复制'
              : '请选中代码后复制'
            : status}
        </button>
      </div>
      <pre tabIndex={0} aria-label={name + (zh ? ' 代码' : ' code')}>
        {html ? (
          <code dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <code>{source}</code>
        )}
      </pre>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
