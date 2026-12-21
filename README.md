# 拾光手记 · Lightmessager

[读博客](https://lightmessager.github.io/blog/) · [归档](https://lightmessager.github.io/blog/archive/) · [订阅 RSS](https://lightmessager.github.io/blog/feed.xml)

![紫藤花下的海边](assets/art/wisteria.webp)

记录编程、计算化学和生活的中文个人博客。按月亮切换海边夜景，按 `/` 搜索全文。浏览器会记住当前主题。首页为手机单独绘制了竖屏构图，并尊重系统的减少动态效果设置。

## 写一篇新文章

在 [posts 目录](https://github.com/Lightmessager/blog/tree/main/posts) 选择 **Add file → Create new file**，用小写英文、数字和连字符命名，例如 `first-note.md`。文件名决定文章网址，发布后尽量保留。复制下面的模板，更改日期、标题和内容。

```markdown
---
title: 窗边的第一串花
date: 2026-12-21
category: 随笔
cover: desk.webp
summary: 清早，紫藤沿着窗框落下来。
---

从这里开始写正文。

## 第一节

这里可以写 Markdown，放链接、图片和代码。
```

- 日期使用 `YYYY-MM-DD`，用来排序和展示。提交到 `main` 即公开，未来日期不会延迟发布。
- 文章信息每行一项，用英文冒号分隔，不用加引号。同一天的文章可用 `order: 10` 指定顺序，数值大的排前面。
- `category` 决定文章使用的排版。支持下表中的三个分类。副标题和署名可分别填写 `subtitle` 和 `author`。
- 封面可选 `desk.webp`、`orbit.webp`、`sunset.webp`、`rain.webp`、`lab.webp` 或 `train.webp`。新图放进 `assets/art/`，文件名用英文、数字、连字符或下划线。正文插图可写成 `![说明](../../assets/art/desk.webp)`。
- `draft: true` 或 `sample: true` 会从页面、搜索、RSS 和站点地图中排除文章。**这仍是公开仓库**，不希望公开的草稿放在本地 `.preview/` 里，勿提交。已发布的内容可能留在提交历史和读者的订阅缓存中。
- [发布工作流](https://github.com/Lightmessager/blog/actions/workflows/pages.yml) 在每次推送到 `main` 后生成并检查 HTML、搜索索引、RSS 和站点地图，检查成功后部署到 GitHub Pages。预览和线上都只提供生成的 `dist/` 内容。

## 分类和排版

| category | 英文 | 中文 | 排版 |
| --- | --- | --- | --- |
| 随笔 | OpenDyslexic Alta | 霞鹜文楷 | 2 倍行高，段间留白 1.65 em |
| 论文（非正式） | Times New Roman | 仅英文 | STIX Two Math 公式、折叠目录、脚注和打印版式 |
| 项目笔记 | Playpen Sans | 悠哉字体 Yozai | 手写正文，代码使用等宽字体 |

论文的二级标题会自动加入目录。日期显示为英文，封面仅用于列表和分享预览。文章内容不自动翻译。论文正文优先使用设备上的 Times New Roman，缺少时使用相近的衬线体。手写字体和公式字体由本站提供。

### 论文公式

在论文 Markdown 中用一对美元符号标出行内公式，用两对美元符号标出独立公式。可用 `\tag{1}` 设置右侧编号。独立公式前后各留一行空白。

```markdown
Let $x ∈ D$ and $F = 0$.

$$ E(x, t) = A(x, t) + iP(x, t) \tag{1} $$
```

构建时由 [Temml](https://temml.org/) 将数学表达式转换为 MathML。正文中的普通文字和代码不使用数学字体。

## 本地预览

需要 Node.js 22 或更高版本。仓库使用 Node.js 24 构建，Markdown 由 Marked 解析。仅使用可信作者的文章，Markdown 允许原生 HTML。

```sh
npm ci --ignore-scripts
npm test
python -m http.server 4187 --bind 127.0.0.1 --directory dist
```

访问 [本地预览](http://127.0.0.1:4187/)。修改后运行 `npm run build` 再刷新。每次构建会重建 `dist/`，请把源文件放在该目录外。

- `templates.mjs` 管理站名、作者、导航、项目和关于页面。迁移域名时修改 `BASE`。
- `assets/style.css` 提供昼夜配色和布局，`assets/site.js` 处理主题、筛选、搜索和花瓣动效。
- `assets/fonts/` 内的 Ma Shan Zheng 来自 [Google Fonts](https://github.com/google/fonts/tree/main/ofl/mashanzheng)，只包含标题四字。如改站名，可换字形子集或使用系统字体。

## 许可

网站程序代码按 [MIT 许可证](LICENSE) 提供，允许使用、修改、分发和商用。分发代码副本或实质部分时须保留版权及许可声明。软件按现状提供，不附带担保。

文章正文、个人介绍和 `assets/art/` 下的插画不包含在上述代码授权内。插画由 AI 辅助生成。

网页字体单独授权。[Ma Shan Zheng](assets/fonts/OFL.txt) 和 [OpenDyslexic Alta](assets/fonts/OpenDyslexic-OFL.txt) 的授权随字体文件提供。OpenDyslexic Alta 来自[原作者的字体仓库](https://github.com/antijingoist/open-dyslexic/tree/master/otf)。[霞鹜文楷](https://github.com/lxgw/LxgwWenKai) 使用 [Webfont 分包](https://github.com/chawyehsu/lxgw-wenkai-webfont)。

[悠哉字体](https://github.com/lxgw/yozai-font) 使用 cn-fontsource 的分包，保留 [OFL 授权](assets/fonts/Yozai-OFL.txt)。[Playpen Sans](https://github.com/TypeTogether/Playpen-Sans) 使用 Fontsource 提供的可变字体。数学字体来自 [STIX Two Math v2.13b171](https://github.com/stipub/stixfonts/releases/tag/v2.13b171)，附 [OFL 授权](assets/fonts/STIX-OFL.txt)。各项字体和 Temml 的许可文件随构建一并部署。
