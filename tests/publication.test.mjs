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
  const entry = publishedEntry(
    root,
    index(body),
    undefined,
    Date.parse('2026-12-27T00:00Z')
  )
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

test('Guides separate language-specific metadata, nested paragraphs and examples', () => {
  const en = item('en', 'text', 'Check the shape', { content: ['detail'] })
  const detail = item('detail', 'bulleted_list', 'English detail', {
    parent_id: 'en'
  })
  const zh = item('zh', 'text', '核对张量形状')
  const head = item('heading', 'header', '中文')
  const meta = [
    item('date', 'text', '2026-01-01 · AI Infra'),
    item('summary', 'quote', 'Intro'),
    item('title', 'text', '中文 · 课程'),
    item('intro', 'quote', '介绍')
  ]
  const widget = (id) =>
    item(id, 'text', '', {
      properties: {
        title: [
          [
            'Example',
            [['a', 'https://www.yonghaigong.top/mha-mqa-gqa#example']]
          ]
        ]
      }
    })
  const body = [...meta, en, widget('enWidget'), head, zh, widget('zhWidget')]
  const root = article(body.map((b) => b.id))
  const tree = index(root, detail, ...body)
  const entry = publishedEntry(
    root,
    tree,
    undefined,
    Date.parse('2026-03-01T15:00Z')
  )
  assert.equal(entry.zhTitle, '课程')
  assert.equal(entry.zhDescription, '介绍')
  assert.equal(entry.description, 'Intro')
  const english = publicBlocks(root, tree, 'mha-mqa-gqa')
  const chinese = publicBlocks(root, tree, 'mha-mqa-gqa', true)
  assert.deepEqual(
    english.map((b) => b.id),
    ['root', 'en', 'detail', 'enWidget']
  )
  assert.deepEqual(
    chinese.map((b) => b.id),
    ['root', 'zh', 'zhWidget']
  )
  assert.equal(chinese.at(-1).type, 'button')
  tree.delete('heading')
  assert.throws(
    () => publicBlocks(root, tree, 'mha-mqa-gqa'),
    /Missing Chinese/
  )
})

test('A weekly collection preserves both annotations and discards notebook references', () => {
  const note = (s) => item('t', 'text', s)
  const link = (url) =>
    item('l', 'text', '', {
      properties: { title: [['Paper', [['a', url]]], [' · Authors']] }
    })
  const issue = parseReading([
    note('2026-12-20 · Two links | 两篇论文'),
    note('Context'),
    note('中文 · 背景'),
    link('https://gemini.google.com/notebook/hidden'),
    note('Blocked annotation before the first paper'),
    note('中文 · 不可出现'),
    link('https://arxiv.org/abs/2305.13245'),
    note('Score'),
    note('中文 · 评分'),
    link('https://notebooklm.google.com/notebook/hidden'),
    note('Not a source'),
    note('中文 · 不可出现')
  ])[0]
  assert.deepEqual(
    [issue.title, issue.zhTitle, issue.intro, issue.zhIntro],
    ['Two links', '两篇论文', 'Context', '背景']
  )
  assert.equal(issue.papers.length, 1)
  assert.equal(issue.papers[0].text, 'Score')
  assert.equal(issue.papers[0].zhText, '评分')
  assert.doesNotMatch(JSON.stringify(issue), /hidden|不可出现|Not a source/)
  for (const host of [
    'app.notion.com',
    'notion.so',
    'example.notion.site',
    'gemini.google.com',
    'drive.google.com',
    'localhost'
  ])
    assert.equal(webUrl('https://' + host + '/private'), '')
})

test('A bare workspace link is removed from display text and metadata', () => {
  const url = 'https://app.notion.com/p/confidential'
  const root = article(['intro', 'second'])
  const intro = item('intro', 'text', 'Read the paper. ' + url)
  const second = item('second', 'text', '', {
    properties: { title: [[url, [['a', url]]], ['Continue reading.']] }
  })
  const blocks = index(root, intro, second)
  const entry = publishedEntry(
    root,
    blocks,
    undefined,
    Date.parse('2026-12-27T15:00Z')
  )
  const body = publicBlocks(root, blocks, 'demo')
  assert.equal(entry.description, 'Read the paper.')
  assert.doesNotMatch(JSON.stringify(body), /confidential|notion\.com/)
  assert.match(JSON.stringify(body), /Continue reading\./)
})

test('Newest same-day issue appears first and blocked annotations stay out of its introduction', () => {
  const line = (s) => item('p', 'text', s)
  const issues = parseReading([
    line('2026-12-27 · First | 首期'),
    line('https://arxiv.org/abs/2310.07240'),
    line('Summary A'),
    line('2026-12-27 · Second | 第二期'),
    line('https://drive.google.com/file/d/hidden'),
    line('Blocked paragraph'),
    line('中文 · 被过滤的段落'),
    line('https://arxiv.org/pdf/2310.07240v1.pdf'),
    line('Duplicate source'),
    line('https://arxiv.org/abs/2305.13245'),
    line('Summary B'),
    line('中文 · 第二篇')
  ])
  assert.deepEqual(
    issues.map((i) => i.title),
    ['Second', 'First']
  )
  assert.equal(issues[0].intro, '')
  assert.equal(issues[0].zhIntro, undefined)
  assert.equal(issues[0].papers[0].zhText, '第二篇')
  assert.doesNotMatch(JSON.stringify(issues), /Blocked|过滤|Duplicate|hidden/)
})
