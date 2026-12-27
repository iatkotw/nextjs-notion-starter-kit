import { type SourceIndex, editLink, sourceId, validSlug } from './preview'
import { siteOrigin } from './publication'

export type Destination = { slug: string; zh: boolean; hash?: string }

function readTarget(
  link: HTMLAnchorElement,
  current: Destination
): Destination | null {
  const url = new URL(link.href)
  if (url.origin !== location.origin && url.origin !== siteOrigin) return null
  if (link.closest('.languages')) return { ...current, zh: link.lang === 'zh' }
  const zh = /^\/zh(?:\/|$)/.test(url.pathname)
  const slug = url.pathname.replace(/^\/zh(?=\/|$)/, '').replace(/^\//, '')
  if (!validSlug(slug)) return null
  return { slug, zh, hash: url.hash }
}

// Attach editing affordances only to a same-origin preview frame. Ordinary
// site visitors never receive event handlers or a write-capable client.
export function bindFrame(
  doc: Document,
  targets: SourceIndex,
  route: Destination,
  pick: boolean,
  visit: (dest: Destination) => void
) {
  const open = (href: string) =>
    window.open(href, '_blank', 'noopener,noreferrer')
  const primary = targets[route.slug]
  const show = (selector: string, key: string) => {
    if (!editLink(targets[key])) return
    doc.querySelectorAll<HTMLElement>(selector).forEach((node) => {
      node.dataset.source = targets[key]
    })
  }
  if (pick) {
    show('.nav', '@navigation')
    show('#name', '@name')
    show('.intro p', '@bio')
    show('.hero .scene', '@scene')
    show('.contact-links, .contact-row', 'contact')
    show('#topics', '@research')
    show('#recent', '@latest')
    show('.reading-preview', 'reading')
    show('.reading-label', '@reading')
    show(
      '.reading-issue, .reading-head, .personal, .reading-content',
      route.slug
    )
    show('.subjects > h1, .subjects > .lede', 'topics')
    show(
      '.inside:has(.notebooks) > h1, .inside:has(.notebooks) > .lede',
      '@notes'
    )
    show('.track-heading', '@' + route.slug)
    doc
      .querySelectorAll<HTMLAnchorElement>(
        '.topic-card,.subject-title,.chapters a,.subject-list li a,.post-list a,.feature,.notebooks a,.next-read,.related a'
      )
      .forEach((a) => {
        const dest = readTarget(a, route)
        if (!dest) return
        const key =
          (a.matches('.topic-card, .subject-title') ? '@' : '') + dest.slug
        if (editLink(targets[key])) a.dataset.source = targets[key]
      })
    if (primary) {
      doc
        .querySelectorAll<HTMLElement>(
          '.reading-content [class*="notion-block-"]'
        )
        .forEach((node) => {
          const id = node.className.match?.(
            /(?:^|\s)notion-block-([a-f0-9-]{32,36})(?:\s|$)/
          )?.[1]
          if (id) node.dataset.source = sourceId(primary.split('#')[0], id)
        })
    }
  }
  let hovered: HTMLElement
  function over(e: MouseEvent) {
    const area = (e.target as Element)?.closest?.<HTMLElement>('[data-source]')
    if (hovered === area) return
    hovered?.removeAttribute('data-pick')
    hovered = area
    if (area) area.dataset.pick = 'true'
  }
  function click(e: MouseEvent) {
    const node = e.target as Element
    const link = node?.closest?.<HTMLAnchorElement>('a[href]')
    const hit = pick && node?.closest?.<HTMLElement>('[data-source]')
    const editor = hit && editLink(hit.dataset.source)
    if (!editor && !link) return
    if (editor) {
      e.preventDefault()
      e.stopPropagation()
      open(editor)
      return
    }
    const raw = link.getAttribute('href')
    if (
      raw?.startsWith('#') ||
      !raw ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.altKey
    )
      return
    const dest = readTarget(link, route)
    e.preventDefault()
    e.stopPropagation()
    if (dest && Object.hasOwn(targets, dest.slug)) {
      visit(dest)
      return
    }
    if (/^https?:|^mailto:/.test(link.href)) open(link.href)
  }
  doc.addEventListener('click', click, true)
  if (pick) doc.addEventListener('mouseover', over, true)
  return () => {
    doc.removeEventListener('click', click, true)
    doc.removeEventListener('mouseover', over, true)
    hovered?.removeAttribute('data-pick')
    doc
      .querySelectorAll('[data-source]')
      .forEach((node) => node.removeAttribute('data-source'))
  }
}
