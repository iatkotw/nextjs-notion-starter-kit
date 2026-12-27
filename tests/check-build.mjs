import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

// Inspect the actual HTML so that image-proxy rewrites, missing static paths and
// a JS-only math render all fail CI. Run after an offline production build.
const root = '.next/server/pages'
const read = (file) => readFileSync(join(root, file), 'utf8')
const archive = JSON.parse(readFileSync('content/archive.json', 'utf8'))
const published = JSON.parse(readFileSync('content/published.json', 'utf8'))
const { entries } = JSON.parse(read('index.json')).pageProps
const paths = new Set(['/', '/blog', ...entries.map(({ slug }) => '/' + slug)])
const assets = new Set()
const widgets = new Set([
  'efficient-llm-inference-episode-2',
  'fedavg-client-drift',
  'consensus-admm',
  'gumbel-softmax'
])
const directory = entries.filter(
  (e) => e.group === 'Blog' || e.slug === 'reading'
)
for (const item of directory)
  if (Object.hasOwn(published, item.slug))
    assert.equal(published[item.slug], item.id)
const issues = JSON.parse(read('reading.json')).pageProps.reading
assert(issues.length && issues.every((issue) => issue.papers.length))
for (const issue of issues)
  for (const paper of issue.papers) {
    assert(paper.label && paper.text && /^https?:\/\//.test(paper.url))
    assert(
      !/gemini\.google\.com|notebooklm\.google\.com|app\.notion\.com/i.test(
        paper.url
      )
    )
  }
let equations = 0
let figures = 0
const expectedImages = Object.values(archive)
  .flatMap((p) => p.blocks)
  .filter((b) => b.type === 'image')
  .map((b) => b.properties.source[0][0])
for (const name of Object.keys(archive)) assert(paths.has('/' + name), name)
for (const path of paths) {
  const slug = path.slice(1) || 'index'
  const html = read(slug + '.html').split('<script id="__NEXT_DATA__"')[0]
  assert(
    html.includes(
      'rel="canonical" href="https://www.yonghaigong.top' + path + '"'
    ),
    slug
  )
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, slug + ' page title')
  assert.equal(
    (html.match(/<main[ >]/g) || []).length,
    1,
    slug + ' main landmark'
  )
  assert(!html.includes('katex-error'), slug + ' has invalid math')
  assert(!html.includes('>Todo<'), slug + ' still contains a placeholder')
  assert(
    !html.includes('app.notion.com/image/%2Ffigures'),
    slug + ' proxies a local image'
  )
  const rendered = JSON.parse(read(slug + '.json')).pageProps
  assert.doesNotMatch(
    JSON.stringify(rendered),
    /"(?:created_by_id|last_edited_by_id|permissions|notion_user|space_id|signed_urls)"\s*:/,
    slug + ' has unfiltered fields'
  )
  if (widgets.has(slug))
    assert.equal(
      (html.match(/id="example"/g) || []).length,
      1,
      slug + ' needs one local exercise'
    )
  const count = (html.match(/class="katex"/g) || []).length
  equations += count
  const blocks = archive[slug]?.blocks || []
  assert(
    count >= blocks.filter((b) => b.type === 'equation').length,
    slug + ' missing equations'
  )
  for (const [, url] of html.matchAll(/<a\s[^>]*href="([^"]+)"/g)) {
    if (url.startsWith('#'))
      assert(html.includes('id="' + url.slice(1) + '"'), slug + ' ' + url)
    if (url.startsWith('/'))
      assert(paths.has(url) || url === '/feed', slug + ' ' + url)
  }
  for (const [, src] of html.matchAll(/<img[^>]*src="([^"]+)"/g)) {
    assert(
      src.startsWith('/') && existsSync(join('public', src)),
      slug + ' ' + src
    )
    if (src.startsWith('/figures/')) figures++
    assets.add(src)
  }
}
for (const file of expectedImages)
  assert(assets.has(file), file + ' missing from HTML')
assert.equal(figures, expectedImages.length)
console.log(
  paths.size +
    ' pages, ' +
    figures +
    ' figures, ' +
    equations +
    ' typeset expressions. All internal links and section anchors resolve.'
)
