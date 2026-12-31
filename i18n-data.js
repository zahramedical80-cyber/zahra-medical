// Category names in the chosen language + full-bleed product photos.
// Product names and descriptions are shown exactly as the admin typed them (not translated).
// The Badini / Arabic category names come from the `translations` table (admin tab "وەرگێڕان").
(function () {
  const css = document.createElement('style');
  css.textContent = `
.product-card{padding:0;overflow:hidden}
.product-art{margin:0;border:0;border-radius:0;background:var(--sage)}
.product-art img{object-fit:cover;padding:0}
.product-category{display:block;padding:8px 10px 0}
.product-card h3{padding:0 10px}
.product-bottom{padding:0 10px 10px}
.product-grid.cols-4 .product-card{padding:0}
.product-grid.cols-4 .product-art{margin-bottom:0}
.product-grid.cols-4 .product-card h3{padding:0 5px}
.product-grid.cols-4 .product-bottom{padding:0 5px 6px}
.zm-sheet img{aspect-ratio:1/1;object-fit:cover;max-height:none}
.zm-sheet.has-op [data-add],.zm-sheet.has-op [data-qty],.zm-sheet.has-op .buy{display:none}
.op-row{display:flex;flex-wrap:wrap;gap:10px;margin:8px 0 14px}
.op-row button{min-width:56px;padding:12px 18px;border-radius:12px;border:1.5px solid #dce8eb;background:#f3f8f9;color:#103b50;font:inherit;font-weight:800;cursor:pointer}
.op-row button.on{background:#00366f;border-color:#00366f;color:#fff}`;
  document.head.appendChild(css);

  const norm = s => String(s ?? '').replace(/\s+/g, ' ').trim();
  let T = new Map();
  const langKey = () => { const l = localStorage.getItem('zm-lang'); return l === 'bdn' ? 'bdn' : l === 'ar' ? 'ar' : null; };
  const f = s => { const k = langKey(); if (!k || !s) return s; const r = T.get(norm(s)); return (r && r[k]) || s; };
  async function loadTr() {
    const { data, error } = await sb.from('translations').select('*');
    if (!error && data) T = new Map(data.map(r => [r.source, r]));
  }
  // only category names are swapped (the product's category label and the filter buttons stay in step);
  // the originals stay in _o so switching back and forth is lossless
  function applyTr() {
    products.forEach(p => { const o = p._o || (p._o = { category: p.category }); p.category = f(o.category); });
    categories.forEach(c => { const o = c._o || (c._o = { name: c.name }); c.name = f(o.name); });
  }
  loadProducts = async function () {
    const [p, c] = await Promise.all([
      sb.from('products').select('*').order('created_at'),
      sb.from('categories').select('*').order('sort').order('name'),
      loadTr()
    ]);
    if (p.error || c.error) { toast('نەتوانرا بەرهەمەکان بهێنرێن'); console.error(p.error || c.error); return; }
    products = p.data; categories = c.data;
    applyTr(); renderCategories(); renderProducts(); renderCart();
  };
  // language changed in the menu (i18n.js has already switched the interface text)
  document.addEventListener('click', e => {
    if (!e.target.closest('.lang-menu [data-l]')) return;
    applyTr(); filter = 'all'; renderCategories(); renderProducts(); renderCart();
  });

  // size / colour / carton picker inside the product popup
  const _op = openProduct;
  openProduct = function (id) {
    _op(id);
    const p = products.find(x => x.id === id), o = p?.options, body = document.querySelector('.zm-body');
    // the popup is reused: undo what an earlier product with options left behind
    document.querySelectorAll('.has-op').forEach(el => el.classList.remove('has-op'));
    document.querySelectorAll('.op-pick').forEach(el => el.remove());
    if (!o || !body || !(o.sizes?.length || o.colors?.length || o.cartons?.length)) return;
    const v = { color: o.colors?.[0] ?? null, size: o.sizes?.[0]?.name ?? null, pack: null };
    const group = (key, title, items) => items.length ? `<div><b>${title}</b><div class="op-row">${items.map(([val, text]) => `<button type="button" data-k="${key}" data-val="${esc(val)}">${esc(text)}</button>`).join('')}</div></div>` : '';
    const cartons = o.cartons?.length ? [['', 'دانە'], ...o.cartons.map(c => [c.qty, `کارتۆن (${c.qty} دانە)`])] : [];
    body.closest('.zm-sheet')?.classList.add('has-op');
    body.insertAdjacentHTML('beforeend', `<div class="op-pick">${group('size', 'قەبارە', (o.sizes || []).map(s => [s.name, s.name]))}${group('color', 'ڕەنگ', (o.colors || []).map(c => [c, c]))}${group('pack', 'جۆر', cartons)}<button type="button" class="btn btn-primary full" id="op-add" ${p.stock < 1 ? 'disabled' : ''}>${p.stock < 1 ? 'تەواو بووە' : 'زیادبکە بۆ سەبەتەکە'}</button></div>`);
    const pick = body.querySelector('.op-pick'), price = body.querySelector(':scope > b');
    const paint = () => {
      pick.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', String(v[b.dataset.k] ?? '') === b.dataset.val));
      const one = Number(o.sizes?.find(s => s.name === v.size)?.price ?? p.price);
      const box = v.pack && o.cartons.find(c => c.qty === v.pack);
      const total = box ? Number(box.price ?? one * box.qty) : one;
      if (price) price.innerHTML = (p.old_price != null && total === Number(p.price) ? `<s style="opacity:.55;font-size:.85em;margin-inline-end:6px">${money(p.old_price)}</s>` : '') + money(total);
    };
    pick.addEventListener('click', e => {
      const b = e.target.closest('[data-k]');
      if (b) { v[b.dataset.k] = b.dataset.k === 'pack' ? Number(b.dataset.val) || null : b.dataset.val; paint(); return; }
      if (!e.target.closest('#op-add')) return;
      const same = cart.find(x => x.id === p.id && JSON.stringify(x.v) === JSON.stringify(v));
      same ? same.qty++ : cart.push({ id: p.id, qty: 1, v: { ...v } });
      renderCart(); toast('بەرهەمەکە خرایە سەبەتە.');
    });
    paint();
  };

  const opt = document.createElement('script');
  opt.src = 'options.js';
  document.body.appendChild(opt);
})();
