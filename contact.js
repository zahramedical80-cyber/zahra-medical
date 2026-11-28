// Floating contact button (envelope) -> WhatsApp / Messenger.
// To change a contact, edit the two values below.
const CONTACT = {
  whatsapp: '9647507512704',   // WhatsApp number, country code first, no + or spaces
  messenger: ''                // Facebook page username (the part after m.me/), e.g. 'zahramedical'. Empty = Messenger button hidden
};

(function () {
  const css = document.createElement('style');
  css.textContent = `
.zm-contact{position:fixed;left:16px;bottom:calc(18px + env(safe-area-inset-bottom));z-index:2100}
.zm-contact-btn{width:56px;height:56px;border:0;border-radius:50%;background:var(--ink);box-shadow:0 6px 20px rgba(14,59,54,.35);display:grid;place-items:center;cursor:pointer;transition:transform .15s}
.zm-contact-btn:active{transform:scale(.94)}
.zm-contact-pop{position:absolute;left:0;bottom:68px;width:min(270px,calc(100vw - 32px));background:#fff;border:1px solid var(--line);border-radius:16px;box-shadow:0 12px 36px rgba(10,30,28,.25);padding:14px;display:none;direction:rtl}
.zm-contact.open .zm-contact-pop{display:grid;gap:10px}
.zm-contact-pop b{font-size:15px;color:var(--ink)}.zm-contact-pop small{color:var(--muted);line-height:1.6}
.zm-contact-pop a{display:flex;align-items:center;justify-content:center;min-height:46px;border-radius:12px;color:#fff;font-weight:700}
.zm-wa{background:#1fa855}.zm-ms{background:#0a7cff}
body.cart-open .zm-contact,body:has(.zm-modal.open) .zm-contact{display:none}`;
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
})();
