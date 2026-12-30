// Customers' sliding discount card and list, sliding banner pictures below it, and discount notifications.
(function () {
  const isLive = p => p.sale_price != null && Number(p.sale_price) < Number(p.price) && (!p.sale_until || Date.parse(p.sale_until) > Date.now());

  // ---------- Store ----------
  if (!document.getElementById('admin-products')) {
    let banners = [], off = [], bannerSig = '', saleSig = '';
    const products_ = document.getElementById('products');
    products_.insertAdjacentHTML('beforebegin', '<section class="container section" id="pm-sale" hidden><div class="section-heading"><h2>داشکان</h2></div><div id="pm-cards" style="display:grid;overflow:hidden;cursor:pointer;direction:ltr"></div></section><div id="pm-slider" class="container" hidden style="margin-top:12px"></div>');
    // below the product popup (z-index 80), so a product can still be opened from the list
    document.body.insertAdjacentHTML('beforeend', '<div id="pm-all" hidden style="position:fixed;inset:0;z-index:70;overflow:auto;background:#f6f8f9;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)"><div class="container"><div style="display:flex;justify-content:space-between;align-items:center;padding:14px 0"><h2 style="margin:0">داشکان</h2><button class="icon-btn" id="pm-close" aria-label="داخستن">✕</button></div><div class="product-grid"></div></div></div>');
    const slider = document.getElementById('pm-slider'), sale = document.getElementById('pm-sale'), cards = document.getElementById('pm-cards'), all = document.getElementById('pm-all');
    const tag = '<span style="justify-self:start;background:#d62828;color:#fff;font-size:11px;font-weight:800;padding:3px 9px;border-radius:8px">داشکانی کاتی</span>';
    const price = p => `<span class="product-price"><s style="opacity:.55;font-size:.85em;margin-inline-end:8px">${money(p.old_price)}</s>${money(p.price)}</span>`;
    const img = p => `<div class="product-art" style="height:150px;aspect-ratio:auto;margin:0;border-radius:12px">${p.image_url ? `<img src="${esc(p.image_url)}" alt="${esc(p.name)}" style="object-fit:contain">` : art(p)}</div>`;

    const show = (box, i) => { box.at = i; box.querySelectorAll('[data-slide]').forEach((el, n) => { el.style.visibility = n === i ? 'visible' : 'hidden'; }); };
    // leaves to the right, the next one comes in from the left; a single item leaves and comes back
    const slide = box => {
      const list = box.querySelectorAll('[data-slide]');
      if (!list.length) return;
      const move = (el, a, b) => el.animate([{ transform: `translateX(${a})` }, { transform: `translateX(${b})` }], { duration: 450, easing: 'ease-in-out' });
      const from = list[box.at % list.length], to = list[(box.at + 1) % list.length];
      if (from === to) {
        move(from, '0', '100%').onfinish = () => move(from, '-100%', '0');
        return;
      }
      box.at = (box.at + 1) % list.length;
      to.style.visibility = 'visible';
      move(from, '0', '100%').onfinish = () => { from.style.visibility = 'hidden'; };
      move(to, '-100%', '0');
    };
    setInterval(() => { if (all.hidden) { slide(cards); slide(slider); } }, 2000);

    function draw() {
      // discount.js has already put the current price in price and the previous one in old_price
      off = products.filter(p => p.old_price != null);
      sale.hidden = !off.length;
      if (!all.hidden) all.querySelector('.product-grid').innerHTML = listHtml();
      const nextSale = JSON.stringify(off.map(p => [p.id, p.name, p.price, p.old_price, p.image_url]));
      if (nextSale !== saleSig) {
        saleSig = nextSale;
        cards.innerHTML = off.map(p => `<div data-slide style="grid-area:1/1;min-width:0;direction:rtl;display:grid;grid-template-columns:42% 1fr;gap:12px;align-items:center;padding:10px;background:#fff;border:1px solid #e1ebed;border-radius:16px">${img(p)}<div style="display:grid;gap:8px;min-width:0">${tag}<h3 style="margin:0">${esc(p.name)}</h3>${price(p)}</div></div>`).join('');
        show(cards, 0);
      }
      const nextBanner = JSON.stringify(banners.map(b => b.image_url));
      if (nextBanner !== bannerSig) {
        bannerSig = nextBanner;
        slider.hidden = !banners.length;
        slider.innerHTML = banners.map(b => `<div data-slide style="grid-area:1/1;min-width:0;min-height:0"><img src="${esc(b.image_url)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:18px"></div>`).join('');
        Object.assign(slider.style, { display: banners.length ? 'grid' : '', aspectRatio: '16/9', maxHeight: '340px', overflow: 'hidden', direction: 'ltr' });
        show(slider, 0);
      }
    }
    function listHtml() {
      return off.map(p => `<article class="product-card" data-pid="${p.id}">${img(p)}${tag}<h3>${esc(p.name)}</h3><div class="product-bottom">${price(p)}<div class="buy">${buy(p)}</div></div></article>`).join('');
    }
    const close = () => { all.hidden = true; document.body.style.overflow = ''; };
    cards.addEventListener('click', () => { all.querySelector('.product-grid').innerHTML = listHtml(); all.hidden = false; all.scrollTop = 0; document.body.style.overflow = 'hidden'; });
    document.getElementById('pm-close').addEventListener('click', close);

    const _rp = renderProducts;
    renderProducts = function () { _rp(); draw(); };
    sb.from('banners').select('*').order('created_at').then(({ data }) => { banners = data || []; draw(); });
    draw();
    return;
  }

  // ---------- Admin ----------
  TABS.push(['banners', 'وێنە']);
  async function list() {
    const { data, error } = await sb.from('banners').select('*').order('created_at');
    $('bn-list').innerHTML = error ? esc(error.message) : data.map(b => `<div style="${card};display:flex;justify-content:space-between;align-items:center;gap:8px"><img src="${esc(b.image_url)}" alt="" style="width:120px;height:68px;object-fit:cover;border-radius:8px"><button class="del-btn" data-bn-del="${b.id}">سڕینەوە</button></div>`).join('') || '<p class="muted">هیچ وێنەیەک نییە.</p>';
  }
  function init() {
    const tabs = $('tabs');
    if (!tabs.querySelector('[data-tab-btn="banners"]')) tabs.insertAdjacentHTML('beforeend', '<button class="btn btn-light" data-tab-btn="banners" style="flex:none">وێنە</button>');
    tabs.insertAdjacentHTML('afterend', `<section class="panel" data-tab="banners" style="margin-bottom:18px;display:none"><h2>وێنەکانی سەر شاشە</h2><input id="bn-file" type="file" accept="image/*" style="${fieldCss}"><button class="btn btn-primary" id="bn-add" style="margin:10px 0">زیادکردنی وێنە</button><div id="bn-list"></div></section>`);
    $('dc-save').insertAdjacentHTML('beforebegin', '<label><input type="checkbox" id="dc-notify" checked> نۆتیفیکەیشن بنێرە بۆ کڕیارەکان</label>');
    list();
  }
  const wait = setInterval(() => { if ($('tabs') && $('dc-save')) { clearInterval(wait); init(); } }, 200);

  // notify: remember prices when "save discount" is pressed, compare after the list reloads
  const key = p => `${Number(p.price)}|${Number(p.sale_price)}`;
  let snap = null;
  document.addEventListener('click', e => {
    if (e.target.closest('#dc-save')) snap = $('dc-notify')?.checked ? new Map(prods.map(p => [p.id, key(p)])) : null;
  }, true);
  const _render = render;
  render = async function () {
    await _render();
    if (!snap) return;
    const before = snap, changed = prods.filter(p => isLive(p) && before.get(p.id) !== key(p));
    if (!changed.length) return;
    snap = null;
    for (const p of changed) {
      const pct = Math.min(100, Math.max(1, Math.round((1 - p.sale_price / p.price) * 100)));
      const { error } = await sb.from('announcements').insert({ title: ('داشکانی کاتی: ' + p.name).slice(0, 100), body: `${money(p.sale_price)} لە جیاتی ${money(p.price)}`, discount_percent: pct, product_id: p.id });
      if (error) alert('نۆتیفیکەیشن نەنێردرا: ' + error.message);
    }
  };

  document.addEventListener('click', async e => {
    const del = e.target.closest('[data-bn-del]'), add = e.target.closest('#bn-add');
    if (!del && !add) return;
    try {
      if (del) {
        if (!confirm('ئەم وێنەیە بسڕدرێتەوە؟')) return;
        const { error } = await sb.from('banners').delete().eq('id', del.dataset.bnDel);
        if (error) throw error;
      } else {
        const file = $('bn-file').files[0];
        if (!file) { alert('وێنەیەک هەڵبژێرە.'); return; }
        add.disabled = true;
        const { error } = await sb.from('banners').insert({ image_url: await uploadImage(file) });
        if (error) throw error;
        $('bn-file').value = '';
      }
      await list();
    } catch (err) { alert('هەڵە: ' + (err.message || err)); }
    if (add) add.disabled = false;
  });
})();
