# EngineAI Web
Sistem Informasi Manajemen Bengkel & Rekomendasi Servis Berbasis AI.

## Struktur
- index.html  : kerangka halaman
- style.css   : tampilan
- app.js      : halaman inti (beranda, booking, antrean, diagnosis, riwayat)
- qr.js       : generator QR Code & payload QRIS EMVCo (tanpa dependensi eksternal)
- products.js : katalog produk, modal detail foto produk, & keranjang
- payment.js  : checkout & pembayaran (QRIS, E-Wallet, Virtual Account, Retail, COD)
- auth.js     : login pelanggan/admin, penyimpanan data, kelola foto, dashboard admin
- foto/       : 12 foto produk studio (800x800 px .jpg)

## Akun demo
- Admin     : username `admin`   / kata sandi `admin123`  (segera ganti di Dashboard)
- Pelanggan : HP `081234567890`  / kata sandi `demo123`   (atau daftar akun baru)

## Peran
- Tamu       : lihat beranda, produk, diagnosis AI. Booking dan pesan produk perlu masuk.
- Pelanggan  : booking, pesan produk, riwayat servis, halaman Akun (status booking & pesanan).
- Admin      : Dashboard, Antrean, Pesanan, Kelola produk (harga/stok/tambah/hapus), Pelanggan.

## Penting (keamanan)
Situs ini statis: akun, pesanan, dan stok disimpan di browser (localStorage) dan kata sandi di-hash SHA-256.
Ini cocok untuk demo/prototipe, tetapi BELUM aman untuk produksi: data tidak dibagi antarperangkat dan
orang yang paham teknis bisa mengubah data di browser mereka sendiri. Untuk dipakai sungguhan, hubungkan ke
backend (Supabase/Firebase) agar login dan data dikelola di server.

## Cara menjalankan
Buka index.html di browser, atau unggah folder ke Netlify / Vercel / GitHub Pages.
