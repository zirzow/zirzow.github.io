/* Narrow screens use an initially collapsed native disclosure. */
(() => {
  const menu = document.querySelector('.zl-course-menu');
  if (!menu) return;
  const small = window.matchMedia('(max-width: 850px)');
  const apply = () => { menu.open = !small.matches; };
  apply();
  if (small.addEventListener) small.addEventListener('change', apply);
  else if (small.addListener) small.addListener(apply);
  const links = [...menu.querySelectorAll('a[href^="#"]')];
  const current = () => {
    const target = location.hash || '#overview';
    for (const link of links) {
      if (link.getAttribute('href') === target) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    const overview = menu.querySelector('a[href$="#overview"]');
    if (overview) {
      if (target === '#overview' || target === '#catalog') overview.setAttribute('aria-current','location');
      else overview.removeAttribute('aria-current');
    }
  };
  menu.addEventListener('click', event => {
    if (small.matches && event.target.closest && event.target.closest('a')) menu.open = false;
  });
  if (links.length) { current(); window.addEventListener('hashchange', current); }
})();
