<?php

return [
    'required' => 'Kolom :attribute wajib diisi.',
    'string' => 'Kolom :attribute harus berupa teks.',
    'email' => 'Kolom :attribute harus berupa alamat email yang valid.',
    'min' => [
        'string' => 'Kolom :attribute minimal :min karakter.',
        'numeric' => 'Nilai :attribute minimal :min.',
        'array' => 'Kolom :attribute minimal memiliki :min item.',
    ],
    'max' => [
        'string' => 'Kolom :attribute maksimal :max karakter.',
        'numeric' => 'Nilai :attribute maksimal :max.',
        'array' => 'Kolom :attribute maksimal memiliki :max item.',
    ],
    'in' => 'Nilai :attribute tidak valid.',
    'exists' => 'Nilai :attribute tidak ditemukan.',
    'date' => 'Kolom :attribute harus berupa tanggal yang valid.',
    'before_or_equal' => 'Kolom :attribute harus berupa tanggal sebelum atau sama dengan :date.',
    'attributes' => [],
];
