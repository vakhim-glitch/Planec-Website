<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('quotations')) {
            Schema::create('quotations', function (Blueprint $table) {
                $table->id();
                $table->string('quotation_number')->unique();
                $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->string('status', 40)->default('Pending Review')->index();
                $table->string('customer_name');
                $table->string('company_name')->nullable();
                $table->string('phone', 60);
                $table->string('telegram_contact', 100)->nullable();
                $table->string('email')->nullable();
                $table->text('address')->nullable();
                $table->text('notes')->nullable();
                $table->decimal('subtotal', 12, 2)->default(0);
                $table->decimal('discount', 12, 2)->default(0);
                $table->decimal('vat_amount', 12, 2)->default(0);
                $table->decimal('total', 12, 2)->default(0);
                $table->string('payment_status', 30)->default('Unpaid');
                $table->boolean('telegram_sent')->default(false);
                $table->string('telegram_message_id')->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('quotation_items')) {
            Schema::create('quotation_items', function (Blueprint $table) {
                $table->id();
                $table->foreignId('quotation_id')->constrained('quotations')->cascadeOnDelete();
                $table->foreignId('product_id')->nullable()->constrained('products')->nullOnDelete();
                $table->string('part_number');
                $table->string('description');
                $table->string('brand')->nullable();
                $table->string('unit', 40)->default('pcs');
                $table->unsignedInteger('quantity')->default(1);
                $table->decimal('unit_price', 12, 2)->default(0);
                $table->decimal('line_total', 12, 2)->default(0);
                $table->string('image_url')->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('orders')) {
            Schema::create('orders', function (Blueprint $table) {
                $table->id();
                $table->string('order_number')->unique();
                $table->foreignId('quotation_id')->nullable()->constrained('quotations')->nullOnDelete();
                $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->string('status', 40)->default('Confirmed')->index();
                $table->string('payment_status', 30)->default('Unpaid');
                $table->decimal('total_amount', 12, 2)->default(0);
                $table->text('delivery_address')->nullable();
                $table->text('notes')->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('partner_applications')) {
            Schema::create('partner_applications', function (Blueprint $table) {
                $table->id();
                $table->string('company_name');
                $table->string('contact_person');
                $table->string('phone', 60);
                $table->string('email')->nullable();
                $table->string('business_type')->nullable();
                $table->json('brands_interested')->nullable();
                $table->string('project_scale')->nullable();
                $table->text('notes')->nullable();
                $table->string('status', 30)->default('Pending');
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('contact_inquiries')) {
            Schema::create('contact_inquiries', function (Blueprint $table) {
                $table->id();
                $table->string('name');
                $table->string('phone', 60);
                $table->string('email');
                $table->string('subject')->nullable();
                $table->text('message');
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        // Non-destructive by default to protect existing planec_db records.
    }
};
