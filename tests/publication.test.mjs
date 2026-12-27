import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import {
  dayInChina,
  directPages,
  parseReading,
  postSlug,
  publicBlocks,
  publishedEntry,
  webUrl
} from '../lib/publication.ts'
import { findEntry, newArticles } from '../lib/writing.ts'

const item = (id, type, text = '', extra = {}) => ({
  id,
  type,
  alive: true,
  space_id: 'allowed',
  parent_table: 'block',
  parent_id: 'root',
  properties: { title: [[text]] },
  ...extra
})
const article = (ids, extra = {}) =>
  item('root', 'page', 'An editable title', {
    parent_id: 'directory',
    content: ids,
    created_time: Date.parse('2026-12-26T17:30:00Z'),
    ...extra
  })
const index = (...items) => new Map(items.map((b) => [b.id, b]))

test('Only actual direct, live children can enter the publication directory', () => {
  const root = item('directory', 'page', 'Site', {
    content: ['root', 'alias', 'other', 'trash', 'cross', 'missing', 'root']
  })
  const allowed = article(['body'])
  const blocks = index(
    allowed,
    item('alias', 'alias', 'Link', { parent_id: root.id }),
    item('other', 'page', 'Nested'),
    item('trash', 'page', 'Gone', { parent_id: root.id, alive: false }),
    item('cross', 'page', 'Other', { parent_id: root.id, space_id: 'foreign' })
  )
  assert.deepEqual(directPages(root, blocks), [allowed])
  root.content = []
  assert.deepEqual(directPages(root, blocks), [])
})
test('A title or date edit keeps the migrated route including its original Notion URL', () => {
  const p = article(['meta', 'abstract', 'body'])
  const intro = item('abstract', 'quote', 'Edited summary')
  const meta = item('meta', 'text', '2026-12-27 · Optimization')
  const records = index(intro, meta, item('body', 'text', 'first para'))
  const old = { slug: 'operator', id: 'abc-def', tags: ['Old'] }
  const result = publishedEntry(
    p,
    records,
    old,
    Date.parse('2026-12-26T17:00:00Z')
  )
  assert.deepEqual(
    [
      result.slug,
      result.title,
      result.description,
      result.date,
      result.subject
    ],
    [
      'operator',
      'An editable title',
      'Edited summary',
      '2026-12-27',
      'Optimization'
    ]
  )
  assert.equal(findEntry([result], 'abcdef'), result)
  assert.equal(findEntry([result], 'root'), result)
  assert.equal(dayInChina(Date.parse('2026-12-26T16:05Z')), '2026-12-27')
  assert.equal(
    publishedEntry(p, records, old, Date.parse('2026-12-26T15:59Z')),
    null
  )
  assert.equal(publishedEntry(article([]), records, old), null)
  assert.equal(
    publishedEntry(
      article(['body'], { properties: { title: [['[Draft] Hidden']] } }),
      records,
      old
    ),
    null
  )
})
test('New child pages need no Git change and remain addressable after a rename', () => {
  const id = '12345678-1111-2222-3333-9876543210ab'
  const root = article(['body'], { id })
  const body = item('body', 'text', 'What changed?', { parent_id: id })
  const entry = publishedEntry(root, index(body))
  assert.equal(entry.slug, 'an-editable-title-9876543210ab')
  assert.equal(entry.description, 'What changed?')
  assert.equal(entry.date, '2026-12-27')
  assert.equal(findEntry([entry], postSlug('旧标题', id)), entry)
})
test('Rendered content excludes sibling pages, references, comments and user metadata', () => {
  const root = article(
    ['body', 'alias', 'note', 'foreign', 'missing', 'body'],
    { created_by_id: 'sensitive', permissions: ['sensitive'] }
  )
  const body = item('body', 'text', '', {
    properties: {
      title: [
        [
          'Published',
          [
            ['b'],
            ['m', 'sensitive'],
            ['u', 'sensitive'],
            ['a', 'javascript:alert(1)']
          ]
        ]
      ],
      secret: [['sensitive']]
    },
    format: { space_id: 'sensitive', block_color: 'blue' }
  })
  const child = item('note', 'page', 'sensitive', { content: ['nested'] })
  const alias = item('alias', 'alias', 'sensitive')
  const nested = item('nested', 'text', 'sensitive', { parent_id: 'note' })
  const foreign = item('foreign', 'text', 'sensitive', { parent_id: 'another' })
  const clean = publicBlocks(
    root,
    index(root, body, child, alias, nested, foreign),
    'post'
  )
  assert.deepEqual(
    clean.map((i) => i.id),
    ['root', 'body']
  )
  assert.deepEqual(clean[0].content, ['body'])
  assert.deepEqual(clean[1].properties.title, [['Published', [['b']]]])
  assert.doesNotMatch(
    JSON.stringify(clean),
    /sensitive|javascript:|created_by|parent_id|permissions/
  )
  assert.equal(webUrl('https://someone:secret@example.org/'), '')
})
test('Imported LaTeX, native formulas, source code and the interactive anchor survive together', () => {
  const root = article(['inline', 'eq', 'code', 'widget'])
  const inline = item('inline', 'text', '', {
    properties: {
      title: [
        ['$n^2$', [['c']]],
        ['⁍', [['e', 'a+b']]]
      ]
    }
  })
  const eq = item('eq', 'text', '$$x = 2$$')
  const code = item('code', 'code', '$x$')
  const widget = item('widget', 'text', '', {
    properties: {
      title: [
        [
          'Try it',
          [['a', 'https://www.yonghaigong.top/consensus-admm#example']]
        ]
      ]
    }
  })
  const tree = index(root, inline, eq, code, widget)
  const blocks = publicBlocks(root, tree, 'consensus-admm')
  assert.deepEqual(
    blocks.map((b) => b.type),
    ['page', 'text', 'equation', 'code', 'button']
  )
  assert.deepEqual(blocks[1].properties.title, [
    ['⁍', [['e', 'n^2']]],
    ['⁍', [['e', 'a+b']]]
  ])
  assert.equal(blocks[2].properties.title[0][0], 'x = 2')
  assert.equal(blocks[3].properties.title[0][0], '$x$')
  assert.equal(publicBlocks(root, tree, 'unrelated').at(-1).type, 'text')
})
test('Reading groups dated sections, honors edits and skips duplicate or unsafe links', () => {
  const note = (text) => item('text', 'text', text)
  const link = (label, url) =>
    item('link', 'text', '', {
      properties: { title: [[label, [['a', url]]], [' · Author · 2026']] }
    })
  const url = 'https://arxiv.org/abs/2401.09670'
  const issues = parseReading([
    note('2026-12-20 · First'),
    note('Start here'),
    link('A', url),
    note('Check bandwidth.'),
    link('A', 'https://arxiv.org/pdf/2401.09670v2.pdf'),
    note('Copy'),
    link('private', 'https://gemini.google.com/notebook/not-public'),
    note('Private notes'),
    note('2026-12-27 · Next'),
    link('B', 'https://arxiv.org/abs/2305.13245'),
    note('Count heads.'),
    link('C', 'javascript:alert(1)')
  ])
  assert.deepEqual(
    issues.map((i) => i.title),
    ['Next', 'First']
  )
  assert.deepEqual(issues[1].papers, [
    { label: 'A', text: 'Check bandwidth.', url, by: 'Author · 2026' }
  ])
  assert.equal(issues[0].papers.length, 1)
})
test('The migration binds each old public blog URL once, with a separate reading page', () => {
  const read = (f) =>
    JSON.parse(
      readFileSync(
        new URL('../content/' + f + '.json', import.meta.url),
        'utf8'
      )
    )
  const published = read('published')
  const articles = [
    ...newArticles,
    ...Object.values(read('archive')).filter((p) => p.group === 'Blog')
  ]
  const keys = Object.keys(published)
  assert.deepEqual(
    keys.sort(),
    [...articles.map((p) => p.slug), 'reading'].sort()
  )
  assert.equal(new Set(Object.values(published)).size, keys.length)
  assert.ok(Object.values(published).every((id) => /^[a-f0-9-]{36}$/.test(id)))
})
