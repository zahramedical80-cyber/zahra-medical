// Floating contact button (envelope) -> WhatsApp / Messenger, Login / Sign-up tabs on the access screen,
// and the brand look (logo palette, logo hero, header search icon, product text and photo sizes).
// To change a contact, edit the two values below.
const CONTACT = {
  whatsapp: '9647507512704',   // WhatsApp number, country code first, no + or spaces
  messenger: ''                // Facebook page username (the part after m.me/), e.g. 'zahramedical'. Empty = Messenger button hidden
};

(function () {
  const css = document.createElement('style');
  css.textContent = `
/* ---- brand palette taken from the logo ---- */
:root{--ink:#00366f;--ink2:#0b4f9a;--paper:#f6fafc;--sage:#e4f1f7;--line:#d7e6ee;--muted:#5b7186;--text:#12263a}
.hero{background:linear-gradient(#fff,#eef7fb);color:var(--ink);border-radius:0 0 28px 28px;overflow:hidden}
.hero-logo{display:grid;justify-items:center;gap:4px;padding:22px 0 20px}
.hero-logo img{display:block;width:min(38vw,150px);height:auto}
.hero-name{font:800 22px/1.2 Arial,Helvetica,sans-serif;color:var(--ink)}
.brand-logo{display:block;height:34px;width:auto}
#search-toggle{flex:none;width:42px;height:42px;color:var(--ink)}
.search-bar{display:none;padding-bottom:10px}
.search-bar.open{display:block}
.search-bar input{width:100%;height:46px;border:1px solid var(--line);border-radius:12px;padding:0 14px;background:#fff;font-size:16px}
@media(max-width:480px){.brand>span{display:none}}
/* ---- products: smaller texts, bigger photos ---- */
.section-heading h2{font-size:18px}.section-heading p{font-size:12px}
.filter-chip{padding:6px 12px;font-size:12px}
.product-card{padding:8px}
.product-art{aspect-ratio:1/1;background:#fff;border:1px solid var(--line)}
.product-art img{object-fit:contain;padding:4px}
.product-grid.cols-4 .product-card{padding:4px}
.zm-sheet img{max-height:62dvh}
.product-category{font-size:10px}
.product-card h3{font-size:12px}
.product-price{font-size:13px}
.add-btn{font-size:12px;min-height:36px}
.contact-inner h2{font-size:17px}.contact-inner p{font-size:13px}
.footer{font-size:12px}
/* ---- contact button ---- */
.zm-contact{position:fixed;left:16px;bottom:calc(18px + env(safe-area-inset-bottom));z-index:2100}
.zm-contact-btn{width:56px;height:56px;border:0;border-radius:50%;background:var(--ink);box-shadow:0 6px 20px rgba(0,54,111,.35);display:grid;place-items:center;cursor:pointer;transition:transform .15s}
.zm-contact-btn:active{transform:scale(.94)}
.zm-contact-pop{position:absolute;left:0;bottom:68px;width:min(270px,calc(100vw - 32px));background:#fff;border:1px solid var(--line);border-radius:16px;box-shadow:0 12px 36px rgba(10,30,28,.25);padding:14px;display:none;direction:rtl}
.zm-contact.open .zm-contact-pop{display:grid;gap:10px}
.zm-contact-pop b{font-size:15px;color:var(--ink)}.zm-contact-pop small{color:var(--muted);line-height:1.6}
.zm-contact-pop a{display:flex;align-items:center;justify-content:center;min-height:46px;border-radius:12px;color:#fff;font-weight:700}
.zm-wa{background:#1fa855}.zm-ms{background:#0a7cff}
body.cart-open .zm-contact,body:has(.zm-modal.open) .zm-contact{display:none}
#gate-tabs{display:flex;gap:6px;background:var(--sage);padding:4px;border-radius:12px}
#gate-tabs button{flex:1;min-height:42px;border:0;border-radius:9px;background:transparent;font-weight:700;color:var(--muted);cursor:pointer}
#gate-tabs button.on{background:#fff;color:var(--ink);box-shadow:0 1px 4px rgba(0,0,0,.12)}`;
  document.head.appendChild(css);

  const box = document.createElement('div');
  box.className = 'zm-contact';
  box.innerHTML = `<div class="zm-contact-pop" role="dialog" aria-label="پەیوەندی">
      <b>پەیوەندیمان پێوە بکە</b><small>نامەیەکمان بۆ بنێرە، لە زووترین کاتدا وەڵامت دەدەینەوە.</small>
      <a class="zm-wa" data-c="wa" target="_blank" rel="noopener">WhatsApp</a>
      ${CONTACT.messenger ? '<a class="zm-ms" data-c="ms" target="_blank" rel="noopener">Messenger</a>' : ''}
    </div>
    <button class="zm-contact-btn" type="button" aria-label="پەیوەندیمان پێوە بکە" aria-expanded="false">
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>
    </button>`;
  document.body.appendChild(box);

  const btn = box.querySelector('.zm-contact-btn');
  const setOpen = o => { box.classList.toggle('open', o); btn.setAttribute('aria-expanded', String(o)); };
  btn.addEventListener('click', e => { e.stopPropagation(); setOpen(!box.classList.contains('open')); });
  document.addEventListener('click', e => { if (!box.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });

  // links are built when tapped, so the customer's name (once signed in) goes into the message
  box.addEventListener('click', e => {
    const a = e.target.closest('a[data-c]');
    if (!a) return;
    const name = typeof profile !== 'undefined' && profile && profile.full_name ? profile.full_name : '';
    const text = `سلاو، ${name ? 'من ' + name + 'م' : ''} پێویستم بە یارمەتییە (Zahra Medical).`;
    a.href = a.dataset.c === 'wa'
      ? `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`
      : `https://m.me/${encodeURIComponent(CONTACT.messenger)}`;
    setTimeout(() => setOpen(false), 200);
  });

  // Access screen: logo on top + Login / Sign-up tabs, so registration is always easy to find
  function gateTabs() {
    const form = document.getElementById('auth-form');
    if (!document.getElementById('gate') || !form || document.getElementById('gate-tabs')) return;
    const signup = !!form.querySelector('[name=full_name]');
    const brand = form.parentElement.firstElementChild;
    if (brand) brand.innerHTML = '<img src="logo.svg" alt="Zahra Medical" style="height:72px;width:auto;display:block;margin:0 auto 4px"><div style="font:800 20px Arial,Helvetica,sans-serif;color:#00366f">Zahra Medical</div>';
    const t = document.createElement('div');
    t.id = 'gate-tabs';
    t.innerHTML = `<button type="button" data-m="login" class="${signup ? '' : 'on'}">چوونەژوورەوە</button><button type="button" data-m="signup" class="${signup ? 'on' : ''}">دروستکردنی هەژمار</button>`;
    brand.after(t);
    t.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b && typeof showAuth === 'function') showAuth(b.dataset.m); });
  }
  new MutationObserver(gateTabs).observe(document.body, { childList: true });
  gateTabs();
})();
