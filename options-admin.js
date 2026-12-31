// Admin: optional product options (colour, size, carton), stored in products.options.
(function () {
  TABS.push(['options', 'تایبەتمەندی']);
  const split = s => s.split(/[,،]/).map(x => x.trim()).filter(Boolean);

  function fill() {
    const o = prods.find(p => p.id === $('op-prod').value)?.options || {};
    $('op-colors').value = (o.colors || []).join(', ');
    $('op-sizes').value = (o.sizes || []).map(s => s.price ? `${s.name}=${s.price}` : s.name).join(', ');
    $('op-qty').value = o.carton?.qty || '';
    $('op-price').value = o.carton?.price || '';
  }
  function list() {
    const sel = $('op-prod');
    if (!sel) return;
    const keep = sel.value;
    sel.innerHTML = '<option value="">بەرهەم هەڵبژێرە</option>' + prods.map(p => `<option value="${p.id}">${esc(p.name)}${p.options ? ' ✓' : ''}</option>`).join('');
    sel.value = keep;
  }
  const _rp = renderProducts;
  renderProducts = function () { _rp(); list(); };

  function init() {
    const tabs = $('tabs');
    if (!tabs.querySelector('[data-tab-btn="options"]')) tabs.insertAdjacentHTML('beforeend', '<button class="btn btn-light" data-tab-btn="options" style="flex:none">تایبەتمەندی</button>');
    const field = (id, label) => `<label>${label}<input id="${id}" style="${fieldCss}"></label>`;
    tabs.insertAdjacentHTML('afterend', `<section class="panel" data-tab="options" style="margin-bottom:18px;display:none"><h2>تایبەتمەندییەکانی بەرهەم</h2><div style="display:grid;gap:10px"><select id="op-prod" style="${fieldCss}"></select>
      ${field('op-colors', 'ڕەنگەکان (بۆ نموونە: سپی, رەش)')}
      ${field('op-sizes', 'قەبارەکان (بۆ نموونە: 10cm, 15cm=1500)')}
      ${field('op-qty', 'ژمارەی دانە لە یەک کارتۆن')}
      ${field('op-price', 'نرخی کارتۆن (بەتاڵ = دانە × ژمارە)')}
      <button class="btn btn-primary" id="op-save">پاشەکەوتکردن</button></div></section>`);
    list();
  }
  const wait = setInterval(() => { if ($('tabs')) { clearInterval(wait); init(); } }, 200);

  document.addEventListener('change', e => { if (e.target.id === 'op-prod') fill(); });
  document.addEventListener('click', async e => {
    if (!e.target.closest('#op-save')) return;
    const id = $('op-prod').value;
    if (!id) { alert('بەرهەم هەڵبژێرە.'); return; }
    const colors = split($('op-colors').value);
    const sizes = split($('op-sizes').value).map(s => { const [name, pr] = s.split('='); return { name: name.trim(), price: pr ? num(pr) || null : null }; });
    const qty = num($('op-qty').value) || 0;
    const carton = qty > 1 ? { qty, price: num($('op-price').value) || null } : null;
    const options = colors.length || sizes.length || carton ? { colors, sizes, carton } : null;
    const { data, error } = await sb.from('products').update({ options }).eq('id', id).select('id');
    if (error || !data.length) { alert('پاشەکەوت نەکرا: ' + (error?.message || 'ڕێگەی گۆڕینت نییە')); return; }
    alert('پاشەکەوت کرا ✓');
    await render();
  });
})();
