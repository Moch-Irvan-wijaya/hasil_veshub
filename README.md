# 🎮 VES Hub — Platform Komunitas UKM Veteran Esport

VES Hub adalah platform web untuk UKM **Veteran Esport (VES)**. Platform ini mengelola informasi organisasi, keanggotaan, berita, event/turnamen, merchandise, pemesanan, dan validasi pembayaran dalam satu sistem.

Project ini adalah **FWD Final Project Kelompok 2**, terdiri dari dua bagian:

| Bagian | Folder | Teknologi |
|---|---|---|
| Backend (REST API) | `Veshub-api` | Laravel 12, Laravel Sanctum, MySQL |
| Frontend (Web) | `Veshub-web` | React 19, Vite 6, React Router, Axios, Bootstrap 5 |

---

## 📑 Daftar Isi

1. [Fitur](#-fitur)
2. [Peran Pengguna](#-peran-pengguna)
3. [Teknologi](#-teknologi)
4. [Persyaratan Sistem](#-persyaratan-sistem)
5. [Struktur Folder](#-struktur-folder)
6. [Instalasi](#-instalasi)
7. [Menjalankan Aplikasi](#-menjalankan-aplikasi)
8. [Akun Demo](#-akun-demo-hasil-seeder)
9. [Daftar Endpoint API](#-daftar-endpoint-api)
10. [Struktur Database](#-struktur-database)
11. [Halaman Frontend](#-halaman-frontend)
12. [Aturan Bisnis](#-aturan-bisnis)
13. [Hosting (Produksi)](#-hosting-produksi)
14. [Troubleshooting](#-troubleshooting)
15. [Tim Pengembang](#-tim-pengembang)

---

## ✨ Fitur

- 🔐 **Autentikasi**: login dan registrasi memakai Laravel Sanctum (Bearer Token).
- ✅ **Validasi keanggotaan**: pendaftar baru berstatus *pending* sampai disetujui admin.
- 📰 **Berita**: kelola dan publikasi berita komunitas (draft atau terbit).
- 🏆 **Event**: kelola event, pendaftaran peserta (tanpa akun), dan pendaftaran panitia (anggota).
- 🎯 **Kuota event**: kuota peserta, serta kuota panitia (total dan per bagian kepanitiaan: Acara, PDD, Humas, Perlengkapan). Kuota dihitung dari pendaftar yang disetujui.
- 🛍️ **Merchandise**: katalog produk, ukuran dan stok per ukuran, keranjang, dan pesanan.
- 💳 **Validasi pembayaran**: pembayaran lewat QRIS, unggah bukti bayar, divalidasi admin.
- 🏢 **Divisi dan profil organisasi**: dikelola admin, tampil di halaman publik.
- 👤 **Manajemen akun**: admin dapat membuat, mengubah, mereset password, dan menghapus akun.

---

## 👥 Peran Pengguna

| Peran | Akses |
|---|---|
| **Pengunjung** (tanpa akun) | Melihat info, berita, event, merchandise; mendaftar sebagai peserta event; memesan merchandise; cek pesanan dengan kode pesanan |
| **Anggota** (email kampus, disetujui admin) | Semua akses pengunjung, ditambah dashboard anggota, profil, pesanan dengan harga diskon, dan pendaftaran panitia event |
| **Admin** | Dashboard admin: validasi anggota, event (termasuk kuota peserta dan panitia), produk, berita, divisi, pesanan, transaksi, akun, profil organisasi |

> Akun admin dibuat lewat seeder, bukan lewat registrasi.

---

## 🛠️ Teknologi

**Backend**
- PHP 8.2 atau lebih baru
- Laravel 12
- Laravel Sanctum 4
- MySQL 8 / MariaDB 10.4 atau lebih baru
- Composer 2.x

**Frontend**
- React 19
- Vite 6
- React Router DOM 7
- Axios
- Bootstrap 5.3
- Lucide React (ikon)

---

## 📋 Persyaratan Sistem

| Kebutuhan | Versi |
|---|---|
| PHP | 8.2 atau lebih baru |
| Composer | 2.x |
| Node.js | 18 atau lebih baru (disarankan versi LTS) |
| npm | ikut Node.js |
| MySQL / MariaDB | MySQL 8 / MariaDB 10.4 atau lebih baru (bisa lewat XAMPP) |
| Git | terbaru |

Cek instalasi:

```bash
php -v
composer -V
node -v
npm -v
git --version
```

---

## 📁 Struktur Folder

```text
Veshub/
├── Veshub-api/                     # Backend Laravel
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   │   ├── Admin/          # Account, Dashboard, Division, Event, Member,
│   │   │   │   │                   # News, Order, Organization, Product, ProductSize,
│   │   │   │   │                   # Registration, Upload
│   │   │   │   ├── Auth/           # AuthController, RegisterController
│   │   │   │   ├── Member/         # EventRegistration, Order, Profile
│   │   │   │   └── Public/         # Event, Info, News, Order, Product
│   │   │   └── Middleware/         # AdminMiddleware, MemberMiddleware, CheckRole
│   │   ├── Models/                 # User, MemberProfile, Division, OrganizationProfile,
│   │   │                           # News, Event, EventCommitteeQuota, EventRegistration,
│   │   │                           # Product, ProductSize, Order, OrderItem, Payment
│   │   └── Services/               # OrderService
│   ├── bootstrap/app.php           # Alias middleware dan format error JSON
│   ├── config/
│   ├── database/
│   │   ├── migrations/             # Skema database
│   │   └── seeders/DatabaseSeeder.php   # Data awal (admin, anggota, produk, event, berita)
│   ├── public/
│   ├── routes/
│   │   └── api.php                 # Seluruh endpoint API
│   ├── storage/
│   ├── tests/
│   ├── .env.example
│   └── composer.json
│
└── Veshub-web/                     # Frontend React + Vite
    ├── public/
    ├── src/
    │   ├── app.jsx                 # Definisi route, RoleGuard, dan NoAdmin
    │   ├── main.jsx                # Entry point React
    │   ├── index.css, figma.css,
    │   │   figma-public.css        # Styling global
    │   ├── styles/ves.css
    │   ├── components/
    │   │   ├── common/             # Navbar, Footer, DataTable, FormField, Pagination,
    │   │   │                       # StatusBadge, Pill, DataState, PublicPageHero
    │   │   └── public/             # Hero, ProductCard, NewsCard, NewsBanner, OrderPanels
    │   ├── context/CartContext.jsx # State keranjang (disimpan di browser)
    │   ├── hooks/useFetch.js
    │   ├── layouts/                # PublicLayout, DashboardLayout
    │   ├── pages/
    │   │   ├── auth/               # LoginPage, RegisterPage
    │   │   ├── dashboard/          # AdminPages, MemberPages, shared
    │   │   └── public/             # Home, About, Division, News, Event, Merchandise,
    │   │                           # Cart, Order, OrderCheck, dan lainnya + images/
    │   └── services/               # api.js, auth.js, dashboard.js, veshub.js
    ├── index.html
    ├── vite.config.js
    ├── .env.example
    └── package.json
```

---

## 🚀 Instalasi

### 1. Clone repository

```bash
git clone https://github.com/Moch-Irvan-wijaya/Finalprojek_VESHub_Kel2.git
cd Finalprojek_VESHub_Kel2
git checkout Penyambungan-front-end-dan-back-end
```

> Repository bersifat private, pastikan akun GitHub kamu sudah diberi akses.

### 2. Siapkan database

1. Jalankan **Apache** dan **MySQL** di XAMPP.
2. Buka `http://localhost/phpmyadmin`.
3. Buat database baru bernama **`veshub_db`**.

### 3. Instalasi backend (`Veshub-api`)

```bash
cd Veshub-api
composer install
```

Salin file environment:

```bash
# Windows
copy .env.example .env

# Linux / macOS
cp .env.example .env
```

Buka `.env`, pastikan konfigurasi database seperti berikut:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=veshub_db
DB_USERNAME=root
DB_PASSWORD=
```

Buat key aplikasi, jalankan migrasi dan seeder, lalu buat symbolic link storage:

```bash
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
```

> `storage:link` diperlukan agar gambar yang diunggah (berita, produk, foto profil, dan bukti bayar) dapat diakses.

> Kalau database sudah berisi data dari versi sebelumnya, cukup jalankan `php artisan migrate` untuk menambahkan tabel dan kolom kuota panitia tanpa menghapus data.

### 4. Instalasi frontend (`Veshub-web`)

Buka terminal baru:

```bash
cd Veshub-web
npm install
```

Salin file environment:

```bash
# Windows
copy .env.example .env

# Linux / macOS
cp .env.example .env
```

Isi `.env` dengan nilai berikut:

```env
VITE_API_URL=http://localhost:8000/api
VITE_AUTH_LOGIN_PATH=/login
VITE_AUTH_REGISTER_PATH=/register
```

> ⚠️ Gunakan `/login` dan `/register` (sesuai `routes/api.php`), **bukan** `/auth/login` dan `/auth/register`.

---

## ▶️ Menjalankan Aplikasi

Jalankan **dua terminal** secara bersamaan.

**Terminal 1: Backend**

```bash
cd Veshub-api
php artisan serve
```

API aktif di `http://localhost:8000/api`.

**Terminal 2: Frontend**

```bash
cd Veshub-web
npm run dev
```

Website aktif di `http://localhost:5173`.

**Build produksi frontend**

```bash
npm run build
npm run preview
```

---

## 🔑 Akun Demo (hasil seeder)

| Peran | Email | Password |
|---|---|---|
| Admin | `admin@veshub.com` | `admin123` |
| Anggota contoh | `anggota01@student.upnjatim.ac.id` | `member123` |
| Anggota lain (02 sampai 48) | `anggota02@student.upnjatim.ac.id` sampai `anggota48@student.upnjatim.ac.id` | `password123` |

Data awal dari seeder: 1 admin, 48 anggota *approved* di 6 divisi, profil organisasi, 6 produk (jersey S–4XL, T-shirt S–3XL, lanyard, keychain, pin, sticker), 4 event, dan 6 berita.

> Kuota panitia pada event dari seeder bernilai 0 (tanpa batas). Atur lewat menu **Agenda / Event** di dashboard admin.

> ⚠️ Ganti seluruh password demo sebelum aplikasi dipakai di luar lingkungan pengembangan.

Reset database ke kondisi awal (menghapus seluruh data):

```bash
php artisan migrate:fresh --seed
```

---

## 🔌 Daftar Endpoint API

Base URL: `http://localhost:8000/api`

Autentikasi: header `Authorization: Bearer <token>` untuk endpoint terproteksi.

### Publik (tanpa login)

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/register` | Registrasi anggota (field: `name`, `email` kampus `@student.upnjatim.ac.id`, `nim`, `phone`, `password`) |
| POST | `/login` | Login, mengembalikan token |
| GET | `/stats` | Statistik ringkas |
| GET | `/organization` | Profil organisasi |
| GET | `/divisions` | Daftar divisi |
| GET | `/news`, `/news/{id}` | Daftar dan detail berita |
| GET | `/events`, `/events/{id}` | Daftar dan detail event (berisi `participants_count`, `committee_count`, `committee_quota`, dan `committee_slots`) |
| POST | `/events/{id}/register-participant` | Daftar peserta event (tanpa akun) |
| GET | `/products`, `/products/{id}` | Daftar dan detail produk |
| POST | `/orders` | Buat pesanan pengunjung |
| GET | `/orders/{code}` | Cek pesanan pengunjung dengan kode pesanan (pesanan anggota dilihat lewat `/member/orders`) |
| POST | `/orders/{code}/payment` | Unggah bukti bayar pesanan pengunjung |

`committee_slots` berisi kuota tiap bagian kepanitiaan:

```json
[
  { "position": "Acara", "quota": 4, "filled": 1 },
  { "position": "PDD", "quota": 4, "filled": 0 },
  { "position": "Humas", "quota": 4, "filled": 0 },
  { "position": "Perlengkapan", "quota": 4, "filled": 0 }
]
```

### Terproteksi (token Sanctum)

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/logout` | Logout |
| GET | `/profile` | Profil user yang login |

### Anggota (prefix `/member`)

| Method | Endpoint | Fungsi |
|---|---|---|
| GET / POST | `/member/profile` | Lihat / ubah profil |
| POST | `/member/events/{id}/register-committee` | Daftar panitia event (field: `position`, `faculty`, `prodi`) |
| GET | `/member/my-registrations` | Riwayat pendaftaran |
| GET / POST | `/member/orders` | Daftar / buat pesanan |
| GET | `/member/orders/{id}` | Detail pesanan |
| POST | `/member/orders/{id}/payment` | Unggah bukti bayar |

### Admin (prefix `/admin`)

| Modul | Endpoint |
|---|---|
| Dashboard | `GET /admin/dashboard` |
| Anggota | `GET /admin/members`, `POST /admin/members/{id}/approve`, `POST /admin/members/{id}/reject` |
| Organisasi | `GET`, `PUT /admin/organization` |
| Divisi | `GET`, `POST /admin/divisions`; `PUT`, `DELETE /admin/divisions/{id}` |
| Berita | `GET`, `POST /admin/news`; `GET`, `PUT`, `DELETE /admin/news/{id}`; `POST /admin/news/{id}/publish` |
| Event | `GET`, `POST /admin/events`; `GET`, `PUT`, `DELETE /admin/events/{id}`; `POST /admin/events/{id}/close`; `POST /admin/events/{id}/finish` |
| Produk | `GET`, `POST /admin/products`; `GET`, `PUT`, `DELETE /admin/products/{id}` |
| Ukuran produk | `POST /admin/products/{id}/sizes`; `PUT`, `DELETE /admin/products/{id}/sizes/{sizeId}` |
| Validasi event | `GET /admin/registrations`; `POST /admin/registrations/{id}/approve`; `POST /admin/registrations/{id}/reject` |
| Pesanan | `GET /admin/orders`, `GET /admin/orders/{id}`, `POST /admin/orders/{id}/validate-payment` |
| Upload | `POST /admin/uploads/image` (JPG/PNG, maksimal 2 MB) |
| Akun | `GET`, `POST /admin/accounts`; `PUT`, `DELETE /admin/accounts/{id}`; `POST /admin/accounts/{id}/reset-password` |

> `GET /admin/events` dan `GET /admin/products` mengembalikan seluruh data (tanpa halaman). Endpoint daftar lain di admin memakai paginasi Laravel.

Field tambah / ubah event (`POST /admin/events`, `PUT /admin/events/{id}`):

| Field | Keterangan |
|---|---|
| `title` | Wajib, maksimal 200 karakter |
| `description`, `location`, `event_date`, `registration_deadline` | Opsional |
| `quota` | Kuota peserta (0 = tanpa batas) |
| `committee_quota` | Kuota total panitia (0 = tanpa batas) |
| `committee_quota_acara`, `committee_quota_pdd`, `committee_quota_humas`, `committee_quota_perlengkapan` | Kuota tiap bagian kepanitiaan (0 = tanpa batas) |
| `status` | `open`, `closed`, atau `finished` |

Format error selalu JSON:

```json
{ "success": false, "message": "Pesan kesalahan" }
```

---

## 🗄️ Struktur Database

Database `veshub_db` memiliki 13 tabel utama:

| Tabel | Isi |
|---|---|
| `users` | Akun (role: admin / member; status: pending / approved / rejected) |
| `member_profiles` | NIM, nomor HP, divisi anggota |
| `divisions` | Divisi organisasi |
| `organization_profiles` | Visi, misi, sejarah, prestasi, kontak |
| `news` | Berita |
| `events` | Event/turnamen, termasuk `quota` (peserta) dan `committee_quota` (total panitia) |
| `event_committee_quotas` | Kuota panitia per bagian kepanitiaan untuk tiap event (`event_id`, `position`, `quota`) |
| `event_registrations` | Pendaftaran peserta dan panitia |
| `products` | Produk merchandise |
| `product_sizes` | Ukuran, size chart (panjang/lebar), dan stok per ukuran |
| `orders` | Pesanan |
| `order_items` | Item pesanan |
| `payments` | Bukti pembayaran |

Tabel pendukung Laravel: `personal_access_tokens`, `password_reset_tokens`, `sessions`, `cache`, `jobs`.

Keranjang belanja tidak memiliki tabel karena hanya tersimpan di browser.

Relasi kuota panitia: satu `events` memiliki banyak `event_committee_quotas` (satu baris per bagian kepanitiaan; kombinasi `event_id` dan `position` unik). Baris kuota ikut terhapus saat event dihapus.

---

## 🖥️ Halaman Frontend

**Publik**

| Route | Halaman |
|---|---|
| `/` | Beranda |
| `/tentang` | Tentang |
| `/divisi` | Divisi |
| `/berita`, `/berita/:id` | Berita dan detail |
| `/agenda`, `/agenda/:id` | Event dan detail |
| `/pendaftaran-peserta` | Pendaftaran peserta event |
| `/merchandise`, `/merchandise/:id` | Katalog dan detail produk |
| `/keranjang` | Keranjang |
| `/pesanan` | Form pesanan |
| `/cek-pesanan` | Cek pesanan pengunjung |
| `/login`, `/register` | Autentikasi |

**Anggota** (`/anggota/...`): `dashboard`, `pesanan`, `pesanan/:id`, `event`, `event/:id`, `event/:id/daftar`, `kepanitiaan`, `profil`

**Admin** (`/admin/...`): `dashboard`, `pesanan`, `event`, `validasi-event`, `divisi`, `keanggotaan`, `produk`, `berita`, `transaksi`, `akun`, `organisasi`

Akses halaman dijaga oleh `RoleGuard` (belum login diarahkan ke `/login`; peran tidak sesuai diarahkan ke halaman 403). Admin hanya dapat melihat tampilan anggota/publik dan tidak dapat melakukan aksi anggota (membeli, mendaftar event, dan sebagainya).

---

## 📌 Aturan Bisnis

- **Registrasi anggota** hanya dengan email kampus `@student.upnjatim.ac.id`; password minimal 8 karakter; nomor HP 8–20 karakter; NIM dan email harus unik; akun baru berstatus *pending* sampai disetujui admin.
- **Login**: hanya akun berstatus *approved* yang dapat login. Akun *pending* atau *rejected* ditolak.
- **Diskon anggota**: hanya untuk anggota *approved*, dihitung otomatis dari persentase diskon tiap produk. Pengunjung membayar harga normal.
- **Produk berukuran**: jersey (S–4XL) dan t-shirt (S–3XL) wajib memilih ukuran; stok dihitung per ukuran (`product_sizes`). Produk lain memakai stok produk.
- **Kategori produk**: jersey, t-shirt, lanyard, keychain, pin, sticker.
- **Keranjang**: hanya tersimpan di browser (tidak ada di database), hilang saat logout atau tab browser ditutup, dan tidak mengunci stok.
- **Status pesanan**: `pending` → `waiting_validation` → `paid` / `rejected`. Upload ulang bukti bayar mengembalikan status ke `waiting_validation`.
- **Stok**: diperiksa saat pesanan dibuat dan baru berkurang saat admin menyetujui pembayaran (dalam satu transaksi database; dibatalkan jika stok tidak cukup).
- **Cek pesanan dengan kode**: hanya untuk pesanan pengunjung. Anggota melihat pesanannya lewat dashboard anggota.
- **Status event**: `open`, `closed`, `finished`. Pendaftaran hanya bisa saat event `open` dan sebelum batas pendaftaran.
- **Kuota peserta**: dihitung dari peserta berstatus *approved*. Pendaftaran ditolak kalau kuota penuh; angka 0 berarti tanpa batas.
- **Kuota panitia**: dihitung dari panitia berstatus *approved*, berlaku di dua tingkat:
  1. total panitia (`committee_quota`), dan
  2. tiap bagian kepanitiaan (Acara, PDD, Humas, Perlengkapan).

  Anggota tidak bisa mendaftar ke bagian yang penuh atau kalau total sudah penuh, dan admin tidak bisa menyetujui pendaftar kalau kuota penuh. Jumlah kuota semua bagian tidak boleh melebihi kuota total panitia (kalau total diisi). Angka 0 berarti tanpa batas.
- **Pendaftaran panitia**: satu anggota satu kali per event, memilih satu bagian kepanitiaan, dan mengisi fakultas serta program studi.
- **Pendaftaran peserta**: tanpa akun, satu email satu kali per event.
- **Penghapusan data**: event yang sudah punya pendaftar, divisi yang masih punya anggota, serta produk dan ukuran yang sudah pernah dipesan tidak dapat dihapus.
- **Tiga alur validasi admin**: keanggotaan, bukti pembayaran, dan pendaftaran event.
- **Upload gambar**: JPG/PNG, maksimal 2 MB.
- **Batas panjang**: judul berita dan judul event maksimal 200 karakter.

---

## 🌐 Hosting (Produksi)

**Backend (`Veshub-api`)**

1. Unggah folder `Veshub-api` ke server, lalu arahkan *document root* ke folder `Veshub-api/public`.
2. Instal dependensi tanpa paket pengembangan:

   ```bash
   composer install --no-dev --optimize-autoloader
   ```

3. Salin `.env.example` menjadi `.env`, lalu atur nilai berikut:

   ```env
   APP_ENV=production
   APP_DEBUG=false
   APP_URL=https://alamat-api-kamu
   DB_DATABASE=nama_database
   DB_USERNAME=user_database
   DB_PASSWORD=password_database
   ```

4. Jalankan perintah berikut:

   ```bash
   php artisan key:generate
   php artisan migrate --seed --force
   php artisan storage:link
   php artisan config:cache
   php artisan route:cache
   ```

5. Ganti seluruh password akun demo dari seeder.

**Frontend (`Veshub-web`)**

1. Isi `.env` dengan alamat API produksi:

   ```env
   VITE_API_URL=https://alamat-api-kamu/api
   VITE_AUTH_LOGIN_PATH=/login
   VITE_AUTH_REGISTER_PATH=/register
   ```

2. Build:

   ```bash
   npm install
   npm run build
   ```

3. Unggah isi folder `dist` ke server web.
4. Karena memakai React Router, arahkan semua alamat ke `index.html`. Contoh `.htaccess` untuk Apache di folder yang sama dengan `index.html`:

   ```apache
   <IfModule mod_rewrite.c>
     RewriteEngine On
     RewriteBase /
     RewriteRule ^index\.html$ - [L]
     RewriteCond %{REQUEST_FILENAME} !-f
     RewriteCond %{REQUEST_FILENAME} !-d
     RewriteRule . /index.html [L]
   </IfModule>
   ```

---

## 🧯 Troubleshooting

| Masalah | Solusi |
|---|---|
| Login gagal / 404 | Pastikan `.env` frontend memakai `VITE_AUTH_LOGIN_PATH=/login` dan `VITE_AUTH_REGISTER_PATH=/register`, lalu restart `npm run dev` |
| `SQLSTATE ... Unknown database` | Buat database `veshub_db` terlebih dahulu di phpMyAdmin |
| `No application encryption key` | Jalankan `php artisan key:generate` |
| Gambar unggahan tidak tampil | Jalankan `php artisan storage:link` |
| Frontend tidak bisa memanggil API | Pastikan `php artisan serve` berjalan dan `VITE_API_URL` benar; restart Vite setelah mengubah `.env` |
| Error 401 Unauthenticated | Token kedaluwarsa atau belum login; login ulang |
| Kuota panitia tidak muncul / error kolom `committee_quota` | Jalankan `php artisan migrate` agar migrasi kuota panitia terpasang |
| Perubahan `.env` Laravel tidak terbaca | `php artisan config:clear` |
| Port 8000 / 5173 bentrok | Gunakan `php artisan serve --port=8001` dan sesuaikan `VITE_API_URL` |
| Layar putih setelah mengubah kode | Buka Console browser (F12), baca pesan error merahnya, lalu periksa file yang terakhir diubah |

---

## 👨‍💻 Tim Pengembang

**FWD Final Project — Kelompok 2**

- Mochammad Irvan Wijaya
- Arjuanda Denniansyah
- Shinta Maulani
- Muhammad Aditia
- Muhammad Cesa Hidayat

---

## 📄 Lisensi

Project ini dibuat untuk keperluan akademik (FWD Final Project).