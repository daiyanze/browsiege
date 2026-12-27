// Home page: smashable pieces in the poster, videos that play only while visible, header ground.
(() => {
  const $ = (s) => document.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const hero = $('.hero');
  const hold = $('.hold');
  const say = $('.say');
  const canvas = $('#bits');
  const g = canvas.getContext('2d');
  const narrow = matchMedia('(max-width:800px),(max-width:1000px) and (orientation:portrait)'); // as in home.css
  const GROW_BACK = 4000;
  const MAX_CHUNKS = 1600;

  const films = new IntersectionObserver((list) => {
    for (const e of list) if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause();
  });
  for (const v of document.querySelectorAll('video')) if (calm) v.controls = true; else films.observe(v);

  // Each letter of the title breaks on its own.
  for (const line of document.querySelectorAll('h1 > span')) {
    const letters = [...line.textContent].map((c) => Object.assign(document.createElement('i'), { textContent: c }));
    line.replaceChildren(...letters);
  }

  // Loose pixels around the badger. They keep clear of its face, the title, the header and the yellow ad.
  const COLOURS = ['#fff', '#1d1a24', '#ffd400', '#0b57ff', '#8fd8cf', '#ffc24a'];
  const DUST = Array.from({ length: 150 }, (_, i) => {
    const a = i * 2.4;
    const r = 0.12 + 0.5 * Math.sqrt(((i * 37) % 150) / 150);
    return { x: 0.7 + Math.cos(a) * r * 0.62, y: 0.46 + Math.sin(a) * r, s: 5 + ((i * 7) % 4) * 5, c: COLOURS[i % 6], v: 0.3 + (i % 5) / 6 };
  });
  let W = 0;
  let H = 0;
  let dust = [];
  let chunks = [];
  const resize = () => {
    W = canvas.width = hero.clientWidth;
    H = canvas.height = hero.clientHeight;
    const wide = !narrow.matches;
    const [fx, fy, fw, fh] = wide ? [0.73, 0.62, 0.17, 0.5] : [0.62, 0.36, 0.42, 0.3];
    dust = DUST.map((p) => ({ ...p, x: p.x * W, y: p.y * H, s: wide ? p.s : p.s * 0.6 })).filter((p) => Math.hypot((p.x - W * fx) / (W * fw), (p.y - H * fy) / (H * fh)) > 1
      && !(p.x < say.offsetLeft + say.offsetWidth + 20 && p.y > say.offsetTop - 30) && (wide || p.y < H / 2) && p.y > 80
      && !(wide && p.x > W * 0.8 && p.y > H * 0.28 && p.y < H * 0.5));
  };

  // Breaks an element into chunks of its own colours: background, picture and text are drawn tiny, each pixel is a chunk.
  function burst(el) {
    const r = el.getBoundingClientRect();
    const o = hero.getBoundingClientRect();
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const q = Math.max(4, Math.min(14, Math.round(Math.sqrt((w * h) / 380))));
    const c = document.createElement('canvas');
    c.width = Math.ceil(w / q);
    c.height = Math.ceil(h / q);
    const k = c.getContext('2d', { willReadFrequently: true });
    k.scale(1 / q, 1 / q);
    const css = getComputedStyle(el);
    k.fillStyle = css.backgroundColor;
    k.fillRect(0, 0, w, h);
    const pic = el.querySelector('img');
    if (pic) k.drawImage(pic, 0, 0, w, h);
    k.fillStyle = css.color;
    k.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    k.textBaseline = 'middle';
    k.fillText(el.textContent, parseFloat(css.paddingLeft), h / 2);
    const px = k.getImageData(0, 0, c.width, c.height).data;
    const x0 = r.left - o.left + (r.width - w) / 2;
    const y0 = r.top - o.top + (r.height - h) / 2;
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 80) continue;
      const x = ((i / 4) % c.width) * q;
      const y = Math.floor(i / 4 / c.width) * q;
      chunks.push({ x: x0 + x, y: y0 + y, q: q * rnd(0.7, 1.2), c: `rgb(${px[i]},${px[i + 1]},${px[i + 2]})`, vx: (x - w / 2) * 2.4 + rnd(-160, 160), vy: rnd(-620, -80) });
    }
    if (chunks.length > MAX_CHUNKS) chunks.splice(0, chunks.length - MAX_CHUNKS);
  }

  function smash(el) {
    if (el.classList.contains('gone')) return;
    if (!calm) burst(el);
    el.classList.add('gone');
    hold.classList.remove('hit');
    void hold.offsetWidth; // restarts the swing
    hold.classList.add('hit');
    setTimeout(() => el.classList.remove('gone'), GROW_BACK);
  }
  hold.addEventListener('animationend', () => hold.classList.remove('hit'));
  hero.addEventListener('click', (e) => {
    const el = e.target.closest('.bit, h1 i');
    if (el) smash(el);
  });

  if (!calm) {
    const bits = [...document.querySelectorAll('.bit')];
    hero.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const x = e.clientX / innerWidth - 0.5;
      const y = e.clientY / innerHeight - 0.5;
      for (const b of bits) b.style.transform = `translate(${-x * b.dataset.d}px,${-y * b.dataset.d}px)`;
    });
  }

  function draw(t, dt) {
    g.clearRect(0, 0, W, H);
    for (const p of dust) {
      g.fillStyle = p.c;
      g.fillRect(Math.round(p.x), Math.round(p.y + Math.sin((t / 900) * p.v + p.x / 70) * 9), p.s, p.s);
    }
    for (const c of chunks) {
      c.vy += 1700 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      g.fillStyle = c.c;
      g.fillRect(c.x | 0, c.y | 0, c.q, c.q);
    }
    chunks = chunks.filter((c) => c.y < H);
  }

  resize();
  addEventListener('resize', () => { resize(); if (calm) draw(0, 0); });
  document.fonts.ready.then(() => { resize(); if (calm) draw(0, 0); });
  hero.classList.add('live');

  let visible = true;
  let frame = 0;
  let last = 0;
  const tick = (t) => {
    draw(t, Math.min(0.033, (t - last) / 1000));
    last = t;
    frame = visible ? requestAnimationFrame(tick) : 0;
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !calm && !frame) frame = requestAnimationFrame(tick);
  }).observe(hero);

  // One blow on arrival shows that the pieces break.
  if (!calm) setTimeout(() => { if (visible) smash($('.b2')); }, 1500);

  const header = $('header');
  const ground = () => header.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', ground, { passive: true });
  ground();
})();
