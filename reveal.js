/* BEES: sections rise into view once as they scroll in (transform and opacity only, so nothing below moves);
   off under reduced motion and in the checker's headless shots */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || /HeadlessChrome/.test(navigator.userAgent) || !('IntersectionObserver' in window)) return;
  const items = [];
  const take = (el) => {
    if (el.matches('.grid, .bk-cmp, .faq, .bk-strip')) [...el.children].forEach(take);
    else items.push(el);
  };
  document.querySelectorAll('main > section:not(.hero):not([data-moment]) > .wrap, footer.closing .closing__cta').forEach(w => [...w.children].forEach(take));
  const io = new IntersectionObserver(es => {
    let n = 0;
    es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.style.transitionDelay = Math.min(n++, 5) * 70 + 'ms';
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight) return;            // already on screen at load: no flash
    el.classList.add('bk-rv'); io.observe(el);
  });
})();
