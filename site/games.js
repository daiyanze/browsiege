// The games page: cards show their film while pointed at, and the ones that need the extension open a panel.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hover = matchMedia('(hover:hover)').matches;
  // A film that is on screen alone just runs. With several cards only the one pointed at moves.
  const alone = document.querySelectorAll('.hero .tile').length === 1;
  for (const card of document.querySelectorAll('.tile')) {
    const film = card.querySelector('video');
    if (!film || calm) continue;
    film.addEventListener('playing', () => film.classList.add('on'));
    const play = () => film.play().catch(() => {});
    const stop = () => { film.pause(); film.classList.remove('on'); };
    if (alone && card.closest('.hero')) new IntersectionObserver(([e]) => (e.isIntersecting ? play() : film.pause())).observe(card);
    else if (hover) for (const [on, off] of [['pointerenter', 'pointerleave'], ['focus', 'blur']]) {
      card.addEventListener(on, play);
      card.addEventListener(off, stop);
    }
  }

  // The address names the open panel, so menus and other pages can link to it.
  const show = () => {
    const panel = document.getElementById(location.hash.slice(1));
    for (const d of document.querySelectorAll('dialog[open]')) if (d !== panel) d.close();
    if (panel?.matches('dialog:not([open])')) panel.showModal();
  };
  for (const d of document.querySelectorAll('dialog')) {
    d.addEventListener('close', () => { if (location.hash === `#${d.id}`) history.replaceState(null, '', location.pathname + location.search); });
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); // outside the panel
    d.addEventListener('keydown', (e) => e.stopPropagation()); // the badger stays put
  }
  addEventListener('hashchange', show);
  show();
})();
