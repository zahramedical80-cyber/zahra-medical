// Admin: "داواکاری نوێ" tab - the owner takes an order for a customer (while visiting them), the staff prepare it later.
// Also shows the note and "taken by hand" mark on those orders in the orders list.
(function () {
  const q = id => document.getElementById(id);
  const inp = 'width:100%;padding:10px;border:1px solid #dce8eb;border-radius:9px;font-size:16px;margin-bottom:10px';
  const sbtn = 'width:36px;height:36px;border:0;border-radius:9px;background:#eef6f8;font-weight:800;font-size:18px;cursor:pointer';
  const Q = {};
  TABS.push(['neworder', 'داواکاری نوێ']);

  const total = () => prods.reduce((s, p) => s + (Q[p.id] || 0) * Number(p.price || 0), 0);
  const sum = () => {
    const n = Object.values(Q).reduce((s, v) => s + v, 0);
    q('no-sum').innerHTML = `<span>${n} دانە</span><b>${money(total())}</b>`;
  };

  function drawList() {
    const s = q('no-search').value.trim().toLowerCase();
    q('no-list').innerHTML = prods.filter(p => !s || p.name.toLowerCase().includes(s)).map(p => `
      <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #eef3f4">
        ${p.image_url ? `<img src="${esc(p.image_url)}" alt="" style="width:44px;height:44px;object-fit:cover;border-radius:8px">` : '<div style="width:44px;height:44px;border-radius:8px;background:#e4f1f7"></div>'}
        <div style="flex:1"><div>${esc(p.name)}</div><small class="muted">${money(p.price)}</small></div>
        <button type="button" style="${sbtn}" data-no-d="-1" data-no-p="${p.id}">−</button>
        <b data-no-q="${p.id}" style="min-width:22px;text-align:center">${Q[p.id] || 0}</b>
        <button type="button" style="${sbtn}" data-no-d="1" data-no-p="${p.id}">+</button>
      </div>`).join('') || '<p class="muted">بەرهەم نەدۆزرایەوە.</p>';
  }

  function drawNew() {
    const sel = q('no-cust'), keep = sel.value;
    sel.innerHTML = '<option value="">کڕیارێکی تر (ناوەکەی بنووسە)</option>'
      + people.filter(x => x.status === 'approved').map(x => `<option value="${x.id}">${esc(x.full_name)}</option>`).join('');
    sel.value = keep;
    drawList(); sum();
  }

  async function send(btn) {
    const items = Object.entries(Q).filter(([, n]) => n > 0).map(([id, qty]) => ({ id, qty }));
    const user = q('no-cust').value || null, name = q('no-name').value.trim();
    if (!items.length) { alert('سەرەتا بەرهەم هەڵبژێرە.'); return; }
    if (!user && !name) { alert('ناوی کڕیار بنووسە.'); return; }
    btn.disabled = true;
    let pos = null;
    if (q('no-loc').checked && navigator.geolocation) {
      try { pos = (await new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, no, { enableHighAccuracy: false, timeout: 8000, maximumAge: 120000 }))).coords; } catch (e) { /* send without location */ }
    }
    const { data: code, error } = await sb.rpc('admin_place_order', {
      p_user: user, p_customer: name, p_phone: q('no-phone').value.trim(), p_address: q('no-addr').value.trim(),
      p_items: items, p_note: q('no-note').value.trim() || null,
      p_lat: pos ? pos.latitude : null, p_lng: pos ? pos.longitude : null
    });
    btn.disabled = false;
    if (error) { alert('هەڵە: ' + error.message); return; }
    alert('داواکارییەکە نێردرا ✓ کۆد: ' + code);
    Object.keys(Q).forEach(k => delete Q[k]);
    ['no-name', 'no-phone', 'no-addr', 'no-note', 'no-search'].forEach(i => { q(i).value = ''; });
    q('no-cust').value = '';
    drawNew();
    await render();
    showTab('orders');
  }

  function init() {
    q('tabs').insertAdjacentHTML('afterbegin', '<button class="btn btn-light" data-tab-btn="neworder" style="flex:none">داواکاری نوێ</button>');
    q('admin-signups').closest('section').insertAdjacentHTML('afterend',
      `<section class="panel" data-tab="neworder" style="margin-bottom:18px;display:none"><h2>داواکاری نوێ بۆ کڕیار</h2>
       <p class="muted">کاتێک دچیتە لای کڕیارێک، لێرە تەڵەبەکەی تۆمار بکە. لە لیستی داواکارییە چالاکەکان دەردەکەوێت و کارمەندەکانت دەتوانن بینین و بیکەن بە «دانراو».</p>
       <select id="no-cust" style="${inp}"></select>
       <input id="no-name" placeholder="ناوی کڕیار" style="${inp}">
       <input id="no-phone" inputmode="tel" placeholder="ژمارەی مۆبایل (ئارەزوومەندانە)" style="${inp}">
       <input id="no-addr" placeholder="ناونیشان (ئارەزوومەندانە)" style="${inp}">
       <input id="no-search" type="search" placeholder="گەڕان بۆ بەرهەم..." style="${inp}">
       <div id="no-list" style="max-height:55vh;overflow:auto;margin-bottom:12px"></div>
       <textarea id="no-note" rows="2" maxlength="500" placeholder="تێبینی بۆ کارمەندان (ئارەزوومەندانە)" style="${inp}"></textarea>
       <label style="display:flex;gap:8px;align-items:center;margin-bottom:12px"><input type="checkbox" id="no-loc" checked style="width:auto;margin:0"> شوێنی ئێستام لەگەڵ بنێرە</label>
       <div id="no-sum" style="display:flex;justify-content:space-between;font-size:18px;margin-bottom:12px"></div>
       <button class="btn btn-primary full" data-no-send>ناردنی داواکاری</button></section>`);
  }
  const wait = setInterval(() => { if (q('tabs') && q('admin-signups')) { clearInterval(wait); init(); } }, 200);

  document.addEventListener('click', e => {
    if (e.target.closest('[data-tab-btn="neworder"]')) drawNew();
    const b = e.target.closest('[data-no-p]');
    if (b) {
      const id = b.dataset.noP, n = Math.max(0, (Q[id] || 0) + Number(b.dataset.noD));
      Q[id] = n;
      const el = document.querySelector(`[data-no-q="${id}"]`); if (el) el.textContent = n;
      sum(); return;
    }
    const s = e.target.closest('[data-no-send]');
    if (s) send(s);
  });
  document.addEventListener('input', e => { if (e.target.id === 'no-search') drawList(); });
  document.addEventListener('change', e => {
    if (e.target.id !== 'no-cust') return;
    const u = people.find(x => x.id === e.target.value);
    q('no-name').value = u ? u.full_name || '' : '';
    q('no-addr').value = u ? u.address || '' : '';
    const last = u && orders.find(o => o.user_id === u.id && o.phone && o.phone !== '00000');
    q('no-phone').value = last ? last.phone : '';
  });

  // note + "taken by hand" mark inside the opened order cards
  const _ro = renderOrders;
  renderOrders = function () {
    _ro();
    document.querySelectorAll('#admin-orders [data-order][data-ostatus]').forEach(b => {
      const acts = b.parentElement, cardEl = acts.parentElement;
      if (cardEl.querySelector('[data-no-note]')) return;
      const o = orders.find(x => x.id === b.dataset.order);
      if (!o || (o.source !== 'admin' && !o.note)) return;
      acts.insertAdjacentHTML('beforebegin', `<div data-no-note style="margin:6px 0 10px;padding:10px;border-radius:10px;background:#fff7df;font-size:13px;line-height:1.7">${o.source === 'admin' ? `<b>بە دەست تۆمارکراوە</b>${o.created_by_email ? ' · ' + esc(o.created_by_email) : ''}` : ''}${o.note ? `<div>${esc(o.note)}</div>` : ''}</div>`);
    });
  };
})();
