<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'service' => 'PLANEC Co., Ltd. Laravel REST API',
        'status' => 'ok',
        'health' => url('/api/health'),
        'frontend' => env('FRONTEND_URL', 'http://localhost:5173'),
    ]);
});
