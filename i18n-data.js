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
.zm-sheet img{max-height:45dvh;object-fit:contain}
.zm-bar{position:sticky;bottom:0;z-index:2;background:#fff;padding:10px 18px calc(10px + env(safe-area-inset-bottom));box-shadow:0 -4px 14px rgba(0,0,0,.08)}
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

  // product popup: size / colour / carton picker, with the add button or − N + always visible at the bottom
  let repaint = null;
  // what was last picked, so each colour (and size) keeps its own choice
  const packMemo = new Map(), sizeMemo = new Map();
  const _op = openProduct;
  openProduct = function (id) {
    _op(id);
    repaint = null;
    const p = products.find(x => x.id === id), o = p?.options, body = document.querySelector('.zm-body');
    if (!p || !body) return;
    const sheet = body.closest('.zm-sheet'), buyBox = body.querySelector('.zm-buy');
    if (!(o?.sizes?.length || o?.colors?.length || o?.cartons?.length)) {
      if (buyBox) { buyBox.classList.add('zm-bar'); sheet.appendChild(buyBox); }
      return;
    }
    buyBox?.remove();
    // the newest cart line of this product that matches, used when nothing is remembered yet
    const inCart = test => [...cart].reverse().find(x => x.id === p.id && x.v && test(x.v))?.v;
    const sizeKey = color => `${p.id}|${color}`, packKey = () => `${p.id}|${v.color}|${v.size}`;
    const sizeFor = color => sizeMemo.get(sizeKey(color)) ?? inCart(c => c.color === color)?.size ?? o.sizes?.[0]?.name ?? null;
    const packFor = () => packMemo.has(packKey()) ? packMemo.get(packKey()) : inCart(c => c.color === v.color && c.size === v.size)?.pack ?? null;
    const last = inCart(() => true);
    const v = { color: o.colors?.includes(last?.color) ? last.color : o.colors?.[0] ?? null, size: null, pack: null };
    v.size = sizeFor(v.color);
    v.pack = packFor();
    const group = (key, title, items) => items.length ? `<div><b>${title}</b><div class="op-row">${items.map(([val, text]) => `<button type="button" data-k="${key}" data-val="${esc(val)}">${esc(text)}</button>`).join('')}</div></div>` : '';
    const cartons = o.cartons?.length ? [['', 'دانە'], ...o.cartons.map(c => [c.qty, `کارتۆن (${c.qty} دانە)`])] : [];
    body.insertAdjacentHTML('beforeend', `<div class="op-pick">${group('size', 'قەبارە', (o.sizes || []).map(s => [s.name, s.name]))}${group('color', 'ڕەنگ', (o.colors || []).map(c => [c, c]))}${group('pack', 'جۆر', cartons)}</div>`);
    sheet.insertAdjacentHTML('beforeend', '<div class="zm-bar zm-op"></div>');
    const pick = body.querySelector('.op-pick'), bar = sheet.querySelector('.zm-op'), price = body.querySelector(':scope > b');
    const line = () => cart.find(x => x.id === p.id && JSON.stringify(x.v) === JSON.stringify(v));
    repaint = () => {
      sizeMemo.set(sizeKey(v.color), v.size);
      packMemo.set(packKey(), v.pack);
      pick.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', String(v[b.dataset.k] ?? '') === b.dataset.val));
      const one = Number(o.sizes?.find(s => s.name === v.size)?.price ?? p.price);
      const box = v.pack && o.cartons.find(c => c.qty === v.pack);
      const total = box ? Number(box.price ?? one * box.qty) : one;
      if (price) price.innerHTML = (p.old_price != null && total === Number(p.price) ? `<s style="opacity:.55;font-size:.85em;margin-inline-end:6px">${money(p.old_price)}</s>` : '') + money(total);
      const q = line()?.qty || 0;
      // like the rest of the store, stock does not block ordering
      bar.innerHTML = q
        ? `<div class="step"><button type="button" data-step="-1">−</button><b>${q}</b><button type="button" data-step="1">+</button></div>`
        : '<button type="button" class="add-btn" data-step="1" style="width:100%;min-height:50px;font-size:16px">زیادبکە بۆ سەبەتەکە</button>';
    };
    pick.addEventListener('click', e => {
      const b = e.target.closest('[data-k]');
      if (!b) return;
      const key = b.dataset.k;
      if (key === 'pack') v.pack = Number(b.dataset.val) || null;
      else {
        v[key] = b.dataset.val;
        if (key === 'color') v.size = sizeFor(v.color);
        v.pack = packFor();
      }
      repaint();
    });
    bar.addEventListener('click', e => {
      const b = e.target.closest('[data-step]');
      if (!b) return;
      e.stopPropagation();
      const x = line();
      if (!x) cart.push({ id: p.id, qty: 1, v: { ...v } });
      else { x.qty += Number(b.dataset.step); if (x.qty <= 0) cart.splice(cart.indexOf(x), 1); }
      renderCart();
    });
    repaint();
  };

  const opt = document.createElement('script');
  opt.src = 'options.js';
  // after options.js has taken over the cart list: give its lines their photos and the right count
  opt.onload = () => {
    const _rc = renderCart;
    renderCart = function () {
      _rc();
      if (!products.length) return;
      document.querySelectorAll('#cart-items .cart-line').forEach((l, i) => {
        const p = products.find(x => x.id === cart[i]?.id);
        if (p && !l.querySelector('.mini-art')) l.insertAdjacentHTML('afterbegin', `<div class="mini-art">${art(p)}</div>`);
      });
      const h = document.querySelector('#cart-drawer .drawer-head h2');
      if (h && cart.length) h.textContent = `سەبەتەکەم (${cart.reduce((s, x) => s + x.qty, 0)})`;
      repaint?.();
    };
    if (products.length) renderCart();
  };
  document.body.appendChild(opt);
})();
