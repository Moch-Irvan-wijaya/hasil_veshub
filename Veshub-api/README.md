# 🎮 VESHub — Backend API Platform Komunitas Esports

**VESHub (Vespa Esports Hub)** merupakan platform backend berbasis REST API yang dikembangkan untuk mendukung pengelolaan komunitas esports di lingkungan kampus. Platform ini menyediakan layanan pengelolaan anggota, berita, event atau turnamen, merchandise, pemesanan produk, hingga proses validasi pembayaran secara terintegrasi.

Project ini dibangun menggunakan **Laravel 12** dengan **Laravel Sanctum** sebagai sistem autentikasi berbasis token. Selain itu, VESHub menerapkan pembagian hak akses berdasarkan peran pengguna (*Role-Based Access Control*), yaitu Admin dan Member.

---

## 📌 Deskripsi Project

VESHub merupakan aplikasi backend murni (*Headless API*) yang berfungsi sebagai pusat pengelolaan data dan layanan komunitas esports. Seluruh fitur disediakan melalui REST API sehingga dapat diintegrasikan dengan berbagai aplikasi frontend, baik berbasis web maupun mobile.

### ✨ Fitur Utama

- 🔐 **Authentication:** Sistem login dan registrasi menggunakan Laravel Sanctum dengan Bearer Token.
- 👥 **User Management:** Pengelolaan akun pengguna berdasarkan role Admin dan Member.
- ✅ **Member Verification:** Proses persetujuan anggota baru oleh administrator sebelum akun dapat digunakan.
- 📰 **News Management:** Pengelolaan berita dan informasi komunitas.
- 🏆 **Event Management:** Pengelolaan event, turnamen, serta pendaftaran peserta.
- 🛍️ **Product Management:** Pengelolaan produk dan merchandise komunitas.
- 📦 **Order Management:** Pengelolaan pemesanan dan riwayat transaksi.
- 🏢 **Division Management:** Pengelolaan divisi atau kategori komunitas esports.
- 💳 **Payment Verification:** Validasi pembayaran oleh administrator.

---

## 🛠️ Teknologi yang Digunakan

| Komponen | Teknologi |
|---|---|
| Bahasa Pemrograman | PHP 8.2+ |
| Framework | Laravel 12 |
| Authentication | Laravel Sanctum 4.x |
| Database | MySQL 8 / MariaDB 10.4+ |
| Web Server | Apache / PHP Built-in Server |
| Package Manager | Composer 2.x |
| Version Control | Git & GitHub |
| API Testing | Postman / Thunder Client / PowerShell |
| Local Development | XAMPP |

---

## 📋 Persyaratan Sistem

Sebelum menjalankan project, pastikan perangkat telah memiliki beberapa kebutuhan berikut:

- PHP versi 8.2 atau lebih baru.
- Composer versi 2.x.
- MySQL 8 atau MariaDB 10.4+.
- Git.
- XAMPP untuk menjalankan database lokal.
- Node.js dan NPM (opsional, jika ingin mengembangkan frontend).

### Pemeriksaan Instalasi

Jalankan perintah berikut melalui terminal:

```bash
php -v
composer -V
mysql --version
git --version
```

---

## 🚀 Panduan Instalasi

Ikuti langkah-langkah berikut untuk menjalankan VESHub di lingkungan pengembangan lokal.

### 1. Clone Repository

```bash
git clone https://github.com/Moch-Irvan-wijaya/Finalprojek_VESHub_Kel2.git
```

Masuk ke direktori project:

```bash
cd Finalprojek_VESHub_Kel2
```

Pindah ke branch backend:

```bash
git checkout Back-End
```

### 2. Install Dependencies

Instal seluruh package yang dibutuhkan Laravel menggunakan Composer:

```bash
composer install
```

### 3. Konfigurasi Environment

Salin file `.env.example` menjadi `.env`.

**Windows:**

```bash
copy .env.example .env
```

**Linux / macOS:**

```bash
cp .env.example .env
```

### 4. Generate Application Key

Jalankan perintah berikut untuk membuat application key:

```bash
php artisan key:generate
```

### 5. Konfigurasi Database

Buka file `.env`, kemudian sesuaikan konfigurasi database dengan pengaturan MySQL lokal:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=veshub_db
DB_USERNAME=root
DB_PASSWORD=
```

Selanjutnya, buat database dengan nama `veshub_db` melalui phpMyAdmin atau MySQL.

Akses phpMyAdmin:

```text
http://localhost/phpmyadmin
```

### 6. Migrasi dan Pengisian Data Awal

Jalankan perintah berikut:

```bash
php artisan migrate --seed
```

Perintah tersebut akan menjalankan migration dan seeder untuk membuat struktur tabel serta memasukkan data awal yang diperlukan oleh aplikasi.

### 7. Jalankan Server Laravel

Setelah seluruh proses instalasi selesai, jalankan server:

```bash
php artisan serve
```

Server backend dapat diakses melalui:

```text
http://127.0.0.1:8000
```

Base URL API:

```text
http://127.0.0.1:8000/api
```

---

## 👤 Akun Pengguna Default

Berikut akun bawaan yang tersedia setelah proses seeding database berhasil dijalankan.

| Role | Email | Password | Status |
|---|---|---|---|
| Admin | admin@veshub.com | admin123 | Approved |
| Member | member@veshub.com | member123 | Approved |

> ⚠️ **Catatan Keamanan:** Akun di atas hanya digunakan untuk kebutuhan pengujian dan pengembangan. Ganti password default sebelum aplikasi diterapkan pada lingkungan produksi.

---

## 🗄️ Struktur Database

VESHub menggunakan 12 tabel utama yang saling terhubung untuk mendukung seluruh proses bisnis aplikasi.

| No. | Nama Tabel | Fungsi |
|---|---|---|
| 1 | `users` | Menyimpan informasi akun Admin dan Member. |
| 2 | `member_profiles` | Menyimpan informasi profil anggota seperti NIM, nomor telepon, dan divisi. |
| 3 | `divisions` | Menyimpan data divisi komunitas esports. |
| 4 | `news` | Menyimpan berita dan artikel komunitas. |
| 5 | `events` | Menyimpan informasi event dan turnamen. |
| 6 | `event_registrations` | Menyimpan data pendaftaran peserta event. |
| 7 | `products` | Menyimpan informasi produk dan merchandise. |
| 8 | `orders` | Menyimpan data transaksi pemesanan. |
| 9 | `order_items` | Menyimpan rincian produk dalam setiap pesanan. |
| 10 | `payments` | Menyimpan informasi pembayaran dan status validasinya. |
| 11 | `validations` | Mencatat aktivitas validasi oleh administrator. |
| 12 | `product_sizes_table` | Menyimpan kombinasi produk–ukuran. |

### Relasi Antar Tabel

Berikut gambaran relasi utama pada database VESHub:

```text
users
 ├── member_profiles (1:1)
 ├── news (1:N)                  [author]
 ├── events (1:N)                [creator]
 └── orders (1:N)                [buyer]

divisions
 └── member_profiles (1:N)

events
 └── event_registrations (1:N)

orders
 ├── order_items (1:N)
 └── payments (1:N)
```

Keterangan:
- `1:1` menunjukkan relasi One-to-One.
- `1:N` menunjukkan relasi One-to-Many.

---

# 🔌 Dokumentasi REST API

Seluruh layanan backend VESHub dapat diakses melalui endpoint REST API berikut.

**Base URL:**

```text
http://127.0.0.1:8000/api
```

Dokumentasi endpoint dikelompokkan berdasarkan tingkat akses pengguna.

## 1. 🔐 Authentication

Endpoint autentikasi digunakan untuk proses pendaftaran, login, logout, dan mendapatkan informasi pengguna yang sedang aktif.

| Method | Endpoint | Keterangan | Akses |
|---|---|---|---|
| POST | `/register` | Registrasi anggota baru dengan status pending. | Public |
| POST | `/login` | Login dan mendapatkan token autentikasi. | Public |
| POST | `/logout` | Mengakhiri sesi dan menghapus token aktif. | Login |
| GET | `/me` | Menampilkan informasi pengguna yang sedang login. | Login |

### Contoh Login

**Request:**

```http
POST /api/login
Content-Type: application/json
Accept: application/json
```

**Body:**

```json
{
    "email": "admin@veshub.com",
    "password": "admin123"
}
```

**Contoh Response:**

```json
{
    "success": true,
    "message": "Login berhasil",
    "data": {
        "user": {
            "id": 1,
            "name": "Admin Utama",
            "email": "admin@veshub.com",
            "role": "admin",
            "status": "approved"
        },
        "token": "1|abcDEF123ghiJKL456mnoPQR789xyz",
        "token_type": "Bearer"
    }
}
```

Token yang diperoleh digunakan untuk mengakses endpoint yang membutuhkan autentikasi.

---

## 2. 🌐 Public Endpoints

Endpoint publik dapat diakses tanpa harus melakukan login.

### 📰 News Management

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/news` | Menampilkan seluruh berita. |
| GET | `/news/{id}` | Menampilkan detail berita berdasarkan ID. |

### 🏆 Event Management

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/events` | Menampilkan daftar event dan turnamen. |
| GET | `/events/{id}` | Menampilkan detail event. |
| POST | `/events/{id}/register` | Mendaftarkan peserta ke event. |

### 🛍️ Product Management

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/products` | Menampilkan seluruh produk. |
| GET | `/products/{id}` | Menampilkan detail produk. |

### 📦 Order Management

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/orders` | Membuat pesanan produk baru. |

---

## 3. 👤 Member Endpoints

Endpoint berikut hanya dapat digunakan oleh pengguna yang sudah login dan memiliki role Member.

Setiap request wajib menyertakan header autentikasi:

```http
Authorization: Bearer <token>
Accept: application/json
```

### Profil Anggota

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/profile` | Melihat profil anggota. |
| PUT | `/profile` | Memperbarui informasi profil seperti telepon, game role, dan bio. |

### Divisi Komunitas

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/divisions` | Menampilkan daftar divisi komunitas. |

### Riwayat Pesanan

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/orders` | Menampilkan riwayat pesanan milik pengguna. |

---

## 4. 🔐 Admin Endpoints

Endpoint administrator hanya dapat diakses oleh pengguna yang sudah login dan memiliki role Admin.

### 📰 Pengelolaan Berita

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/admin/news` | Menambahkan berita baru. |
| PUT | `/admin/news/{id}` | Memperbarui berita. |
| DELETE | `/admin/news/{id}` | Menghapus berita. |

### 🏆 Pengelolaan Event

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/admin/events` | Membuat event baru. |
| PUT | `/admin/events/{id}` | Memperbarui informasi event. |
| DELETE | `/admin/events/{id}` | Menghapus event. |

### 🛍️ Pengelolaan Produk

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/admin/products` | Menambahkan produk baru. |
| PUT | `/admin/products/{id}` | Memperbarui informasi produk. |
| DELETE | `/admin/products/{id}` | Menghapus produk. |

### 🏢 Pengelolaan Divisi

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/admin/divisions` | Menambahkan divisi baru. |
| PUT | `/admin/divisions/{id}` | Memperbarui informasi divisi. |
| DELETE | `/admin/divisions/{id}` | Menghapus divisi. |

### ✅ Validasi Administrator

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/admin/validations/pending` | Melihat daftar validasi yang menunggu persetujuan. |
| POST | `/admin/users/{user}/validate` | Memvalidasi pendaftaran anggota baru. |
| POST | `/admin/registrations/{id}/validate` | Memvalidasi pendaftaran peserta event. |
| POST | `/admin/payments/{id}/validate` | Memvalidasi pembayaran pesanan. |

**Catatan:** Dokumentasi endpoint di atas mengikuti rancangan route project. Untuk detail parameter, format request, dan response setiap endpoint, sesuaikan dengan implementasi controller dan route yang tersedia.

---

# 🔒 Sistem Keamanan dan Hak Akses

VESHub menerapkan sistem keamanan dengan dua lapisan utama, yaitu autentikasi dan otorisasi.

## 1. Authentication (Laravel Sanctum)

Autentikasi menggunakan middleware:

```php
auth:sanctum
```

Middleware ini memastikan bahwa setiap pengguna yang mengakses endpoint terlindungi telah memiliki token autentikasi yang valid.

Jika pengguna belum login atau token tidak valid, sistem akan memberikan respons:

**HTTP Status:** `401 Unauthorized`

```json
{
    "message": "Unauthenticated."
}
```

## 2. Authorization (Role-Based Access Control)

Sistem juga menggunakan middleware `CheckRole` untuk membatasi akses berdasarkan peran pengguna.

Contohnya, hanya pengguna dengan role Admin yang dapat mengakses endpoint administrator.

Jika Member mencoba mengakses endpoint Admin, sistem akan memberikan respons:

**HTTP Status:** `403 Forbidden`

```json
{
    "success": false,
    "message": "Akses ditolak. Role kamu tidak diizinkan."
}
```

### Matriks Hak Akses

| Fitur | Guest | Member | Admin |
|---|---|---|---|
| Melihat berita | ✅ | ✅ | ✅ |
| Melihat event | ✅ | ✅ | ✅ |
| Melihat produk | ✅ | ✅ | ✅ |
| Registrasi anggota | ✅ | ❌ | ❌ |
| Melihat profil | ❌ | ✅ | Sesuai implementasi |
| Mengelola pesanan sendiri | Sesuai endpoint | ✅ | Sesuai implementasi |
| Mengelola berita | ❌ | ❌ | ✅ |
| Mengelola event | ❌ | ❌ | ✅ |
| Mengelola produk | ❌ | ❌ | ✅ |
| Mengelola divisi | ❌ | ❌ | ✅ |
| Validasi anggota | ❌ | ❌ | ✅ |
| Validasi pembayaran | ❌ | ❌ | ✅ |

---

## 🧪 Pengujian REST API

Pengujian endpoint dilakukan untuk memastikan setiap layanan backend dapat berjalan sesuai dengan fungsinya.

VESHub dapat diuji menggunakan beberapa tools berikut:

### 1. Postman (Recommended)

Postman digunakan untuk melakukan pengujian API melalui antarmuka grafis.

Langkah pengujian:

1. Buka aplikasi Postman.
2. Buat request baru.
3. Masukkan URL endpoint yang ingin diuji.
4. Pilih HTTP Method yang sesuai.
5. Lakukan login melalui endpoint `/api/login`.
6. Salin token autentikasi dari response.
7. Masukkan token pada bagian Authorization dengan tipe Bearer Token.
8. Kirim request dan periksa response yang diberikan server.

### 2. PowerShell (Windows)

Berikut contoh pengujian login menggunakan PowerShell:

```powershell
$login = Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/login" `
    -Method Post `
    -ContentType "application/json" `
    -Body '{"email":"admin@veshub.com","password":"admin123"}'

$token = $login.data.token
```

Contoh mengakses endpoint administrator:

```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/admin/news" `
    -Method Get `
    -Headers @{
        "Accept" = "application/json"
        "Authorization" = "Bearer $token"
    } | ConvertTo-Json
```

### 3. cURL (Linux / macOS)

Contoh login:

```bash
TOKEN=$(curl -s -X POST http://127.0.0.1:8000/api/login \
    -H "Content-Type: application/json" \
    -d '{"email":"admin@veshub.com","password":"admin123"}' \
    | jq -r '.data.token')
```

Contoh mengakses endpoint Admin:

```bash
curl -X GET http://127.0.0.1:8000/api/admin/news \
    -H "Accept: application/json" \
    -H "Authorization: Bearer $TOKEN"
```

---

## 📁 Struktur Direktori Project

Berikut gambaran struktur folder utama pada backend VESHub:

```text
project-esports/
│
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── AuthController.php
│   │   │   ├── Admin/
│   │   │   │   ├── NewsController.php
│   │   │   │   ├── EventController.php
│   │   │   │   ├── ProductController.php
│   │   │   │   ├── DivisionController.php
│   │   │   │   └── ValidationController.php
│   │   │   ├── Public/
│   │   │   │   ├── NewsController.php
│   │   │   │   ├── EventController.php
│   │   │   │   ├── ProductController.php
│   │   │   │   └── OrderController.php
│   │   │   └── Member/
│   │   │       └── ProfileController.php
│   │   │
│   │   └── Middleware/
│   │       └── CheckRole.php
│   │
│   └── Models/
│       ├── User.php
│       ├── MemberProfile.php
│       ├── Division.php
│       ├── News.php
│       ├── Event.php
│       ├── EventRegistration.php
│       ├── Product.php
│       ├── Order.php
│       ├── OrderItem.php
│       ├── Payment.php
│       └── Validation.php
│
├── bootstrap/
│   └── app.php
│
├── config/
│   └── sanctum.php
│
├── database/
│   ├── migrations/
│   └── seeders/
│
├── routes/
│   └── api.php
│
├── .env.example
├── composer.json
└── README.md
```

---

# 🔄 Alur Proses Bisnis

Berikut gambaran proses utama yang berjalan pada sistem VESHub.

## 1. Alur Registrasi Anggota Baru

```text
Guest melakukan registrasi
          |
          v
POST /api/register
          |
          v
Akun dibuat dengan status Pending
          |
          v
Admin melakukan validasi
          |
          v
POST /api/admin/users/{id}/validate
          |
          v
Status anggota menjadi Approved
          |
          v
Anggota dapat melakukan login
```

## 2. Alur Login dan Hak Akses

```text
Pengguna melakukan login
          |
          v
POST /api/login
          |
          v
Server memeriksa email dan password
          |
          v
Apakah data valid?
     /           \
   Tidak         Ya
    |             |
    v             v
  HTTP 401    Periksa status akun
                  |
          +-------+-------+
          |               |
       Pending         Approved
          |               |
          v               v
     HTTP 403       Token diberikan
                          |
                          v
                   Pemeriksaan Role
                          |
                  +-------+-------+
                  |               |
                Admin           Member
                  |               |
                  v               v
             Akses Admin     Akses Member
```

## 3. Alur Pemesanan dan Pembayaran

```text
Guest / Member membuat pesanan
          |
          v
POST /api/orders
          |
          v
Data pesanan tersimpan
          |
          v
Pengguna mengirim bukti pembayaran
          |
          v
Proses validasi oleh Admin
          |
          v
POST /api/admin/payments/{id}/validate
          |
          v
Status pembayaran diperbarui
          |
          v
Pesanan diproses sesuai hasil validasi
```

---

## 👨‍💻 Kontributor Project

Project VESHub dikembangkan sebagai bagian dari kegiatan akademik dan kerja sama tim.

| Nama | Peran | Kontribusi |
|---|---|---|
| Arjuanda Denniansyah | Backend  | Pengembangan REST API, database, autentikasi, dan middleware. |
| Kelompok 2 | Team | Kolaborasi dan kerja tim project. |

---

## 📚 Referensi dan Dokumentasi

Berikut beberapa referensi teknologi yang digunakan dalam pengembangan VESHub:

- [Laravel 12 Documentation](https://laravel.com/docs/12.x)
- [Laravel Sanctum Documentation](https://laravel.com/docs/12.x/sanctum)
- [Laravel Eloquent ORM](https://laravel.com/docs/12.x/eloquent)
- [Laravel Routing](https://laravel.com/docs/12.x/routing)
- [PHP Documentation](https://www.php.net/docs.php)
- [MySQL Documentation](https://dev.mysql.com/doc/)

---

## 📄 Lisensi

Project ini dikembangkan untuk kebutuhan pembelajaran dan kegiatan akademik.

Penggunaan dan pengembangan lebih lanjut dapat dilakukan untuk tujuan edukasi dengan tetap memperhatikan hak cipta serta izin dari pemilik project.

---

## 📞 Informasi Project

**GitHub Repository:** [Finalprojek_VESHub_Kel2](https://github.com/Moch-Irvan-wijaya/Finalprojek_VESHub_Kel2)

**GitHub:** [@Moch-Irvan-wijaya](https://github.com/Moch-Irvan-wijaya)

---

<div align="center">

# 🎮 VESHub

**Where Esports Meets Community**

*Building a Stronger Esports Community Through Technology.*

Developed with ❤️ using Laravel 12 & Laravel Sanctum.

</div>
