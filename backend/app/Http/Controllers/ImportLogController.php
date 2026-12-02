<?php

namespace App\Http\Controllers;

use App\Http\Requests\ImportCommitRequest;
use App\Http\Requests\ImportPreviewRequest;
use App\Services\LogImportService;
use Illuminate\Http\Response;

class ImportLogController extends Controller
{
    public function __construct(private LogImportService $service)
    {
    }

    public function preview(ImportPreviewRequest $request)
    {
        try {
            $preview = $this->service->preview($request->file('file'));
        } catch (\RuntimeException $e) {
            return response()->json([
                'message' => $e->getMessage(),
                'errors' => ['file' => [$e->getMessage()]],
            ], 422);
        }

        // ID belum dibuat di preview; frontend menandainya sebagai "otomatis".
        return response()->json([
            'data' => $preview['rows'],
            'invalid' => $preview['invalid'],
            'meta' => $preview['counts'],
        ]);
    }

    public function store(ImportCommitRequest $request)
    {
        $result = $this->service->commit($request->validated('rows'));

        if ($result['counts']['created'] === 0) {
            return response()->json([
                'message' => 'Tidak ada data baru yang disimpan. Semua baris duplikat atau tidak valid.',
                'data' => $result,
            ], 422);
        }

        return response()->json(['data' => $result], 201);
    }

    public function template(string $format = 'csv'): Response
    {
        if ($format === 'xlsx') {
            $path = $this->service->templateXlsxPath();
            $content = file_get_contents($path);
            @unlink($path);

            return response($content, 200, [
                'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition' => 'attachment; filename="template_import_breakdown.xlsx"',
            ]);
        }

        return response($this->service->templateCsv(), 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="template_import_breakdown.csv"',
        ]);
    }
}
