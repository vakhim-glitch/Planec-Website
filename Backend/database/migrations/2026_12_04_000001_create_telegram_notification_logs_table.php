<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('telegram_notification_logs')) {
            Schema::create('telegram_notification_logs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('order_id')->nullable()->constrained('orders')->nullOnDelete();
                $table->foreignId('quotation_id')->nullable()->constrained('quotations')->nullOnDelete();
                $table->string('order_number', 64)->nullable()->index();
                $table->string('delivery_key', 120)->unique();
                $table->string('notification_type', 40)->default('quotation')->index(); // order | quotation | status_update | test
                $table->string('destination', 30)->index(); // internal | reseller | nuser
                $table->string('chat_id', 64)->nullable();
                $table->longText('message');
                $table->string('status', 20)->default('pending')->index(); // pending | sent | failed
                $table->string('telegram_message_id', 64)->nullable();
                $table->unsignedInteger('attempts')->default(0);
                $table->text('error_message')->nullable();
                $table->timestamp('sent_at')->nullable()->index();
                $table->timestamps();

                $table->index(['destination', 'status']);
                $table->index(['order_number', 'destination']);
            });
        }

        if (Schema::hasTable('quotations') && ! Schema::hasColumn('quotations', 'idempotency_key')) {
            Schema::table('quotations', function (Blueprint $table) {
                $table->string('idempotency_key', 120)->nullable()->unique()->after('quotation_number');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('quotations') && Schema::hasColumn('quotations', 'idempotency_key')) {
            Schema::table('quotations', function (Blueprint $table) {
                $table->dropUnique(['idempotency_key']);
                $table->dropColumn('idempotency_key');
            });
        }

        Schema::dropIfExists('telegram_notification_logs');
    }
};
