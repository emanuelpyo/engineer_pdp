<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('maintenance_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('machine_id')->nullable()->constrained('machines')->nullOnDelete();
            // Snapshot identitas mesin tetap terbaca walau data master berubah
            // atau mesin dihapus.
            $table->string('machine_code', 50);
            $table->string('machine_name', 255);
            $table->string('technician', 100);
            $table->timestamp('performed_at');
            $table->string('activity_type', 30);
            $table->text('description');
            $table->string('status_before', 30);
            $table->string('status_after', 30);
            $table->string('work_status', 20);
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('created_by_name', 100)->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('updated_by_name', 100)->nullable();
            $table->timestamps();

            $table->index(['performed_at']);
            $table->index(['work_status']);
            $table->index(['machine_code']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('maintenance_histories');
    }
};
