# Dapur Senja · Web Restoran

Website e-commerce restoran bertema pastel dan kuning ringan, dibuat dengan HTML, CSS, dan JavaScript murni (tanpa framework).

## Fitur

**Beranda (`index.html`)**
- Menu best seller dengan ranking dan jumlah terjual
- Diskon dan event harian yang berganti otomatis tiap hari, dengan kode promo dan hitung mundur
- Lokasi gerai dengan status buka/tutup sesuai jam, peta ilustrasi, dan tombol petunjuk arah

**Pesan (`pesan.html`)**
- Menu dengan filter kategori dan pencarian
- Detail menu & varian (level pedas, ukuran, manis, es, tambahan, catatan untuk dapur). Semua pilihan punya default, jadi tombol `+` tetap langsung menambah tanpa popup. Detail baru terbuka kalau foto/nama diketuk, atau lewat "Atur"/"Ubah". Di HP muncul sebagai bottom sheet yang bisa digeser ke bawah untuk menutup.
- Keranjang (tersimpan di `localStorage`), kode promo, pajak dan layanan 10%
- Konfirmasi: ambil di gerai atau diantar, dengan validasi form
- Pembayaran: **QRIS** atau **transfer bank** (virtual account)
- Halaman sukses dengan status pesanan yang diperbarui langsung dari admin
- Data pemesan (nama, WhatsApp, alamat) diisi otomatis dari pesanan terakhir di perangkat yang sama

**Pesanan saya (`pesanan.html`)**
- Pesanan yang sedang berjalan: pelacak status (Dibayar → Dimasak → Siap/Diantar → Selesai) lengkap dengan jam tiap tahap, perkiraan waktu siap/tiba, dan notifikasi saat dapur mengubah status
- Riwayat pesanan (filter selesai / dibatalkan), rincian biaya, dan tombol **Pesan lagi** yang memasukkan item yang sama (beserta variannya) ke keranjang
- Pesanan bisa dibatalkan sendiri selama belum dimasak
- Lacak pesanan dari perangkat lain dengan nomor pesanan + 4 digit terakhir nomor WhatsApp
- Hanya menampilkan pesanan milik perangkat ini, dan riwayatnya bisa dihapus dari perangkat

**Ulasan & rating (`review.js`)**
- Begitu pesanan selesai, muncul pop up rating: bintang 1–5 per menu, tag cepat (yang disuka / yang perlu diperbaiki, menyesuaikan bintang), dan komentar opsional
- Muncul sekali saja. "Nanti saja" berarti tidak muncul otomatis lagi, dan ulasan tetap bisa diberi atau diubah dari Pesanan saya
- Nama di ulasan dipendekkan (misal "Ayu W."), tanpa nomor WhatsApp
- Rating menu di beranda dan halaman pesan ikut berubah dari ulasan asli, dan detail menu menampilkan ulasan terbaru

**Admin (`admin.html`)**
- Masuk dengan PIN demo `1234` (hanya untuk demo, bukan pengamanan sungguhan)
- Ringkasan: pendapatan, jumlah pesanan, rata-rata, pesanan aktif, grafik pendapatan per hari/jam, menu terlaris, metode pembayaran
- Papan pesanan (Baru → Dimasak → Siap/diantar → Selesai), detail pesanan, dan pembatalan
- Riwayat pesanan: semua pesanan dikelompokkan per tanggal, pencarian langsung (ID, nama, nomor WA, menu, gerai), filter status dan periode, urutkan, dan unduh CSV. Pintasan `/` atau `Ctrl+K`
- Ulasan: rata-rata rating, persentase pelanggan puas, sebaran bintang, rating per menu (dengan tag yang paling sering disebut), dan daftar ulasan yang bisa difilter. Ulasan ≤ 3 bintang ditandai "Perlu perhatian" dengan badge di sidebar
- Menu & stok: tandai menu habis, pelanggan langsung tidak bisa memesannya
- Tersambung langsung dengan halaman pesan: pesanan baru muncul dengan notifikasi, dan status yang diubah admin langsung terlihat oleh pelanggan
- Berisi data contoh (simulasi) supaya grafik terisi, bisa dihapus dari dashboard

Semua data disimpan di `localStorage` browser, jadi admin dan pelanggan harus dibuka di browser yang sama.

**Animasi:** reveal saat scroll, judul per kata, menu "terbang" ke keranjang, transisi langkah checkout, confetti, dan lainnya. Semua animasi otomatis mati kalau `prefers-reduced-motion` aktif.

> Ini website demo. Restoran, gerai, kode QR, dan nomor VA semuanya fiktif, jadi tidak ada transaksi sungguhan.

## Menjalankan

```bash
python -m http.server 5220
```

Lalu buka `http://localhost:5220`.

## Struktur

| File | Isi |
|---|---|
| `index.html`, `home.js` | Halaman beranda |
| `pesan.html`, `pesan.js` | Menu, keranjang, checkout |
| `pesanan.html`, `pesanan.js`, `pesanan.css` | Pesanan saya: lacak status, riwayat, pesan lagi |
| `review.js` | Pop up ulasan & rating (dipakai di semua halaman pelanggan) |
| `admin.html`, `admin.js`, `admin.css` | Dashboard admin |
| `shared.js` | Data menu, gerai, event, keranjang, pesanan, stok, ikon |
| `photos.js` | Daftar foto beserta kredit dan lisensinya |
| `style.css` | Tema warna, animasi, responsive |
| `img/` | Foto menu |

## Kredit foto

Semua foto menu berasal dari [Wikimedia Commons](https://commons.wikimedia.org) dengan lisensi CC BY, CC BY-SA, atau CC0. Nama fotografer, judul foto, lisensi, dan tautan sumbernya tercantum di `photos.js` dan di bagian **Kredit foto** di footer website. Foto tetap mengikuti lisensi aslinya masing-masing.
