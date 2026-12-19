/* ===== Pop up ulasan & rating (halaman pelanggan) =====
   Muncul sekali saat pesanan milik perangkat ini berstatus "selesai".
   "Nanti saja" = tidak muncul otomatis lagi; ulasan tetap bisa diberi dari Pesanan saya. */
(() => {
  const WORDS = ['', 'Kurang', 'Lumayan', 'Oke', 'Enak', 'Enak banget!'];
  const FRESH = 3 * 86400000; // hanya tawarkan otomatis untuk pesanan yang selesai ≤ 3 hari lalu
  const rv = { id: null, auto: false, stars: {}, tags: new Set(), opener: null, timer: null };
  const known = {};
  const q = id => document.getElementById(id);

  function mount() {
    if (q('rvOverlay')) return;
    document.body.insertAdjacentHTML('beforeend', `
      <div class="overlay rv-overlay" id="rvOverlay" aria-hidden="true">
        <div class="modal rv" role="dialog" aria-modal="true" aria-labelledby="rvTitle" aria-describedby="rvKicker">
          <div class="modal-head">
            <div><span class="rv-kicker" id="rvKicker"></span><h3 id="rvTitle">Gimana makanannya?</h3></div>
            <button class="close-btn" id="rvClose" aria-label="Tutup">${icon('x')}</button>
          </div>
          <div class="modal-body" id="rvBody"></div>
          <div class="modal-foot" id="rvFoot">
            <button class="btn btn-ghost" id="rvLater">Nanti saja</button>
            <button class="btn btn-primary" id="rvSend" disabled>Kirim ulasan</button>
          </div>
        </div>
      </div>`);
    const ov = q('rvOverlay');
    q('rvClose').addEventListener('click', () => close(true));
    q('rvLater').addEventListener('click', () => close(true));
    q('rvSend').addEventListener('click', send);
    ov.addEventListener('click', e => { if (e.target === ov) close(true); });
    ov.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.stopPropagation(); close(true); return; }
      if (e.key !== 'Tab') return; // fokus tetap di dalam pop up
      const f = [...ov.querySelectorAll('button:not([disabled]), textarea, input:checked, .rv-stars:not(.set) input:first-child')].filter(x => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    q('rvBody').addEventListener('change', e => {
      const t = e.target;
      if (t.name?.startsWith('rv-')) { rv.stars[t.name.slice(3)] = +t.value; paintAll(); }
    });
    q('rvBody').addEventListener('click', e => {
      const tag = e.target.closest('[data-tag]');
      if (tag) { const v = tag.dataset.tag; rv.tags.has(v) ? rv.tags.delete(v) : rv.tags.add(v); paintTags(); return; }
      if (e.target.closest('#rvSame')) { const v = Object.values(rv.stars)[0]; Orders.get(rv.id).items.forEach(i => rv.stars[i.id] = v); syncInputs(); paintAll(); }
    });
    // pratinjau bintang saat kursor lewat
    q('rvBody').addEventListener('mouseover', e => { const l = e.target.closest('.rv-stars label'); if (l) paintStars(l.closest('.rv-stars'), +l.dataset.v); });
    q('rvBody').addEventListener('mouseout', e => { const g = e.target.closest('.rv-stars'); if (g && !g.contains(e.relatedTarget)) paintStars(g); });
  }

  /* Item unik per menu (Es Kopi Besar & Reguler dinilai sekali) */
  const uniqItems = o => [...new Map(o.items.map(i => [i.id, i])).values()];

  function open(id, { auto = false } = {}) {
    const o = Orders.get(id); if (!o || o.status !== 'selesai') return;
    mount();
    const prev = Reviews.byOrder(id);
    Object.assign(rv, { id, auto, opener: document.activeElement, stars: {}, tags: new Set(prev?.tags || []) });
    prev?.items.forEach(i => rv.stars[i.id] = i.stars);
    const items = uniqItems(o);
    q('rvKicker').textContent = `${prev ? 'Ulasan untuk' : 'Pesanan selesai'} · ${o.id}`;
    q('rvTitle').textContent = prev ? 'Ubah ulasanmu' : items.length > 1 ? 'Gimana makanannya?' : `Gimana ${items[0].name}?`;
    q('rvFoot').hidden = false;
    q('rvLater').textContent = prev ? 'Batal' : 'Nanti saja';
    q('rvSend').textContent = prev ? 'Simpan ulasan' : 'Kirim ulasan';
    q('rvBody').innerHTML = `
      <div class="rv-items">${items.map(i => { const m = MENU.find(x => x.id === i.id); return `
        <div class="rv-item" role="radiogroup" aria-labelledby="rvn-${i.id}">
          <div class="rv-name"><span class="rv-thumb" style="background:${m?.bg || 'var(--cream)'}">${m ? photo(m) : ''}</span><span><b id="rvn-${i.id}">${esc(i.name)}</b><small class="rv-word" id="rvw-${i.id}" aria-live="polite">Ketuk bintang</small></span></div>
          <div class="rv-stars" data-item="${i.id}">${[1, 2, 3, 4, 5].map(v => `<input type="radio" id="rv-${i.id}-${v}" name="rv-${i.id}" value="${v}" ${rv.stars[i.id] === v ? 'checked' : ''}><label for="rv-${i.id}-${v}" data-v="${v}" title="${WORDS[v]}">${icon('star')}<span class="vh">${v} bintang, ${WORDS[v]}</span></label>`).join('')}</div>
        </div>`; }).join('')}</div>
      ${items.length > 1 ? `<button class="link-btn rv-same" id="rvSame" hidden>Samakan bintang untuk semua menu</button>` : ''}
      <div class="rv-more" id="rvMore" hidden>
        <div class="rv-tags" id="rvTags" role="group" aria-label="Pilih yang sesuai (opsional)"></div>
        <label class="vh" for="rvText">Ceritakan lebih lanjut</label>
        <textarea id="rvText" maxlength="200" rows="3" placeholder="Ceritakan lebih lanjut (opsional)">${esc(prev?.text || '')}</textarea>
        <p class="rv-note">${icon('check')}<span>Ditampilkan sebagai <b>${esc(shortName(o.name))}</b>, tanpa nomor WhatsApp.</span></p>
      </div>`;
    paintAll();
    const ov = q('rvOverlay');
    ov.classList.add('open'); ov.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => (q('rvBody').querySelector('input:checked') || q('rvBody').querySelector('.rv-stars input'))?.focus({ preventScroll: true }), 350);
  }

  function close(later) {
    const ov = q('rvOverlay'); if (!ov?.classList.contains('open')) return;
    clearTimeout(rv.timer);
    if (later && rv.auto && !Reviews.byOrder(rv.id)) { ReviewSkip.add(rv.id); toast('Oke, ulasan bisa diberi nanti dari Pesanan saya'); }
    ov.classList.remove('open'); ov.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.overlay.open')) document.body.style.overflow = '';
    if (rv.opener && document.contains(rv.opener)) rv.opener.focus({ preventScroll: true });
  }

  function paintStars(g, preview) {
    const v = preview ?? rv.stars[g.dataset.item] ?? 0;
    g.querySelectorAll('label').forEach(l => l.classList.toggle('on', +l.dataset.v <= v));
    g.classList.toggle('set', !!rv.stars[g.dataset.item]);
    const w = q('rvw-' + g.dataset.item); if (w) w.textContent = v ? WORDS[v] : 'Ketuk bintang';
  }
  function syncInputs() { Object.entries(rv.stars).forEach(([id, v]) => { const el = q(`rv-${id}-${v}`); if (el) el.checked = true; }); }
  function paintTags() {
    const vals = Object.values(rv.stars), avg = vals.reduce((a, b) => a + b, 0) / (vals.length || 1);
    const set = avg >= 4 ? TAGS_GOOD : TAGS_BAD;
    rv.tags.forEach(t => { if (!set.includes(t)) rv.tags.delete(t); });
    q('rvTags').innerHTML = `<span class="rv-q">${avg >= 4 ? 'Apa yang kamu suka?' : 'Apa yang perlu kami perbaiki?'}</span>` +
      set.map(t => `<button type="button" class="chip ${rv.tags.has(t) ? 'active' : ''}" data-tag="${t}" aria-pressed="${rv.tags.has(t)}">${t}</button>`).join('');
  }
  function paintAll() {
    document.querySelectorAll('#rvBody .rv-stars').forEach(g => paintStars(g));
    const n = Object.keys(rv.stars).length, total = document.querySelectorAll('#rvBody .rv-stars').length;
    q('rvMore').hidden = !n;
    if (q('rvSame')) q('rvSame').hidden = !(n === 1 && total > 1);
    q('rvSend').disabled = !n;
    if (n) paintTags();
  }

  function send() {
    const o = Orders.get(rv.id); if (!o) return;
    const items = uniqItems(o).filter(i => rv.stars[i.id]).map(i => ({ id: i.id, name: i.name, stars: rv.stars[i.id] }));
    if (!items.length) return;
    const edit = !!Reviews.byOrder(o.id);
    Reviews.add({ orderId: o.id, at: Date.now(), name: shortName(o.name), outlet: o.outlet, items, tags: [...rv.tags], text: q('rvText').value.trim() });
    const avg = avgStars({ items });
    q('rvFoot').hidden = true;
    q('rvBody').innerHTML = `<div class="rv-thanks">
      <div class="rv-burst">${starsHTML(avg, false)}</div>
      <h3>${edit ? 'Ulasan diperbarui' : 'Terima kasih!'}</h3>
      <p>${avg >= 4 ? 'Senang kamu suka. Sampai jumpa di pesanan berikutnya!' : 'Maaf belum sesuai harapan. Masukanmu langsung diteruskan ke dapur.'}</p></div>`;
    rv.auto = false;
    rv.timer = setTimeout(() => close(false), 2400);
  }

  /* Pesanan selesai terbaru yang belum dinilai dan belum dilewati */
  function candidate() {
    return MyOrders.list().find(o => o.status === 'selesai' && !Reviews.byOrder(o.id) && !ReviewSkip.has(o.id)
      && Date.now() - ((o.log || []).filter(l => l.status === 'selesai').pop()?.at || o.at) < FRESH);
  }
  /* Jangan menyela saat detail menu terbuka; coba lagi sebentar kemudian */
  function offer(delay) {
    setTimeout(function tryOpen() {
      const o = candidate(); if (!o || q('rvOverlay')?.classList.contains('open')) return;
      if (document.querySelector('.dish-overlay.open')) { setTimeout(tryOpen, 2000); return; }
      open(o.id, { auto: true });
    }, delay);
  }

  document.addEventListener('DOMContentLoaded', () => {
    MyOrders.list().forEach(o => known[o.id] = o.status);
    offer(1400);
  });
  document.addEventListener('orders:change', () => {
    let fresh = false;
    MyOrders.list().forEach(o => { if (known[o.id] && known[o.id] !== 'selesai' && o.status === 'selesai') fresh = true; known[o.id] = o.status; });
    if (fresh) offer(900);
  });
  document.addEventListener('myorders:change', () => MyOrders.list().forEach(o => known[o.id] ??= o.status));

  window.openReview = id => open(id);
})();
