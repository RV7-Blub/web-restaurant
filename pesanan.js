/* ===== Halaman "Pesanan saya" (pelanggan) =====
   Hanya menampilkan pesanan yang tercatat di perangkat ini (MyOrders),
   atau yang dilacak dengan nomor pesanan + 4 digit terakhir WhatsApp. */
const $ = id => document.getElementById(id);
const MIN = 60000;
const PREP = 15, DELIVER = 20; // perkiraan menit masak dan antar (demo)
const my = { filter: 'semua', last: {}, open: new Set(), first: true };

const startOfDay = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const timeStr = t => new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
const dayStr = t => {
  const d = startOfDay(t), today = startOfDay();
  return d === today ? 'Hari ini' : d === today - 86400000 ? 'Kemarin' : new Date(t).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: new Date(t).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined });
};
const outlet = id => OUTLETS.find(o => o.id === id) || OUTLETS[0];
const outletShort = id => outlet(id).name.replace('Dapur Senja ', '');
const bankName = id => ({ bca: 'BCA', bni: 'BNI', mandiri: 'Mandiri', bri: 'BRI' })[id] || '';
const payLabel = o => o.pay === 'qris' ? 'QRIS' : `Transfer ${bankName(o.bank)}`;
const logAt = (o, st) => (o.log || []).filter(l => l.status === st).pop()?.at;
const stLabel = o => o.status === 'siap' ? (o.mode === 'antar' ? 'Sedang diantar' : 'Siap diambil') : STATUS[o.status].label;
const menuOf = i => MENU.find(m => m.id === i.id);

/* Perkiraan waktu, dihitung dari jam status terakhir */
function eta(o) {
  const antar = o.mode === 'antar', g = outletShort(o.outlet);
  const clock = t => t > Date.now() ? `sekitar pukul <b>${timeStr(t)}</b>` : '<b>sebentar lagi</b>';
  if (o.status === 'baru') return { title: 'Menunggu dapur', text: `Pesananmu sudah dibayar dan masuk antrean dapur ${g}. ${antar ? 'Tiba' : 'Siap'} ${clock(o.at + (PREP + (antar ? DELIVER : 0)) * MIN)}.`, icon: 'bag' };
  if (o.status === 'dimasak') { const s = logAt(o, 'dimasak') || o.at; return { title: 'Sedang dimasak', text: `${antar ? 'Tiba' : 'Siap diambil'} ${clock(s + (PREP + (antar ? DELIVER : 0)) * MIN)}.`, icon: 'chef' }; }
  if (o.status === 'siap') {
    if (antar) return { title: 'Sedang diantar', text: `Kurir menuju alamatmu, tiba ${clock((logAt(o, 'siap') || Date.now()) + DELIVER * MIN)}.`, icon: 'bike' };
    return { title: 'Siap diambil', text: `Tunjukkan nomor pesanan di kasir <b>${esc(outlet(o.outlet).name)}</b>.`, icon: 'store' };
  }
  return null;
}

/* ---------- Bagian kartu ---------- */
const thumbs = o => `<div class="my-thumbs" aria-hidden="true">${o.items.slice(0, 3).map(i => { const m = menuOf(i); return m ? `<span style="background:${m.bg}">${photo(m)}</span>` : ''; }).join('')}${o.items.length > 3 ? `<span class="more">+${o.items.length - 3}</span>` : ''}</div>`;
const itemLine = o => o.items.map(i => `${i.qty}× ${esc(i.name)}`).join(', ');
const pill = o => `<span class="st-pill ${o.status}">${icon(STATUS[o.status].icon)} ${stLabel(o)}</span>`;

function trackHTML(o) {
  const steps = [['baru', 'Dibayar', 'check'], ['dimasak', 'Dimasak', 'chef'], ['siap', o.mode === 'antar' ? 'Diantar' : 'Siap diambil', o.mode === 'antar' ? 'bike' : 'store'], ['selesai', 'Selesai', 'sparkle']];
  const idx = STATUS_FLOW.indexOf(o.status);
  return `<ol class="my-track" style="--p:${Math.max(0, idx) / 3}" aria-label="Status pesanan: ${stLabel(o)}">${steps.map(([st, lbl, ic], i) => {
    const at = logAt(o, st), state = i < idx ? 'done' : i === idx ? 'now' : '';
    return `<li class="${state}" ${i === idx ? 'aria-current="step"' : ''}><i>${icon(ic)}</i><span>${lbl}</span><small>${at && i <= idx ? timeStr(at) : ''}</small></li>`;
  }).join('')}</ol>`;
}

function detailHTML(o) {
  const g = outlet(o.outlet);
  return `<div class="my-detail" id="d-${o.id}">
    <div class="my-dl">${o.items.map(i => `<div><span>${i.qty}× ${esc(i.name)}${i.opt || i.note ? `<small>${[i.opt && esc(i.opt), i.note && '“' + esc(i.note) + '”'].filter(Boolean).join(' · ')}</small>` : ''}</span><span>${rupiah(i.price * i.qty)}</span></div>`).join('')}</div>
    <div class="my-dl">
      <div><span>Subtotal</span><span>${rupiah(o.sub)}</span></div>
      ${o.disc ? `<div class="disc"><span>Diskon${o.promo ? ' (' + esc(o.promo) + ')' : ''}</span><span>-${rupiah(o.disc)}</span></div>` : ''}
      <div><span>Pajak &amp; layanan</span><span>${rupiah(o.tax)}</span></div>
      ${o.mode === 'antar' ? `<div><span>Ongkir</span><span>${o.ship ? rupiah(o.ship) : 'Gratis'}</span></div>` : ''}
      <div class="tot"><span>Total</span><span>${rupiah(o.total)}</span></div>
      <div><span>Pembayaran</span><span>${payLabel(o)}${o.status === 'batal' ? ' · dikembalikan' : ' · lunas'}</span></div>
    </div>
    <div class="my-dl">
      <div><span>${o.mode === 'antar' ? 'Diantar dari' : 'Ambil di'}</span><span>${esc(g.name)}<small>${esc(g.addr)}</small></span></div>
      ${o.addr ? `<div><span>Alamat</span><span>${esc(o.addr)}</span></div>` : ''}
      <div><span>Atas nama</span><span>${esc(o.name)}</span></div>
      ${o.note ? `<div><span>Catatan</span><span>${esc(o.note)}</span></div>` : ''}
    </div>
  </div>`;
}

const detailBtn = o => `<button class="link-btn" data-toggle="${o.id}" aria-expanded="${my.open.has(o.id)}" aria-controls="d-${o.id}">${my.open.has(o.id) ? 'Tutup rincian' : 'Lihat rincian'}</button>`;

function activeCard(o, changed) {
  const e = eta(o), g = outlet(o.outlet);
  return `<article class="my-order ${changed ? 'changed' : ''}" id="o-${o.id}">
    <header class="my-oh">
      <div><b class="oid">${o.id}</b><small>${dayStr(o.at)}, ${timeStr(o.at)} · ${o.mode === 'antar' ? 'Diantar' : 'Ambil'} · ${outletShort(o.outlet)}</small></div>
      ${pill(o)}
    </header>
    <div class="my-eta"><span class="ic">${icon(e.icon)}</span><div><b>${e.title}</b><p>${e.text}</p></div></div>
    ${trackHTML(o)}
    <div class="my-items">${thumbs(o)}<p>${itemLine(o)}</p></div>
    <footer class="my-of">
      <div><b>${rupiah(o.total)}</b><small>${payLabel(o)} · lunas</small></div>
      <div class="my-acts">
        ${detailBtn(o)}
        ${o.mode === 'ambil' ? `<a class="btn btn-ghost" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(g.addr)}" target="_blank" rel="noopener">${icon('route')} Arah ke gerai</a>` : ''}
        ${o.status === 'baru' ? `<button class="btn btn-ghost danger" data-cancel="${o.id}">Batalkan</button>` : ''}
      </div>
    </footer>
    ${my.open.has(o.id) ? detailHTML(o) : ''}
  </article>`;
}

/* Ringkasan ulasan di kartu riwayat */
function reviewBit(o) {
  if (o.status !== 'selesai') return '';
  const rv = Reviews.byOrder(o.id);
  if (!rv) return `<button class="btn btn-ghost my-rate" data-rate="${o.id}">${icon('star')} Beri ulasan</button>`;
  return `<span class="my-rated">${starsHTML(avgStars(rv))}<span>Ulasanmu${rv.text ? `: “${esc(rv.text.length > 40 ? rv.text.slice(0, 40) + '…' : rv.text)}”` : ''}</span><button class="link-btn" data-rate="${o.id}">Ubah</button></span>`;
}

function pastCard(o, changed) {
  return `<article class="my-row ${o.status} ${changed ? 'changed' : ''}" id="o-${o.id}">
    <div class="my-rmain">
      ${thumbs(o)}
      <div class="my-rtxt">
        <div class="my-rtop"><b class="oid">${o.id}</b>${pill(o)}</div>
        <p>${itemLine(o)}</p>
        <small>${dayStr(o.at)}, ${timeStr(o.at)} · ${o.mode === 'antar' ? 'Diantar' : 'Ambil'} · ${outletShort(o.outlet)}${o.status === 'batal' ? ' · dana dikembalikan' : ''}</small>
      </div>
      <b class="my-rtot">${rupiah(o.total)}</b>
    </div>
    <div class="my-acts">
      ${reviewBit(o)}
      ${detailBtn(o)}
      <button class="btn btn-primary" data-again="${o.id}">${icon('cart')} Pesan lagi</button>
    </div>
    ${my.open.has(o.id) ? detailHTML(o) : ''}
  </article>`;
}

/* ---------- Render ---------- */
function render() {
  const list = MyOrders.list();
  // status yang berubah sejak render terakhir (dari dapur/admin)
  const changed = new Set();
  list.forEach(o => { if (!my.first && my.last[o.id] && my.last[o.id] !== o.status) changed.add(o.id); my.last[o.id] = o.status; });
  if (changed.size) { const o = list.find(x => changed.has(x.id)); toast(o.status === 'batal' ? `${o.id} dibatalkan oleh gerai` : `${o.id}: ${stLabel(o)}`); }

  const active = list.filter(o => ACTIVE_ST.includes(o.status)).sort((a, b) => a.at - b.at);
  const past = list.filter(o => !ACTIVE_ST.includes(o.status));
  const shown = past.filter(o => my.filter === 'semua' || o.status === my.filter);

  $('emptyAll').hidden = list.length > 0;
  $('activeSec').hidden = !active.length;
  $('pastSec').hidden = !past.length;
  $('nActive').textContent = active.length || '';
  $('nPast').textContent = past.length || '';
  $('activeList').innerHTML = active.map(o => activeCard(o, changed.has(o.id))).join('');
  $('pastList').innerHTML = shown.length ? shown.map(o => pastCard(o, changed.has(o.id))).join('')
    : `<p class="sub my-none">Tidak ada pesanan ${my.filter === 'batal' ? 'yang dibatalkan' : 'yang selesai'}.</p>`;
  document.querySelectorAll('[data-pf]').forEach(b => { const on = b.dataset.pf === my.filter; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
  my.first = false;
}

/* Pesan lagi: masukkan item yang sama ke keranjang (harga mengikuti menu saat ini) */
function orderAgain(id) {
  const o = Orders.get(id); if (!o) return;
  const skipped = [];
  let added = 0;
  o.items.forEach(i => {
    const m = menuOf(i);
    if (!m || Stock.isOut(i.id)) { skipped.push(i.name); return; }
    Cart.add(i.id, i.qty, i.opts || defaultOpts(i.id), i.note || '');
    added += i.qty;
  });
  if (!added) { toast(`${skipped.join(', ')} sedang habis`); return; }
  toast(skipped.length ? `${added} item masuk keranjang. ${skipped.join(', ')} sedang habis` : `${added} item masuk keranjang`);
  setTimeout(() => { location.href = 'pesan.html#keranjang'; }, skipped.length ? 1600 : 700);
}

function cancelOrder(id) {
  const o = Orders.get(id); if (!o || o.status !== 'baru') { toast('Pesanan sudah diproses dapur, tidak bisa dibatalkan'); render(); return; }
  if (!confirm(`Batalkan pesanan ${id}? Dana ${rupiah(o.total)} akan dikembalikan ke ${payLabel(o)}.`)) return;
  my.last[id] = 'batal'; // supaya tidak muncul notifikasi "dibatalkan oleh gerai"
  Orders.setStatus(id, 'batal');
  toast(`${id} dibatalkan`);
}

/* Lacak pesanan dari perangkat lain */
function track(e) {
  e.preventDefault();
  const f = $('ffTph'), idField = $('ffTid');
  f.classList.remove('error'); idField.classList.remove('error'); void f.offsetWidth;
  let id = $('tId').value.trim().toUpperCase().replace(/\s+/g, '');
  if (/^\d+$/.test(id)) id = 'DS-' + id;
  const ph = $('tPh').value.replace(/\D/g, '');
  if (!id) { idField.classList.add('error'); $('tId').focus(); return; }
  const o = Orders.get(id);
  if (!o || ph.length !== 4 || String(o.phone).replace(/\D/g, '').slice(-4) !== ph) {
    f.classList.add('error'); $('tErr').textContent = ph.length !== 4 ? 'Isi 4 digit terakhir nomor WhatsApp.' : 'Pesanan tidak ditemukan. Cek lagi nomor pesanan dan nomor WA-nya.';
    (ph.length !== 4 ? $('tPh') : $('tId')).focus(); return;
  }
  const had = MyOrders.has(id);
  my.last[id] = o.status;
  MyOrders.add(id);
  $('tId').value = ''; $('tPh').value = '';
  toast(had ? `${id} sudah ada di daftarmu` : `${id} ditambahkan ke Pesanan saya`);
  setTimeout(() => focusOrder(id), 50);
}

function focusOrder(id) {
  const el = $('o-' + id); if (!el) return;
  el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
  el.classList.remove('spot'); void el.offsetWidth; el.classList.add('spot');
}

document.addEventListener('DOMContentLoaded', () => {
  splitWords($('myTitle'));
  $('emptyArt').innerHTML = foodArt('bowl', '#ffc76b', '#ffe9a8', '#fff3d1');
  render();
  const hash = decodeURIComponent(location.hash.slice(1));
  if (/^DS-/.test(hash) && MyOrders.has(hash)) setTimeout(() => focusOrder(hash), 300);

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-toggle],[data-again],[data-cancel],[data-pf],[data-rate]'); if (!t) return;
    if (t.dataset.rate) openReview(t.dataset.rate);
    else if (t.dataset.toggle) { const id = t.dataset.toggle; my.open.has(id) ? my.open.delete(id) : my.open.add(id); render(); $(`o-${id}`)?.querySelector('[data-toggle]')?.focus(); }
    else if (t.dataset.again) orderAgain(t.dataset.again);
    else if (t.dataset.cancel) cancelOrder(t.dataset.cancel);
    else if (t.dataset.pf) { my.filter = t.dataset.pf; render(); }
  });
  $('trackForm').addEventListener('submit', track);
  $('tPh').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); });
  $('forgetBtn').addEventListener('click', () => {
    if (!confirm('Hapus daftar pesanan dan data pemesan dari perangkat ini? Pesanan di restoran tidak ikut terhapus.')) return;
    MyOrders.set([]); Profile.clear(); my.open.clear(); toast('Riwayat di perangkat ini dihapus');
  });
  document.addEventListener('orders:change', render);
  document.addEventListener('myorders:change', render);
  document.addEventListener('reviews:change', render);
  setInterval(render, 30000); // perbarui perkiraan waktu
});
