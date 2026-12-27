import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

// Inspect the actual HTML so that image-proxy rewrites, missing static paths and
// a JS-only math render all fail CI. Run after an offline production build.
const root = '.next/server/pages'
const series = JSON.parse(readFileSync('content/series.json', 'utf8'))
const stats = {}
for (const lang of ['en', 'zh']) {
  const zh = lang === 'zh'
  const read = (file) =>
    readFileSync(
      join(
        root,
        lang + (file.startsWith('index.') ? file.slice(5) : '/' + file)
      ),
      'utf8'
    )
  const local = (path) => (zh ? (path === '/' ? '/zh' : '/zh' + path) : path)
  const other = (path) => (zh ? path : path === '/' ? '/zh' : '/zh' + path)
  const archive = JSON.parse(readFileSync('content/archive.json', 'utf8'))
  const published = JSON.parse(readFileSync('content/published.json', 'utf8'))
  const { entries } = JSON.parse(read('index.json')).pageProps
  const paths = new Set([
    '/',
    '/blog',
    ...entries.map(({ slug }) => '/' + slug)
  ])
  const assets = new Set()
  const widgets = new Set([
    'efficient-llm-inference-episode-2',
    'fedavg-client-drift',
    'consensus-admm',
    'gumbel-softmax',
    'moe-routing',
    'mha-mqa-gqa',
    'multi-agent-coordination'
  ])
  for (const name of [
    'topics',
    'ai-infra',
    'kv-cache-management',
    'agent-infra',
    'industry-watch',
    'reading',
    ...series.map((g) => g.slug)
  ])
    assert(paths.has('/' + name), lang + ' missing ' + name)
  for (const item of series) {
    const guide = entries.find((p) => p.slug === item.slug)
    assert.equal(guide.track, item.track)
    assert.equal(guide.order, item.order)
    assert.equal(guide.group, 'Guide')
    assert.ok(!guide.originalOnly)
  }
  const industry = JSON.parse(read('industry-watch.json')).pageProps.reading
  assert(industry.length >= 1)
  for (const e of entries)
    if (e.group === 'Blog' || e.group === 'Guide')
      assert(!e.originalOnly, 'Missing translation for ' + e.slug)
  const directory = entries.filter(
    (e) => e.group === 'Blog' || e.slug === 'reading'
  )
  for (const item of directory)
    if (Object.hasOwn(published, item.slug))
      assert.equal(published[item.slug], item.id)
  const issues = JSON.parse(read('reading.json')).pageProps.reading
  assert(issues.length && issues.every((issue) => issue.papers.length))
  for (const issue of [...issues, ...industry])
    for (const paper of issue.papers) {
      assert(paper.label && paper.text && /^https?:\/\//.test(paper.url))
      if (zh) assert.match(paper.text, /[\u4e00-\u9fff]/)
      else assert.doesNotMatch(paper.text, /[\u4e00-\u9fff]/)
      assert(
        !/gemini\.google\.com|notebooklm\.google\.com|app\.notion\.com/i.test(
          paper.url
        )
      )
    }
  for (const [slug, issues] of [
    ['reading', JSON.parse(read('reading.json')).pageProps.reading],
    ['industry-watch', industry]
  ]) {
    const html = read(slug + '.html').split('<script id="__NEXT_DATA__"')[0]
    const href = local('/' + slug + '/feed')
    assert(html.includes('href="https://www.yonghaigong.top' + href + '"'))
    assert(html.includes('href="' + href + '"'))
    const anchors = new Set()
    for (const { anchor } of issues) {
      assert.match(anchor, /^issue-[0-9a-f]{12}$/)
      assert(!anchors.has(anchor))
      anchors.add(anchor)
      assert(html.includes('id="' + anchor + '"'))
      assert(html.includes('href="#' + anchor + '"'))
    }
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
    assert(html.includes('<html lang="' + lang + '"'), lang + ' ' + slug)
    assert(
      html.includes('hrefLang="en"') || html.includes('hreflang="en"'),
      'alternate en ' + slug
    )
    assert(
      html.includes('hrefLang="zh"') || html.includes('hreflang="zh"'),
      'alternate zh ' + slug
    )
    assert(
      html.includes('href="' + other(path) + '"'),
      lang + ' missing alternate URL ' + slug
    )
    assert(
      html.includes(
        'rel="canonical" href="https://www.yonghaigong.top' + local(path) + '"'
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
    if (
      series.some((g) => g.slug === slug) ||
      directory.some((p) => p.slug === slug)
    ) {
      const body = html.split('id="main"').at(-1).split('<footer')[0]
      if (zh) assert.match(body, /[\u4e00-\u9fff]/, slug + ' untranslated')
      else
        assert.doesNotMatch(
          body,
          /中文 · |<h[123][^>]*>中文</,
          slug + ' section leak'
        )
    }
    assert.doesNotMatch(
      html,
      /notebooklm\.google\.com|app\.notion\.com\/p\/|gemini\.google\.com|[a-zA-Z0-9_-]*\.notion\.site\//,
      slug + ' private link'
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
      if (url.startsWith('/')) {
        const normalized = zh ? url.replace(/^\/zh(?=\/|$)/, '') || '/' : url
        assert(
          url === other(path) ||
            ((paths.has(normalized) ||
              ['/feed', '/reading/feed', '/industry-watch/feed'].includes(
                normalized
              )) &&
              url === local(normalized)),
          lang + ' ' + slug + ' ' + url
        )
      }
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
  stats[lang] = { pages: paths.size, figures, widgets: widgets.size, equations }
  console.log(
    lang +
      ' ' +
      paths.size +
      ' pages, ' +
      figures +
      ' figures, ' +
      equations +
      ' typeset expressions. All internal links and section anchors resolve.'
  )
}
assert.equal(stats.en.pages, stats.zh.pages)
assert.equal(stats.en.figures, stats.zh.figures)
assert.equal(
  stats.en.equations,
  stats.zh.equations,
  'Equation counts differ between editions'
)
