// Store: choosing product options (colour, size, carton). Prices here are only for display;
// place_order on the server works them out again.
(function () {
  const find = id => products.find(p => p.id === id);
  const has = p => !!(p?.options && (p.options.colors?.length || p.options.sizes?.length || p.options.cartons?.length));
  const unit = (p, v = {}) => {
    const size = p.options?.sizes?.find(s => s.name === v.size);
    const one = Number(size?.price ?? p.price);
    const box = v.pack && p.options?.cartons?.find(c => c.qty === v.pack);
    return box ? Number(box.price ?? one * box.qty) : one;
  };
  const label = v => [v.color, v.size, v.pack ? `کارتۆن ${v.pack} دانە` : ''].filter(Boolean).join('، ');

  const _rc = renderCart;
  renderCart = function () {
    // a product that now has options needs a choice; drop lines added without one
    if (products.length) cart = cart.filter(x => x.v || !has(find(x.id)));
    _rc();
    if (!products.length) return;
    let total = 0;
    const html = cart.map((x, i) => {
      const p = find(x.id);
      if (!p) return '';
      const price = unit(p, x.v);
      total += price * x.qty;
      return `<div class="cart-line"><div class="cart-line-info"><b>${esc(p.name)}</b><small>${esc(x.v ? label(x.v) : '')}</small><small>${money(price)}</small></div><div class="qty-controls"><button data-vq="${i}" data-d="-1">−</button><b>${x.qty}</b><button data-vq="${i}" data-d="1">+</button></div></div>`;
    }).join('');
    if (html) document.getElementById('cart-items').innerHTML = html;
    document.getElementById('cart-total').textContent = money(total);
  };

  function choose(p) {
    const o = p.options, v = { color: null, size: null, pack: null };
    document.getElementById('opt-box')?.remove();
    const group = (key, title, items) => items.length ? `<div><div style="margin-bottom:6px">${title}</div><div style="display:flex;flex-wrap:wrap;gap:8px">${items.map(([val, text]) => `<button type="button" data-k="${key}" data-val="${esc(val)}" style="padding:10px 16px;border-radius:10px;border:2px solid #dce8eb;background:#fff;color:#103b50;font:inherit;cursor:pointer">${esc(text)}</button>`).join('')}</div></div>` : '';
    const cartons = o.cartons?.length ? [['', 'دانە'], ...o.cartons.map(c => [c.qty, `کارتۆن (${c.qty} دانە)`])] : [];
    document.body.insertAdjacentHTML('beforeend', `<div id="opt-box" style="position:fixed;inset:0;z-index:90;overflow:auto;background:rgba(0,0,0,.5);display:grid;place-items:center;padding:16px"><div style="${cardStyle}"><h3 style="margin:0">${esc(p.name)}</h3>
      ${group('size', 'قەبارە', (o.sizes || []).map(s => [s.name, s.name]))}${group('color', 'ڕەنگ', (o.colors || []).map(c => [c, c]))}${group('pack', 'جۆر', cartons)}
      <b id="opt-price"></b><button class="btn btn-primary full" id="opt-add">+ زیادکردن بۆ سەبەتە</button><button class="btn btn-light full" id="opt-close">داخستن</button></div></div>`);
    const box = document.getElementById('opt-box');
    const paint = () => {
      box.querySelectorAll('[data-k]').forEach(b => {
        const on = String(v[b.dataset.k] ?? '') === b.dataset.val && (v[b.dataset.k] !== null || b.dataset.k === 'pack');
        b.style.borderColor = on ? '#087c9c' : '#dce8eb';
        b.style.background = on ? '#e3f4f8' : '#fff';
      });
      document.getElementById('opt-price').textContent = money(unit(p, v));
    };
    box.onclick = e => {
      const b = e.target.closest('[data-k]');
      if (!b) return;
      v[b.dataset.k] = b.dataset.k === 'pack' ? Number(b.dataset.val) || null : b.dataset.val;
      paint();
    };
    paint();
    document.getElementById('opt-close').onclick = () => box.remove();
    document.getElementById('opt-add').onclick = () => {
      if (o.sizes?.length && !v.size) { alert('قەبارە هەڵبژێرە.'); return; }
      if (o.colors?.length && !v.color) { alert('ڕەنگ هەڵبژێرە.'); return; }
      const same = cart.find(x => x.id === p.id && JSON.stringify(x.v) === JSON.stringify(v));
      same ? same.qty++ : cart.push({ id: p.id, qty: 1, v: { ...v } });
      box.remove(); renderCart(); toast('بەرهەمەکە خرایە سەبەتە.');
    };
  }

  // runs before the app's own click handlers
  window.addEventListener('click', e => {
    const line = e.target.closest('[data-vq]');
    if (line) {
      e.stopPropagation();
      const x = cart[line.dataset.vq];
      x.qty += Number(line.dataset.d);
      if (x.qty <= 0) cart.splice(cart.indexOf(x), 1);
      renderCart();
      return;
    }
    const b = e.target.closest('[data-add],[data-qty]');
    const p = b && find(b.dataset.add || b.dataset.qty);
    if (has(p)) { e.stopPropagation(); choose(p); }
  }, true);

  const rpc = sb.rpc.bind(sb);
  sb.rpc = (name, args, opts) => rpc(name, name === 'place_order' ? { ...args, p_items: cart.map(x => ({ id: x.id, qty: x.qty, ...x.v })) } : args, opts);

  if (products.length) renderCart();
})();
