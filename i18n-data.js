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
.zm-sheet img{aspect-ratio:1/1;object-fit:cover;max-height:none}`;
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

  // show a product's sizes and colours on its card and in its popup; tapping one opens the chooser
  const chips = p => {
    const list = [...(p?.options?.sizes || []).map(s => s.name), ...(p?.options?.colors || [])];
    return list.length ? `<div class="zm-chips" style="display:flex;flex-wrap:wrap;gap:6px;padding:0 10px 8px">${list.map(t => `<button type="button" data-add="${p.id}" style="padding:6px 12px;border-radius:9px;border:1.5px solid #087c9c;background:#fff;color:#087c9c;font:inherit;font-size:13px;cursor:pointer">${esc(t)}</button>`).join('')}</div>` : '';
  };
  const _rp = renderProducts;
  renderProducts = function () {
    _rp();
    document.querySelectorAll('#product-grid .product-card').forEach(card => {
      card.querySelector('.product-bottom')?.insertAdjacentHTML('beforebegin', chips(products.find(p => p.id === card.dataset.pid)));
    });
  };
  const _op = openProduct;
  openProduct = function (id) {
    _op(id);
    const body = document.querySelector('.zm-body');
    if (body && !body.querySelector('.zm-chips')) body.querySelector(':scope > b')?.insertAdjacentHTML('afterend', chips(products.find(p => p.id === id)));
  };

  const opt = document.createElement('script');
  opt.src = 'options.js';
  document.body.appendChild(opt);
})();
