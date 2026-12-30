# KelolaCut API

Backend REST API untuk aplikasi **KelolaCut – Aplikasi Manajemen Keuangan dan Operasional Barbershop Berbasis Android**.

## 🛠️ Teknologi yang Digunakan

- **Runtime & Framework**: Node.js (CommonJS), Express.js 5
- **Database & ORM**: PostgreSQL (`pg`), Sequelize ORM & Sequelize CLI
- **Validasi Input**: `express-validator`
- **Autentikasi & Keamanan**: JSON Web Token (`jsonwebtoken` – Access Token & Refresh Token), `bcrypt`, CORS
- **Konfigurasi & Deployment**: `dotenv`, `nodemon`, Vercel (`@vercel/node`)

## ✨ Fitur & Modul Utama

- **Autentikasi Owner (`/api/v1/auth`)**: Registrasi (aturan satu akun Owner dalam transaksi database), login, profil Owner (`/me`), logout, dan pembaruan token (*refresh token*).
- **Manajemen Karyawan & Riwayat Gaji (`/api/v1/barbers`)**: CRUD data karyawan dengan gaji awal Rp3.000.000, pengaturan status aktif/nonaktif, *soft-delete* otomatis jika sudah memiliki riwayat gaji/pembayaran, perubahan gaji berlaku efektif mulai tanggal 1 bulan berikutnya, serta riwayat perubahan gaji.
- **Inventaris & Pergerakan Stok (`/api/v1/inventory`)**: CRUD data barang (validasi duplikasi nama aktif), deteksi stok rendah otomatis berdasarkan stok minimum, pencatatan Stok Masuk dan Stok Keluar (*immutable*, menolak stok negatif), *soft-delete* jika memiliki riwayat stok, serta transaksi atomik pencatatan pengeluaran (`Pembelian Barang`) saat stok masuk berasal dari pembelian.
- **Pemasukan & Pengeluaran (`/api/v1/incomes`, `/api/v1/expenses`)**: Pencatatan manual dengan pencarian, filter kategori, filter rentang tanggal, perhitungan total, serta proteksi data terhubung (pengeluaran kategori `Gaji` tidak dapat dibuat manual, diubah, maupun dihapus; pengeluaran terhubung stok tidak dapat dihapus dan hanya dapat mengubah nominal, tanggal, metode pembayaran, dan catatan).
- **Pembayaran Gaji (`/api/v1/salary-payments`)**: Ringkasan status pembayaran per periode (`YYYY-MM`), konfirmasi pembayaran gaji (*immutable*) dalam transaksi atomik yang otomatis membuat pengeluaran kategori `Gaji`, serta riwayat pembayaran dengan filter periode, karyawan, dan pencarian nama.
- **Dashboard & Laporan Keuangan (`/api/v1/dashboard`, `/api/v1/reports`)**: Ringkasan performa bisnis (pemasukan, pengeluaran, keuntungan bersih, karyawan aktif, total barang, status gaji, stok rendah, grafik pendapatan) serta laporan keuangan terpadu dengan validasi preset (`bulan_ini`, `tahun_ini`) maupun rentang tanggal (`start`–`end`).
- **Health Check (`/health`)**: Pengecekan status API dan konektivitas database PostgreSQL.

## 🚀 Cara Menjalankan di Lokal

1. **Clone repository dan instal dependencies**

```bash
git clone https://github.com/FathurRahman0/0090_API_KelolaCut.git
cd 0090_API_KelolaCut
npm install
```

2. **Konfigurasi environment**

Salin `.env.example` menjadi `.env`, lalu sesuaikan kredensial PostgreSQL (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_SSL`) dan secret JWT:

```bash
cp .env.example .env
```

3. **Jalankan migration database**

```bash
npx sequelize-cli db:migrate
```

4. **Jalankan server**

```bash
# Mode development (nodemon)
npm run dev

# Atau mode produksi
npm start
```

Endpoint API berjalan di `http://127.0.0.1:3000/api/v1/` dan health check di `http://127.0.0.1:3000/health` (sesuaikan dengan `PORT` pada `.env`).

## 📅 Riwayat Progres Pengembangan

📅 **Minggu 9 (24 November 2026)**

- **Inisialisasi Proyek Backend**: Pembuatan repository `0090_API_KelolaCut` menggunakan Node.js dan Express.js.
- **Konfigurasi Dependencies**: Instalasi Express.js, Sequelize ORM, PostgreSQL driver (`pg`), dotenv, CORS, bcrypt, dan jsonwebtoken.
- **Struktur Folder Backend**: Pembuatan struktur folder `src` yang terdiri dari `config`, `controllers`, `middlewares`, `models`, `routes`, `services`, `validators`, dan `utils`, serta folder `database/migrations` dan `database/seeds`.
- **Konfigurasi Environment**: Pembuatan file `.env` untuk konfigurasi lokal dan `.env.example` sebagai template variabel lingkungan.
- **Konfigurasi Database**: Pembuatan `database.js` menggunakan Sequelize untuk mengatur koneksi ke database PostgreSQL.
- **Inisialisasi Express Server**: Pembuatan `app.js` untuk konfigurasi Express, middleware CORS, JSON parser, dan endpoint utama `/`.
- **Menjalankan API**: Pembuatan `server.js` untuk menjalankan server dan melakukan autentikasi koneksi database. Pengujian endpoint utama berhasil menampilkan respons JSON `KelolaCut API is running!`.

📅 **Minggu 10 (25 November 2026)**

- **Konfigurasi Sequelize CLI**: Pembuatan file `.sequelizerc` untuk menentukan lokasi file konfigurasi database, model, migration, dan seed.
- **Pengujian Sequelize CLI**: Menjalankan perintah `npx sequelize-cli --help` untuk memastikan Sequelize CLI berhasil dikenali dan menyediakan perintah pengelolaan database, migration, model, dan seeder.

📅 **Minggu 11 (28–29 November 2026)**

- **Penyesuaian Konfigurasi Sequelize CLI**: Pembuatan `src/config/config.cjs` (format CommonJS agar kompatibel dengan Sequelize CLI) dan penyesuaian `.sequelizerc` agar menggunakan file tersebut.
- **Migration & Model Users**: Pembuatan migration `create-users` dan model `User` (`src/models/User.model.js`) dengan Sequelize.
- **Utilitas JWT & Error Handling**: Pembuatan `src/utils/jwt.js` (pembuatan dan verifikasi Access Token 15 menit & Refresh Token 7 hari) serta `src/utils/appError.js` (`AppError`, `sendError`, `toId`).
- **Middleware Autentikasi & Validasi**: Pembuatan `src/middlewares/auth.middleware.js` (verifikasi `Bearer Token`) dan `src/middlewares/validate.middleware.js` (handler hasil `express-validator`).
- **Modul Autentikasi v1 (`/api/v1/auth`)**: Migrasi validasi ke `src/validations/auth.validation.js`, implementasi `AuthService` dengan transaksi aturan satu akun Owner (`409`), login (`401` jika gagal), pembaruan token (`/refresh`), logout (`/logout`), dan profil Owner (`/me`).
- **Pengujian Postman**: Registrasi berhasil, registrasi kedua ditolak, validasi input, login berhasil, login dengan password salah, login dengan email tidak terdaftar, dan login dengan body kosong.

📅 **Minggu 12 (Desember 2026)**

- **Migration & Model Karyawan**: Pembuatan migration `barbers` (gaji awal bawaan Rp3.000.000) dan `salary_histories` beserta model `Barber` dan `SalaryHistory`.
- **Validasi & CRUD Karyawan (`/api/v1/barbers`)**: Pembuatan `barber.validation.js`, `barber.service.js`, `barber.controller.js`, dan `barber.routes.js` untuk kelola data karyawan (nama, telepon, alamat, foto, tanggal bergabung, dan status aktif/nonaktif).
- **Aturan Gaji & Soft-Delete Kondisional**: Implementasi perubahan gaji berlaku efektif mulai tanggal 1 bulan berikutnya (bulan berjalan tetap memakai gaji lama), riwayat perubahan gaji, serta *soft-delete* (`status_aktif = false`) jika karyawan memiliki riwayat gaji/pembayaran dan hapus permanen jika belum memiliki riwayat.

📅 **Minggu 13 (Desember 2026)**

- **Migration & Model Inventaris**: Pembuatan migration `inventory` dan `stock_movements` (dengan relasi opsional `id_expense`) beserta model `Inventory` dan `StockMovement`.
- **Validasi & CRUD Inventaris (`/api/v1/inventory`)**: Implementasi kelola barang dengan validasi nama aktif duplikat (`409`), deteksi `stok_rendah` (`/low-stock`), dan *soft-delete* kondisional jika barang sudah memiliki riwayat pergerakan stok.
- **Pergerakan Stok Atomik & Immutable**: Implementasi `POST /:id/stock-in`, `POST /:id/stock-out`, dan `GET /:id/movements` dalam transaksi ber-lock (tanpa endpoint ubah/hapus). Stok keluar menolak pengurangan yang membuat stok negatif (`400`), sedangkan stok masuk dari pembelian otomatis mencatat pengeluaran kategori `Pembelian Barang`.

📅 **Minggu 14 (Desember 2026)**

- **Migration & Model Keuangan**: Pembuatan migration `incomes`, `expenses`, dan `salary_payments` (dengan unique index `uq_salary_barber_periode`) beserta model `Income`, `Expense`, dan `SalaryPayment`.
- **Modul Pemasukan & Pengeluaran (`/api/v1/incomes`, `/api/v1/expenses`)**: Implementasi CRUD pemasukan dan pengeluaran operasional dengan pencarian, filter kategori, filter rentang tanggal, serta kalkulasi total.
- **Proteksi Pengeluaran Terhubung**: Penolakan pembuatan manual, pengubahan, dan penghapusan pengeluaran kategori `Gaji` (`403`); pengeluaran yang terhubung dengan `StockMovement` tidak dapat dihapus (`403`) dan hanya dapat memperbarui nominal, tanggal, metode pembayaran, dan catatan melalui `updateExpenseValidation`.
- **Modul Pembayaran Gaji (`/api/v1/salary-payments`)**: Implementasi `GET /overview`, konfirmasi pembayaran gaji (`POST /`) *immutable* dalam transaksi atomik yang otomatis membuat pengeluaran kategori `Gaji`, serta `GET /` untuk riwayat pembayaran dengan filter periode dan karyawan.

📅 **Minggu 15 (Desember 2026)**

- **Relasi Model & Utilitas Periode**: Registrasi seluruh relasi model di `src/models/index.js`, penambahan utilitas tanggal WIB & resolusi periode di `src/utils/dateHelper.js`, serta validasi query periode (`start`, `end`, `preset`) di `src/validations/period.validation.js`.
- **Modul Dashboard & Laporan Keuangan (`/api/v1/dashboard`, `/api/v1/reports`)**: Implementasi ringkasan dashboard (pemasukan, pengeluaran, keuntungan bersih, ringkasan gaji, karyawan aktif, total barang, stok rendah, grafik pendapatan) dan laporan keuangan per periode dengan validasi rentang tanggal (`start <= end`) maupun preset (`bulan_ini`, `tahun_ini`).
- **Integrasi Entry Point, Konfigurasi Cloud, & Deployment**: Penyatuan router di `src/routes/v1/index.js`, pembaruan `src/app.js` (`/health` & global error handler), `src/server.js`, konfigurasi PostgreSQL SSL & parser `DECIMAL` (`src/config/database.js`, `src/config/config.cjs`), `package.json`, `.env.example`, dan konfigurasi serverless `vercel.json`.
- **Audit Kesesuaian SRS & Dokumentasi**: Verifikasi kesesuaian aturan SRS KelolaCut pada seluruh modul serta pembaruan dokumentasi `README.md`.
