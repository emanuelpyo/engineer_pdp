<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MaintenanceHistory extends Model
{
    use HasFactory;

    public const ACTIVITY_TYPES = [
        'Preventive',
        'Corrective',
        'Predictive',
        'Inspection',
        'Overhaul',
    ];

    public const WORK_STATUSES = ['Planned', 'In Progress', 'Completed', 'Cancelled'];

    public const MACHINE_STATUSES = ['Running', 'PM', 'Warning', 'Breakdown'];

    protected $fillable = [
        'machine_id',
        'machine_code',
        'machine_name',
        'technician',
        'performed_at',
        'activity_type',
        'description',
        'result',
        'status_before',
        'status_after',
        'work_status',
        'notes',
        'created_by',
        'created_by_name',
        'updated_by',
        'updated_by_name',
    ];

    protected $casts = [
        'performed_at' => 'datetime',
    ];

    public function machine()
    {
        return $this->belongsTo(Machine::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater()
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public function getCodeAttribute(): string
    {
        return 'MH-' . str_pad((string) $this->id, 4, '0', STR_PAD_LEFT);
    }
}
