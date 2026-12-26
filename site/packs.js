// Plays the pixel previews. Each sheet is one row of 16 frames: down, right, left, up,
// each with stand, step, step, swing. The figure walks towards the pointer; a click swings.
(() => {
  const W = 58;
  const H = 68;
  const WALK = [1, 0, 2, 0];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const all = [...document.querySelectorAll('canvas[data-sheet]')].map((cv) => {
    const it = { cv, g: cv.getContext('2d'), img: new Image(), dir: 0, hit: 0, tick: 0, seen: true };
    it.img.onload = () => draw(it);
    it.img.src = cv.dataset.sheet;
    cv.addEventListener('click', () => {
      it.hit = 3;
      draw(it);
      if (calm) setTimeout(() => { it.hit = 0; draw(it); }, 300);
    });
    return it;
  });
  function draw(it) {
    const f = it.dir * 4 + (it.hit > 0 ? 3 : calm ? 0 : WALK[it.tick % 4]);
    it.g.clearRect(0, 0, W, H);
    it.g.drawImage(it.img, f * W, 0, W, H, 0, 0, W, H);
  }
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    for (const it of all) {
      const r = it.cv.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height * 0.7);
      const dir = Math.hypot(dx, dy) < r.width / 3 ? 0 : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 2) : dy > 0 ? 0 : 3;
      if (dir !== it.dir) {
        it.dir = dir;
        if (it.img.complete) draw(it);
      }
    }
  });
  if (calm) return;
  const eye = new IntersectionObserver((es) => es.forEach((e) => (all.find((it) => it.cv === e.target).seen = e.isIntersecting)));
  all.forEach((it) => eye.observe(it.cv));
  setInterval(() => {
    for (const it of all) {
      if (!it.seen || !it.img.complete) continue;
      it.tick++;
      if (it.hit) it.hit--;
      draw(it);
    }
  }, 150);
})();
