import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { appearance } from '../lib/appearance.ts'
import { editLink, sourceId, sources, validSlug } from '../lib/preview.ts'
import { publicBlocks } from '../lib/publication.ts'
import { publicRead } from '../lib/read-timeout.ts'

const site = JSON.parse(readFileSync('content/website.json', 'utf8'))
const sample = JSON.parse(readFileSync('content/appearance.json', 'utf8'))
const paths = [
  'kv-cache-management',
  'ai-infra',
  'agent-infra',
  'industry-watch'
]
const line = (id, text, type = 'text', styles = []) => ({
  id,
  type,
  properties: { title: [[text, styles]] }
})
const empty = { home: [], about: [], sections: [], contact: [] }
const copy = (partial) =>
  appearance(site.en.fields, { ...empty, ...partial }, paths)

test('Visual sources are distinct from one another and paired in both languages', () => {
  const ids = []
  for (const lang of ['en', 'zh']) {
    const { items, fields, ...top } = site[lang]
    assert.equal(Object.keys(items).length, 12)
    assert.deepEqual(
      Object.keys(items).sort(),
      Object.keys(site.en.items).sort()
    )
    ids.push(
      ...Object.values(top),
      ...Object.values(items),
      ...Object.values(fields)
    )
    for (const slug of paths) {
      assert(fields[slug] && fields[slug + '-description'])
      assert(
        sample[lang].sections[slug].title &&
          sample[lang].sections[slug].description
      )
    }
  }
  for (const id of ids) assert.match(id, /^[0-9a-f-]{36}$/)
  assert.equal(ids.length, new Set(ids).size)
})

test('Moving a block or inserting unrelated text cannot misassign a homepage field', () => {
  const f = site.en.fields
  const home = [
    line('ignore', 'Extra'),
    line(f.bio, 'My new intro'),
    line(f.name, 'Reader', 'header'),
    line(f['ai-infra'], 'Infrastructure', 'sub_sub_header')
  ]
  const result = copy({ home })
  assert.equal(result.name, 'Reader')
  assert.equal(result.bio[0].text, 'My new intro')
  assert.equal(result.sections['ai-infra'].title, 'Infrastructure')
  assert.deepEqual(result, copy({ home: home.slice().reverse() }))
  assert.doesNotMatch(JSON.stringify(result), /Extra/)
  assert.equal(copy({ contact: home }).name, '')
  assert.equal(copy({}).bio.length, 0)
})

test('Public profile rendering omits unrelated blocks and unsafe links', () => {
  const f = site.en.fields
  const root = {
    id: 'public',
    type: 'page',
    alive: true,
    content: [f.bio, f.name, 'child']
  }
  const blocks = [
    line(f.name, 'Profile'),
    line(f.bio, 'My work', 'text', [['a', 'https://app.notion.com/p/private']]),
    line('child', 'Hidden', 'page')
  ]
  const data = publicBlocks(
    root,
    new Map(
      blocks.map((b) => [
        b.id,
        { ...b, alive: true, parent_table: 'block', parent_id: root.id }
      ])
    ),
    'home'
  )
  const result = copy({
    home: data,
    contact: [
      line(f.email, 'user@domain.tld?subject=test'),
      line(f.github, 'https://github.com.example.org/test')
    ]
  })
  assert.deepEqual(result.bio, [{ text: 'My work' }])
  assert.equal(result.contact.email, '')
  assert.equal(result.contact.github, '')
  assert.doesNotMatch(JSON.stringify(result), /Hidden|private|notion\.com/)
})

test('Selected papers accept linked headings and two following paragraphs in order', () => {
  const start = [
    line('top', 'About', 'page'),
    line('p', 'Introduction'),
    line('h', 'Selected papers', 'sub_header')
  ]
  const paper = [
    line('paper', '2026 · Title', 'sub_sub_header', [
      ['a', 'https://arxiv.org/abs/2305.13245']
    ]),
    line('title', 'Full title'),
    line('who', 'Authors')
  ]
  assert.equal(
    copy({ about: [...start, ...paper] }).about.papers[0].short,
    'Title'
  )
  assert.equal(
    copy({ about: [...start, ...paper.slice(0, 2)] }).about.papers.length,
    0
  )
})

test('The preview only constructs a Notion URL for a valid page or block pointer', () => {
  const { home, fields } = site.en
  const id = home.replaceAll('-', '')
  assert.equal(
    editLink(sourceId(home, fields.bio)),
    'https://app.notion.com/p/' + id + '#' + fields.bio.replaceAll('-', '')
  )
  assert.equal(editLink('javascript:0'), '')
  assert.equal(editLink(id + '?next=other'), '')
  assert.equal(sourceId('https://example.org'), '')
  for (const illegal of [
    '../../private',
    '/blog',
    'http://example.org',
    'article?secret',
    'a b',
    [],
    null
  ])
    assert.equal(validSlug(illegal), false)
  for (const slug of ['', 'blog', 'kv-cache-management', 'new-deadbeef1234'])
    assert(validSlug(slug))
})

test('Preview targets follow the chosen language and ignore legacy page ids', () => {
  const posts = [
    {
      slug: 'published',
      id: site.en.home,
      translationId: site.zh.home,
      group: 'Blog'
    },
    { slug: 'about', group: 'Pages', id: 'legacy' },
    { slug: 'game-theory', group: 'Courses', id: 'legacy' },
    { slug: 'other', group: 'Pages', id: 'legacy' },
    { slug: 'industry-watch', group: 'Pages' }
  ]
  for (const lang of ['en', 'zh']) {
    const edition = site[lang]
    const index = sources(
      posts,
      lang === 'zh',
      edition,
      site.id,
      site.en.sections,
      paths
    )
    assert.equal(index.published, sourceId(edition.home))
    assert.equal(index['game-theory'], sourceId(edition.items['game-theory']))
    assert.equal(index.about, sourceId(edition.about))
    assert.equal(index.other, undefined)
    assert.equal(
      index['@industry-watch'],
      sourceId(edition.home, edition.fields['industry-watch'])
    )
    assert.equal(index['industry-watch'], sourceId(site.en.sections))
  }
})

test('A timed out public read is retried once, without retrying a withdrawal or access loss', async () => {
  let attempts = 0
  const failure = new Error('Read failed', {
    cause: new DOMException('timeout', 'TimeoutError')
  })
  const result = await publicRead(async () => {
    if (!attempts++) throw failure
    return 'complete'
  })
  assert.equal(attempts, 2)
  assert.equal(result, 'complete')
  attempts = 0
  await assert.rejects(
    publicRead(async () => {
      attempts++
      throw failure
    })
  )
  assert.equal(attempts, 2)
  attempts = 0
  await assert.rejects(
    publicRead(async () => {
      attempts++
      throw new Error('Forbidden')
    })
  )
  assert.equal(attempts, 1)
  assert.equal(await publicRead(async () => null), null)
})

test('Replacing a hero image keeps the local artwork fast and omits signed links', () => {
  const image = (source) =>
    copy({
      home: [
        {
          id: site.en.fields.scene,
          type: 'image',
          properties: { source: [[source]] }
        }
      ]
    })
  assert.equal(
    image('https://www.yonghaigong.top/art/suzhou.webp').scene,
    '/art/suzhou.webp'
  )
  assert.equal(
    image('https://assets.example.org/illustration.webp').scene,
    'https://assets.example.org/illustration.webp'
  )
  assert.equal(image('https://assets.example.org/file?token=private').scene, '')
  assert.match(
    image('attachment:' + site.en.home + ':graphic.png').scene,
    /^https:\/\/app.notion.com\/image\/.+table=block/
  )
})
