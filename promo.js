// Moving banner pictures, the customers' discount section, and discount notifications.
(function () {
  const isLive = p => p.sale_price != null && Number(p.sale_price) < Number(p.price) && (!p.sale_until || Date.parse(p.sale_until) > Date.now());

  // ---------- Store ----------
  if (!document.getElementById('admin-products')) {
    let banners = [], sig = '', timer = null, at = 0;
    const main = document.getElementById('home');
    main.insertAdjacentHTML('afterbegin', '<div id="pm-slider" class="container" hidden style="position:relative;margin-top:12px"></div>');
    document.getElementById('products').insertAdjacentHTML('beforebegin', '<section class="container section" id="pm-sale" hidden><div class="section-heading"><h2>داشکان</h2></div><div class="product-grid"></div></section>');
    const slider = document.getElementById('pm-slider'), sale = document.getElementById('pm-sale');
    const tag = 'position:absolute;top:10px;right:10px;background:#d62828;color:#fff;font-weight:800;font-size:13px;padding:4px 10px;border-radius:9px';

    const show = () => {
      const all = slider.querySelectorAll('[data-slide]');
      all.forEach((el, i) => { el.style.opacity = i === at % all.length ? '1' : '0'; el.style.pointerEvents = i === at % all.length ? 'auto' : 'none'; });
    };
    function draw() {
      // discount.js has already put the current price in price and the previous one in old_price
      const off = products.filter(p => p.old_price != null);
      sale.hidden = !off.length;
      sale.querySelector('.product-grid').innerHTML = off.map(p => `<article class="product-card" data-pid="${p.id}"><div class="product-art">${art(p)}<span style="${tag};z-index:2;font-size:11px">داشکانی کاتی</span></div><span class="product-category">${esc(p.category)}</span><h3>${esc(p.name)}</h3><div class="product-bottom"><span class="product-price"><s style="opacity:.55;font-size:.85em">${money(p.old_price)}</s><br>${money(p.price)}</span><div class="buy">${buy(p)}</div></div></article>`).join('');
      const slides = off.filter(p => p.image_url).map(p => ({ img: p.image_url, id: p.id, html: `<span style="${tag}">داشکانی کاتی</span><span style="position:absolute;bottom:0;inset-inline:0;background:rgba(10,30,45,.75);color:#fff;padding:8px 12px"><b>${esc(p.name)}</b><br><s style="opacity:.7">${money(p.old_price)}</s> <b>${money(p.price)}</b></span>` }))
        .concat(banners.map(b => ({ img: b.image_url, id: '', html: '' })));
      const next = JSON.stringify(slides);
      if (next === sig) return;
      sig = next; at = 0; clearInterval(timer);
      slider.hidden = !slides.length;
      slider.innerHTML = '<div style="position:relative;aspect-ratio:16/9;max-height:340px;width:100%;overflow:hidden;border-radius:18px;background:#eef3f4">' + slides.map(s => `<div data-slide="${s.id}" style="position:absolute;inset:0;transition:opacity .7s"><img src="${esc(s.img)}" alt="" style="width:100%;height:100%;object-fit:contain">${s.html}</div>`).join('') + '</div>';
      show();
      if (slides.length > 1) timer = setInterval(() => { at++; show(); }, 3500);
    }
    slider.addEventListener('click', e => { const s = e.target.closest('[data-slide]'); if (s && s.dataset.slide) openProduct(s.dataset.slide); });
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
