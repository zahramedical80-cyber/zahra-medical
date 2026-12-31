// Drag products (by the ☰ handle) to change their order in the admin list and the store.
// Both pages already sort by created_at, so the existing timestamps are re-assigned in the new order.
(function () {
  const body = document.getElementById('admin-products');
  let sortable = null;

  const _rp = renderProducts;
  renderProducts = function () {
    _rp();
    body.querySelectorAll('tr').forEach(tr => {
      const id = tr.querySelector('[data-edit]')?.dataset.edit;
      if (!id) return;
      tr.dataset.id = id;
      tr.cells[0].insertAdjacentHTML('afterbegin', '<span class="drag" style="display:inline-block;padding:8px 12px;font-size:22px;cursor:grab;touch-action:none;user-select:none;vertical-align:middle">☰</span>');
    });
    if (!sortable && window.Sortable) sortable = Sortable.create(body, { handle: '.drag', animation: 150, onEnd: save });
  };

  async function save(ev) {
    if (ev.oldIndex === ev.newIndex) return;
    sortable.option('disabled', true);
    try {
      const ids = [...body.querySelectorAll('tr[data-id]')].map(tr => tr.dataset.id);
      // oldest first, each strictly later than the one before
      let last = 0;
      const times = prods.map(p => Date.parse(p.created_at)).sort((a, b) => a - b).map(t => (last = Math.max(t, last + 1)));
      for (let i = 0; i < ids.length; i++) {
        const p = prods.find(x => x.id === ids[i]);
        if (Date.parse(p.created_at) === times[i]) continue;
        const { data, error } = await sb.from('products').update({ created_at: new Date(times[i]).toISOString() }).eq('id', p.id).select('id');
        if (error) throw error;
        if (!data.length) throw new Error('ڕێگەی گۆڕینت نییە');
      }
    } catch (e) {
      console.error(e);
      alert('ڕیزبەندی پاشەکەوت نەکرا: ' + (e.message || e));
    }
    await render();
    sortable.option('disabled', false);
  }

  ['discount.js', 'options-admin.js'].forEach(src => {
    const s = document.createElement('script');
    s.src = src;
    s.async = false;
    document.body.appendChild(s);
  });
})();
