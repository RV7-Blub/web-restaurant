/* ===== Dapur Senja — data & util bersama ===== */
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --- Ikon SVG (gaya Lucide) --- */
const ICONS = {
  cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  star: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  pin: '<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  arrow: '<path d="M5 12h14M13 5l7 7-7 7"/>',
  route: '<path d="M7 17L17 7M8 7h9v9"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  bike: '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6h2l3 11.5M5.5 17.5L9 9h6l-3 8.5M9 9L7.5 6H5"/>',
  store: '<path d="M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 17h4v4h-4"/>',
  bank: '<path d="M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-6 10 6z"/>',
  chef: '<path d="M6 13.9A4 4 0 0 1 7 6a5 5 0 0 1 10 0 4 4 0 0 1 1 7.9V20H6z"/><path d="M6 17h12"/>',
  sparkle: '<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/>',
  bag: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.4.3 1.6 1.4 2.9 2.5 2.9z"/>'
};
const icon = (n, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

/* --- Ilustrasi makanan (SVG, tanpa gambar eksternal) --- */
function foodArt(kind, c1, c2, c3 = '#fff') {
  const steam = `<g class="steam" stroke="#c9b48a" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8">
    <path d="M80 34c-6-8 6-12 0-22"/><path d="M100 30c-6-8 6-12 0-22"/><path d="M120 34c-6-8 6-12 0-22"/></g>`;
  switch (kind) {
    case 'bowl': return `<svg viewBox="0 0 200 160" aria-hidden="true">${steam}
      <ellipse cx="100" cy="72" rx="70" ry="16" fill="${c2}"/>
      <circle cx="78" cy="66" r="14" fill="${c1}"/><circle cx="104" cy="60" r="16" fill="${c3}"/><circle cx="126" cy="68" r="11" fill="${c1}"/>
      <path d="M60 64c6-6 14-4 18 0" stroke="#7bbf7f" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M28 72h144c0 40-32 64-72 64S28 112 28 72z" fill="#fff" stroke="#3a2e1d" stroke-width="4"/>
      <path d="M44 92h112" stroke="${c1}" stroke-width="6" stroke-linecap="round" opacity=".6"/>
      <ellipse cx="100" cy="140" rx="30" ry="5" fill="#3a2e1d" opacity=".12"/></svg>`;
    case 'plate': return `<svg viewBox="0 0 200 160" aria-hidden="true">
      <ellipse cx="100" cy="100" rx="86" ry="42" fill="#fff" stroke="#3a2e1d" stroke-width="4"/>
      <ellipse cx="100" cy="98" rx="62" ry="28" fill="${c3}"/>
      <path d="M58 96c0-22 30-30 46-18 14-14 42-6 40 16-4 16-80 20-86 2z" fill="${c1}"/>
      <path d="M78 82c8-6 18-6 26 0M112 80c8-5 16-4 22 2" stroke="${c2}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="132" cy="108" r="8" fill="#ff8a7a"/><path d="M60 110l10-8 8 10z" fill="#7bbf7f"/></svg>`;
    case 'cup': return `<svg viewBox="0 0 200 160" aria-hidden="true">
      <path d="M112 10l-10 40" stroke="#3a2e1d" stroke-width="6" stroke-linecap="round"/>
      <path d="M62 40h76l-10 104H72z" fill="#fff" stroke="#3a2e1d" stroke-width="4" stroke-linejoin="round"/>
      <path d="M67 70h66l-6 70H73z" fill="${c1}"/><path d="M65 56h70l-1.4 14H66.4z" fill="${c2}"/>
      <circle class="bubble" cx="90" cy="120" r="5" fill="${c3}"/><circle class="bubble" cx="108" cy="126" r="4" fill="${c3}"/><circle class="bubble" cx="98" cy="110" r="3" fill="${c3}"/>
      <ellipse cx="100" cy="40" rx="38" ry="6" fill="#fff" stroke="#3a2e1d" stroke-width="4"/></svg>`;
    case 'cake': return `<svg viewBox="0 0 200 160" aria-hidden="true">
      <ellipse cx="100" cy="134" rx="74" ry="14" fill="#fff" stroke="#3a2e1d" stroke-width="4"/>
      <path d="M44 128V82l112-30v76z" fill="${c3}" stroke="#3a2e1d" stroke-width="4" stroke-linejoin="round"/>
      <path d="M44 100l112-28v18L44 118z" fill="${c1}"/>
      <path d="M44 82l112-30c4 10-2 16-10 16-6 10-16 4-22 10-8 6-18 0-26 8-10 4-20-2-30 6-10 4-20 0-24-10z" fill="${c2}" stroke="#3a2e1d" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="132" cy="50" r="10" fill="#ff7a8a" stroke="#3a2e1d" stroke-width="3"/></svg>`;
    case 'skewer': return `<svg viewBox="0 0 200 160" aria-hidden="true">${steam}
      <ellipse cx="100" cy="118" rx="82" ry="26" fill="#fff" stroke="#3a2e1d" stroke-width="4"/>
      ${[0, 1, 2].map(i => `<g transform="translate(0 ${i * 16 - 10}) rotate(-10 100 100)">
        <path d="M24 100h150" stroke="#b88a4a" stroke-width="5" stroke-linecap="round"/>
        ${[50, 76, 102, 128].map(x => `<rect x="${x}" y="88" width="22" height="22" rx="7" fill="${i % 2 ? c2 : c1}" stroke="#3a2e1d" stroke-width="3"/>`).join('')}</g>`).join('')}
      <circle cx="160" cy="124" r="9" fill="${c3}" stroke="#3a2e1d" stroke-width="3"/></svg>`;
    case 'fries': return `<svg viewBox="0 0 200 160" aria-hidden="true">
      ${[64, 78, 92, 106, 120, 134].map((x, i) => `<rect x="${x}" y="${20 + (i % 3) * 8}" width="12" height="70" rx="4" fill="${c1}" stroke="#3a2e1d" stroke-width="3" transform="rotate(${(i - 2.5) * 5} ${x} 90)"/>`).join('')}
      <path d="M54 66h92l-12 78H66z" fill="${c2}" stroke="#3a2e1d" stroke-width="4" stroke-linejoin="round"/>
      <path d="M78 96c8 8 36 8 44 0" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="88" cy="112" r="4" fill="#fff"/><circle cx="112" cy="112" r="4" fill="#fff"/></svg>`;
  }
}

/* --- Data menu --- */
const MENU = [
  { id: 'm1', name: 'Nasi Ayam Madu Butter', cat: 'Makanan', price: 38000, desc: 'Ayam goreng renyah, saus madu-butter, nasi pulen, telur setengah matang.', art: ['bowl', '#ffc76b', '#ffe9a8', '#fff3d1'], bg: 'var(--butter-soft)', best: 1, rating: 4.9, sold: 1240 },
  { id: 'm2', name: 'Mie Goreng Senja', cat: 'Makanan', price: 32000, desc: 'Mie kenyal tumis bumbu rahasia, sayur segar, bakso, dan bawang goreng.', art: ['plate', '#f4b860', '#c98a3a', '#fff1d6'], bg: 'var(--peach)', best: 2, rating: 4.8, sold: 980 },
  { id: 'm3', name: 'Sate Taichan Lemon', cat: 'Makanan', price: 35000, desc: '10 tusuk sate ayam bakar, sambal taichan, perasan lemon.', art: ['skewer', '#ffe1b0', '#ffc8a3', '#a6d86f'], bg: 'var(--mint)', best: 3, rating: 4.8, sold: 860 },
  { id: 'm4', name: 'Nasi Bakar Cakalang', cat: 'Makanan', price: 30000, desc: 'Nasi dibungkus daun pisang, isian ikan cakalang pedas wangi kemangi.', art: ['plate', '#b8d98a', '#6f9e4a', '#eef7e1'], bg: 'var(--mint)', rating: 4.7, sold: 540 },
  { id: 'm5', name: 'Bakso Kuah Kaldu Sapi', cat: 'Makanan', price: 28000, desc: 'Bakso urat jumbo, kuah kaldu sapi bening, mie kuning dan bihun.', art: ['bowl', '#d9a77a', '#fbe3c4', '#f6d5b0'], bg: 'var(--sky)', rating: 4.6, sold: 610 },
  { id: 'm6', name: 'Ayam Geprek Keju', cat: 'Makanan', price: 27000, desc: 'Ayam geprek sambal bawang, keju mozzarella leleh di atasnya.', art: ['plate', '#ffd36b', '#ff9a6b', '#fff6dc'], bg: 'var(--pink)', rating: 4.7, sold: 720 },
  { id: 'd1', name: 'Es Kopi Susu Pisang', cat: 'Minuman', price: 24000, desc: 'Espresso, susu segar, dan sirup pisang karamel buatan sendiri.', art: ['cup', '#d6a77a', '#fff1d6', '#fff'], bg: 'var(--butter-soft)', best: 4, rating: 4.9, sold: 1500 },
  { id: 'd2', name: 'Matcha Latte Awan', cat: 'Minuman', price: 26000, desc: 'Matcha Uji dengan foam krim keju lembut seperti awan.', art: ['cup', '#a9d48e', '#fffaf0', '#e9f6dd'], bg: 'var(--mint)', rating: 4.8, sold: 830 },
  { id: 'd3', name: 'Es Teh Leci', cat: 'Minuman', price: 18000, desc: 'Teh melati dingin, buah leci utuh, dan selasih.', art: ['cup', '#ffd1a3', '#ffe9d1', '#fff'], bg: 'var(--peach)', rating: 4.6, sold: 900 },
  { id: 'd4', name: 'Jus Mangga Yakult', cat: 'Minuman', price: 22000, desc: 'Mangga harum manis diblender dengan yakult dan es serut.', art: ['cup', '#ffc94d', '#fff0b3', '#fff'], bg: 'var(--butter-soft)', rating: 4.7, sold: 640 },
  { id: 's1', name: 'Pudding Mangga Kelapa', cat: 'Dessert', price: 20000, desc: 'Pudding susu kelapa lembut dengan saus mangga segar.', art: ['cake', '#ffd36b', '#fff4c9', '#fffaf0'], bg: 'var(--lilac)', best: 5, rating: 4.9, sold: 760 },
  { id: 's2', name: 'Pancake Pandan', cat: 'Dessert', price: 25000, desc: 'Pancake tebal rasa pandan, siram kinca gula aren dan es krim.', art: ['cake', '#a8d68a', '#c98a3a', '#e7f5d9'], bg: 'var(--mint)', rating: 4.7, sold: 420 },
  { id: 's3', name: 'Roti Bakar Srikaya', cat: 'Dessert', price: 19000, desc: 'Roti brioche panggang, selai srikaya, dan mentega asin.', art: ['cake', '#e6b57a', '#9ccf6e', '#fff0d6'], bg: 'var(--peach)', rating: 4.6, sold: 380 },
  { id: 'c1', name: 'Kentang Goreng Truffle', cat: 'Camilan', price: 23000, desc: 'Kentang goreng renyah, minyak truffle, dan parmesan.', art: ['fries', '#ffd36b', '#ffb4a8', '#fff'], bg: 'var(--pink)', best: 6, rating: 4.8, sold: 690 },
  { id: 'c2', name: 'Tahu Cabe Garam', cat: 'Camilan', price: 17000, desc: 'Tahu sutra goreng tepung, tumis cabe, bawang, dan daun bawang.', art: ['plate', '#ffe7b8', '#ff8a6b', '#fff6e5'], bg: 'var(--butter-soft)', rating: 4.5, sold: 350 },
  { id: 'c3', name: 'Pisang Goreng Keju', cat: 'Camilan', price: 16000, desc: 'Pisang kepok goreng kriuk, parutan keju, dan susu kental manis.', art: ['fries', '#f7c766', '#c8e6ff', '#fff'], bg: 'var(--sky)', rating: 4.6, sold: 470 }
];

const OUTLETS = [
  { id: 1, name: 'Dapur Senja Kota Baru', addr: 'Jl. Melati No. 12, Kota Baru', hours: [10, 22], x: 30, y: 38, color: 'var(--butter)' },
  { id: 2, name: 'Dapur Senja Taman Sari', addr: 'Jl. Kenanga Raya No. 5, Taman Sari', hours: [9, 21], x: 64, y: 28, color: 'var(--pink)' },
  { id: 3, name: 'Dapur Senja Pasar Lama', addr: 'Ruko Pasar Lama Blok C-3', hours: [11, 23], x: 48, y: 66, color: 'var(--mint)' },
  { id: 4, name: 'Dapur Senja Danau Biru', addr: 'Jl. Tepi Danau No. 88, Danau Biru', hours: [8, 20], x: 78, y: 70, color: 'var(--lilac)' }
];

/* Event harian: indeks = getDay() (0 Minggu) */
const EVENTS = [
  { day: 'Min', title: 'Minggu Keluarga', desc: 'Makan bareng keluarga lebih hemat, diskon 10% semua menu seharian.', off: '10%', code: 'KELUARGA', pct: 10 },
  { day: 'Sen', title: 'Senin Semangat', desc: 'Semua minuman kopi diskon 25%, biar Senin nggak lemes.', off: '25%', code: 'SENINKOPI', pct: 25 },
  { day: 'Sel', title: 'Selasa Hemat', desc: 'Diskon 15% untuk semua pesanan minimal Rp75.000.', off: '15%', code: 'HEMAT15', pct: 15 },
  { day: 'Rab', title: 'Rabu Manis', desc: 'Semua dessert diskon 30%. Waktunya cemilan manis.', off: '30%', code: 'RABUMANIS', pct: 30 },
  { day: 'Kam', title: 'Kamis Kenyang', desc: 'Diskon 20% untuk paket nasi dan minuman apa pun.', off: '20%', code: 'KENYANG20', pct: 20 },
  { day: 'Jum', title: 'Jumat Berkah', desc: 'Diskon 20% semua menu + gratis ongkir radius 3 km.', off: '20%', code: 'BERKAH20', pct: 20 },
  { day: 'Sab', title: 'Sabtu Akustik', desc: 'Live akustik jam 19.00 di semua gerai, semua menu diskon 20%.', off: '20%', code: 'SENJA20', pct: 20 }
];
const todayEvent = () => EVENTS[new Date().getDay()];

/* Kode promo yang berlaku (kode hari ini + kode umum) */
const PROMO_CODES = () => {
  const ev = todayEvent();
  const codes = { SENJA20: { pct: 20, label: 'Diskon 20%' } };
  codes[ev.code] = { pct: ev.pct || 10, label: ev.pct ? `Diskon ${ev.pct}%` : 'Diskon 10%' };
  return codes;
};

const rupiah = n => 'Rp' + Math.round(n).toLocaleString('id-ID');
const isOpen = o => { const h = new Date().getHours(); return h >= o.hours[0] && h < o.hours[1]; };
const pad = n => String(n).padStart(2, '0');

/* --- Varian menu ---
   Semua grup punya pilihan default, jadi tombol + bisa langsung menambah tanpa membuka detail. */
const opt = (id, label, price = 0) => ({ id, label, price });
const G = {
  pedas: (def = '1') => ({ id: 'pedas', label: 'Level pedas', type: 'one', def, options: [opt('0', 'Tidak pedas'), opt('1', 'Sedang'), opt('2', 'Pedas'), opt('3', 'Ekstra pedas')] }),
  nasi: () => ({ id: 'nasi', label: 'Porsi nasi', type: 'one', def: 'n', options: [opt('n', 'Normal'), opt('p', 'Tambah nasi', 5000)] }),
  ukuran: (add = 6000) => ({ id: 'ukuran', label: 'Ukuran', type: 'one', def: 'r', options: [opt('r', 'Reguler'), opt('b', 'Besar', add)] }),
  gula: () => ({ id: 'gula', label: 'Manis', type: 'one', def: 'n', options: [opt('n', 'Normal'), opt('k', 'Kurang manis'), opt('t', 'Tanpa gula')] }),
  es: () => ({ id: 'es', label: 'Es', type: 'one', def: 'n', options: [opt('n', 'Normal'), opt('s', 'Sedikit es'), opt('t', 'Tanpa es')] }),
  extra: options => ({ id: 'extra', label: 'Tambahan', type: 'many', def: [], options })
};
const VARIANTS = {
  m1: [G.nasi(), G.extra([opt('telur', 'Telur ceplok', 5000), opt('keju', 'Keju leleh', 6000)])],
  m2: [G.pedas(), G.extra([opt('telur', 'Telur ceplok', 5000), opt('bakso', 'Bakso', 6000)])],
  m3: [G.pedas(), G.extra([opt('lontong', 'Lontong', 5000), opt('kulit', 'Sate kulit 5 tusuk', 8000)])],
  m4: [G.pedas()],
  m5: [G.extra([opt('urat', 'Bakso urat', 8000), opt('tahu', 'Tahu bakso', 4000)])],
  m6: [G.pedas('2'), G.nasi(), G.extra([opt('keju', 'Keju dobel', 6000)])],
  d1: [G.ukuran(), G.gula(), G.es()],
  d2: [G.ukuran(), G.gula(), G.es()],
  d3: [G.ukuran(), G.gula(), G.es()],
  d4: [G.ukuran(), G.gula()],
  s2: [G.extra([opt('eskrim', 'Tambah es krim', 7000)])],
  s3: [G.extra([opt('keju', 'Keju parut', 5000), opt('coklat', 'Meses cokelat', 4000)])],
  c1: [G.ukuran(8000)],
  c2: [G.pedas()],
  c3: [{ id: 'topping', label: 'Topping', type: 'one', def: 'keju', options: [opt('keju', 'Keju'), opt('coklat', 'Cokelat'), opt('dua', 'Keju + cokelat', 4000)] }]
};
const groupsOf = id => VARIANTS[id] || [];
const defaultOpts = id => Object.fromEntries(groupsOf(id).map(g => [g.id, Array.isArray(g.def) ? [...g.def] : g.def]));
function unitPrice(id, opts) {
  const m = MENU.find(x => x.id === id); let p = m ? m.price : 0;
  groupsOf(id).forEach(g => [].concat(opts?.[g.id] ?? []).forEach(v => { p += g.options.find(o => o.id === v)?.price || 0; }));
  return p;
}
/* Ringkasan pilihan yang berbeda dari default, supaya baris keranjang tetap bersih */
function optSummary(id, opts) {
  return groupsOf(id).flatMap(g => {
    const v = opts?.[g.id];
    if (g.type === 'many') return [].concat(v || []).map(x => '+' + (g.options.find(o => o.id === x)?.label || x));
    return v && v !== g.def ? [g.options.find(o => o.id === v)?.label || v] : [];
  }).join(' · ');
}
const lineKey = (id, opts, note = '') => id + '|' + groupsOf(id).map(g => [].concat(opts?.[g.id] ?? []).sort().join('+')).join('/') + '|' + note.trim().toLowerCase();

/* --- Keranjang (localStorage), per baris: menu + varian + catatan --- */
const Cart = {
  key: 'dapursenja_cart',
  get() {
    let c; try { c = JSON.parse(localStorage.getItem(this.key)) || {}; } catch { c = {}; }
    // format lama { id: qty } -> baris dengan pilihan default
    for (const k of Object.keys(c)) if (typeof c[k] === 'number') { const id = k, qty = c[k]; delete c[k]; c[lineKey(id, defaultOpts(id))] = { id, qty, opts: defaultOpts(id), note: '' }; }
    return c;
  },
  set(c) { localStorage.setItem(this.key, JSON.stringify(c)); notifyTabs(this.key); document.dispatchEvent(new CustomEvent('cart:change')); },
  add(id, n = 1, opts = null, note = '') {
    const c = this.get(), o = opts || defaultOpts(id), k = lineKey(id, o, note);
    c[k] = c[k] ? { ...c[k], qty: c[k].qty + n } : { id, qty: n, opts: o, note: note.trim() };
    if (c[k].qty <= 0) delete c[k];
    this.set(c); return k;
  },
  step(key, n) { const c = this.get(); if (!c[key]) return; c[key].qty += n; if (c[key].qty <= 0) delete c[key]; this.set(c); },
  replace(oldKey, id, qty, opts, note = '') {
    const c = this.get(); delete c[oldKey];
    const k = lineKey(id, opts, note);
    c[k] = c[k] ? { ...c[k], qty: c[k].qty + qty } : { id, qty, opts, note: note.trim() };
    this.set(c); return k;
  },
  clear() { this.set({}); },
  count() { return Object.values(this.get()).reduce((a, l) => a + l.qty, 0); },
  linesOf(id) { return Object.entries(this.get()).filter(([, l]) => l.id === id); },
  items() {
    return Object.entries(this.get()).map(([key, l]) => {
      const m = MENU.find(x => x.id === l.id); if (!m) return null;
      return { ...m, key, qty: l.qty, opts: l.opts, note: l.note || '', price: unitPrice(l.id, l.opts), opt: optSummary(l.id, l.opts) };
    }).filter(Boolean);
  },
  subtotal() { return this.items().reduce((a, i) => a + i.price * i.qty, 0); }
};

/* --- Badge keranjang di navbar --- */
function syncBadge(bump = false) {
  document.querySelectorAll('.cart-badge').forEach(b => {
    const n = Cart.count();
    b.textContent = n;
    b.classList.toggle('show', n > 0);
    if (bump && !REDUCED) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
  });
}
document.addEventListener('cart:change', () => syncBadge(true));

/* --- Toast (bisa punya satu tombol aksi, misal "Atur") --- */
let toastTimer;
function toast(msg, action) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
  t.innerHTML = icon('check') + `<span>${msg}</span>` + (action ? `<button class="toast-act">${action.label}</button>` : '');
  if (action) t.querySelector('.toast-act').onclick = () => { t.classList.remove('show'); action.fn(); };
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), action ? 3800 : 2200);
}

/* --- Animasi terbang ke keranjang --- */
function flyToCart(fromEl, item) {
  if (REDUCED) return;
  const target = document.querySelector('.cart-btn:not([hidden])') || document.querySelector('.cart-btn');
  const mob = document.querySelector('.mobile-cart-bar.show');
  const to = (mob && getComputedStyle(mob).display !== 'none') ? mob : target;
  if (!fromEl || !to) return;
  const a = fromEl.getBoundingClientRect(), b = to.getBoundingClientRect();
  const f = document.createElement('div');
  f.className = 'flyer';
  f.style.background = item.bg;
  f.innerHTML = photo(item, "eager");
  f.style.left = a.left + a.width / 2 - 28 + 'px';
  f.style.top = a.top + a.height / 2 - 28 + 'px';
  document.body.appendChild(f);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  f.animate([
    { transform: 'translate(0,0) scale(1)', opacity: 1 },
    { transform: `translate(${dx * .5}px, ${dy * .5 - 120}px) scale(1.15) rotate(180deg)`, opacity: 1, offset: .55 },
    { transform: `translate(${dx}px, ${dy}px) scale(.25) rotate(360deg)`, opacity: .4 }
  ], { duration: 750, easing: 'cubic-bezier(.5,0,.5,1)' }).onfinish = () => f.remove();
}

/* --- Reveal saat di-scroll --- */
function initReveal() {
  const els = document.querySelectorAll('.reveal, .reveal-left');
  if (REDUCED || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15, rootMargin: '0px 0px -40px' });
  els.forEach(e => io.observe(e));
}

/* --- Judul animasi per kata --- */
function splitWords(el) {
  if (!el || REDUCED) return;
  let i = 0;
  const walk = node => {
    [...node.childNodes].forEach(ch => {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach(w => {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
          const s = document.createElement('span'); s.className = 'split-word'; s.style.setProperty('--i', i++); s.textContent = w; frag.appendChild(s);
        });
        ch.replaceWith(frag);
      } else if (ch.nodeType === 1) walk(ch);
    });
  };
  walk(el);
}

/* --- Navbar --- */
function initNav() {
  const nav = document.querySelector('.nav');
  const onScroll = () => nav && nav.classList.toggle('scrolled', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  document.querySelectorAll('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)));
  syncBadge();
}

document.addEventListener('DOMContentLoaded', () => { initNav(); initReveal(); });

/* --- Foto asli (photos.js) --- */
function photo(m, loading = 'lazy') {
  const p = typeof PHOTOS !== 'undefined' && PHOTOS[m.id];
  if (!p) return foodArt(...m.art);
  return `<img src="${p.src}" alt="${m.name}"${p.pos ? ` style="object-position:${p.pos}"` : ''} loading="${loading}" decoding="async" onerror="this.outerHTML=foodArt(...MENU.find(x=>x.id==='${m.id}').art)">`;
}

/* --- Kredit foto di footer --- */
document.addEventListener('DOMContentLoaded', () => {
  const box = document.getElementById('credits');
  if (!box || typeof PHOTOS === 'undefined') return;
  box.innerHTML = `<summary>Kredit foto (Wikimedia Commons)</summary><ul>${MENU.filter(m => PHOTOS[m.id]).map(m => {
    const p = PHOTOS[m.id];
    return `<li>${m.name}: <a href="${p.page}" target="_blank" rel="noopener">"${p.title}"</a> oleh ${p.artist}, ${p.license}</li>`;
  }).join('')}</ul>`;
});

/* ===== Pesanan & stok (dipakai halaman pesan dan admin) ===== */
const STATUS = {
  baru: { label: 'Baru', icon: 'bag' },
  dimasak: { label: 'Dimasak', icon: 'chef' },
  siap: { label: 'Siap / diantar', icon: 'bike' },
  selesai: { label: 'Selesai', icon: 'check' },
  batal: { label: 'Dibatalkan', icon: 'x' }
};
const STATUS_FLOW = ['baru', 'dimasak', 'siap', 'selesai'];

const Orders = {
  key: 'dapursenja_orders',
  all() { try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch { return []; } },
  save(list) { localStorage.setItem(this.key, JSON.stringify(list)); notifyTabs(this.key); document.dispatchEvent(new CustomEvent('orders:change')); },
  add(o) { const l = this.all(); l.unshift(o); this.save(l); },
  get(id) { return this.all().find(o => o.id === id); },
  update(id, patch) { const l = this.all(); const o = l.find(x => x.id === id); if (o) { Object.assign(o, patch); this.save(l); } return o; },
  setStatus(id, status) { const o = this.get(id); if (!o) return; const log = [...(o.log || []), { status, at: Date.now() }]; return this.update(id, { status, log }); }
};

const Stock = {
  key: 'dapursenja_soldout',
  get() { try { return JSON.parse(localStorage.getItem(this.key)) || {}; } catch { return {}; } },
  isOut(id) { return !!this.get()[id]; },
  toggle(id) { const s = this.get(); s[id] ? delete s[id] : s[id] = true; localStorage.setItem(this.key, JSON.stringify(s)); notifyTabs(this.key); document.dispatchEvent(new CustomEvent('stock:change')); }
};

/* Pesanan milik perangkat ini. Semua pesanan (termasuk punya orang lain) ada di Orders,
   jadi halaman "Pesanan saya" hanya menampilkan ID yang tercatat di sini. */
const ACTIVE_ST = ['baru', 'dimasak', 'siap'];
const MyOrders = {
  key: 'dapursenja_myorders',
  ids() { try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch { return []; } },
  set(ids) { localStorage.setItem(this.key, JSON.stringify(ids)); notifyTabs(this.key); document.dispatchEvent(new CustomEvent('myorders:change')); },
  add(id) { this.set([id, ...this.ids().filter(x => x !== id)]); },
  remove(id) { this.set(this.ids().filter(x => x !== id)); },
  has(id) { return this.ids().includes(id); },
  list() { const all = Orders.all(); return this.ids().map(id => all.find(o => o.id === id)).filter(Boolean).sort((a, b) => b.at - a.at); },
  active() { return this.list().filter(o => ACTIVE_ST.includes(o.status)); }
};
/* Data pemesan terakhir, supaya checkout berikutnya tidak perlu mengetik ulang */
const Profile = {
  key: 'dapursenja_me',
  get() { try { return JSON.parse(localStorage.getItem(this.key)) || null; } catch { return null; } },
  set(p) { localStorage.setItem(this.key, JSON.stringify(p)); },
  clear() { localStorage.removeItem(this.key); }
};
/* ===== Ulasan & rating =====
   Satu ulasan per pesanan: bintang per menu, tag cepat, dan komentar opsional. */
const Reviews = {
  key: 'dapursenja_reviews',
  all() { try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch { return []; } },
  save(list) { localStorage.setItem(this.key, JSON.stringify(list)); notifyTabs(this.key); document.dispatchEvent(new CustomEvent('reviews:change')); },
  /* Ulasan baru menggantikan ulasan lama untuk pesanan yang sama (ubah ulasan) */
  add(r) { this.save([r, ...this.all().filter(x => !r.orderId || x.orderId !== r.orderId)]); },
  byOrder(id) { return this.all().find(r => r.orderId === id); },
  forMenu(id) { return this.all().filter(r => r.items.some(i => i.id === id)).sort((a, b) => b.at - a.at); }
};
/* Pesanan yang pelanggannya memilih "Nanti saja", supaya pop up tidak muncul berulang */
const ReviewSkip = {
  key: 'dapursenja_review_skip',
  get() { try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch { return []; } },
  has(id) { return this.get().includes(id); },
  add(id) { localStorage.setItem(this.key, JSON.stringify([...new Set([...this.get(), id])])); }
};
const avgStars = r => r.items.reduce((a, i) => a + i.stars, 0) / (r.items.length || 1);
/* Rating menu = angka awal menu (dianggap 20 ulasan lama) digabung ulasan asli pelanggan */
const RATING_BASE = 20;
function menuRating(id) {
  const m = MENU.find(x => x.id === id); if (!m) return { avg: 0, n: 0 };
  const s = Reviews.all().flatMap(r => r.items.filter(i => i.id === id).map(i => i.stars));
  return { avg: (m.rating * RATING_BASE + s.reduce((a, b) => a + b, 0)) / (RATING_BASE + s.length), n: s.length };
}
const fmtRating = v => v.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
/* Kartu menu: "4,8 (3)"; detail menu (long): "4,8 (3 ulasan)" */
const ratingText = (id, long = false) => { const r = menuRating(id); return fmtRating(r.avg) + (r.n ? `<small class="r-n" title="${r.n} ulasan pelanggan">&nbsp;(${r.n}${long ? ' ulasan' : ''})</small>` : ''); };
/* Bintang statis, untuk ditampilkan (bukan input) */
const starsHTML = (v, label = true) => `<span class="stars" ${label ? `role="img" aria-label="${fmtRating(v)} dari 5 bintang"` : 'aria-hidden="true"'}>${[1, 2, 3, 4, 5].map(i => `<span class="${v >= i - .25 ? 'on' : v >= i - .75 ? 'half' : ''}">${icon('star')}</span>`).join('')}</span>`;
/* Nama di ulasan publik dipendekkan: "Uji Pelanggan" -> "Uji P." */
const shortName = n => { const p = String(n || 'Pelanggan').trim().split(/\s+/); return p[0] + (p[1] ? ' ' + p[1][0].toUpperCase() + '.' : ''); };
const TAGS_GOOD = ['Enak banget', 'Porsi pas', 'Masih hangat', 'Cepat', 'Kemasan rapi', 'Harga sesuai'];
const TAGS_BAD = ['Kurang hangat', 'Kurang bumbu', 'Porsi kecil', 'Terlalu lama', 'Kemasan bocor', 'Pesanan tidak sesuai'];

/* Beberapa ulasan contoh supaya detail menu tidak kosong (ditandai demo, ikut terhapus bersama data contoh) */
(function seedReviews() {
  if (localStorage.getItem('dapursenja_reviews_seeded')) return;
  localStorage.setItem('dapursenja_reviews_seeded', '1');
  const d = 86400000, now = Date.now();
  const demo = [
    ['Ayu W.', 1, [['m1', 5], ['d1', 5]], ['Enak banget', 'Masih hangat'], 'Ayam madunya juara, kopinya pas manisnya.'],
    ['Bima', 2, [['m2', 5]], ['Porsi pas'], 'Mie gorengnya wangi, bawang gorengnya banyak.'],
    ['Citra S.', 2, [['m3', 4], ['d3', 5]], ['Cepat'], 'Sambal taichannya nendang, es teh leci segar.'],
    ['Dimas', 3, [['s1', 5], ['c1', 4]], ['Kemasan rapi'], ''],
    ['Gita P.', 4, [['m6', 4]], ['Kurang hangat'], 'Kejunya banyak, cuma sampainya agak dingin.'],
    ['Hana', 5, [['d2', 5], ['s2', 5]], ['Enak banget', 'Harga sesuai'], 'Matcha-nya creamy, pancake pandannya lembut.'],
    ['Indra K.', 6, [['m1', 4], ['m5', 5]], ['Porsi pas'], 'Bakso uratnya besar-besar.']
  ];
  const list = demo.map(([name, ago, items, tags, text], k) => ({
    orderId: null, demo: true, at: now - ago * d - k * 3600000, name, outlet: 1 + (k % 4), tags, text,
    items: items.map(([id, stars]) => ({ id, name: MENU.find(m => m.id === id).name, stars }))
  }));
  localStorage.setItem(Reviews.key, JSON.stringify([...Reviews.all(), ...list]));
})();

/* Badge jumlah pesanan aktif di tombol "Pesanan saya" */
function syncOrdersBadge() {
  const n = MyOrders.active().length;
  document.querySelectorAll('.orders-badge').forEach(b => { b.textContent = n; b.classList.toggle('show', n > 0); });
  document.querySelectorAll('.orders-link').forEach(a => a.setAttribute('aria-label', n ? `Pesanan saya, ${n} sedang berjalan` : 'Pesanan saya'));
}
document.addEventListener('orders:change', syncOrdersBadge);
document.addEventListener('myorders:change', syncOrdersBadge);
document.addEventListener('DOMContentLoaded', syncOrdersBadge);

/* Perubahan dari tab lain (admin <-> pelanggan).
   Pakai event storage + BroadcastChannel + cek berkala, karena tidak semua browser mengirim event storage. */
const SYNC = { [Orders.key]: 'orders:change', [Stock.key]: 'stock:change', [Cart.key]: 'cart:change', [MyOrders.key]: 'myorders:change', [Reviews.key]: 'reviews:change' };
const lastRaw = {};
Object.keys(SYNC).forEach(k => lastRaw[k] = localStorage.getItem(k));
const bc = 'BroadcastChannel' in window ? new BroadcastChannel('dapursenja') : null;
function syncCheck(key) {
  const raw = localStorage.getItem(key);
  if (raw === lastRaw[key]) return;
  lastRaw[key] = raw;
  document.dispatchEvent(new CustomEvent(SYNC[key]));
}
function notifyTabs(key) { lastRaw[key] = localStorage.getItem(key); bc?.postMessage(key); }
addEventListener('storage', e => e.key in SYNC && syncCheck(e.key));
bc?.addEventListener('message', e => e.data in SYNC && syncCheck(e.data));
setInterval(() => Object.keys(SYNC).forEach(syncCheck), 2500);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
