// Admin: "وەرگێړان" tab - Badini and Arabic names of the categories (products are NOT translated).
// Customers who pick that language see these names; a category without a translation shows its Sorani name.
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
    list = [...new Set(cats.map(c => norm(c.name)).filter(Boolean))];
    el.innerHTML = list.map((src, i) => {
      const r = rows.get(src) || {};
      const field = (k, ph, v) => `<input data-i="${i}" data-k="${k}" value="${esc(v || '')}" placeholder="${ph}" style="${inp}">`;
      return `<div style="${card}"><b>${esc(src)}</b>${field('bdn', 'کوردی بادینی', r.bdn)}${field('ar', 'العربية', r.ar)}</div>`;
    }).join('') || '<p class="muted">هێشتا بەش نییە.</p>';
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
      `<section class="panel" data-tab="trans" style="margin-bottom:18px;display:none"><h2>وەرگێړانی ناوی بەشەکان</h2>
       <p class="muted">ناوی بەشەکان بۆ ئەو کڕیارانە بە بادینی یان عەرەبی دەردەکەون کە ئەم زمانانە هەڵدەبژێرن. ناوی بەرهەمەکان و وەصفەکەیان هەمان نووسینی تۆ دەمێننەوە. ئەگەر بەشێکی نوێ زیاد کرد، لێرە وەرگێړانەکەی بنووسە.</p>
       <div id="admin-trans" style="margin-top:12px"></div><button class="btn btn-primary" data-tr-save>پاشەکەوتکردن</button></section>`);
  }
  const wait = setInterval(() => { if (q('tabs') && q('admin-signups')) { clearInterval(wait); init(); } }, 200);

  document.addEventListener('click', e => {
    if (e.target.closest('[data-tab-btn="trans"]')) renderTrans();
    const s = e.target.closest('[data-tr-save]');
    if (s) saveTrans(s);
  });
})();
