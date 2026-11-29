/* BEES: three bees that each do the job their section talks about.
   hero: the bee carries the booking from the DM to the calendar to Telegram, again and again;
   setup: it flies Day 1 -> Day 2-4 -> Day 5 and stays in the hive;
   close: it flies over "Every bee has its job." and lands on the full stop.
   Web Animations only (no layout change), in clipped layers; paused off screen; not in headless shots. */
(() => {
  if (/HeadlessChrome/.test(navigator.userAgent) || !Element.prototype.animate) return;
  const SVG = '<svg viewBox="0 0 40 32" width="34" height="27" aria-hidden="true"><defs><clipPath id="bkb"><ellipse cx="18" cy="20" rx="12" ry="8.5"/></clipPath></defs>'
    + '<path d="M6.5 20 2.5 21" stroke="#2a2a2a" stroke-width="2" stroke-linecap="round"/>'
    + '<ellipse cx="18" cy="20" rx="12" ry="8.5" fill="#f5bf42"/>'
    + '<g clip-path="url(#bkb)" fill="#2a2a2a"><rect x="12" y="10" width="3.4" height="20"/><rect x="19" y="10" width="3.4" height="20"/></g>'
    + '<circle cx="31" cy="19" r="5.5" fill="#3a2c12" stroke="#f5bf42" stroke-width="1"/><circle cx="33" cy="17.8" r="1.2" fill="#fff"/>'
    + '<path d="M32 14q1.5-5 5-6M30 14q-.5-5 1.5-7.5" stroke="#f5bf42" fill="none" stroke-width="1.3" stroke-linecap="round"/>'
    + '<g class="bk-bee__w"><ellipse cx="16" cy="8.5" rx="6.5" ry="8.5" fill="#fff" fill-opacity=".78" transform="rotate(-22 16 8.5)"/><ellipse cx="22.5" cy="9" rx="5.5" ry="7.5" fill="#fff" fill-opacity=".6" transform="rotate(14 22.5 9)"/></g></svg>';
  const W = 34, H = 27;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const visible = new WeakMap();
  const entries = new WeakMap();           // how many times each section has come on screen
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !visible.get(e.target)) entries.set(e.target, (entries.get(e.target) || 0) + 1);
    visible.set(e.target, e.isIntersecting);
  }));
  const whenSeen = async el => { while (!visible.get(el) || document.hidden) await wait(400); };

  function layerIn(host) {
    const l = document.createElement('div');
    l.className = 'bk-bees';
    l.setAttribute('aria-hidden', 'true');
    host.appendChild(l);
    io.observe(host);
    return l;
  }
  function bee(layer) {
    const b = document.createElement('div');
    b.className = 'bk-bee';
    b.innerHTML = '<div class="bk-bee__bob">' + SVG + '</div>';
    layer.appendChild(b);
    b._bob = b.firstChild.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-4px)' }], { duration: 460, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
    b._wing = b.querySelector('.bk-bee__w').animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.25)' }], { duration: 55, direction: 'alternate', iterations: Infinity });
    b._x = -60; b._y = 40; b._f = 1;
    place(b);
    return b;
  }
  const tf = (x, y, f) => 'translate(' + (x - W / 2) + 'px, ' + (y - H / 2) + 'px) scaleX(' + f + ')';
  function place(b) { b.style.transform = tf(b._x, b._y, b._f); }
  async function fly(b, x, y, ms = 1000, lift = 34) {
    const f = x < b._x - 2 ? -1 : x > b._x + 2 ? 1 : b._f;
    const mx = (b._x + x) / 2, my = Math.min(b._y, y) - lift;
    const a = b.animate([{ transform: tf(b._x, b._y, f) }, { transform: tf(mx, my, f), offset: 0.5 }, { transform: tf(x, y, f) }],
      { duration: ms, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'forwards' });
    b._x = x; b._y = y; b._f = f;
    await a.finished.catch(() => {});
    place(b);
    a.cancel();
  }
  async function hover(b, ms) {           // small loops round the spot
    const x = b._x, y = b._y, t0 = performance.now();
    while (performance.now() - t0 < ms) { await fly(b, x + 10, y - 6, 380, 4); await fly(b, x - 8, y + 2, 380, 4); }
    await fly(b, x, y, 300, 2);
  }
  const rel = (layer, r) => { const L = layer.getBoundingClientRect(); return { x: r.left - L.left, y: r.top - L.top, w: r.width, h: r.height }; };
  const textEnd = el => { const rg = document.createRange(); rg.selectNodeContents(el); const rs = rg.getClientRects(); return rs[rs.length - 1] || el.getBoundingClientRect(); };

  /* hero: the booking travels DM -> calendar -> Telegram */
  const win = document.querySelector('.hero__window');
  if (win) (async () => {
    const layer = layerIn(win), b = bee(layer);
    await wait(2200);
    for (;;) {
      await whenSeen(win);
      const L = layer.getBoundingClientRect();
      const stops = ['.bk-ig .d-msg:last-child', '.bk-ev--new', '.bk-note--new'].map(s => win.querySelector(s)).map(el => {
        // a stop the window's frame cuts off: the bee goes to its pane's heading instead
        if (el && el.getBoundingClientRect().top > L.bottom - 40) el = el.closest('.bk-pane')?.querySelector('.bk-head');
        return el;
      }).filter(el => {
        const r = el && el.getBoundingClientRect();
        return r && r.width > 0 && r.left >= L.left - 4 && r.right <= L.right + 4 && r.top < L.bottom - 20;
      });
      b._x = -50; b._y = L.height * 0.45; b._f = 1; place(b);
      for (const el of stops) {
        const p = rel(layer, el.getBoundingClientRect());
        await fly(b, p.x + p.w - 14, p.y - 4, 1100);
        await hover(b, 900);
      }
      await fly(b, L.width + 60, Math.max(20, b._y - 60), 1200);
      await wait(1600);
    }
  })();

  /* setup: Day 1 -> Day 2-4 -> Day 5, then it lives there */
  const setup = document.getElementById('podesavanje');
  const days = setup ? [...setup.querySelectorAll('h3')] : [];
  if (days.length) (async () => {
    const layer = layerIn(setup), b = bee(layer);
    const at = el => { const p = rel(layer, textEnd(el)); return [p.x + p.w + 22, p.y + 2]; };
    addEventListener('resize', () => { const [x, y] = at(days[days.length - 1]); b._x = x; b._y = y; place(b); });
    for (;;) {                               // every time the section comes back on screen, the move-in starts again
      await whenSeen(setup);
      const n = entries.get(setup), same = () => entries.get(setup) === n && visible.get(setup);
      await wait(700);
      b._x = -50; b._y = at(days[0])[1]; b._f = 1; place(b);
      for (const d of days) { if (!same()) break; const [x, y] = at(d); await fly(b, x, y, 1300, 50); await hover(b, 700); }
      while (same()) await hover(b, 800);
    }
  })();

  /* calculator: the bee gathers each number and carries it to the honey you lose (the sum);
     when a number changes, it fetches that one again */
  const calc = document.getElementById('gubitak');
  const sum = document.getElementById('c-sum');
  const fields = ['c-missed', 'c-share', 'c-price', 'c-days'].map(id => document.getElementById(id)).filter(Boolean);
  if (calc && sum && fields.length) (async () => {
    const layer = layerIn(calc), b = bee(layer);
    const onField = el => { const p = rel(layer, el.getBoundingClientRect()); return [p.x + p.w - 22, p.y - 6]; };
    const onSum = () => { const p = rel(layer, textEnd(sum)); return [p.x + p.w + 4, p.y + 4]; };
    let busy = false, next = null;
    const deliver = async from => {
      if (busy) { next = from; return; }
      busy = true;
      for (let el = from; el; el = next, next = null) {
        b._bob.play(); b._wing.updatePlaybackRate(1);
        let [x, y] = onField(el); await fly(b, x, y, 650, 20); await hover(b, 350);
        [x, y] = onSum(); await fly(b, x, y, 900, 40);
        b._bob.pause(); b._wing.updatePlaybackRate(0.12);   // resting on the honey
      }
      busy = false;
    };
    await whenSeen(calc);
    await wait(900);
    b._x = -50; b._y = onField(fields[0])[1]; place(b);
    for (const f of fields) { const [x, y] = onField(f); await fly(b, x, y, 750, 26); await hover(b, 250); }
    const [sx, sy] = onSum(); await fly(b, sx, sy, 1000, 50);
    b._bob.pause(); b._wing.updatePlaybackRate(0.12);
    fields.forEach(f => f.addEventListener('input', () => deliver(f)));
    addEventListener('resize', () => { if (!busy) { [b._x, b._y] = onSum(); place(b); } });
  })();

  /* close: over the line, down onto its full stop */
  const line = document.querySelector('.close__word--line');
  const closing = line && line.closest('footer');
  if (line && closing) (async () => {
    const layer = layerIn(closing), b = bee(layer);
    await whenSeen(closing);
    await wait(1100);
    const stop = () => {
      const t = line.firstChild, rg = document.createRange();
      rg.setStart(t, t.length - 1); rg.setEnd(t, t.length);
      const p = rel(layer, rg.getBoundingClientRect());
      return [p.x + p.w / 2 + 4, p.y + p.h * 0.70 - H / 2];
    };
    const r = rel(layer, line.getBoundingClientRect());
    b._x = -50; b._y = r.y - 20; place(b);
    const [sx, sy] = stop();
    for (let i = 1; i <= 3; i++) await fly(b, r.x + (sx - r.x) * i / 4, r.y - 26 + (i % 2) * 18, 700, 22);
    await fly(b, sx, sy - 40, 700, 10);
    await fly(b, sx, sy, 900, 0);           // lands
    b._bob.pause();
    b._wing.updatePlaybackRate(0.12);
    addEventListener('resize', () => { [b._x, b._y] = stop(); place(b); });
  })();
})();
