// The page is the demo level: click anything marked data-s and the honey badger walks over and
// smashes it. data-s is how many hits it takes. Positions are page coordinates; the canvas covers
// the viewport and is drawn shifted by the scroll offset.
(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const page = $('#page');
  const canvas = $('#war');
  const g = canvas.getContext('2d');
  const fixBtn = $('#fix');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const image = (src) => Object.assign(new Image(), { src });
  const base = document.currentScript.src.replace(/[^/]*$/, ''); // translated pages sit one folder down
  const WORDS = JSON.parse($('#words').textContent);
  let badger = image(`${base}badger.png`); // columns: stand, step, step, hit. Rows: down, left, right, up
  let people = image(`${base}sheet.png`); // row 0 is the moderator
  const WALL = 34;
  const MAX_BITS = 3000;

  // Large type breaks per character, running text per clause.
  const wrap = (el, parts, hp) => {
    el.textContent = '';
    for (const t of parts) {
      const s = document.createElement('span');
      s.dataset.s = hp;
      s.textContent = t;
      el.append(s);
    }
  };
  $$('h1 div').forEach((d) => { wrap(d, [...d.textContent].map((c) => (/\s/.test(c) ? '\u00a0' : c)), 2); d.setAttribute('aria-hidden', 'true'); });
  // Headings break per character but may only wrap between words, or between clauses in Chinese.
  const heading = (el, text) => {
    el.textContent = '';
    if (el.matches('h2')) el.setAttribute('aria-label', text);
    for (const part of text.split(/(?<=[，。])|(?<= )/)) {
      const line = document.createElement('span');
      line.className = 'clause';
      if (el.matches('h2')) line.setAttribute('aria-hidden', 'true');
      wrap(line, [...part.trimEnd()], 1);
      el.append(line, part.endsWith(' ') ? ' ' : '');
    }
  };
  $$('.c').forEach((d) => heading(d, d.textContent));
  $$('.k').forEach((d) => wrap(d, d.textContent.split(/(?<=[，。、！？])|(?<=[,.:;!?] )/), 1));
  const total = $$('[data-s]').length;

  let bits = [];
  let mods = [];
  let broken = 0;
  let job = null;
  let queue = [];
  let shake = 0;
  let last = 0;
  let W = 0;
  let H = 0;
  let dpr = 1;
  const keys = new Set();
  const me = { x: -60, y: 400, dir: 0, t: 0, hit: 0, moving: false };

  const resize = () => {
    W = document.documentElement.clientWidth;
    H = innerHeight;
    dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
  };
  const box = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
  };

  // Draws an element's background, picture and text onto a tiny canvas; each pixel becomes a chunk.
  function chunks(el) {
    const b = box(el);
    const q = Math.max(3, Math.min(12, Math.round(Math.sqrt((b.w * b.h) / 420))));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(b.w / q));
    c.height = Math.max(1, Math.ceil(b.h / q));
    const k = c.getContext('2d', { willReadFrequently: true });
    k.scale(1 / q, 1 / q);
    const css = getComputedStyle(el);
    k.fillStyle = css.backgroundColor;
    k.fillRect(0, 0, b.w, b.h);
    const pic = el.matches('img') ? el : el.querySelector('img');
    if (pic && pic.complete && pic.naturalWidth) {
      const s = Math.max(b.w / pic.naturalWidth, b.h / pic.naturalHeight);
      k.drawImage(pic, 0, 0, pic.naturalWidth * s, pic.naturalHeight * s);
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

  function burst(el, share) {
    const { b, out } = chunks(el);
    const floor = b.y + b.h + (el.matches('.bd') ? WALL : 0);
    const spread = Math.min(b.h * 0.28, 60);
    const push = Math.min(260, b.w + 60);
    for (const c of out) {
      if (Math.random() > share) continue;
      const y = rnd(floor - spread, floor + 14);
      bits.push({ x: c.x, y, z: Math.max(0, y - c.y), q: c.q * rnd(0.7, 1.15), c: c.c, vx: rnd(-1, 1) * push + (c.x - me.x) * 0.4, vz: rnd(60, 420), live: true });
    }
    if (bits.length > MAX_BITS) bits.splice(0, bits.length - MAX_BITS);
  }

  function report() {
    const level = Math.min(5, Math.floor(broken / 3));
    $$('#lv i').forEach((d, i) => d.classList.toggle('on', i < level));
    $('#lv').setAttribute('aria-label', `${WORDS.level} ${level}`);
    fixBtn.disabled = !$$('[data-hp]').length;
    // The closing line reports the damage, unless the visitor is busy breaking that very line.
    const sum = $('#sum');
    if (!sum.querySelector('.dead')) {
      const text = broken === 0 ? WORDS.sum0 : broken >= total * 0.9 ? WORDS.sumAll : broken === 1 ? WORDS.sumOne : WORDS.sumMany.replace('{n}', broken);
      if (sum.getAttribute('aria-label') !== text) heading(sum, text);
    }
    while (mods.length < Math.min(4, level)) {
      const i = mods.length;
      mods.push({ x: scrollX + W + 30 + i * 50, y: scrollY + rnd(H * 0.4, H * 0.85), keep: 60 + i * 34, say: WORDS.shouts[i], sayT: 2.4, t: 0, moving: true, flip: true });
    }
  }

  function strike(el) {
    if (el.classList.contains('dead')) return;
    const hp = +(el.dataset.hp || el.dataset.s) - 1;
    el.dataset.hp = hp;
    shake = calm ? 0 : 8;
    if (hp > 0) {
      burst(el, 0.12);
      const r = rnd(5, 11) * (Math.random() < 0.5 ? -1 : 1);
      el.style.transform = el.matches('.bd, img') ? `rotate(${r * 0.18}deg)` : `translateY(${rnd(4, 14)}px) rotate(${r}deg)`;
    } else {
      burst(el, 1);
      el.classList.add('dead');
      broken++;
    }
    report();
  }

  // Where to stand to hit an element: at its foot, near the click.
  function spot(el, clickX) {
    const b = box(el);
    const x = clickX ?? b.x + b.w / 2;
    const foot = el.matches('.bd') ? WALL + 12 : b.h > 90 ? 0 : 20;
    return { x: Math.max(40, Math.min(W - 40, x)), y: Math.min(page.offsetHeight - 8, b.y + b.h + foot) };
  }

  page.addEventListener('click', (ev) => {
    if (ev.target.closest('a, button, header, code')) return;
    queue = [];
    const el = ev.target.closest('[data-s]');
    job = el && !el.classList.contains('dead') ? { el, ...spot(el, ev.pageX) } : { x: ev.pageX, y: ev.pageY };
  });
  const STEP = { KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
  addEventListener('keydown', (e) => { if (STEP[e.code] && !e.ctrlKey && !e.metaKey && !e.altKey) keys.add(e.code); });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

  fixBtn.addEventListener('click', () => {
    $$('[data-s]').forEach((el) => {
      el.classList.remove('dead');
      el.style.transform = '';
      delete el.dataset.hp;
    });
    bits = [];
    mods = [];
    queue = [];
    broken = 0;
    job = null;
    report();
  });

  function step(dt) {
    me.t += dt;
    me.hit = Math.max(0, me.hit - dt);
    let vx = 0;
    let vy = 0;
    for (const k of keys) { vx += STEP[k][0]; vy += STEP[k][1]; }
    const top = scrollY + 68;
    const bottom = scrollY + H;
    if (vx || vy) {
      job = null;
      queue = [];
      if (vy > 0 && me.y > bottom - 140) scrollBy({ top: 420 * dt, behavior: 'instant' });
      if (vy < 0 && me.y < top + 160) scrollBy({ top: -420 * dt, behavior: 'instant' });
    } else {
      // Scrolled out of sight: come running back in from the nearest edge.
      const above = me.y < top;
      if (above || me.y > bottom + 130) {
        me.x = W - 60;
        me.y = above ? top : bottom + 130;
        if (!job) job = { x: W - 60, y: scrollY + H * (above ? 0.45 : 0.8) };
      }
      if (!job && queue.length && me.hit <= 0) {
        const el = queue.shift();
        job = { el, ...spot(el) };
      }
    }
    if (job && me.hit <= 0) {
      const dx = job.x - me.x;
      const dy = job.y - me.y;
      const d = Math.hypot(dx, dy);
      if (d < 8) {
        const { el } = job;
        job = null;
        if (el) {
          me.hit = 0.38;
          me.dir = 0;
          setTimeout(() => strike(el), 130);
        }
      } else {
        vx = dx / d;
        vy = dy / d;
      }
    }
    const len = Math.hypot(vx, vy);
    me.moving = len > 0 && me.hit <= 0;
    if (me.moving) {
      me.x = Math.max(20, Math.min(W - 20, me.x + (vx / len) * 460 * dt));
      me.y = Math.max(140, Math.min(page.offsetHeight - 6, me.y + (vy / len) * 460 * dt));
      me.dir = Math.abs(vx) > Math.abs(vy) * 0.8 ? (vx > 0 ? 2 : 1) : vy > 0 ? 0 : 3;
    }
    for (const m of mods) {
      m.t += dt;
      m.sayT -= dt;
      const dx = me.x - m.x;
      const dy = me.y - m.y;
      const d = Math.hypot(dx, dy);
      m.moving = d > m.keep;
      m.flip = dx < 0;
      if (m.moving) {
        const v = d > H ? 900 : 160;
        m.x += (dx / d) * v * dt;
        m.y += (dy / d) * v * dt;
      } else if (m.sayT < -3) m.sayT = 1.6;
    }
    for (const b of bits) {
      if (!b.live) continue;
      b.vz -= 1500 * dt;
      b.z += b.vz * dt;
      b.x += b.vx * dt;
      if (b.z <= 0) {
        b.z = 0;
        b.vx *= 0.4;
        if (b.vz < -160) b.vz *= -0.28;
        else b.live = false;
      }
    }
    shake *= 0.86;
  }

  function draw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    g.translate(-scrollX, -scrollY);
    g.imageSmoothingEnabled = false;
    const y0 = scrollY - 20;
    const y1 = scrollY + H + 20;
    for (const b of bits) {
      const y = b.y - b.z;
      if (y < y0 || y > y1) continue;
      g.fillStyle = b.c;
      g.fillRect(b.x | 0, y | 0, b.q, b.q);
    }
    const shadow = (x, y, rx, ry) => {
      g.fillStyle = '#0003';
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, 7);
      g.fill();
    };
    for (const o of [...mods, me].sort((a, b) => a.y - b.y)) {
      const walk = [1, 0, 2, 0][Math.floor(o.t * 9) % 4];
      if (o === me) {
        const s = W < 760 ? 1.5 : 2.2;
        const f = me.hit > 0 ? 3 : me.moving ? walk : 0;
        shadow(me.x, me.y - 1, 13 * s, 4 * s);
        g.drawImage(badger, f * 58, me.dir * 68, 58, 68, (me.x - 29 * s) | 0, (me.y - 64 * s) | 0, 58 * s, 68 * s);
        continue;
      }
      const s = 1.4;
      shadow(o.x, o.y, 15, 5);
      g.save();
      g.translate(o.x | 0, (o.y + 4) | 0);
      if (o.flip) g.scale(-1, 1);
      g.drawImage(people, (3 + (o.moving ? walk : 0)) * 64, 0, 64, 84, -32 * s, -84 * s, 64 * s, 84 * s);
      g.restore();
      if (o.sayT > 0) {
        g.font = '600 13px system-ui,"PingFang SC","Microsoft YaHei",sans-serif';
        const w = g.measureText(o.say).width + 14;
        g.fillStyle = '#10182c';
        g.fillRect(o.x - w / 2, o.y - 88, w, 22);
        g.fillStyle = '#fff';
        g.textBaseline = 'middle';
        g.fillText(o.say, o.x - w / 2 + 7, o.y - 76);
      }
    }
    $('main').style.transform = shake > 0.5 ? `translate(${rnd(-shake, shake) | 0}px,${rnd(-shake, shake) | 0}px)` : '';
  }

  function tick(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    step(dt);
    draw();
    requestAnimationFrame(tick);
  }

  // The sprites are nearly black, so on dark pages they get a light outline.
  const plain = [badger, people];
  const halo = (img, px) => {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const k = c.getContext('2d');
    for (const [x, y] of [[px, 0], [-px, 0], [0, px], [0, -px]]) k.drawImage(img, x, y);
    k.globalCompositeOperation = 'source-in';
    k.fillStyle = '#8d879e';
    k.fillRect(0, 0, c.width, c.height);
    k.globalCompositeOperation = 'source-over';
    k.drawImage(img, 0, 0);
    return c;
  };
  const dress = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    badger = dark ? halo(plain[0], 1) : plain[0];
    people = dark ? halo(plain[1], 2) : plain[1];
  };

  const heroPic = $('.hero .bd img');
  Promise.allSettled([document.fonts.load('900 90px Site', '网页'), badger.decode(), people.decode(), heroPic.decode()]).then(() => {
    resize();
    addEventListener('resize', resize);
    dress();
    addEventListener('themechange', dress);
    page.classList.add('on');
    me.y = scrollY + H * 0.6;
    // Opening demonstration, only when the visitor lands at the top.
    const letters = $$('h1 span');
    const opening = scrollY < 200 ? [letters[3], heroPic.parentNode, letters[4], letters[4]] : [];
    if (calm) {
      for (const el of opening) {
        Object.assign(me, spot(el));
        strike(el);
      }
      for (let i = 0; i < 120; i++) step(0.03);
    } else queue = opening;
    requestAnimationFrame((t) => { last = t; tick(t); });
  });
})();
