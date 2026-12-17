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
        Schema::create('student_profiles', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->foreignId('institution_id')->constrained('institutions')->cascadeOnDelete();
            $table->string('student_number', 64)->nullable();
            $table->string('first_name');
            $table->string('middle_name')->nullable();
            $table->string('last_name');
            $table->string('suffix', 24)->nullable();
            $table->text('current_address')->nullable();
            $table->text('permanent_address')->nullable();
            $table->string('guardian_full_name')->nullable();
            $table->string('guardian_relation', 64)->nullable();
            $table->boolean('is_transferee')->default(false);
            $table->string('req_good_moral', 20)->default('not_submitted');
            $table->string('req_report_card', 20)->default('not_submitted');
            $table->string('req_form_137', 20)->default('not_submitted');
            $table->string('req_birth_cert', 20)->default('not_submitted');
            $table->string('req_admission_slip', 20)->default('not_submitted');
            $table->string('req_tor', 20)->default('not_submitted');
            $table->string('course')->nullable();
            $table->date('birthdate')->nullable();
            $table->string('contact_email')->nullable();
            $table->string('contact_phone', 40)->nullable();
            $table->timestamps();

            $table->index(['institution_id', 'student_number']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_profiles');
    }
};
