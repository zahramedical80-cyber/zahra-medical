// Admin: optional product options (colour, size, cartons), stored in products.options.
(function () {
  TABS.push(['options', 'تایبەتمەندی']);
  const split = s => s.split(/[,،]/).map(x => x.trim()).filter(Boolean);
  const join = (list, key) => (list || []).map(x => x.price ? `${x[key]}=${x.price}` : x[key]).join(', ');
  // "name=price" -> [name, price or null]
  const pair = s => { const [a, b] = s.split('='); return [a.trim(), b ? num(b) || null : null]; };

  function fill() {
    const o = prods.find(p => p.id === $('op-prod').value)?.options || {};
    $('op-colors').value = (o.colors || []).join(', ');
    $('op-sizes').value = join(o.sizes, 'name');
    $('op-cartons').value = join(o.cartons, 'qty');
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
      ${field('op-cartons', 'کارتۆن: ژمارەی دانە (بۆ نموونە: 12, 28=27000)')}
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
    const sizes = split($('op-sizes').value).map(s => { const [name, price] = pair(s); return { name, price }; });
    const cartons = split($('op-cartons').value).map(s => { const [q, price] = pair(s); return { qty: num(q) || 0, price }; });
    if (cartons.some(c => !(c.qty > 1))) { alert('ژمارەی دانەی کارتۆن بە ژمارە بنووسە، بۆ نموونە: 12, 28'); return; }
    const options = colors.length || sizes.length || cartons.length ? { colors, sizes, cartons } : null;
    const { data, error } = await sb.from('products').update({ options }).eq('id', id).select('id');
    if (error || !data.length) { alert('پاشەکەوت نەکرا: ' + (error?.message || 'ڕێگەی گۆڕینت نییە')); return; }
    alert('پاشەکەوت کرا ✓');
    await render();
  });
})();
