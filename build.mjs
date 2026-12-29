// Writes the finished pages: templates/*.html + i18n/*.json -> site/ (Chinese) and site/<lang>/.
// Run `node build.mjs` after changing a template or a translation, and commit the result.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { guide } from './guide/guide.mjs';
import { EXTENSION, PLAY } from './games.mjs';

const BASE = 'https://daiyanze.github.io/browsiege/';
// h1em, p1em, g1em, o1em: width of the longest title line on the home, art pack, games and mods pages, in em.
// sEm, nEm, cEm: width of the three level names. They size the titles.
const LANGS = [
  { code: 'zh', dir: '', html: 'zh-CN', og: 'zh_CN', name: '中文', h1em: 3.2, p1em: 4, g1em: 4.08, o1em: 3.2, sEm: 4, nEm: 4, cEm: 4 },
  { code: 'en', dir: 'en/', html: 'en', og: 'en_US', name: 'English', h1em: 3.95, p1em: 4.2, g1em: 5.28, o1em: 3.4, sEm: 6.9, nEm: 2.9, cEm: 5.25 },
  { code: 'fr', dir: 'fr/', html: 'fr', og: 'fr_FR', name: 'Français', h1em: 4.65, p1em: 3.35, g1em: 5.16, o1em: 3.7, sEm: 8.35, nEm: 6.5, cEm: 7.65 },
  { code: 'de', dir: 'de/', html: 'de', og: 'de_DE', name: 'Deutsch', h1em: 4.55, p1em: 3.55, g1em: 4.73, o1em: 4.05, sEm: 6.9, nEm: 6.3, cEm: 5.4 },
  { code: 'pt', dir: 'pt/', html: 'pt-BR', og: 'pt_BR', name: 'Português', h1em: 4.7, p1em: 2.8, g1em: 5.33, o1em: 3.6, sEm: 8.3, nEm: 6.2, cEm: 6.8 },
];
const PAGES = { 'index.html': '', ...Object.fromEntries(['games.html', 'mods.html', 'mod.html', 'mod-guide.html', 'packs.html', 'level-daily.html', 'level-sale.html', 'level-inbox.html', 'tide.html', 'tide-field.html', 'tide-wide.html', ...PLAY.map((g) => g.href).filter((f) => f !== 'tide.html')].map((f) => [f, f])) };

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const keys = Object.keys(JSON.parse(read('i18n/zh.json')));

// The mods that can be played, as the game repository builds them: BROWSIEGE_MODS = [...];
const MODS = JSON.parse(read('site/play/mods.js').match(/BROWSIEGE_MODS = (.*);/s)[1]);
const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const modCards = (text, code, root) => MODS.map((m) => {
  const name = esc(m.name[code]);
  return `<li><a href="mod.html#${m.id}"><span class="win"><img src="${root}mods/${m.id}-${code}.webp" width="1080" height="608" loading="lazy" alt="${text.oPlayA.replace('{name}', name)}"></span><h3>${name}</h3><p>${esc(m.about[code])}</p></a></li>`;
}).join('');

// The cards of the games page. The whole card is the link: a yellow bar starts the game, a plain bar opens the steps.
const tile = (game, text, code, root, href, bar) => {
  const pic = `${root}${game.art}-${code}`;
  const film = game.film ? `<video src="${pic}.mp4" width="1088" height="656" preload="none" muted loop playsinline data-hover></video>` : '';
  return `<li><a class="tile" href="${href}" style="--c:${game.paint[0]};--i:${game.paint[1]}"><span class="pic"><img src="${pic}.webp" width="1088" height="656" alt="">${film}</span><span class="what"><b>${text[game.name]}</b><span>${text[game.line]}</span></span>${bar}</a></li>`;
};
const playTiles = (text, code, root) => PLAY.map((g) => tile(g, text, code, root, g.href, `<span class="bar">${text.mGo}<small>${text[g.where]}</small></span>`)).join('');
const extTiles = (text, code, root) => EXTENSION.map((g) => tile(g, text, code, root, `#${g.id}`, `<span class="bar">${text.gNeed}</span>`)).join('');
const panels = (text, code, root) => EXTENSION.map((g) => {
  const web = PLAY.find((p) => p.id === g.web);
  const maps = g.levels.map(([file, name, line, art]) => `<li><a href="${file}"><img src="${root}${art}-${code}.webp" width="1088" height="656" loading="lazy" alt=""><span><b>${text[name]}</b>${text[line]}</span></a></li>`).join('');
  return `<dialog id="${g.id}" aria-labelledby="${g.id}-name"><form method="dialog"><button aria-label="${text.gClose}"></button></form><h2 id="${g.id}-name">${text[g.name]}</h2><p class="pc">${text.gPcOnly}</p>${web ? `<a class="btn now" href="${web.href}">${text.gNoInst}</a>` : ''}<ol><li>${text.gStep1} <a href="./#install">${text.getGame}</a></li><li>${text.gStep2}</li><li>${text[g.start]}</li></ol><h3>${text.gMaps}</h3><ul>${maps}</ul></dialog>`;
}).join('\n');

// Runs before the first paint, so the theme never flashes.
const THEME = `<script>(function(d){var s;try{s=localStorage.getItem('browsiege-theme')}catch(e){}d.dataset.theme=s||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')})(document.documentElement)</script>`;
// Only on the Chinese pages, which are the bare address: sends visitors to their own language.
// A choice made in the menu wins. Search engine crawlers stay, so the Chinese pages get indexed.
const redirect = (page) => `<script>(function(){if(/bot|crawl|spider|slurp/i.test(navigator.userAgent))return;var l;try{l=localStorage.getItem('browsiege-lang')}catch(e){}if(!l){var a=navigator.languages||[navigator.language||''];for(var i=0;i<a.length&&!l;i++){var c=a[i].slice(0,2).toLowerCase();if(/^(${LANGS.map((x) => x.code).join('|')})$/.test(c))l=c}l=l||'en'}if(/^(${LANGS.filter((x) => x.dir).map((x) => x.code).join('|')})$/.test(l))location.replace(l+'/${page}'+location.hash)})()</script>`;

// A two-line title: <key>Lines has a span per line, which poster.js breaks into letters, <key>Text is for screen readers.
const titleLines = (text, key) => {
  const lines = text[key].split('<br>');
  return { [`${key}Lines`]: lines.map((l) => `<span aria-hidden="true">${l}</span>`).join(''), [`${key}Text`]: lines.join(' ') };
};

// Site navigation, the same on every page except the levels. The header, the phone menu and the footer share these lists.
// A new page goes in here.
const siteNav = (text, file, root, langLinks) => {
  const link = (href, label) => `<a href="${href}"${href === file ? ' aria-current="page"' : ''}>${label}</a>`;
  const home = file === 'index.html' ? '' : './'; // anchors on the page itself do not reload it
  const homeLink = file === 'index.html' ? `<a href="#top" aria-current="page">${text.navHome}</a>` : link('./', text.navHome);
  // In the menus, too, a game that starts right away has the play mark.
  const inPanel = (g) => link(`${file === 'games.html' ? '' : 'games.html'}#${g.id}`, text[g.name]);
  const games = [link('games.html', text.gBack), ...PLAY.map((g) => link(g.href, text[g.name]).replace('<a ', '<a class="play" ')), ...EXTENSION.map(inPanel)];
  const packs = link('packs.html', text.navPacks);
  const install = link(`${home}#install`, text.navInst);
  const onPacks = (id, label) => link(`${file === 'packs.html' ? '' : 'packs.html'}#${id}`, label);
  const mods = [link('mods.html', text.oAll), link(`${file === 'mods.html' ? '' : 'mods.html'}#play`, text.oPlay), link('mod-guide.html', text.oGuide), packs, onPacks('make', text.navMake)];
  const drop = (label, items, files) => `<details class="drop"><summary${files.includes(file) ? ' class="here"' : ''}>${label}</summary><div>${items.join('')}</div></details>`;
  const column = (items) => `<ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>`;
  return {
    nav: `<nav class="site" aria-label="${text.navSite}">${homeLink}${drop(text.navGames, games, ['games.html'])}${drop(text.navMods, mods, ['mods.html', 'mod-guide.html', 'packs.html'])}${install}</nav>`,
    menu: `<details class="drop menu"><summary aria-label="${text.navMenu}"></summary><div>${homeLink}${games[0]}<div class="sub">${games.slice(1).join('')}</div>${mods[0]}<div class="sub">${mods.slice(1).join('')}</div>${install}<div class="row">${langLinks.join('')}</div></div></details>`,
    sitemap: `<nav class="map-all in" aria-label="${text.navSite}">${[
      [homeLink, link(`${home}#city`, text.city), link(`${home}#tide`, text.gTide), link(`${home}#play`, text.navPlay), install],
      games,
      [mods[0], mods[1], mods[2], packs, onPacks('skins', text.skins), onPacks('stickers', text.stickers), onPacks('walls', text.walls), onPacks('make', text.navMake)],
      [`<b>${text.navLangs}</b>`, ...langLinks],
    ].map(column).join('')}</nav>`,
  };
};

for (const lang of LANGS) {
  const text = JSON.parse(read(`i18n/${lang.code}.json`));
  const missing = keys.filter((k) => !(k in text));
  if (missing.length) throw new Error(`i18n/${lang.code}.json is missing: ${missing.join(', ')}`);
  const root = lang.dir ? '../' : '';
  mkdirSync(new URL(`site/${lang.dir}`, import.meta.url), { recursive: true });

  for (const [file, path] of Object.entries(PAGES)) {
    const links = LANGS.map((l) => `<a href="${root}${l.dir}${path || (root || l.dir ? '' : './')}" lang="${l.html}" hreflang="${l.html}" data-lang="${l.code}"${l === lang ? ' aria-current="true"' : ''}>${l.name}</a>`);
    const values = {
      ...text,
      root,
      htmlLang: lang.html,
      h1em: lang.h1em,
      p1em: lang.p1em,
      g1em: lang.g1em,
      o1em: lang.o1em,
      sEm: lang.sEm,
      nEm: lang.nEm,
      cEm: lang.cEm,
      shot: lang.code,
      ogSuffix: lang.dir ? `-${lang.code}` : '',
      head: [
        `<meta property="og:url" content="${BASE}${lang.dir}${path}">`,
        `<meta property="og:locale" content="${lang.og}">`,
        `<link rel="canonical" href="${BASE}${lang.dir}${path}">`,
        ...LANGS.map((l) => `<link rel="alternate" hreflang="${l.html}" href="${BASE}${l.dir}${path}">`),
        `<link rel="alternate" hreflang="x-default" href="${BASE}en/${path}">`,
        ...(lang.dir ? [] : [redirect(path)]),
        THEME,
      ].join('\n'),
      tools: `<div class="tools"><details class="drop langs"><summary aria-label="${text.lang}: ${lang.name}">${lang.name}</summary><div>${links.join('')}</div></details><button id="theme" type="button" aria-label="${text.dark}" title="${text.dark}"></button></div>`,
      modCards: modCards(text, lang.code, root),
      playTiles: playTiles(text, lang.code, root),
      extTiles: extTiles(text, lang.code, root),
      panels: panels(text, lang.code, root),
      ...siteNav(text, file, root, links),
      ...titleLines(text, 'pH1'),
      ...titleLines(text, 'gH1'),
      ...titleLines(text, 'oH1'),
      words: JSON.stringify({ level: text.level, shouts: text.shouts }),
    };
    if (file === 'mod-guide.html') Object.assign(values, guide(lang.code, values));
    const page = read(`templates/${file}`).replace(/\{\{(\w+)\}\}/g, (_, k) => {
      if (!(k in values)) throw new Error(`templates/${file}: unknown {{${k}}}`);
      return values[k];
    });
    writeFileSync(new URL(`site/${lang.dir}${file}`, import.meta.url), page);
  }
}
// The level hall became the games page. Its old address still works.
for (const lang of LANGS) {
  writeFileSync(new URL(`site/${lang.dir}play.html`, import.meta.url), `<!DOCTYPE html>
<html lang="${lang.html}">
<head>
<meta charset="utf-8">
<title>Browsiege</title>
<link rel="canonical" href="${BASE}${lang.dir}games.html">
<script>location.replace('games.html' + location.hash)</script>
<meta http-equiv="refresh" content="0;url=games.html">
</head>
<body><a href="games.html">Browsiege</a></body>
</html>
`);
}
console.log(`Built ${LANGS.length * Object.keys(PAGES).length} pages.`);
