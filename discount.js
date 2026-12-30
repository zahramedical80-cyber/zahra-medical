// Temporary discounts, using the database's own columns: price is the previous price,
// sale_price is the current one (place_order already charges it), sale_until is an optional end date.
(function () {
  const extra = document.createElement('script');
  extra.src = 'promo.js';
  document.body.appendChild(extra);

  const badgeText = 'داشکانی کاتی';
  const live = p => !!p && p.sale_price != null && Number(p.sale_price) < Number(p.price) && (!p.sale_until || Date.parse(p.sale_until) > Date.now());
  const struck = n => `<s style="opacity:.55;font-size:.85em;margin-inline-end:6px">${money(n)}</s>`;
  const badge = '<span style="position:absolute;top:8px;right:8px;z-index:2;background:#d62828;color:#fff;font-size:11px;font-weight:800;padding:3px 8px;border-radius:8px">' + badgeText + '</span>';

  // ---------- Store ----------
  if (!document.getElementById('admin-products')) {
    const _rp = renderProducts;
    renderProducts = function () {
      // in memory only: price becomes the current price, so the cart and totals show it too
      products.forEach(p => { if (live(p)) { p.old_price = p.price; p.price = p.sale_price; } });
      _rp();
      document.querySelectorAll('#product-grid .product-card').forEach(c => {
        const p = products.find(x => x.id === c.dataset.pid);
        if (!p || p.old_price == null) return;
        c.querySelector('.product-art').insertAdjacentHTML('beforeend', badge);
        c.querySelector('.product-price').insertAdjacentHTML('afterbegin', struck(p.old_price) + '<br>');
      });
    };
    const _op = openProduct;
    openProduct = function (id) {
      _op(id);
      const p = products.find(x => x.id === id), price = document.querySelector('.zm-body > b');
      if (p && p.old_price != null && price) price.insertAdjacentHTML('afterbegin', struck(p.old_price));
    };
    return;
  }

  // ---------- Admin ----------
  TABS.push(['discount', 'داشکان']);
  const save = async (id, row) => {
    const { data, error } = await sb.from('products').update(row).eq('id', id).select('id');
    if (error) throw error;
    if (!data.length) throw new Error('ڕێگەی گۆڕینت نییە');
  };
  function list() {
    const sel = $('dc-prod');
    if (!sel) return;
    const keep = sel.value;
    sel.innerHTML = '<option value="">بەرهەم هەڵبژێرە</option><option value="new">➕ بەرهەمی نوێ</option>' + prods.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
    sel.value = keep;
    $('dc-cat').innerHTML = cats.map(c => `<option>${esc(c.name)}</option>`).join('');
    $('dc-list').innerHTML = prods.filter(live).map(p => `<div style="${card};display:flex;justify-content:space-between;align-items:center;gap:8px"><span>${esc(p.name)}<br>${struck(p.price)}<b>${money(p.sale_price)}</b></span><button class="del-btn" data-dc-off="${p.id}">لابردنی داشکان</button></div>`).join('') || '<p class="muted">هیچ داشکانێک نییە.</p>';
  }
  const _rp = renderProducts;
  renderProducts = function () { _rp(); list(); };

  function init() {
    const tabs = $('tabs');
    if (!tabs.querySelector('[data-tab-btn="discount"]')) tabs.insertAdjacentHTML('beforeend', '<button class="btn btn-light" data-tab-btn="discount" style="flex:none">داشکان</button>');
    tabs.insertAdjacentHTML('afterend', `<section class="panel" data-tab="discount" style="margin-bottom:18px;display:none"><h2>داشکان</h2><div style="display:grid;gap:10px">
      <select id="dc-prod" style="${fieldCss}"></select>
      <div id="dc-newbox" hidden>
        <label>ناوی بەرهەم<input id="dc-name" maxlength="200" style="${fieldCss}"></label>
        <label>بەش<select id="dc-cat" style="${fieldCss}"></select></label>
        <label>کۆگا / دانە<input id="dc-stock" inputmode="numeric" value="1" style="${fieldCss}"></label>
      </div>
      <label>وێنەی بەرهەم<input id="dc-img" type="file" accept="image/*" style="${fieldCss}"></label>
      <label>نرخی پێشوو<input id="dc-old" inputmode="numeric" style="${fieldCss}"></label>
      <label>نرخی ئێستا<input id="dc-new" inputmode="numeric" style="${fieldCss}"></label>
      <button class="btn btn-primary" id="dc-save">پاشەکەوتکردنی داشکان</button></div><div id="dc-list" style="margin-top:14px"></div></section>`);
    list();
  }
  const wait = setInterval(() => { if ($('tabs')) { clearInterval(wait); init(); } }, 200);

  document.addEventListener('change', e => {
    if (e.target.id !== 'dc-prod') return;
    $('dc-newbox').hidden = e.target.value !== 'new';
    const p = prods.find(x => x.id === e.target.value);
    $('dc-old').value = p ? p.price : '';
    $('dc-new').value = live(p) ? p.sale_price : '';
  });
  document.addEventListener('click', async e => {
    const del = e.target.closest('[data-dc-off]'), add = e.target.closest('#dc-save');
    if (!del && !add) return;
    try {
      if (del) {
        if (!confirm('داشکانەکە لاببرێت و نرخی پێشوو بگەڕێتەوە؟')) return;
        await save(del.dataset.dcOff, { sale_price: null, sale_until: null });
      } else {
        const id = $('dc-prod').value, old = num($('dc-old').value), price = num($('dc-new').value), file = $('dc-img').files[0];
        const name = $('dc-name').value.trim();
        if (!id) { alert('بەرهەم هەڵبژێرە.'); return; }
        if (id === 'new' && !name) { alert('ناوی بەرهەم بنووسە.'); return; }
        if (!(price > 0) || !(old > price)) { alert('نرخی پێشوو دەبێت لە نرخی ئێستا گەورەتر بێت.'); return; }
        add.disabled = true;
        const row = { price: old, sale_price: price, sale_until: null };
        if (file) row.image_url = await uploadImage(file);
        if (id === 'new') {
          const { error } = await sb.from('products').insert({ ...row, name, category: $('dc-cat').value, stock: num($('dc-stock').value) || 0, icon: '' });
          if (error) throw error;
          $('dc-name').value = ''; $('dc-prod').value = ''; $('dc-newbox').hidden = true; $('dc-old').value = ''; $('dc-new').value = '';
        } else await save(id, row);
        $('dc-img').value = '';
        alert('داشکانەکە پاشەکەوت کرا ✓');
      }
      await render();
    } catch (err) { alert('هەڵە: ' + (err.message || err)); }
    if (add) add.disabled = false;
  });
})();
