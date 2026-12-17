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
        Schema::table('users', function (Blueprint $table): void {
            $table->foreignId('institution_id')
                ->nullable()
                ->after('id')
                ->constrained('institutions')
                ->nullOnDelete();
            $table->string('role', 32)->default('student')->after('email');
            $table->boolean('is_active')->default(true)->after('role');

            $table->index(['institution_id', 'role']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropIndex(['institution_id', 'role']);
            $table->dropConstrainedForeignId('institution_id');
            $table->dropColumn(['role', 'is_active']);
        });
    }
};
