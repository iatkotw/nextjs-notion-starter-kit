import type { Block, Decoration } from 'notion-types'

import translations from '../content/zh/legacy.json'

export function translatedParts(source: Decoration[]): Decoration[] {
  const keep: Decoration[] = []
  const key = source
    .map((part) => {
      if (!part[1]?.some((s) => s[0] === 'e' || s[0] === 'a' || s[0] === 'c'))
        return part[0]
      keep.push(part)
      return '@'
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
  if (!Object.hasOwn(translations, key)) return source
  const chunks = (translations[key] as string).split('@')
  if (chunks.length !== keep.length + 1) return source
  const result: Decoration[] = []
  for (const [i, text] of chunks.entries()) {
    if (text) result.push([text])
    if (keep[i]) result.push(keep[i])
  }
  return result
}

export function translatedArchive(blocks: Block[]) {
  return blocks.map((b) => {
    if (!b.properties || ['code', 'equation', 'page'].includes(b.type)) return b
    const properties = { ...b.properties }
    for (const [key, value] of Object.entries(b.properties))
      if (
        Array.isArray(value) &&
        (b.type === 'table_row' ||
          ['title', 'caption', 'alt_text'].includes(key))
      )
        properties[key] = translatedParts(value as Decoration[])
    return { ...b, properties } as Block
  })
}
