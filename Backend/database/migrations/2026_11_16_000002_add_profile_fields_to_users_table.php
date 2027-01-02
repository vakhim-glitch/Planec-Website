<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasColumn('users', 'company_name')) {
                $table->string('company_name')->default('N-user')->after('email');
            }
            if (! Schema::hasColumn('users', 'telegram_username')) {
                $table->string('telegram_username', 64)->nullable()->after('company_name');
            }
            if (! Schema::hasColumn('users', 'telegram_phone')) {
                $table->string('telegram_phone', 40)->nullable()->after('telegram_username');
            }
            if (! Schema::hasColumn('users', 'profile_image')) {
                $table->string('profile_image')->nullable()->after('telegram_phone');
            }
            if (! Schema::hasColumn('users', 'role')) {
                $table->string('role', 40)->default('customer')->after('profile_image');
            }
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'company_name',
                'telegram_username',
                'telegram_phone',
                'profile_image',
                'role',
            ]);
        });
    }
};
