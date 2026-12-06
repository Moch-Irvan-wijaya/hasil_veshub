# VES Hub - Frontend

Frontend website UKM Veteran Esport (VES). README ini adalah panduan handoff untuk melanjutkan project mulai Tahap 5 sampai selesai. Tahap 1-4 ditandai selesai berdasarkan progres Adit.

> Penting: beberapa halaman dan dashboard sudah tersedia sebagai UI, tetapi belum berarti fitur bisnisnya berfungsi penuh. Bagian "Kondisi project saat ini" mencatat mana yang masih berupa placeholder atau data contoh.

## Ringkasan project

| Target | Tahap | Penanggung jawab pada rencana | Status |
| --- | --- | --- | --- |
| 28/11/2026 | Persiapan project | Adit | Selesai |
| 29/11/2026 | Struktur dan layout | Adit | Selesai |
| 30/11/2026 | Halaman publik | Adit | Selesai |
| 01/12/2026 | Autentikasi | Adit | Selesai |
| 02/12/2026 | Fitur utama | Shine | Berikutnya |
| 03/12/2026 | Testing API dan tampilan | Tim | Belum dimulai |
| 04/12/2026 | Integrasi frontend | Tim | Belum dimulai |

Target tanggal mengikuti rencana tim; sesuaikan jika jadwal berubah.

## Teknologi

- React 19 dan Vite
- React Router untuk navigasi
- Axios untuk request HTTP
- Bootstrap 5 dan CSS custom
- Lucide React untuk ikon

## Mulai menjalankan project

Persyaratan: Node.js dan npm sudah terpasang.

```bash
npm install
npm run dev
```

Vite akan menampilkan alamat lokal di terminal (umumnya `http://localhost:5173`).

Periksa build produksi dengan:

```bash
npm run build
```

## Konfigurasi API

Salin `.env.example` menjadi `.env`, lalu sesuaikan dengan backend lokal:

```env
VITE_API_URL=http://localhost:8000/api
VITE_AUTH_LOGIN_PATH=/auth/login
VITE_AUTH_REGISTER_PATH=/auth/register
```

Konfigurasi API ada di `src/services/api.js`; path login dan registrasi dibaca di `src/services/auth.js`. Jangan commit file `.env` atau kredensial.

## Struktur folder

```text
src/
  app.jsx                 Definisi route aplikasi dan role guard
  main.jsx                Entry point React, Router, Bootstrap, CSS
  index.css               Styling global dan komponen
  components/
    common/               Navbar, footer, form field, tabel, badge, pagination
    public/               Hero dan kartu produk
  data/
    dummyData.js          Data contoh produk, berita, dan event
  layouts/
    PublicLayout.jsx      Layout halaman publik
    DashboardLayout.jsx  Layout sidebar anggota/admin
  pages/
    auth/                 Login dan registrasi
    dashboard/            Halaman dashboard anggota/admin
    public/               Halaman publik dan detail
  services/
    api.js                Axios instance dan Bearer token interceptor
    auth.js               Login, registrasi, session, logout
```

## Yang sudah dibuat pada Tahap 1-4

- Setup React dengan Vite, dependensi, dan struktur folder.
- Layout publik dan dashboard anggota/admin.
- Komponen reusable seperti navbar, footer, form field, tabel, status badge, dan product card.
- Routing untuk halaman publik, autentikasi, dan dashboard berdasarkan role.
- Halaman beranda, tentang, divisi, daftar/detail berita, daftar/detail agenda, katalog/detail merchandise, pemesanan, cek pesanan, dan pendaftaran peserta.
- Registrasi dengan validasi email kampus, password minimal, dan konfirmasi password.
- Login/logout, penyimpanan token/user di localStorage, dan route guard `member`/`admin`.
- Axios menggunakan base URL dari environment dan menambahkan Bearer token jika tersedia.
- Data contoh produk, berita, dan event.
- Produk jersey dan T-Shirt memiliki opsi ukuran pada detail produk.

## Kondisi project saat ini

Gunakan daftar ini sebelum mulai supaya tidak mengulang pekerjaan yang sudah ada:

| Area | Kondisi sekarang | Yang perlu dilakukan |
| --- | --- | --- |
| Login/registrasi | Sudah memanggil endpoint auth melalui Axios. | Pastikan kontrak backend dan role/status sesuai. |
| Route guard | Ada di `src/app.jsx`. | Tetap lakukan otorisasi di backend; guard frontend hanya untuk UX. |
| Data produk/berita/event | Mayoritas berasal dari `src/data/dummyData.js`. | Ganti sumber data ke API pada Tahap 7. |
| Pilih ukuran produk | Ukuran apparel dapat dipilih pada halaman detail dan pilihan disimpan sementara. | Teruskan produk dan ukuran ke form pemesanan Tahap 5. |
| Form pemesanan | `src/pages/public/OrderPage.jsx` saat ini hanya berisi informasi dan tautan. | Buat form pesanan yang benar-benar dapat dikirim. |
| Cek pesanan | `src/pages/public/OrderCheckPage.jsx` memiliki input kode, tetapi hasilnya masih placeholder. | Tampilkan detail/status pesanan dari layanan pesanan. |
| Pendaftaran peserta | `src/pages/public/ParticipantPage.jsx` masih berupa halaman informasi/tautan. | Buat form pendaftaran event. |
| Dashboard anggota | Statistik, event, dan riwayat pesanan masih data contoh; profil disimpan di localStorage. | Lengkapi fitur dan hubungkan ke API pada Tahap 7. |
| Dashboard admin | Statistik dan daftar pesanan/event masih data contoh; keanggotaan membaca localStorage. | Lengkapi validasi dan CRUD, lalu hubungkan ke API. |

## Panduan kerja Tahap 5 - Fitur utama

Target rencana: **02/12/2026** · Penanggung jawab: **Shine**

### Sebelum mulai

- [ ] Jalankan `npm run dev`, buka aplikasi, dan cek halaman yang sudah ada.
- [ ] Sinkronkan dengan tim backend: bentuk request/response, path endpoint, status, dan aturan validasi. Jangan menebak kontrak API.
- [ ] Tentukan apakah pesanan pengunjung bisa dibuat tanpa login, sesuai rencana fitur.
- [ ] Sepakati cara menghitung diskon anggota, total harga, kapasitas event, dan siapa yang boleh mengubah status.
- [ ] Sepakati format serta batas ukuran/jenis file bukti bayar dengan backend.
- [ ] Gunakan komponen dan pola CSS yang sudah ada; jangan membuat ulang layout/routing yang sudah berfungsi.

### 5.1 Pengunjung - pemesanan merchandise

File awal: `src/pages/public/OrderPage.jsx`, `src/pages/public/ProductDetailPage.jsx`, `src/data/dummyData.js`.

- [ ] Dari detail produk, teruskan produk dan ukuran yang dipilih ke form pemesanan.
- [ ] Jika produk tidak punya ukuran, jangan tampilkan pilihan size.
- [ ] Buat form data pemesan: nama, nomor HP, dan email.
- [ ] Tampilkan produk, ukuran (jika ada), jumlah, harga, serta total sebelum dikirim.
- [ ] Validasi field wajib, format email, nomor HP, jumlah positif, dan stok.
- [ ] Tampilkan state memuat, error, sukses, dan pencegahan submit berulang.
- [ ] Setelah pesanan berhasil, tampilkan kode pesanan yang dikembalikan server.
- [ ] Pastikan reload atau navigasi tidak membuat pesanan ganda.

**Kriteria selesai:** pengunjung dapat memilih produk/size, mengisi identitas, mengirim pesanan, dan menerima kode pesanan dengan feedback yang jelas. Aturan final tetap mengikuti kontrak backend.

### 5.2 Pengunjung - bukti pembayaran dan cek pesanan

File awal: `src/pages/public/OrderCheckPage.jsx`; tambahkan komponen/service seperlunya.

- [ ] Cari pesanan menggunakan kode pesanan sesuai alur yang disepakati.
- [ ] Tampilkan ringkasan pesanan dan status terkini, bukan pesan placeholder.
- [ ] Sediakan upload bukti bayar untuk pesanan yang memenuhi syarat.
- [ ] Sediakan upload ulang jika bukti ditolak/perlu diperbaiki.
- [ ] Tampilkan nama file/hasil upload, state progress, error, dan konfirmasi sukses.
- [ ] Validasi tipe dan ukuran file sesuai ketentuan backend.
- [ ] Jangan menyimpan file bukti bayar sebagai base64 atau data bisnis permanen di localStorage.

**Kriteria selesai:** kode valid menampilkan pesanan yang tepat; kode tidak valid memberi pesan yang aman; upload dan upload ulang mengikuti status pesanan.

### 5.3 Pengunjung - pendaftaran peserta event

File awal: `src/pages/public/ParticipantPage.jsx`, `src/pages/public/EventPage.jsx`, `src/pages/public/EventDetailPage.jsx`.

- [ ] Pilih event yang masih menerima pendaftaran.
- [ ] Tampilkan jadwal, lokasi, deadline, kapasitas, dan status event.
- [ ] Buat form peserta mengikuti field yang disepakati dengan backend.
- [ ] Validasi field wajib, deadline, kapasitas, dan pendaftaran duplikat.
- [ ] Tampilkan konfirmasi pendaftaran dan kode/referensi bila disediakan backend.
- [ ] Beri pesan yang jelas jika event tutup atau kapasitas penuh.

**Kriteria selesai:** pengunjung dapat mendaftar ke event yang valid dan mendapat konfirmasi; event tutup/penuh tidak dapat didaftarkan.

### 5.4 Anggota

File awal: `src/pages/dashboard/MemberPages.jsx`, `src/layouts/DashboardLayout.jsx`.

- [ ] Lengkapi dashboard dengan data pesanan, event, dan status akun yang benar.
- [ ] Simpan perubahan profil melalui layanan yang sesuai; localStorage bukan sumber data permanen.
- [ ] Sediakan pemesanan merchandise anggota dengan harga/diskon yang ditentukan backend.
- [ ] Tampilkan riwayat pesanan milik anggota yang sedang login.
- [ ] Sediakan pendaftaran sebagai panitia event jika event menerima panitia.
- [ ] Tampilkan riwayat kepanitiaan anggota.
- [ ] Tampilkan empty state jika belum ada pesanan/event/riwayat.
- [ ] Pastikan anggota hanya dapat membaca atau mengubah datanya sendiri.

**Kriteria selesai:** semua data anggota sesuai sesi login, dan tidak ada data contoh yang terlihat sebagai data nyata.

### 5.5 Admin

File awal: `src/pages/dashboard/AdminPages.jsx`, `src/components/common/DataTable.jsx`.

- [ ] Dashboard menampilkan ringkasan dari sumber data yang disepakati.
- [ ] Admin dapat menyetujui/menolak pendaftaran anggota dan melihat status terbaru.
- [ ] Admin dapat memvalidasi bukti bayar; tampilkan alasan/status jika ditolak.
- [ ] Admin dapat menerima/menolak pendaftaran event sesuai kewenangan.
- [ ] Buat CRUD berita, event, divisi, dan profil organisasi.
- [ ] Buat CRUD produk termasuk ukuran, stok, harga, dan diskon.
- [ ] Tambahkan validasi form, loading, error, konfirmasi aksi penting, dan empty state.
- [ ] Batasi semua aksi admin di UI dan verifikasi lagi role di backend.

**Kriteria selesai:** perubahan admin tersimpan dan terlihat saat data dimuat ulang; aksi terlarang ditolak backend.

## Panduan Tahap 6 - Testing API dan tampilan

Target rencana: **03/12/2026** · Penanggung jawab: **Tim**

- [ ] Jalankan `npm run build`; perbaiki error build sebelum lanjut.
- [ ] Uji tampilan pada lebar 360 px, 768 px, 1024 px, dan 1920 px.
- [ ] Uji semua form: data valid, field kosong, format salah, server error, loading, dan submit ganda.
- [ ] Uji produk stok habis, apparel dengan size, produk tanpa size, dan jumlah melebihi stok.
- [ ] Uji kode pesanan valid/tidak valid, upload valid/tidak valid, dan upload ulang.
- [ ] Uji event buka, deadline lewat, kapasitas penuh, dan pendaftaran duplikat.
- [ ] Uji halaman sebagai pengunjung, anggota, admin, dan pengguna yang belum login.
- [ ] Uji route guard dan pastikan endpoint admin juga menolak role yang salah.
- [ ] Uji di Google Chrome dan cek console/network untuk error.
- [ ] Catat bug dengan langkah reproduksi, hasil yang diharapkan, dan hasil aktual.

**Kriteria selesai:** alur utama bekerja di viewport target, validasi/error terlihat, dan tidak ada bug blocker.

## Panduan Tahap 7 - Integrasi frontend dan deploy

Target rencana: **04/12/2026** · Penanggung jawab: **Tim**

- [ ] Ganti pemakaian dummy data pada fitur yang telah tersedia dengan request API.
- [ ] Letakkan request bisnis pada service yang terpisah dari komponen tampilan.
- [ ] Gunakan `src/services/api.js` agar base URL dan interceptor token konsisten.
- [ ] Cocokkan setiap request dengan kontrak backend; tangani response dan error API secara eksplisit.
- [ ] Uji login dan pengambilan data berdasarkan role.
- [ ] Uji tiga alur validasi: persetujuan anggota, bukti pembayaran, dan pendaftaran event.
- [ ] Uji alur end-to-end: buat pesanan -> upload bukti -> validasi admin -> cek status.
- [ ] Uji alur end-to-end pendaftaran event dan keputusan admin.
- [ ] Verifikasi environment production dan build dengan `npm run build`.
- [ ] Deploy ke server mentor hanya setelah mendapat URL/akses dan mengikuti petunjuk deployment tim.

**Kriteria selesai:** fitur utama menggunakan backend yang benar, akses role terverifikasi di server, build sukses, dan alur end-to-end lolos.

## Catatan implementasi penting

1. Jangan menganggap data hard-coded atau localStorage sebagai data produksi.
2. Frontend role guard membantu navigasi, tetapi bukan pengganti otorisasi backend.
3. Harga, diskon, stok, kapasitas, deadline, dan status final harus diverifikasi backend.
4. Jangan menampilkan pesan sukses sebelum request benar-benar berhasil.
5. Untuk operasi async, sediakan loading, error yang dapat dipahami, dan cara mencoba lagi bila aman.
6. Jangan commit `.env`, token, kredensial, `node_modules`, atau output `dist`.
7. Stage fitur tertentu dengan file yang relevan; hindari `git add .` jika ada perubahan lain yang tidak terkait.

## Alur Git untuk kontributor

Kerjakan pada clone repository dan branch tim yang benar. Sebelum commit:

```bash
git status
```

Buat branch fitur jika diwajibkan workflow tim, lalu stage file yang memang terkait, tinjau perubahan, commit dengan pesan yang jelas, dan push ke branch yang disepakati. Jangan force-push ke branch bersama.
