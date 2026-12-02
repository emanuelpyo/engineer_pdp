<?php

namespace App\Services;

use App\Models\Machine;
use Illuminate\Database\Eloquent\Builder;

class MachineService
{
    /**
     * Get paginated list with optional filters.
     */
    public function list(array $filters = [], int $perPage = 25)
    {
        $query = Machine::query();
        if (!empty($filters['area'])) {
            $query->where('user_area', $filters['area']);
        }
        if (!empty($filters['category'])) {
            $query->where('category', $filters['category']);
        }
        if (!empty($filters['search'])) {
            $term = '%' . mb_strtolower($filters['search']) . '%';
            $query->where(function (Builder $q) use ($term) {
                $q->whereRaw('lower(code) like ?', [$term])
                  ->orWhereRaw('lower(name) like ?', [$term])
                  ->orWhereRaw('lower(category) like ?', [$term])
                  ->orWhereRaw('lower(user_area) like ?', [$term]);
            });
        }
        $perPage = (int) ($filters['per_page'] ?? $perPage);
        $perPage = max(1, min($perPage, 500));

        return $query->orderBy('id')->paginate($perPage);
    }

    public function create(array $data): Machine
    {
        return Machine::create($data);
    }

    /**
     * Update mesin dengan deteksi konflik wajib berbasis lock_version.
     * Versi kedaluwarsa ditolak 409; request tanpa versi sudah ditolak 422
     * oleh UpdateMachineRequest sebelum mencapai service ini.
     */
    public function update(Machine $machine, array $data, int $expectedVersion): Machine
    {
        $affected = Machine::whereKey($machine->getKey())
            ->where('lock_version', $expectedVersion)
            ->update(array_merge($data, ['lock_version' => $expectedVersion + 1]));

        if ($affected === 0) {
            throw new \Symfony\Component\HttpKernel\Exception\ConflictHttpException(
                'Data mesin sudah diubah pengguna lain. Muat ulang halaman lalu coba lagi.'
            );
        }

        return $machine->fresh();
    }

    public function delete(Machine $machine): void
    {
        $machine->delete();
    }

    public function getByCode(string $code): ?Machine
    {
        return Machine::where('code', $code)->first();
    }
}
