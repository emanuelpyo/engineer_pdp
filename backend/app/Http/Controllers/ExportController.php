<?php

namespace App\Http\Controllers;

use App\Services\MachineService;
use App\Services\LogService;
use Illuminate\Http\Request;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ExportController extends Controller
{
    public function __construct(private MachineService $machineService, private LogService $logService)
    {
    }

    public function csv(Request $request): StreamedResponse
    {
        $type = $request->query('type', 'machines');
        $filename = $type . '_' . date('Ymd_His') . '.csv';

        return response()->streamDownload(function () use ($type, $request) {
            $file = fopen('php://output', 'w');
            if ($type === 'logs') {
                $logs = $this->logService->list($request->query());
                fputcsv($file, ['ID', 'Date', 'Machine', 'Area', 'Category', 'Issue', 'Action', 'Downtime', 'Technician', 'Status']);
                foreach ($logs as $log) {
                    fputcsv($file, [
                        $log->id,
                        $log->date->format('Y-m-d'),
                        $log->machine?->code,
                        $log->machine?->user_area,
                        $log->category,
                        $log->issue,
                        $log->action,
                        $log->downtime,
                        $log->technician,
                        $log->status,
                    ]);
                }
            } else {
                $machines = $this->machineService->list($request->query());
                fputcsv($file, ['Code', 'Name', 'Category', 'Area', 'Units']);
                foreach ($machines as $machine) {
                    fputcsv($file, [$machine->code, $machine->name, $machine->category, $machine->user_area, $machine->units]);
                }
            }
            fclose($file);
        }, $filename, ['Content-Type' => 'text/csv']);
    }

    public function xlsx(Request $request)
    {
        $type = $request->query('type', 'machines');
        $sheet = new Spreadsheet();
        $active = $sheet->getActiveSheet();

        if ($type === 'logs') {
            $active->fromArray(['ID', 'Date', 'Machine', 'Area', 'Category', 'Issue', 'Action', 'Downtime', 'Technician', 'Status']);
            $row = 2;
            foreach ($this->logService->list($request->query()) as $log) {
                $active->fromArray([[
                    $log->id,
                    $log->date->format('Y-m-d'),
                    $log->machine?->code,
                    $log->machine?->user_area,
                    $log->category,
                    $log->issue,
                    $log->action,
                    (float) $log->downtime,
                    $log->technician,
                    $log->status,
                ]], null, 'A' . $row++);
            }
        } else {
            $active->fromArray(['Code', 'Name', 'Category', 'Area', 'Units']);
            $row = 2;
            foreach ($this->machineService->list($request->query()) as $machine) {
                $active->fromArray([[
                    $machine->code,
                    $machine->name,
                    $machine->category,
                    $machine->user_area,
                    (int) $machine->units,
                ]], null, 'A' . $row++);
            }
        }

        foreach (range('A', $type === 'logs' ? 'J' : 'E') as $column) {
            $active->getColumnDimension($column)->setAutoSize(true);
        }

        $path = tempnam(sys_get_temp_dir(), 'eng_export_') . '.xlsx';
        (new Xlsx($sheet))->save($path);
        $sheet->disconnectWorksheets();
        $content = file_get_contents($path);
        @unlink($path);

        return response($content, 200, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition' => 'attachment; filename="' . $type . '_' . date('Ymd_His') . '.xlsx"',
        ]);
    }
}
