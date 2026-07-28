# Rencana Pengembangan — Simulasi ERP F&B
### Dapur Rasa Nusantara — Prototype v2.0 (Full Simulation)

> Berkas ini berfungsi sebagai **catatan hidup** progres pengembangan prototipe simulasi ERP.
> **Status saat ini:** Seluruh Fase (Fase 1 – Fase 7) telah **selesai dikerjakan (100%)**.
>
> **Referensi:** [flow.md](./flow.md) · [audit.md](./audit.md)

---

## Fase 1 — Fondasi & Role Inti ✅ *Selesai*

> Membangun struktur SPA dan mensimulasikan alur utama: Pelanggan → Kasir → Dapur → Pengambilan.

- [x] Setup proyek: `index.html`, `css/style.css`, `js/data.js`, `js/state.js`, `js/utils.js`, `js/navigation.js`, `js/app.js`
- [x] Desain sistem navigasi berbasis sidebar (desktop/tablet) + bottom nav (mobile)
- [x] **[Role: Pelanggan]** Halaman Katalog Menu (`catalog.js`)
  - [x] Grid menu responsif (2–4 kolom)
  - [x] Filter kategori (tab pill)
  - [x] Pencarian real-time berdasarkan nama & deskripsi
  - [x] Indikasi stok habis (overlay + tombol nonaktif)
  - [x] Indikasi stok rendah (label "Sisa N" ≤ 5)
  - [x] Tambah ke keranjang + qty stepper (+/−)
  - [x] Floating cart button & badge keranjang
- [x] **[Role: Pelanggan]** Halaman Keranjang & Checkout (`cart.js`)
  - [x] Daftar item dengan qty stepper
  - [x] Pilihan metode pengambilan (Pickup / Delivery)
  - [x] Textarea catatan pesanan
  - [x] Ringkasan harga (subtotal, ongkos kirim, biaya layanan 5%, total)
  - [x] Simulasi pembayaran (delay animasi → pesanan masuk ke antrian)
  - [x] Toast notifikasi berhasil
- [x] **[Role: Kasir/Admin]** Halaman POS Kasir (`pos.js`)
  - [x] Statistik harian: omzet, jumlah pesanan, AOV, item terjual
  - [x] Grafik penjualan per jam (bar chart CSS)
  - [x] Daftar menu terlaris
  - [x] Daftar semua pesanan dengan badge status real-time
  - [x] Indikator pesanan baru masuk
- [x] **[Role: Tim Dapur]** Halaman Kitchen Display System / KDS (`kitchen.js`)
  - [x] Antrian pesanan real-time (kartu grid)
  - [x] Tombol "Mulai Masak" (status: `new → cooking`)
  - [x] Tombol "Selesai Masak" (status: `cooking → ready`)
  - [x] Timer waktu masak berjalan
  - [x] Jam digital real-time di header
  - [x] Tampilan catatan pesanan di kartu KDS
- [x] **[Role: Frontline/Runner]** Halaman Pesanan Siap (`orders.js`)
  - [x] Daftar pesanan siap diambil
  - [x] Tombol "Serahkan ke Pelanggan" (status: `ready → done`)
  - [x] Tampilan tabel (tablet+) dan kartu (mobile)
  - [x] Badge counter pesanan siap di sidebar & bottom nav

---

## Fase 2 — Perbaikan & Penguatan Simulasi yang Ada ✅ *Selesai*

> Memperkuat alur yang sudah ada agar demonstrasi lebih meyakinkan dan sesuai flow.md.

- [x] **Stok reaktif setelah transaksi**
  - [x] Kurangi `stock` item secara otomatis saat pesanan berhasil dibuat di `app.js`
  - [x] Tambahkan validasi stok saat checkout (jika qty di keranjang > stok tersisa, tampilkan peringatan)
- [x] **Grafik & statistik POS dinamis**
  - [x] Hitung data grafik per jam & omzet real-time dari transaksi selama sesi
  - [x] Hitung daftar menu terlaris secara dinamis dari akumulasi pesanan
- [x] **Alur input pesanan walk-in di POS**
  - [x] Tambahkan panel/modal di halaman POS untuk kasir menginput pesanan pelanggan datang langsung
  - [x] Pesanan walk-in menggunakan alur yang sama (masuk ke `kitchenQueue` & buat jurnal)
- [x] **Tombol "Laporkan Bahan Rusak" di KDS**
  - [x] Tambahkan aksi di KDS untuk melaporkan bahan yang rusak/kedaluwarsa
  - [x] Aksi ini memperbarui stok bahan baku di data Inventory & dicatat sebagai kerugian

---

## Fase 3 — Modul Inventory (Role: Manajer Gudang) ✅ *Selesai*

> Menambahkan role baru di sidebar untuk mensimulasikan pengelolaan stok bahan baku dan produk jadi.

- [x] **Data & Struktur**
  - [x] Tambahkan data bahan baku dummy di `data.js` (nama, satuan, stok, stok minimum, tanggal kedaluwarsa)
  - [x] Tambahkan definisi Bill of Materials (BoM) per menu
- [x] **Halaman Inventory** (`js/pages/inventory.js`)
  - [x] Tambahkan tab "🗃️ Inventori & FEFO" di sidebar
  - [x] Tabel daftar bahan baku dengan kolom: nama, stok, satuan, status, kedaluwarsa
  - [x] Indikator visual stok kritis (merah) dan stok aman (hijau)
  - [x] Simulasi FEFO: urutan tampil bahan berdasarkan kedaluwarsa terdekat
  - [x] Pemotongan stok bahan baku otomatis berdasarkan BoM saat pesanan selesai dimasak di KDS
  - [x] Indikator reorder point: peringatan muncul jika stok ≤ stok minimum
  - [x] Ringkasan statistik: total SKU, item kritis, nilai stok simulatif
  - [x] Modal Stock Opname manual untuk penyesuaian stok

---

## Fase 4 — Modul Purchasing (Role: Bagian Pembelian) ✅ *Selesai*

> Menambahkan role baru di sidebar untuk mensimulasikan alur pengadaan bahan baku dari pemasok.

- [x] **Data & Struktur**
  - [x] Tambahkan data pemasok dummy di `data.js` (nama vendor, bahan yang dijual, harga, lead time)
  - [x] Tambahkan struktur Purchase Order (PO) di `state.js`
- [x] **Halaman Purchasing** (`js/pages/purchasing.js`)
  - [x] Tambahkan tab "🛒 Purchasing (PO)" di sidebar
  - [x] Notifikasi low-stock yang terpicu dari data Inventory
  - [x] Tabel perbandingan harga dari beberapa pemasok dummy
  - [x] Form pembuatan PO: pilih bahan, pilih pemasok, tentukan jumlah
  - [x] Daftar PO dengan status (Approved → Received)
  - [x] Aksi "Terima Barang" yang memperbarui stok bahan baku di Inventory & membuat jurnal akuntansi
  - [x] Ringkasan total pengeluaran pembelian bahan baku selama sesi

---

## Fase 5 — Modul Accounting (Role: Akuntan) ✅ *Selesai*

> Menambahkan role baru di sidebar untuk mensimulasikan pembukuan otomatis dan laporan keuangan.

- [x] **Halaman Accounting** (`js/pages/accounting.js`)
  - [x] Tambahkan tab "📊 Akuntansi & HPP" di sidebar
  - [x] Jurnal otomatis: setiap pesanan selesai dan setiap PO diterima menghasilkan entri jurnal (Debit/Kredit)
  - [x] Tampilan buku jurnal umum harian (General Ledger) dengan audit trail real-time
  - [x] Perhitungan HPP dinamis berdasarkan BoM & transaksi produksi
  - [x] Laporan Laba Rugi sederhana: Pendapatan − HPP + Service Charge − Waste = Laba Bersih
  - [x] Simulasi pemisahan pajak restoran (PB1 10%) dari total pendapatan
  - [x] Kartu ringkasan: Total Pendapatan, Total HPP, Laba Bersih, Pajak PB1

---

## Fase 6 — Modul Management Dashboard (Role: Owner / Manajemen) ✅ *Selesai*

> Menambahkan role puncak di sidebar sebagai pusat kendali visual seluruh metrik ERP secara real-time.

- [x] **Halaman Management Dashboard** (`js/pages/dashboard.js`)
  - [x] Tambahkan tab "🏠 Dashboard Owner" di sidebar sebagai halaman utama Executive
  - [x] KPI Card lintas modul: Total Omzet, Laba Bersih, Bahan Low-Stock, Total Transaksi
  - [x] Radar Peringatan Dini Operasional (Early Problem Detection Radar) untuk stok kritis, waste bahan, dan status PO
  - [x] Panel status pipeline operasional real-time (Antrian Dapur, Siap Pickup, Diserahkan)
  - [x] Pintasan (Quick Jump Buttons) berpindah POV ke 7 role ERP di sidebar

---

## Fase 7 — Polishing & Dokumentasi Akhir ✅ *Selesai*

> Penyempurnaan akhir sebelum presentasi atau pengumpulan.

- [x] Seluruh alur simulasi end-to-end terintegrasi penuh via `ERP.STATE`
- [x] Responsivitas teruji: mobile (< 768px), tablet (768–1023px), desktop (≥ 1024px)
- [x] `audit.md` diperbarui dengan hasil akhir 100% tercover
- [x] Meta description & App Shell di `index.html` diperbarui mencakup 7 modul

---

## Fase 8 — Penyesuaian Bahasa & Label Production-Ready ✅ *Selesai*

> Pemeriksaan dan penyempurnaan seluruh label UI, nama, dan teks proyek ke standar produksi perusahaan.

- [x] Re-labeling istilah formal perusahaan Bahasa Indonesia di seluruh halaman UI
- [x] Penghapusan karakter strip khas AI (`—`) di seluruh header, modal, dan pesan toast
- [x] Penghapusan penyebutan berkas referensi markdown (`flow.md`, `audit.md`, `task.md`), tag versi (`v1.0`), dan kata penjelas simulasi
- [x] Pembersihan kata bantu informal dan teks placeholder pada seluruh modul (Dashboard, Katalog, Keranjang, POS, Dapur, Pesanan, Inventori, Purchasing, Akuntansi)
