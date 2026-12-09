<?php

namespace App\Services;

use App\Models\BreakdownLog;
use App\Models\Machine;
use Carbon\Carbon;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use PhpOffice\PhpSpreadsheet\Reader\Csv as CsvReader;
use PhpOffice\PhpSpreadsheet\Reader\Xls as XlsReader;
use PhpOffice\PhpSpreadsheet\Reader\Xlsx as XlsxReader;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx as XlsxWriter;

class LogImportService
{
    public const MAX_FILE_BYTES = 5 * 1024 * 1024;
    public const MAX_ROWS = 2000;
    public const STATUSES = ['Closed', 'Monitoring', 'In Progress'];

    private array $machines = [];
    private array $existingKeys = [];

    public function __construct(private LogSequence $sequence)
    {
    }

    /**
     * Muat ulang master mesin dan kunci duplikat dari database. Dipanggil di
     * awal setiap operasi supaya data tidak basi ketika service dipakai ulang
     * atau ada import lain yang selesai lebih dulu.
     */
    private function refreshReferenceData(): void
    {
        $this->machines = [];
        foreach (Machine::select('id', 'code', 'name')->get() as $m) {
            $this->machines[$m->code] = ['id' => $m->id, 'name' => $m->name];
        }

        $this->existingKeys = BreakdownLog::query()
            ->with('machine:id,code')
            ->get()
            ->map(fn (BreakdownLog $l) => $this->rowKey(
                $l->machine?->code,
                $l->date?->format('Y-m-d'),
                $l->issue,
                $l->downtime
            ))
            ->all();
    }

    /**
     * Baca dan validasi file. Tidak menyentuh database sama sekali;
     * ID log belum di-generate di tahap ini.
     */
    public function preview(UploadedFile $file): array
    {
        $this->refreshReferenceData();

        [$header, $rows] = $this->readRows($file);
        $this->assertHeader($header);

        $valid = [];
        $invalid = [];
        $seen = [];

        foreach ($rows as $i => $raw) {
            $excelRow = $i + 2;
            if ($this->isEmptyRow($raw)) {
                continue;
            }

            if ($this->hasExtraColumns($raw, $header)) {
                $invalid[] = [
                    'excel_row' => $excelRow,
                    'errors' => ['Jumlah kolom melebihi header; periksa pemisah kolom atau kolom tambahan.'],
                ];
                continue;
            }

            $parsed = $this->normalizeRow($raw, $header);
            $result = $this->validateRow($parsed, $seen);

            if ($result['valid']) {
                $result['row']['excel_row'] = $excelRow;
                $valid[] = $result['row'];
            } else {
                $invalid[] = ['excel_row' => $excelRow, 'errors' => $result['errors']];
            }
        }

        if (count($valid) > self::MAX_ROWS) {
            $invalid[] = [
                'excel_row' => null,
                'errors' => ['Jumlah baris valid melebihi batas ' . self::MAX_ROWS . '; import dibatalkan.'],
            ];
            $valid = [];
        }

        return [
            'rows' => $valid,
            'invalid' => $invalid,
            'counts' => ['valid' => count($valid), 'invalid' => count($invalid)],
        ];
    }

    /**
     * Simpan baris yang sudah dipreview. Setiap baris divalidasi ulang di
     * server supaya payload yang dikirim client tidak bisa lolos validasi;
     * submit dobel otomatis menjadi no-op karena duplikat ditolak.
     */
    public function commit(array $rows): array
    {
        $created = [];
        $skipped = 0;
        $seen = [];

        DB::transaction(function () use ($rows, $seen, &$created, &$skipped) {
            $this->refreshReferenceData();

            foreach ($rows as $row) {
                $row['machine_name'] = $this->text($row['machine_name'] ?? null);
                $check = $this->validateRow($row, $seen);
                if (! $check['valid']) {
                    $skipped++;
                    continue;
                }

                $machine = $this->machines[$row['machine_code']];
                $id = $this->sequence->next();
                $now = now();

                DB::table('breakdown_logs')->insert([
                    'id' => $id,
                    'machine_id' => $machine['id'],
                    'date' => $row['date'],
                    'category' => $row['category'],
                    'issue' => $row['issue'],
                    'action' => $row['action'],
                    'downtime' => $row['downtime'],
                    'technician' => $row['technician'],
                    'status' => $row['status'],
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);

                $created[] = [
                    'id' => $id,
                    'excel_row' => $row['excel_row'] ?? null,
                    'machine_code' => $row['machine_code'],
                    'date' => $row['date'],
                ];
            }
        });

        return ['created' => $created, 'counts' => ['created' => count($created), 'skipped' => $skipped]];
    }

    public function templateCsv(): string
    {
        $lines = [
            $this->csvLine($this->header()),
            $this->csvLine(['', '2026-11-24', 'CH 4', 'Contoh mesin', 'STRAW', 'Mekanikal', 'Contoh masalah', 'Contoh perbaikan', '1.5', 'Contoh Teknisi', 'Closed']),
        ];

        return implode("\r\n", $lines) . "\r\n";
    }

    /**
     * @return string path file XLSX sementara (panggilan pemegang harus hapus)
     */
    public function templateXlsxPath(): string
    {
        $path = tempnam(sys_get_temp_dir(), 'eng_import_tpl_') . '.xlsx';
        $spreadsheet = new Spreadsheet();
        $spreadsheet->getActiveSheet()->fromArray([
            ['ID Log', 'Tanggal', 'Kode Mesin', 'Nama Mesin', 'Area/User', 'Kategori Kerusakan', 'Masalah', 'Tindakan Perbaikan', 'Downtime (Jam)', 'Teknisi', 'Status'],
            ['', (new Carbon('2026-11-24'))->format('Y-m-d'), 'CH 4', 'Contoh mesin', 'STRAW', 'Mekanikal', 'Contoh masalah', 'Contoh perbaikan', 1.5, 'Contoh Teknisi', 'Closed'],
        ]);
        (new XlsxWriter($spreadsheet))->save($path);
        $spreadsheet->disconnectWorksheets();

        return $path;
    }

    /* ------------------------------------------------------------ parsing */

    private function header(): array
    {
        return ['ID Log', 'Tanggal', 'Kode Mesin', 'Nama Mesin', 'Area/User', 'Kategori Kerusakan', 'Masalah', 'Tindakan Perbaikan', 'Downtime (Jam)', 'Teknisi', 'Status'];
    }

    private function csvLine(array $values): string
    {
        return implode(',', array_map(
            fn ($v) => '"' . str_replace('"', '""', (string) $v) . '"',
            $values
        ));
    }

    /**
     * @return array{0: array<string,int>, 1: array}
     */
    private function readRows(UploadedFile $file): array
    {
        if ($file->getSize() > self::MAX_FILE_BYTES) {
            throw new \RuntimeException('Ukuran file maksimal 5 MB.');
        }

        $mime = (string) ($file->getMimeType() ?: $file->getClientMimeType());
        $ext = strtolower((string) $file->getClientOriginalExtension());

        if ($ext === 'csv' || str_contains($mime, 'csv') || str_contains($mime, 'text/plain')) {
            return $this->readCsv($file);
        }
        if ($ext === 'xlsx' || str_contains($mime, 'spreadsheetml.sheet')) {
            return $this->readSpreadsheet($file, new XlsxReader());
        }
        if ($ext === 'xls' || str_contains($mime, 'ms-excel')) {
            return $this->readSpreadsheet($file, new XlsReader());
        }

        throw new \RuntimeException('Format file harus .xlsx, .xls, atau .csv.');
    }

    private function readCsv(UploadedFile $file): array
    {
        $lines = file($file->getPathname(), FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [];
        if (! $lines) {
            throw new \RuntimeException('File CSV kosong.');
        }
        $first = (string) $lines[0];

        $reader = new CsvReader();
        $reader->setDelimiter(str_contains($first, ';') && substr_count($first, ';') > substr_count($first, ',') ? ';' : ',');
        $reader->setEnclosure('"');
        $reader->setInputEncoding('UTF-8');

        try {
            $rows = $reader->load($file->getPathname())
                ->getActiveSheet()
                ->toArray(null, true, true, false);
        } catch (\Throwable $e) {
            throw new \RuntimeException('CSV tidak dapat dibaca: ' . $e->getMessage());
        }

        $header = array_shift($rows) ?? [];

        return [$this->mapHeader($header), $rows];
    }

    private function readSpreadsheet(UploadedFile $file, \PhpOffice\PhpSpreadsheet\Reader\IReader $reader): array
    {
        $reader->setReadDataOnly(true);
        try {
            // formatData=false: tanggal tetap berupa serial Excel sehingga bisa
            // dikonversi konsisten, bukan string bergantung locale file.
            $rows = $reader->load($file->getPathname())
                ->getActiveSheet()
                ->toArray(null, true, false, false);
        } catch (\Throwable $e) {
            throw new \RuntimeException('File Excel tidak dapat dibaca: ' . $e->getMessage());
        }

        $header = array_shift($rows) ?? [];

        return [$this->mapHeader($header), $rows];
    }

    private function assertHeader(array $header): void
    {
        $required = [
            'date' => 'Tanggal',
            'machine_code' => 'Kode Mesin',
            'category' => 'Kategori Kerusakan',
            'issue' => 'Masalah',
            'action' => 'Tindakan Perbaikan',
            'downtime' => 'Downtime (Jam)',
            'technician' => 'Teknisi',
            'status' => 'Status',
        ];

        $missing = [];
        foreach ($required as $key => $label) {
            if (! isset($header[$key])) {
                $missing[] = $label;
            }
        }

        if ($missing) {
            throw new \RuntimeException('Header tidak dikenali. Kolom wajib tidak ditemukan: ' . implode(', ', $missing) . '.');
        }
    }

    /**
     * Header boleh berbeda kapitalisasi/spasi; dipetakan ke nama internal.
     *
     * @return array<string,int> nama internal => indeks kolom
     */
    private function mapHeader(array $header): array
    {
        $aliases = [
            'id log' => 'id',
            'id' => 'id',
            'tanggal' => 'date',
            'date' => 'date',
            'kode mesin' => 'machine_code',
            'machine code' => 'machine_code',
            'mesin' => 'machine_code',
            'nama mesin' => 'machine_name',
            'machine name' => 'machine_name',
            'area/user' => 'user_area',
            'area' => 'user_area',
            'kategori kerusakan' => 'category',
            'kategori' => 'category',
            'masalah' => 'issue',
            'issue' => 'issue',
            'tindakan perbaikan' => 'action',
            'tindakan' => 'action',
            'downtime (jam)' => 'downtime',
            'downtime (hour)' => 'downtime',
            'downtime' => 'downtime',
            'teknisi' => 'technician',
            'status' => 'status',
        ];

        $map = [];
        foreach ($header as $index => $label) {
            $key = mb_strtolower(trim((string) $label));
            if (isset($aliases[$key]) && ! isset($map[$aliases[$key]])) {
                $map[$aliases[$key]] = $index;
            }
        }

        return $map;
    }

    /**
     * @return array<string,mixed> baris dinormalisasi (nilai mentah per kolom internal)
     */
    private function normalizeRow(array $raw, array $header): array
    {
        $get = fn (string $field) => isset($header[$field]) ? ($raw[$header[$field]] ?? null) : null;

        return [
            'id' => $this->text($get('id')),
            'date' => $this->normalizeDate($get('date')),
            'machine_code' => $this->text($get('machine_code')),
            'machine_name' => $this->text($get('machine_name')),
            'user_area' => $this->text($get('user_area')),
            'category' => $this->text($get('category')),
            'issue' => $this->text($get('issue')),
            'action' => $this->text($get('action')),
            'downtime' => $this->normalizeDecimal($get('downtime')),
            'technician' => $this->text($get('technician')),
            'status' => $this->text($get('status')),
        ];
    }

    /* ----------------------------------------------------------- validasi */

    private function validateRow(array $row, array &$seen): array
    {
        $errors = [];
        $today = now()->toDateString();

        if (($row['id'] ?? '') !== '') {
            $errors[] = 'Kolom ID Log harus kosong; ID dibuat otomatis oleh sistem.';
        }

        if (empty($row['date'])) {
            $errors[] = 'Tanggal wajib diisi dan harus dapat dibaca.';
        } elseif ($row['date'] > $today) {
            $errors[] = 'Tanggal tidak boleh di masa depan.';
        }

        if ($row['machine_code'] === '') {
            $errors[] = 'Kode Mesin wajib diisi.';
        } elseif (! isset($this->machines[$row['machine_code']])) {
            $errors[] = 'Kode Mesin tidak ditemukan di master mesin.';
        } elseif ($row['machine_name'] !== '' && $this->fold($row['machine_name']) !== $this->fold($this->machines[$row['machine_code']]['name'])) {
            $errors[] = 'Nama Mesin tidak cocok dengan master untuk kode ini.';
        }

        if ($row['category'] === '') {
            $errors[] = 'Kategori Kerusakan wajib diisi.';
        }
        if ($row['issue'] === '') {
            $errors[] = 'Masalah wajib diisi.';
        }
        if ($row['action'] === '') {
            $errors[] = 'Tindakan Perbaikan wajib diisi.';
        }

        if ($row['downtime'] === null) {
            $errors[] = 'Downtime wajib diisi dengan angka.';
        } elseif ($row['downtime'] < 0) {
            $errors[] = 'Downtime tidak boleh negatif.';
        } elseif ($row['downtime'] < 0.1) {
            $errors[] = 'Downtime minimal 0.1 jam.';
        } elseif ($row['downtime'] > 500) {
            $errors[] = 'Downtime maksimal 500 jam.';
        }

        if ($row['technician'] === '') {
            $errors[] = 'Teknisi wajib diisi.';
        }

        if (! in_array($row['status'], self::STATUSES, true)) {
            $errors[] = 'Status harus Closed, Monitoring, atau In Progress.';
        }

        $key = $this->rowKey($row['machine_code'], $row['date'], $row['issue'], $row['downtime']);
        if (isset($seen[$key]) || in_array($key, $this->existingKeys, true)) {
            $errors[] = 'Duplikat: data yang sama sudah ada di database atau baris di atas.';
        }

        if ($errors) {
            return ['valid' => false, 'errors' => $errors];
        }

        $seen[$key] = true;

        return ['valid' => true, 'row' => $row];
    }

    private function rowKey(?string $machine, ?string $date, ?string $issue, mixed $downtime): string
    {
        return implode('|', [
            (string) $machine,
            (string) $date,
            $this->fold($issue),
            (string) $downtime,
        ]);
    }

    /**
     * Data di luar kolom header menunjukkan baris bergeser (misalnya delimiter
     * salah) sehingga nilainya bisa masuk ke kolom yang salah. Kolom kosong di
     * kanan diabaikan karena file Excel sering membawa sel kosong tambahan.
     */
    private function hasExtraColumns(array $row, array $header): bool
    {
        if (! $header) {
            return false;
        }

        $lastIndex = max($header);
        foreach ($row as $index => $cell) {
            if ($index > $lastIndex && $this->text($cell) !== '') {
                return true;
            }
        }

        return false;
    }

    private function isEmptyRow(array $row): bool
    {
        foreach ($row as $cell) {
            if ($this->text($cell) !== '') {
                return false;
            }
        }

        return true;
    }

    private function fold(?string $value): string
    {
        return preg_replace('/\s+/u', ' ', mb_strtolower(trim((string) $value))) ?? '';
    }

    private function text(mixed $value): string
    {
        if ($value === null || $value === false) {
            return '';
        }
        if ($value instanceof \DateTimeInterface) {
            return $value->format('Y-m-d');
        }

        return trim((string) $value);
    }

    private function normalizeDate(mixed $value): ?string
    {
        if ($value === null || $value === false || $value === '') {
            return null;
        }

        if ($value instanceof \DateTimeInterface) {
            return $value->format('Y-m-d');
        }

        // Sel tanggal Excel: serial hari sejak 1899-12-30 (epoch Unix 1970-01-01
        // = serial 25569).
        if (is_numeric($value) && (float) $value > 20000 && (float) $value < 90000) {
            return gmdate('Y-m-d', (int) round(((float) $value - 25569) * 86400));
        }

        $s = trim((string) $value);

        $formats = [
            'Y-m-d', 'Y-m-d H:i:s', 'Y/n/j',
            'd/m/Y', 'j/n/Y', 'd-m-Y', 'j-n-Y', 'd.m.Y', 'j.n.Y',
            'd M Y', 'j M Y', 'd F Y', 'j F Y', 'M j, Y', 'F j, Y',
        ];

        foreach ($formats as $format) {
            $date = \DateTime::createFromFormat('!' . $format, $s);
            $errors = \DateTime::getLastErrors();
            if ($date && ($errors === false || ($errors['warning_count'] === 0 && $errors['error_count'] === 0))) {
                return $date->format('Y-m-d');
            }
        }

        return null;
    }

    private function normalizeDecimal(mixed $value): ?float
    {
        if ($value === null || $value === false || $value === '') {
            return null;
        }
        if (is_numeric($value)) {
            return (float) $value;
        }

        $s = trim((string) $value);
        if (preg_match('/^\d{1,3}(\.\d{3})+(,\d+)?$/', $s)) {
            $s = str_replace('.', '', $s); // 1.500,25 -> 1500,25
        }
        $s = str_replace([" ", " "], '', $s);
        $s = str_replace(',', '.', $s);

        return is_numeric($s) ? (float) $s : null;
    }
}
