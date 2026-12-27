# Yonghai Gong

[Home](https://www.yonghaigong.top/) · [中文](https://www.yonghaigong.top/zh) · [Blog](https://www.yonghaigong.top/blog) · [Reading](https://www.yonghaigong.top/reading) · [Notes](https://www.yonghaigong.top/notes) · [RSS](https://www.yonghaigong.top/feed) · [中文 RSS](https://www.yonghaigong.top/zh/feed)

English is the default on unprefixed URLs. The **EN / 中文** switch opens the same page in the other language. A deliberate choice is remembered in that browser for the next visit to the home page. Explicit article links keep their language. Each edition has its own canonical URL, language links and feed.

## Research and learning

- [KV Cache Management](https://www.yonghaigong.top/kv-cache-management) covers MHA, MQA, GQA, MLA, block allocation, prefix reuse and eviction.
- [AI Infra Fundamentals](https://www.yonghaigong.top/ai-infra) covers decoder shapes, MoE routing, training memory, prefill and decoding.
- [Agent Infra](https://www.yonghaigong.top/agent-infra) follows a citation check from a tool loop through a harness, coordination and evaluation.
- [Industry Watch](https://www.yonghaigong.top/industry-watch) links to original announcements and engineering reports. [Reading](https://www.yonghaigong.top/reading) pairs research questions with papers.

Reading and Industry Watch have separate subscriptions. Each link in the feed opens the dated section in the selected language. Edit the original heading block to keep its link stable.

| Section | English | 中文 |
| --- | --- | --- |
| Reading | [RSS](https://www.yonghaigong.top/reading/feed) | [导读订阅](https://www.yonghaigong.top/zh/reading/feed) |
| Industry Watch | [RSS](https://www.yonghaigong.top/industry-watch/feed) | [前沿订阅](https://www.yonghaigong.top/zh/industry-watch/feed) |

## Editing in Notion

**Anything inside [网站发布](https://app.notion.com/p/443ad269520a802ebb8ce9ebc58497b1) can be public on Notion as soon as it is placed there.** Keep drafts, private research, personal notes, attachments and internal links outside this tree. Check both editions before moving a finished article in. A future date or a draft label cannot make a public Notion page private.

| Content | Edit here |
| --- | --- |
| Published English posts | The original direct child of [网站发布](https://app.notion.com/p/443ad269520a802ebb8ce9ebc58497b1) |
| Their Chinese translations | The matching page in [Chinese editions](https://app.notion.com/p/443ad269520a81128ddeeeffe8d3509e) |
| Guides in both languages | The corresponding track in [Knowledge](https://app.notion.com/p/443ad269520a803fb9f0e5898386bf59) |
| Paper collections | [Reading](https://app.notion.com/p/443ad269520a81c69f01e81298e07f75) |
| Official releases | [Industry watch](https://app.notion.com/p/443ad269520a816ea2def3fbfcc80d72) |
| Homepage, navigation, topic titles and descriptions | [English](https://app.notion.com/p/443ad269520a8100bddedb8d388d399f) · [中文](https://app.notion.com/p/443ad269520a812b8b62fd1333d61bab) |
| Introduction and selected publications | [English](https://app.notion.com/p/443ad269520a81e8836fde48c3194851) · [中文](https://app.notion.com/p/443ad269520a81b3929be03cb78a2ab2) |
| Email, GitHub and location | [English](https://app.notion.com/p/443ad269520a81968f05e0749f1f341a) · [中文](https://app.notion.com/p/443ad269520a81b9a7eee97c6e4b6afb) |
| Introductions to Topics and Notes | [English](https://app.notion.com/p/443ad269520a81078bb6cdeffc2ea19d) · [中文](https://app.notion.com/p/443ad269520a81859239d7b8e7919743) |
| Study notes | [English](https://app.notion.com/p/443ad269520a81d897c7d4e2f8b84654) · [中文](https://app.notion.com/p/443ad269520a81ae8f10f91154fbf107) |
| Layout, topic illustrations, interactive examples and route bindings | This repository |

Edit existing pages in place. Their identifiers keep the original links working. The two editions are independently editable. The site displays translations supplied by the editor. New English-only posts are marked as such on the Chinese site.

### Previewing changes in Notion

Use the [English preview](https://www.yonghaigong.top/preview) or [中文预览](https://www.yonghaigong.top/zh/preview) on its own or inside a private Notion embed. You can browse the actual site components at desktop and phone widths. **Pick to edit** opens the source of a highlighted section. **Edit in Notion** opens the current page or its editorial folder. Only people with existing Notion editing rights can change the source.

Use **Refresh** after Notion saves. It requests a new public read, with a short interval to combine repeated clicks. The published site refreshes separately. The preview is read-only and accessible to anyone with its URL. It does not load private drafts.

- Edit the homepage text, heading, navigation labels and topic cards in their existing blocks. Preserve links on navigation labels. Replace the existing image block to change the homepage illustration. Prefer a wide image with a 2-to-1 aspect ratio.
- The Contact page supplies the email address, GitHub URL and city shown throughout that language edition. Change the displayed values in their original blocks. The homepage reading highlight and latest posts come from Reading and Blog.
- On About, introductory paragraphs come before the first heading. Each publication has a third-level heading with a year and a linked short name, followed by one paragraph for the full title and another for the authors.
- Keep each study note under its assigned language folder. Rename an existing note in place. Adding more study notes or replacing a bound block with a new one requires a mapping in [website.json](content/website.json).

### 在 Notion 中发文

原有博客的中英文分别在上表前两处维护。专题文章的双语正文在同一页里，中间用一个单独的标题块 `中文` 分隔。保留这个分隔标题和算例链接。新增专题或章节需要更新仓库里的目录映射。

新博客先在私有区写好，确认两种语言都可以公开后，将文章移动到「网站发布」的第一层。网页会自动发现。按以下顺序填写，每一项用单独的块。

1. 用英文文章名作为页面标题。首段普通文字写日期和主题，例如 `2026-12-27 · KV cache management`。
2. 在引用块里写英文摘要。
3. 在普通段落写 `中文 · 文章的中文标题`，紧接一个引用块写中文摘要。
4. 写英文正文。用独立的一级标题 `中文` 分隔，再写中文正文。若只发英文，跳过第 3 步和中文部分，保留英文正文。
5. 支持普通 Notion 标题、列表、表格、代码和公式。导入的行内公式放在行内代码中，例如 `$x$`。独立公式可单独成段，例如 `$$x^2$$`。已有交互示例靠指向该文 `#example` 的独立链接定位。

新文章网址带有一段固定 ID，改标题后仍能从旧网址进入。没有日期时按北京时间取创建日。文章原页及译文的公开权限需要分别管理。

### 添加论文导读和业界动态

在对应 Notion 页末尾追加。每行是单独的块，第一行用二级标题。以下为排版示例。

> 2026-12-27 · When does a cache hit actually help? | 缓存命中什么时候才有用？
>
> Which tensors move between machines?
>
> 中文 · 哪些张量需要跨机器传输？
>
> [Grouped-query attention](https://arxiv.org/abs/2305.13245) · Ainslie et al. · 2023
>
> Estimate the transfer from the number of KV heads.
>
> 中文 · 用 KV 头数估算传输量。

只给论文简称或发布标题加原文超链接。每项写一段英文和一段以 `中文 · ` 开头的中文说明。业界动态以官方发布日期为准，作者位置改写机构名称，可省略整期引言。网站按日期倒序，同日后添加的组在前，并按原文链接和 arXiv 编号去重。

周更选编与站点读取相互独立。将核验通过的导读写入 Notion 后，网站和栏目订阅源会读取最新内容。只选可以独立核实的公开论文和一手技术资料。禁止复制私人知识库内容、会话、内部链接、未发表工作或实验数据。发布服务器只匿名读取 Notion 公开目录，不需要桌面端在线。如通过本地任务选编，需在运行任务的设备上保持相应的登录状态。

## Refresh and withdrawal

Each page uses request-driven incremental regeneration. The first visit after about 60 seconds can still show the previous copy while the server refreshes it. Revisit the article, index and other edition separately. A transient upstream error can leave the last successful response in cache. Changes to Notion text need no Git push.

To withdraw content, move both editions out of the public tree and revoke all public Notion links and inherited access. Verify the public URLs after regeneration. For urgent removals, also purge deployment caches and check any public repository history, previous builds, search engine caches and archived copies.

## Development

Use Node.js 24 and Yarn Classic 1.22.22.

```sh
yarn install --frozen-lockfile
yarn test
NOTION_OFFLINE=1 yarn build
yarn verify
yarn build
yarn verify
yarn start
```

- [Public directory reader](lib/public-notion.ts) and [publication rules](lib/publication.ts) check parent relationships and filter the fields passed to the browser. [Published posts](content/published.json) and [guide and translation IDs](content/library.json) define migrated routes. Nested databases, aliases, subpages and synced blocks are excluded from article bodies.
- [Archived public notes](content/archive.json) and [figures](public/figures) are versioned. The Markdown and JSON fixtures for notes, posts, profiles, guides, reading and releases support explicit offline builds. Live builds read the corresponding content from the public directory. The [preview](pages/preview) uses the same [page loader](lib/page-data.ts) and views. Only Notion handles editing. Keep complete workspace exports, credentials and browser sessions out of Git.
- [Examples](components/Exercise.tsx) use [tested numerical models](lib/examples.ts). [Build checks](tests/check-build.mjs) inspect both languages for links, headings, images, math, examples and publication boundaries.

Built on Travis Fischer’s [Next.js Notion Starter Kit](https://github.com/transitive-bullshit/nextjs-notion-starter-kit). The [MIT license](license) covers the original template. Authors retain their rights to their articles, papers and illustrations.
