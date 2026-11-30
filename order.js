/* BEES: the order form. A "Naručite" button opens it with its plan chosen; the price adds up as you go;
   "Send" posts the order to the Google Apps Script web app (it writes the Google Sheet and emails the owner).
   With no address set yet, or when the post fails, WhatsApp opens with the order already written. */
(() => {
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbxP92jJ8LCnP9KTQS0_w1zr1a_uqxY1AFRXvhEYWovruDw7bppOrk5nSOc1rciWCNs9/exec';   // the Apps Script web app URL (https://script.google.com/macros/s/.../exec)
  const WHATSAPP = '381638435456';
  const dlg = document.getElementById('narudzbina');
  if (!dlg || !dlg.showModal) return;
  const en = document.documentElement.lang === 'en';
  const T = en
    ? { bad: 'Enter your full name, phone and a valid email.', sending: 'Sending…', send: 'Send order', fail: 'Could not send. WhatsApp opens with your order written.', team: n => n + ' staff' }
    : { bad: 'Upišite ime i prezime, telefon i ispravan email.', sending: 'Šaljem…', send: 'Pošaljite narudžbinu', fail: 'Slanje nije uspelo. Otvara se WhatsApp sa vašom narudžbinom.', team: n => n + ' majstora' };
  const form = dlg.querySelector('form'), done = dlg.querySelector('.bk-order__done');
  const team = dlg.querySelector('.bk-order__team'), workers = form.elements.radnici;
  const err = dlg.querySelector('[data-o-err]'), btn = form.querySelector('[type=submit]');
  const eur = n => n + ' €';
  const price = () => {
    const isTeam = form.elements.paket.value === 'Pro Team';
    const n = Math.max(1, Math.min(50, parseInt(workers.value, 10) || 1));
    return isTeam ? { month: 169 + Math.max(0, n - 5) * 30, setup: 199, n } : { month: 119, setup: 149, n: 1 };
  };
  const update = () => {
    const isTeam = form.elements.paket.value === 'Pro Team';
    team.hidden = !isTeam;
    const p = price();
    dlg.querySelector('[data-o-month]').textContent = eur(p.month);
    dlg.querySelector('[data-o-setup]').textContent = eur(p.setup);
  };
  form.addEventListener('input', update);
  form.addEventListener('change', update);

  const open = plan => {
    form.hidden = false; done.hidden = true; err.hidden = true;
    btn.disabled = false; btn.textContent = T.send;
    if (plan) form.elements.paket.value = plan;
    update();
    document.documentElement.classList.add('bk-lock');
    dlg.showModal();
    setTimeout(() => form.elements.ime.focus({ preventScroll: true }), 60);
  };
  const close = () => dlg.close();
  dlg.addEventListener('close', () => document.documentElement.classList.remove('bk-lock'));
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) close(); });
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-order]');
    if (!a) return;
    e.preventDefault();
    open(a.dataset.order === 'team' ? 'Pro Team' : a.dataset.order === 'solo' ? 'Pro Solo' : '');
  });

  const whatsapp = d => {
    const lines = [en ? 'New order, BEES Automate' : 'Nova narudžbina, BEES Automate',
      d.paket + (d.paket === 'Pro Team' ? ', ' + T.team(d.radnici) : ''),
      (en ? 'Monthly: ' : 'Mesečno: ') + d.mesecno + ' · ' + (en ? 'Setup: ' : 'Podešavanje: ') + d.podesavanje,
      d.ime, d.telefon, d.email, d.salon, d.instagram].filter(Boolean);
    location.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n'));
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const f = form.elements, ok = f.ime.value.trim().length > 2 && f.telefon.value.replace(/\D/g, '').length >= 6 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim());
    [f.ime, f.telefon, f.email].forEach(i => i.setAttribute('aria-invalid', String(!ok && !i.value.trim())));
    if (!ok) { err.textContent = T.bad; err.hidden = false; return; }
    err.hidden = true;
    if (f.website.value) return;                       // a bot filled the hidden field
    const p = price();
    const d = {
      paket: f.paket.value, radnici: f.paket.value === 'Pro Team' ? String(p.n) : '1',
      mesecno: eur(p.month), podesavanje: eur(p.setup),
      ime: f.ime.value.trim(), telefon: f.telefon.value.trim(), email: f.email.value.trim(),
      salon: f.salon.value.trim(), instagram: f.instagram.value.trim(), jezik: en ? 'en' : 'sr', website: ''
    };
    if (!ENDPOINT) { whatsapp(d); return; }
    btn.disabled = true; btn.textContent = T.sending;
    try {
      await fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(d) });
      form.hidden = true; done.hidden = false;
      done.querySelector('button')?.focus();
    } catch (x) {
      err.textContent = T.fail; err.hidden = false;
      setTimeout(() => whatsapp(d), 1200);
    } finally { btn.disabled = false; btn.textContent = T.send; }
  });
})();
