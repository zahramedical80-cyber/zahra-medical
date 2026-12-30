// Temporary discounts. products.price is the current price; products.old_price is shown struck through.
(function () {
  const badgeText = 'داشکانی کاتی';
  const off = p => p && Number(p.old_price) > Number(p.price);
  const was = p => `<s style="opacity:.55;font-size:.85em;margin-inline-end:6px">${money(p.old_price)}</s>`;
  const badge = '<span style="position:absolute;top:8px;right:8px;z-index:2;background:#d62828;color:#fff;font-size:11px;font-weight:800;padding:3px 8px;border-radius:8px">' + badgeText + '</span>';

  // ---------- Store ----------
  if (!document.getElementById('admin-products')) {
    const _rp = renderProducts;
    renderProducts = function () {
      _rp();
      document.querySelectorAll('.product-card').forEach(c => {
        const p = products.find(x => x.id === c.dataset.pid);
        if (!off(p)) return;
        c.querySelector('.product-art').insertAdjacentHTML('beforeend', badge);
        c.querySelector('.product-price').insertAdjacentHTML('afterbegin', was(p) + '<br>');
      });
    };
    const _op = openProduct;
    openProduct = function (id) {
      _op(id);
      const p = products.find(x => x.id === id), price = document.querySelector('.zm-body > b');
      if (off(p) && price) price.insertAdjacentHTML('afterbegin', was(p));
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
    sel.innerHTML = '<option value="">بەرهەم هەڵبژێرە</option>' + prods.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
    sel.value = keep;
    $('dc-list').innerHTML = prods.filter(off).map(p => `<div style="${card};display:flex;justify-content:space-between;align-items:center;gap:8px"><span>${esc(p.name)}<br>${was(p)}<b>${money(p.price)}</b></span><button class="del-btn" data-dc-off="${p.id}">لابردنی داشکان</button></div>`).join('') || '<p class="muted">هیچ داشکانێک نییە.</p>';
  }
  const _rp = renderProducts;
  renderProducts = function () { _rp(); list(); };

  function init() {
    const tabs = $('tabs');
    if (!tabs.querySelector('[data-tab-btn="discount"]')) tabs.insertAdjacentHTML('beforeend', '<button class="btn btn-light" data-tab-btn="discount" style="flex:none">داشکان</button>');
    tabs.insertAdjacentHTML('afterend', `<section class="panel" data-tab="discount" style="margin-bottom:18px;display:none"><h2>داشکان</h2><div style="display:grid;gap:10px">
      <select id="dc-prod" style="${fieldCss}"></select>
      <label>وێنەی بەرهەم (ئەگەر بتەوێت بیگۆڕیت)<input id="dc-img" type="file" accept="image/*" style="${fieldCss}"></label>
      <label>نرخی پێشوو<input id="dc-old" inputmode="numeric" style="${fieldCss}"></label>
      <label>نرخی ئێستا<input id="dc-new" inputmode="numeric" style="${fieldCss}"></label>
      <button class="btn btn-primary" id="dc-save">پاشەکەوتکردنی داشکان</button></div><div id="dc-list" style="margin-top:14px"></div></section>`);
    list();
  }
  const wait = setInterval(() => { if ($('tabs')) { clearInterval(wait); init(); } }, 200);

  document.addEventListener('change', e => {
    if (e.target.id !== 'dc-prod') return;
    const p = prods.find(x => x.id === e.target.value);
    $('dc-old').value = p ? (off(p) ? p.old_price : p.price) : '';
    $('dc-new').value = p && off(p) ? p.price : '';
  });
  document.addEventListener('click', async e => {
    const del = e.target.closest('[data-dc-off]'), add = e.target.closest('#dc-save');
    if (!del && !add) return;
    try {
      if (del) {
        const p = prods.find(x => x.id === del.dataset.dcOff);
        if (!confirm('داشکانەکە لاببرێت و نرخی پێشوو بگەڕێتەوە؟')) return;
        await save(p.id, { price: p.old_price, old_price: null });
      } else {
        const id = $('dc-prod').value, old = num($('dc-old').value), price = num($('dc-new').value), file = $('dc-img').files[0];
        if (!id || !(price > 0) || !(old > price)) { alert('بەرهەم هەڵبژێرە. نرخی پێشوو دەبێت لە نرخی ئێستا گەورەتر بێت.'); return; }
        add.disabled = true;
        const row = { price, old_price: old };
        if (file) row.image_url = await uploadImage(file);
        await save(id, row);
        $('dc-img').value = '';
        alert('داشکانەکە پاشەکەوت کرا ✓');
      }
      await render();
    } catch (err) { alert('هەڵە: ' + (err.message || err)); }
    if (add) add.disabled = false;
  });
})();
