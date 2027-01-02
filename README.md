# Browsiege 介绍网站

> 仓库公开，素材不免费。角色、头像、图标、物品、地图和声音保留所有权利，没有书面同意不能拿去用，见 [LICENSE](LICENSE)。
>
> The repository is public, the assets are not free: all rights reserved, see [LICENSE](LICENSE).

线上地址：https://daiyanze.github.io/browsiege/

纯静态网站，发布的文件都在 `site/`。合并到 `main` 后由 `.github/workflows/pages.yml` 自动发布到 GitHub Pages。

## 改内容

网页由模板和译文拼成，不要直接改 `site/` 里的 `.html`，下次生成会被覆盖。

1. 结构改 `templates/` 里的模板，文字改 `i18n/` 里的五个 json（zh、en、fr、de、pt，键要一致）。
2. 运行 `bun build.mjs`（要先装 [bun](https://bun.sh)，没有别的依赖），把生成的 `site/` 一起提交。中文在根目录，其他语言在 `site/en/` 等子目录。
3. 改了标题文案，要重新裁字体，它们只含用到的字。首页、Games、Mods 和美术包页的标题是得意黑（Smiley Sans，SIL OFL 许可）：中文在 `site/home/smiley.woff2`，西文在 `smiley-latin.woff2`（字母是全的，不用动）。关卡页的标题是 `site/noto.woff2`（思源黑体 Noto Sans SC 900，SIL OFL 许可）。用 `pyftsubset` 裁，字表里去掉弯引号 `‘’“”„`，因为这款字体的弯引号是全角的，去掉后会用系统字体显示。
4. 首屏标题的最长一行变了，改 `build.mjs` 里的 `h1em`、`p1em`、`g1em`、`o1em`（那一行有几个字宽，关卡名是 `sEm`、`nEm`、`cEm`），字号按它算。

导航和页脚由 `build.mjs` 里的 `siteNav` 统一生成，首页、Games、Mods 和美术包页共用。加新页面时，在 `PAGES` 和 `siteNav` 里各加一处，页头、手机菜单和页脚就都有了。关卡页是游戏地图，不放页头和页脚，只在地图里留出口链接。

加一种语言：加一个 json，在 `build.mjs` 的 `LANGS` 里加一行，再放一张 1200×630 的 `site/og-<语言>.png`。

## 语言和暗色

- 第一次打开根目录时按浏览器语言跳转，不支持的语言去英文版。访客在菜单里选过，就以选择为准。搜索引擎爬虫不跳转。
- 暗色默认跟随系统，点右上角的按钮后记住选择。颜色都是 `style.css` 开头的变量，两套主题各一份；海报色块的颜色在 `poster.css`。
- 菜单和按钮的代码在 `site/ui.js`。

## Games 和 Mods

- `games.html` 是选游戏的页面，由 `games.mjs` 里的两张表生成，导航菜单和页脚也用这两张表。
  - `PLAY`：点开就玩、不用装插件的，排在最上面。整张卡片是链接，黄色条表示点了直接进游戏，页面上别的地方不要用黄色。
  - `EXTENSION`：要装插件的，单独一区。点卡片弹出步骤和专门的地图，地址是 `games.html#<id>`，首页和菜单都链到这里。
  - 加一个游戏：在对应的表里加一条，五个 json 补上名字和一句话介绍，在 `site/` 放 `<art>-<语言>.webp`（1088×656），有录像就放同名 `.mp4` 并写 `film: true`。中文名有新字要重新裁得意黑。
  - 只有一个点开就玩的游戏时，它占满一整行；多了自动排成一屏四列，手机上变成横向小卡片。
- 旧的关卡大厅 `play.html` 由 `build.mjs` 生成跳转页，指向 `games.html`。
- `mods.html` 是用户能改的内容。“点开就玩”的卡片由 `build.mjs` 按 `site/play/mods.js` 生成，点了去 `mod.html#<编号>`。不带编号的 `mod.html` 用来打开自己的 Mod 文件。开放仓库建好后，在“谁都能提交”那里放入口。
- `site/play/arcade.js` 和 `mods.js` 由私有的游戏仓库用 `bun build.mjs --web` 生成。游戏和 Mod 跑在 `sandbox="allow-scripts"` 的框里，不能联网，也读不到网站的存储。`play()` 会给所在页面加 `frame-src 'none'`，所以 `mod.html` 里不要再嵌别的框。
- 加一个 Mod：在游戏仓库的 `mods/` 加好并构建，复制 `arcade.js`、`mods.js`，再放五张 1080×608 的截图 `site/mods/<编号>-<语言>.webp`。`site/mods/` 里还有样例的源文件和接口说明 `browsiege-mod.d.ts`，给写 Mod 的人看。

## Mod 教程

`mod-guide.html` 教人做 Mod，由 `templates/mod-guide.html`、`guide/` 和 `i18n/guide/<语言>.json` 拼成，样式在 `site/guide.css`。

- `guide/` 里的 `.json`、`.js` 是教程的示例代码，`{{…}}` 换成各语言的文字。代码块上的“运行”把代码存进 `sessionStorage` 的 `browsiege-try`，再打开 `mod.html#try`。
- `guide/guide.mjs` 里有游戏原来的数值和允许的范围。游戏改了平衡、接口或范围，这里和译文里的数字也要改。
- 小标题用得意黑，改了中文标题要重新裁字体。

## 关卡

`level-daily.html`（城市）、`level-sale.html` 和 `level-inbox.html`（弹窗潮）是三个专门用来玩的假网站，样式在 `site/level.css`，图在 `site/play/`。

- 每样东西用 `--x --y --w --h` 定死位置。城市关的单位是窗口宽度的 1%，弹窗潮的横向是窗口宽度的 1%、纵向是高度的 1%，所以换窗口大小和语言，地图都一样。
- 游戏认标签：`img` 是楼，`class="ad"` 是广告帮地盘，`button` 是售货机，`input` 是金库，链接是高速入口，标题和正文是平地。
- 城市关的街道至少留 6 个单位宽，才开得了车。弹窗潮一屏里能走的面积留 65% 到 85%，广告位放两侧，顶部 110 像素会被游戏界面盖住，别放东西。
- 加一关：在 `templates/` 加模板，在 `build.mjs` 的 `PAGES` 里加文件名，在 `games.mjs` 对应游戏的 `levels` 里加一项，五个 json 都补上文字。
- `site/play/<关卡>-<语言>.webp` 是 Games 页用的游戏截图，1088×656。
- 弹窗潮要插件 0.6.0 或更新版本，网站提供的 zip 不能比这个旧。

## 免安装版弹窗潮

`tide.html` 不用装插件，打开就能玩。手机用竖屏关卡 `tide-field.html`，电脑用宽屏关卡 `tide-wide.html`（`<html data-keys>`，W A S D 走位），放进至少 520×860 或 1100×680 的窗口再缩小显示。外面那层框写了 `allow="autoplay; gamepad"`，少了 `gamepad` 手柄就用不了。

- `site/play/tide.js` 是游戏，由私有的游戏仓库用 `bun build.mjs --web` 生成（`dist/arcade/game.js`），只放压缩后的文件，不放源码和 source map。
- 关卡的摆法和其他弹窗潮关一样，单位是窗口宽度的 1% 和顶部信息栏（`--bar`，60 像素）以下高度的 1%。`tide-field.html` 和游戏仓库的 `games/city/web/levels/sale-touch.html` 相同，只换了标题、`data-hall` 和路径，游戏改了界面这里要一起改。`<html data-hall>` 写游戏里“返回列表”去的地址。
- `site/play/phone-<语言>.webp` 是手机截图，780×1328，现在没有页面在用。

## 撤离 404

`escape.html` 是丧尸撤离游戏，不用装插件，手机和电脑都能玩，开局可选俯视、3D 背后或 3D 第一人称。3D 用显卡画，脚本里含 three.js，约 850 KB。

- `site/play/escape.js` 由私有的游戏仓库用 `bun build.mjs --escape` 生成（`dist/escape/escape.js`），只放压缩后的文件。五种语言的文字都在里面，按 `<html lang>` 选。
- `templates/escape.html` 和游戏仓库的 `games/escape/page.html` 相同，只换了 `<head>` 里的标题和说明、`data-hall` 和脚本地址。游戏改了页面结构或样式，这里要一起改。
- 卡片用的 `site/play/escape-<语言>.mp4` 和 `.webp` 由游戏仓库的 `tools/escape/film.mjs` 录制。

## 守住首页

`siege.html` 是塔防游戏，不用装插件，手机和电脑都能玩。

- `site/play/siege.js` 由私有的游戏仓库用 `bun build.mjs --siege` 生成（`dist/siege/siege.js`），只放压缩后的文件。五种语言的文字都在里面，按 `<html lang>` 选。
- `templates/siege.html` 和游戏仓库的 `games/siege/page.html` 相同，只换了 `<head>` 里的标题和说明、`data-hall` 和脚本地址。游戏改了页面结构或样式，这里要一起改。
- 卡片用的 `site/play/siege-<语言>.mp4` 和 `.webp` 由游戏仓库的 `tools/siege/film.mjs` 录制。

## 其余三十三款游戏

`brawl`（打下线）、`bubbles`（群发）、`combo`（组合键）、`hoops`（弹窗篮球）、`closeall`（全部关闭）、`football`（进网）、`fighter`（结束任务）、`busyline`（占线）、`run`（滚到底）、`slide`（滑动验证）、`climb`（回到顶部）、`legion`（全员上线）、`partners`（红十）、`pool`（台球）、`poker`（德州扑克）、`admin`（斗地主）、`maximize`（大老二）、`hearts`（红心大战）、`blackjack`（21 点）、`slots`（老虎机）、`plug`（拔网线）、`history`（清除历史记录）、`blockade`（封锁端口）、`patch`（加载更多）、`cache`（清理缓存）、`pinball`（弹珠台）、`pairs`（关闭重复标签页）、`chess`（国际象棋）、`xiangqi`（中国象棋）、`gomoku`（五子棋）、`mahjong`（麻将）、`patience`（纸牌接龙）、`unpack`（拆包）都不用装插件，做法一样，由 `take-game.mjs` 从私有的游戏仓库接过来。

1. 在游戏仓库运行 `bun build.mjs --<编号>`，录好卡片录像，把五种语言的 `<编号>-<语言>.mp4`、`.webp`（1088×656）和 `words.json`（每种语言有 `name`、`line`、`title`、`description`）放进一个文件夹。
2. 在这里运行 `bun take-game.mjs <编号> <游戏仓库> <素材文件夹>`，它写好 `templates/<编号>.html`、`site/play/` 里的文件和五个 json。这些模板不要手改，下次更新会被覆盖。“结束任务”的角色图一只一个文件，在 `site/play/heroes/`，也由它复制，要和 `fighter.js` 在同一个文件夹里。
3. 新游戏还要在 `games.mjs` 加一条，中文名有新字要重新裁得意黑。最后运行 `bun build.mjs`。

`ios-check/` 在真 Safari 里点开每一款，按开始、拖动，截图在 Actions 的 iphone 附件里。

## 其他

- 首页、Games、Mods 和美术包页是同一套海报风格，每段一个底色。共用的样式和脚本是 `site/poster.css`、`site/poster.js`，两套主题的颜色都在 `poster.css` 开头；各页自己的版面在 `home.css`、`games.css`、`mods.css`、`packs.css`，素材在 `site/home/`。这四页本身就是一关：点哪里蜜獾砸哪里，也能用 WASD 走、空格挥锤。
- 想让这四页的一个元素能砸，加 `data-s="次数"`。正文加 `class="k"`（按句拆），标题加 `class="c"`（按字拆）。
- 蜜獾和版主画在 `#war` 画布上，图是 `site/home/` 里的 `stand`、`away`、`left`、`right`、`raised`、`body`、`arms`、`foot`、`mod` 这几张 SVG。换形象时保持画布 500×750，脚底在 y 582，肩膀在 y 430。
- `site/home/` 里的 `city-<语言>.mp4`、`tide-<语言>.mp4` 是在关卡页上录的真实游戏画面，1088×656，同名 `.webp` 是封面。`before-`、`after-` 是砸之前和砸之后的截图。游戏画面大改后要重录。
- `packs.html` 是美术包页，下载文件和预览图在 `site/packs/`。每套换装是一个 zip 和一张 16 帧横排预览图，由游戏源码里的 `make-packs.mjs` 和 `tools/skins/` 生成。插件设置页会链接到这一页，别改文件名。
- 发新版插件时，替换 zip，并改 `templates/index.html` 和五个 json 里的文件名和大小。上架 Chrome 商店后，把下载按钮换成商店链接，再精简安装步骤。
- 换域名时，改 `build.mjs` 里的 `BASE` 和模板里 `og:image` 的网址。
