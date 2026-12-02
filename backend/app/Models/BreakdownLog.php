<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BreakdownLog extends Model
{
    use HasFactory;

    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'machine_id',
        'date',
        'category',
        'issue',
        'action',
        'downtime',
        'technician',
        'status',
    ];

    protected $casts = [
        'date' => 'date',
        'downtime' => 'float',
    ];

    public function machine()
    {
        return $this->belongsTo(Machine::class);
    }
}
