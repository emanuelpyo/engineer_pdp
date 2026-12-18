/* Engineering KPI & Breakdown Dashboard — PT. Primadaya Plastisindo Tbk (Solo)
 * React 18 (UMD) + Chart.js, tanpa build step. Disajikan langsung oleh Laravel.
 */
const {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback
} = React;

/* ------------------------------------------------------------------ utils */
const TOKEN_KEY = 'pdp_eng_token';
const LANGUAGE_KEY = 'app-language';
const languageText = (text, language) => translateText(text, language);
const validLanguage = value => ['id', 'en'].includes(value) ? value : 'id';
const UI_TRANSLATIONS = {
  id: {
    'Logout': 'Keluar',
    'Konfirmasi logout': 'Konfirmasi keluar',
    'Yakin ingin keluar?': 'Yakin ingin keluar dari aplikasi?',
    'Keluar aplikasi': 'Keluar aplikasi'
  },
  en: {
    'Dashboard': 'Dashboard',
    'Breakdown Logs': 'Breakdown Logs',
    'Histori Maintenance': 'Maintenance History',
    'Manajemen Akun': 'Account Management',
    'Pengelolaan': 'Management',
    'Logout': 'Log out',
    'Konfirmasi logout': 'Confirm log out',
    'Yakin ingin keluar?': 'Are you sure you want to log out?',
    'Keluar aplikasi': 'Log out',
    'Dashboard gagal ditampilkan': 'Dashboard failed to load',
    'Memeriksa sesi…': 'Checking session…',
    'Navigation': 'Navigation',
    'Tambah histori': 'Add history',
    'Hapus histori terpilih': 'Delete selected history',
    'Histori Maintenance': 'Maintenance History',
    'Catatan pekerjaan engineering per mesin': 'Engineering work records by machine',
    'Akun': 'Accounts',
    'Aktif': 'Active',
    'Nonaktif': 'Inactive',
    'Tutup': 'Close',
    'Edit': 'Edit',
    'Filter': 'Filter',
    'Reset': 'Reset',
    'Terapkan filter': 'Apply filter',
    'Pilih semua': 'Select all',
    'Hapus': 'Delete',
    'Memuat histori…': 'Loading history…',
    'Belum ada histori': 'No history yet',
    'Semua status': 'All statuses',
    'Semua mesin': 'All machines',
    'Semua teknisi': 'All technicians',
    'Username': 'Username',
    'Password': 'Password',
    'Login': 'Log in',
    'Memeriksa…': 'Checking…',
    'Filter dashboard': 'Dashboard filters',
    'Semua area': 'All areas',
    'Semua kategori': 'All categories',
    'Analisis performa': 'Performance analysis',
    'Grafik aktif': 'Active chart',
    'Tren downtime & availability': 'Downtime & availability trend',
    'Downtime per area': 'Downtime by area',
    'Top 8 mesin · downtime tertinggi': 'Top 8 machines · highest downtime',
    'Akar masalah': 'Root causes',
    'Asset availability': 'Asset availability',
    'Asset readiness': 'Asset readiness',
    'Total downtime': 'Total downtime',
    'Waktu operasi': 'Operating time',
    'insiden breakdown': 'breakdown incidents',
    'Perlu evaluasi': 'Needs review',
    'Respon cepat': 'Fast response',
    'On target': 'On target',
    'No data': 'No data',
    'Tidak ada data': 'No data',
    'Halaman sebelumnya': 'Previous page',
    'Halaman berikutnya': 'Next page',
    'Tambah akun baru': 'Add new account',
    'Simpan perubahan': 'Save changes',
    'Buat akun': 'Create account',
    'Konfirmasi': 'Confirm',
    'Batal': 'Cancel',
    'Hapus akun': 'Delete account',
    'Akun dibuat': 'Account created',
    'Akun diperbarui': 'Account updated',
    'Akun dihapus': 'Account deleted',
    'Akun dinonaktifkan': 'Account disabled',
    'Akun diaktifkan kembali': 'Account reactivated',
    'Histori dihapus': 'History deleted',
    'Log breakdown dihapus': 'Breakdown log deleted',
    'Tampilkan password': 'Show password',
    'Sembunyikan password': 'Hide password',
    'Data mesin diperbarui': 'Machine data updated',
    'Mesin baru ditambahkan': 'New machine added',
    'Tambah master mesin': 'Add machine',
    'Perubahan langsung memengaruhi perhitungan KPI dan kesiapan aset.': 'Changes directly affect KPI and asset readiness.',
    'Kode mesin': 'Machine code',
    'Jumlah unit': 'Units',
    'Nama mesin': 'Machine name',
    'Area / user departemen': 'Area / department',
    'Kategori': 'Category',
    'Nama': 'Name',
    'Aksi': 'Actions',
    'ID dibuat': 'Created ID',
    'Baris': 'Row',
    'Tanggal': 'Date',
    'Masalah': 'Problem',
    'Masalah & tindakan': 'Problem & action',
    'ID': 'ID',
    'Area': 'Area',
    'Unit': 'Units',
    'Frekuensi': 'Frequency',
    'Availability': 'Availability',
    'Pilih semua log yang ditampilkan': 'Select all displayed logs',
    'Pilih semua histori yang ditampilkan': 'Select all displayed history',
    'Akses dibedakan': 'Access differs',
    'dapat menambah dan mengubah data': 'can add and edit data',
    'hanya dapat melihat dashboard dan mengunduh laporan': 'can only view the dashboard and download reports',
    'Tidak ada baris valid': 'No valid rows',
    'Perbaiki file lalu unggah ulang.': 'Fix the file and upload it again.',
    'Waktu': 'Time',
    'Aktivitas': 'Activity',
    'Status kerja': 'Work status',
    'Kondisi mesin': 'Machine condition',
    'Pilih atau ketik kategori': 'Select or type category',
    'Simpan mesin': 'Save machine',
    'Log breakdown diperbarui': 'Breakdown log updated',
    'Log breakdown ditambahkan': 'Breakdown log added',
    'Input laporan breakdown': 'Add breakdown report',
    'Setiap log langsung memperbarui availability, MTBF, dan MTTR.': 'Each log updates availability, MTBF, and MTTR.',
    'Tanggal kejadian': 'Incident date',
    'Kategori kerusakan': 'Failure category',
    'Masalah / gejala': 'Problem / symptom',
    'Tindakan perbaikan': 'Corrective action',
    'Nama teknisi': 'Technician name',
    'Status pengerjaan': 'Work status',
    'Disimpan dalam jam. Contoh: 13 menit = 0,2167 jam.': 'Stored in hours. Example: 13 minutes = 0.2167 hours.',
    'Akun dibuat': 'Account created',
    'Akun diperbarui': 'Account updated',
    'Akun dihapus': 'Account deleted',
    'Bahasa aplikasi': 'Application language',
    'Tambah akun': 'Add account',
    'Manajemen akun': 'Account management',
    'Memuat daftar akun…': 'Loading accounts…',
    'Filter histori': 'History filter',
    'Semua ID atau mesin': 'All IDs or machines',
    'Cari ID atau mesin': 'Search ID or machine',
    'Status pengerjaan': 'Work status',
    'Dari tanggal': 'From date',
    'Sampai tanggal': 'To date',
    'Terapkan': 'Apply',
    'Tabel histori maintenance': 'Maintenance history table',
    'Detail histori': 'History details',
    'Waktu maintenance': 'Maintenance time',
    'Teknisi / engineering': 'Technician / engineering',
    'Jenis aktivitas': 'Activity type',
    'Kondisi mesin': 'Machine condition',
    'Deskripsi pekerjaan': 'Work description',
    'Hasil pekerjaan / temuan': 'Work result / findings',
    'Dicatat oleh': 'Recorded by',
    'Dibuat': 'Created',
    'Diperbarui': 'Updated',
    'Tambah histori maintenance': 'Add maintenance history',
    'Tanggal & waktu': 'Date & time',
    'Catatan': 'Notes',
    'Mesin': 'Machine',
    'mesin': 'machine',
    'Input laporan breakdown': 'Add breakdown report',
    'Setiap log langsung memperbarui availability, MTBF, dan MTTR.': 'Each log updates availability, MTBF, and MTTR.',
    'Tambah master mesin': 'Add machine',
    'Admin': 'Admin',
    'User · read only': 'User · read only',
    'Manajemen akun': 'Account management',
    'Tambah akun': 'Add account',
    'Memuat daftar akun…': 'Loading accounts…',
    'Aktif': 'Active',
    'Nonaktif': 'Inactive',
    'Role': 'Role',
    'Nama': 'Name',
    'Aksi': 'Actions',
    'Email': 'Email',
    'Nama lengkap': 'Full name',
    'Password awal': 'Initial password',
    'Edit akun': 'Edit account',
    'Kode mesin': 'Machine code',
    'Jumlah unit': 'Units',
    'Nama mesin': 'Machine name',
    'Area / user departemen': 'Area / department',
    'Kategori kerusakan': 'Failure category',
    'Tanggal kejadian': 'Incident date',
    'Downtime': 'Downtime',
    'Masalah / gejala': 'Problem / symptom',
    'Tindakan perbaikan': 'Corrective action',
    'Teknisi': 'Technician',
    'Status': 'Status',
    'Tambah akun baru': 'Add new account',
    'Password baru (kosongkan jika tidak diubah)': 'New password (leave blank to keep)',
    'Nonaktifkan': 'Deactivate',
    'Aktifkan kembali': 'Reactivate',
    'Import selesai': 'Import completed',
    'Export CSV selesai': 'CSV export completed',
    'Export Excel selesai': 'Excel export completed',
    'Export gagal': 'Export failed',
    'Histori ditambahkan': 'History added',
    'Histori diperbarui': 'History updated',
    'Mesin dihapus': 'Machine deleted',
    'KPI dihitung ulang.': 'KPI recalculated.',
    'Log breakdown dihapus': 'Breakdown log deleted',
    'Pilih rentang periode': 'Choose date range',
    'Periode': 'Period',
    'Mulai': 'Start',
    'Akhir': 'End',
    'Semua periode': 'All time',
    '7 hari terakhir': 'Last 7 days',
    '30 hari terakhir': 'Last 30 days',
    'Bulan ini': 'This month',
    'Tahun ini': 'This year',
    'Master mesin': 'Machine master',
    'Tidak ada mesin yang cocok': 'No matching machines',
    'Tidak ada log yang cocok': 'No matching logs',
    'Ubah filter atau tambahkan catatan maintenance.': 'Change filter or add a maintenance record.',
    'Ubah kata kunci atau filter status.': 'Change search term or status filter.',
    'Ubah kata kunci atau filter status.': 'Change search term or status filter.',
    'Identitas pencatat diambil otomatis dari akun yang login.': 'Recorder identity is taken from the signed-in account.',
    'Pilih mesin…': 'Select machine…',
    'Status sebelum': 'Status before',
    'Status setelah': 'Status after',
    'Hasil pekerjaan / temuan': 'Work result / findings',
    'Export breakdown logs': 'Export breakdown logs',
    'Cari data': 'Search data',
    'Master mesin': 'Machine master',
    'Riwayat breakdown dan tindakan perbaikan': 'Breakdown history and corrective actions',
    'Daftar aset engineering dan ringkasan KPI per mesin': 'Engineering assets and KPI summary per machine',
    'Tindakan:': 'Action:',
    'Contoh: E17 / CH 15': 'Example: E17 / CH 15',
    'Contoh: Mesin Ekstruder BNL 50 Auto Cut': 'Example: BNL 50 Auto Cut Extruder',
    'STRAW / CCM / UTILITY': 'STRAW / CCM / UTILITY',
    'Pilih atau ketik kategori': 'Select or type category',
    'Contoh: 13': 'Example: 13',
    'Contoh: 1.5': 'Example: 1.5',
    'Disimpan dalam jam. Contoh: 13 menit = 0,2167 jam.': 'Stored in hours. Example: 13 minutes = 0.2167 hours.',
    'Contoh: Motor utama trip overload, heater zone 2 mati…': 'Example: Main motor overload trip, heater zone 2 off…',
    'Contoh: Penggantian kontaktor & reset thermal overload relay…': 'Example: Replace contactor and reset thermal overload relay…',
    'Nama teknisi': 'Technician name',
    'contoh: b.adi': 'example: b.adi',
    'Admin — penuh, termasuk manajemen akun': 'Admin — full access, including account management',
    'Nama yang ditampilkan di header': 'Name displayed in header',
    'Masukkan password baru': 'Enter new password',
    'Masukkan password': 'Enter password',
    'Pilih mesin…': 'Select machine…',
    'Delete selected logs': 'Delete selected logs',
    'Filter status': 'Status filter',
    'Export breakdown logs': 'Export breakdown logs',
    'Dashboard gagal ditampilkan': 'Dashboard failed to load',
    'Muat ulang': 'Reload',
    'Terjadi kesalahan di antarmuka. Muat ulang halaman; kalau berulang, laporkan ke admin beserta waktu kejadiannya.': 'Interface error. Reload page; if it repeats, report it to admin with time.',
    'MH-0001, kode atau nama mesin…': 'MH-0001, machine code or name…',
    'Tidak ada catatan ditampilkan': 'No records displayed',
    'catatan': 'records',
    'Cari kode, nama mesin, area…': 'Search code, machine name, area…',
    'Cari ID, mesin, masalah, teknisi…': 'Search ID, machine, issue, technician…',
    'Tambah mesin': 'Add machine',
    'Input log': 'Add log',
    'Daftar mesin mobile': 'Mobile machine list',
    'Tindakan:': 'Action:',
    'Export CSV': 'Export CSV',
    'Export Excel (.xlsx)': 'Export Excel (.xlsx)',
    'Terjadi kesalahan pada server.': 'Server error.',
    'Satuan downtime': 'Downtime unit',
    'Menit': 'Minutes',
    'Jam': 'Hours',
    'Disimpan dalam jam. Contoh: 13 menit = 0,2167 jam.': 'Stored in hours. Example: 13 minutes = 0.2167 hours.',
    'Simpan perubahan': 'Save changes',
    'Simpan mesin': 'Save machine',
    'Simpan log': 'Save log',
    'Mesin sedang dalam jadwal preventive maintenance (PM)': 'Machine is scheduled for preventive maintenance (PM)',
    'Contoh: E17 / CH 15': 'Example: E17 / CH 15',
    'Contoh: Mesin Ekstruder BNL 50 Auto Cut': 'Example: BNL 50 Auto Cut Extruder',
    'STRAW / CCM / UTILITY': 'STRAW / CCM / UTILITY',
    'Pilih atau ketik kategori': 'Select or type category',
    'Contoh: 13': 'Example: 13',
    'Contoh: 1.5': 'Example: 1.5',
    'Contoh: Motor utama trip overload, heater zone 2 mati…': 'Example: Main motor overload trip, heater zone 2 off…',
    'Contoh: Penggantian kontaktor & reset thermal overload relay…': 'Example: Replace contactor and reset thermal overload relay…',
    'Nama teknisi': 'Technician name',
    'Masukkan password baru': 'Enter new password',
    'Masukkan password': 'Enter password',
    'Data sudah tersimpan; KPI dihitung ulang.': 'Data saved; KPI recalculated.',
    'log berhasil diimport.': 'log imported successfully.',
    'Belum punya format? Unduh template:': 'Need a format? Download template:',
    'baris valid': 'valid rows',
    'baris ditolak': 'rejected rows',
    'ID log akan dibuat saat konfirmasi.': 'Log IDs will be created on confirmation.',
    'Perbaiki baris berikut sebelum import:': 'Fix these rows before importing:',
    'Konfirmasi import': 'Confirm import',
    'Navigasi utama': 'Main navigation',
    'Navigasi mobile': 'Mobile navigation',
    'Perluas sidebar': 'Expand sidebar',
    'Ciutkan sidebar': 'Collapse sidebar',
    'Team workspace': 'Team workspace',
    'Akun': 'Accounts',
    'Filter histori maintenance': 'Maintenance history filter',
    'aktif': 'active',
    'Dari tanggal': 'From date',
    'Sampai tanggal': 'To date',
    'catatan': 'records',
    'Tambah histori': 'Add history',
    'Pilih semua': 'Select all',
    'Tindakan ini tidak dapat dibatalkan.': 'This action cannot be undone.',
    'Pilih mesin…': 'Select machine…',
    'Filter data': 'Data filter',
    'Kategori mesin': 'Machine category',
    'Tren': 'Trend',
    'Penyebab': 'Causes',
    'Tambah mesin': 'Add machine',
    'Delete selected logs': 'Delete selected logs',
    'Filter status': 'Status filter',
    'Import': 'Import',
    'Export': 'Export',
    'Closed': 'Closed',
    'Monitoring': 'Monitoring',
    'In Progress': 'In Progress'
  }
};
function translateText(text, language) {
  if (language === 'en') return UI_TRANSLATIONS.en[text] || text;
  return UI_TRANSLATIONS.id[text] || text;
}
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTHS_FULL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const LOG_CATEGORIES = ['Elektrikal', 'Mekanikal', 'Utility/Cooling', 'Sensor/Control', 'Pneumatik/Hidrolik', 'Mold/Tooling'];
const PAGE_SIZE = 10;
function formatDuration(hours) {
  const totalMinutes = Math.round(Number(hours || 0) * 60);
  const wholeHours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (wholeHours === 0) return `${minutes} menit`;
  if (minutes === 0) return `${wholeHours} jam`;
  return `${wholeHours} jam ${minutes} menit`;
}
const getToken = () => localStorage.getItem(TOKEN_KEY) || '';
const setToken = t => localStorage.setItem(TOKEN_KEY, t);
const clearToken = () => localStorage.removeItem(TOKEN_KEY);
function api(path, options = {}) {
  const {
    method = 'GET',
    body,
    locale
  } = options;
  const activeLocale = validLanguage(locale || localStorage.getItem(LANGUAGE_KEY));
  const headers = {
    Accept: 'application/json',
    'X-Locale': activeLocale
  };
  const token = getToken();
  if (token) headers.Authorization = 'Bearer ' + token;
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';
  return fetch('/api' + path, {
    method,
    headers,
    body: body === undefined || isForm ? body : JSON.stringify(body)
  }).then(async res => {
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401 && path !== '/login') {
        clearToken();
        window.location.reload();
      }
      let message = data.message || 'Terjadi kesalahan pada server.';
      if (data.errors) {
        const first = Object.values(data.errors)[0];
        if (Array.isArray(first) && first.length) message = first[0];
      }
      const err = new Error(message);
      err.status = res.status;
      throw err;
    }
    return data;
  });
}
async function fetchAllPages(path) {
  const rows = [];
  let page = 1;
  let last = 1;
  do {
    const res = await api(`${path}?per_page=500&page=${page}`);
    rows.push(...(res.data || []));
    last = res.meta?.last_page || 1;
    page += 1;
  } while (page <= last);
  return rows;
}
const fmt = (value, digits = 0) => Number(value || 0).toLocaleString('id-ID', {
  minimumFractionDigits: digits,
  maximumFractionDigits: digits
});
function todayLocalISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function fmtDate(iso) {
  if (!iso) return '-';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${String(d).padStart(2, '0')} ${MONTHS_SHORT[m - 1]} ${y}`;
}
const addDays = (iso, amount) => {
  const date = new Date(`${iso}T00:00:00`);
  date.setDate(date.getDate() + amount);
  return date.toISOString().slice(0, 10);
};
const diffDays = (start, end) => Math.max(0, Math.floor((new Date(`${end}T00:00:00`) - new Date(`${start}T00:00:00`)) / 86400000) + 1);
const dateRangeLabel = range => range?.start && range?.end ? `${fmtDate(range.start)} – ${fmtDate(range.end)}` : 'Semua periode';
const currentWeekRange = () => {
  const today = todayLocalISO();
  const day = new Date(`${today}T00:00:00`).getDay() || 7;
  const start = addDays(today, 1 - day);
  return {
    start,
    end: addDays(start, 6) > today ? today : addDays(start, 6)
  };
};
const periodRange = (range, logs) => {
  if (range?.all) {
    const dates = logs.map(log => log.date).filter(Boolean).sort();
    return dates.length ? {
      start: dates[0],
      end: dates[dates.length - 1]
    } : null;
  }
  return range;
};

// Operasional perusahaan: 3 shift dengan total 9 jam efektif per unit per hari.
// Perhitungan memakai seluruh hari kalender karena sistem belum menyimpan kalender kerja/libur.
const OPERATING_HOURS_PER_DAY = 9;
const scheduledHours = (range, totalUnits, today = todayLocalISO()) => {
  if (!range || !totalUnits) return 0;
  const end = range.end > today ? today : range.end;
  if (end < range.start) return 0;
  return diffDays(range.start, end) * OPERATING_HOURS_PER_DAY * totalUnits;
};
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const sum = (rows, pick) => rows.reduce((acc, r) => acc + Number(pick(r) || 0), 0);
function initials(name) {
  return String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

/* ------------------------------------------------------------------ icons */
const ICON_PATHS = {
  activity: ['M22 12h-4l-3 9L9 3l-3 9H2'],
  server: ['M4 4h16v6H4z', 'M4 14h16v6H4z', 'M7 7h.01', 'M7 17h.01'],
  plusCircle: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 8v8', 'M8 12h8'],
  download: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M7 10l5 5 5-5', 'M12 15V3'],
  upload: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M17 8l-5-5-5 5', 'M12 3v12'],
  search: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z', 'M21 21l-4.35-4.35'],
  x: ['M18 6L6 18', 'M6 6l12 12'],
  left: ['M15 18l-6-6 6-6'],
  right: ['M9 18l6-6-6-6'],
  pencil: ['M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z'],
  trash: ['M3 6h18', 'M8 6V4h8v2', 'M19 6l-1 14H6L5 6', 'M10 11v6', 'M14 11v6'],
  history: ['M3 12a9 9 0 1 0 3-6.7L3 8', 'M3 3v5h5', 'M12 7v5l3 2'],
  shield: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z'],
  user: ['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2', 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
  logout: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'M16 17l5-5-5-5', 'M21 12H9'],
  filter: ['M22 3H2l8 9.46V19l4 2v-8.54L22 3z'],
  gauge: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 12l4-4'],
  wrench: ['M14.7 6.3a4 4 0 0 0 5 5L21 21H3l9.3-9.3a4 4 0 0 1 2.4-5.4z'],
  clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7v5l3 2'],
  alert: ['M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z', 'M12 9v4', 'M12 17h.01'],
  check: ['M20 6L9 17l-5-5'],
  eye: ['M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
  eyeOff: ['M17.94 17.94A10.5 10.5 0 0 1 12 19c-7 0-11-8-11-8a21 21 0 0 1 5.06-5.94', 'M9.9 4.24A9.9 9.9 0 0 1 12 4c7 0 11 8 11 8a21 21 0 0 1-3.22 4.31', 'M14.12 14.12A3 3 0 1 1 9.88 9.88', 'M1 1l22 22'],
  tool: ['M14.7 6.3a4 4 0 0 0 5 5L21 21H3l9.3-9.3a4 4 0 0 1 2.4-5.4z'],
  database: ['M12 8c4.4 0 8-1.3 8-3s-3.6-3-8-3-8 1.3-8 3 3.6 3 8 3z', 'M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5', 'M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6'],
  menu: ['M3 6h18', 'M3 12h18', 'M3 18h18'],
  chevronsLeft: ['M11 17l-5-5 5-5', 'M18 17l-5-5 5-5'],
  chevronsRight: ['M13 17l5-5-5-5', 'M6 17l5-5-5-5'],
  clipboard: ['M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2', 'M9 2h6v4H9z', 'M9 12h6', 'M9 16h4']
};
function Icon({
  name,
  size = 16
}) {
  const paths = ICON_PATHS[name] || ICON_PATHS.activity;
  return /*#__PURE__*/React.createElement("svg", {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true"
  }, paths.map((d, i) => /*#__PURE__*/React.createElement("path", {
    key: i,
    d: d
  })));
}

/* ---------------------------------------------------------------- derived */
function computeKpi(machines, logs, range) {
  const totalUnits = sum(machines, m => m.units || 1);
  const totalScheduled = scheduledHours(range, totalUnits);
  const seen = new Set();
  const validLogs = logs.filter(log => {
    const downtime = Number(log.downtime);
    const key = [log.id, log.machine_code, log.date, log.issue, downtime].join('|');
    if (seen.has(key) || !Number.isFinite(downtime) || downtime < 0) return false;
    seen.add(key);
    return true;
  });
  const totalDowntime = sum(validLogs, l => l.downtime);
  const incidents = validLogs.length;
  const openIssues = validLogs.filter(l => l.status === 'In Progress').length;
  const availability = totalScheduled > 0 ? clamp((totalScheduled - totalDowntime) / totalScheduled * 100, 0, 100) : 0;
  const operatingHours = Math.max(totalScheduled - totalDowntime, 0);
  const mtbf = incidents > 0 ? operatingHours / incidents : 0;
  const mttr = incidents > 0 ? totalDowntime / incidents : 0;
  const activeBreakdown = new Set(validLogs.filter(l => l.status === 'In Progress').map(l => l.machine_code));
  let run = 0,
    pm = 0,
    breakdown = 0;
  machines.forEach(m => {
    const units = Number(m.units || 1);
    if (activeBreakdown.has(m.code)) breakdown += units;else if (m.is_pm) pm += units;else run += units;
  });
  return {
    hoursPerUnit: totalUnits ? totalScheduled / totalUnits : 0,
    totalUnits,
    totalScheduled,
    totalDowntime,
    incidents,
    openIssues,
    availability,
    mtbf,
    mttr,
    run,
    pm,
    breakdown
  };
}
function machineStats(logs) {
  const map = {};
  logs.forEach(log => {
    const key = log.machine_code;
    if (!map[key]) map[key] = {
      freq: 0,
      downtime: 0,
      hasOpen: false,
      hasMonitoring: false
    };
    map[key].freq += 1;
    map[key].downtime += Number(log.downtime || 0);
    if (log.status === 'In Progress') map[key].hasOpen = true;
    if (log.status === 'Monitoring') map[key].hasMonitoring = true;
  });
  return map;
}
function statusOf(machine, stats) {
  if (stats.hasOpen) return 'Breakdown';
  if (machine.is_pm) return 'PM';
  if (stats.hasMonitoring || stats.downtime >= 8) return 'Warning';
  return 'Running';
}
const STATUS_META = {
  Running: {
    cls: 'status-run',
    label: 'Running'
  },
  PM: {
    cls: 'status-pm',
    label: 'PM Rutin'
  },
  Warning: {
    cls: 'status-warn',
    label: 'Warning'
  },
  Breakdown: {
    cls: 'status-bd',
    label: 'Breakdown'
  }
};

/* ---------------------------------------------------------------- widgets */
function Badge({
  tone = 'slate',
  children
}) {
  return /*#__PURE__*/React.createElement("span", {
    className: `badge badge-${tone}`
  }, children);
}
function StatusPill({
  status
}) {
  const meta = STATUS_META[status] || STATUS_META.Running;
  return /*#__PURE__*/React.createElement("span", {
    className: `status-pill ${meta.cls}`
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot"
  }), " ", meta.label);
}
function KpiCard({
  accent,
  soft,
  icon,
  label,
  value,
  unit,
  sub,
  badge,
  tone,
  bar,
  hint
}) {
  return /*#__PURE__*/React.createElement("article", {
    className: "kpi-card",
    style: {
      '--accent': accent,
      '--accent-soft': soft
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-top"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kpi-label",
    title: hint,
    style: hint ? {
      cursor: 'help'
    } : undefined
  }, label), /*#__PURE__*/React.createElement("span", {
    className: "kpi-icon"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: icon,
    size: 16
  }))), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, value, " ", unit ? /*#__PURE__*/React.createElement("small", null, unit) : null), sub ? /*#__PURE__*/React.createElement("div", {
    className: "kpi-sub"
  }, sub) : null, typeof bar === 'number' ? /*#__PURE__*/React.createElement("div", {
    className: "meter",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: `${clamp(bar, 0, 100)}%`
    }
  })) : null, /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, badge ? /*#__PURE__*/React.createElement(Badge, {
    tone: tone
  }, badge) : /*#__PURE__*/React.createElement("span", null)));
}

/* Chart wrapper: one Chart.js instance per canvas, rebuilt on data changes. */
function ChartCanvas({
  build,
  signature
}) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof Chart === 'undefined') return undefined;
    const existing = typeof Chart.getChart === 'function' ? Chart.getChart(canvas) : null;
    if (existing) existing.destroy();
    if (chartRef.current) chartRef.current.destroy();
    const context = canvas.getContext('2d');
    if (!context) return undefined;
    chartRef.current = build(context);
    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
      const current = typeof Chart.getChart === 'function' ? Chart.getChart(canvas) : null;
      if (current) current.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);
  return /*#__PURE__*/React.createElement("canvas", {
    ref: canvasRef
  });
}

/* ------------------------------------------------------------------ modal */
function Modal({
  title,
  subtitle,
  size,
  onClose,
  children
}) {
  const language = validLanguage(localStorage.getItem(LANGUAGE_KEY));
  const boxRef = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const onKey = e => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    const box = boxRef.current;
    const focusables = () => Array.from(box.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(el => el.offsetParent !== null);
    const firstField = box.querySelector('input:not([disabled]), select:not([disabled]), textarea:not([disabled])');
    (firstField || focusables()[0] || box).focus?.();
    const trap = e => {
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) return;
      const index = items.indexOf(document.activeElement);
      if (e.shiftKey && index <= 0) {
        e.preventDefault();
        items[items.length - 1].focus();
      } else if (!e.shiftKey && index === items.length - 1) {
        e.preventDefault();
        items[0].focus();
      }
    };
    box.addEventListener('keydown', trap);
    return () => {
      document.removeEventListener('keydown', onKey);
      box.removeEventListener('keydown', trap);
      document.body.style.overflow = '';
      if (previous && previous.focus) previous.focus();
    };
  }, [onClose]);
  return /*#__PURE__*/React.createElement("div", {
    className: "modal-backdrop",
    role: "dialog",
    "aria-modal": "true",
    "aria-label": title,
    onMouseDown: e => {
      if (e.target === e.currentTarget) onClose();
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: `modal ${size === 'sm' ? 'sm' : ''} ${size === 'lg' ? 'lg' : ''}`,
    ref: boxRef,
    tabIndex: -1
  }, /*#__PURE__*/React.createElement("div", {
    className: "modal-head"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", {
    className: "modal-title"
  }, title), subtitle ? /*#__PURE__*/React.createElement("p", {
    className: "modal-sub"
  }, subtitle) : null), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "modal-close",
    onClick: onClose,
    "aria-label": languageText('Tutup', language)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "x",
    size: 15
  }))), children));
}

/* ------------------------------------------------------------------ toast */
function useToast() {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const show = useCallback((title, message, error = false) => {
    setToast({
      title,
      message,
      error
    });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 4200);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  const view = toast ? /*#__PURE__*/React.createElement("div", {
    className: "toast-wrap"
  }, /*#__PURE__*/React.createElement("div", {
    className: `toast ${toast.error ? 'error' : ''}`,
    role: "status"
  }, /*#__PURE__*/React.createElement("div", {
    className: "toast-title"
  }, toast.title), toast.message ? /*#__PURE__*/React.createElement("div", {
    className: "toast-msg"
  }, toast.message) : null)) : null;
  return {
    show,
    view
  };
}

/* ------------------------------------------------------------------ login */
function LoginPage({
  onLogin
}) {
  const [language, setLanguage] = useState(() => validLanguage(localStorage.getItem(LANGUAGE_KEY)));
  const t = text => languageText(text, language);
  const changeLanguage = next => {
    const locale = validLanguage(next);
    setLanguage(locale);
    localStorage.setItem(LANGUAGE_KEY, locale);
    document.documentElement.lang = locale;
  };
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await api('/login', {
        method: 'POST',
        body: {
          username,
          password
        }
      });
      setToken(res.token);
      const userLocale = validLanguage(res.user?.locale);
      localStorage.setItem(LANGUAGE_KEY, userLocale);
      onLogin(res.user);
    } catch (err) {
      setError(err.status === 401 ? 'Username atau password salah.' : err.message);
    } finally {
      setBusy(false);
    }
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "login-screen"
  }, /*#__PURE__*/React.createElement("aside", {
    className: "login-side",
    "aria-label": "Engineering Dashboard visual"
  }, /*#__PURE__*/React.createElement("div", {
    className: "login-visual"
  })), /*#__PURE__*/React.createElement("main", {
    className: "login-main"
  }, /*#__PURE__*/React.createElement("div", {
    className: "login-card"
  }, /*#__PURE__*/React.createElement("img", {
    className: "login-logo",
    src: "/app/logo-primadaya.png",
    alt: "Logo PT. Primadaya Plastisindo Tbk",
    width: "88",
    height: "88"
  }), /*#__PURE__*/React.createElement("p", {
    className: "login-company"
  }, "PT Primadaya Plastisindo"), /*#__PURE__*/React.createElement("form", {
    className: "login-form",
    onSubmit: submit
  }, error ? /*#__PURE__*/React.createElement("div", {
    className: "login-error",
    role: "alert"
  }, error) : null, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "login-username"
  }, t('Username')), /*#__PURE__*/React.createElement("input", {
    id: "login-username",
    className: "input",
    type: "text",
    autoComplete: "username",
    value: username,
    onChange: e => setUsername(e.target.value),
    placeholder: t('Username'),
    maxLength: 50,
    required: true
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "login-password"
  }, t('Password')), /*#__PURE__*/React.createElement("div", {
    className: "password-wrap"
  }, /*#__PURE__*/React.createElement("input", {
    id: "login-password",
    className: "input",
    type: showPass ? 'text' : 'password',
    autoComplete: "current-password",
    value: password,
    onChange: e => setPassword(e.target.value),
    placeholder: t('Password'),
    required: true
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-ghost btn-icon pass-toggle",
    onClick: () => setShowPass(v => !v),
    title: showPass ? 'Sembunyikan password' : 'Tampilkan password',
    "aria-label": showPass ? 'Sembunyikan password' : 'Tampilkan password'
  }, /*#__PURE__*/React.createElement(Icon, {
    name: showPass ? 'eyeOff' : 'eye',
    size: 15
  })))), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-primary",
    type: "submit",
    disabled: busy
  }, busy ? /*#__PURE__*/React.createElement("span", {
    className: "spin"
  }) : null, busy ? t('Memeriksa…') : t('Login'))), /*#__PURE__*/React.createElement("p", {
    className: "login-note"
  }, t('Akses dibedakan'), ": ", /*#__PURE__*/React.createElement("strong", null, t('Admin')), " ", t('dapat menambah dan mengubah data'), ",", /*#__PURE__*/React.createElement("strong", null, " ", t('User')), " ", t('hanya dapat melihat dashboard dan mengunduh laporan'), "."))));
}

/* --------------------------------------------------------- machine modal */
function MachineModal({
  machine,
  machines,
  onClose,
  onSaved,
  toast,
  language
}) {
  const t = text => languageText(text, language);
  const [form, setForm] = useState({
    code: machine?.code || '',
    name: machine?.name || '',
    category: machine?.category || '',
    user_area: machine?.user_area || '',
    units: machine?.units || 1,
    is_pm: !!machine?.is_pm
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const areas = useMemo(() => [...new Set(machines.map(m => m.user_area))].sort(), [machines]);
  const categories = useMemo(() => [...new Set(machines.map(m => m.category))].sort(), [machines]);
  const change = key => e => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm(f => ({
      ...f,
      [key]: value
    }));
  };
  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const payload = {
      ...form,
      code: form.code.trim().toUpperCase(),
      units: Number(form.units) || 1
    };
    // Kirim versi data yang sedang diedit; server menolak 409 bila sudah diubah Admin lain.
    if (machine) payload.lock_version = machine.lock_version;
    try {
      if (machine) await api(`/machines/${machine.id}`, {
        method: 'PUT',
        body: payload
      });else await api('/machines', {
        method: 'POST',
        body: payload
      });
      toast.show(machine ? t('Data mesin diperbarui') : t('Mesin baru ditambahkan'), `[${payload.code}] ${payload.name}`);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return /*#__PURE__*/React.createElement(Modal, {
    title: machine ? `$ ${t('mesin')} ${machine.code}` : t('Tambah master mesin'),
    subtitle: t('Perubahan langsung memengaruhi perhitungan KPI dan kesiapan aset.'),
    onClose: onClose
  }, /*#__PURE__*/React.createElement("form", {
    onSubmit: submit
  }, /*#__PURE__*/React.createElement("div", {
    className: "modal-body"
  }, error ? /*#__PURE__*/React.createElement("div", {
    className: "form-error",
    role: "alert"
  }, error) : null, /*#__PURE__*/React.createElement("div", {
    className: "form-row"
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "m-code"
  }, t('Kode mesin')), /*#__PURE__*/React.createElement("input", {
    id: "m-code",
    className: "input",
    value: form.code,
    onChange: change('code'),
    placeholder: t('Contoh: E17 / CH 15'),
    required: true,
    maxLength: 50
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "m-units"
  }, t('Jumlah unit')), /*#__PURE__*/React.createElement("input", {
    id: "m-units",
    className: "input",
    type: "number",
    min: "1",
    max: "50",
    value: form.units,
    onChange: change('units'),
    required: true
  }))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "m-name"
  }, t('Nama mesin')), /*#__PURE__*/React.createElement("input", {
    id: "m-name",
    className: "input",
    value: form.name,
    onChange: change('name'),
    placeholder: t('Contoh: Mesin Ekstruder BNL 50 Auto Cut'),
    required: true,
    maxLength: 255
  })), /*#__PURE__*/React.createElement("div", {
    className: "form-row"
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "m-area"
  }, t('Area / user departemen')), /*#__PURE__*/React.createElement("input", {
    id: "m-area",
    className: "input",
    list: "area-options",
    value: form.user_area,
    onChange: change('user_area'),
    placeholder: t('STRAW / CCM / UTILITY'),
    required: true,
    maxLength: 100
  }), /*#__PURE__*/React.createElement("datalist", {
    id: "area-options"
  }, areas.map(a => /*#__PURE__*/React.createElement("option", {
    key: a,
    value: a
  })))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "m-category"
  }, t('Kategori')), /*#__PURE__*/React.createElement("input", {
    id: "m-category",
    className: "input",
    list: "category-options",
    value: form.category,
    onChange: change('category'),
    placeholder: t('Pilih atau ketik kategori'),
    required: true,
    maxLength: 100
  }), /*#__PURE__*/React.createElement("datalist", {
    id: "category-options"
  }, categories.map(c => /*#__PURE__*/React.createElement("option", {
    key: c,
    value: c
  }))))), /*#__PURE__*/React.createElement("label", {
    className: "check-row"
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: form.is_pm,
    onChange: change('is_pm')
  }), t('Mesin sedang dalam jadwal preventive maintenance (PM)'))), /*#__PURE__*/React.createElement("div", {
    className: "form-actions"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-outline",
    onClick: onClose
  }, t('Batal')), /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: "btn btn-primary",
    disabled: busy
  }, busy ? /*#__PURE__*/React.createElement("span", {
    className: "spin"
  }) : /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 15
  }), machine ? 'Simpan perubahan' : 'Simpan mesin'))));
}

/* ------------------------------------------------------------- log modal */
function LogModal({
  log,
  machines,
  logs,
  onClose,
  onSaved,
  toast,
  language
}) {
  const t = text => languageText(text, language);
  const [form, setForm] = useState({
    machine_code: log?.machine_code || machines[0]?.code || '',
    date: log?.date || todayLocalISO(),
    category: log?.category || LOG_CATEGORIES[0],
    issue: log?.issue || '',
    action: log?.action || '',
    downtime: log?.downtime ? String(log.downtime) : '',
    downtime_unit: log ? 'hours' : 'minutes',
    technician: log?.technician || '',
    status: log?.status || 'Closed'
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const categories = useMemo(() => {
    const used = [...new Set(logs.map(l => l.category))];
    return [...new Set([...LOG_CATEGORIES, ...used])];
  }, [logs]);
  const change = key => e => setForm(f => ({
    ...f,
    [key]: e.target.value
  }));
  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const inputValue = Number(form.downtime);
    const downtime = form.downtime_unit === 'minutes' ? inputValue / 60 : inputValue;
    if (!Number.isFinite(inputValue) || inputValue <= 0 || downtime < 0.1 || downtime > 500) {
      setError('Downtime harus berada antara 0.1 jam dan 500 jam setelah konversi.');
      setBusy(false);
      return;
    }
    const payload = {
      ...form,
      downtime
    };
    delete payload.downtime_unit;
    try {
      if (log) await api(`/logs/${encodeURIComponent(log.id)}`, {
        method: 'PUT',
        body: payload
      });else await api('/logs', {
        method: 'POST',
        body: payload
      });
      toast.show(log ? t('Log breakdown diperbarui') : t('Log breakdown ditambahkan'), `${payload.machine_code} · ${formatDuration(payload.downtime)} · KPI dihitung ulang.`);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return /*#__PURE__*/React.createElement(Modal, {
    title: log ? `$ log ${log.id}` : t('Input laporan breakdown'),
    subtitle: t('Setiap log langsung memperbarui availability, MTBF, dan MTTR.'),
    onClose: onClose
  }, /*#__PURE__*/React.createElement("form", {
    onSubmit: submit
  }, /*#__PURE__*/React.createElement("div", {
    className: "modal-body"
  }, error ? /*#__PURE__*/React.createElement("div", {
    className: "form-error",
    role: "alert"
  }, error) : null, /*#__PURE__*/React.createElement("div", {
    className: "form-row"
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "l-machine"
  }, t('Mesin')), /*#__PURE__*/React.createElement("select", {
    id: "l-machine",
    className: "select",
    value: form.machine_code,
    onChange: change('machine_code'),
    required: true
  }, machines.map(m => /*#__PURE__*/React.createElement("option", {
    key: m.code,
    value: m.code
  }, "[", m.code, "] ", m.name)))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "l-date"
  }, t('Tanggal kejadian')), /*#__PURE__*/React.createElement("input", {
    id: "l-date",
    className: "input",
    type: "date",
    value: form.date,
    onChange: change('date'),
    required: true
  }))), /*#__PURE__*/React.createElement("div", {
    className: "form-row"
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "l-category"
  }, t('Kategori kerusakan')), /*#__PURE__*/React.createElement("select", {
    id: "l-category",
    className: "select",
    value: form.category,
    onChange: change('category'),
    required: true
  }, categories.map(c => /*#__PURE__*/React.createElement("option", {
    key: c,
    value: c
  }, c)))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "l-downtime"
  }, t('Downtime')), /*#__PURE__*/React.createElement("div", {
    className: "form-row"
  }, /*#__PURE__*/React.createElement("input", {
    id: "l-downtime",
    className: "input",
    type: "number",
    step: form.downtime_unit === 'minutes' ? '1' : '0.1',
    min: form.downtime_unit === 'minutes' ? '6' : '0.1',
    max: form.downtime_unit === 'minutes' ? '30000' : '500',
    value: form.downtime,
    onChange: change('downtime'),
    placeholder: form.downtime_unit === 'minutes' ? 'Contoh: 13' : 'Contoh: 1.5',
    required: true
  }), /*#__PURE__*/React.createElement("select", {
    className: "select",
    "aria-label": "Satuan downtime",
    value: form.downtime_unit,
    onChange: change('downtime_unit')
  }, /*#__PURE__*/React.createElement("option", {
    value: "minutes"
  }, t('Menit')), /*#__PURE__*/React.createElement("option", {
    value: "hours"
  }, t('Jam')))), /*#__PURE__*/React.createElement("small", {
    className: "field-hint"
  }, "Disimpan dalam jam. Contoh: 13 menit = 0,2167 jam."))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "l-issue"
  }, t('Masalah / gejala')), /*#__PURE__*/React.createElement("textarea", {
    id: "l-issue",
    className: "textarea",
    value: form.issue,
    onChange: change('issue'),
    placeholder: t('Contoh: Motor utama trip overload, heater zone 2 mati…'),
    required: true
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "l-action"
  }, t('Tindakan perbaikan')), /*#__PURE__*/React.createElement("textarea", {
    id: "l-action",
    className: "textarea",
    value: form.action,
    onChange: change('action'),
    placeholder: t('Contoh: Penggantian kontaktor & reset thermal overload relay…'),
    required: true
  })), /*#__PURE__*/React.createElement("div", {
    className: "form-row"
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "l-tech"
  }, t('Teknisi')), /*#__PURE__*/React.createElement("input", {
    id: "l-tech",
    className: "input",
    value: form.technician,
    onChange: change('technician'),
    placeholder: t('Nama teknisi'),
    required: true,
    maxLength: 100
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "l-status"
  }, t('Status')), /*#__PURE__*/React.createElement("select", {
    id: "l-status",
    className: "select",
    value: form.status,
    onChange: change('status'),
    required: true
  }, /*#__PURE__*/React.createElement("option", {
    value: "Closed"
  }, t('Closed')), /*#__PURE__*/React.createElement("option", {
    value: "Monitoring"
  }, t('Monitoring')), /*#__PURE__*/React.createElement("option", {
    value: "In Progress"
  }, t('In Progress')))))), /*#__PURE__*/React.createElement("div", {
    className: "form-actions"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-outline",
    onClick: onClose
  }, t('Batal')), /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: "btn btn-primary",
    disabled: busy
  }, busy ? /*#__PURE__*/React.createElement("span", {
    className: "spin"
  }) : /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 15
  }), log ? 'Simpan perubahan' : 'Simpan log'))));
}

/* -------------------------------------------------------- user management */
function UserForm({
  me,
  user,
  onClose,
  onSaved,
  toast,
  language
}) {
  const t = text => languageText(text, language);
  const isEdit = !!user;
  const [form, setForm] = useState({
    username: user?.username || '',
    name: user?.name || '',
    email: user?.email || '',
    role: user?.roles?.[0] || 'User',
    password: ''
  });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = key => e => setForm(f => ({
    ...f,
    [key]: e.target.value
  }));
  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = {
        username: form.username,
        name: form.name,
        email: form.email,
        role: form.role
      };
      if (!isEdit || form.password) body.password = form.password;
      if (isEdit) await api(`/users/${user.id}`, {
        method: 'PUT',
        body
      });else await api('/users', {
        method: 'POST',
        body
      });
      toast.show(isEdit ? t('Akun diperbarui') : t('Akun dibuat'), `@${form.username} · ${form.role}`);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return /*#__PURE__*/React.createElement("section", {
    className: "panel account-form-section",
    "aria-label": isEdit ? `Edit akun ${user.username}` : 'Tambah akun'
  }, /*#__PURE__*/React.createElement("div", {
    className: "section-head"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, isEdit ? `${t('Edit akun')} ${user.username}` : t('Tambah akun baru')))), /*#__PURE__*/React.createElement("form", {
    onSubmit: submit
  }, error ? /*#__PURE__*/React.createElement("div", {
    className: "login-error",
    role: "alert"
  }, error) : null, /*#__PURE__*/React.createElement("div", {
    className: "form-row"
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "u-username"
  }, t('Username')), /*#__PURE__*/React.createElement("input", {
    id: "u-username",
    className: "input",
    value: form.username,
    onChange: change('username'),
    placeholder: t('contoh: b.adi'),
    maxLength: 50,
    required: true
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "u-role"
  }, t('Role')), /*#__PURE__*/React.createElement("select", {
    id: "u-role",
    className: "select",
    value: form.role,
    onChange: change('role')
  }, /*#__PURE__*/React.createElement("option", {
    value: "User"
  }, "User"), /*#__PURE__*/React.createElement("option", {
    value: "Admin"
  }, "Admin \u2014 penuh, termasuk manajemen akun")))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "u-name"
  }, t('Nama lengkap')), /*#__PURE__*/React.createElement("input", {
    id: "u-name",
    className: "input",
    value: form.name,
    onChange: change('name'),
    placeholder: t('Nama yang ditampilkan di header'),
    maxLength: 100,
    required: true
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "u-email"
  }, t('Email')), /*#__PURE__*/React.createElement("input", {
    id: "u-email",
    className: "input",
    type: "email",
    value: form.email,
    onChange: change('email'),
    placeholder: "nama@perusahaan.com",
    maxLength: 190,
    required: true
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "u-password"
  }, isEdit ? t('Password baru (kosongkan jika tidak diubah)') : t('Password awal')), /*#__PURE__*/React.createElement("div", {
    className: "password-wrap"
  }, /*#__PURE__*/React.createElement("input", {
    id: "u-password",
    className: "input",
    type: showPass ? 'text' : 'password',
    autoComplete: "new-password",
    value: form.password,
    onChange: change('password'),
    placeholder: isEdit ? 'Masukkan password baru' : 'Masukkan password',
    minLength: form.password ? 8 : undefined,
    required: !isEdit
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-ghost btn-icon pass-toggle",
    onClick: () => setShowPass(v => !v),
    title: showPass ? 'Sembunyikan password' : 'Tampilkan password',
    "aria-label": showPass ? 'Sembunyikan password' : 'Tampilkan password'
  }, /*#__PURE__*/React.createElement(Icon, {
    name: showPass ? 'eyeOff' : 'eye',
    size: 15
  })))), /*#__PURE__*/React.createElement("div", {
    className: "form-actions"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-outline",
    onClick: onClose
  }, t('Batal')), /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: "btn btn-primary",
    disabled: busy
  }, busy ? /*#__PURE__*/React.createElement("span", {
    className: "spin"
  }) : /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 15
  }), isEdit ? t('Simpan perubahan') : t('Buat akun')))));
}
function UsersPage({
  me,
  onClose,
  onSaved,
  toast,
  language,
  onLanguageChange,
  onLogout
}) {
  const t = text => languageText(text, language);
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [confirmError, setConfirmError] = useState('');
  const [busy, setBusy] = useState(false);
  const loadUsers = () => api('/users').then(res => setUsers(res.data || [])).catch(err => setError(err.message));
  useEffect(() => {
    loadUsers();
  }, []);
  const toggleActive = u => {
    setConfirmError('');
    setConfirm({
      user: u,
      title: u.is_active ? `Nonaktifkan akun ${u.username}?` : `Aktifkan kembali akun ${u.username}?`,
      message: u.is_active ? `Akun ${u.username} tidak akan bisa login, dan seluruh tokennya dicabut. Riwayat data yang dibuatnya tetap tersimpan.` : `Akun ${u.username} dapat login kembali dengan password yang sama.`,
      actionLabel: u.is_active ? 'Nonaktifkan' : 'Aktifkan',
      danger: u.is_active,
      run: async () => {
        await api(`/users/${u.id}`, {
          method: 'PUT',
          body: {
            is_active: !u.is_active
          }
        });
        toast.show(u.is_active ? t('Akun dinonaktifkan') : t('Akun diaktifkan kembali'), `@${u.username}`);
        setConfirm(null);
        loadUsers();
      }
    });
  };
  const askDelete = u => {
    setConfirmError('');
    setConfirm({
      user: u,
      title: `Hapus akun ${u.username}?`,
      message: `Akun ${u.username} (${u.name}) dihapus permanen beserta tokennya. Riwayat data operasional tidak ikut terhapus.`,
      actionLabel: 'Hapus',
      danger: true,
      run: async () => {
        await api(`/users/${u.id}`, {
          method: 'DELETE'
        });
        toast.show(t('Akun dihapus'), `@${u.username}`);
        setConfirm(null);
        loadUsers();
      }
    });
  };
  if (form) {
    return /*#__PURE__*/React.createElement(UserForm, {
      me: me,
      user: form.user,
      onClose: () => setForm(null),
      onSaved: () => {
        setForm(null);
        onSaved && onSaved();
        loadUsers();
      },
      toast: toast,
      language: language
    });
  }
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("section", {
    className: "account-page account-page-shell"
  }, /*#__PURE__*/React.createElement("div", {
    className: "page-heading"
  }, /*#__PURE__*/React.createElement("div", {
    className: "account-title"
  }, /*#__PURE__*/React.createElement("h1", null, t('Manajemen akun')))), error ? /*#__PURE__*/React.createElement("div", {
    className: "login-error",
    role: "alert"
  }, error) : null, /*#__PURE__*/React.createElement("section", {
    className: "account-current-card",
    "aria-labelledby": "current-account-title"
  }, /*#__PURE__*/React.createElement("div", {
    className: "account-current-avatar"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "user",
    size: 34
  })), /*#__PURE__*/React.createElement("div", {
    className: "account-current-copy"
  }, /*#__PURE__*/React.createElement("h2", {
    id: "current-account-title"
  }, me.name || me.username), /*#__PURE__*/React.createElement("p", null, "@", me.username), /*#__PURE__*/React.createElement(Badge, {
    tone: "blue"
  }, me.roles?.[0] || 'User')), /*#__PURE__*/React.createElement("div", {
    className: "account-current-actions"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-primary account-current-logout",
    onClick: onLogout
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "logout",
    size: 16
  }), " ", t('Logout')), /*#__PURE__*/React.createElement("div", {
    className: "account-current-language language-switch",
    role: "group",
    "aria-label": languageText('Bahasa aplikasi', language)
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: language === 'id' ? 'active' : '',
    onClick: () => onLanguageChange('id')
  }, "ID"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: language === 'en' ? 'active' : '',
    onClick: () => onLanguageChange('en')
  }, "EN")))), /*#__PURE__*/React.createElement("div", {
    className: "account-section-heading"
  }, /*#__PURE__*/React.createElement("h2", null, t('Daftar Akun')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-outline account-list-add",
    onClick: () => setForm({
      user: null
    })
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "plusCircle",
    size: 16
  }), " ", t('Tambah akun'))), !users ? /*#__PURE__*/React.createElement("div", {
    className: "empty-state"
  }, t('Memuat daftar akun…')) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "account-mobile-list"
  }, users.map(u => /*#__PURE__*/React.createElement("article", {
    className: "account-mobile-card",
    key: u.id
  }, /*#__PURE__*/React.createElement("div", {
    className: "account-mobile-head"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, u.name), /*#__PURE__*/React.createElement("span", {
    className: "mono"
  }, "@", u.username)), /*#__PURE__*/React.createElement(Badge, {
    tone: u.is_active ? 'green' : 'rose'
  }, u.is_active ? 'Aktif' : 'Nonaktif')), /*#__PURE__*/React.createElement("div", {
    className: "account-mobile-meta"
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: u.roles?.includes('Admin') ? 'blue' : 'slate'
  }, u.roles?.[0] || 'User')), /*#__PURE__*/React.createElement("div", {
    className: "row-actions"
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn btn-sm btn-outline",
    type: "button",
    title: `Edit ${u.username}`,
    "aria-label": `Edit ${u.username}`,
    onClick: () => setForm({
      user: u
    })
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "pencil",
    size: 13
  })), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-sm btn-outline",
    type: "button",
    title: u.is_active ? `Nonaktifkan ${u.username}` : `Aktifkan ${u.username}`,
    "aria-label": u.is_active ? `Nonaktifkan ${u.username}` : `Aktifkan ${u.username}`,
    disabled: u.id === me.id,
    onClick: () => toggleActive(u)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: u.is_active ? 'eyeOff' : 'eye',
    size: 13
  })), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-sm btn-danger-soft",
    type: "button",
    title: `Hapus ${u.username}`,
    "aria-label": `Hapus ${u.username}`,
    disabled: u.id === me.id,
    onClick: () => askDelete(u)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "trash",
    size: 13
  })))))), /*#__PURE__*/React.createElement("div", {
    className: "table-wrap account-desktop-table"
  }, /*#__PURE__*/React.createElement("table", {
    className: "data"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, t('Username')), /*#__PURE__*/React.createElement("th", null, t('Nama')), /*#__PURE__*/React.createElement("th", null, t('Role')), /*#__PURE__*/React.createElement("th", null, t('Status')), /*#__PURE__*/React.createElement("th", null, t('Aksi')))), /*#__PURE__*/React.createElement("tbody", null, users.map(u => /*#__PURE__*/React.createElement("tr", {
    key: u.id,
    className: u.is_active ? '' : 'row-muted'
  }, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("span", {
    className: "mono"
  }, "@", u.username)), /*#__PURE__*/React.createElement("td", null, u.name), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(Badge, {
    tone: u.roles?.includes('Admin') ? 'blue' : 'slate'
  }, u.roles?.[0] || 'User')), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(Badge, {
    tone: u.is_active ? 'green' : 'rose'
  }, u.is_active ? 'Aktif' : 'Nonaktif')), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("div", {
    className: "row-actions"
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn btn-sm btn-outline",
    type: "button",
    title: `Edit ${u.username}`,
    "aria-label": `Edit ${u.username}`,
    onClick: () => setForm({
      user: u
    })
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "pencil",
    size: 13
  })), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-sm btn-outline",
    type: "button",
    title: u.is_active ? `Nonaktifkan ${u.username}` : `Aktifkan ${u.username}`,
    "aria-label": u.is_active ? `Nonaktifkan ${u.username}` : `Aktifkan ${u.username}`,
    disabled: u.id === me.id,
    onClick: () => toggleActive(u)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: u.is_active ? 'eyeOff' : 'eye',
    size: 13
  })), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-sm btn-danger-soft",
    type: "button",
    title: `Hapus ${u.username}`,
    "aria-label": `Hapus ${u.username}`,
    disabled: u.id === me.id,
    onClick: () => askDelete(u)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "trash",
    size: 13
  }))))))))))), confirm ? /*#__PURE__*/React.createElement(ConfirmModal, {
    title: confirm.title,
    message: confirm.message,
    confirmLabel: confirm.actionLabel,
    danger: confirm.danger,
    language: language,
    onClose: () => setConfirm(null),
    onConfirm: async () => {
      setBusy(true);
      try {
        await confirm.run();
      } catch (err) {
        setConfirmError(err.message);
        setConfirm(null);
      } finally {
        setBusy(false);
      }
    },
    busy: busy,
    error: confirmError
  }) : null);
}

/* ------------------------------------------------------------- import log */
function ImportModal({
  onClose,
  onSaved,
  toast,
  language
}) {
  const t = text => languageText(text, language);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [fileName, setFileName] = useState('');
  const [result, setResult] = useState(null);
  const pickFile = async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setError('');
    setPreview(null);
    setResult(null);
    setBusy(true);
    const body = new FormData();
    body.append('file', file);
    try {
      const res = await api('/logs/import/preview', {
        method: 'POST',
        body
      });
      setPreview(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };
  const commit = async () => {
    if (!preview) return;
    setCommitting(true);
    setError('');
    try {
      const res = await api('/logs/import', {
        method: 'POST',
        body: {
          rows: preview.data
        }
      });
      setResult(res.data);
      toast.show(t('Import selesai'), `${res.data.counts.created} log breakdown ditambahkan.`);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setCommitting(false);
    }
  };
  const downloadTemplate = async format => {
    try {
      const res = await fetch(`/api/logs/import/template/${format}`, {
        headers: {
          Authorization: 'Bearer ' + getToken()
        }
      });
      if (!res.ok) throw new Error('Template gagal diunduh.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `template_import_breakdown.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  };
  if (result) {
    return /*#__PURE__*/React.createElement(Modal, {
      title: t('Import selesai'),
      subtitle: t('Data sudah tersimpan; KPI dihitung ulang.'),
      onClose: onClose,
      size: "sm"
    }, /*#__PURE__*/React.createElement("div", {
      className: "modal-body"
    }, /*#__PURE__*/React.createElement("p", {
      style: {
        margin: 0
      }
    }, /*#__PURE__*/React.createElement("strong", null, result.counts.created), " log berhasil diimport."), /*#__PURE__*/React.createElement("div", {
      className: "table-wrap import-preview"
    }, /*#__PURE__*/React.createElement("table", {
      className: "data"
    }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, t('ID dibuat')), /*#__PURE__*/React.createElement("th", null, t('Baris')), /*#__PURE__*/React.createElement("th", null, t('Mesin')), /*#__PURE__*/React.createElement("th", null, t('Tanggal')))), /*#__PURE__*/React.createElement("tbody", null, result.created.map(row => /*#__PURE__*/React.createElement("tr", {
      key: row.id
    }, /*#__PURE__*/React.createElement("td", {
      className: "mono tiny"
    }, row.id), /*#__PURE__*/React.createElement("td", {
      className: "tiny"
    }, row.excel_row ?? '-'), /*#__PURE__*/React.createElement("td", {
      className: "tiny"
    }, row.machine_code), /*#__PURE__*/React.createElement("td", {
      className: "tiny"
    }, fmtDate(row.date)))))))), /*#__PURE__*/React.createElement("div", {
      className: "form-actions"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "btn btn-primary",
      onClick: onClose
    }, t('Tutup'))));
  }
  return /*#__PURE__*/React.createElement(Modal, {
    title: t('Import log breakdown'),
    subtitle: t('Preview dulu; data baru disimpan setelah dikonfirmasi. ID log dibuat otomatis.'),
    onClose: onClose,
    size: "lg"
  }, /*#__PURE__*/React.createElement("div", {
    className: "modal-body"
  }, error ? /*#__PURE__*/React.createElement("div", {
    className: "form-error",
    role: "alert"
  }, error) : null, /*#__PURE__*/React.createElement("div", {
    className: "import-drop"
  }, /*#__PURE__*/React.createElement("label", {
    className: "btn btn-outline",
    style: {
      cursor: 'pointer'
    }
  }, busy ? /*#__PURE__*/React.createElement("span", {
    className: "spin"
  }) : /*#__PURE__*/React.createElement(Icon, {
    name: "upload",
    size: 15
  }), busy ? t('Membaca file…') : t('Pilih file .xlsx / .xls / .csv'), /*#__PURE__*/React.createElement("input", {
    type: "file",
    accept: ".xlsx,.xls,.csv",
    onChange: pickFile,
    disabled: busy,
    hidden: true
  })), /*#__PURE__*/React.createElement("span", {
    className: "tiny muted"
  }, fileName || t('Maksimal 5 MB dan 2.000 baris valid per file.'))), /*#__PURE__*/React.createElement("div", {
    className: "import-template"
  }, /*#__PURE__*/React.createElement("span", {
    className: "tiny muted"
  }, "Belum punya format? Unduh template:"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-sm btn-outline",
    onClick: () => downloadTemplate('xlsx')
  }, "Template XLSX"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-sm btn-outline",
    onClick: () => downloadTemplate('csv')
  }, "Template CSV")), preview ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "import-counts"
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: preview.meta.valid ? 'green' : 'slate'
  }, preview.meta.valid, " baris valid"), /*#__PURE__*/React.createElement(Badge, {
    tone: preview.meta.invalid ? 'rose' : 'slate'
  }, preview.meta.invalid, " baris ditolak"), /*#__PURE__*/React.createElement("span", {
    className: "tiny muted"
  }, "ID log akan dibuat saat konfirmasi.")), preview.invalid.length ? /*#__PURE__*/React.createElement("div", {
    className: "import-errors"
  }, /*#__PURE__*/React.createElement("strong", {
    className: "tiny"
  }, "Perbaiki baris berikut sebelum import:"), /*#__PURE__*/React.createElement("ul", null, preview.invalid.map((row, i) => /*#__PURE__*/React.createElement("li", {
    key: i
  }, /*#__PURE__*/React.createElement("span", {
    className: "mono tiny"
  }, row.excel_row ? `Baris ${row.excel_row}` : 'File'), /*#__PURE__*/React.createElement("span", {
    className: "tiny"
  }, " \u2014 ", row.errors.join('; ')))))) : null, /*#__PURE__*/React.createElement("div", {
    className: "table-wrap import-preview"
  }, /*#__PURE__*/React.createElement("table", {
    className: "data"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, t('Baris')), /*#__PURE__*/React.createElement("th", null, t('Tanggal')), /*#__PURE__*/React.createElement("th", null, t('Mesin')), /*#__PURE__*/React.createElement("th", null, t('Kategori')), /*#__PURE__*/React.createElement("th", null, t('Masalah')), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, t('Downtime')), /*#__PURE__*/React.createElement("th", null, t('Teknisi')), /*#__PURE__*/React.createElement("th", null, t('Status')))), /*#__PURE__*/React.createElement("tbody", null, preview.data.length === 0 ? /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
    colSpan: "9"
  }, /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, /*#__PURE__*/React.createElement("strong", null, t('Tidak ada baris valid')), t('Perbaiki file lalu unggah ulang.')))) : preview.data.map((row, i) => /*#__PURE__*/React.createElement("tr", {
    key: i
  }, /*#__PURE__*/React.createElement("td", {
    className: "tiny mono"
  }, row.excel_row), /*#__PURE__*/React.createElement("td", {
    className: "tiny nowrap"
  }, fmtDate(row.date)), /*#__PURE__*/React.createElement("td", {
    className: "tiny"
  }, row.machine_code), /*#__PURE__*/React.createElement("td", {
    className: "tiny"
  }, row.category), /*#__PURE__*/React.createElement("td", {
    className: "tiny"
  }, row.issue), /*#__PURE__*/React.createElement("td", {
    className: "num tiny",
    title: `${fmt(row.downtime, 2)} jam`
  }, formatDuration(row.downtime)), /*#__PURE__*/React.createElement("td", {
    className: "tiny"
  }, row.technician), /*#__PURE__*/React.createElement("td", {
    className: "tiny"
  }, row.status))))))) : null), /*#__PURE__*/React.createElement("div", {
    className: "form-actions"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-outline",
    onClick: onClose
  }, t('Batal')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-primary",
    onClick: commit,
    disabled: !preview || !preview.meta.valid || committing
  }, committing ? /*#__PURE__*/React.createElement("span", {
    className: "spin"
  }) : /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 15
  }), "Konfirmasi import ", preview?.meta.valid ? `(${preview.meta.valid})` : '')));
}

/* ------------------------------------------------------------- confirm */
function ConfirmModal({
  title,
  message,
  confirmLabel = 'Hapus',
  onClose,
  onConfirm,
  busy,
  error,
  danger = true,
  language = 'id',
  hideConfirmIcon = false
}) {
  const t = text => languageText(text, language);
  return /*#__PURE__*/React.createElement(Modal, {
    title: title,
    onClose: onClose,
    size: "sm"
  }, /*#__PURE__*/React.createElement("div", {
    className: "modal-body"
  }, error ? /*#__PURE__*/React.createElement("div", {
    className: "form-error",
    role: "alert"
  }, error) : null, /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      color: 'var(--text-2)',
      fontSize: 13
    }
  }, message)), /*#__PURE__*/React.createElement("div", {
    className: "form-actions"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-outline",
    onClick: onClose
  }, t('Batal')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: danger ? 'btn btn-danger' : 'btn btn-primary',
    onClick: onConfirm,
    disabled: busy
  }, busy ? /*#__PURE__*/React.createElement("span", {
    className: "spin"
  }) : !hideConfirmIcon ? /*#__PURE__*/React.createElement(Icon, {
    name: danger ? 'trash' : 'eye',
    size: 15
  }) : null, confirmLabel)));
}

/* --------------------------------------------------------------- pager */
function Pager({
  page,
  totalPages,
  onChange,
  language = 'id'
}) {
  if (totalPages <= 1) return null;
  return /*#__PURE__*/React.createElement("div", {
    className: "pager"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => onChange(page - 1),
    disabled: page <= 1,
    "aria-label": languageText('Halaman sebelumnya', language)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "left",
    size: 14
  })), /*#__PURE__*/React.createElement("span", {
    className: "page-now"
  }, page, " / ", totalPages), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => onChange(page + 1),
    disabled: page >= totalPages,
    "aria-label": languageText('Halaman berikutnya', language)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "right",
    size: 14
  })));
}

/* --------------------------------------------------------------- sidebar */
function Sidebar({
  page,
  onNavigate,
  user,
  isAdmin,
  collapsed,
  onToggleCollapse,
  open,
  onClose,
  onLogout,
  onOpenUsers,
  language,
  onLanguageChange,
  onRequestLogout
}) {
  const items = [{
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'gauge'
  }, {
    id: 'logs',
    label: 'Breakdown Logs',
    icon: 'history'
  }, {
    id: 'maintenance',
    label: 'Histori Maintenance',
    icon: 'wrench'
  }];
  const nav = id => {
    onNavigate(id);
    onClose();
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: `sidebar-scrim ${open ? 'show' : ''}`,
    onClick: onClose,
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("aside", {
    className: `sidebar ${open ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`,
    "aria-label": "Navigasi utama"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sidebar-head"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-ghost btn-icon sidebar-collapse",
    onClick: onToggleCollapse,
    title: collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar',
    "aria-label": collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'
  }, /*#__PURE__*/React.createElement(Icon, {
    name: collapsed ? 'chevronsRight' : 'chevronsLeft',
    size: 16
  }))), /*#__PURE__*/React.createElement("nav", {
    className: "sidebar-nav"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sidebar-workspace"
  }, /*#__PURE__*/React.createElement("img", {
    src: "/app/logo-primadaya.png",
    alt: "Logo PT. Primadaya Plastisindo Tbk",
    className: "workspace-logo"
  }), /*#__PURE__*/React.createElement("span", {
    className: "workspace-copy"
  }, /*#__PURE__*/React.createElement("span", {
    className: "workspace-kicker"
  }, languageText('Team workspace', language)), /*#__PURE__*/React.createElement("strong", null, "Engineering")), /*#__PURE__*/React.createElement(Icon, {
    name: "chevronsRight",
    size: 15
  })), /*#__PURE__*/React.createElement("p", {
    className: "sidebar-label"
  }, languageText('Navigation', language)), items.map(item => /*#__PURE__*/React.createElement("button", {
    key: item.id,
    type: "button",
    className: `sidebar-item ${page === item.id ? 'active' : ''}`,
    "aria-current": page === item.id ? 'page' : undefined,
    title: languageText(item.label, language),
    onClick: () => nav(item.id)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: item.icon,
    size: 17
  }), /*#__PURE__*/React.createElement("span", null, languageText(item.label, language)))), isAdmin ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", {
    className: "sidebar-label"
  }, languageText('Pengelolaan', language)), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "sidebar-item",
    title: languageText('Manajemen Akun', language),
    onClick: onOpenUsers
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "user",
    size: 17
  }), /*#__PURE__*/React.createElement("span", null, languageText('Manajemen Akun', language)))) : null), /*#__PURE__*/React.createElement("div", {
    className: "sidebar-foot"
  }, /*#__PURE__*/React.createElement("div", {
    className: "language-switch",
    role: "group",
    "aria-label": languageText('Bahasa aplikasi', language)
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: language === 'id' ? 'active' : '',
    onClick: () => onLanguageChange('id')
  }, "ID"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: language === 'en' ? 'active' : '',
    onClick: () => onLanguageChange('en')
  }, "EN")), /*#__PURE__*/React.createElement("div", {
    className: "sidebar-user"
  }, /*#__PURE__*/React.createElement("span", {
    className: "user-avatar"
  }, initials(user.name)), /*#__PURE__*/React.createElement("span", {
    className: "sidebar-user-meta"
  }, /*#__PURE__*/React.createElement("span", {
    className: "user-name"
  }, user.name), /*#__PURE__*/React.createElement("span", {
    className: "user-role"
  }, isAdmin ? languageText('Admin', language) : languageText('User · read only', language)))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "sidebar-logout",
    onClick: onRequestLogout
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "logout",
    size: 16
  }), /*#__PURE__*/React.createElement("span", null, languageText('Logout', language))))), /*#__PURE__*/React.createElement("nav", {
    className: "bottom-nav",
    "aria-label": "Navigasi mobile"
  }, items.map(item => /*#__PURE__*/React.createElement("button", {
    key: item.id,
    type: "button",
    className: `bottom-nav-item ${page === item.id ? 'active' : ''}`,
    "aria-current": page === item.id ? 'page' : undefined,
    onClick: () => nav(item.id)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: item.icon,
    size: 18
  }), /*#__PURE__*/React.createElement("span", null, languageText(item.label, language)))), isAdmin ? /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: `bottom-nav-item ${page === 'users' ? 'active' : ''}`,
    "aria-current": page === 'users' ? 'page' : undefined,
    onClick: () => {
      onOpenUsers();
      onClose();
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "user",
    size: 18
  }), /*#__PURE__*/React.createElement("span", null, languageText('Akun', language))) : /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "bottom-nav-item",
    onClick: onRequestLogout
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "logout",
    size: 18
  }), /*#__PURE__*/React.createElement("span", null, languageText('Logout', language)))));
}

/* ---------------------------------------------------- maintenance history */
const MH_ACTIVITY = ['Preventive', 'Corrective', 'Predictive', 'Inspection', 'Overhaul'];
const MH_WORK = ['Planned', 'In Progress', 'Completed', 'Cancelled'];
const MH_MACHINE = ['Running', 'PM', 'Warning', 'Breakdown'];
const MH_WORK_TONE = {
  Planned: 'slate',
  'In Progress': 'amber',
  Completed: 'green',
  Cancelled: 'rose'
};
const MH_MACHINE_TONE = {
  Running: 'green',
  PM: 'blue',
  Warning: 'amber',
  Breakdown: 'rose'
};
function emptyMaintenanceForm() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  return {
    machine_code: '',
    technician: '',
    performed_at: local,
    activity_type: 'Preventive',
    description: '',
    result: '',
    status_before: 'Running',
    status_after: 'Running',
    work_status: 'Completed',
    notes: ''
  };
}
function MaintenancePage({
  user,
  machines,
  toast,
  language
}) {
  const t = text => languageText(text, language);
  const isAdmin = (user.roles || []).includes('Admin');
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({
    current_page: 1,
    last_page: 1,
    total: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    machine_code: '',
    technician: '',
    work_status: '',
    date_from: '',
    date_to: ''
  });
  const [filterOpen, setFilterOpen] = useState(false);
  const [form, setForm] = useState(null);
  const [detail, setDetail] = useState(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [deleteError, setDeleteError] = useState('');
  const [deleteBusy, setDeleteBusy] = useState(false);

  // Referensi stabil: Modal memakai onClose sebagai dependency effect fokus.
  // Arrow function baru setiap render akan merebut fokus tiap ketikan.
  const closeForm = useCallback(() => setForm(null), []);
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters(f => f.search === searchInput ? f : {
        ...f,
        search: searchInput
      });
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);
  const query = useMemo(() => {
    const params = new URLSearchParams({
      page: String(page),
      per_page: '10'
    });
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    return params.toString();
  }, [filters, page]);
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api('/maintenance?' + query);
      setRows(res.data || []);
      setMeta(res.meta || {
        current_page: 1,
        last_page: 1,
        total: 0
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [query]);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    setSelectedIds(new Set());
  }, [query]);
  const setFilter = key => e => {
    setFilters(f => ({
      ...f,
      [key]: e.target.value
    }));
    setPage(1);
  };
  const allSelected = rows.length > 0 && rows.every(row => selectedIds.has(row.id));
  const toggleSelected = id => setSelectedIds(current => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id);else next.add(id);
    return next;
  });
  const toggleAll = () => setSelectedIds(current => {
    const next = new Set(current);
    if (allSelected) rows.forEach(row => next.delete(row.id));else rows.forEach(row => next.add(row.id));
    return next;
  });
  const confirmDelete = async () => {
    setDeleteBusy(true);
    setDeleteError('');
    try {
      await api('/maintenance', {
        method: 'DELETE',
        body: {
          ids: [...selectedIds]
        }
      });
      toast.show(t('Histori dihapus'), `${selectedIds.size} catatan dihapus.`);
      setSelectedIds(new Set());
      await load();
      return true;
    } catch (err) {
      setDeleteError(err.message);
      return false;
    } finally {
      setDeleteBusy(false);
    }
  };
  const resetFilters = () => {
    setSearchInput('');
    setFilters({
      search: '',
      machine_code: '',
      technician: '',
      work_status: '',
      date_from: '',
      date_to: ''
    });
    setPage(1);
  };
  const openForm = item => {
    setFormError('');
    setForm(item ? {
      id: item.id,
      machine_code: item.machine_code,
      technician: item.technician,
      performed_at: (item.performed_at || '').replace(' ', 'T').slice(0, 16),
      activity_type: item.activity_type,
      description: item.description,
      result: item.result || '',
      status_before: item.status_before,
      status_after: item.status_after,
      work_status: item.work_status,
      notes: item.notes || ''
    } : emptyMaintenanceForm());
  };
  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setFormError('');
    try {
      const editing = form.id;
      if (editing) await api(`/maintenance/${editing}`, {
        method: 'PUT',
        body: form
      });else await api('/maintenance', {
        method: 'POST',
        body: form
      });
      toast.show(editing ? t('Histori diperbarui') : t('Histori ditambahkan'), `${form.machine_code} · ${form.activity_type}`);
      setForm(null);
      load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };
  const technicians = useMemo(() => [...new Set([...rows.map(r => r.technician), ...(filters.technician ? [filters.technician] : [])])].filter(Boolean).sort(), [rows, filters.technician]);
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("section", {
    className: "panel compact-filter mh-filter",
    "aria-label": t('Filter histori maintenance')
  }, /*#__PURE__*/React.createElement("div", {
    className: "compact-filter-copy"
  }, /*#__PURE__*/React.createElement("span", {
    className: "eyebrow"
  }, t('Filter histori')), /*#__PURE__*/React.createElement("strong", null, filters.search || t('Semua ID atau mesin'), " \xB7 ", filters.machine_code || t('Semua mesin'), " \xB7 ", filters.work_status || t('Semua status'))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: `btn ${Object.values(filters).some(Boolean) ? 'btn-primary' : 'btn-outline'}`,
    onClick: () => setFilterOpen(v => !v)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "filter",
    size: 14
  }), " ", t('Filter'), Object.values(filters).some(Boolean) ? ` ${t('aktif')}` : ''), filterOpen ? /*#__PURE__*/React.createElement("div", {
    className: "filter-popover mh-filter-popover",
    role: "dialog",
    "aria-label": t('Filter histori maintenance')
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "mh-search"
  }, t('Cari ID atau mesin')), /*#__PURE__*/React.createElement("input", {
    id: "mh-search",
    className: "input",
    type: "search",
    value: searchInput,
    onChange: e => setSearchInput(e.target.value),
    placeholder: t('MH-0001, kode atau nama mesin…')
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "mh-machine"
  }, t('Mesin')), /*#__PURE__*/React.createElement("select", {
    id: "mh-machine",
    className: "select",
    value: filters.machine_code,
    onChange: setFilter('machine_code')
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, t('Semua mesin')), machines.map(m => /*#__PURE__*/React.createElement("option", {
    key: m.code,
    value: m.code
  }, m.code, " \xB7 ", m.name)))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "mh-tech"
  }, t('Teknisi')), /*#__PURE__*/React.createElement("select", {
    id: "mh-tech",
    className: "select",
    value: filters.technician,
    onChange: setFilter('technician')
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, t('Semua teknisi')), technicians.map(t => /*#__PURE__*/React.createElement("option", {
    key: t,
    value: t
  }, t)))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "mh-status"
  }, t('Status pengerjaan')), /*#__PURE__*/React.createElement("select", {
    id: "mh-status",
    className: "select",
    value: filters.work_status,
    onChange: setFilter('work_status')
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, t('Semua status')), MH_WORK.map(s => /*#__PURE__*/React.createElement("option", {
    key: s,
    value: s
  }, s)))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "mh-from"
  }, t('Dari tanggal')), /*#__PURE__*/React.createElement("input", {
    id: "mh-from",
    className: "input",
    type: "date",
    value: filters.date_from,
    onChange: setFilter('date_from')
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "mh-to"
  }, t('Sampai tanggal')), /*#__PURE__*/React.createElement("input", {
    id: "mh-to",
    className: "input",
    type: "date",
    value: filters.date_to,
    onChange: setFilter('date_to')
  })), /*#__PURE__*/React.createElement("div", {
    className: "filter-actions"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-outline",
    onClick: resetFilters
  }, "Reset"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-primary",
    onClick: () => setFilterOpen(false)
  }, "Terapkan filter"))) : null), error ? /*#__PURE__*/React.createElement("div", {
    className: "form-error",
    role: "alert"
  }, error) : null, /*#__PURE__*/React.createElement("section", {
    className: "panel",
    "aria-label": t('Tabel histori maintenance')
  }, /*#__PURE__*/React.createElement("div", {
    className: "table-tools maintenance-tools"
  }, /*#__PURE__*/React.createElement("div", {
    className: "table-title-wrap"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "table-title"
  }, t('Histori Maintenance')), /*#__PURE__*/React.createElement("p", {
    className: "card-sub"
  }, t('Catatan pekerjaan engineering per mesin'))), isAdmin ? /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-primary btn-sm",
    onClick: () => openForm(null)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "plusCircle",
    size: 14
  }), " ", t('Tambah histori')) : null, isAdmin && selectedIds.size > 0 ? /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-danger-soft btn-sm",
    title: t('Hapus histori terpilih'),
    "aria-label": t('Hapus histori terpilih'),
    disabled: deleteBusy,
    onClick: () => setDetail({
      deleteSelected: true
    })
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "trash",
    size: 14
  }), " ", t('Hapus'), " (", selectedIds.size, ")") : null, /*#__PURE__*/React.createElement("div", {
    className: "tools-spacer"
  }), /*#__PURE__*/React.createElement(Badge, {
    tone: "slate"
  }, meta.total, " ", t('catatan'))), /*#__PURE__*/React.createElement("div", {
    className: "maintenance-mobile-list"
  }, isAdmin && rows.length > 0 ? /*#__PURE__*/React.createElement("div", {
    className: "maintenance-mobile-select"
  }, /*#__PURE__*/React.createElement("label", null, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: allSelected,
    onChange: toggleAll,
    "aria-label": "Pilih semua histori yang ditampilkan"
  }), /*#__PURE__*/React.createElement("span", null, t('Pilih semua'))), selectedIds.size > 0 ? /*#__PURE__*/React.createElement("div", {
    className: "maintenance-mobile-selection-actions"
  }, /*#__PURE__*/React.createElement("span", {
    className: "maintenance-mobile-selection-count"
  }, selectedIds.size, " ", selectedIds.size === 1 ? 'record' : 'records', " dipilih"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-danger-soft btn-sm",
    disabled: deleteBusy,
    title: t('Hapus histori terpilih'),
    "aria-label": t('Hapus histori terpilih'),
    onClick: () => setDetail({
      deleteSelected: true
    })
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "trash",
    size: 14
  }), /*#__PURE__*/React.createElement("span", null, t('Hapus')))) : null) : null, rows.map(r => /*#__PURE__*/React.createElement("article", {
    className: "maintenance-mobile-card",
    key: r.id
  }, /*#__PURE__*/React.createElement("div", {
    className: "maintenance-mobile-head"
  }, isAdmin ? /*#__PURE__*/React.createElement("label", {
    className: "maintenance-mobile-check"
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: selectedIds.has(r.id),
    onChange: () => toggleSelected(r.id),
    "aria-label": `Pilih histori ${r.code}`
  }), /*#__PURE__*/React.createElement("strong", null, r.code)) : /*#__PURE__*/React.createElement("strong", {
    className: "mono"
  }, r.code), /*#__PURE__*/React.createElement("div", {
    className: "maintenance-mobile-head-meta"
  }, /*#__PURE__*/React.createElement("span", null, r.performed_at), /*#__PURE__*/React.createElement(StatusPill, {
    status: r.work_status
  }))), /*#__PURE__*/React.createElement("div", {
    className: "maintenance-mobile-machine"
  }, /*#__PURE__*/React.createElement("strong", null, r.machine_name), /*#__PURE__*/React.createElement("span", null, r.machine_code)), /*#__PURE__*/React.createElement("div", {
    className: "maintenance-mobile-meta"
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(Icon, {
    name: "activity",
    size: 12,
    style: {
      marginRight: 4
    }
  }), r.activity_type), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(Icon, {
    name: "user",
    size: 12,
    style: {
      marginRight: 4
    }
  }), r.technician)), /*#__PURE__*/React.createElement("div", {
    className: "maintenance-mobile-actions"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-sm btn-outline",
    title: `Detail ${r.code}`,
    "aria-label": `Detail ${r.code}`,
    onClick: () => setDetail(r)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "eye",
    size: 14
  })), isAdmin ? /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-sm btn-outline",
    title: `Edit ${r.code}`,
    "aria-label": `Edit ${r.code}`,
    onClick: () => openForm(r)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "pencil",
    size: 14
  })) : null)))), /*#__PURE__*/React.createElement("div", {
    className: "table-wrap maintenance-desktop-table"
  }, /*#__PURE__*/React.createElement("table", {
    className: "data"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, isAdmin ? /*#__PURE__*/React.createElement("th", null, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: allSelected,
    onChange: toggleAll,
    "aria-label": t('Pilih semua histori yang ditampilkan')
  })) : null, /*#__PURE__*/React.createElement("th", null, t('ID')), /*#__PURE__*/React.createElement("th", null, t('Waktu')), /*#__PURE__*/React.createElement("th", null, t('Mesin')), /*#__PURE__*/React.createElement("th", null, t('Aktivitas')), /*#__PURE__*/React.createElement("th", null, t('Teknisi')), /*#__PURE__*/React.createElement("th", null, t('Status kerja')), /*#__PURE__*/React.createElement("th", null, t('Kondisi mesin')), /*#__PURE__*/React.createElement("th", {
    className: "center"
  }, t('Aksi')))), /*#__PURE__*/React.createElement("tbody", null, loading ? /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
    colSpan: "9"
  }, /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, /*#__PURE__*/React.createElement("span", {
    className: "spin"
  }), /*#__PURE__*/React.createElement("span", null, t('Memuat histori…'))))) : rows.length === 0 ? /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
    colSpan: "9"
  }, /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, /*#__PURE__*/React.createElement("strong", null, t('Belum ada histori')), t('Ubah filter atau tambahkan catatan maintenance.')))) : rows.map(r => /*#__PURE__*/React.createElement("tr", {
    key: r.id
  }, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: selectedIds.has(r.id),
    onChange: () => toggleSelected(r.id),
    "aria-label": `Pilih histori ${r.code}`
  })), /*#__PURE__*/React.createElement("td", {
    className: "mono tiny nowrap"
  }, r.code), /*#__PURE__*/React.createElement("td", {
    className: "tiny nowrap"
  }, r.performed_at), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("div", {
    className: "code-cell"
  }, r.machine_code), /*#__PURE__*/React.createElement("div", {
    className: "sub-line"
  }, r.machine_name)), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("span", {
    className: "cat-pill"
  }, r.activity_type)), /*#__PURE__*/React.createElement("td", {
    className: "tiny nowrap"
  }, r.technician), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(Badge, {
    tone: MH_WORK_TONE[r.work_status] || 'slate'
  }, r.work_status)), /*#__PURE__*/React.createElement("td", {
    className: "tiny nowrap"
  }, r.status_before, " \u2192 ", r.status_after), /*#__PURE__*/React.createElement("td", {
    className: "center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "row-actions"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-sm btn-outline",
    title: `Detail ${r.code}`,
    "aria-label": `Detail ${r.code}`,
    onClick: () => setDetail(r)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "search",
    size: 13
  })), isAdmin ? /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-sm btn-outline",
    title: `Edit ${r.code}`,
    "aria-label": `Edit ${r.code}`,
    onClick: () => openForm(r)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "pencil",
    size: 13
  })) : null))))))), /*#__PURE__*/React.createElement("div", {
    className: "table-footer"
  }, /*#__PURE__*/React.createElement("span", null, meta.total === 0 ? t('Tidak ada catatan ditampilkan') : `Menampilkan ${(meta.current_page - 1) * 10 + 1}–${Math.min(meta.current_page * 10, meta.total)} dari ${meta.total} catatan`), /*#__PURE__*/React.createElement(Pager, {
    page: meta.current_page,
    totalPages: meta.last_page,
    onChange: setPage,
    language: language
  }))), detail?.deleteSelected ? /*#__PURE__*/React.createElement(ConfirmModal, {
    title: `Hapus ${selectedIds.size} histori?`,
    message: `${selectedIds.size} catatan maintenance terpilih akan dihapus. Tindakan ini tidak dapat dibatalkan.`,
    confirmLabel: t('Hapus'),
    onClose: () => {
      setDetail(null);
      setDeleteError('');
    },
    onConfirm: async () => {
      if (await confirmDelete()) setDetail(null);
    },
    busy: deleteBusy,
    error: deleteError
  }) : detail ? /*#__PURE__*/React.createElement(Modal, {
    title: `${t('Detail histori')} ${detail.code}`,
    subtitle: `${detail.machine_code} · ${detail.machine_name}`,
    onClose: () => setDetail(null)
  }, /*#__PURE__*/React.createElement("div", {
    className: "modal-body"
  }, /*#__PURE__*/React.createElement("dl", {
    className: "detail-list"
  }, /*#__PURE__*/React.createElement("dt", null, t('Waktu maintenance')), /*#__PURE__*/React.createElement("dd", null, detail.performed_at), /*#__PURE__*/React.createElement("dt", null, t('Teknisi / engineering')), /*#__PURE__*/React.createElement("dd", null, detail.technician), /*#__PURE__*/React.createElement("dt", null, t('Jenis aktivitas')), /*#__PURE__*/React.createElement("dd", null, detail.activity_type), /*#__PURE__*/React.createElement("dt", null, t('Status pengerjaan')), /*#__PURE__*/React.createElement("dd", null, detail.work_status), /*#__PURE__*/React.createElement("dt", null, t('Kondisi mesin')), /*#__PURE__*/React.createElement("dd", null, detail.status_before, " \u2192 ", detail.status_after), /*#__PURE__*/React.createElement("dt", null, t('Deskripsi pekerjaan')), /*#__PURE__*/React.createElement("dd", null, detail.description), /*#__PURE__*/React.createElement("dt", null, t('Hasil pekerjaan / temuan')), /*#__PURE__*/React.createElement("dd", null, detail.result || '—'), /*#__PURE__*/React.createElement("dt", null, t('Catatan')), /*#__PURE__*/React.createElement("dd", null, detail.notes || '—'), /*#__PURE__*/React.createElement("dt", null, t('Dicatat oleh')), /*#__PURE__*/React.createElement("dd", null, detail.created_by_name || '—'), /*#__PURE__*/React.createElement("dt", null, t('Dibuat')), /*#__PURE__*/React.createElement("dd", null, detail.created_at ? new Date(detail.created_at).toLocaleString(language === 'en' ? 'en-US' : 'id-ID') : '—'), /*#__PURE__*/React.createElement("dt", null, t('Diperbarui')), /*#__PURE__*/React.createElement("dd", null, detail.updated_at ? `${new Date(detail.updated_at).toLocaleString(language === 'en' ? 'en-US' : 'id-ID')}${detail.updated_by_name ? ` · ${detail.updated_by_name}` : ''}` : '—'))), /*#__PURE__*/React.createElement("div", {
    className: "form-actions"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-outline",
    onClick: () => setDetail(null)
  }, t('Tutup')), isAdmin ? /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-primary",
    onClick: () => {
      const item = detail;
      setDetail(null);
      openForm(item);
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "pencil",
    size: 14
  }), " Edit") : null)) : null, form ? /*#__PURE__*/React.createElement(Modal, {
    title: form.id ? `${t('Edit histori')} ${form.id}` : t('Tambah histori maintenance'),
    subtitle: t('Identitas pencatat diambil otomatis dari akun yang login.'),
    onClose: closeForm,
    size: "lg"
  }, /*#__PURE__*/React.createElement("form", {
    onSubmit: submit
  }, /*#__PURE__*/React.createElement("div", {
    className: "modal-body"
  }, formError ? /*#__PURE__*/React.createElement("div", {
    className: "form-error",
    role: "alert"
  }, formError) : null, /*#__PURE__*/React.createElement("div", {
    className: "form-row"
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "mh-f-machine"
  }, t('Mesin')), /*#__PURE__*/React.createElement("select", {
    id: "mh-f-machine",
    className: "select",
    value: form.machine_code,
    onChange: e => setForm(f => ({
      ...f,
      machine_code: e.target.value
    })),
    required: true
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "Pilih mesin\u2026"), machines.map(m => /*#__PURE__*/React.createElement("option", {
    key: m.code,
    value: m.code
  }, m.code, " \xB7 ", m.name)))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "mh-f-tech"
  }, t('Teknisi / engineering')), /*#__PURE__*/React.createElement("input", {
    id: "mh-f-tech",
    className: "input",
    value: form.technician,
    required: true,
    maxLength: 100,
    onChange: e => setForm(f => ({
      ...f,
      technician: e.target.value
    }))
  }))), /*#__PURE__*/React.createElement("div", {
    className: "form-row"
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "mh-f-time"
  }, t('Tanggal & waktu')), /*#__PURE__*/React.createElement("input", {
    id: "mh-f-time",
    className: "input",
    type: "datetime-local",
    value: form.performed_at,
    required: true,
    onChange: e => setForm(f => ({
      ...f,
      performed_at: e.target.value
    }))
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "mh-f-activity"
  }, t('Jenis aktivitas')), /*#__PURE__*/React.createElement("select", {
    id: "mh-f-activity",
    className: "select",
    value: form.activity_type,
    onChange: e => setForm(f => ({
      ...f,
      activity_type: e.target.value
    }))
  }, MH_ACTIVITY.map(a => /*#__PURE__*/React.createElement("option", {
    key: a,
    value: a
  }, a))))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "mh-f-desc"
  }, t('Deskripsi pekerjaan')), /*#__PURE__*/React.createElement("textarea", {
    id: "mh-f-desc",
    className: "textarea",
    value: form.description,
    required: true,
    maxLength: 5000,
    onChange: e => setForm(f => ({
      ...f,
      description: e.target.value
    }))
  })), /*#__PURE__*/React.createElement("div", {
    className: "form-row"
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "mh-f-before"
  }, t('Status sebelum')), /*#__PURE__*/React.createElement("select", {
    id: "mh-f-before",
    className: "select",
    value: form.status_before,
    onChange: e => setForm(f => ({
      ...f,
      status_before: e.target.value
    }))
  }, MH_MACHINE.map(s => /*#__PURE__*/React.createElement("option", {
    key: s,
    value: s
  }, s)))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "mh-f-after"
  }, t('Status setelah')), /*#__PURE__*/React.createElement("select", {
    id: "mh-f-after",
    className: "select",
    value: form.status_after,
    onChange: e => setForm(f => ({
      ...f,
      status_after: e.target.value
    }))
  }, MH_MACHINE.map(s => /*#__PURE__*/React.createElement("option", {
    key: s,
    value: s
  }, s))))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "mh-f-work"
  }, t('Status pengerjaan')), /*#__PURE__*/React.createElement("select", {
    id: "mh-f-work",
    className: "select",
    value: form.work_status,
    onChange: e => setForm(f => ({
      ...f,
      work_status: e.target.value
    }))
  }, MH_WORK.map(s => /*#__PURE__*/React.createElement("option", {
    key: s,
    value: s
  }, s)))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "mh-f-result"
  }, t('Hasil pekerjaan / temuan')), /*#__PURE__*/React.createElement("textarea", {
    id: "mh-f-result",
    className: "textarea",
    value: form.result,
    maxLength: 5000,
    onChange: e => setForm(f => ({
      ...f,
      result: e.target.value
    }))
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "mh-f-notes"
  }, t('Catatan')), /*#__PURE__*/React.createElement("textarea", {
    id: "mh-f-notes",
    className: "textarea",
    value: form.notes,
    maxLength: 2000,
    onChange: e => setForm(f => ({
      ...f,
      notes: e.target.value
    }))
  }))), /*#__PURE__*/React.createElement("div", {
    className: "form-actions"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-outline",
    onClick: closeForm
  }, t('Batal')), /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: "btn btn-primary",
    disabled: busy
  }, busy ? /*#__PURE__*/React.createElement("span", {
    className: "spin"
  }) : /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 15
  }), form.id ? t('Simpan perubahan') : t('Tambah histori'))))) : null);
}

/* ------------------------------------------------------------ dashboard */
function Dashboard({
  user,
  onLogout
}) {
  const isAdmin = (user.roles || []).includes('Admin');
  const [machines, setMachines] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [filters, setFilters] = useState({
    area: 'ALL',
    category: 'ALL',
    period: currentWeekRange()
  });
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterDraft, setFilterDraft] = useState({
    area: 'ALL',
    category: 'ALL'
  });
  const [activeChart, setActiveChart] = useState('trend');
  const [rangeDraft, setRangeDraft] = useState(null);
  const [rangeOpen, setRangeOpen] = useState(false);
  const [view, setView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [language, setLanguage] = useState(() => validLanguage(localStorage.getItem(LANGUAGE_KEY)));
  const t = text => languageText(text, language);
  const changeLanguage = async next => {
    const locale = validLanguage(next);
    setLanguage(locale);
    localStorage.setItem(LANGUAGE_KEY, locale);
    document.documentElement.lang = locale;
    try {
      await api('/user/locale', {
        method: 'PATCH',
        body: {
          locale
        },
        locale
      });
    } catch (error) {
      // UI tetap mengikuti pilihan terbaru walau sinkronisasi server gagal.
    }
  };
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const tab = view === 'logs' ? 'logs' : 'machines';
  const [modal, setModal] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [selectedLogIds, setSelectedLogIds] = useState(() => new Set());
  const toast = useToast();
  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [m, l] = await Promise.all([fetchAllPages('/machines'), fetchAllPages('/logs')]);
      setMachines(m);
      setLogs(l);
    } catch (err) {
      if (err.status === 401) {
        clearToken();
        window.location.reload();
        return;
      }
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    setPage(1);
    setSelectedLogIds(new Set());
  }, [filters, tab, search, statusFilter]);

  /* --- filters ------------------------------------------------------- */
  const areas = useMemo(() => [...new Set(machines.map(m => m.user_area))].sort(), [machines]);
  const categories = useMemo(() => [...new Set(machines.map(m => m.category))].sort(), [machines]);
  const filteredMachines = useMemo(() => machines.filter(m => (filters.area === 'ALL' || m.user_area === filters.area) && (filters.category === 'ALL' || m.category === filters.category)), [machines, filters.area, filters.category]);
  const activeRange = useMemo(() => periodRange(filters.period, logs), [filters.period, logs]);
  const filteredLogs = useMemo(() => {
    const codes = new Set(filteredMachines.map(m => m.code));
    return logs.filter(l => codes.has(l.machine_code) && (!activeRange || l.date >= activeRange.start && l.date <= activeRange.end));
  }, [logs, filteredMachines, activeRange]);
  const kpi = useMemo(() => computeKpi(filteredMachines, filteredLogs, activeRange), [filteredMachines, filteredLogs, activeRange]);
  const stats = useMemo(() => machineStats(filteredLogs), [filteredLogs]);

  /* --- chart data ---------------------------------------------------- */
  const trend = useMemo(() => {
    if (!activeRange) return {
      labels: [],
      downtime: [],
      availability: []
    };
    const days = diffDays(activeRange.start, activeRange.end);
    const step = days <= 14 ? 1 : days <= 90 ? 7 : 30;
    const buckets = [];
    for (let offset = 0; offset < days; offset += step) {
      const start = addDays(activeRange.start, offset);
      const end = addDays(start, Math.min(step - 1, days - offset - 1));
      const downtime = sum(filteredLogs.filter(l => l.date >= start && l.date <= end), l => l.downtime);
      const hours = scheduledHours({
        start,
        end
      }, sum(filteredMachines, m => m.units || 1));
      buckets.push({
        label: `${fmtDate(start)}${start !== end ? ` – ${fmtDate(end)}` : ''}`,
        downtime,
        availability: hours ? clamp((hours - downtime) / hours * 100, 0, 100) : 0
      });
    }
    return {
      labels: buckets.map(b => b.label),
      downtime: buckets.map(b => Number(b.downtime.toFixed(1))),
      availability: buckets.map(b => Number(b.availability.toFixed(2)))
    };
  }, [activeRange, filteredMachines, filteredLogs]);
  const byArea = useMemo(() => {
    const map = {};
    filteredLogs.forEach(l => {
      const area = l.machine?.user_area || 'Lainnya';
      map[area] = (map[area] || 0) + Number(l.downtime || 0);
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [filteredLogs]);
  const topMachines = useMemo(() => {
    const map = {};
    filteredLogs.forEach(l => {
      map[l.machine_code] = (map[l.machine_code] || 0) + Number(l.downtime || 0);
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [filteredLogs]);
  const byCause = useMemo(() => {
    const map = {};
    filteredLogs.forEach(l => {
      map[l.category] = (map[l.category] || 0) + Number(l.downtime || 0);
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [filteredLogs]);

  /* --- table rows ---------------------------------------------------- */
  const q = search.trim().toLowerCase();
  const machineRows = useMemo(() => filteredMachines.map(m => {
    const st = stats[m.code] || {
      freq: 0,
      downtime: 0,
      hasOpen: false,
      hasMonitoring: false
    };
    const capacity = Math.max(Number(m.units || 1) * kpi.hoursPerUnit, 1);
    const availability = clamp((capacity - st.downtime) / capacity * 100, 0, 100);
    return {
      ...m,
      stats: st,
      status: statusOf(m, st),
      availability,
      mttr: st.freq > 0 ? st.downtime / st.freq : 0
    };
  }).filter(m => {
    const matchStatus = statusFilter === 'ALL' || m.status === statusFilter;
    const matchSearch = !q || [m.code, m.name, m.user_area, m.category].some(v => String(v || '').toLowerCase().includes(q));
    return matchStatus && matchSearch;
  }), [filteredMachines, stats, kpi.hoursPerUnit, statusFilter, q]);
  const logRows = useMemo(() => [...filteredLogs].sort((a, b) => new Date(b.date) - new Date(a.date)).filter(l => {
    const mapped = l.status === 'In Progress' ? 'Breakdown' : l.status === 'Monitoring' ? 'Warning' : 'Running';
    const matchStatus = statusFilter === 'ALL' || mapped === statusFilter || l.status === statusFilter;
    const haystack = [l.id, l.machine_code, l.machine?.name, l.issue, l.action, l.technician, l.category];
    const matchSearch = !q || haystack.some(v => String(v || '').toLowerCase().includes(q));
    return matchStatus && matchSearch;
  }), [filteredLogs, statusFilter, q]);
  const rows = tab === 'machines' ? machineRows : logRows;
  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  /* --- actions ------------------------------------------------------- */
  const changeFilter = key => e => setFilters(f => ({
    ...f,
    [key]: e.target.value
  }));
  const openFilters = () => {
    setFilterDraft({
      area: filters.area,
      category: filters.category
    });
    setFilterOpen(true);
  };
  const applyFilters = () => {
    setFilters(f => ({
      ...f,
      area: filterDraft.area,
      category: filterDraft.category
    }));
    setFilterOpen(false);
  };
  const resetDashboardFilters = () => {
    setFilters({
      area: 'ALL',
      category: 'ALL',
      period: currentWeekRange()
    });
    setFilterDraft({
      area: 'ALL',
      category: 'ALL'
    });
    setRangeOpen(false);
    setFilterOpen(false);
    setSearch('');
    setStatusFilter('ALL');
  };
  const openMachine = machine => setModal({
    type: 'machine',
    machine
  });
  const openLog = log => setModal({
    type: 'log',
    log
  });
  const askDelete = (kind, item) => setModal({
    type: 'delete',
    kind,
    item
  });
  const visibleLogIds = pageRows.map(log => log.id);
  const allVisibleLogsSelected = tab === 'logs' && visibleLogIds.length > 0 && visibleLogIds.every(id => selectedLogIds.has(id));
  const toggleLog = id => setSelectedLogIds(current => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id);else next.add(id);
    return next;
  });
  const toggleVisibleLogs = () => setSelectedLogIds(current => {
    const next = new Set(current);
    if (allVisibleLogsSelected) visibleLogIds.forEach(id => next.delete(id));else visibleLogIds.forEach(id => next.add(id));
    return next;
  });
  const closeModal = () => {
    setModal(null);
    setDeleteError('');
  };
  const saved = () => {
    closeModal();
    load();
  };
  const confirmDelete = async () => {
    if (!modal || modal.type !== 'delete') return;
    setDeleteBusy(true);
    setDeleteError('');
    try {
      if (modal.kind === 'machine') {
        await api(`/machines/${modal.item.id}`, {
          method: 'DELETE'
        });
        toast.show(t('Mesin dihapus'), `[${modal.item.code}] beserta riwayat log terkait.`);
      } else if (modal.kind === 'logs') {
        await api('/logs', {
          method: 'DELETE',
          body: {
            ids: modal.items.map(item => item.id)
          }
        });
        setSelectedLogIds(new Set());
        toast.show(t('Log breakdown dihapus'), `${modal.items.length} log · KPI dihitung ulang.`);
      } else {
        await api(`/logs/${encodeURIComponent(modal.item.id)}`, {
          method: 'DELETE'
        });
        toast.show(t('Log breakdown dihapus'), `${modal.item.id} · KPI dihitung ulang.`);
      }
      setModal(null);
      load();
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleteBusy(false);
    }
  };
  const exportCsv = () => {
    const safe = v => {
      const text = String(v ?? '');
      return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
    };
    const quote = v => `"${safe(v).replace(/"/g, '""')}"`;
    const header = ['ID Log', 'Tanggal', 'Kode Mesin', 'Nama Mesin', 'Area/User', 'Kategori Kerusakan', 'Masalah', 'Tindakan Perbaikan', 'Downtime (Jam)', 'Teknisi', 'Status'];
    const lines = [header.map(quote).join(',')];
    logRows.forEach(l => {
      lines.push([quote(l.id), quote(l.date), quote(l.machine_code), quote(l.machine?.name), quote(l.machine?.user_area), quote(l.category), quote(l.issue), quote(l.action), quote(l.downtime), quote(l.technician), quote(l.status)].join(','));
    });
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
      type: 'text/csv;charset=utf-8;'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `KPI_Breakdown_Engineering_PDP_Solo_${todayLocalISO()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.show(t('Export CSV selesai'), `${logRows.length} baris laporan diunduh.`);
  };
  const exportXlsx = async () => {
    try {
      const res = await fetch(`/api/export/xlsx?type=logs&period=${encodeURIComponent(filters.period)}`, {
        headers: {
          Authorization: 'Bearer ' + getToken()
        }
      });
      if (!res.ok) throw new Error('Gagal mengunduh file Excel.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `KPI_Breakdown_Engineering_PDP_Solo_${todayLocalISO()}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.show(t('Export Excel selesai'), t('Laporan breakdown diunduh.'));
    } catch (err) {
      toast.show(t('Export gagal'), err.message, true);
    }
  };
  const logout = async () => {
    try {
      await api('/logout', {
        method: 'POST'
      });
    } catch (_) {/* token tetap dibersihkan */}
    clearToken();
    onLogout();
  };
  const requestLogout = () => setModal({
    type: 'logout'
  });

  /* --- chart builders ------------------------------------------------ */
  const gradientFor = (ctx, from, to) => {
    const g = ctx.createLinearGradient(0, 0, 0, 260);
    g.addColorStop(0, from);
    g.addColorStop(1, to);
    return g;
  };
  const trendChart = ctx => {
    Chart.defaults.font.family = "'Inter', sans-serif";
    Chart.defaults.color = '#64748b';
    const mobile = window.innerWidth <= 620;
    return new Chart(ctx, {
      type: 'bar',
      data: {
        labels: trend.labels,
        datasets: [{
          label: 'Downtime (jam)',
          data: trend.downtime,
          backgroundColor: gradientFor(ctx, 'rgba(244,63,94,.9)', 'rgba(244,63,94,.55)'),
          borderRadius: 6,
          maxBarThickness: 26,
          yAxisID: 'y',
          order: 2
        }, {
          label: 'Availability (%)',
          data: trend.availability,
          type: 'line',
          borderColor: '#1769c2',
          backgroundColor: 'rgba(16,185,129,.08)',
          borderWidth: 2.5,
          pointBackgroundColor: '#1769c2',
          pointRadius: 3,
          pointHoverRadius: 5,
          tension: 0.35,
          fill: true,
          yAxisID: 'y1',
          order: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            position: mobile ? 'bottom' : 'top',
            align: mobile ? 'start' : 'end',
            labels: {
              usePointStyle: true,
              boxWidth: mobile ? 8 : 7,
              boxHeight: mobile ? 8 : 7,
              padding: mobile ? 10 : 14,
              font: {
                size: mobile ? 11 : 12
              }
            }
          },
          tooltip: {
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label: c => ` ${c.dataset.label}: ${fmt(c.parsed.y, c.datasetIndex === 0 ? 1 : 2)}${c.datasetIndex === 0 ? ' jam' : '%'}`
            }
          }
        },
        scales: {
          x: {
            grid: {
              display: false
            },
            ticks: {
              autoSkip: true,
              maxTicksLimit: mobile ? 4 : 8,
              maxRotation: mobile ? 0 : 35,
              minRotation: mobile ? 0 : 35,
              padding: mobile ? 6 : 0,
              font: {
                size: mobile ? 9 : 11
              }
            }
          },
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Jam downtime',
              font: {
                size: 11,
                weight: '600'
              }
            },
            grid: {
              color: '#f1f5f9'
            },
            border: {
              display: false
            }
          },
          y1: {
            position: 'right',
            min: Math.max(90, Math.floor(Math.min(...trend.availability)) - 1),
            max: 100,
            title: {
              display: true,
              text: 'Availability (%)',
              font: {
                size: 11,
                weight: '600'
              }
            },
            grid: {
              drawOnChartArea: false
            },
            border: {
              display: false
            }
          }
        }
      }
    });
  };
  const areaChart = ctx => new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: byArea.length ? byArea.map(r => r[0]) : ['Belum ada data'],
      datasets: [{
        data: byArea.length ? byArea.map(r => Number(r[1].toFixed(1))) : [1],
        backgroundColor: byArea.length ? ['#1769c2', '#f43f5e', '#f59e0b', '#3b82f6', '#5b55a5', '#0ea5e9', '#ec4899', '#64748b', '#60a5fa'] : ['#e2e8f0'],
        borderWidth: 2,
        borderColor: '#fff',
        hoverOffset: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '64%',
      plugins: {
        legend: {
          position: 'right',
          labels: {
            usePointStyle: true,
            boxWidth: 9,
            font: {
              size: 11
            },
            padding: 10
          }
        },
        tooltip: {
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: c => byArea.length ? ` ${c.label}: ${fmt(c.parsed, 1)} jam` : ' Belum ada data'
          }
        }
      }
    }
  });
  const topChart = ctx => new Chart(ctx, {
    type: 'bar',
    data: {
      labels: topMachines.map(r => r[0]),
      datasets: [{
        label: 'Total downtime (jam)',
        data: topMachines.map(r => Number(r[1].toFixed(1))),
        backgroundColor: gradientFor(ctx, 'rgba(37,99,235,.95)', 'rgba(37,99,235,.55)'),
        borderRadius: 5,
        maxBarThickness: 18
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: c => ` ${fmt(c.parsed.x, 1)} jam`
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          grid: {
            color: '#f1f5f9'
          },
          border: {
            display: false
          },
          title: {
            display: true,
            text: 'Akumulasi jam breakdown',
            font: {
              size: 11
            }
          }
        },
        y: {
          grid: {
            display: false
          },
          border: {
            display: false
          },
          ticks: {
            font: {
              family: "'JetBrains Mono', monospace",
              size: 11,
              weight: '600'
            }
          }
        }
      }
    }
  });
  const causeChart = ctx => new Chart(ctx, {
    type: 'polarArea',
    data: {
      labels: byCause.map(r => r[0]),
      datasets: [{
        data: byCause.map(r => Number(r[1].toFixed(1))),
        backgroundColor: ['rgba(244,63,94,.72)', 'rgba(37,99,235,.72)', 'rgba(245,158,11,.72)', 'rgba(16,185,129,.72)', 'rgba(139,92,246,.72)', 'rgba(6,182,212,.72)'],
        borderWidth: 1.5,
        borderColor: '#fff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            usePointStyle: true,
            boxWidth: 9,
            font: {
              size: 11
            },
            padding: 9
          }
        },
        tooltip: {
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: c => ` ${c.label}: ${fmt(c.parsed.r, 1)} jam`
          }
        }
      },
      scales: {
        r: {
          ticks: {
            display: false
          },
          grid: {
            color: '#e2e8f0'
          },
          border: {
            display: false
          }
        }
      }
    }
  });

  /* --- render -------------------------------------------------------- */
  if (loading && !machines.length) {
    return /*#__PURE__*/React.createElement("div", {
      className: "loading-screen"
    }, /*#__PURE__*/React.createElement("span", {
      className: "spin"
    }), /*#__PURE__*/React.createElement("span", null, t('Memuat data plant…')));
  }
  const availabilityTone = kpi.availability >= 97.5 ? 'green' : 'rose';
  const mtbfTone = kpi.mtbf >= 350 ? 'blue' : 'amber';
  const mttrTone = kpi.mttr <= 3 ? 'green' : 'rose';
  const statusOptions = tab === 'machines' ? [['ALL', 'Semua status'], ['Running', 'Running'], ['PM', 'PM Rutin'], ['Warning', 'Warning'], ['Breakdown', 'Breakdown']] : [['ALL', 'Semua status'], ['Closed', 'Closed'], ['Monitoring', 'Monitoring'], ['In Progress', 'In Progress'], ['Breakdown', 'Breakdown (open)'], ['Warning', 'Warning (monitoring)']];
  return /*#__PURE__*/React.createElement("div", {
    className: `app-shell ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`
  }, /*#__PURE__*/React.createElement(Sidebar, {
    page: view,
    onNavigate: id => {
      setModal(null);
      setView(id);
      setSearch('');
      setStatusFilter('ALL');
      setPage(1);
    },
    user: user,
    isAdmin: isAdmin,
    collapsed: sidebarCollapsed,
    onToggleCollapse: () => setSidebarCollapsed(v => !v),
    open: sidebarOpen,
    onClose: () => setSidebarOpen(false),
    onLogout: logout,
    onRequestLogout: requestLogout,
    onOpenUsers: () => {
      setModal(null);
      setView('users');
      setSidebarOpen(false);
    },
    language: language,
    onLanguageChange: changeLanguage
  }), /*#__PURE__*/React.createElement("div", {
    className: "shell-main"
  }, /*#__PURE__*/React.createElement("main", {
    className: `page ${view === 'dashboard' ? 'dashboard-page' : view === 'logs' ? 'logs-page' : view === 'maintenance' ? 'maintenance-page' : view === 'users' ? 'account-page-container' : ''}`
  }, view === 'users' ? /*#__PURE__*/React.createElement(UsersPage, {
    me: user,
    onClose: () => {
      setModal(null);
      setView('dashboard');
    },
    toast: toast,
    language: language,
    onLanguageChange: changeLanguage,
    onLogout: requestLogout
  }) : null, view === 'maintenance' ? /*#__PURE__*/React.createElement(MaintenancePage, {
    user: user,
    machines: machines,
    toast: toast,
    language: language
  }) : null, (!modal || modal.type !== 'users') && view === 'dashboard' ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("section", {
    className: "panel compact-filter",
    "aria-label": t('Filter data')
  }, /*#__PURE__*/React.createElement("div", {
    className: "compact-filter-copy"
  }, /*#__PURE__*/React.createElement("span", {
    className: "eyebrow"
  }, t('Filter dashboard')), /*#__PURE__*/React.createElement("strong", null, filters.area === 'ALL' ? 'Semua area' : filters.area, " \xB7 ", filters.category === 'ALL' ? 'Semua kategori' : filters.category, " \xB7 ", dateRangeLabel(filters.period))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: `btn ${filters.area !== 'ALL' || filters.category !== 'ALL' ? 'btn-primary' : 'btn-outline'}`,
    onClick: () => {
      if (filterOpen) {
        setFilterOpen(false);
        setRangeOpen(false);
      } else {
        openFilters();
      }
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "filter",
    size: 14
  }), " ", t('Filter'), filters.area !== 'ALL' || filters.category !== 'ALL' ? ` ${t('aktif')}` : ''), filterOpen ? /*#__PURE__*/React.createElement("div", {
    className: "filter-popover",
    role: "dialog",
    "aria-label": "Filter dashboard"
  }, /*#__PURE__*/React.createElement("div", {
    className: "filter-popover-head"
  }, /*#__PURE__*/React.createElement("strong", null, t('Filter dashboard'))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "f-area"
  }, t('Area / user departemen')), /*#__PURE__*/React.createElement("select", {
    id: "f-area",
    className: "select",
    value: filterDraft.area,
    onChange: e => setFilterDraft(f => ({
      ...f,
      area: e.target.value
    }))
  }, /*#__PURE__*/React.createElement("option", {
    value: "ALL"
  }, t('Semua area'), " (", machines.length, " entri / ", sum(machines, m => m.units || 1), " unit)"), areas.map(a => /*#__PURE__*/React.createElement("option", {
    key: a,
    value: a
  }, a)))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "f-category"
  }, t('Kategori mesin')), /*#__PURE__*/React.createElement("select", {
    id: "f-category",
    className: "select",
    value: filterDraft.category,
    onChange: e => setFilterDraft(f => ({
      ...f,
      category: e.target.value
    }))
  }, /*#__PURE__*/React.createElement("option", {
    value: "ALL"
  }, t('Semua kategori')), categories.map(c => /*#__PURE__*/React.createElement("option", {
    key: c,
    value: c
  }, c)))), /*#__PURE__*/React.createElement("div", {
    className: "field period-picker-field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "f-period"
  }, t('Periode')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    id: "f-period",
    className: "select period-trigger",
    onClick: () => {
      setRangeDraft(activeRange || currentWeekRange());
      setRangeOpen(true);
    }
  }, dateRangeLabel(filters.period)), rangeOpen ? /*#__PURE__*/React.createElement("div", {
    className: "period-popover",
    role: "dialog",
    "aria-label": t('Pilih rentang periode')
  }, /*#__PURE__*/React.createElement("div", {
    className: "period-summary"
  }, dateRangeLabel(rangeDraft)), /*#__PURE__*/React.createElement("div", {
    className: "period-presets"
  }, [['all', 'Semua periode'], ['7d', '7 hari terakhir'], ['30d', '30 hari terakhir'], ['month', 'Bulan ini'], ['year', 'Tahun ini']].map(([key, label]) => /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-outline btn-sm",
    key: key,
    onClick: () => {
      const end = todayLocalISO();
      if (key === 'all') {
        setRangeDraft({
          all: true
        });
        return;
      }
      const start = key === '7d' ? addDays(end, -6) : key === '30d' ? addDays(end, -29) : key === 'month' ? `${end.slice(0, 7)}-01` : `${end.slice(0, 4)}-01-01`;
      setRangeDraft({
        start,
        end
      });
    }
  }, label))), /*#__PURE__*/React.createElement("div", {
    className: "period-fields"
  }, /*#__PURE__*/React.createElement("label", null, t('Mulai'), /*#__PURE__*/React.createElement("input", {
    type: "date",
    max: todayLocalISO(),
    value: rangeDraft?.start || '',
    onChange: e => setRangeDraft(r => ({
      ...r,
      start: e.target.value
    }))
  })), /*#__PURE__*/React.createElement("label", null, t('Akhir'), /*#__PURE__*/React.createElement("input", {
    type: "date",
    max: todayLocalISO(),
    value: rangeDraft?.end || '',
    onChange: e => setRangeDraft(r => ({
      ...r,
      end: e.target.value
    }))
  }))), /*#__PURE__*/React.createElement("div", {
    className: "form-actions"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-outline",
    onClick: () => setRangeOpen(false)
  }, t('Batal')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-primary",
    disabled: !rangeDraft?.all && (!rangeDraft?.start || !rangeDraft?.end || rangeDraft.start > rangeDraft.end),
    onClick: () => {
      setFilters(f => ({
        ...f,
        period: {
          ...rangeDraft
        }
      }));
      setRangeOpen(false);
      setFilterOpen(false);
    }
  }, "Terapkan"))) : null), /*#__PURE__*/React.createElement("div", {
    className: "filter-actions"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-outline",
    onClick: resetDashboardFilters
  }, "Reset"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-primary",
    onClick: applyFilters
  }, "Terapkan filter"))) : null), loadError ? /*#__PURE__*/React.createElement("div", {
    className: "form-error",
    role: "alert"
  }, loadError) : null, /*#__PURE__*/React.createElement("section", {
    className: "kpi-grid",
    "aria-label": t('Ringkasan KPI')
  }, /*#__PURE__*/React.createElement(KpiCard, {
    accent: "#2563eb",
    soft: "#eff6ff",
    icon: "gauge",
    label: "Asset availability",
    hint: "Availability = (jam terjadwal \u2212 downtime) \xF7 jam terjadwal. Jam terjadwal = 480 jam per unit per bulan.",
    value: `${fmt(kpi.availability, 2)}%`,
    badge: kpi.availability >= 97.5 ? 'On target' : 'Below target',
    tone: availabilityTone,
    bar: kpi.availability,
    sub: `${fmt(kpi.totalScheduled, 0)} jam terjadwal · ${fmt(kpi.totalUnits)} unit`
  }), /*#__PURE__*/React.createElement(KpiCard, {
    accent: "#0ea5e9",
    soft: "#f0f9ff",
    icon: "clock",
    label: "MTBF",
    hint: "Mean Time Between Failures = jam operasi \xF7 jumlah insiden breakdown.",
    value: fmt(kpi.mtbf, 1),
    unit: "jam",
    badge: kpi.mtbf >= 350 ? 'Reliabilitas tinggi' : 'Perlu evaluasi',
    tone: mtbfTone,
    sub: `Waktu operasi / ${kpi.incidents} insiden`
  }), /*#__PURE__*/React.createElement(KpiCard, {
    accent: "#1769c2",
    soft: "#eaf3fc",
    icon: "wrench",
    label: "MTTR",
    hint: "Mean Time To Repair = total downtime \xF7 jumlah insiden. Target \u2264 3 jam.",
    value: fmt(kpi.mttr, 2),
    unit: "jam",
    badge: kpi.mttr <= 3 ? 'Respon cepat' : 'Melebihi target',
    tone: mttrTone,
    sub: `± ${Math.round(kpi.mttr * 60)} menit per perbaikan`
  }), /*#__PURE__*/React.createElement(KpiCard, {
    accent: "#f43f5e",
    soft: "#fff1f2",
    icon: "alert",
    label: "Total downtime",
    hint: "Akumulasi downtime seluruh insiden pada filter yang aktif.",
    value: fmt(kpi.totalDowntime, 1),
    unit: "jam",
    badge: `${kpi.openIssues} open`,
    tone: kpi.openIssues > 0 ? 'rose' : 'green',
    sub: `${kpi.incidents} insiden breakdown`
  }), /*#__PURE__*/React.createElement(KpiCard, {
    accent: "#7c3aed",
    soft: "#f5f3ff",
    icon: "server",
    label: "Asset readiness",
    hint: "Jumlah unit running dibanding total unit. Unit PM dan breakdown tidak dihitung running.",
    value: `${kpi.run} / ${kpi.totalUnits}`,
    unit: "unit",
    badge: `${kpi.breakdown} breakdown`,
    tone: kpi.breakdown > 0 ? 'rose' : 'green',
    sub: `${kpi.run} running · ${kpi.pm} PM · ${kpi.breakdown} BD`
  })), /*#__PURE__*/React.createElement("section", {
    className: "chart-panel panel",
    "aria-label": t('Grafik analisis')
  }, /*#__PURE__*/React.createElement("div", {
    className: "chart-nav"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "eyebrow"
  }, t('Analisis performa')), /*#__PURE__*/React.createElement("h2", {
    className: "card-title"
  }, t('Grafik aktif'))), /*#__PURE__*/React.createElement("div", {
    className: "chart-tabs",
    role: "tablist"
  }, [['trend', 'Tren'], ['area', 'Area'], ['top', 'Mesin'], ['cause', 'Penyebab']].map(([id, label]) => /*#__PURE__*/React.createElement("button", {
    type: "button",
    key: id,
    role: "tab",
    "aria-selected": activeChart === id,
    className: "chart-tab",
    onClick: () => setActiveChart(id)
  }, label)))), /*#__PURE__*/React.createElement("div", {
    className: "card-head chart-active-head"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", {
    className: "card-title"
  }, activeChart === 'trend' ? 'Tren downtime & availability' : activeChart === 'area' ? 'Downtime per area' : activeChart === 'top' ? 'Top 8 mesin · downtime tertinggi' : 'Akar masalah'), /*#__PURE__*/React.createElement("p", {
    className: "card-sub"
  }, activeChart === 'trend' ? `Agregasi adaptif · ${dateRangeLabel(filters.period)}` : activeChart === 'area' ? 'Distribusi jam breakdown berdasarkan area' : activeChart === 'top' ? 'Kandidat prioritas perbaikan preventif' : 'Kontribusi downtime per kategori kerusakan')), activeChart === 'trend' ? /*#__PURE__*/React.createElement(Badge, {
    tone: "slate"
  }, fmt(trend.downtime.reduce((a, b) => a + b, 0), 1), " jam total") : null), /*#__PURE__*/React.createElement("div", {
    className: "card-body"
  }, /*#__PURE__*/React.createElement("div", {
    className: `chart-body ${activeChart === 'trend' || activeChart === 'area' ? 'tall' : ''}`
  }, /*#__PURE__*/React.createElement(ChartCanvas, {
    build: activeChart === 'trend' ? trendChart : activeChart === 'area' ? areaChart : activeChart === 'top' ? topChart : causeChart,
    signature: JSON.stringify({
      activeChart,
      trend,
      byArea,
      topMachines,
      byCause
    })
  }))))) : null, view === 'dashboard' || view === 'logs' ? /*#__PURE__*/React.createElement("section", {
    className: `panel ${view === 'logs' ? 'logs-panel' : ''}`,
    "aria-label": t('Tabel data')
  }, view === 'logs' ? /*#__PURE__*/React.createElement("div", {
    className: "logs-mobile-header"
  }, /*#__PURE__*/React.createElement("h2", null, t('Breakdown Logs')), /*#__PURE__*/React.createElement("p", null, t('Riwayat breakdown dan tindakan perbaikan'))) : null, /*#__PURE__*/React.createElement("div", {
    className: `table-tools ${view === 'logs' ? 'logs-tools' : ''}`
  }, view !== 'logs' ? /*#__PURE__*/React.createElement("div", {
    className: "table-title-wrap"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "table-title"
  }, t('Master mesin')), /*#__PURE__*/React.createElement("p", {
    className: "card-sub"
  }, t('Daftar aset engineering dan ringkasan KPI per mesin'))) : null, /*#__PURE__*/React.createElement("div", {
    className: "search-box"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "search",
    size: 15
  }), /*#__PURE__*/React.createElement("input", {
    className: "input",
    type: "search",
    value: search,
    onChange: e => setSearch(e.target.value),
    placeholder: tab === 'machines' ? t('Cari kode, nama mesin, area…') : t('Cari ID, mesin, masalah, teknisi…'),
    "aria-label": t('Cari data')
  })), /*#__PURE__*/React.createElement("select", {
    className: "select",
    style: {
      width: 170
    },
    value: statusFilter,
    onChange: e => setStatusFilter(e.target.value),
    "aria-label": t('Filter status')
  }, statusOptions.map(([value, label]) => /*#__PURE__*/React.createElement("option", {
    key: value,
    value: value
  }, label))), /*#__PURE__*/React.createElement("div", {
    className: "tools-spacer"
  }), isAdmin && view === 'dashboard' ? /*#__PURE__*/React.createElement("button", {
    className: "btn btn-green btn-sm",
    onClick: () => openMachine(null)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "plusCircle",
    size: 14
  }), " ", t('Tambah mesin')) : null, view === 'logs' ? /*#__PURE__*/React.createElement(React.Fragment, null, isAdmin ? /*#__PURE__*/React.createElement("button", {
    className: "btn btn-danger-soft btn-sm logs-delete",
    onClick: () => setModal({
      type: 'delete',
      kind: 'logs',
      items: logRows.filter(log => selectedLogIds.has(log.id))
    }),
    disabled: selectedLogIds.size === 0,
    title: t('Delete selected logs'),
    "aria-label": t('Delete selected logs')
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "trash",
    size: 14
  }), selectedLogIds.size > 1 ? selectedLogIds.size : null) : null, /*#__PURE__*/React.createElement("button", {
    className: "btn btn-outline btn-sm logs-export",
    onClick: () => setModal({
      type: 'export'
    })
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "download",
    size: 14
  }), " ", t('Export')), isAdmin ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    className: "btn btn-outline btn-sm logs-import",
    onClick: () => setModal({
      type: 'import'
    })
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "upload",
    size: 14
  }), " ", t('Import')), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-primary btn-sm logs-input",
    onClick: () => openLog(null)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "plusCircle",
    size: 14
  }), " ", t('Input log'))) : null) : null), tab === 'logs' && isAdmin ? /*#__PURE__*/React.createElement("div", {
    className: "logs-selection-toolbar"
  }, /*#__PURE__*/React.createElement("label", null, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: allVisibleLogsSelected,
    onChange: toggleVisibleLogs
  }), " ", t('Pilih semua')), /*#__PURE__*/React.createElement("span", {
    className: selectedLogIds.size > 0 ? 'is-visible' : '',
    "aria-live": "polite"
  }, selectedLogIds.size > 0 ? `${selectedLogIds.size} dipilih` : ''), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: `btn btn-danger-soft btn-sm ${selectedLogIds.size > 0 ? 'is-visible' : ''}`,
    onClick: () => setModal({
      type: 'delete',
      kind: 'logs',
      items: logRows.filter(log => selectedLogIds.has(log.id))
    }),
    disabled: selectedLogIds.size === 0
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "trash",
    size: 14
  }), " ", t('Delete'))) : null, tab === 'machines' ? /*#__PURE__*/React.createElement("div", {
    className: "machine-mobile-list",
    "aria-label": "Daftar mesin mobile"
  }, pageRows.length === 0 ? /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, /*#__PURE__*/React.createElement("strong", null, t('Tidak ada mesin yang cocok')), t('Ubah kata kunci atau filter status.')) : pageRows.map(m => /*#__PURE__*/React.createElement("article", {
    className: "machine-mobile-card",
    key: m.code
  }, /*#__PURE__*/React.createElement("div", {
    className: "machine-mobile-head"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "code-cell"
  }, m.code), /*#__PURE__*/React.createElement("strong", null, m.name)), /*#__PURE__*/React.createElement(StatusPill, {
    status: m.status
  })), /*#__PURE__*/React.createElement("div", {
    className: "machine-mobile-meta"
  }, /*#__PURE__*/React.createElement("span", null, m.category), /*#__PURE__*/React.createElement("span", null, m.user_area), /*#__PURE__*/React.createElement("span", null, m.units, " unit")), /*#__PURE__*/React.createElement("div", {
    className: "machine-mobile-stats"
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("small", null, "Frekuensi"), m.stats.freq, "x"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("small", null, "Downtime"), fmt(m.stats.downtime, 1), " jam"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("small", null, "MTTR"), m.mttr > 0 ? fmt(m.mttr, 2) : '-', " jam"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("small", null, "Availability"), fmt(m.availability, 2), "%")), /*#__PURE__*/React.createElement("div", {
    className: "row-actions"
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn btn-sm btn-outline",
    title: `Riwayat log ${m.code}`,
    "aria-label": `Riwayat log ${m.code}`,
    onClick: () => {
      setView('logs');
      setSearch(m.code);
      setStatusFilter('ALL');
      setPage(1);
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "history",
    size: 13
  })), isAdmin ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    className: "btn btn-sm btn-outline",
    title: `Edit ${m.code}`,
    "aria-label": `Edit ${m.code}`,
    onClick: () => openMachine(m)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "pencil",
    size: 13
  })), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-sm btn-danger-soft",
    title: `Hapus ${m.code}`,
    "aria-label": `Hapus ${m.code}`,
    onClick: () => askDelete('machine', m)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "trash",
    size: 13
  }))) : null)))) : null, tab === 'logs' ? /*#__PURE__*/React.createElement("div", {
    className: "breakdown-mobile-list",
    "aria-label": t('Daftar breakdown mobile')
  }, pageRows.map(l => /*#__PURE__*/React.createElement("article", {
    className: "breakdown-mobile-item",
    key: l.id
  }, /*#__PURE__*/React.createElement("div", {
    className: "breakdown-mobile-head"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "breakdown-mobile-id"
  }, l.id), /*#__PURE__*/React.createElement("strong", null, l.machine_code)), /*#__PURE__*/React.createElement("span", {
    className: `status-pill ${l.status === 'In Progress' ? 'status-open' : l.status === 'Monitoring' ? 'status-monitor' : 'status-closed'}`
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot"
  }), " ", l.status)), /*#__PURE__*/React.createElement("div", {
    className: "breakdown-mobile-issue"
  }, /*#__PURE__*/React.createElement("strong", null, l.issue), /*#__PURE__*/React.createElement("span", null, t('Tindakan:'), " ", l.action)), /*#__PURE__*/React.createElement("div", {
    className: "breakdown-mobile-meta"
  }, /*#__PURE__*/React.createElement("span", null, fmtDate(l.date)), /*#__PURE__*/React.createElement("span", null, l.category), /*#__PURE__*/React.createElement("span", null, l.technician), /*#__PURE__*/React.createElement("b", null, formatDuration(l.downtime))), /*#__PURE__*/React.createElement("div", {
    className: "breakdown-mobile-actions"
  }, /*#__PURE__*/React.createElement("div", {
    className: "breakdown-mobile-check"
  }, isAdmin ? /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: selectedLogIds.has(l.id),
    onChange: () => toggleLog(l.id),
    "aria-label": `Pilih log ${l.id}`
  }) : null), /*#__PURE__*/React.createElement("div", {
    className: "row-actions"
  }, isAdmin ? /*#__PURE__*/React.createElement("button", {
    className: "btn btn-sm btn-outline",
    onClick: () => openLog(l)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "pencil",
    size: 13
  })) : null))))) : null, /*#__PURE__*/React.createElement("div", {
    className: `table-wrap ${tab === 'machines' ? 'machine-desktop-table' : tab === 'logs' ? 'breakdown-desktop-table' : ''}`
  }, tab === 'machines' ? /*#__PURE__*/React.createElement("table", {
    className: "data"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "#"), /*#__PURE__*/React.createElement("th", null, t('Kode mesin')), /*#__PURE__*/React.createElement("th", null, t('Nama mesin')), /*#__PURE__*/React.createElement("th", null, t('Kategori')), /*#__PURE__*/React.createElement("th", null, t('Area')), /*#__PURE__*/React.createElement("th", {
    className: "center"
  }, t('Unit')), /*#__PURE__*/React.createElement("th", null, t('Status')), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, t('Frekuensi')), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, t('Downtime')), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, t('MTTR')), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, t('Availability')), /*#__PURE__*/React.createElement("th", {
    className: "center"
  }, t('Aksi')))), /*#__PURE__*/React.createElement("tbody", null, pageRows.length === 0 ? /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
    colSpan: "12"
  }, /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, /*#__PURE__*/React.createElement("strong", null, t('Tidak ada mesin yang cocok')), t('Ubah kata kunci atau filter status.')))) : pageRows.map((m, idx) => /*#__PURE__*/React.createElement("tr", {
    key: m.code
  }, /*#__PURE__*/React.createElement("td", {
    className: "num muted tiny"
  }, (page - 1) * PAGE_SIZE + idx + 1), /*#__PURE__*/React.createElement("td", {
    className: "code-cell"
  }, m.code), /*#__PURE__*/React.createElement("td", {
    className: "name-cell"
  }, m.name), /*#__PURE__*/React.createElement("td", {
    className: "muted tiny nowrap"
  }, m.category), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(Badge, {
    tone: "slate"
  }, m.user_area)), /*#__PURE__*/React.createElement("td", {
    className: "center mono"
  }, m.units), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(StatusPill, {
    status: m.status
  })), /*#__PURE__*/React.createElement("td", {
    className: "num"
  }, m.stats.freq, "x"), /*#__PURE__*/React.createElement("td", {
    className: "num",
    style: {
      color: m.stats.downtime > 0 ? 'var(--rose)' : 'var(--muted-2)'
    }
  }, fmt(m.stats.downtime, 1)), /*#__PURE__*/React.createElement("td", {
    className: "num"
  }, m.mttr > 0 ? fmt(m.mttr, 2) : '-'), /*#__PURE__*/React.createElement("td", {
    className: `num ${m.availability >= 98 ? 'avail-good' : m.availability >= 96.5 ? 'avail-warn' : 'avail-bad'}`
  }, fmt(m.availability, 2), "%"), /*#__PURE__*/React.createElement("td", {
    className: "center"
  }, isAdmin ? /*#__PURE__*/React.createElement("div", {
    className: "row-actions"
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn btn-sm btn-outline",
    title: `Riwayat log ${m.code}`,
    "aria-label": `Riwayat log ${m.code}`,
    onClick: () => {
      setView('logs');
      setSearch(m.code);
      setStatusFilter('ALL');
      setPage(1);
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "history",
    size: 13
  })), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-sm btn-outline",
    title: `Edit ${m.code}`,
    "aria-label": `Edit ${m.code}`,
    onClick: () => openMachine(m)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "pencil",
    size: 13
  })), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-sm btn-danger-soft",
    title: `Hapus ${m.code}`,
    "aria-label": `Hapus ${m.code}`,
    onClick: () => askDelete('machine', m)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "trash",
    size: 13
  }))) : /*#__PURE__*/React.createElement("button", {
    className: "btn btn-sm btn-outline",
    title: `Riwayat log ${m.code}`,
    "aria-label": `Riwayat log ${m.code}`,
    onClick: () => {
      setView('logs');
      setSearch(m.code);
      setStatusFilter('ALL');
      setPage(1);
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "history",
    size: 13
  }))))))) : /*#__PURE__*/React.createElement("table", {
    className: "data"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, isAdmin ? /*#__PURE__*/React.createElement("th", {
    className: "select-col"
  }) : null, /*#__PURE__*/React.createElement("th", null, t('ID')), /*#__PURE__*/React.createElement("th", null, t('Tanggal')), /*#__PURE__*/React.createElement("th", null, t('Mesin')), /*#__PURE__*/React.createElement("th", null, t('Kategori')), /*#__PURE__*/React.createElement("th", null, t('Masalah & tindakan')), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, t('Downtime')), /*#__PURE__*/React.createElement("th", null, t('Teknisi')), /*#__PURE__*/React.createElement("th", null, t('Status')), /*#__PURE__*/React.createElement("th", {
    className: "center"
  }, t('Aksi')))), /*#__PURE__*/React.createElement("tbody", null, pageRows.length === 0 ? /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
    colSpan: isAdmin ? 10 : 9
  }, /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, /*#__PURE__*/React.createElement("strong", null, t('Tidak ada log yang cocok')), t('Ubah kata kunci atau filter status.')))) : pageRows.map(l => /*#__PURE__*/React.createElement("tr", {
    key: l.id
  }, isAdmin ? /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: selectedLogIds.has(l.id),
    onChange: () => toggleLog(l.id),
    "aria-label": `Pilih log ${l.id}`
  })) : null, /*#__PURE__*/React.createElement("td", {
    className: "mono tiny nowrap"
  }, l.id), /*#__PURE__*/React.createElement("td", {
    className: "tiny nowrap"
  }, fmtDate(l.date)), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("div", {
    className: "code-cell"
  }, l.machine_code), /*#__PURE__*/React.createElement("div", {
    className: "sub-line"
  }, l.machine?.name || '-')), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("span", {
    className: "cat-pill"
  }, l.category)), /*#__PURE__*/React.createElement("td", {
    className: "issue-cell"
  }, /*#__PURE__*/React.createElement("div", {
    className: "issue-title"
  }, l.issue), /*#__PURE__*/React.createElement("div", {
    className: "issue-action"
  }, t('Tindakan:'), " ", l.action)), /*#__PURE__*/React.createElement("td", {
    className: "num strong",
    title: `${fmt(l.downtime, 2)} jam`,
    style: {
      color: 'var(--rose)'
    }
  }, formatDuration(l.downtime)), /*#__PURE__*/React.createElement("td", {
    className: "tiny nowrap"
  }, l.technician), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("span", {
    className: `status-pill ${l.status === 'In Progress' ? 'status-open' : l.status === 'Monitoring' ? 'status-monitor' : 'status-closed'}`
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot"
  }), " ", l.status)), /*#__PURE__*/React.createElement("td", {
    className: "center"
  }, isAdmin ? /*#__PURE__*/React.createElement("div", {
    className: "row-actions"
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn btn-sm btn-outline",
    title: `Edit ${l.id}`,
    "aria-label": `Edit ${l.id}`,
    onClick: () => openLog(l)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "pencil",
    size: 13
  })), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-sm btn-danger-soft",
    title: `Hapus ${l.id}`,
    "aria-label": `Hapus ${l.id}`,
    onClick: () => askDelete('log', l)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "trash",
    size: 13
  }))) : /*#__PURE__*/React.createElement("span", {
    className: "muted tiny"
  }, "\u2014"))))))), /*#__PURE__*/React.createElement("div", {
    className: "table-footer"
  }, /*#__PURE__*/React.createElement("span", null, rows.length === 0 ? `Tidak ada data ditampilkan dari ${tab === 'machines' ? filteredMachines.length : filteredLogs.length} ${tab === 'machines' ? 'entri mesin' : 'log breakdown'}` : `Menampilkan ${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, rows.length)} dari ${rows.length} ${tab === 'machines' ? 'entri mesin' : 'log breakdown'}${rows.length !== (tab === 'machines' ? filteredMachines.length : filteredLogs.length) ? ` (difilter dari ${tab === 'machines' ? filteredMachines.length : filteredLogs.length})` : ''}`), /*#__PURE__*/React.createElement(Pager, {
    page: page,
    totalPages: totalPages,
    onChange: setPage,
    language: language
  }))) : null)), modal?.type === 'machine' ? /*#__PURE__*/React.createElement(MachineModal, {
    machine: modal.machine,
    machines: machines,
    onClose: closeModal,
    onSaved: saved,
    toast: toast,
    language: language
  }) : null, modal?.type === 'log' ? /*#__PURE__*/React.createElement(LogModal, {
    log: modal.log,
    machines: machines,
    logs: logs,
    onClose: closeModal,
    onSaved: saved,
    toast: toast,
    language: language
  }) : null, modal?.type === 'logout' ? /*#__PURE__*/React.createElement(ConfirmModal, {
    title: t('Konfirmasi logout'),
    message: t('Yakin ingin keluar?'),
    confirmLabel: t('Keluar aplikasi'),
    danger: false,
    hideConfirmIcon: true,
    language: language,
    onClose: closeModal,
    onConfirm: async () => {
      closeModal();
      await logout();
    }
  }) : null, modal?.type === 'import' ? /*#__PURE__*/React.createElement(ImportModal, {
    onClose: closeModal,
    onSaved: () => load(),
    toast: toast,
    language: language
  }) : null, modal?.type === 'export' ? /*#__PURE__*/React.createElement(Modal, {
    title: t('Export breakdown logs'),
    onClose: closeModal,
    size: "sm"
  }, /*#__PURE__*/React.createElement("div", {
    className: "modal-body export-options"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-outline",
    onClick: () => {
      closeModal();
      exportCsv();
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "download",
    size: 14
  }), " ", t('Export'), " CSV"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-outline",
    onClick: () => {
      closeModal();
      exportXlsx();
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "download",
    size: 14
  }), " ", t('Export'), " Excel (.xlsx)"))) : null, modal?.type === 'delete' ? /*#__PURE__*/React.createElement(ConfirmModal, {
    title: modal.kind === 'machine' ? `Hapus mesin ${modal.item.code}?` : modal.kind === 'logs' ? `Hapus ${modal.items.length} log terpilih?` : `Hapus log ${modal.item.id}?`,
    message: modal.kind === 'machine' ? `Mesin ${modal.item.code} (${modal.item.name}) akan dihapus dari master aset, beserta seluruh riwayat breakdown terkait. KPI akan dihitung ulang. Tindakan ini tidak dapat dibatalkan.` : modal.kind === 'logs' ? `${modal.items.length} log breakdown akan dihapus dan KPI dihitung ulang. Tindakan ini tidak dapat dibatalkan.` : `Log ${modal.item.id} untuk mesin ${modal.item.machine_code} (${fmt(modal.item.downtime, 1)} jam) akan dihapus dan KPI dihitung ulang. Tindakan ini tidak dapat dibatalkan.`,
    onClose: closeModal,
    onConfirm: confirmDelete,
    busy: deleteBusy,
    error: deleteError
  }) : null, toast.view);
}

/* ---------------------------------------------------------- error boundary */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      error: null
    };
  }
  static getDerivedStateFromError(error) {
    return {
      error
    };
  }
  componentDidCatch(error, info) {
    console.error('Dashboard UI error:', error, info);
  }
  render() {
    if (this.state.error) {
      return /*#__PURE__*/React.createElement("div", {
        className: "loading-screen"
      }, /*#__PURE__*/React.createElement("strong", {
        style: {
          color: 'var(--text)'
        }
      }, "Dashboard gagal ditampilkan"), /*#__PURE__*/React.createElement("p", {
        style: {
          maxWidth: 380,
          textAlign: 'center',
          fontSize: 13,
          margin: 0
        }
      }, "Terjadi kesalahan di antarmuka. Muat ulang halaman; kalau berulang, laporkan ke admin beserta waktu kejadiannya."), /*#__PURE__*/React.createElement("button", {
        className: "btn btn-primary",
        type: "button",
        onClick: () => window.location.reload()
      }, "Muat ulang"));
    }
    return this.props.children;
  }
}

/* ------------------------------------------------------------------- app */
function App() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState(null);
  useEffect(() => {
    if (!getToken()) {
      setBooting(false);
      return;
    }
    api('/user').then(u => {
      const authenticatedUser = u.data || u;
      localStorage.setItem(LANGUAGE_KEY, validLanguage(authenticatedUser.locale));
      setUser(authenticatedUser);
    }).catch(() => clearToken()).finally(() => setBooting(false));
  }, []);

  // Sesi disinkronkan antar tab: logout atau login di tab lain memuat ulang
  // tab ini supaya data dan hak akses akun sebelumnya tidak tertinggal.
  useEffect(() => {
    const syncSession = e => {
      if (e.key === TOKEN_KEY) window.location.reload();
    };
    window.addEventListener('storage', syncSession);
    return () => window.removeEventListener('storage', syncSession);
  }, []);
  if (booting) return /*#__PURE__*/React.createElement("div", {
    className: "loading-screen"
  }, /*#__PURE__*/React.createElement("span", {
    className: "spin"
  }), /*#__PURE__*/React.createElement("span", null, languageText('Memeriksa sesi…', validLanguage(localStorage.getItem(LANGUAGE_KEY)))));
  if (!user) return /*#__PURE__*/React.createElement(LoginPage, {
    onLogin: setUser
  });
  return /*#__PURE__*/React.createElement(Dashboard, {
    user: user,
    onLogout: () => setUser(null)
  });
}
ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(ErrorBoundary, null, /*#__PURE__*/React.createElement(App, null)));
