/* BEES: a click on a link to a section of this page glides there (about 0.5 to 1 s, eased) instead of jumping,
   on every browser and setting; a wheel, touch or key stops the glide at once */
(() => {
  let raf = 0;
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  ['wheel', 'touchstart', 'keydown'].forEach(t => addEventListener(t, stop, { passive: true }));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = decodeURIComponent(a.getAttribute('href').slice(1));
    const el = id ? document.getElementById(id) : null;
    const top = id === 'top' || !id ? document.documentElement : el;
    if (!top) return;
    e.preventDefault();
    requestAnimationFrame(() => {             // after the phone menu has closed
      stop();
      const from = scrollY;
      const to = top === document.documentElement ? 0 : Math.max(0, Math.min(top.getBoundingClientRect().top + scrollY, document.documentElement.scrollHeight - innerHeight));
      const d = to - from, ms = Math.min(1000, Math.max(500, Math.abs(d) / 4));
      const t0 = performance.now();
      const step = now => {
        const k = Math.min(1, (now - t0) / ms);
        scrollTo(0, from + d * ease(k));
        if (k < 1) raf = requestAnimationFrame(step);
        else { raf = 0; history.replaceState(null, '', '#' + (id || 'top')); if (el) el.focus?.({ preventScroll: true }); }
      };
      raf = requestAnimationFrame(step);
    });
  });
})();
