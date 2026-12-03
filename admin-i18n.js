// Admin: "وەرگێړان" tab - Badini and Arabic versions of category names, product names and descriptions.
// Customers who pick that language see these texts; when a text has no translation they see the Sorani one.
(function () {
  const q = id => document.getElementById(id);
  const norm = s => String(s ?? '').replace(/\s+/g, ' ').trim();
  const inp = 'width:100%;padding:10px;border:1px solid #dce8eb;border-radius:9px;font-size:16px;margin-top:6px';
  let rows = new Map(), list = [];
  TABS.push(['trans', 'وەرگێړان']);

  async function renderTrans() {
    const el = q('admin-trans');
    if (!el) return;
    const { data } = await sb.from('translations').select('*');
    rows = new Map((data || []).map(r => [r.source, r]));
    list = [];
    const section = (title, texts, long) => {
      const items = [...new Set(texts.map(norm).filter(Boolean))];
      if (!items.length) return '';
      return `<h3>${title}</h3>` + items.map(src => {
        const i = list.push(src) - 1, r = rows.get(src) || {};
        const field = (k, ph, v) => long
          ? `<textarea data-i="${i}" data-k="${k}" rows="3" placeholder="${ph}" style="${inp}">${esc(v || '')}</textarea>`
          : `<input data-i="${i}" data-k="${k}" value="${esc(v || '')}" placeholder="${ph}" style="${inp}">`;
        return `<div style="${card}"><div class="muted" style="white-space:pre-line">${esc(src.length > 160 ? src.slice(0, 160) + '…' : src)}</div>${field('bdn', 'کوردی بادینی', r.bdn)}${field('ar', 'العربية', r.ar)}</div>`;
      }).join('');
    };
    el.innerHTML = section('بەشەکان', cats.map(c => c.name), false)
      + section('ناوی بەرهەمەکان', prods.map(p => p.name), false)
      + section('وەصفی بەرهەمەکان', prods.map(p => p.description), true)
      || '<p class="muted">هێشتا بەش یان بەرهەم نییە.</p>';
  }

  async function saveTrans(btn) {
    const el = q('admin-trans'), up = [], del = [];
    const val = (i, k) => el.querySelector(`[data-i="${i}"][data-k="${k}"]`).value.trim();
    list.forEach((src, i) => {
      const bdn = val(i, 'bdn'), ar = val(i, 'ar');
      if (bdn || ar) up.push({ source: src, bdn: bdn || null, ar: ar || null, updated_at: new Date().toISOString() });
      else if (rows.has(src)) del.push(src);
    });
    btn.disabled = true;
    let err = null;
    if (up.length) err = (await sb.from('translations').upsert(up, { onConflict: 'source' })).error;
    if (!err && del.length) err = (await sb.from('translations').delete().in('source', del)).error;
    btn.disabled = false;
    if (err) { alert('هەڵە: ' + err.message); return; }
    alert('پاشەکەوت کرا.');
    renderTrans();
  }

  function init() {
    q('tabs').insertAdjacentHTML('beforeend', '<button class="btn btn-light" data-tab-btn="trans" style="flex:none">وەرگێړان</button>');
    q('admin-signups').closest('section').insertAdjacentHTML('afterend',
      `<section class="panel" data-tab="trans" style="margin-bottom:18px;display:none"><h2>وەرگێړان (بادینی و عەرەبی)</h2>
       <p class="muted">ئەم نووسینانە بۆ ئەو کڕیارانە دەردەکەون کە زمانی بادینی یان عەرەبی هەڵدەبژێرن. ئەگەر خانەیەک بەتاڵ بێت، نووسینی سۆرانی دەمێنێتەوە.</p>
       <button class="btn btn-primary" data-tr-save>پاشەکەوتکردن</button><div id="admin-trans" style="margin-top:12px"></div><button class="btn btn-primary" data-tr-save>پاشەکەوتکردن</button></section>`);
  }
  const wait = setInterval(() => { if (q('tabs') && q('admin-signups')) { clearInterval(wait); init(); } }, 200);

  document.addEventListener('click', e => {
    if (e.target.closest('[data-tab-btn="trans"]')) renderTrans();
    const s = e.target.closest('[data-tr-save]');
    if (s) saveTrans(s);
  });
})();
