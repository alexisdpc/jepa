(() => {
  const menu = document.querySelector('.menu-toggle');
  const nav = document.getElementById('main-nav');
  function setOpen(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
    menu.textContent = open ? 'Close' : 'Menu';
  }
  menu.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target) && nav.classList.contains('open')) setOpen(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setOpen(false);
      menu.focus();
    }
  });
  const bar = document.querySelector('.reading-progress span');
  function progress() {
    const length = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (length > 0 ? Math.min(1, Math.max(0,scrollY/length)) : 0) + ')';
  }
  addEventListener('scroll', progress, {passive:true});
  addEventListener('resize', progress);
  new ResizeObserver(progress).observe(document.body);
  progress();
})();
