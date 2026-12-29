// The mod guide (templates/mod-guide.html): its tables, code samples and contents list.
// Texts are in i18n/guide/<lang>.json, samples in this folder. build.mjs calls guide().
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

// Section ids, in order. Each has a heading `h_<id>` in the texts.
const SECTIONS = ['first', 'head', 'numbers', 'hooks', 'weapon', 'foe', 'picture', 'boost', 'game', 'limits', 'errors', 'share'];

// What the game has: hp, speed, touch damage, bytes / damage, seconds between shots, range / price, how often.
// The names come from the game's own texts. When its balance changes, change it here too.
const FOES = { popup: [10, 92, 8, 1], banner: [22, 560, 16, 2], note: [8, 135, 6, 1], timer: [14, 120, 0, 2], cookie: [45, 58, 12, 3], crumb: [6, 125, 5, 0], video: [30, 72, 8, 3], captcha: [36, 60, 8, 3], wheel: [900, 42, 14, 25], boss: [8000, 170, 14, 60], autoUpdate: [34, 80, 8, 3], pageLoad: [34, 88, 12, 3], helpChat: [28, 84, 8, 3], chatLine: [2, 104, 8, 0], payWall: [60, 50, 12, 4], privateTab: [24, 112, 0, 3], tourGuide: [100, 150, 0, 10], fakeClose: [95, 72, 9, 8], unreadDot: [90, 58, 9, 8], grabCart: [110, 135, 6, 6], liveRoom: [210, 60, 10, 12], slideLock: [180, 62, 10, 12], blueScreen: [220, 52, 10, 12], hungWindow: [230, 128, 12, 12], textTrain: [230, 290, 11, 14], stuckBar: [230, 70, 12, 14], endlessFeed: [270, 120, 11, 25], miniPlayer: [240, 0, 10, 14], stopLight: [240, 46, 10, 14], tabHoard: [280, 56, 12, 10], setupWizard: [620, 60, 14, 60], flyText: [260, 56, 10, 15], nightMode: [240, 66, 10, 15], copyPaste: [250, 64, 10, 15], spamStorm: [300, 70, 14, 25], offLine: [260, 66, 10, 16], memLeak: [280, 64, 12, 16], fakeScan: [270, 70, 10, 16], popKing: [1050, 44, 16, 80], appShot: [62, 80, 8, 3], appFast: [62, 96, 10, 3], appWall: [62, 84, 8, 3], mailAsk: [14, 128, 5, 1], rateUs: [40, 62, 9, 3], allowBox: [20, 84, 8, 2], noImage: [26, 66, 9, 2], picBit: [5, 190, 6, 0], floatBall: [16, 165, 8, 2], deadLink: [16, 86, 6, 2], fillText: [9, 96, 7, 1], fakeMouse: [24, 92, 10, 3], dropMenu: [30, 92, 8, 3], loudAd: [28, 80, 8, 3], lowPower: [30, 70, 8, 3], toolTip: [16, 0, 0, 2], dateBook: [105, 62, 8, 10], mapPin: [95, 120, 0, 8], weakPass: [80, 66, 9, 8], trashCan: [110, 60, 8, 8], lootBox: [900, 42, 14, 25], rainApp: [190, 64, 8, 12], survey: [190, 58, 10, 12], brokeDisk: [230, 60, 11, 12], jamPrint: [195, 56, 11, 12], trapSub: [4000, 60, 14, 60], voiceBot: [230, 56, 10, 14], zoomLens: [240, 70, 10, 14], lostRoute: [270, 60, 12, 25], zipPack: [190, 70, 12, 14], groupCall: [250, 60, 10, 14], mixLang: [260, 60, 10, 14], dataHall: [820, 48, 14, 60], topThree: [260, 58, 10, 15], adWall: [230, 62, 11, 15], hotServer: [280, 56, 11, 15], botNet: [245, 54, 13, 25], badCert: [250, 62, 10, 16], sendAway: [270, 60, 10, 16], undoArrow: [230, 68, 10, 16], lockGang: [1250, 46, 16, 80], appQuit: [1, 175, 0, 0], appNode: [26, 0, 8, 1], appKey: [40, 125, 0, 2], appBit: [20, 70, 8, 1] };
const WEAPONS = { hammer: [20, 0.6, 74], pistol: [8, 0.35, 320], shield: [11, 0.32, 56], rocket: [30, 1.8, 340], spread: [6, 0.9, 185], dart: [12, 1.1, 240], loadBeam: [24, 1.5, 300], pinMine: [34, 1.5, 58], webCrawler: [15, 0.5, 420], wifiRouter: [18, 1.7, 125], scrollSaw: [6, 0.13, 66], lagGun: [11, 0.45, 270] };
// The first 12 are the ones that `like` accepts.
const BOOSTS = { damage: [18, 99], haste: [18, 8], crit: [18, 6], multi: [24, 3], maxHp: [15, 99], regen: [15, 6], armor: [17, 5], dodge: [17, 5], speed: [15, 5], range: [15, 4], magnet: [12, 4], calm: [14, 4], boldLine: [17, 5], hotKey: [17, 5], autoClick: [24, 3], redDot: [25, 3], forceQuit: [36, 1], adminMode: [36, 1], passLock: [16, 4], twoFactor: [26, 2], sandBox: [22, 2], fireWall: [24, 2], backupDisk: [40, 1], recycleBin: [17, 5], autoFill: [25, 2], softReload: [25, 2], hardReset: [34, 1], deskLink: [15, 4], turboMode: [19, 2], backKey: [17, 1], preLoad: [22, 2], saleCode: [16, 3], cashBack: [22, 2], thirdParty: [22, 2], forYou: [30, 1], popupSub: [36, 1], zoomIn: [17, 4], doubleClick: [26, 2], shareBtn: [26, 3], fanCount: [34, 1], lowBattery: [32, 1], dockStation: [8, 4], bookMark: [16, 5], muteKey: [18, 1], highPing: [24, 3], cloudSync: [22, 3], mousePad: [16, 5], piggyBank: [24, 1] };
// Usual value, lowest and highest allowed.
const RULES = { crowd: [1, 0.2, 3], waveTime: [1, 0.4, 2], bytes: [1, 0, 5], hpGrowth: [0.35, 0, 2], dmgGrowth: [0.04, 0, 0.5], weaponPrice: [18, 0, 200], priceGrowth: [0.15, 0, 1], startBytes: [0, 0, 500] };
const PLAYER = { hp: [100, 1, 1000], speed: [190, 80, 400], magnet: [90, 20, 600] };

// Rows whose explanation is in the texts, under `<table>.<key>`.
const LISTS = {
  head: ['api', 'id', 'version', 'name', 'about', 'author'],
  hooks: ['runStart(game)', 'waveStart(game)', 'waveEnd(game)', 'step(game, dt)', 'foeDies(game, foe)', 'playerHurt(game, dmg)'],
  weapon: ['name, about', 'short', 'dmg', 'cd', 'range', 'starter', 'sight', 'picture', 'hold', 'fire(game, shot)'],
  shot: ['shot.target', 'shot.angle', 'shot.dmg', 'shot.range', 'shot.level'],
  foe: ['hp, speed, touch, bytes', 'look', 'color', 'flies', 'heavy', 'move', 'waves', 'step(game, foe, dt)', 'dies(game, foe)'],
  boost: ['price, max', 'tier', 'picture', 'like', 'buy(game, count)'],
  see: ['game.wave', 'game.time, game.left', 'game.kills, game.bytes', 'game.field', 'game.player', 'game.run', 'game.foes(range, from)', 'game.clear(a, b)', 'game.has(id)'],
  luck: ['game.random()', 'game.between(low, high)', 'game.pick(list)'],
  act: ['game.shoot({ angle, dmg, … })', 'game.damage(foe, dmg, push)', 'game.blast(x, y, range, dmg)', 'game.spawn(kind, at, now)', 'game.bullet({ x, y, angle, speed, dmg })', 'game.hurtPlayer(dmg)', 'game.heal(hp)', 'game.drop(x, y, bytes)', 'game.after(secs, fn)'],
  show: ['game.text(x, y, words, color)', 'game.banner(big, small)', 'game.bolt(a, b, color)', 'game.burst(x, y, color, pieces)', 'game.sound(name)'],
};
const ERRORS = ['not valid JSON: …', 'Browsiege.mod() was not called', 'numbers.foes.poup: unknown key', 'numbers.player.speed: needs a number from 80 to 400', 'id: is missing', 'foes.bug.look.frames: all frames and rows need the same size', 'bug.dies: there is no foe called gost'];

const table = (head, rows) => `<div class="scroll" tabindex="0"><table${head.length === 2 ? ' class="pairs"' : ''}><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const code = (s) => `<code>${esc(s)}</code>`;

export function guide(lang, common) {
  const t = JSON.parse(read(`../i18n/guide/${lang}.json`));
  const need = (k) => {
    const v = k.split('/').reduce((o, p) => o?.[p], t);
    if (v === undefined) throw new Error(`i18n/guide/${lang}.json is missing: ${k}`);
    return v;
  };
  const n = (x) => String(x).replace('.', lang === 'zh' || lang === 'en' ? '.' : ','); // in running text and tables, never in code
  const list = (id) => table([need('c/write'), need('c/means')], LISTS[id].map((k) => [code(k), need(`${id}/${k}`)]));
  const named = (id, of, cols) => table([need('c/id'), need('c/what'), ...cols.map((c) => need(`c/${c}`))], Object.entries(of).map(([k, v]) => [code(k), need(`${id}/${k}`), ...v.map(n)]));
  const sample = (file, run = true) => {
    const js = file.endsWith('.js');
    const text = read(file).trimEnd().replace(/\{\{(\w+)\}\}/g, (_, k) => {
      const s = need(k);
      if (/['"\\]/.test(s)) throw new Error(`i18n/guide/${lang}.json: ${k} stands inside code, use curly quotes`);
      return s;
    });
    const name = run ? text.match(/"?id"?: ['"]([\w-]+)/)[1] + (js ? '.js' : '.json') : '';
    return `<figure class="code"${run ? ` data-file="${name}"` : ''}><figcaption><span>${name || 'JavaScript'}</span>${run ? `<button type="button" class="run">${need('run')}</button>` : ''}<button type="button" class="copy">${need('copy')}</button></figcaption><pre tabindex="0"><code>${esc(text)}</code></pre></figure>`;
  };

  const values = {
    ...common,
    contents: SECTIONS.map((s) => `<li><a href="#${s}">${need(`h_${s}`)}</a></li>`).join(''),
    foesTable: named('foes', FOES, ['hp', 'speed', 'touch', 'bytes']),
    weaponsTable: named('weapons', WEAPONS, ['dmg', 'cd', 'range']),
    boostsTable: named('boosts', BOOSTS, ['price', 'max']),
    playerTable: named('player', PLAYER, ['usual', 'low', 'high']),
    rulesTable: named('rules', RULES, ['usual', 'low', 'high']),
    errorsTable: table([need('c/says'), need('c/fix')], ERRORS.map((e) => [code(e), need(`errors/${e}`)])),
    ...Object.fromEntries(Object.keys(LISTS).map((k) => [`${k}List`, list(k)])),
    ...Object.fromEntries(['first.json', 'numbers.json', 'hooks.js', 'weapon.js', 'foe.js', 'picture.js', 'boost.js'].map((f) => [`${f.split('.')[0]}Code`, sample(f)])),
    wordsCode: sample('words.js', false),
  };
  values.g_copiedJson = JSON.stringify(need('copied'));
  for (const [k, v] of Object.entries(t)) if (typeof v === 'string') values[`g_${k}`] = v;
  return values;
}
