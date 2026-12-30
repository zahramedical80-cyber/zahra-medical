// Moving banner pictures, the customers' rotating discount card, and discount notifications.
(function () {
  const isLive = p => p.sale_price != null && Number(p.sale_price) < Number(p.price) && (!p.sale_until || Date.parse(p.sale_until) > Date.now());

  // ---------- Store ----------
  if (!document.getElementById('admin-products')) {
    let banners = [];
    const main = document.getElementById('home');
    main.insertAdjacentHTML('afterbegin', '<div id="pm-slider" class="container" hidden style="margin-top:12px"></div>');
    document.getElementById('products').insertAdjacentHTML('beforebegin', '<section class="container section" id="pm-sale" hidden><div class="section-heading"><h2>داشکان</h2></div><div id="pm-cards" style="display:grid"></div></section>');
    const slider = document.getElementById('pm-slider'), sale = document.getElementById('pm-sale'), cards = document.getElementById('pm-cards');

    // one rotator for both: items are stacked and faded in turn
    const rotate = box => {
      let at = 0;
      const show = () => {
        const all = box.querySelectorAll('[data-slide]');
        all.forEach((el, i) => { const on = i === at % all.length; el.style.opacity = on ? '1' : '0'; el.style.visibility = on ? 'visible' : 'hidden'; });
      };
      setInterval(() => { at++; show(); }, 3500);
      return show;
    };
    const showBanner = rotate(slider), showSale = rotate(cards);
    const slide = 'data-slide style="grid-area:1/1;min-width:0;transition:opacity .7s,visibility .7s';
    let bannerSig = '', saleSig = '';

    function draw() {
      // discount.js has already put the current price in price and the previous one in old_price
      const off = products.filter(p => p.old_price != null);
      const nextSale = JSON.stringify(off.map(p => [p.id, p.name, p.price, p.old_price, p.image_url]));
      if (nextSale !== saleSig) {
        saleSig = nextSale;
        sale.hidden = !off.length;
        cards.innerHTML = off.map(p => `<article class="product-card" data-pid="${p.id}" ${slide};display:grid;grid-template-columns:42% 1fr;gap:12px;align-items:center;padding:10px"><div class="product-art" style="height:150px;aspect-ratio:auto;margin:0;border-radius:12px">${p.image_url ? `<img src="${esc(p.image_url)}" alt="${esc(p.name)}" style="object-fit:contain">` : art(p)}</div><div style="display:grid;gap:6px;min-width:0"><span style="justify-self:start;background:#d62828;color:#fff;font-size:11px;font-weight:800;padding:3px 9px;border-radius:8px">داشکانی کاتی</span><h3 style="margin:0">${esc(p.name)}</h3><span class="product-price"><s style="opacity:.55;font-size:.85em;margin-inline-end:8px">${money(p.old_price)}</s>${money(p.price)}</span><div class="buy">${buy(p)}</div></div></article>`).join('');
        showSale();
      }
      const nextBanner = JSON.stringify(banners.map(b => b.image_url));
      if (nextBanner !== bannerSig) {
        bannerSig = nextBanner;
        slider.hidden = !banners.length;
        slider.innerHTML = '<div style="display:grid;aspect-ratio:16/9;max-height:340px;width:100%;overflow:hidden;border-radius:18px">' + banners.map(b => `<div ${slide};min-height:0"><img src="${esc(b.image_url)}" alt="" style="width:100%;height:100%;object-fit:cover"></div>`).join('') + '</div>';
        showBanner();
      }
    }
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
