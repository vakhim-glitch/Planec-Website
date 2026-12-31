<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('users')) {
            return;
        }

        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('phone', 60)->nullable();
            $table->string('company', 180)->nullable();
            $table->text('address')->nullable();
            $table->string('company_name')->default('N-user');
            $table->string('telegram_username', 64)->nullable();
            $table->string('telegram_phone', 40)->nullable();
            $table->string('profile_image')->nullable();
            $table->string('role', 40)->default('customer');
            $table->boolean('is_reseller')->default(false);
            $table->string('reseller_status', 20)->default('none');
            $table->timestamp('reseller_requested_at')->nullable();
            $table->timestamp('reseller_reviewed_at')->nullable();
            $table->string('reseller_reviewed_by', 120)->nullable();
            $table->string('reseller_note', 500)->nullable();
            $table->string('position', 120)->nullable();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->rememberToken();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};
