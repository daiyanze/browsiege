// The home page, the level hall and the art packs are all demo levels. The honey badger on the poster is the
// player: it runs to whatever you click and smashes it, or you walk it with WASD and swing with the space bar.
// A page needs .hero (the first poster), #page, #war, #fix, #lv and #words. The badger waits at .spot, or on the
// home page beside the title. Optional: #bits, a canvas for loose pixels, and [data-first], what it hits on arrival.
// Anything marked data-s breaks; the number is how many hits it takes. Positions are page coordinates;
// the #war canvas covers the viewport and is drawn shifted by the scroll offset.
(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow = matchMedia('(max-width:800px),(max-width:1000px) and (orientation:portrait)'); // as in home.css, packs.css and play.css
  const rnd = (a, b) => a + Math.random() * (b - a);
  const mid = (a, x, b) => Math.max(a, Math.min(b, x));
  const base = `${document.currentScript.src.replace(/[^/]*$/, '')}home/`; // translated pages sit one folder down
  const WORDS = JSON.parse($('#words').textContent);
  const page = $('#page');
  const hero = $('.hero');
  const fixBtn = $('#fix');
  const canvas = $('#war');
  const g = canvas.getContext('2d');
  const sky = $('#bits');
  const s = sky?.getContext('2d');
  const spot = $('.spot');

  const films = new IntersectionObserver((list) => {
    for (const e of list) if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause();
  });
  // Films marked data-hover belong to the cards of the games page, see games.js.
  for (const v of $$('video:not([data-hover])')) if (calm) v.controls = true; else films.observe(v);

  // ---- What can break. Titles break per letter, running text per clause.
  const wrap = (el, parts) => {
    el.textContent = '';
    for (const t of parts) {
      const i = document.createElement('i');
      i.dataset.s = 1;
      i.textContent = t;
      el.append(i);
    }
  };
  $$('h1 > span').forEach((d) => wrap(d, [...d.textContent]));
  $$('.c').forEach((d) => {
    const text = d.textContent;
    d.setAttribute('aria-label', text);
    d.textContent = '';
    // Letters may only wrap between words, or between clauses in Chinese.
    for (const part of text.split(/(?<=[，。])|(?<= )/)) {
      const word = document.createElement('span');
      word.setAttribute('aria-hidden', 'true');
      wrap(word, [...part.trimEnd()]);
      d.append(word, part.endsWith(' ') ? ' ' : '');
    }
  });
  $$('.k').forEach((d) => wrap(d, d.textContent.split(/(?<=[，。、！？])|(?<=[,.:;!?] )/)));

  // ---- The badger, in the units of its drawings: 500 wide, 750 high, feet at y 582, shoulders at y 430.
  const FEET = 582 + 150;
  const SHOULDER = 152; // above the feet
  const REACH = 424; // shoulders to the middle of the hammer
  const ART = ['stand', 'away', 'left', 'right', 'raised', 'body', 'arms', 'foot', 'mod'];
  const art = {};
  const load = (name) => {
    const img = new Image();
    img.src = `${base}${name}.svg`;
    return img.decode().then(() => { art[name] = img; });
  };
  // Drawings become bitmaps once per theme. On dark pages they get a light outline, the badger is nearly black.
  let sprite = {};
  const bake = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    const q = mid(0.5, k * dpr * 1.2, 2);
    sprite = {};
    for (const name of ART) {
      const img = art[name];
      const c = document.createElement('canvas');
      c.width = img.width * q;
      c.height = img.height * q;
      const k = c.getContext('2d');
      if (dark) {
        for (const [x, y] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) k.drawImage(img, x * q, y * q, c.width, c.height);
        k.globalCompositeOperation = 'source-in';
        k.fillStyle = '#8d879e';
        k.fillRect(0, 0, c.width, c.height);
        k.globalCompositeOperation = 'source-over';
      }
      k.drawImage(img, 0, 0, c.width, c.height);
      sprite[name] = Object.assign(c, { w: img.width, h: img.height });
    }
  };

  let W = 0;
  let H = 0;
  let dpr = 1;
  let foot = 0; // where the poster ends
  let k = 0.34; // size of the badger
  const home = () => {
    if (spot) {
      const b = box(spot);
      return { x: b.x + b.w / 2, y: b.y + b.h };
    }
    return narrow.matches ? { x: W * 0.7, y: $('.say').offsetTop - 4 } : { x: W * 0.68, y: foot * 0.94 };
  };

  const HIT = 0.4; // seconds for one blow, the hammer lands after LAND
  const LAND = 0.14;
  const me = { x: 0, y: 0, dir: 'raised', t: 0, hit: 0, landed: true, moving: false, idle: 0, angle: 0, arm: 1 };
  let queue = [];
  let walk = null;
  let mods = [];
  let bits = [];
  let rings = [];
  let broken = 0;
  let shake = 0;
  let steered = -1e9; // last time the keyboard moved the badger
  const keys = new Set();
  const MAX_BITS = 3000;

  // ---- Loose pixels in the sky of the poster. They keep clear of the title, the header and the badger's place.
  const COLOURS = ['#fff', '#1d1a24', '#ffd400', '#0b57ff', '#8fd8cf', '#ffc24a'];
  const DUST = Array.from({ length: 150 }, (_, i) => {
    const a = i * 2.4;
    const r = 0.12 + 0.5 * Math.sqrt(((i * 37) % 150) / 150);
    return { x: 0.7 + Math.cos(a) * r * 0.62, y: 0.46 + Math.sin(a) * r, s: 5 + ((i * 7) % 4) * 5, c: COLOURS[i % 6], v: 0.3 + (i % 5) / 6 };
  });
  let dust = [];

  const resize = () => {
    W = document.documentElement.clientWidth;
    H = innerHeight;
    dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    foot = hero.offsetHeight;
    const wide = !narrow.matches;
    k = wide ? 0.34 : 0.24;
    if (!sky) return;
    sky.width = hero.clientWidth;
    sky.height = foot;
    const say = $('.say');
    const [fx, fy, fw, fh] = wide ? [0.68, 0.8, 0.09, 0.18] : [0.7, 0.42, 0.24, 0.14];
    dust = DUST.map((p) => ({ ...p, x: p.x * W, y: p.y * foot, s: wide ? p.s : p.s * 0.6 })).filter((p) => Math.hypot((p.x - W * fx) / (W * fw), (p.y - foot * fy) / (foot * fh)) > 1
      && !(p.x < say.offsetLeft + say.offsetWidth + 20 && p.y > say.offsetTop - 30) && (wide || p.y < foot / 2) && p.y > 80
      && !(wide && p.x > W * 0.72 && p.y > foot * 0.4 && (p.y < foot * 0.62 || p.y > foot * 0.8)));
  };

  const box = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
  };

  // Draws an element's background, picture and text onto a tiny canvas; each pixel becomes a chunk.
  function chunks(el) {
    const b = box(el);
    const q = Math.max(3, Math.min(14, Math.round(Math.sqrt((b.w * b.h) / 420))));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(b.w / q));
    c.height = Math.max(1, Math.ceil(b.h / q));
    const k = c.getContext('2d', { willReadFrequently: true });
    k.scale(1 / q, 1 / q);
    const css = getComputedStyle(el);
    k.fillStyle = css.backgroundColor;
    k.fillRect(0, 0, b.w, b.h);
    const pic = el.matches('img') ? el : el.querySelector('img, video');
    const pw = pic && (pic.naturalWidth || pic.videoWidth);
    if (pw) {
      const f = Math.max(b.w / pw, b.h / (pic.naturalHeight || pic.videoHeight));
      k.drawImage(pic, 0, 0, pw * f, (pic.naturalHeight || pic.videoHeight) * f);
    }
    k.fillStyle = css.color;
    k.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    k.textBaseline = 'middle';
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      for (let i = 0; i < n.data.length; i++) {
        range.setStart(n, i);
        range.setEnd(n, i + 1);
        const r = range.getBoundingClientRect();
        if (r.width) k.fillText(n.data[i], r.left + scrollX - b.x, r.top + scrollY - b.y + r.height / 2);
      }
    }
    const px = k.getImageData(0, 0, c.width, c.height).data;
    const out = [];
    for (let y = 0; y < c.height; y++) {
      for (let x = 0; x < c.width; x++) {
        const i = (y * c.width + x) * 4;
        if (px[i + 3] > 80) out.push({ x: b.x + x * q, y: b.y + y * q, q, c: `rgb(${px[i]},${px[i + 1]},${px[i + 2]})` });
      }
    }
    return { b, out };
  }

  // Chunks fly away from the hammer and stay where they land. near: only those this close to the blow.
  function burst(el, at, near) {
    const { b, out } = chunks(el);
    const floor = b.y + b.h;
    const spread = Math.min(b.h * 0.28, 60);
    const drop = floor < foot ? Math.min(230, foot - 14 - floor) : 14; // on the poster rubble rains down
    const push = Math.min(floor < foot ? 130 : 320, b.w + 80);
    for (const c of out) {
      if (near && Math.hypot(c.x - at.x, c.y - at.y) > near) continue;
      const y = near ? at.y + rnd(near * 0.5, near * 1.6) : (drop > 14 ? floor - spread + (drop + spread) * Math.random() ** 1.7 : rnd(floor - spread, floor + drop));
      bits.push({ x: c.x, y, z: Math.max(0, y - c.y), q: c.q * rnd(0.7, 1.15), c: c.c, vx: rnd(-1, 1) * push + mid(-260, (c.x - at.x) * 1.6, 260), vz: rnd(80, 520), live: true });
    }
    if (bits.length > MAX_BITS) bits.splice(0, bits.length - MAX_BITS);
  }

  function report() {
    const level = Math.min(5, Math.floor(broken / 3));
    $$('#lv i').forEach((d, i) => d.classList.toggle('on', i < level));
    $('#lv').setAttribute('aria-label', `${WORDS.level} ${level}`);
    fixBtn.disabled = !$('[data-hp]');
    while (mods.length < Math.min(4, level)) {
      const i = mods.length;
      mods.push({ x: scrollX + (i % 2 ? -60 : W + 60), y: scrollY + rnd(H * 0.5, H * 0.95), side: i % 2 ? -1 : 1, keep: 0.75 + i * 0.22, say: WORDS.shouts[i], sayT: 2.4, t: rnd(0, 1), z: 0, vz: 0, vx: 0 });
    }
  }

  function strike(el, at) {
    const hp = +(el.dataset.hp || el.dataset.s) - 1;
    el.dataset.hp = hp;
    if (hp > 0) {
      const b = box(el);
      burst(el, at, 40);
      const hole = document.createElement('span');
      hole.className = 'hole';
      hole.style.left = `${mid(8, ((at.x - b.x) / b.w) * 100, 92)}%`;
      hole.style.top = `${mid(8, ((at.y - b.y) / b.h) * 100, 92)}%`;
      if (!el.matches('img')) el.append(hole);
      el.style.transform = `rotate(${rnd(0.8, 2) * (at.x < b.x + b.w / 2 ? -1 : 1)}deg)`;
    } else {
      burst(el, at);
      el.classList.add('dead');
      broken++;
    }
    report();
  }

  // The hammer comes down at a point: whatever is there breaks, and moderators go flying.
  function land() {
    me.landed = true;
    const at = me.at;
    shake = calm ? 0 : 5 + k * 9;
    rings.push({ ...at, r: 150 * k, t: 0 });
    const el = me.target && !me.target.classList.contains('dead') ? me.target : null;
    if (el) strike(el, at);
    // A big hammer takes the neighbours along.
    const r = 74 * k;
    for (const n of $$('.bit[data-s], h1 i, .c i, .k i, kbd')) {
      if (n === el || n.classList.contains('dead')) continue;
      const b = box(n);
      const x = b.x + b.w / 2;
      const y = b.y + b.h / 2;
      if (Math.abs(x - at.x) < r && Math.abs(y - at.y) < r) strike(n, at);
    }
    for (const m of mods) {
      if (m.z || Math.hypot(m.x - at.x, m.y - 40 - at.y) > 150 * k + 30) continue;
      m.vx = (Math.sign(m.x - at.x) || 1) * rnd(500, 900);
      m.vz = rnd(700, 1000);
      m.z = 1;
      m.sayT = 0;
    }
  }

  // Where to stand so that the hammer comes down on a point: beside it, or below it when it is high up.
  function stance(p) {
    const y = Math.min(mid(p.y + 6, scrollY + 80 + 540 * k, p.y + (SHOULDER + REACH * 0.86) * k), page.offsetHeight - 8);
    const up = y - SHOULDER * k - p.y;
    const dx = Math.sqrt(Math.max(0, (REACH * k) ** 2 - up * up));
    const edge = 120 * k;
    const sides = [p.x + dx, p.x - dx].filter((x) => x > edge && x < W - edge);
    const x = sides.sort((a, b) => Math.abs(a - me.x) - Math.abs(b - me.x))[0] ?? mid(edge, p.x + (p.x < W / 2 ? dx : -dx), W - edge);
    return { x, y };
  }

  function swing(at, target) {
    const dx = at.x - me.x;
    const dy = me.y - SHOULDER * k - at.y;
    Object.assign(me, { at, target, hit: HIT, landed: false, idle: 0, moving: false, angle: Math.atan2(dx, dy), arm: mid(0.5, Math.hypot(dx, dy) / (REACH * k), 1.2) });
  }

  // Space: the nearest whole thing within reach, or the ground in front.
  function swingHere() {
    if (me.hit > 0) return;
    const from = { x: me.x, y: me.y - SHOULDER * k };
    let best = null;
    let least = REACH * k * 1.15;
    for (const el of $$('[data-s]:not(.dead)')) {
      const b = box(el);
      if (!b.w) continue;
      const p = { x: mid(b.x, from.x + (me.dir === 'left' ? -1 : 1) * 200 * k, b.x + b.w), y: mid(b.y, from.y + 90 * k, b.y + b.h) };
      const d = Math.hypot(p.x - from.x, p.y - from.y);
      if (d < least && p.y > scrollY + 60) { least = d; best = { el, p }; }
    }
    if (best) swing(best.p, best.el);
    else swing({ x: me.x + (me.dir === 'left' ? -1 : 1) * REACH * k * 0.94, y: me.y }, null);
  }

  page.addEventListener('click', (ev) => {
    if (ev.target.closest('a, button, summary, header, footer, code, [data-sheet]')) return;
    const el = ev.target.closest('[data-s]');
    const p = { x: ev.pageX, y: ev.pageY };
    me.idle = 0;
    if (el && !el.classList.contains('dead')) {
      walk = null;
      if (queue.length > 5) queue.shift();
      queue.push({ el, p });
    } else {
      queue = [];
      walk = p;
    }
  });

  const STEP = { KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (STEP[e.code]) keys.add(e.code);
    // The space bar still scrolls the page, and presses buttons, until the badger has been walked by hand.
    if (e.code === 'Space' && performance.now() - steered < 8000 && !e.target.closest('a, button, summary, video')) {
      e.preventDefault();
      steered = performance.now();
      swingHere();
    }
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

  fixBtn.addEventListener('click', () => {
    for (const el of $$('[data-hp]')) {
      el.classList.remove('dead');
      el.style.transform = '';
      delete el.dataset.hp;
    }
    $$('.hole').forEach((h) => h.remove());
    bits = [];
    mods = [];
    queue = [];
    walk = null;
    broken = 0;
    report();
  });

  function step(dt) {
    me.t += dt;
    if (me.hit > 0) {
      me.hit -= dt;
      if (!me.landed && me.hit < HIT - LAND) land();
    }
    const top = scrollY + 68;
    const bottom = scrollY + H;
    let vx = 0;
    let vy = 0;
    for (const c of keys) { vx += STEP[c][0]; vy += STEP[c][1]; }
    if (vx || vy) {
      queue = [];
      walk = null;
      steered = performance.now();
      if (vy > 0 && me.y > bottom - 110) scrollBy({ top: 620 * dt, behavior: 'instant' });
      if (vy < 0 && me.y < top + 480 * k) scrollBy({ top: -620 * dt, behavior: 'instant' });
    } else {
      // Scrolled out of sight: come running back in from the nearest edge.
      const above = me.y < top + 10;
      if (above || me.y - 600 * k > bottom) {
        const h = home();
        const back = scrollY < foot * 0.35;
        me.y = above ? top + 12 : bottom + 420 * k;
        me.x = back ? h.x : W - 200 * k;
        if (!queue.length) walk = back ? h : { x: W - 200 * k, y: scrollY + H * 0.86 };
      }
      if (me.hit <= 0) {
        while (queue.length && queue[0].el.classList.contains('dead')) queue.shift();
        let goal = walk;
        if (queue.length) goal = stance(queue[0].p);
        if (goal) {
          const dx = goal.x - me.x;
          const dy = goal.y - me.y;
          const d = Math.hypot(dx, dy);
          if (d < 12) {
            walk = null;
            if (queue.length) {
              const { el, p } = queue.shift();
              swing(p, el);
            }
          } else {
            vx = dx / d;
            vy = dy / d;
          }
        }
      }
    }
    const len = Math.hypot(vx, vy);
    me.moving = len > 0 && me.hit <= 0;
    if (me.moving) {
      const v = (560 + 620 * k) * dt;
      me.x = mid(60 * k, me.x + (vx / len) * v, W - 60 * k);
      me.y = mid(Math.min(foot - 10, 68 + 430 * k), me.y + (vy / len) * v, page.offsetHeight - 6);
      me.dir = Math.abs(vx) > Math.abs(vy) * 0.6 ? (vx > 0 ? 'right' : 'left') : vy > 0 ? 'stand' : 'away';
      me.idle = 0;
    } else if (me.hit <= 0) {
      me.idle += dt;
      if (me.idle > 0.25 && me.dir !== 'raised') me.dir = 'stand';
      // Back to its place on the poster, so the text can be read again.
      if (me.idle > 2.6 && me.y <= foot && !walk && scrollY < foot * 0.6 && performance.now() - steered > 8000) {
        const h = home();
        if (Math.hypot(h.x - me.x, h.y - me.y) > 20) walk = h;
        else me.dir = 'raised';
      }
    }

    mods = mods.filter((m) => {
      m.t += dt;
      m.sayT -= dt;
      if (m.z) {
        m.x += m.vx * dt;
        m.z += m.vz * dt;
        m.vz -= 1900 * dt;
        return m.z > -H && m.x > -200 && m.x < W + 200;
      }
      const goal = { x: me.x + m.side * (220 * m.keep * k + 60), y: me.y + 10 };
      const dx = goal.x - m.x;
      const dy = goal.y - m.y;
      const d = Math.hypot(dx, dy);
      m.moving = d > 14;
      if (m.moving) {
        const v = d > H ? 1100 : 210;
        m.x += (dx / d) * v * dt;
        m.y += (dy / d) * v * dt;
      } else if (m.sayT < -3) m.sayT = 1.6;
      return true;
    });

    for (const b of bits) {
      if (!b.live) continue;
      b.vz -= 1700 * dt;
      b.z += b.vz * dt;
      b.x += b.vx * dt;
      if (b.z <= 0) {
        b.z = 0;
        b.vx *= 0.4;
        if (b.vz < -160) b.vz *= -0.28;
        else b.live = false;
      }
    }
    rings = rings.filter((r) => (r.t += dt) < 0.28);
    shake *= 0.86;
  }

  const put = (name, k, x = 0, y = 0) => {
    const c = sprite[name];
    g.drawImage(c, x * k, y * k, c.w * k, c.h * k);
  };

  function drawBadger() {
    g.fillStyle = '#0003';
    g.beginPath();
    g.ellipse(me.x, me.y - 4 * k, 150 * k, 24 * k, 0, 0, 7);
    g.fill();
    g.save();
    g.translate(me.x, me.y);
    if (me.hit > 0) {
      // Wind up a little, come down fast, rest on the target, lift again.
      const t = HIT - me.hit;
      const a = t < 0.06 ? -0.12 * (t / 0.06) : t < LAND ? -0.12 + 1.12 * ((t - 0.06) / (LAND - 0.06)) ** 2 : t < 0.28 ? 1 : 1 - ((t - 0.28) / (HIT - 0.28)) * 0.85;
      const down = t >= LAND && t < 0.24;
      g.scale(down ? 1.07 : 1, down ? 0.92 : 1);
      g.save();
      g.translate(0, -SHOULDER * k);
      g.rotate(me.angle * a);
      const f = 1 + (me.arm - 1) * mid(0, a, 1);
      g.scale(f, f);
      put('arms', k, -250, -580);
      g.restore();
      put('body', k, -250, -FEET);
    } else if (me.moving) {
      const p = me.t * 15;
      const lift = [Math.max(0, Math.sin(p)), Math.max(0, -Math.sin(p))];
      const side = me.dir === 'left' || me.dir === 'right';
      const [a, b] = side ? [-28, 50] : [-72, 80];
      const sweep = side ? (me.dir === 'right' ? 34 : -34) : 0;
      const shift = me.dir === 'left' ? -22 : 0;
      put('foot', k, a + shift - 60 + Math.cos(p) * sweep, -66 - lift[0] * 34);
      put('foot', k, b + shift - 60 - Math.cos(p) * sweep, -66 - lift[1] * 34);
      g.translate(0, -Math.abs(Math.sin(p)) * 16 * k);
      g.rotate(side ? 0 : Math.sin(p) * 0.05);
      put(me.dir === 'raised' ? 'stand' : me.dir, k, -250, -FEET);
    } else {
      const breath = calm ? 0 : Math.sin(me.t * 2.6) * 0.012;
      g.scale(1 - breath, 1 + breath);
      if (me.dir === 'raised') put('raised', k, -250, -FEET);
      else {
        put('foot', k, -132, -66);
        put('foot', k, 20, -66);
        put('stand', k, -250, -FEET);
      }
    }
    g.restore();
  }

  function drawMod(m) {
    const mk = k * 0.55 + 0.2;
    const hop = m.moving && !m.z ? Math.abs(Math.sin(m.t * 12)) * 10 * mk : 0;
    g.fillStyle = '#0003';
    if (!m.z) {
      g.beginPath();
      g.ellipse(m.x, m.y, 60 * mk, 12 * mk, 0, 0, 7);
      g.fill();
    }
    g.save();
    g.translate(m.x, m.y - m.z - hop);
    if (m.z) g.rotate(m.t * 9 * Math.sign(m.vx));
    put('mod', mk, -96, -296);
    g.restore();
    if (m.sayT > 0) {
      g.font = '700 15px system-ui,"PingFang SC","Microsoft YaHei",sans-serif';
      const w = g.measureText(m.say).width + 18;
      const x = mid(4, m.x - w / 2, W - w - 4);
      const y = m.y - 300 * mk - 32;
      g.fillStyle = '#1d1a24';
      g.fillRect(x, y, w, 28);
      g.fillStyle = '#fff';
      g.textBaseline = 'middle';
      g.fillText(m.say, x + 9, y + 15);
    }
  }

  function draw(t) {
    if (sky && scrollY < foot) {
      s.clearRect(0, 0, sky.width, sky.height);
      for (const p of dust) {
        s.fillStyle = p.c;
        s.fillRect(Math.round(p.x), Math.round(p.y + (calm ? 0 : Math.sin((t / 900) * p.v + p.x / 70) * 9)), p.s, p.s);
      }
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    g.translate(-scrollX, -scrollY);
    const y0 = scrollY - 20;
    const y1 = scrollY + H + 20;
    for (const b of bits) {
      const y = b.y - b.z;
      if (y < y0 || y > y1) continue;
      g.fillStyle = b.c;
      g.fillRect(b.x | 0, y | 0, b.q, b.q);
    }
    for (const o of [...mods, me].sort((a, b) => a.y - b.y)) if (o === me) drawBadger(); else drawMod(o);
    for (const r of rings) {
      const f = r.t / 0.28;
      g.strokeStyle = '#fff';
      g.lineWidth = Math.max(3, r.r * 0.09) * (1 - f);
      g.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = i * 0.698 + 0.2;
        g.moveTo(r.x + Math.cos(a) * r.r * (0.5 + f * 0.6), r.y + Math.sin(a) * r.r * (0.5 + f * 0.6));
        g.lineTo(r.x + Math.cos(a) * r.r * (0.8 + f * 0.8), r.y + Math.sin(a) * r.r * (0.8 + f * 0.8));
      }
      g.stroke();
    }
    $('main').style.transform = shake > 0.5 ? `translate(${rnd(-shake, shake) | 0}px,${rnd(-shake, shake) | 0}px)` : '';
  }

  let last = 0;
  const tick = (now) => {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    step(dt);
    draw(now);
    requestAnimationFrame(tick);
  };

  const header = $('header');
  const ground = () => header.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', ground, { passive: true });
  ground();

  Promise.all([document.fonts.ready, ...ART.map(load)]).then(() => {
    resize();
    bake();
    addEventListener('resize', () => { resize(); bake(); if (me.y <= foot && me.dir === 'raised') Object.assign(me, home()); });
    addEventListener('themechange', bake);
    Object.assign(me, home());
    page.classList.add('on');
    // Opening blow, only when the visitor lands at the top.
    if (!calm && scrollY < 200) {
      setTimeout(() => {
        const el = $('[data-first]');
        if (!el) return;
        const b = box(el);
        if (!broken && !queue.length && !keys.size && !walk && scrollY < 200) queue.push({ el, p: { x: b.x + b.w / 2, y: b.y + b.h / 2 } });
      }, 900);
    }
    requestAnimationFrame((t) => { last = t; tick(t); });
  });
})();
