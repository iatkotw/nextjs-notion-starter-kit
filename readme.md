# Yonghai Gong

[个人主页](https://www.yonghaigong.top/) · [博客](https://www.yonghaigong.top/blog) · [笔记](https://www.yonghaigong.top/notes) · [RSS](https://www.yonghaigong.top/feed)

网站使用 Next.js Pages Router、React、TypeScript、react-notion-x 和 KaTeX。内容围绕大模型推理、联邦学习和分布式优化。保留旧站英文文章的原始短链接，也支持用原 Notion 页面 ID 访问。

## 编辑内容

| 要改的内容 | 对应文件 |
| --- | --- |
| 姓名、域名、GitHub 和 Notion 首页 | [site.config.ts](site.config.ts) |
| 首页简介和版式 | [pages/index.tsx](pages/index.tsx)、[styles/site.css](styles/site.css) |
| 论文、联系方式、笔记目录 | [components/Profile.tsx](components/Profile.tsx)、[lib/writing.ts](lib/writing.ts) |
| 文章正文 | [content/posts](content/posts) |
| 文章目录、发布日期、主题和封面 | [lib/writing.ts](lib/writing.ts)、[public/art](public/art) |
| 交互算例与测试 | [components/Exercise.tsx](components/Exercise.tsx)、[lib/examples.ts](lib/examples.ts)、[tests](tests) |

新增文章时在 `content/posts` 新建一个 Markdown 文件，在 `newArticles` 增加同名的 `slug`，日期用 `YYYY-MM-DD`。正文从导语开始，二级标题自动进入目录。公式使用 `$...$` 和 `$$...$$`。只有注册了交互组件的文章才需要 `<!-- interactive -->`。发布后检查首页、站内搜索和 RSS。

## Notion 与公开内容归档

- 网站通过公开接口尝试读取原首页的 Blog Posts 数据库。只有勾选 Public 且已到 Published 日期的文章才进入在线列表。站点使用五分钟的增量静态再生成周期，更新由访问触发。登录个人电脑的 Notion 客户端不会为部署服务器提供访问权限。
- 公开接口不可用时，网站使用 [content/archive.json](content/archive.json) 和 [本地插图](public/figures)。归档只保存旧网站公开过的条目。图文沿用原文章的块 ID，部分截图公式已转录为可排版的数学表达式。不要将完整的 Notion 导出包、私有页面、令牌或登录信息放入仓库。
- Gumbel-Softmax 和三页原本空白的笔记使用本地补充稿。公开接口能读到实际 Notion 正文后，阅读页优先使用原文。新增的三篇专题文章由 Git 管理。首页、About 和 Contact 也由 Git 管理。
- **下架归档文章时**，请同时从归档中移除条目、独占的插图、本地补充稿及引用链接，检查对应的 Notion 可见性后重新部署。仅修改 Notion 勾选状态不会删除公开 Git 历史或已有的回退内容。
- 若公开读取中断，修改本地稿件并部署即可更新对应内容。部署不需要 Notion 登录凭据。用 `NOTION_OFFLINE=1` 可以明确选择只读仓库内容。

## 本地开发和检查

推荐用 Node.js 24 和 Yarn Classic 1.22.22。

```sh
yarn install --frozen-lockfile
yarn dev
```

提交前，在独立终端运行下列命令。离线构建用于检验原站存档能否独立工作。

```sh
yarn test
NOTION_OFFLINE=1 yarn build
yarn verify
yarn start
```

`yarn test` 检查类型、代码规范、格式和交互算例。`yarn verify` 读取构建后的 HTML，逐页核验链接、目录、主标题、公式和图片。部署时不指定离线变量，就会同时尝试公开 Notion 数据源。

站点基于 Travis Fischer 的 [Next.js Notion Starter Kit](https://github.com/transitive-bullshit/nextjs-notion-starter-kit) 开发。原模板保留 [MIT 许可](license)。文章、引用论文及配图的权利归各自权利人。
