/* ===== Admin Dapur Senja ===== */
const ADMIN_PIN = '1234'; // PIN demo, bukan pengamanan sungguhan (semua data ada di browser)
const SEED_KEY = 'dapursenja_seeded';
const $ = id => document.getElementById(id);
const DAY = 86400000;
const ui = { view: 'ringkasan', range: 7, outlet: 0, table: false, known: new Set() };

const startOfDay = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const timeStr = t => new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
const dateStr = t => new Date(t).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });
const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'baru saja' : m < 60 ? `${m} mnt lalu` : m < 1440 ? `${Math.floor(m / 60)} jam lalu` : dateStr(t); };
const compact = n => n >= 1e6 ? 'Rp' + (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt' : n >= 1e3 ? 'Rp' + Math.round(n / 1e3) + 'rb' : 'Rp' + n;
const outletName = id => OUTLETS.find(o => o.id === id)?.name.replace('Dapur Senja ', '') || '-';
const bankName = id => ({ bca: 'BCA', bni: 'BNI', mandiri: 'Mandiri', bri: 'BRI' })[id] || '';
const payLabel = o => o.pay === 'qris' ? 'QRIS' : `Transfer ${bankName(o.bank)}`;

/* ---------- Data contoh ---------- */
function seedDemo() {
  if (localStorage.getItem(SEED_KEY)) return;
  localStorage.setItem(SEED_KEY, '1');
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const names = ['Ayu', 'Bima', 'Citra', 'Dimas', 'Eka', 'Fajar', 'Gita', 'Hana', 'Indra', 'Joko', 'Kirana', 'Laras', 'Mega', 'Nanda', 'Oki', 'Putri', 'Raka', 'Sinta', 'Tio', 'Wulan'];
  const weighted = MENU.flatMap(m => Array(m.best ? 4 : 1).fill(m));
  const list = [], now = Date.now();
  for (let d = 6; d >= 0; d--) {
    const n = 8 + Math.floor(rnd() * 9) + (d % 7 === 1 ? 4 : 0);
    for (let k = 0; k < n; k++) {
      const at = startOfDay(now - d * DAY) + (10 + rnd() * 11.5) * 3600000;
      if (at > now - 5 * 60000) continue;
      const items = {};
      for (let j = 0, c = 1 + Math.floor(rnd() * 3); j < c; j++) { const m = pick(weighted); items[m.id] = (items[m.id] || 0) + 1 + (rnd() > .8 ? 1 : 0); }
      const its = Object.entries(items).map(([id, qty]) => { const m = MENU.find(x => x.id === id); return { id, name: m.name, price: m.price, qty }; });
      const sub = its.reduce((a, i) => a + i.price * i.qty, 0), disc = rnd() > .75 ? Math.round(sub * .2) : 0, tax = Math.round((sub - disc) * .1);
      const mode = rnd() > .45 ? 'ambil' : 'antar', ship = mode === 'antar' && sub < 100000 ? 10000 : 0;
      const mins = (now - at) / 60000;
      let status = 'selesai';
      if (d === 0 && mins < 40) continue;
      if (rnd() > .96) status = 'batal';
      const pay = rnd() > .4 ? 'qris' : 'transfer';
      list.push({
        id: 'DS-' + String(Math.floor(at / 1000)).slice(-8), at, status, demo: true, log: [{ status: 'baru', at }, ...(status !== 'baru' ? [{ status, at: at + 15 * 60000 }] : [])],
        items: its, sub, disc, tax, ship, total: sub - disc + tax + ship, promo: disc ? 'SENJA20' : null,
        name: pick(names), phone: '08' + String(Math.floor(rnd() * 1e10)).padStart(10, '0'), mode, addr: mode === 'antar' ? 'Alamat contoh' : '', note: '', outlet: 1 + Math.floor(rnd() * 4),
        pay, bank: pay === 'transfer' ? pick(['bca', 'bni', 'mandiri', 'bri']) : null
      });
    }
  }
  // Pastikan ada pesanan aktif hari ini supaya papan pesanan terisi
  [['baru', 4], ['baru', 9], ['dimasak', 18], ['siap', 32]].forEach(([status, m], k) => {
    const at = now - m * 60000, its = [MENU[k], MENU[6 + k]].map(x => ({ id: x.id, name: x.name, price: x.price, qty: 1 }));
    const sub = its.reduce((a, i) => a + i.price, 0), tax = Math.round(sub * .1), mode = k % 2 ? 'antar' : 'ambil', ship = mode === 'antar' ? 10000 : 0;
    list.push({ id: 'DS-' + String(Math.floor(at / 1000)).slice(-8), at, status, demo: true, log: [{ status: 'baru', at }, ...(status !== 'baru' ? [{ status, at: at + 3 * 60000 }] : [])],
      items: its, sub, disc: 0, tax, ship, total: sub + tax + ship, promo: null, name: names[k * 3], phone: '0812000000' + k, mode, addr: mode === 'antar' ? 'Alamat contoh' : '', note: k === 0 ? 'Tidak pedas' : '', outlet: 1 + k, pay: k % 2 ? 'transfer' : 'qris', bank: k % 2 ? 'bca' : null });
  });
  const real = Orders.all();
  Orders.save([...real, ...list].sort((a, b) => b.at - a.at));
}

/* ---------- Filter ---------- */
const inOutlet = o => !ui.outlet || o.outlet === ui.outlet;
const inRange = o => o.at >= startOfDay(Date.now() - (ui.range - 1) * DAY);
const valid = o => o.status !== 'batal';
const scoped = () => Orders.all().filter(o => inOutlet(o) && inRange(o));

/* ---------- Ringkasan ---------- */
function renderKpis() {
  const list = scoped().filter(valid), rev = list.reduce((a, o) => a + o.total, 0);
  const active = Orders.all().filter(o => inOutlet(o) && ['baru', 'dimasak', 'siap'].includes(o.status)).length;
  const items = list.reduce((a, o) => a + o.items.reduce((x, i) => x + i.qty, 0), 0);
  const per = ui.range === 1 ? 'hari ini' : '7 hari terakhir';
  const k = [
    ['Pendapatan', rupiah(rev), per, 'sparkle', 'var(--butter-soft)'],
    ['Pesanan', list.length.toLocaleString('id-ID'), `${items} porsi · ${per}`, 'bag', 'var(--peach)'],
    ['Rata-rata pesanan', rupiah(list.length ? rev / list.length : 0), 'per transaksi', 'cart', 'var(--mint)'],
    ['Pesanan aktif', active, 'baru, dimasak, siap', 'chef', 'var(--lilac)']
  ];
  $('kpis').innerHTML = k.map((x, i) => `<div class="kpi" style="--i:${i};--kbg:${x[4]}"><small>${icon(x[3])} ${x[0]}</small><b>${x[1]}</b><div class="delta">${x[2]}</div></div>`).join('');
}

function buckets() {
  const list = Orders.all().filter(o => inOutlet(o) && valid(o));
  if (ui.range === 1) {
    const s = startOfDay(), out = [];
    for (let h = 8; h <= 22; h++) out.push({ label: `${String(h).padStart(2, '0')}`, full: `${h}.00–${h + 1}.00`, v: 0, n: 0, from: s + h * 3600000 });
    list.filter(o => o.at >= s).forEach(o => { const b = out[new Date(o.at).getHours() - 8]; if (b) { b.v += o.total; b.n++; } });
    return { rows: out, unit: 'jam', today: new Date().getHours() - 8 };
  }
  const out = [];
  for (let d = 6; d >= 0; d--) { const s = startOfDay(Date.now() - d * DAY); out.push({ label: new Date(s).toLocaleDateString('id-ID', { weekday: 'short' }), full: dateStr(s), v: 0, n: 0, from: s }); }
  list.forEach(o => { const b = out.find((x, i) => o.at >= x.from && (i === 6 || o.at < out[i + 1].from)); if (b) { b.v += o.total; b.n++; } });
  return { rows: out, unit: 'hari', today: 6 };
}

function niceMax(v) { if (v <= 0) return 100000; const p = Math.pow(10, Math.floor(Math.log10(v))); const f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }

function renderRevChart(animate = true) {
  const el = $('revChart'), { rows, today } = buckets();
  $('revSub').textContent = ui.range === 1 ? 'Hari ini, per jam' : '7 hari terakhir';
  const W = el.clientWidth || 600, H = el.clientHeight || 260, L = 56, R = 8, T = 22, B = 28;
  const max = niceMax(Math.max(...rows.map(r => r.v)));
  const pw = W - L - R, ph = H - T - B, bw = pw / rows.length, barW = Math.max(6, Math.min(34, bw * .55));
  const y = v => T + ph - (v / max) * ph;
  let g = '';
  for (let i = 0; i <= 4; i++) { const v = max * i / 4, yy = y(v); g += `<line class="gridline" x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}"/><text class="axis-text" x="${L - 8}" y="${yy + 4}" text-anchor="end">${compact(v)}</text>`; }
  const top = rows.reduce((m, r, i) => r.v > rows[m].v ? i : m, 0);
  const cols = rows.map((r, i) => {
    const cx = L + bw * i + bw / 2, x = cx - barW / 2, h = Math.max(0, (r.v / max) * ph), yy = T + ph - h, rr = Math.min(4, h, barW / 2);
    const path = h > 0 ? `M${x},${T + ph} V${yy + rr} Q${x},${yy} ${x + rr},${yy} H${x + barW - rr} Q${x + barW},${yy} ${x + barW},${yy + rr} V${T + ph} Z` : '';
    const showLbl = ui.range === 1 ? i % 2 === 0 : true;
    return `<g class="col" data-i="${i}">
      <rect class="hit" x="${L + bw * i}" y="${T}" width="${bw}" height="${ph}" tabindex="0" role="img" aria-label="${r.full}: ${rupiah(r.v)}, ${r.n} pesanan"/>
      ${path ? `<path class="bar ${animate ? 'grow' : ''}" d="${path}" style="animation-delay:${i * 40}ms"/>` : ''}
      ${i === top && r.v > 0 ? `<text class="val-text" x="${cx}" y="${yy - 7}" text-anchor="middle">${compact(r.v)}</text>` : ''}
      ${showLbl ? `<text class="axis-text" x="${cx}" y="${H - 8}" text-anchor="middle" ${i === today ? 'style="font-weight:800;fill:var(--ink)"' : ''}>${i === today && ui.range === 7 ? 'Hari ini' : r.label}</text>` : ''}
    </g>`;
  }).join('');
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-label="Grafik pendapatan">${g}<line x1="${L}" x2="${W - R}" y1="${T + ph}" y2="${T + ph}" stroke="#d8c9a6"/>${cols}</svg>`;
  const tip = $('tip');
  const show = (node, e) => {
    const r = rows[+node.dataset.i], box = node.querySelector('.hit').getBoundingClientRect();
    el.querySelectorAll('.col').forEach(c => c.classList.toggle('dim', c !== node));
    tip.innerHTML = `${r.full}<b>${rupiah(r.v)}</b>${r.n} pesanan`;
    tip.hidden = false; tip.style.left = (e?.clientX ?? box.left + box.width / 2) + 'px'; tip.style.top = (box.top + 40) + 'px';
  };
  const hide = () => { tip.hidden = true; el.querySelectorAll('.col').forEach(c => c.classList.remove('dim')); };
  el.querySelectorAll('.col').forEach(c => {
    c.addEventListener('pointermove', e => show(c, e)); c.addEventListener('pointerleave', hide);
    c.querySelector('.hit').addEventListener('focus', () => show(c)); c.querySelector('.hit').addEventListener('blur', hide);
  });
  $('revTable').innerHTML = `<table><thead><tr><th>${ui.range === 1 ? 'Jam' : 'Tanggal'}</th><th>Pesanan</th><th>Pendapatan</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r.full}</td><td>${r.n}</td><td>${rupiah(r.v)}</td></tr>`).join('')}</tbody></table>`;
}

function renderTopMenu() {
  const qty = {};
  scoped().filter(valid).forEach(o => o.items.forEach(i => qty[i.id] = (qty[i.id] || 0) + i.qty));
  const top = Object.entries(qty).sort((a, b) => b[1] - a[1]).slice(0, 5), max = top[0]?.[1] || 1;
  $('topMenu').innerHTML = top.length ? top.map(([id, n], i) => {
    const m = MENU.find(x => x.id === id);
    return `<div class="hbar">${photo(m)}<div><div class="nm">${m.name}</div><div class="track"><div class="fill" style="width:${n / max * 100}%;animation-delay:${i * 70}ms"></div></div></div><span class="num">${n}</span></div>`;
  }).join('') : `<p class="sub">Belum ada penjualan di periode ini.</p>`;
}

function renderPay() {
  const list = scoped().filter(valid), q = list.filter(o => o.pay === 'qris').length, t = list.length - q, tot = list.length || 1;
  const pct = n => Math.round(n / tot * 100) + '%';
  $('payChart').innerHTML = list.length ? `
    <div class="split" role="img" aria-label="QRIS ${q} transaksi, transfer ${t} transaksi">${q ? `<span style="width:${q / tot * 100}%"></span>` : ''}${t ? `<span style="width:${t / tot * 100}%"></span>` : ''}</div>
    <div class="legend">
      <div><i style="background:var(--series-1)"></i>QRIS<b>${q}</b><small>${pct(q)}</small></div>
      <div><i style="background:var(--series-2)"></i>Transfer bank<b>${t}</b><small>${pct(t)}</small></div>
    </div>` : `<p class="sub">Belum ada transaksi.</p>`;
}

function renderRecent() {
  const list = Orders.all().filter(inOutlet).slice(0, 6);
  $('recent').innerHTML = list.length ? `<div class="rows">${list.map(o => `
    <button class="row" data-open="${o.id}">
      <span><span class="id">${o.id}</span><br><small class="muted">${ago(o.at)}</small></span>
      <span class="hide-m">${esc(o.name)}<br><small class="muted">${o.mode === 'antar' ? 'Diantar' : 'Ambil'} · ${outletName(o.outlet)}</small></span>
      <span class="hide-m muted">${payLabel(o)}</span>
      <span class="pill ${o.status}">${icon(STATUS[o.status].icon)} ${STATUS[o.status].label}</span>
      <b class="hide-m">${rupiah(o.total)}</b>
    </button>`).join('')}</div>` : `<p class="sub">Belum ada pesanan.</p>`;
}

/* Varian & catatan per item, supaya dapur tahu persis pesanannya */
const itemExtra = i => i.opt || i.note ? `<small class="iopt">${[i.opt, i.note && '“' + esc(i.note) + '”'].filter(Boolean).map(x => x === i.opt ? esc(x) : x).join(' · ')}</small>` : '';

/* ---------- Pesanan (kanban) ---------- */
const NEXT = { baru: ['dimasak', 'Mulai masak'], dimasak: ['siap', 'Tandai siap'], siap: ['selesai', 'Selesai'] };
function orderCard(o, fresh) {
  const nx = NEXT[o.status];
  const label = o.status === 'dimasak' && o.mode === 'antar' ? 'Kirim kurir' : nx?.[1];
  return `<article class="ocard ${fresh ? 'fresh' : ''}" data-card="${o.id}">
    <div class="top"><b>${o.id}</b><small>${timeStr(o.at)} · ${ago(o.at)}</small></div>
    <div><span class="who">${esc(o.name)}</span> <span class="meta">· ${o.mode === 'antar' ? 'Diantar' : 'Ambil'} · ${outletName(o.outlet)}</span></div>
    <ul>${o.items.map(i => `<li>${i.qty}× ${i.name}${itemExtra(i)}</li>`).join('')}</ul>
    ${o.note ? `<div class="meta">Catatan: ${esc(o.note)}</div>` : ''}
    <div class="foot"><b>${rupiah(o.total)}</b><span class="meta">${payLabel(o)}</span></div>
    <div class="acts">
      ${nx ? `<button class="btn btn-primary" data-next="${o.id}">${label}</button>` : ''}
      <button class="icon-btn" data-open="${o.id}" aria-label="Detail ${o.id}">${icon('search')}</button>
      ${['baru', 'dimasak'].includes(o.status) ? `<button class="icon-btn" data-cancel="${o.id}" aria-label="Batalkan ${o.id}">${icon('x')}</button>` : ''}
    </div>
  </article>`;
}
function renderKanban(freshIds = new Set()) {
  const all = Orders.all().filter(inOutlet), today = startOfDay();
  const colors = { baru: 'var(--st-baru)', dimasak: 'var(--st-dimasak)', siap: 'var(--st-siap)', selesai: 'var(--st-selesai)' };
  $('kanban').innerHTML = STATUS_FLOW.map(st => {
    let list = all.filter(o => o.status === st);
    if (st === 'selesai') list = list.filter(o => o.at >= today).slice(0, 12);
    else list = list.sort((a, b) => a.at - b.at);
    return `<section class="col-k" aria-label="${STATUS[st].label}">
      <header><span class="dot" style="background:${colors[st]}">${icon(STATUS[st].icon)}</span>${STATUS[st].label}${st === 'selesai' ? ' hari ini' : ''}<em>${list.length}</em></header>
      ${list.length ? list.map(o => orderCard(o, freshIds.has(o.id))).join('') : `<div class="empty-k">Tidak ada pesanan</div>`}
    </section>`;
  }).join('');
  const bat = all.filter(o => o.status === 'batal' && o.at >= startOfDay(Date.now() - 6 * DAY));
  $('cancelled').innerHTML = `<summary>Dibatalkan (7 hari): ${bat.length} <button class="link-btn" data-goto="riwayat" style="margin-left:auto">Lihat semua riwayat →</button></summary><div class="rows">${bat.map(o => `<button class="row" data-open="${o.id}"><span class="id">${o.id}</span><span class="hide-m">${esc(o.name)}</span><span class="hide-m muted">${dateStr(o.at)}</span><span class="pill batal">Dibatalkan</span><b class="hide-m">${rupiah(o.total)}</b></button>`).join('')}</div>`;
}

/* ---------- Riwayat & pencarian ---------- */
const hist = { q: '', status: 'semua', range: 30, sort: 'new', limit: 30 };
const H_STATUS = [['semua', 'Semua'], ['aktif', 'Aktif'], ['selesai', 'Selesai'], ['batal', 'Dibatalkan']];
const isActive = o => ['baru', 'dimasak', 'siap'].includes(o.status);
const normPhone = s => String(s || '').replace(/[\s-]/g, '').replace(/^\+?62/, '0');
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const tokens = () => hist.q.toLowerCase().split(/\s+/).filter(Boolean);

/* Semua teks yang bisa dicari dari satu pesanan */
function haystack(o) {
  return [o.id, o.name, normPhone(o.phone), o.phone, outletName(o.outlet), payLabel(o), STATUS[o.status]?.label, o.promo, o.addr, o.note,
    o.mode === 'antar' ? 'diantar antar' : 'ambil',
    ...o.items.flatMap(i => [i.name, i.opt, i.note])].filter(Boolean).join(' ').toLowerCase();
}
/* Setiap kata harus cocok (AND), nomor WA boleh diawali 62 / +62 */
const matches = (o, toks) => { const h = haystack(o); return toks.every(t => h.includes(/^\+?\d+$/.test(t) ? normPhone(t) : t)); };
const hl = (s, toks) => {
  s = String(s ?? ''); if (!toks.length) return esc(s);
  const re = new RegExp(`(${toks.map(t => reEsc(/^\+?\d+$/.test(t) ? normPhone(t) : t)).join('|')})`, 'gi');
  return s.split(re).map((p, i) => i % 2 ? `<mark>${esc(p)}</mark>` : esc(p)).join('');
};

function histBase() {
  const from = hist.range ? startOfDay(Date.now() - (hist.range - 1) * DAY) : 0, toks = tokens();
  return Orders.all().filter(o => inOutlet(o) && o.at >= from && (!toks.length || matches(o, toks)));
}
function histFiltered() {
  const st = hist.status;
  const list = histBase().filter(o => st === 'semua' || (st === 'aktif' ? isActive(o) : o.status === st));
  const by = { new: (a, b) => b.at - a.at, old: (a, b) => a.at - b.at, big: (a, b) => b.total - a.total }[hist.sort];
  return list.sort(by);
}

function renderHistory() {
  const base = histBase(), list = histFiltered(), toks = tokens();
  const count = { semua: base.length, aktif: base.filter(isActive).length, selesai: base.filter(o => o.status === 'selesai').length, batal: base.filter(o => o.status === 'batal').length };
  $('hStatus').innerHTML = H_STATUS.map(([k, l]) => `<button class="chip ${hist.status === k ? 'active' : ''}" data-hst="${k}" aria-pressed="${hist.status === k}">${l} <em>${count[k]}</em></button>`).join('');

  const paid = list.filter(valid), rev = paid.reduce((a, o) => a + o.total, 0);
  const per = { 1: 'hari ini', 7: '7 hari terakhir', 30: '30 hari terakhir', 0: 'semua waktu' }[hist.range];
  $('hSum').innerHTML = list.length
    ? `<b>${list.length.toLocaleString('id-ID')}</b> pesanan ${per}${hist.q ? ` untuk “${esc(hist.q)}”` : ''} · pendapatan <b>${rupiah(rev)}</b>${paid.length ? ` · rata-rata ${rupiah(rev / paid.length)}` : ''}`
    : '';
  $('hCsv').disabled = !list.length;

  if (!list.length) {
    const filtered = hist.q || hist.status !== 'semua' || hist.range !== 0 || ui.outlet;
    $('hList').innerHTML = `<div class="hist-empty">${icon('search')}<b>${hist.q ? `Tidak ada pesanan yang cocok dengan “${esc(hist.q)}”` : 'Belum ada pesanan di filter ini'}</b>
      <p class="sub">Coba kata lain, misalnya nama pelanggan, 4 digit terakhir nomor WA, atau nama menu.</p>
      ${filtered ? '<button class="btn btn-ghost" id="hReset">Hapus semua filter</button>' : ''}</div>`;
    return;
  }

  // Kelompokkan per tanggal (kecuali diurutkan berdasarkan total)
  const shown = list.slice(0, hist.limit), group = hist.sort !== 'big';
  let html = '', lastDay = null;
  const today = startOfDay();
  shown.forEach(o => {
    const d = startOfDay(o.at);
    if (group && d !== lastDay) {
      lastDay = d;
      const dayList = list.filter(x => startOfDay(x.at) === d), dayRev = dayList.filter(valid).reduce((a, x) => a + x.total, 0);
      const lbl = d === today ? 'Hari ini' : d === today - DAY ? 'Kemarin' : new Date(d).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
      html += `<div class="hist-day"><b>${lbl}</b><span>${dayList.length} pesanan · ${rupiah(dayRev)}</span></div>`;
    }
    const n = o.items.reduce((a, i) => a + i.qty, 0);
    // Item yang cocok dengan pencarian ditampilkan duluan, supaya jelas kenapa pesanan ini muncul
    const hit = i => toks.some(t => `${i.name} ${i.opt || ''} ${i.note || ''}`.toLowerCase().includes(t));
    const its = toks.length ? [...o.items].sort((x, y) => hit(y) - hit(x)) : o.items;
    const itemTxt = its.slice(0, 2).map(i => `${i.qty}× ${hl(i.name, toks)}`).join(', ') + (o.items.length > 2 ? ` <span class="muted">+${o.items.length - 2} lagi</span>` : '');
    html += `<button class="hrow" data-open="${o.id}">
      <span><span class="id">${hl(o.id, toks)}</span><br><small class="muted">${group ? timeStr(o.at) : dateStr(o.at) + ' ' + timeStr(o.at)}${o.demo ? ' · contoh' : ''}</small></span>
      <span>${hl(o.name, toks)}<br><small class="muted">${hl(o.phone, toks)}</small></span>
      <span class="hide-m"><span class="items">${itemTxt}</span><small class="muted">${n} porsi · ${o.mode === 'antar' ? 'Diantar' : 'Ambil'} · ${hl(outletName(o.outlet), toks)} · ${hl(payLabel(o), toks)}</small></span>
      <span class="pill ${o.status}">${icon(STATUS[o.status].icon)} ${STATUS[o.status].label}</span>
      <b class="num">${rupiah(o.total)}</b>
    </button>`;
  });
  if (list.length > shown.length) html += `<button class="btn btn-ghost hist-more" id="hMore">Tampilkan ${Math.min(30, list.length - shown.length)} lagi <span class="muted">(${shown.length} dari ${list.length})</span></button>`;
  $('hList').innerHTML = html;
}

/* Buka riwayat dengan kata kunci tertentu (misal dari detail pesanan) */
function searchHistory(q) {
  Object.assign(hist, { q, status: 'semua', range: 0, limit: 30 });
  $('hQ').value = q; $('hRange').value = '0';
  closeDrawer(); go('riwayat');
}

function exportCsv() {
  const list = histFiltered(), q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const head = ['ID', 'Tanggal', 'Jam', 'Status', 'Nama', 'WhatsApp', 'Gerai', 'Cara terima', 'Pembayaran', 'Item', 'Subtotal', 'Diskon', 'Pajak & layanan', 'Ongkir', 'Total'];
  const rows = list.map(o => [o.id, new Date(o.at).toLocaleDateString('id-ID'), timeStr(o.at), STATUS[o.status].label, o.name, o.phone, outletName(o.outlet), o.mode === 'antar' ? 'Diantar' : 'Ambil',
    payLabel(o), o.items.map(i => `${i.qty}x ${i.name}${i.opt ? ' (' + i.opt + ')' : ''}`).join('; '), o.sub, o.disc, o.tax, o.ship, o.total]);
  const csv = '\ufeff' + [head, ...rows].map(r => r.map(q).join(';')).join('\r\n');
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })), download: `riwayat-dapur-senja-${new Date().toISOString().slice(0, 10)}.csv` });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast(`${list.length} pesanan diunduh sebagai CSV`);
}

/* ---------- Ulasan ---------- */
const rvUi = { filter: 'semua' };
const RV_FILTERS = [['semua', 'Semua'], ['low', 'Perlu perhatian'], ['5', '5★'], ['4', '4★'], ['3', '3★'], ['2', '2★'], ['1', '1★']];
const rvScoped = () => Reviews.all().filter(r => !ui.outlet || r.outlet === ui.outlet).sort((a, b) => b.at - a.at);
const rvStar = r => Math.round(avgStars(r));
const rvMatch = (r, f) => f === 'semua' || (f === 'low' ? rvStar(r) <= 3 : rvStar(r) === +f);

function renderReviews(onlyList = false) {
  const list = rvScoped(), n = list.length;
  if (onlyList) return renderReviewList(list);
  const all = list.flatMap(r => r.items.map(i => i.stars)), avg = all.length ? all.reduce((a, b) => a + b, 0) / all.length : 0;
  const happy = list.filter(r => rvStar(r) >= 4).length, low = n - happy, withText = list.filter(r => r.text).length;
  const k = [
    ['Rata-rata rating', n ? fmtRating(avg) + ' / 5' : '-', n ? starsHTML(avg) : 'belum ada ulasan', 'star', 'var(--butter-soft)'],
    ['Jumlah ulasan', n.toLocaleString('id-ID'), `${withText} dengan komentar`, 'bag', 'var(--peach)'],
    ['Pelanggan puas', n ? Math.round(happy / n * 100) + '%' : '-', 'rating 4–5 bintang', 'sparkle', 'var(--mint)'],
    ['Perlu perhatian', low, 'rating 3 bintang ke bawah', 'chef', 'var(--lilac)']
  ];
  $('rvKpis').innerHTML = k.map((x, i) => `<div class="kpi" style="--i:${i};--kbg:${x[4]}"><small>${icon(x[3])} ${x[0]}</small><b>${x[1]}</b><div class="delta">${x[2]}</div></div>`).join('');

  renderReviewList(list);

  const per = {};
  list.forEach(r => r.items.forEach(i => { (per[i.id] ||= { s: 0, n: 0, tags: {} }); per[i.id].s += i.stars; per[i.id].n++; (r.tags || []).forEach(t => per[i.id].tags[t] = (per[i.id].tags[t] || 0) + 1); }));
  const rows = Object.entries(per).map(([id, v]) => ({ m: MENU.find(x => x.id === id), avg: v.s / v.n, n: v.n, tag: Object.entries(v.tags).sort((a, b) => b[1] - a[1])[0]?.[0] })).filter(x => x.m).sort((a, b) => b.n - a.n || b.avg - a.avg);
  $('rvMenu').innerHTML = rows.length ? `<div class="rv-mrows">${rows.map(x => `<div class="rv-mrow">${photo(x.m)}<span class="nm">${x.m.name}<small>${x.tag ? 'Sering disebut: ' + esc(x.tag) : x.m.cat}</small></span>
    <span class="rv-avg ${x.avg < 3.5 ? 'bad' : ''}">${starsHTML(x.avg)} <b>${fmtRating(x.avg)}</b></span><span class="num">${x.n} ulasan</span><span class="hide-m muted">${fmtRating(menuRating(x.m.id).avg)}</span></div>`).join('')}</div>`
    : `<p class="sub">Belum ada ulasan.</p>`;

}

function renderReviewList(list) {
  const low = list.filter(r => rvStar(r) <= 3).length;
  const dist = [5, 4, 3, 2, 1].map(s => [s, list.filter(r => rvStar(r) === s).length]), max = Math.max(1, ...dist.map(d => d[1]));
  $('rvDist').innerHTML = dist.map(([s, c], i) => `<button class="hbar rv-dist ${rvUi.filter === String(s) ? 'sel' : ''}" data-rvf="${s}" aria-pressed="${rvUi.filter === String(s)}">
    <span class="rv-s">${s}${icon('star')}</span><div class="track"><div class="fill ${s <= 2 ? 'bad' : ''}" style="width:${c / max * 100}%;animation-delay:${i * 60}ms"></div></div><span class="num">${c}</span></button>`).join('');

  $('rvFilter').innerHTML = RV_FILTERS.map(([f, l]) => `<button class="chip ${rvUi.filter === f ? 'active' : ''}" data-rvf="${f}" aria-pressed="${rvUi.filter === f}">${l}${f === 'low' && low ? ` <em>${low}</em>` : ''}</button>`).join('');
  const shown = list.filter(r => rvMatch(r, rvUi.filter));
  $('rvSub').textContent = `${shown.length} ulasan${ui.outlet ? ' · ' + outletName(ui.outlet) : ''}`;
  $('rvList').innerHTML = shown.length ? `<div class="rv-list">${shown.map(r => `
    <article class="rv-row ${rvStar(r) <= 2 ? 'bad' : ''}">
      <div class="rv-head">${starsHTML(avgStars(r))}<b>${esc(r.name)}</b>${r.demo ? '<span class="pill" style="background:var(--lilac)">Contoh</span>' : ''}
        <small>${dateStr(r.at)} ${timeStr(r.at)} · ${outletName(r.outlet)}</small>
        ${r.orderId && Orders.get(r.orderId) ? `<button class="link-btn" data-open="${r.orderId}">${r.orderId} →</button>` : ''}</div>
      <div class="rv-its">${r.items.map(i => `<span>${esc(i.name)} <b>${i.stars}★</b></span>`).join('')}</div>
      ${r.text ? `<p>“${esc(r.text)}”</p>` : ''}
      ${r.tags?.length ? `<div class="rev-tags">${r.tags.map(t => `<span class="${TAGS_BAD.includes(t) ? 'bad' : ''}">${esc(t)}</span>`).join('')}</div>` : ''}
    </article>`).join('')}</div>` : `<p class="sub" style="padding:20px 0">Tidak ada ulasan di filter ini.</p>`;
}

/* ---------- Menu & stok ---------- */
function renderMenuTable() {
  const qty = {}, rev = {};
  scoped().filter(valid).forEach(o => o.items.forEach(i => { qty[i.id] = (qty[i.id] || 0) + i.qty; rev[i.id] = (rev[i.id] || 0) + i.qty * i.price; }));
  $('menuTable').innerHTML = `<div class="mrow head"><span></span><span>Menu</span><span class="hide-m">Harga</span><span class="hide-m">Terjual</span><span class="hide-m">Pendapatan</span><span>Status</span></div>` +
    MENU.map(m => {
      const out = Stock.isOut(m.id);
      return `<div class="mrow ${out ? 'out' : ''}">${photo(m)}<span><span class="nm">${m.name}</span><br><small class="sub">${m.cat} · ★ ${fmtRating(menuRating(m.id).avg)}${menuRating(m.id).n ? ` (${menuRating(m.id).n} ulasan)` : ''}</small></span>
        <span class="hide-m num">${rupiah(m.price)}</span><span class="hide-m num">${qty[m.id] || 0} porsi</span><span class="hide-m num">${rupiah(rev[m.id] || 0)}</span>
        <label class="switch"><input type="checkbox" data-stock="${m.id}" ${out ? '' : 'checked'}><span class="tr"></span><span>${out ? 'Habis' : 'Tersedia'}</span></label></div>`;
    }).join('');
}

/* ---------- Detail ---------- */
function openDrawer(id) {
  const o = Orders.get(id); if (!o) return;
  const nx = NEXT[o.status];
  $('dTitle').textContent = o.id;
  $('dBody').innerHTML = `
    <div><span class="pill ${o.status}">${icon(STATUS[o.status].icon)} ${STATUS[o.status].label}</span> ${o.demo ? '<span class="pill" style="background:var(--lilac)">Data contoh</span>' : ''}</div>
    <div class="dl">${o.items.map(i => `<div><span>${i.qty}× ${i.name}${itemExtra(i)}</span><span>${rupiah(i.price * i.qty)}</span></div>`).join('')}</div>
    <div class="dl">
      <div><span>Subtotal</span><span>${rupiah(o.sub)}</span></div>
      ${o.disc ? `<div><span>Diskon ${o.promo ? '(' + esc(o.promo) + ')' : ''}</span><span>-${rupiah(o.disc)}</span></div>` : ''}
      <div><span>Pajak & layanan</span><span>${rupiah(o.tax)}</span></div>
      ${o.mode === 'antar' ? `<div><span>Ongkir</span><span>${o.ship ? rupiah(o.ship) : 'Gratis'}</span></div>` : ''}
      <div><span><b style="color:var(--ink)">Total</b></span><span><b>${rupiah(o.total)}</b></span></div>
      <div><span>Pembayaran</span><span>${payLabel(o)} · lunas</span></div>
    </div>
    <div class="dl">
      <div><span>Pemesan</span><span>${esc(o.name)}</span></div>
      <div><span>WhatsApp</span><span>${esc(o.phone)}</span></div>
      ${(() => { const n = Orders.all().filter(x => normPhone(x.phone) === normPhone(o.phone)).length; return n > 1 ? `<div><span></span><span><button class="link-btn" data-hfind="${esc(o.phone)}">Lihat ${n} pesanan dari nomor ini →</button></span></div>` : ''; })()}
      <div><span>Gerai</span><span>${outletName(o.outlet)}</span></div>
      <div><span>Cara terima</span><span>${o.mode === 'antar' ? 'Diantar' : 'Ambil di gerai'}</span></div>
      ${o.addr ? `<div><span>Alamat</span><span>${esc(o.addr)}</span></div>` : ''}
      ${o.note ? `<div><span>Catatan</span><span>${esc(o.note)}</span></div>` : ''}
    </div>
    ${(() => { const rv = Reviews.byOrder(o.id); return rv ? `<div class="dl"><b>Ulasan pelanggan</b><div><span>${starsHTML(avgStars(rv))}</span><span>${dateStr(rv.at)}</span></div>${rv.items.map(i => `<div><span>${esc(i.name)}</span><span>${i.stars}★</span></div>`).join('')}${rv.text ? `<p style="color:var(--ink-soft)">“${esc(rv.text)}”</p>` : ''}${rv.tags?.length ? `<div class="rev-tags">${rv.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}</div>` : ''; })()}
    <div class="dl"><b>Riwayat</b><ul class="timeline">${(o.log || []).map(l => `<li><span class="pill ${l.status}">${STATUS[l.status].label}</span><small>${dateStr(l.at)} ${timeStr(l.at)}</small></li>`).join('')}</ul></div>
    <div class="acts" style="display:flex;gap:8px">
      ${nx ? `<button class="btn btn-primary" style="flex:1" data-next="${o.id}">${o.status === 'dimasak' && o.mode === 'antar' ? 'Kirim kurir' : nx[1]}</button>` : ''}
      ${['baru', 'dimasak'].includes(o.status) ? `<button class="btn btn-ghost" data-cancel="${o.id}">Batalkan</button>` : ''}
    </div>`;
  $('drawerOverlay').classList.add('open'); $('drawerOverlay').setAttribute('aria-hidden', 'false');
  setTimeout(() => $('dClose').focus(), 200);
}
const closeDrawer = () => { $('drawerOverlay').classList.remove('open'); $('drawerOverlay').setAttribute('aria-hidden', 'true'); };

/* ---------- Render & navigasi ---------- */
const TITLES = { ringkasan: 'Ringkasan', pesanan: 'Pesanan', riwayat: 'Riwayat pesanan', ulasan: 'Ulasan pelanggan', menu: 'Menu & stok' };
function render(animate = true, fresh) {
  $('demoBar').hidden = !Orders.all().some(o => o.demo);
  const active = Orders.all().filter(o => ['baru', 'dimasak', 'siap'].includes(o.status)).length;
  $('activeBadge').hidden = !active; $('activeBadge').textContent = active;
  if (ui.view === 'ringkasan') { renderKpis(); renderRevChart(animate); renderTopMenu(); renderPay(); renderRecent(); }
  if (ui.view === 'pesanan') renderKanban(fresh);
  if (ui.view === 'riwayat') renderHistory();
  if (ui.view === 'ulasan') renderReviews();
  const low = Reviews.all().filter(r => !r.demo && Math.round(avgStars(r)) <= 3).length;
  $('lowBadge').hidden = !low; $('lowBadge').textContent = low; $('lowBadge').title = `${low} ulasan perlu perhatian`;
  if (ui.view === 'menu') renderMenuTable();
  if ($('drawerOverlay').classList.contains('open')) openDrawer($('dTitle').textContent);
}
function go(view) {
  ui.view = view;
  document.querySelectorAll('.side-link[data-view]').forEach(b => { b.classList.toggle('active', b.dataset.view === view); b.setAttribute('aria-current', b.dataset.view === view ? 'page' : 'false'); });
  document.querySelectorAll('.view').forEach(v => v.hidden = v.dataset.view !== view);
  $('viewTitle').textContent = TITLES[view];
  $('fRange').closest('.sel').style.visibility = ['pesanan', 'riwayat', 'ulasan'].includes(view) ? 'hidden' : 'visible';
  history.replaceState(null, '', '#' + view);
  render();
}

function advance(id) {
  const o = Orders.get(id); const nx = NEXT[o?.status]; if (!nx) return;
  Orders.setStatus(id, nx[0]);
  toast(`${id} → ${STATUS[nx[0]].label}`);
}
function cancel(id) {
  if (!confirm(`Batalkan pesanan ${id}? Pelanggan akan melihat status dibatalkan.`)) return;
  Orders.setStatus(id, 'batal'); toast(`${id} dibatalkan`);
}

function start() {
  seedDemo();
  Orders.all().forEach(o => ui.known.add(o.id));
  $('fOutlet').insertAdjacentHTML('beforeend', OUTLETS.map(o => `<option value="${o.id}">${o.name.replace('Dapur Senja ', '')}</option>`).join(''));
  const tick = () => $('today').textContent = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' · ' + timeStr(Date.now());
  tick(); setInterval(() => { tick(); render(false); }, 30000);
  go(['ringkasan', 'pesanan', 'riwayat', 'ulasan', 'menu'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'ringkasan');
}

document.addEventListener('DOMContentLoaded', () => {
  // PIN
  const unlock = () => { $('gate').classList.add('out'); $('shell').hidden = false; setTimeout(() => $('gate').remove(), 500); start(); };
  $('gateForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const f = $('ffPin'); f.classList.remove('error'); void f.offsetWidth;
    if ($('pin').value === ADMIN_PIN) { sessionStorage.setItem('ds_admin', '1'); unlock(); }
    else { f.classList.add('error'); $('pin').value = ''; $('pin').focus(); }
  });
  $('logout').addEventListener('click', () => { sessionStorage.removeItem('ds_admin'); location.reload(); });

  document.querySelectorAll('.side-link[data-view]').forEach(b => b.addEventListener('click', () => go(b.dataset.view)));
  $('fRange').addEventListener('change', e => { ui.range = +e.target.value; render(); });
  $('fOutlet').addEventListener('change', e => { ui.outlet = +e.target.value; render(); });
  $('toggleTable').addEventListener('click', e => { ui.table = !ui.table; $('revTable').hidden = !ui.table; $('revChart').hidden = ui.table; e.target.textContent = ui.table ? 'Lihat grafik' : 'Lihat tabel'; e.target.setAttribute('aria-pressed', ui.table); if (!ui.table) renderRevChart(); });
  $('clearDemo').addEventListener('click', () => { if (!confirm('Hapus semua data contoh? Pesanan asli tetap ada.')) return; Orders.save(Orders.all().filter(o => !o.demo)); Reviews.save(Reviews.all().filter(r => !r.demo)); toast('Data contoh dihapus'); });

  document.addEventListener('click', e => {
    if (e.target.closest('summary [data-goto]')) e.preventDefault();
    const t = e.target.closest('[data-next],[data-cancel],[data-open],[data-goto],[data-hst],[data-hfind],[data-rvf],#hMore,#hReset,#hCsv'); if (!t) return;
    if (t.dataset.rvf) { rvUi.filter = rvUi.filter === t.dataset.rvf && t.closest('#rvDist') ? 'semua' : t.dataset.rvf; renderReviews(true); }
    else if (t.dataset.hst) { hist.status = t.dataset.hst; hist.limit = 30; renderHistory(); }
    else if (t.dataset.hfind) searchHistory(t.dataset.hfind);
    else if (t.id === 'hMore') { hist.limit += 30; renderHistory(); }
    else if (t.id === 'hCsv') exportCsv();
    else if (t.id === 'hReset') { Object.assign(hist, { q: '', status: 'semua', range: 0, limit: 30 }); $('hQ').value = ''; $('hRange').value = '0'; ui.outlet = 0; $('fOutlet').value = '0'; render(); $('hQ').focus(); }
    else if (t.dataset.next) advance(t.dataset.next);
    else if (t.dataset.cancel) cancel(t.dataset.cancel);
    else if (t.dataset.open) openDrawer(t.dataset.open);
    else if (t.dataset.goto) go(t.dataset.goto);
  });
  document.addEventListener('change', e => { if (e.target.dataset.stock) { Stock.toggle(e.target.dataset.stock); const m = MENU.find(x => x.id === e.target.dataset.stock); toast(`${m.name} ${Stock.isOut(m.id) ? 'ditandai habis' : 'tersedia lagi'}`); } });
  // Riwayat: cari langsung saat mengetik
  let qt; $('hQ').addEventListener('input', e => { clearTimeout(qt); qt = setTimeout(() => { hist.q = e.target.value.trim(); hist.limit = 30; renderHistory(); }, 120); });
  $('hRange').addEventListener('change', e => { hist.range = +e.target.value; hist.limit = 30; renderHistory(); });
  $('hSort').addEventListener('change', e => { hist.sort = e.target.value; hist.limit = 30; renderHistory(); });
  // Pintasan "/" atau Ctrl+K: lompat ke pencarian pesanan
  document.addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
    if ($('shell').hidden || !(e.key === '/' && !typing || (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) return;
    e.preventDefault(); closeDrawer(); if (ui.view !== 'riwayat') go('riwayat'); $('hQ').focus(); $('hQ').select();
  });
  $('hQ').addEventListener('keydown', e => { if (e.key === 'Escape' && e.target.value) { e.stopPropagation(); e.target.value = ''; hist.q = ''; renderHistory(); } });
  $('dClose').addEventListener('click', closeDrawer);
  $('drawerOverlay').addEventListener('click', e => { if (e.target.id === 'drawerOverlay') closeDrawer(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

  // Pesanan baru dari tab pelanggan
  document.addEventListener('orders:change', () => {
    if (!$('shell') || $('shell').hidden) return;
    const fresh = new Set(Orders.all().filter(o => !o.demo && !ui.known.has(o.id)).map(o => o.id));
    fresh.forEach(id => ui.known.add(id));
    if (fresh.size) {
      const o = Orders.get([...fresh][0]);
      toast(`Pesanan baru ${o.id} dari ${esc(o.name)} · ${rupiah(o.total)}`);
      const b = $('activeBadge'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
    }
    render(false, fresh);
  });
  document.addEventListener('stock:change', () => ui.view === 'menu' && renderMenuTable());
  document.addEventListener('reviews:change', () => {
    if (!$('shell') || $('shell').hidden) return;
    const r = Reviews.all()[0];
    if (r && !r.demo && Date.now() - r.at < 10000) toast(`Ulasan baru ${fmtRating(avgStars(r))}★ dari ${esc(r.name)}`);
    render(false);
  });
  if (sessionStorage.getItem('ds_admin') === '1') { $('gate').remove(); $('shell').hidden = false; start(); }
  else setTimeout(() => $('pin').focus(), 300);
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => ui.view === 'ringkasan' && !ui.table && renderRevChart(false), 150); });
});
