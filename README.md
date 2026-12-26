# Browsiege 介绍网站

线上地址：https://daiyanze.github.io/browsiege/

纯静态网站，没有构建步骤，文件都在 `site/`。推送后由 `.github/workflows/pages.yml` 自动发布到 GitHub Pages。

- `index.html` 内容，`style.css` 样式，`siege.js` 砸页面的效果。
- 想让一个元素能砸，加 `data-s="次数"`。正文加 `class="k"`（按句拆），标题加 `class="c"`（按字拆）。
- `noto.woff2` 是只含两个页面用字的思源黑体（SIL OFL 许可）。改了标题文案，要用 `pyftsubset` 重新裁一次，否则新字会显示成系统字体。
- `packs.html`、`packs.css`、`packs.js` 是美术包页，下载文件和预览图在 `site/packs/`。每套换装是一个 zip 和一张 16 帧横排预览图，由游戏源码里的 `make-packs.mjs` 和 `tools/skins/` 生成。插件设置页会链接到这一页，别改文件名。
- 发新版插件时，替换 zip，并改 `index.html` 里的文件名和大小。上架 Chrome 商店后，把下载按钮换成商店链接，再精简安装步骤。
- 换域名时，把 `index.html` 里 `og:image` 的网址一起改掉。
