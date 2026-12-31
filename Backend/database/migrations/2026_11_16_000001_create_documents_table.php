<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('brand_id')->index();
            $table->unsignedBigInteger('product_id')->nullable()->index();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('document_type', 100)->index();
            $table->string('file_path')->nullable();
            $table->string('original_filename')->nullable();
            $table->unsignedBigInteger('file_size')->default(0);
            $table->string('mime_type', 100)->default('application/pdf');
            $table->string('version', 60)->nullable();
            $table->date('publication_date')->nullable();
            $table->string('source_url', 500)->nullable();
            $table->timestamp('downloaded_at')->nullable();
            $table->unsignedBigInteger('uploaded_by')->nullable()->index();
            $table->string('status', 40)->default('verified')->index();
            $table->timestamps();

            $table->foreign('brand_id')->references('id')->on('brands')->onDelete('cascade');
            $table->foreign('product_id')->references('id')->on('products')->onDelete('set null');
            $table->foreign('uploaded_by')->references('id')->on('users')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('documents');
    }
};
