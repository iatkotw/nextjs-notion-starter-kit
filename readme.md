# Yonghai Gong

[个人主页](https://www.yonghaigong.top/) · [博客](https://www.yonghaigong.top/blog) · [阅读](https://www.yonghaigong.top/reading) · [笔记](https://www.yonghaigong.top/notes) · [RSS](https://www.yonghaigong.top/feed)

## 直接在 Notion 发文

打开 [网站发布](https://app.notion.com/p/443ad269520a802ebb8ce9ebc58497b1)。这个目录和它继承权限的子页面，持有链接的人都能查看。**草稿、私人笔记、实验记录和未公开的研究始终放在这个目录之外。** 在私人页面完成撰写与审核，确认可以公开后再把文章移到这里。不要在公开页面添加私人子页面、附件或分享链接。

- 修改已有博客时，直接编辑目录中的对应页面。文章标题、第一行日期与主题、紧接着的引用块摘要、正文均可编辑。迁移时的文章按页面 ID 保留网址。请在原页修改，删除后重新创建会产生新 ID。
- 发新文章时，使用目录的直属子页面。可把第一行普通文本写成 `2026-12-27 · KV cache management`，第二块用 Notion 的「引用」填写摘要，接着写正文。未填写时，网站采用页面创建日（北京时间），并在可用时取首段作摘要。新文章网址附带短 ID，改名后旧网址仍可跳转。未来日期只影响个人站的列表，无法隐藏公开的 Notion 页面。
- 用 Notion 标题、公式、列表、表格、图片和代码块编辑。导入的公式保留可编辑 LaTeX，行内公式用行内代码包裹 `$x$`，独立公式用单独一段 `$$x^2$$`。也支持 Notion 原生公式。四篇带算例的文章请保留指向该篇 `#example` 的独立链接，网站会在这里插入本地交互组件。
- 网站按访问触发增量更新。上次生成约一分钟后的第一次访问会触发后台刷新，仍可能看到旧版。稍后再刷新，检查文章、首页和 RSS。改正文不需要修改 GitHub 或手动部署。Notion 服务临时出错时，已生成的静态页可继续使用。
- 下架时将页面移出发布目录并在 Notion 里确认已改回仅限受邀者、关闭其他公开链接。网站重新生成后不再列出被移走的博客。需要紧急下架时一并清除部署缓存，并检查旧仓库、离线副本、历史版本及搜索引擎的缓存。网站隐藏条目不会更改 Notion 自身的公开权限。

## 阅读导读

编辑 [Reading](https://app.notion.com/p/Reading-443ad269520a81c69f01e81298e07f75)。每组使用一个二级标题，例如 `2026-12-27 · When does a cache hit actually help?`。下一段概述阅读问题。每份资料用两个普通段落，第一段以带原文超链接的论文简称开头，后接 ` · 作者 · 年份`，第二段写导读。可在页面末尾追加，网站按日期倒序排列，按链接和 arXiv 编号去重。

只允许公开论文、官方技术文档或已经公开的项目资料。核对原始出处、日期和版本，使用自己的文字说明问题、机制与局限。不要复制私人知识库内容、会话、内部链接或尚未发表的想法和数据。

## 实现与本地验证

网站使用 Next.js、React、TypeScript、react-notion-x 和 KaTeX。生产环境匿名读取 [site.config.ts](site.config.ts) 中的专用目录，仅接受公开的直属页面。正文提取只处理文章自身可展示的块，过滤数据库、关联页面、同步块、用户与权限字段。服务器不用读取个人电脑或浏览器登录状态。

- [content/published.json](content/published.json) 保存迁移页面和固定路径的对应关系。新博客由目录自动发现。
- [content/archive.json](content/archive.json) 与 [图像](public/figures) 保留旧站公开内容。原有学习笔记、个人简介和联系方式由仓库管理。旧的 Notion 首页没有接入。
- [content/posts](content/posts) 和 [content/reading.json](content/reading.json) 保存离线构建样例。只有显式设置 `NOTION_OFFLINE=1` 时才用它们构建博客和阅读页。线上不会用旧稿覆盖 Notion 的修改或重新发布已下架的文章。
- [lib/publication.ts](lib/publication.ts) 负责解析，[components/Exercise.tsx](components/Exercise.tsx) 和 [lib/examples.ts](lib/examples.ts) 提供交互算例。页面样式见 [styles/site.css](styles/site.css) 与 [styles/reader.css](styles/reader.css)。

推荐 Node.js 24 和 Yarn Classic 1.22.22。

```sh
yarn install --frozen-lockfile
yarn test
NOTION_OFFLINE=1 yarn build
yarn verify
yarn build
yarn start
```

离线构建用于复查历史内容、内部链接、图像与交互组件。连接 Notion 的构建用于检查当前发布内容。勿提交 Notion 完整导出包、会话信息或密钥。

站点基于 Travis Fischer 的 [Next.js Notion Starter Kit](https://github.com/transitive-bullshit/nextjs-notion-starter-kit) 开发。原模板保留 [MIT 许可](license)。文章、引用论文及配图的权利归各自权利人。
