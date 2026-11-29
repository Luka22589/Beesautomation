// Loss calculator: missed messages a day x share that would book x price x working days.
(function () {
  const root = document.querySelector('[data-calc]');
  if (!root) return;
  const num = id => {
    const v = parseFloat(String(document.getElementById(id).value).replace(',', '.'));
    return Number.isFinite(v) && v > 0 ? v : 0;
  };
  const lang = document.documentElement.lang || 'sr';
  const fmt = n => Math.round(n).toLocaleString(lang === 'sr' ? 'sr-Latn-RS' : 'en-GB');
  const sum = document.getElementById('c-sum');
  const clients = document.getElementById('c-clients');
  function update() {
    const share = Math.min(num('c-share'), 100) / 100;
    const n = num('c-missed') * share * num('c-days');
    sum.value = fmt(n * num('c-price')) + ' €';
    clients.value = fmt(n);
    const loss = n * num('c-price'), max = Math.max(loss, 119) || 1;
    document.getElementById('c-bar-loss').style.setProperty('--w', (loss / max * 100).toFixed(1) + '%');
    document.getElementById('c-bar-pro').style.setProperty('--w', (119 / max * 100).toFixed(1) + '%');
  }
  root.addEventListener('input', update);
  update();
})();
