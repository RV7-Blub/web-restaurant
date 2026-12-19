/* ===== Halaman utama ===== */
document.addEventListener('DOMContentLoaded', () => {
  splitWords(document.getElementById('heroTitle'));

  // Hero plate
  document.getElementById('heroPlate').innerHTML = photo(MENU[0], 'eager');

  // Marquee
  const words = ['Nasi Ayam Madu Butter', 'Es Kopi Susu Pisang', 'Sate Taichan Lemon', 'Pudding Mangga Kelapa', 'Bayar pakai QRIS', 'Promo setiap hari'];
  const row = words.map(w => `<span>${w}</span>`).join('');
  document.getElementById('marquee').innerHTML = row + row;

  // Best seller
  const best = MENU.filter(m => m.best).sort((a, b) => a.best - b.best);
  document.getElementById('bestGrid').innerHTML = best.map((m, i) => `
    <article class="food-card reveal" style="--d:${i * 0.08}s">
      <span class="tag">${icon('flame')} ${m.sold.toLocaleString('id-ID')} terjual</span>
      <span class="rank">#${m.best}</span>
      <a class="art-btn" href="pesan.html#menu-${m.id}" aria-label="Lihat detail ${m.name}"><div class="food-art" style="background:${m.bg}">${photo(m)}</div></a>
      <div class="food-body">
        <span class="rating">${icon('star')} ${ratingText(m.id)} · ${m.cat}</span>
        <h3>${m.name}</h3>
        <p>${m.desc}</p>
        <div class="food-meta">
          <span class="price">${rupiah(m.price)}</span>
          <button class="add-btn" data-add="${m.id}" aria-label="Tambah ${m.name} ke keranjang">${icon('plus')}</button>
        </div>
      </div>
    </article>`).join('');
  document.getElementById('bestGrid').addEventListener('click', e => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    const item = MENU.find(m => m.id === b.dataset.add);
    flyToCart(b, item);
    Cart.add(item.id);
    toast(`${item.name} masuk keranjang`);
  });

  // Event hari ini
  const ev = todayEvent();
  const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  document.getElementById('promoHeading').textContent = `Promo spesial hari ${dayNames[new Date().getDay()]}`;
  document.getElementById('evTitle').textContent = ev.title;
  document.getElementById('evDesc').textContent = ev.desc;
  document.getElementById('evCode').textContent = ev.code;
  document.getElementById('evOff').textContent = ev.off;
  document.getElementById('copyCode').addEventListener('click', () => {
    navigator.clipboard?.writeText(ev.code).catch(() => {});
    toast(`Kode ${ev.code} disalin, pakai di keranjang`);
  });
  document.getElementById('week').innerHTML = EVENTS.map((e, i) =>
    `<span class="week-day ${i === new Date().getDay() ? 'today' : ''}" title="${e.title}">${e.day} · ${e.off}</span>`).join('');

  // Countdown ke tengah malam
  const tick = () => {
    const now = new Date(), end = new Date(now); end.setHours(24, 0, 0, 0);
    let s = Math.max(0, Math.floor((end - now) / 1000));
    document.getElementById('cdH').textContent = pad(Math.floor(s / 3600));
    document.getElementById('cdM').textContent = pad(Math.floor(s % 3600 / 60));
    document.getElementById('cdS').textContent = pad(s % 60);
  };
  tick(); setInterval(tick, 1000);

  // Gerai + peta
  const list = document.getElementById('outletList'), map = document.getElementById('mapCard');
  list.innerHTML = OUTLETS.map((o, i) => `
    <div class="outlet reveal" style="--d:${i * 0.08}s" data-outlet="${o.id}" role="button" tabindex="0" aria-label="Tampilkan ${o.name} di peta">
      <span class="outlet-num" style="background:${o.color}">${o.id}</span>
      <div>
        <h4>${o.name}</h4>
        <p>${o.addr} · ${pad(o.hours[0])}.00–${pad(o.hours[1])}.00</p>
        <span class="status ${isOpen(o) ? 'open' : 'closed'}">${isOpen(o) ? 'Buka sekarang' : 'Sedang tutup'}</span>
      </div>
      <a class="outlet-link" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.addr)}" target="_blank" rel="noopener" aria-label="Petunjuk arah ke ${o.name}">${icon('route')}</a>
    </div>`).join('');
  map.insertAdjacentHTML('beforeend', OUTLETS.map(o =>
    `<button class="pin" data-pin="${o.id}" style="left:${o.x}%;top:${o.y}%" aria-label="${o.name}"><div class="pin-body"><span>${o.id}</span></div></button>`).join(''));
  const select = id => {
    document.querySelectorAll('[data-outlet]').forEach(el => el.classList.toggle('active', +el.dataset.outlet === id));
    document.querySelectorAll('[data-pin]').forEach(el => el.classList.toggle('active', +el.dataset.pin === id));
  };
  list.addEventListener('click', e => { if (e.target.closest('a')) return; const o = e.target.closest('[data-outlet]'); if (o) select(+o.dataset.outlet); });
  list.addEventListener('keydown', e => { const o = e.target.closest('[data-outlet]'); if (o && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(+o.dataset.outlet); } });
  map.addEventListener('click', e => { const p = e.target.closest('[data-pin]'); if (p) select(+p.dataset.pin); });
  select(1);

  // Hitung angka statistik
  const counters = document.querySelectorAll('[data-count]');
  const run = el => {
    const target = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
    if (REDUCED) { el.textContent = target.toLocaleString('id-ID', { minimumFractionDigits: dec }) + suf; return; }
    const t0 = performance.now(), dur = 1600;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), v = target * (1 - Math.pow(1 - p, 3));
      el.textContent = v.toLocaleString('id-ID', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }));
  counters.forEach(c => io.observe(c));

  initReveal();
});
