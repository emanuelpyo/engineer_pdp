# Engineering KPI & Breakdown Dashboard — PT. Primadaya Plastisindo Tbk (Solo)

Dashboard maintenance engineering untuk Plant Solo. Antarmuka React disajikan
langsung oleh Laravel — tanpa Vite dan tanpa dua server. JSX diprecompile
sekali menjadi JavaScript biasa sebelum disajikan.

## Menjalankan

```bash
cd backend
php artisan serve --host=127.0.0.1 --port=8010
```

Buka `http://127.0.0.1:8010`.

Database memakai PostgreSQL (`eng_dashboard`). Untuk menyiapkan dari nol:

```bash
createdb eng_dashboard
php artisan migrate --seed
```

## Konfigurasi

Salin `backend/.env.example` menjadi `backend/.env` dan isi:

| Variabel | Fungsi |
|---|---|
| `APP_KEY` | Kunci aplikasi (`php artisan key:generate`) |
| `DB_HOST` / `DB_PORT` / `DB_DATABASE` / `DB_USERNAME` / `DB_PASSWORD` | Koneksi PostgreSQL (default `eng_dashboard`) |
| `APP_URL` | Origin aplikasi; dipakai juga oleh aturan CORS |
| `APP_TIMEZONE` | `Asia/Jakarta` |
| `SANCTUM_EXPIRATION` | Umur token API dalam menit (default 480) |

Untuk produksi, set `APP_ENV=production`, `APP_DEBUG=false`, dan `APP_URL` ke
domain akhir, lalu jalankan `php artisan config:cache`.

## Akun

Login memakai **username + password**. Tidak ada pendaftaran mandiri; akun dibuat
oleh Admin lewat menu **Manajemen akun** di header dashboard.

| Peran | Username seeder | Hak akses |
|---|---|---|
| Admin | `admin` | Semua data, tambah/edit/hapus mesin dan log breakdown, export CSV, manajemen akun, reset data |
| User | `user` | Lihat dashboard dan export CSV (read only) |

Database yang sudah berjalan mungkin masih punya akun lama (`editor`, `viewer`,
`newadmin`); akun itu tidak dibuat ulang oleh seeder dan tidak dihapus.

Seeder membuat password awal **acak** dan mencetaknya satu kali di terminal saat
akun pertama kali dibuat — tidak ada password statis di source code. Untuk
otomasi, set `SEED_ADMIN_PASSWORD` / `SEED_USER_PASSWORD` sebelum menjalankan
seeder. `db:seed` bersifat idempoten: akun yang sudah ada **tidak** diubah dan
password-nya tidak pernah dikembalikan ke nilai bawaan.

Wajib ganti password setelah login pertama:

```bash
php artisan tinker --execute="App\Models\User::where('username','admin')->first()->update(['password' => Hash::make('GANTI_DENGAN_PASSWORD_KUAT')]);"
```

### Manajemen akun (Admin)

- Buat akun dengan username unik dan password awal; password hanya ditampilkan
  sekali saat dibuat, tidak pernah dikirim ulang oleh API.
- Ubah username/nama/email, reset password, ubah role, aktifkan/nonaktifkan akun.
- Akun nonaktif tidak bisa login dan seluruh tokennya dicabut; riwayat data
  operasional yang pernah dibuat tetap tersimpan.
- Admin tidak dapat mengubah atau menghapus akunnya sendiri, dan Admin terakhir
  tidak dapat dinonaktifkan, diturunkan role-nya, atau dihapus.

## Isi data

- 56 entri master mesin (58 unit) sesuai file engineering di root project
  (`engineering_kpi_breakdown_dashboard_*.html`).
- 35 log breakdown Januari–November 2026.
- Status PM awal: `CH 4` dan `E13`.

KPI dihitung dari data mentah, bukan disimpan sebagai angka jadi:

- Availability = (jam terjadwal − downtime) / jam terjadwal
- Jam terjadwal per unit: 1.440 (Q1–Q3), 960 (Q4), 5.280 (Jan–Nov)
- MTBF = jam operasi / jumlah insiden
- MTTR = total downtime / jumlah insiden
- Readiness = unit running / total unit (PM dan breakdown dikeluarkan)

## Import Excel/CSV (Breakdown Log)

Admin dapat menambah banyak breakdown log sekaligus dari file `.xlsx`, `.xls`,
atau `.csv` lewat tombol **Import** di tab **Log breakdown**.

Alur: pilih file → **preview** (tidak menyimpan apa pun) → periksa baris valid
dan baris ditolak → **Konfirmasi import**. Setiap baris divalidasi ulang di
server saat commit; payload dari client tidak dipercaya.

| Aturan | Nilai |
|---|---|
| Ukuran file maksimal | 5 MB |
| Baris valid maksimal | 2.000 per file |
| Hak akses | Admin saja (`403` untuk User) |
| Format ID | `BD-YYYY-NNN`, dibuat otomatis saat commit |
| Nomor urut | Tabel `breakdown_sequences`, atomic per tahun, tidak dipakai ulang |

Kolom yang dikenali (urutan bebas, nama kolom dicocokkan tanpa membedakan
huruf besar/kecil):

| Kolom | Wajib | Keterangan |
|---|---|---|
| `ID Log` | tidak | Harus kosong; ID dibuat sistem |
| `Tanggal` | ya | `YYYY-MM-DD`, `DD/MM/YYYY`, `DD-MM-YYYY`, atau sel tanggal Excel |
| `Kode Mesin` | ya | Harus ada di master mesin |
| `Nama Mesin` | tidak | Kalau diisi harus cocok dengan master |
| `Area/User` | tidak | Informasi area/departemen |
| `Kategori Kerusakan` | ya | Teks bebas |
| `Masalah` | ya | Teks bebas |
| `Tindakan Perbaikan` | ya | Teks bebas |
| `Downtime (Jam)` | ya | 0,1–500; menerima `1,5` (koma) |
| `Teknisi` | ya | Teks bebas |
| `Status` | ya | `Closed`, `Monitoring`, atau `In Progress` |

CSV menerima pemisah koma atau titik koma. Baris duplikat — di dalam file
maupun terhadap data yang sudah ada — ditolak dengan nomor baris aslinya.
Baris dengan kolom melebihi header ditolak agar data tidak bergeser kolom.

Template resmi bisa diunduh dari dialog import:

- `GET /api/logs/import/template/csv`
- `GET /api/logs/import/template/xlsx`

Endpoint import:

- `POST /api/logs/import/preview` — multipart `file`, hanya membaca file
- `POST /api/logs/import` — JSON `rows` berisi hasil preview; transaksi
  all-or-nothing saat satu baris gagal (misalnya ID bentrok)

Setelah deploy atau pull perubahan, jalankan migrasi tabel counter:

```bash
cd backend
php artisan migrate
```

Migrasi hanya membuat `breakdown_sequences` dan menghitung nomor lanjut dari ID
`BD-*` yang sudah ada; data mesin, user, dan log tidak diubah.

## Struktur

```
backend/
  app/                      API, model, policy, service
  app/Services/LogImportService.php   parsing, preview, commit import
  app/Services/LogSequence.php        nomor ID BD-YYYY-NNN atomic
  database/seeders/         data awal dari file HTML engineering
  public/app/app.jsx        sumber aplikasi React (JSX)
  public/app/app.js         hasil precompile — ini yang dimuat browser
  public/app/app.css        design system dashboard
  scripts/build-app.cjs     precompile app.jsx -> app.js (Babel, tanpa Vite)
  public/vendor/            React, ReactDOM, Chart.js, Babel build tool (lokal)
  resources/views/app.blade.php
frontend/                   frontend Vite lama — tidak dipakai lagi
```

## Build frontend

Setelah mengubah `public/app/app.jsx`, jalankan precompile:

```bash
cd backend
node scripts/build-app.cjs     # atau: npm run build:app
```

Babel Standalone tidak lagi dimuat di browser; hanya dipakai saat build. CSP
tidak lagi mengizinkan `unsafe-eval` maupun script inline.

## Test

```bash
cd backend
php artisan test          # seluruh feature test
php artisan test --filter ImportLogTest
```

`tests/Feature/FrontendAssetTest.php` memanggil `node --check`, jadi Node harus
tersedia di `PATH` saat menjalankan test.

## Frontend lama (opsional)

Folder `frontend/` adalah aplikasi Vite/React lama. Tidak dipakai lagi; Laravel
sudah menyajikan antarmuka baru dari `backend/public/app`. Kalau tetap ingin
menjalakkannya: `cd frontend && npm ci && npm run dev`.

## Troubleshooting

- **`Connection refused` ke PostgreSQL** — pastikan PostgreSQL jalan dan
  database `eng_dashboard` sudah dibuat, lalu cek `DB_*` di `.env`.
- **Login terblokir 429** — rate limit 5 percobaan per menit; tunggu sebentar.
- **KPI atau grafik tidak tampil** — buka console browser; biasanya token
  kedaluwarsa (minta login ulang) atau `APP_URL` tidak cocok dengan domain
  yang dipakai (CORS).
- **Setelah mengubah `.env`** — jalankan `php artisan config:clear`.

## Keamanan dan operasi

- Password di-hash (bcrypt). Login dibatasi 5 percobaan per menit per username+IP.
- Login gagal selalu mengembalikan pesan 401 yang sama, tanpa membocorkan apakah username terdaftar.
- Token API berlaku 480 menit (`SANCTUM_EXPIRATION`), lalu pengguna diminta login ulang.
- Semua endpoint tulis memakai policy `Admin`; role `User` hanya bisa membaca.
- Response diberi header CSP, `X-Frame-Options`, `nosniff`, dan `Referrer-Policy`.
- Tanggal log tidak boleh melewati hari ini (zona waktu `Asia/Jakarta`).
- Kode mesin dinormalisasi ke huruf besar dan spasi dirapikan; duplikat ditolak (422).
- Request API tanpa token atau token kedaluwarsa dijawab `401` JSON, bukan
  redirect ke halaman web.
- Menghapus mesin ikut menghapus riwayat breakdown-nya (foreign key cascade).
- Edit mesin wajib menyertakan `lock_version`. Request tanpa versi ditolak
  `422`; versi kedaluwarsa ditolak `409` sehingga perubahan Admin lain tidak
  tertimpa diam-diam.
- CORS hanya mengizinkan origin aplikasi. Saat deploy ke domain lain, set `APP_URL`
  ke domain tersebut lalu jalankan `php artisan config:clear`.
- Backup rutin: `pg_dump eng_dashboard > backup_$(date +%F).sql`.
- Restore diuji ke database terpisah (bukan database aktif):

```bash
createdb eng_dashboard_restore
psql -d eng_dashboard_restore -f backup.sql
# Bandingkan jumlah baris dan KPI sebelum mengganti database aktif.
```

- Password awal akun dibuat acak oleh seeder dan hanya dicetak sekali; `db:seed`
  tidak pernah menimpa akun atau data mesin/log yang sudah ada.

## Keamanan lanjutan

- **CSP aktif:** `script-src 'self'` tanpa `unsafe-eval` dan tanpa
  `unsafe-inline`. Semua script eksternal; tidak ada script inline di halaman.
  `style-src 'unsafe-inline'` masih dipakai karena React menulis atribut
  `style` dan Chart.js menulis style canvas.
- **`audit_logs.user_id`** masih `ON DELETE CASCADE`, padahal tabel ini belum
  dipakai kode aktif. Saat audit logging diaktifkan, jejak audit akan hilang
  bersama akun yang dihapus. Migrasi aman yang disarankan:
  1. Backup database.
  2. Drop foreign key lama, ubah `user_id` menjadi nullable.
  3. Tambahkan kembali foreign key dengan `nullOnDelete()`.
  4. Simpan snapshot nama/username pelaku di kolom audit agar riwayat tetap
     terbaca setelah akun dihapus.

  Jangan migrasi selama belum ada fitur yang menulis ke `audit_logs`.

## Catatan

- Semua aset JavaScript disimpan lokal di `public/vendor`, jadi dashboard tetap
  jalan tanpa internet. Font Inter/JetBrains Mono diambil dari Google Fonts.
- Hak tulis ditegakkan di server (policy Laravel), bukan hanya dengan
  menyembunyikan tombol di UI.
- Endpoint API: `/api/login`, `/api/logout`, `/api/user`, `/api/users`, `/api/machines`, `/api/logs`, `/api/logs/import*`.
