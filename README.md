# Engineering Dashboard

Dashboard internal untuk memantau aset engineering, breakdown log, dan KPI maintenance.

## Gambaran umum

Aplikasi menyediakan:

- Ringkasan KPI engineering.
- Filter area, kategori, dan rentang tanggal.
- Grafik downtime dan availability.
- Daftar aset mesin.
- Breakdown log.
- Riwayat maintenance.
- Import dan export laporan sesuai hak akses.

## Teknologi

- Laravel untuk runtime aplikasi dan API.
- React untuk antarmuka dashboard.
- Chart.js untuk visualisasi data.
- Database relasional untuk data aset, log, akun, dan histori maintenance.

Runtime aktif menyajikan aplikasi dari `backend/public/app/app.js`. File sumber JSX berada di `backend/public/app/app.jsx`.

## Menjalankan lokal

```bash
cd backend
php artisan serve --host=127.0.0.1 --port=8010
```

Buka `http://127.0.0.1:8010`.

## Build runtime

Setelah mengubah `backend/public/app/app.jsx`:

```bash
cd backend
npm run build:app
```

## Test

```bash
cd backend
php artisan test
```

## Struktur utama

```text
backend/
  app/                    API, model, policy, dan service
  database/               migration dan seeder
  public/app/              sumber serta hasil build runtime dashboard
  resources/views/         template Laravel
  routes/                  route aplikasi dan API
frontend/                  frontend lama, bukan runtime aktif
```

## Catatan keamanan

- Jangan commit file `.env`, password, token, dump database, atau data operasional sensitif.
- Gunakan `.env.example` sebagai referensi konfigurasi.
- Terapkan autentikasi dan hak akses sesuai role aplikasi.
- Jalankan backup serta operasi database pada lingkungan yang sesuai.
