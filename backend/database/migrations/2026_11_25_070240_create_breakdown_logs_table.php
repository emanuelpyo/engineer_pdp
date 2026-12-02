<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('breakdown_logs', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('machine_id')->constrained('machines')->onDelete('cascade');
            $table->date('date');
            $table->string('category');
            $table->text('issue');
            $table->text('action');
            $table->decimal('downtime', 8, 2);
            $table->string('technician');
            $table->enum('status', ['Closed', 'Monitoring', 'In Progress']);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('breakdown_logs');
    }
};
