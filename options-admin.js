// Admin: product options (colour, size, cartons) inside the Products section, stored in products.options.
(function () {
  const split = s => s.split(/[,،]/).map(x => x.trim()).filter(Boolean);
  const join = (list, key) => (list || []).map(x => x.price ? `${x[key]}=${x.price}` : x[key]).join(', ');
  const pair = s => { const [a, b] = s.split('='); return [a.trim(), b ? num(b) || null : null]; };
  const values = (o = {}) => ({ size: join(o.sizes, 'name'), color: (o.colors || []).join(', '), box: join(o.cartons, 'qty') });
  const fields = (pre, o) => {
    const val = values(o);
    return [
      ['size', 'قەبارە (بۆ نموونە: 10cm, 15cm)'],
      ['color', 'ڕەنگ (بۆ نموونە: شین, سوور)'],
      ['box', 'کارتۆن، ژمارەی دانە (بۆ نموونە: 12, 28=27000)']
    ].map(([k, title]) => `<label>${title}<input id="${pre}-${k}" value="${esc(val[k])}" style="${fieldCss}"></label>`).join('');
  };

  // returns null when empty, false when the carton field is invalid
  function read(pre) {
    const v = k => $(`${pre}-${k}`).value;
    const colors = split(v('color'));
    const sizes = split(v('size')).map(s => { const [name, price] = pair(s); return { name, price }; });
    const cartons = split(v('box')).map(s => { const [q, price] = pair(s); return { qty: num(q) || 0, price }; });
    if (cartons.some(c => !(c.qty > 1))) { alert('ژمارەی دانەی کارتۆن بە ژمارە بنووسە، بۆ نموونە: 12, 28'); return false; }
    return colors.length || sizes.length || cartons.length ? { colors, sizes, cartons } : null;
  }
  async function store(id, options) {
    const { data, error } = await sb.from('products').update({ options }).eq('id', id).select('id');
    if (error || !data.length) throw new Error(error?.message || 'ڕێگەی گۆڕینت نییە');
  }

  // a button on every product row
  const _rp = renderProducts;
  renderProducts = function () {
    _rp();
    document.querySelectorAll('#admin-products tr').forEach(tr => {
      const id = tr.querySelector('[data-edit]')?.dataset.edit;
      if (id) tr.cells[0].insertAdjacentHTML('beforeend', ` <button type="button" class="btn btn-light" data-op="${id}" style="padding:5px 9px;font-size:11px">تایبەتمەندی${prods.find(p => p.id === id)?.options ? ' ✓' : ''}</button>`);
    });
  };

  // the same fields in the product form, for both adding and editing
  const form = $('product-form');
  form.querySelector('[type=submit]').insertAdjacentHTML('beforebegin', fields('new'));
  let pending = null;
  window.addEventListener('submit', e => {
    if (e.target !== form) return;
    const options = read('new');
    if (options === false) { e.preventDefault(); e.stopPropagation(); return; }
    const id = form.elements.id?.value;
    if (id) pending = { id, options };
    else pending = options && { options, name: form.elements.name.value.trim(), ids: new Set(prods.map(p => p.id)) };
  }, true);
  const _render = render;
  render = async function () {
    await _render();
    if (!pending) return;
    const id = pending.id || prods.find(p => !pending.ids.has(p.id) && p.name.trim() === pending.name)?.id;
    if (!id) return;
    const { options } = pending;
    pending = null;
    try {
      await store(id, options);
      ['size', 'color', 'box'].forEach(k => { $('new-' + k).value = ''; });
      await _render();
    } catch (e) { alert('تایبەتمەندییەکان پاشەکەوت نەکران: ' + e.message); }
  };

  document.addEventListener('click', async e => {
    // "edit" fills the form, so show the product's current options too
    const edit = e.target.closest('[data-edit]');
    if (edit) {
      const val = values(prods.find(x => x.id === edit.dataset.edit)?.options || {});
      Object.keys(val).forEach(k => { $('new-' + k).value = val[k]; });
    }
    const open = e.target.closest('[data-op]');
    if (open) {
      const p = prods.find(x => x.id === open.dataset.op);
      document.body.insertAdjacentHTML('beforeend', `<div id="op-box" data-id="${p.id}" style="position:fixed;inset:0;z-index:90;overflow:auto;background:rgba(0,0,0,.5);display:grid;place-items:center;padding:16px"><div class="panel" style="width:min(420px,100%);display:grid;gap:10px"><h2 style="margin:0">${esc(p.name)}</h2>${fields('ed', p.options || {})}<button type="button" class="btn btn-primary" id="op-save">پاشەکەوتکردن</button><button type="button" class="btn btn-light" id="op-close">داخستن</button></div></div>`);
    }
    if (e.target.closest('#op-close')) $('op-box').remove();
    if (e.target.closest('#op-save')) {
      const options = read('ed');
      if (options === false) return;
      try { await store($('op-box').dataset.id, options); $('op-box').remove(); await render(); alert('پاشەکەوت کرا ✓'); }
      catch (err) { alert('پاشەکەوت نەکرا: ' + err.message); }
    }
  });
  if (prods.length) renderProducts();
})();
