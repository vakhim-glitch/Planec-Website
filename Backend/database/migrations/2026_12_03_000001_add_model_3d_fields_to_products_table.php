<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            if (! Schema::hasColumn('products', 'model_3d_type')) {
                $table->string('model_3d_type', 80)->nullable()->after('has_3d');
            }
            if (! Schema::hasColumn('products', 'model_3d_url')) {
                $table->string('model_3d_url', 500)->nullable()->after('model_3d_type');
            }
            if (! Schema::hasColumn('products', 'model_3d_name')) {
                $table->string('model_3d_name', 255)->nullable()->after('model_3d_url');
            }
            if (! Schema::hasColumn('products', 'model_3d_size')) {
                $table->unsignedBigInteger('model_3d_size')->default(0)->after('model_3d_name');
            }
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $cols = array_filter(
                ['model_3d_type', 'model_3d_url', 'model_3d_name', 'model_3d_size'],
                fn ($c) => Schema::hasColumn('products', $c)
            );
            if (! empty($cols)) {
                $table->dropColumn($cols);
            }
        });
    }
};
