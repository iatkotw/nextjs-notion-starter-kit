import type { Entry } from './writing'

export function validSlug(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    (value === '' || /^[a-z\d][a-z\d-]{0,120}$/.test(value))
  )
}

// The browser receives source pointers only for already public entries.
// There is no Notion write endpoint. Notion itself enforces edit access.
export function sourceId(page: string, block?: string) {
  const id = page?.replaceAll('-', '')
  const anchor = block?.replaceAll('-', '')
  if (!/^[a-f0-9]{32}$/.test(id || '')) return ''
  return id + (anchor && /^[a-f0-9]{32}$/.test(anchor) ? '#' + anchor : '')
}

export function editLink(pointer: string) {
  return /^[a-f0-9]{32}(?:#[a-f0-9]{32})?$/.test(pointer || '')
    ? 'https://app.notion.com/p/' + pointer
    : ''
}

export type SourceIndex = Record<string, string>
type Edition = {
  home: string
  sections: string
  contact: string
  about: string
  notes: string
  fields: Record<string, string>
  items: Record<string, string>
}

export function sources(
  entries: Entry[],
  zh: boolean,
  edition: Edition,
  blog: string,
  watch: string,
  paths: string[]
): SourceIndex {
  const result: SourceIndex = {
    '': sourceId(edition.home),
    blog: sourceId(blog)
  }
  const { fields } = edition
  for (const field of [
    'navigation',
    'name',
    'bio',
    'research',
    'reading',
    'latest',
    'scene'
  ]) {
    result['@' + field] = sourceId(edition.home, fields[field])
  }
  for (const item of entries) {
    const slug = item.slug
    if (!validSlug(slug)) continue
    let pointer = ''
    if (item.group === 'Blog' || item.group === 'Guide')
      pointer = sourceId((zh && item.translationId) || item.id)
    else if (slug === 'reading') pointer = sourceId(item.id)
    else if (slug === 'industry-watch') pointer = sourceId(watch)
    else if (slug === 'about' || slug === 'contact' || slug === 'notes')
      pointer = sourceId(edition[slug])
    else if (slug === 'topics')
      pointer = sourceId(edition.sections, fields.topics)
    else if (Object.hasOwn(edition.items, slug))
      pointer = sourceId(edition.items[slug])
    if (paths.includes(slug)) {
      result['@' + slug] = sourceId(edition.home, fields[slug])
      if (!pointer) pointer = result['@' + slug]
    }
    if (pointer) result[slug] = pointer
  }
  result['@notes'] = sourceId(edition.sections, fields.notes)
  return result
}
