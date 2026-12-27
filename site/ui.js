// Header tools shared by every page: language menu and dark mode switch.
(() => {
  const root = document.documentElement;
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode: the choice lasts for this page only */ } };
  const stored = (k) => { try { return localStorage.getItem(k); } catch { return null; } };

  const btn = document.querySelector('#theme');
  const show = (t) => {
    root.dataset.theme = t;
    btn.setAttribute('aria-pressed', t === 'dark');
    dispatchEvent(new Event('themechange'));
  };
  show(root.dataset.theme || 'light');
  btn.addEventListener('click', () => {
    const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    save('browsiege-theme', t);
    show(t);
  });
  // Follow the system until the visitor picks a side.
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!stored('browsiege-theme')) show(e.matches ? 'dark' : 'light');
  });

  // Language links, in the header and in the footer.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-lang]');
    if (!a) return;
    save('browsiege-lang', a.dataset.lang);
    a.hash = location.hash; // stay on the same section
  });

  // Drop-down menus: close on a click elsewhere, on a chosen link and on Escape.
  const drops = document.querySelectorAll('.drop');
  document.addEventListener('click', (e) => {
    for (const d of drops) if (!d.contains(e.target) || e.target.closest('a')) d.open = false;
  });
  for (const d of drops) d.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !d.open) return;
    d.open = false;
    d.firstElementChild.focus();
  });
})();
