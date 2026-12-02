<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

class LogSequence
{
    /**
     * Ambil nomor urut breakdown log secara atomic. Baris dibuat bila tahun
     * belum ada di breakdown_sequences. Dipakai input manual dan import.
     */
    public function next(): string
    {
        $year = now()->year;

        DB::table('breakdown_sequences')->insertOrIgnore([
            'year' => $year,
            'next_number' => 1,
        ]);

        $row = DB::table('breakdown_sequences')
            ->where('year', $year)
            ->lockForUpdate()
            ->first();

        if (! $row) {
            throw new \RuntimeException('Counter ID breakdown tidak tersedia.');
        }

        $number = (int) $row->next_number;
        do {
            $candidate = sprintf('BD-%d-%03d', $year, $number);
            $number++;
        } while (DB::table('breakdown_logs')->where('id', $candidate)->exists());

        DB::table('breakdown_sequences')->where('year', $year)->update([
            'next_number' => $number,
        ]);

        return $candidate;
    }
}
