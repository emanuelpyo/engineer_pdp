<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Machine extends Model
{
    use HasFactory;

    protected $fillable = [
        'code',
        'name',
        'category',
        'user_area',
        'units',
        'is_pm',
        'lock_version',
    ];

    protected $casts = [
        'units' => 'integer',
        'is_pm' => 'boolean',
        'lock_version' => 'integer',
    ];

    public function breakdownLogs()
    {
        return $this->hasMany(BreakdownLog::class, 'machine_id');
    }
}
