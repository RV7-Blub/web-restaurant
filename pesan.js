/* ===== Halaman pesan: menu, keranjang, checkout ===== */
const state = { cat: 'Semua', q: '', promo: null, step: 0, order: { mode: 'ambil', outlet: 1, name: '', phone: '', addr: '', note: '' }, pay: null, bank: null, payTimer: null };
const CATS = ['Semua', 'Makanan', 'Minuman', 'Dessert', 'Camilan'];
const BANKS = [
  { id: 'bca', name: 'BCA', color: '#2563a8', prefix: '3901' },
  { id: 'bni', name: 'BNI', color: '#e0702a', prefix: '8810' },
  { id: 'mandiri', name: 'Mandiri', color: '#1f3f7a', prefix: '8960' },
  { id: 'bri', name: 'BRI', color: '#1a5aa6', prefix: '2626' }
];
const $ = id => document.getElementById(id);

function totals() {
  const sub = Cart.subtotal();
  const disc = state.promo ? Math.round(sub * state.promo.pct / 100) : 0;
  const tax = Math.round((sub - disc) * 0.1);
  const ship = state.order.mode === 'antar' && state.step >= 1 ? (sub >= 100000 ? 0 : 10000) : 0;
  return { sub, disc, tax, ship, total: sub - disc + tax + ship };
}

/* --- Menu --- */
function renderChips() {
  $('chips').innerHTML = CATS.map(c => `<button class="chip ${c === state.cat ? 'active' : ''}" role="tab" aria-selected="${c === state.cat}" data-cat="${c}">${c}</button>`).join('');
}
function renderMenu() {
  const q = state.q.toLowerCase();
  const list = MENU.filter(m => (state.cat === 'Semua' || m.cat === state.cat) && (m.name + m.desc).toLowerCase().includes(q));
  $('menuGrid').innerHTML = list.length ? list.map((m, i) => `
    <article class="food-card ${Stock.isOut(m.id) ? 'is-out' : ''}" style="--i:${i}">
      ${m.best ? `<span class="tag">${icon('flame')} Best seller</span>` : ''}
      <button class="art-btn" data-detail="${m.id}" aria-label="Lihat detail ${m.name}"><div class="food-art" style="background:${m.bg}">${photo(m)}</div></button>
      <div class="food-body">
        <span class="rating">${icon('star')} ${ratingText(m.id)} · ${m.cat}${groupsOf(m.id).length ? `<span class="has-opts">· bisa diatur</span>` : ''}</span>
        <h3><button class="name-btn" data-detail="${m.id}">${m.name}</button></h3>
        <p>${m.desc}</p>
        <div class="food-meta">
          <span class="price">${rupiah(m.price)}</span>
          <span data-ctrl="${m.id}">${ctrl(m)}</span>
        </div>
      </div>
    </article>`).join('') : `<div class="empty">${icon('search')}<p style="margin-top:8px">Menu "${state.q}" belum ada. Coba kata lain.</p></div>`;
}
/* Tombol di kartu: + langsung menambah pilihan default (tanpa popup).
   Kalau menu ini baru punya satu baris di keranjang, tampilkan stepper untuk baris itu. */
function ctrl(m) {
  if (Stock.isOut(m.id)) return `<span class="soldout">Habis</span>`;
  const lines = Cart.linesOf(m.id), total = lines.reduce((a, [, l]) => a + l.qty, 0);
  if (lines.length === 1) {
    const [key, l] = lines[0];
    return `<span class="qty"><button data-step="${esc(key)}" data-d="-1" aria-label="Kurangi ${m.name}">${icon('minus')}</button><span>${l.qty}</span><button data-step="${esc(key)}" data-d="1" aria-label="Tambah ${m.name}">${icon('plus')}</button></span>`;
  }
  return `<button class="add-btn" data-add="${m.id}" aria-label="Tambah ${m.name} ke keranjang${total ? `, sudah ${total} di keranjang` : ''}">${icon('plus')}${total ? `<span class="n">${total}</span>` : ''}</button>`;
}
function syncCtrls() {
  document.querySelectorAll('[data-ctrl]').forEach(el => { el.innerHTML = ctrl(MENU.find(m => m.id === el.dataset.ctrl)); });
}

/* --- Keranjang --- */
function renderCart() {
  const items = Cart.items();
  $('cartItems').innerHTML = items.length ? items.map(i => `
    <div class="cart-item" data-row="${esc(i.key)}">
      <div class="cart-thumb" style="background:${i.bg}">${photo(i)}</div>
      <div><h4>${i.name}</h4>${i.opt || i.note ? `<span class="opt">${[i.opt, i.note && '“' + esc(i.note) + '”'].filter(Boolean).join(' · ')}</span>` : ''}<small>${rupiah(i.price)} × ${i.qty}</small>${groupsOf(i.id).length || i.note ? ` · <button class="edit" data-edit="${esc(i.key)}">Ubah</button>` : ''}</div>
      <span class="qty"><button data-step="${esc(i.key)}" data-d="-1" aria-label="Kurangi ${i.name}">${icon(i.qty === 1 ? 'trash' : 'minus')}</button><span>${i.qty}</span><button data-step="${esc(i.key)}" data-d="1" aria-label="Tambah ${i.name}">${icon('plus')}</button></span>
    </div>`).join('') : `<div class="cart-empty">${foodArt('bowl', '#f3e6c4', '#fbf3de', '#fff')}<p><b>Keranjang masih kosong</b><br>Yuk pilih menu favoritmu dulu.</p></div>`;
  const t = totals();
  $('sSub').textContent = rupiah(t.sub);
  $('sTax').textContent = rupiah(t.tax);
  $('sTotal').textContent = rupiah(t.total);
  $('sDiscRow').hidden = !t.disc;
  $('sDisc').textContent = '-' + rupiah(t.disc);
  $('checkoutBtn').disabled = !items.length;
  const n = Cart.count();
  $('mbCount').textContent = `${n} item`;
  $('mbTotal').textContent = rupiah(t.total);
  $('mobileBar').classList.toggle('show', n > 0 && !$('cartPanel').classList.contains('open'));
}

function quickAdd(id, srcEl) {
  const item = MENU.find(m => m.id === id);
  flyToCart(srcEl, item);
  const key = Cart.add(id);
  toast(`${item.name} masuk keranjang`, groupsOf(id).length ? { label: 'Atur', fn: () => openDish(id, { key }) } : null);
}
function stepLine(key, d, srcEl) {
  const line = Cart.get()[key]; if (!line) return;
  if (d > 0) flyToCart(srcEl, MENU.find(m => m.id === line.id));
  const row = [...document.querySelectorAll('.cart-item')].find(r => r.dataset.row === key);
  if (d < 0 && line.qty === 1 && row && !REDUCED) { row.classList.add('removing'); setTimeout(() => Cart.step(key, d), 280); }
  else Cart.step(key, d);
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-add],[data-step],[data-detail],[data-edit]'); if (!t) return;
  if (t.dataset.add) quickAdd(t.dataset.add, t);
  else if (t.dataset.step) stepLine(t.dataset.step, +t.dataset.d, t);
  else if (t.dataset.detail) openDish(t.dataset.detail, { from: t });
  else if (t.dataset.edit) { const l = Cart.get()[t.dataset.edit]; if (l) openDish(l.id, { key: t.dataset.edit, from: t }); }
});
document.addEventListener('cart:change', () => { renderCart(); syncCtrls(); });
document.addEventListener('stock:change', () => { renderMenu(); renderCart(); });
document.addEventListener('reviews:change', renderMenu);
document.addEventListener('orders:change', paintTrack);

/* ===== Detail menu (sheet) =====
   Dibuka hanya kalau pelanggan sengaja mengetuk foto/nama, atau "Atur"/"Ubah".
   Semua pilihan sudah terisi default, jadi cukup tekan Tambah. */
const dish = { id: null, key: null, qty: 1, opts: {}, note: '', opener: null };
function openDish(id, { key = null, from = null } = {}) {
  const m = MENU.find(x => x.id === id); if (!m) return;
  const line = key ? Cart.get()[key] : null;
  Object.assign(dish, { id, key: line ? key : null, qty: line ? line.qty : 1, opts: line ? JSON.parse(JSON.stringify(line.opts)) : defaultOpts(id), note: line?.note || '', opener: from || document.activeElement });
  const out = Stock.isOut(id);
  document.querySelector('.toast')?.classList.remove('show');
  $('dishMedia').innerHTML = photo(m, 'eager');
  $('dishBody').innerHTML = `
    <h3 id="dishName">${m.name}</h3>
    <div class="dish-meta"><span class="rating">${icon('star')} ${ratingText(m.id, true)}</span><span>${m.sold.toLocaleString('id-ID')} terjual</span><span>${rupiah(m.price)}</span></div>
    <p>${m.desc}</p>
    ${groupsOf(id).map(g => `<fieldset class="og"><legend>${g.label}<small>${g.type === 'one' ? 'pilih 1' : 'opsional'}</small></legend><div class="og-opts">
      ${g.options.map(o => `<label class="oc"><input type="${g.type === 'one' ? 'radio' : 'checkbox'}" name="g-${g.id}" value="${o.id}" ${[].concat(dish.opts[g.id]).includes(o.id) ? 'checked' : ''}><span>${o.label}${o.price ? `<small>+${rupiah(o.price)}</small>` : ''}</span></label>`).join('')}
    </div></fieldset>`).join('')}
    ${dish.note ? '' : `<button class="note-toggle" id="noteToggle" aria-expanded="false">${icon('plus')} Tambah catatan untuk dapur</button>`}
    <div class="note-wrap" id="noteWrap" ${dish.note ? '' : 'hidden'}><label for="dishNote" style="position:absolute;left:-9999px">Catatan untuk dapur</label><input id="dishNote" maxlength="80" placeholder="Misal: sambal dipisah" value="${esc(dish.note)}"></div>
    ${out ? `<div class="dish-out">Menu ini sedang habis.</div>` : ''}
    ${dishReviews(id)}`;
  $('dishAddLabel').textContent = dish.key ? 'Simpan' : 'Tambah';
  $('dishAdd').disabled = out;
  $('dishQty').style.visibility = out ? 'hidden' : 'visible';
  paintDish(false);
  // animasi muncul dari kartu yang diketuk
  const ov = $('dishOverlay'), box = $('dish');
  ov.classList.remove('closing'); ov.classList.add('open'); ov.setAttribute('aria-hidden', 'false');
  const r = from?.getBoundingClientRect?.(), b = box.getBoundingClientRect();
  if (r) { box.style.setProperty('--ox', (r.left + r.width / 2 - b.left) + 'px'); box.style.setProperty('--oy', (r.top + r.height / 2 - b.top) + 'px'); }
  document.body.style.overflow = 'hidden';
  $('dishBody').scrollTop = 0;
  setTimeout(() => $('dishClose').focus(), 60);
  if (location.hash !== '#menu-' + id) history.replaceState(null, '', '#menu-' + id);
}
/* Ulasan terbaru untuk menu ini (3 teratas, yang berkomentar didahulukan) */
function dishReviews(id) {
  const list = Reviews.forMenu(id).sort((a, b) => !!b.text - !!a.text || b.at - a.at).slice(0, 3);
  if (!list.length) return '';
  const { avg, n } = menuRating(id);
  return `<section class="dish-reviews" aria-label="Ulasan pelanggan"><h4>Ulasan pelanggan <small>${starsHTML(avg)} ${fmtRating(avg)}${n ? ` · ${n} ulasan` : ''}</small></h4>
    ${list.map(r => { const s = r.items.find(i => i.id === id).stars; return `<div class="rev-card"><div class="rev-top">${starsHTML(s)}<b>${esc(r.name)}</b><small>${new Date(r.at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</small></div>
      ${r.text ? `<p>${esc(r.text)}</p>` : ''}${r.tags?.length ? `<div class="rev-tags">${r.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}</div>`; }).join('')}</section>`;
}
function closeDish() {
  const ov = $('dishOverlay'); if (!ov.classList.contains('open')) return;
  ov.classList.remove('open'); ov.classList.add('closing'); ov.setAttribute('aria-hidden', 'true');
  $('dish').style.transform = '';
  document.body.style.overflow = '';
  setTimeout(() => ov.classList.remove('closing'), 230);
  history.replaceState(null, '', location.pathname);
  if (dish.opener && document.contains(dish.opener)) dish.opener.focus();
}
function paintDish(tick = true) {
  const unit = unitPrice(dish.id, dish.opts);
  $('dishN').textContent = dish.qty;
  $('dishMinus').disabled = dish.qty <= 1;
  const pr = $('dishPrice'); pr.textContent = rupiah(unit * dish.qty);
  if (tick && !REDUCED) { pr.classList.remove('tick'); void pr.offsetWidth; pr.classList.add('tick'); }
}
function commitDish() {
  const note = $('dishNote')?.value || '', m = MENU.find(x => x.id === dish.id);
  if (dish.key) { Cart.replace(dish.key, dish.id, dish.qty, dish.opts, note); toast(`${m.name} diperbarui`); }
  else { flyToCart($('dishAdd'), m); Cart.add(dish.id, dish.qty, dish.opts, note); toast(`${dish.qty}× ${m.name} masuk keranjang`); }
  dish.opener = null;
  closeDish();
}
function initDish() {
  const ov = $('dishOverlay'), box = $('dish');
  $('dishBody').addEventListener('change', e => {
    const inp = e.target; if (!inp.name?.startsWith('g-')) return;
    const gid = inp.name.slice(2), g = groupsOf(dish.id).find(x => x.id === gid);
    dish.opts[gid] = g.type === 'one' ? inp.value : [...$('dishBody').querySelectorAll(`input[name="g-${gid}"]:checked`)].map(x => x.value);
    paintDish();
  });
  $('dishBody').addEventListener('click', e => {
    const t = e.target.closest('#noteToggle');
    if (t) { $('noteWrap').hidden = false; t.remove(); $('dishNote').focus(); }
  });
  $('dishBody').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'dishNote' && !e.isComposing) { e.preventDefault(); commitDish(); } });
  $('dishMinus').addEventListener('click', () => { dish.qty = Math.max(1, dish.qty - 1); paintDish(); });
  $('dishPlus').addEventListener('click', () => { dish.qty = Math.min(20, dish.qty + 1); paintDish(); });
  $('dishAdd').addEventListener('click', commitDish);
  $('dishClose').addEventListener('click', closeDish);
  ov.addEventListener('click', e => { if (e.target === ov) closeDish(); });
  // fokus tetap di dalam sheet
  box.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); closeDish(); return; }
    if (e.key !== 'Tab') return;
    const f = [...box.querySelectorAll('button:not([disabled]), input')].filter(x => x.offsetParent !== null && !(x.type === 'radio' && !x.checked));
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  // geser ke bawah untuk menutup (mobile)
  let y0 = null, dy = 0;
  const startDrag = e => { if (!matchMedia('(max-width:640px)').matches) return; y0 = e.clientY; dy = 0; box.classList.add('dragging'); e.currentTarget.setPointerCapture?.(e.pointerId); };
  const moveDrag = e => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); box.style.transform = `translateY(${dy}px)`; };
  const endDrag = () => { if (y0 === null) return; box.classList.remove('dragging'); y0 = null; if (dy > 110) closeDish(); else box.style.transform = ''; };
  [$('dishHandle'), $('dishMedia')].forEach(el => { el.addEventListener('pointerdown', startDrag); el.addEventListener('pointermove', moveDrag); el.addEventListener('pointerup', endDrag); el.addEventListener('pointercancel', endDrag); });
}

/* --- Promo --- */
function applyPromo() {
  const code = $('promoCode').value.trim().toUpperCase(), msg = $('promoMsg');
  const p = PROMO_CODES()[code];
  msg.className = 'promo-msg';
  void msg.offsetWidth;
  if (!code) { state.promo = null; msg.textContent = ''; }
  else if (p) { state.promo = { code, ...p }; msg.textContent = `Kode ${code} aktif: ${p.label}`; msg.classList.add('ok'); $('sDiscLabel').textContent = `Diskon (${code})`; }
  else { state.promo = null; msg.textContent = 'Kode tidak berlaku hari ini'; msg.classList.add('err'); }
  renderCart();
}

/* --- Panel keranjang mobile --- */
const openCart = () => { if (matchMedia('(max-width:960px)').matches) { $('cartPanel').classList.add('open'); renderCart(); } else $('cartPanel').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 400 }); };
const closeCart = () => { $('cartPanel').classList.remove('open'); renderCart(); };

/* ===== Checkout ===== */
const STEP_TITLES = ['Cek pesanan', 'Data pemesan', 'Pembayaran', 'Pesanan diterima'];
let lastStep = 0;

function openModal() {
  const out = Cart.items().filter(i => Stock.isOut(i.id));
  if (out.length) { toast(`${out.map(i => i.name).join(', ')} sedang habis, hapus dulu dari keranjang`); return; }
  state.step = 0; lastStep = 0; $('overlay').classList.add('open'); $('overlay').setAttribute('aria-hidden', 'false'); closeCart(); renderStep(); setTimeout(() => $('nextBtn').focus(), 300); }
function closeModal() {
  $('overlay').classList.remove('open'); $('overlay').setAttribute('aria-hidden', 'true'); clearInterval(state.payTimer);
  if (state.step === 3) { state.step = 0; state.pay = null; state.bank = null; state.promo = null; $('promoCode').value = ''; $('promoMsg').textContent = ''; }
  state.step = 0; renderCart();
}

function summaryHTML() {
  const t = totals();
  return `<div class="review-sum">
    <div class="sum-row"><span>Subtotal</span><span>${rupiah(t.sub)}</span></div>
    ${t.disc ? `<div class="sum-row disc"><span>Diskon (${state.promo.code})</span><span>-${rupiah(t.disc)}</span></div>` : ''}
    <div class="sum-row"><span>Pajak &amp; layanan (10%)</span><span>${rupiah(t.tax)}</span></div>
    ${state.order.mode === 'antar' && state.step >= 1 ? `<div class="sum-row"><span>Ongkir</span><span>${t.ship ? rupiah(t.ship) : 'Gratis'}</span></div>` : ''}
    <div class="sum-row total"><span>Total bayar</span><span>${rupiah(t.total)}</span></div></div>`;
}

function renderStep() {
  const s = state.step, body = $('modalBody');
  $('modalTitle').textContent = STEP_TITLES[s];
  [...$('steps').children].forEach((el, i) => { el.classList.toggle('done', i < s); el.classList.toggle('current', i === s); });
  const dir = s < lastStep ? 'pane back' : 'pane'; lastStep = s;
  $('backBtn').style.visibility = s === 0 || s === 3 ? 'hidden' : 'visible';
  $('nextBtn').disabled = false;
  clearInterval(state.payTimer);

  if (s === 0) {
    body.innerHTML = `<div class="${dir}"><div class="review-list">${Cart.items().map(i => `
      <div class="review-row"><span><b>${i.qty}×</b> ${i.name}${i.opt || i.note ? `<small>${[i.opt, i.note && '“' + esc(i.note) + '”'].filter(Boolean).join(' · ')}</small>` : ''}</span><span>${rupiah(i.price * i.qty)}</span></div>`).join('')}</div>${summaryHTML()}</div>`;
    $('nextBtn').innerHTML = `Isi data pemesan ${icon('arrow')}`;
  }

  if (s === 1) {
    const o = state.order;
    body.innerHTML = `<div class="${dir}">
      <div class="field"><label>Cara terima pesanan</label>
        <div class="seg" role="radiogroup">
          <button type="button" class="seg-opt ${o.mode === 'ambil' ? 'active' : ''}" data-mode="ambil" role="radio" aria-checked="${o.mode === 'ambil'}"><span class="ic">${icon('store')}</span><span><b>Ambil di gerai</b><small>Siap ± 15 menit</small></span></button>
          <button type="button" class="seg-opt ${o.mode === 'antar' ? 'active' : ''}" data-mode="antar" role="radio" aria-checked="${o.mode === 'antar'}"><span class="ic">${icon('bike')}</span><span><b>Diantar</b><small>Rp10.000, gratis ≥ Rp100rb</small></span></button>
        </div></div>
      <div class="field"><label for="fOutlet">Gerai</label>
        <select id="fOutlet">${OUTLETS.map(g => `<option value="${g.id}" ${g.id === o.outlet ? 'selected' : ''} ${isOpen(g) ? '' : 'disabled'}>${g.name}${isOpen(g) ? '' : ' (tutup)'}</option>`).join('')}</select></div>
      <div class="field" id="ffName"><label for="fName">Nama pemesan</label><input id="fName" autocomplete="name" value="${o.name}" placeholder="Nama kamu"><div class="err">Nama wajib diisi.</div></div>
      <div class="field" id="ffPhone"><label for="fPhone">Nomor WhatsApp</label><input id="fPhone" type="tel" inputmode="numeric" autocomplete="tel" value="${o.phone}" placeholder="08xxxxxxxxxx"><div class="hint">Untuk kabar status pesanan.</div><div class="err">Nomor tidak valid (10–13 digit, diawali 08).</div></div>
      <div class="slide-field ${o.mode === 'antar' ? '' : 'hide'}" id="addrWrap"><div class="field" id="ffAddr"><label for="fAddr">Alamat pengantaran</label><textarea id="fAddr" autocomplete="street-address" placeholder="Nama jalan, nomor rumah, patokan">${o.addr}</textarea><div class="err">Alamat wajib diisi untuk pengantaran.</div></div></div>
      <div class="field"><label for="fNote">Catatan (opsional)</label><input id="fNote" value="${o.note}" placeholder="Misal: tidak pedas, tanpa es"></div>
      ${summaryHTML()}</div>`;
    const firstOpen = OUTLETS.find(isOpen);
    if (firstOpen && !isOpen(OUTLETS.find(g => g.id === o.outlet))) { o.outlet = firstOpen.id; $('fOutlet').value = o.outlet; }
    if (!firstOpen) $('fOutlet').insertAdjacentHTML('afterend', '<div class="hint" style="color:var(--danger)">Semua gerai sedang tutup, pesanan diproses saat gerai buka.</div>');
    body.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => {
      saveForm(); o.mode = b.dataset.mode;
      body.querySelectorAll('[data-mode]').forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-checked', x === b); });
      $('addrWrap').classList.toggle('hide', o.mode !== 'antar');
      body.querySelector('.review-sum').outerHTML = summaryHTML();
    }));
    ['fName', 'fPhone', 'fAddr'].forEach(id => $(id).addEventListener('blur', () => validate(id)));
    $('nextBtn').innerHTML = `Pilih pembayaran ${icon('arrow')}`;
  }

  if (s === 2) {
    body.innerHTML = `<div class="${dir}">
      <div class="seg" role="radiogroup" aria-label="Metode pembayaran">
        <button type="button" class="seg-opt ${state.pay === 'qris' ? 'active' : ''}" data-pay="qris" role="radio" aria-checked="${state.pay === 'qris'}"><span class="ic">${icon('qr')}</span><span><b>QRIS</b><small>GoPay, OVO, DANA, m-banking</small></span></button>
        <button type="button" class="seg-opt ${state.pay === 'transfer' ? 'active' : ''}" data-pay="transfer" role="radio" aria-checked="${state.pay === 'transfer'}"><span class="ic">${icon('bank')}</span><span><b>Transfer bank</b><small>Virtual account</small></span></button>
      </div>
      <div id="payDetail"></div></div>`;
    body.querySelectorAll('[data-pay]').forEach(b => b.addEventListener('click', () => {
      state.pay = b.dataset.pay;
      body.querySelectorAll('[data-pay]').forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-checked', x === b); });
      renderPay();
    }));
    renderPay();
  }

  if (s === 3) {
    const id = state.orderId;
    const g = OUTLETS.find(x => x.id === state.order.outlet);
    body.innerHTML = `<div class="${dir} success">
      <svg class="check-circle" viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="50" fill="var(--mint)" stroke="var(--ok)" stroke-width="5"/><path d="M33 57l15 15 30-32" fill="none" stroke="var(--ok)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <h3 style="font-size:1.6rem">Terima kasih, ${esc(state.order.name.split(' ')[0])}!</h3>
      <p style="color:var(--muted)">Pembayaran ${state.pay === 'qris' ? 'QRIS' : 'transfer ' + BANKS.find(b => b.id === state.bank).name} berhasil. Pesananmu sedang disiapkan di ${g.name}.</p>
      <div class="order-id">${id}</div>
      <div class="track" id="track">
        <div class="track-step" data-st="baru"><i>${icon('check')}</i>Dibayar</div>
        <div class="track-step" data-st="dimasak"><i>${icon('chef')}</i>Dimasak</div>
        <div class="track-step" data-st="siap"><i>${icon(state.order.mode === 'antar' ? 'bike' : 'store')}</i>${state.order.mode === 'antar' ? 'Diantar' : 'Siap diambil'}</div>
        <div class="track-step" data-st="selesai"><i>${icon('sparkle')}</i>Selesai</div>
      </div>
      <p class="demo-note" id="trackNote" aria-live="polite">Status diperbarui langsung oleh dapur dari halaman admin.</p>
      <a class="btn btn-ghost" href="pesanan.html#${id}" style="margin-top:14px">${icon('bag')} Pantau di Pesanan saya</a>
      <p class="demo-note">Halaman ini boleh ditutup, status pesanan tetap bisa dicek di menu <b>Pesanan saya</b>.</p></div>`;
    $('nextBtn').innerHTML = `Kembali ke beranda`;
    paintTrack();
    confetti();
  }
}

function renderPay() {
  const d = $('payDetail'), t = totals();
  clearInterval(state.payTimer);
  if (!state.pay) { d.innerHTML = `<p class="demo-note" style="text-align:center;margin-top:20px">Pilih salah satu metode di atas.</p>`; $('nextBtn').disabled = true; $('nextBtn').textContent = 'Pilih metode dulu'; return; }
  $('nextBtn').disabled = false;
  if (state.pay === 'qris') {
    d.innerHTML = `<div class="pay-box">
      <div class="qris-frame"><div class="qris-label"><span>QRIS</span><span style="color:var(--muted)">Dapur Senja</span></div>${qrSVG(state.orderId)}<div class="scanline"></div></div>
      <div class="pay-amount">${rupiah(t.total)}</div>
      <div class="pay-timer">${icon('clock')} Bayar dalam <b id="payLeft">10:00</b></div>
      <p class="demo-note">Scan pakai aplikasi e-wallet atau m-banking. QR ini contoh untuk demo, bukan QR pembayaran asli.</p></div>`;
    startPayTimer();
  } else {
    d.innerHTML = `<div class="pay-box" style="text-align:left">
      <b style="display:block;margin-bottom:10px">Pilih bank</b>
      <div class="bank-list">${BANKS.map(b => `<button type="button" class="bank ${state.bank === b.id ? 'active' : ''}" data-bank="${b.id}"><span class="bank-logo" style="background:${b.color}">${b.name}</span><span><b>${b.name} Virtual Account</b><br><small style="color:var(--muted)">Dicek otomatis</small></span></button>`).join('')}</div>
      <div id="vaBox"></div></div>`;
    d.querySelectorAll('[data-bank]').forEach(b => b.addEventListener('click', () => {
      state.bank = b.dataset.bank;
      d.querySelectorAll('[data-bank]').forEach(x => x.classList.toggle('active', x === b));
      renderVA();
    }));
    renderVA();
  }
  $('nextBtn').innerHTML = `Saya sudah bayar ${icon('check')}`;
  if (state.pay === 'transfer' && !state.bank) $('nextBtn').disabled = true;
}
function renderVA() {
  const box = $('vaBox'); if (!state.bank) return;
  const b = BANKS.find(x => x.id === state.bank), t = totals();
  const va = b.prefix + state.orderId.replace(/\D/g, '').padEnd(10, '7').slice(0, 10);
  box.innerHTML = `<div class="va-box"><div><small style="color:var(--muted)">Nomor VA ${b.name} a.n. Dapur Senja</small><br><b>${va.replace(/(\d{4})/g, '$1 ').trim()}</b><br><small>Total: <b style="font-size:1rem">${rupiah(t.total)}</b></small></div>
    <button class="copy-btn" id="copyVa">${icon('copy')} Salin</button></div>
    <div class="pay-timer" style="margin-top:12px">${icon('clock')} Bayar dalam <b id="payLeft">10:00</b></div>
    <p class="demo-note">Nomor VA ini contoh untuk demo, jangan ditransfer sungguhan.</p>`;
  $('copyVa').addEventListener('click', () => { navigator.clipboard?.writeText(va).catch(() => {}); toast('Nomor VA disalin'); });
  $('nextBtn').disabled = false;
  startPayTimer();
}
function startPayTimer() {
  clearInterval(state.payTimer);
  let left = 600;
  const draw = () => { const el = $('payLeft'); if (el) el.textContent = `${pad(Math.floor(left / 60))}:${pad(left % 60)}`; };
  draw();
  state.payTimer = setInterval(() => { left = Math.max(0, left - 1); draw(); }, 1000);
}

/* QR tiruan yang deterministik dari ID pesanan */
function qrSVG(seed) {
  const N = 25; let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; };
  const finder = (x, y) => (x < 7 && y < 7) || (x >= N - 7 && y < 7) || (x < 7 && y >= N - 7);
  let cells = '';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!finder(x, y) && rnd() > .52) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  const f = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="#3a2e1d"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#3a2e1d"/>`;
  return `<svg viewBox="-1 -1 ${N + 2} ${N + 2}" shape-rendering="crispEdges" role="img" aria-label="Kode QR pembayaran (demo)"><rect x="-1" y="-1" width="${N + 2}" height="${N + 2}" fill="#fff"/><g fill="#3a2e1d">${cells}</g>${f(0, 0)}${f(N - 7, 0)}${f(0, N - 7)}<rect x="${N / 2 - 2.5}" y="${N / 2 - 2.5}" width="5" height="5" rx="1.2" fill="#ffdf70" stroke="#3a2e1d" stroke-width=".5"/></svg>`;
}

/* --- Validasi form --- */
function saveForm() {
  const o = state.order; if (!$('fName')) return;
  o.name = $('fName').value.trim(); o.phone = $('fPhone').value.replace(/\D/g, ''); o.addr = $('fAddr').value.trim(); o.note = $('fNote').value.trim(); o.outlet = +$('fOutlet').value;
}
function validate(id) {
  saveForm();
  const o = state.order, map = { fName: ['ffName', !!o.name], fPhone: ['ffPhone', /^08\d{8,11}$/.test(o.phone)], fAddr: ['ffAddr', o.mode !== 'antar' || o.addr.length > 5] };
  const [wrap, ok] = map[id]; const el = $(wrap);
  el.classList.remove('error'); void el.offsetWidth;
  if (!ok) el.classList.add('error');
  $(id).setAttribute('aria-invalid', !ok);
  return ok;
}

function next() {
  const s = state.step;
  if (s === 1) {
    const results = ['fName', 'fPhone', 'fAddr'].map(validate);
    const bad = ['fName', 'fPhone', 'fAddr'][results.indexOf(false)];
    if (bad) { $(bad).focus(); return; }
    state.orderId = 'DS-' + Date.now().toString().slice(-8);
  }
  if (s === 2) {
    const btn = $('nextBtn');
    btn.disabled = true; btn.innerHTML = 'Mengecek pembayaran…';
    setTimeout(() => { saveOrder(); Cart.clear(); state.step = 3; renderStep(); }, 1400);
    return;
  }
  if (s === 3) { location.href = 'index.html'; return; }
  state.step++; renderStep();
  $('modalBody').scrollTop = 0;
}
function back() { if (state.step === 1) saveForm(); state.step = Math.max(0, state.step - 1); renderStep(); }

/* --- Simpan pesanan untuk admin --- */
function saveOrder() {
  const t = totals(), o = state.order;
  Orders.add({
    id: state.orderId, at: Date.now(), status: 'baru', log: [{ status: 'baru', at: Date.now() }],
    items: Cart.items().map(i => ({ id: i.id, name: i.name, price: i.price, qty: i.qty, opt: i.opt, opts: i.opts, note: i.note })),
    sub: t.sub, disc: t.disc, tax: t.tax, ship: t.ship, total: t.total, promo: state.promo?.code || null,
    name: o.name, phone: o.phone, mode: o.mode, addr: o.mode === 'antar' ? o.addr : '', note: o.note, outlet: o.outlet,
    pay: state.pay, bank: state.pay === 'transfer' ? state.bank : null
  });
  MyOrders.add(state.orderId);
  Profile.set({ name: o.name, phone: o.phone, mode: o.mode, outlet: o.outlet, addr: o.addr });
}
function paintTrack() {
  const track = $('track'); if (!track || !state.orderId) return;
  const o = Orders.get(state.orderId); if (!o) return;
  const idx = STATUS_FLOW.indexOf(o.status);
  track.querySelectorAll('[data-st]').forEach((el, i) => el.classList.toggle('on', o.status !== 'batal' && i <= idx));
  const note = $('trackNote');
  if (o.status === 'batal') note.innerHTML = '<b style="color:var(--danger)">Pesanan dibatalkan oleh gerai. Dana akan dikembalikan.</b>';
  else if (o.status === 'selesai') note.textContent = 'Pesanan selesai. Selamat menikmati!';
  else note.textContent = `Status sekarang: ${o.status === 'siap' ? (o.mode === 'antar' ? 'Sedang diantar' : 'Siap diambil') : STATUS[o.status].label}. Diperbarui langsung oleh dapur.`;
}

function confetti() {
  if (REDUCED) return;
  const colors = ['#ffdf70', '#ffd8e4', '#cdeed8', '#e4dbff', '#d3e8ff', '#ffd8c4'];
  for (let i = 0; i < 70; i++) {
    const c = document.createElement('i'); c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw'; c.style.background = colors[i % colors.length];
    c.style.animationDuration = 1.8 + Math.random() * 1.6 + 's'; c.style.animationDelay = Math.random() * .4 + 's';
    c.style.transform = `rotate(${Math.random() * 360}deg)`;
    document.body.appendChild(c); setTimeout(() => c.remove(), 4000);
  }
}

/* --- Init --- */
document.addEventListener('DOMContentLoaded', () => {
  splitWords($('orderTitle'));
  // Isi otomatis data pemesan dari pesanan terakhir di perangkat ini
  const me = Profile.get(); if (me) Object.assign(state.order, { name: me.name || '', phone: me.phone || '', mode: me.mode || 'ambil', outlet: me.outlet || 1, addr: me.addr || '' });
  renderChips(); renderMenu(); renderCart(); initDish();
  if (location.hash === '#keranjang') { history.replaceState(null, '', location.pathname); setTimeout(openCart, 400); }
  const deep = location.hash.match(/^#menu-(\w+)$/); if (deep) setTimeout(() => openDish(deep[1]), 350);
  $('chips').addEventListener('click', e => { const c = e.target.closest('[data-cat]'); if (!c) return; state.cat = c.dataset.cat; renderChips(); renderMenu(); });
  let deb; $('search').addEventListener('input', e => { clearTimeout(deb); deb = setTimeout(() => { state.q = e.target.value.trim(); renderMenu(); }, 180); });
  $('applyPromo').addEventListener('click', applyPromo);
  $('promoCode').addEventListener('keydown', e => { if (e.key === 'Enter') applyPromo(); });
  $('navCart').addEventListener('click', openCart);
  $('mobileBar').addEventListener('click', openCart);
  $('closeCart').addEventListener('click', closeCart);
  $('checkoutBtn').addEventListener('click', openModal);
  $('closeModal').addEventListener('click', closeModal);
  $('overlay').addEventListener('click', e => { if (e.target.id === 'overlay') closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') $('dishOverlay').classList.contains('open') ? closeDish() : $('overlay').classList.contains('open') ? closeModal() : closeCart(); });
  $('nextBtn').addEventListener('click', next);
  $('backBtn').addEventListener('click', back);
});
