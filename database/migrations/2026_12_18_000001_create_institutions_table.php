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
        Schema::create('institutions', function (Blueprint $table): void {
            $table->id();
            $table->string('name');
            $table->string('short_name', 32)->nullable();
            $table->string('slug')->unique();
            $table->string('email_domain')->unique();
            $table->string('logo_url')->nullable();
            $table->string('primary_color', 20)->default('#1e3a8a');
            $table->string('secondary_color', 20)->default('#0f172a');
            $table->string('accent_color', 20)->default('#2563eb');
            $table->string('tagline')->nullable();
            $table->string('privacy_policy_title')->default('Data Privacy Notice');
            $table->text('privacy_policy_summary')->nullable();
            $table->string('privacy_policy_url')->nullable();
            $table->json('visible_fields')->nullable();
            $table->string('play_store_url')->nullable();
            $table->string('deep_link_scheme')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('institutions');
    }
};
