<?php

namespace Tests\Feature;

use App\Models\BreakdownLog;
use App\Models\Machine;
use App\Models\Role;
use App\Models\User;
use App\Services\LogImportService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Tests\TestCase;

class ImportLogTest extends TestCase
{
    use RefreshDatabase;

    private Machine $machine;

    protected function setUp(): void
    {
        parent::setUp();

        $this->machine = Machine::create([
            'code' => 'M1',
            'name' => 'Mesin Satu',
            'category' => 'Mekanikal',
            'user_area' => 'AREA',
            'units' => 1,
        ]);
    }

    private function admin(): User
    {
        return $this->userWithRole('admin@example.com', 'Admin');
    }

    private function userWithRole(string $email, string $role): User
    {
        $user = User::factory()->create(['email' => $email, 'username' => 'u' . uniqid()]);
        $role = Role::firstOrCreate(['name' => $role]);
        $user->roles()->attach($role);

        return $user;
    }

    private function headersFor(User $user): array
    {
        return ['Authorization' => 'Bearer ' . $user->createToken('api')->plainTextToken];
    }

    private function csv(array $rows, string $delimiter = ','): string
    {
        $header = ['ID Log', 'Tanggal', 'Kode Mesin', 'Nama Mesin', 'Area/User', 'Kategori Kerusakan', 'Masalah', 'Tindakan Perbaikan', 'Downtime (Jam)', 'Teknisi', 'Status'];
        $lines = [implode($delimiter, $header)];
        foreach ($rows as $row) {
            $lines[] = implode($delimiter, $row);
        }

        return implode("\n", $lines) . "\n";
    }

    private function validRow(array $overrides = []): array
    {
        // array_replace, bukan array_merge: override harus menggantikan kolom
        // berdasarkan indeks, bukan menambah kolom baru di belakang.
        return array_replace([
            '', '2026-11-20', 'M1', 'Mesin Satu', 'AREA', 'Mekanikal',
            'Bearing aus', 'Ganti bearing', '1.5', 'Budi', 'Closed',
        ], $overrides);
    }

    private function uploadCsv(string $content, string $name = 'import.csv'): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($name, $content);
    }

    public function test_import_without_machine_name_previews_and_commits(): void
    {
        $admin = $this->admin();
        $csv = implode("\n", [
            'ID Log,Tanggal,Kode Mesin,Area/User,Kategori Kerusakan,Masalah,Tindakan Perbaikan,Downtime (Jam),Teknisi,Status',
            ',2026-11-20,M1,AREA,Mekanikal,Bearing aus,Ganti bearing,1.5,Budi,Closed',
            '',
        ]);

        $preview = $this->post('/api/logs/import/preview', [
            'file' => $this->uploadCsv($csv),
        ], $this->headersFor($admin))
            ->assertOk()
            ->assertJsonPath('meta.valid', 1)
            ->json();

        $this->postJson('/api/logs/import', ['rows' => $preview['data']], $this->headersFor($admin))
            ->assertCreated()
            ->assertJsonPath('data.counts.created', 1);

        $this->assertDatabaseHas('breakdown_logs', [
            'machine_id' => $this->machine->id,
            'issue' => 'Bearing aus',
        ]);
    }

    public function test_import_with_empty_machine_name_is_allowed(): void
    {
        $admin = $this->admin();
        $preview = $this->post('/api/logs/import/preview', [
            'file' => $this->uploadCsv(implode("\n", [
                'ID Log,Tanggal,Kode Mesin,Nama Mesin,Area/User,Kategori Kerusakan,Masalah,Tindakan Perbaikan,Downtime (Jam),Teknisi,Status',
                ',2026-11-20,M1,"",AREA,Mekanikal,Bearing,Ganti,1.5,Budi,Closed',
            ])),
        ], $this->headersFor($admin))->assertOk()
            ->assertJsonPath('meta.valid', 1)->json();

        $this->postJson('/api/logs/import', ['rows' => $preview['data']], $this->headersFor($admin))->assertCreated();
        $this->assertDatabaseCount('breakdown_logs', 1);
    }

    public function test_import_machine_name_mismatch_or_invalid_code_is_rejected(): void
    {
        $admin = $this->admin();
        $response = $this->post('/api/logs/import/preview', [
            'file' => $this->uploadCsv($this->csv([
                $this->validRow(['', '2026-11-20', 'M1', 'Nama Salah']),
                $this->validRow(['', '2026-11-21', 'BAD', 'Mesin Satu']),
            ])),
        ], $this->headersFor($admin))->assertOk();

        $errors = collect($response->json('invalid'))->pluck('errors')->flatten()->implode(' | ');
        $this->assertStringContainsString('Nama Mesin tidak cocok', $errors);
        $this->assertStringContainsString('Kode Mesin tidak ditemukan', $errors);
        $this->assertDatabaseCount('breakdown_logs', 0);
    }

    public function test_commit_revalidates_invalid_rows_without_creating_data(): void
    {
        $admin = $this->admin();
        $this->postJson('/api/logs/import', ['rows' => [[
            'machine_code' => 'BAD', 'date' => '2026-11-20', 'category' => 'Mekanikal',
            'issue' => 'Issue', 'action' => 'Action', 'downtime' => 1.5,
            'technician' => 'Budi', 'status' => 'Closed',
        ]]], $this->headersFor($admin))->assertUnprocessable();
        $this->assertDatabaseCount('breakdown_logs', 0);
    }

    public function test_preview_mixed_rows_commits_only_valid_rows(): void
    {
        $admin = $this->admin();
        $preview = $this->post('/api/logs/import/preview', [
            'file' => $this->uploadCsv($this->csv([
                $this->validRow(),
                $this->validRow(['', '2026-11-21', 'BAD', '']),
            ])),
        ], $this->headersFor($admin))->assertOk()->json();

        $this->assertSame(1, $preview['meta']['valid']);
        $this->assertSame(1, $preview['meta']['invalid']);
        $this->postJson('/api/logs/import', ['rows' => $preview['data']], $this->headersFor($admin))
            ->assertCreated()->assertJsonPath('data.counts.created', 1);
        $this->assertDatabaseCount('breakdown_logs', 1);
    }

    public function test_import_downtime_decimal_is_preserved_as_hours(): void
    {
        $response = $this->post('/api/logs/import/preview', [
            'file' => $this->uploadCsv($this->csv([$this->validRow(['', '2026-11-20', 'M1', 'Mesin Satu', 'AREA', 'Mekanikal', 'Bearing', 'Ganti', '0.2166667', 'Budi', 'Closed'])])),
        ], $this->headersFor($this->admin()));

        $response->assertOk()->assertJsonPath('meta.valid', 1);
        $this->assertEqualsWithDelta(0.2166667, (float) $response->json('data.0.downtime'), 0.000001);
    }

    public function test_upload_over_maximum_size_is_rejected(): void
    {
        $file = UploadedFile::fake()->create('import.csv', 5121, 'text/csv');

        $this->post('/api/logs/import/preview', ['file' => $file], $this->headersFor($this->admin()))
            ->assertStatus(422)
            ->assertJsonValidationErrors('file');
    }

    public function test_upload_with_false_mime_and_extension_is_rejected(): void
    {
        $file = UploadedFile::fake()->createWithContent('import.csv', "not,a,real,spreadsheet\n", 'application/zip');

        $this->post('/api/logs/import/preview', ['file' => $file], $this->headersFor($this->admin()))
            ->assertStatus(422)
            ->assertJsonValidationErrors('file');
    }

    public function test_malformed_xlsx_is_rejected(): void
    {
        $file = UploadedFile::fake()->createWithContent('import.xlsx', 'not an xlsx archive', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

        $this->post('/api/logs/import/preview', ['file' => $file], $this->headersFor($this->admin()))
            ->assertStatus(422);
    }

    public function test_preview_csv_tidak_menyimpan_data(): void
    {
        $response = $this->post('/api/logs/import/preview', [
            'file' => $this->uploadCsv($this->csv([$this->validRow(), $this->validRow(['', '2026-11-21', 'M1', 'Mesin Satu', 'AREA', 'Elektrikal', 'Motor panas', 'Bersihkan', '2', 'Sari', 'Monitoring'])])),
        ], $this->headersFor($this->admin()));

        $response->assertOk()
            ->assertJsonPath('meta.valid', 2)
            ->assertJsonPath('meta.invalid', 0);

        $this->assertDatabaseCount('breakdown_logs', 0);
    }

    public function test_preview_mendukung_delimiter_titik_koma_dan_tanggal_lokal(): void
    {
        $csv = $this->csv([$this->validRow(['', '24/11/2026', 'M1', 'Mesin Satu', 'AREA', 'Mekanikal', 'Bearing aus', 'Ganti', '1,5', 'Budi', 'Closed'])], ';');

        $this->post('/api/logs/import/preview', ['file' => $this->uploadCsv($csv)], $this->headersFor($this->admin()))
            ->assertOk()
            ->assertJsonPath('meta.valid', 1)
            ->assertJsonPath('data.0.date', '2026-11-24')
            ->assertJsonPath('data.0.downtime', 1.5);
    }

    public function test_baris_dengan_kolom_berlebih_ditolak(): void
    {
        $csv = $this->csv([
            array_merge($this->validRow(), ['kolom-ekstra']),
        ]);

        $this->post('/api/logs/import/preview', ['file' => $this->uploadCsv($csv)], $this->headersFor($this->admin()))
            ->assertOk()
            ->assertJsonPath('meta.valid', 0)
            ->assertJsonPath('meta.invalid', 1)
            ->assertJsonPath('invalid.0.errors.0', fn ($m) => str_contains($m, 'Jumlah kolom'));
    }

    public function test_preview_menolak_header_tidak_dikenali(): void
    {
        $csv = "foo,bar\n1,2\n";

        $this->post('/api/logs/import/preview', ['file' => $this->uploadCsv($csv)], $this->headersFor($this->admin()))
            ->assertStatus(422)
            ->assertJsonPath('message', fn ($m) => str_contains($m, 'Header tidak dikenali'));
    }

    public function test_validasi_per_baris_kode_mesin_nama_status_downtime_dan_tanggal(): void
    {
        $csv = $this->csv([
            $this->validRow(['', '2026-11-20', 'TIDAK ADA', 'Mesin Satu', 'AREA', 'Mekanikal', 'Masalah', 'Aksi', '1', 'Budi', 'Closed']),
            $this->validRow(['', '2026-11-20', 'M1', 'Nama Salah', 'AREA', 'Mekanikal', 'Masalah', 'Aksi', '1', 'Budi', 'Closed']),
            $this->validRow(['', '2026-11-20', 'M1', 'Mesin Satu', 'AREA', 'Mekanikal', 'Masalah', 'Aksi', '-2', 'Budi', 'Closed']),
            $this->validRow(['', '2026-11-20', 'M1', 'Mesin Satu', 'AREA', 'Mekanikal', 'Masalah', 'Aksi', '1', 'Budi', 'Selesai']),
            $this->validRow(['', '2099-01-01', 'M1', 'Mesin Satu', 'AREA', 'Mekanikal', 'Masalah', 'Aksi', '1', 'Budi', 'Closed']),
            $this->validRow(['', '2026-11-20', 'M1', 'Mesin Satu', 'AREA', 'Mekanikal', 'Masalah', 'Aksi', '1', 'Budi', 'Closed']),
        ]);

        $response = $this->post('/api/logs/import/preview', ['file' => $this->uploadCsv($csv)], $this->headersFor($this->admin()))
            ->assertOk()
            ->assertJsonPath('meta.valid', 1)
            ->assertJsonPath('meta.invalid', 5);

        $errors = collect($response->json('invalid'))->pluck('errors')->flatten()->implode(' | ');
        $this->assertStringContainsString('Kode Mesin tidak ditemukan', $errors);
        $this->assertStringContainsString('Nama Mesin tidak cocok', $errors);
        $this->assertStringContainsString('Downtime tidak boleh negatif', $errors);
        $this->assertStringContainsString('Status harus', $errors);
        $this->assertStringContainsString('masa depan', $errors);
    }

    public function test_duplikat_di_file_dan_di_database_ditolak(): void
    {
        BreakdownLog::create([
            'id' => 'BD-2026-001',
            'machine_id' => $this->machine->id,
            'date' => '2026-11-20',
            'category' => 'Mekanikal',
            'issue' => 'Bearing aus',
            'action' => 'Ganti bearing',
            'downtime' => 1.5,
            'technician' => 'Budi',
            'status' => 'Closed',
        ]);

        $csv = $this->csv([
            $this->validRow(),
            $this->validRow(),
            $this->validRow(['', '2026-11-22', 'M1', 'Mesin Satu', 'AREA', 'Mekanikal', 'Baru', 'Aksi', '3', 'Sari', 'Closed']),
        ]);

        $this->post('/api/logs/import/preview', ['file' => $this->uploadCsv($csv)], $this->headersFor($this->admin()))
            ->assertOk()
            ->assertJsonPath('meta.valid', 1)
            ->assertJsonPath('meta.invalid', 2);
    }

    public function test_import_menyimpan_data_dan_id_berurutan(): void
    {
        $admin = $this->admin();
        $csv = $this->csv([
            $this->validRow(),
            $this->validRow(['', '2026-11-21', 'M1', 'Mesin Satu', 'AREA', 'Elektrikal', 'Motor panas', 'Bersihkan', '2', 'Sari', 'Monitoring']),
        ]);

        $preview = $this->post('/api/logs/import/preview', ['file' => $this->uploadCsv($csv)], $this->headersFor($admin))
            ->assertOk()->json();

        $response = $this->postJson('/api/logs/import', ['rows' => $preview['data']], $this->headersFor($admin))
            ->assertCreated()
            ->assertJsonPath('data.counts.created', 2);

        $this->assertDatabaseCount('breakdown_logs', 2);
        $ids = collect($response->json('data.created'))->pluck('id')->all();
        $this->assertSame(['BD-2026-001', 'BD-2026-002'], $ids);
        $this->assertDatabaseHas('breakdown_logs', ['id' => 'BD-2026-001', 'machine_id' => $this->machine->id]);
    }

    public function test_import_ulang_file_sama_tidak_menggandakan_data(): void
    {
        $admin = $this->admin();
        $csv = $this->csv([$this->validRow()]);
        $preview = $this->post('/api/logs/import/preview', ['file' => $this->uploadCsv($csv)], $this->headersFor($admin))->json();

        $this->postJson('/api/logs/import', ['rows' => $preview['data']], $this->headersFor($admin))->assertCreated();
        $this->postJson('/api/logs/import', ['rows' => $preview['data']], $this->headersFor($admin))->assertStatus(422);

        $this->assertDatabaseCount('breakdown_logs', 1);
    }

    public function test_import_hanya_untuk_admin(): void
    {
        $user = $this->userWithRole('user@example.com', 'User');
        $csv = $this->csv([$this->validRow()]);

        $this->post('/api/logs/import/preview', ['file' => $this->uploadCsv($csv)], $this->headersFor($user))
            ->assertForbidden();

        $this->postJson('/api/logs/import', ['rows' => [['machine_code' => 'M1']]], $this->headersFor($user))
            ->assertForbidden();
    }

    public function test_preview_excel_xlsx(): void
    {
        $spreadsheet = new Spreadsheet();
        $spreadsheet->getActiveSheet()->fromArray([
            ['ID Log', 'Tanggal', 'Kode Mesin', 'Nama Mesin', 'Area/User', 'Kategori Kerusakan', 'Masalah', 'Tindakan Perbaikan', 'Downtime (Jam)', 'Teknisi', 'Status'],
            ['', '2026-11-19', 'M1', 'Mesin Satu', 'AREA', 'Mekanikal', 'Bearing aus', 'Ganti', 2.5, 'Budi', 'Closed'],
        ]);

        $path = tempnam(sys_get_temp_dir(), 'import_test_') . '.xlsx';
        (new Xlsx($spreadsheet))->save($path);
        $spreadsheet->disconnectWorksheets();

        $file = new UploadedFile($path, 'import.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', null, true);

        try {
            $this->post('/api/logs/import/preview', ['file' => $file], $this->headersFor($this->admin()))
                ->assertOk()
                ->assertJsonPath('meta.valid', 1)
                ->assertJsonPath('data.0.date', '2026-11-19')
                ->assertJsonPath('data.0.downtime', 2.5);
        } finally {
            @unlink($path);
        }
    }

    public function test_file_rusak_ditolak(): void
    {
        $file = UploadedFile::fake()->createWithContent('import.xlsx', 'bukan excel');

        $this->post('/api/logs/import/preview', ['file' => $file], $this->headersFor($this->admin()))
            ->assertStatus(422);
    }

    public function test_commit_rollback_saat_id_bertabrakan(): void
    {
        $admin = $this->admin();

        BreakdownLog::create([
            'id' => 'BD-2026-001',
            'machine_id' => $this->machine->id,
            'date' => '2026-11-01',
            'category' => 'Lain',
            'issue' => 'Lama',
            'action' => 'Aksi',
            'downtime' => 1,
            'technician' => 'Budi',
            'status' => 'Closed',
        ]);

        // Paksa counter mengeluarkan ID yang sudah dipakai.
        DB::table('breakdown_sequences')->insert(['year' => 2026, 'next_number' => 1]);

        $rows = [[
            'machine_code' => 'M1',
            'machine_name' => 'Mesin Satu',
            'date' => '2026-11-22',
            'category' => 'Mekanikal',
            'issue' => 'Baru',
            'action' => 'Aksi',
            'downtime' => 2,
            'technician' => 'Sari',
            'status' => 'Closed',
            'excel_row' => 2,
        ]];

        $this->postJson('/api/logs/import', ['rows' => $rows], $this->headersFor($admin))
            ->assertCreated();

        $this->assertDatabaseCount('breakdown_logs', 2);
        $this->assertDatabaseHas('breakdown_logs', ['id' => 'BD-2026-002', 'issue' => 'Baru']);
        $this->assertDatabaseMissing('breakdown_logs', ['id' => 'BD-2026-001', 'issue' => 'Baru']);
    }

    public function test_sequence_tidak_dipakai_ulang_setelah_data_dihapus(): void
    {
        $admin = $this->admin();
        $csv = $this->csv([$this->validRow()]);

        $preview = $this->post('/api/logs/import/preview', ['file' => $this->uploadCsv($csv)], $this->headersFor($admin))->json();
        $this->postJson('/api/logs/import', ['rows' => $preview['data']], $this->headersFor($admin))->assertCreated();

        $this->deleteJson('/api/logs/BD-2026-001', [], $this->headersFor($admin))->assertOk();

        $this->postJson('/api/logs', [
            'machine_code' => 'M1',
            'date' => '2026-11-23',
            'category' => 'Mekanikal',
            'issue' => 'Setelah hapus',
            'action' => 'Aksi',
            'downtime' => 1,
            'technician' => 'Budi',
            'status' => 'Closed',
        ], $this->headersFor($admin))
            ->assertCreated()
            ->assertJsonPath('data.id', 'BD-2026-002');
    }

    public function test_template_csv_dan_xlsx_bisa_diunduh(): void
    {
        $admin = $this->admin();

        $this->get('/api/logs/import/template/csv', $this->headersFor($admin))
            ->assertOk()
            ->assertHeader('content-type', 'text/csv; charset=UTF-8');

        $this->get('/api/logs/import/template/xlsx', $this->headersFor($admin))
            ->assertOk()
            ->assertHeader('content-type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    }
}
