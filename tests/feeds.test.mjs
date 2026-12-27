import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { issueFeed } from '../lib/issue-feed.ts'
import { parseReading } from '../lib/publication.ts'

test('A bilingual heading keeps its permalink after an editorial change', () => {
  const head = {
    id: '11111111-abcd-1234-5678-ab123456af01',
    type: 'sub_header',
    properties: { title: [['2026-12-27 · A | 甲']] }
  }
  const blocks = [
    head,
    {
      type: 'text',
      properties: { title: [['Example', [['a', 'https://example.org/paper']]]] }
    },
    { type: 'text', properties: { title: [['Summary']] } },
    { type: 'text', properties: { title: [['中文 · 概要']] } }
  ]
  const before = parseReading(blocks)[0]
  head.properties.title = [['2026-12-28 · B | 乙']]
  const after = parseReading(blocks)[0]
  assert.equal(before.anchor, 'issue-ab123456af01')
  assert.equal(after.anchor, before.anchor)
  assert.equal(after.zhTitle, '乙')
  assert.notEqual(after.title, before.title)
})
test('Each public collection has a single localized feed item and a direct link', () => {
  for (const [file, slug] of [
    ['reading', 'reading'],
    ['industry', 'industry-watch']
  ]) {
    const rows = JSON.parse(
      readFileSync(
        new URL('../content/' + file + '.json', import.meta.url),
        'utf8'
      )
    )
    for (const zh of [false, true]) {
      const url = 'https://www.yonghaigong.top' + (zh ? '/zh' : '') + '/' + slug
      const issues = rows.map((row) => ({
        ...row,
        title: zh ? row.zhTitle : row.title,
        intro: zh ? row.zhIntro : row.intro,
        papers: row.papers.map((p) => ({ ...p, text: zh ? p.zhText : p.text }))
      }))
      const xml = issueFeed({
        title: 'Test',
        description: 'Test',
        url,
        zh,
        issues
      })
      assert(xml.includes('href="' + url + '/feed"'))
      assert(
        xml.includes(
          '<language><![CDATA[' + (zh ? 'zh-CN' : 'en') + ']]></language>'
        )
      )
      assert.equal(xml.split('<item>').length - 1, issues.length)
      for (const row of issues) {
        assert(xml.includes('<link>' + url + '#' + row.anchor + '</link>'))
        assert(xml.includes(row.title))
        for (const p of row.papers) {
          assert(xml.includes('href="' + p.url + '"'))
          assert(xml.includes(p.text.slice(0, 10)))
        }
      }
    }
  }
})
test('Feed descriptions escape markup from public text and preserve source links', () => {
  const xml = issueFeed({
    title: 'Site',
    description: 'News',
    url: 'https://example.org/reading',
    zh: false,
    issues: [
      {
        anchor: 'issue-ab123456af01',
        date: '2026-01-01',
        title: 'Update',
        intro: 'Proof < 1',
        papers: [
          {
            url: 'https://example.org/p?a=1&b=2',
            label: 'A & B',
            text: '<img src=x> & <script>Example</script>'
          }
        ]
      }
    ]
  })
  assert(!xml.includes('<img src=x>'))
  assert(!xml.includes('<script>Example'))
  assert(xml.includes('&lt;script&gt;'))
  assert(xml.includes('Proof &lt; 1'))
  assert(xml.includes('href="https://example.org/p?a=1&amp;b=2"'))
})
