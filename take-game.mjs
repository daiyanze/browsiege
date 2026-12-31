// Takes a finished game over from the private game repository, ready for the website:
// bun take-game.mjs <id> <folder of the game repository> <folder with the card films and words.json>
// after `bun build.mjs --<id>` there. Then `bun build.mjs` here. It can be run again for every update.
import { copyFileSync, cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';

const [id, game, card] = process.argv.slice(2);
const here = (path) => new URL(path, import.meta.url);
const key = `g${id[0].toUpperCase()}${id.slice(1)}`;

// The page: the game's own, with our head, the language and the way back to the list.
const swap = (text, from, to) => {
  if (text.split(from).length !== 2) throw new Error(`dist/${id}/index.html: expected once: ${from}`);
  return text.replace(from, () => to);
};
let page = readFileSync(`${game}/dist/${id}/index.html`, 'utf8'); // As built: only there are the styles that card games share in it.
page = swap(page, '<html lang="zh-CN">', '<html lang="{{htmlLang}}" data-hall="games.html">');
page = page.replace(/<meta name="claude:search"[^>]*>\n/g, '');
page = swap(page, page.match(/<title>.*<\/title>/)[0], `<title>{{${key}Title}}</title>
<meta name="description" content="{{${key}Desc}}">
<meta property="og:title" content="{{${key}Title}}">
<meta property="og:description" content="{{${key}Desc}}">
<meta property="og:image" content="https://daiyanze.github.io/browsiege/play/${id}-{{shot}}.webp">
{{head}}
<link rel="icon" href="{{root}}icon.png">`);
page = swap(page, `<script src="${id}.js"></script>`, `<script src="{{root}}play/${id}.js"></script>`);
const chinese = page.replace(/<!--.*?-->|\/\*.*?\*\//gs, '').match(/[\u4e00-\u9fff]+/g);
if (chinese) throw new Error(`dist/${id}/index.html has words of its own: ${chinese.join(' ')}`);
writeFileSync(here(`templates/${id}.html`), page);
copyFileSync(`${game}/dist/${id}/${id}.js`, here(`site/play/${id}.js`));
// Pictures that the game only loads when it needs them, one small script for each hero. They have to be beside its script.
if (existsSync(`${game}/dist/${id}/heroes`)) cpSync(`${game}/dist/${id}/heroes`, here('site/play/heroes'), { recursive: true });

// The words and the films of the card.
const words = JSON.parse(readFileSync(`${card}/words.json`, 'utf8'));
for (const lang of ['zh', 'en', 'fr', 'de', 'pt']) {
  for (const type of ['mp4', 'webp']) copyFileSync(`${card}/${id}-${lang}.${type}`, here(`site/play/${id}-${lang}.${type}`));
  const file = here(`i18n/${lang}.json`);
  let text = readFileSync(file, 'utf8');
  const w = words[lang];
  const lines = { [key]: w.name, [`${key}Line`]: w.line, [`${key}Title`]: `${w.title.replace(/ \| Browsiege$/, '')} | Browsiege`, [`${key}Desc`]: w.description };
  for (const [k, v] of Object.entries(lines)) {
    if (!v || /[<>"]/.test(v)) throw new Error(`words.json: ${lang} ${k} is missing or has a character that a page cannot take`);
    const line = ` ${JSON.stringify(k)}: ${JSON.stringify(v)},\n`;
    const old = new RegExp(`^ "${k}": .*\n`, 'm');
    text = old.test(text) ? text.replace(old, () => line) : text.replace(/^ "gExt": /m, (m) => line + m);
  }
  JSON.parse(text);
  writeFileSync(file, text);
}
console.log(`${id} taken`);
