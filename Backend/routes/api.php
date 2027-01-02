<?php

use App\Http\Controllers\AboutController;
use App\Http\Controllers\AdminUserController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\FaqController;
use App\Http\Controllers\InquiryController;
use App\Http\Controllers\PartnerController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\QuotationController;
use App\Http\Controllers\SolutionController;
use App\Http\Controllers\SolutionProjectController;
use App\Http\Controllers\TelegramController;
use App\Models\Product;
use Illuminate\Support\Facades\Route;

$registerPlanecRoutes = function () {
    // Health check (minimal non-sensitive metadata)
    Route::get('/health', fn () => response()->json([
        'status' => 'ok',
        'service' => 'PLANEC Co., Ltd. Laravel API',
        'products_count' => Product::count(),
    ]));

    // Authentication (Sanctum) with brute-force & registration rate limiting
    Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:6,1');
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

    // Public Catalog, Partners, Documents & Inquiries
    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/{identifier}', [ProductController::class, 'show']);
    Route::get('/categories', [ProductController::class, 'categories']);
    Route::get('/brands', [ProductController::class, 'brands']);
    Route::get('/partners', [PartnerController::class, 'index']);
    Route::get('/partners/{id}', [PartnerController::class, 'show']);
    Route::post('/partners/apply', [InquiryController::class, 'partnerApply'])->middleware('throttle:10,1');
    Route::get('/documents', [DocumentController::class, 'index']);
    Route::get('/documents/{id}/file', [DocumentController::class, 'streamFile']);
    Route::post('/contact', [InquiryController::class, 'contact'])->middleware('throttle:10,1');
    Route::post('/contact-inquiries', [InquiryController::class, 'storeContactInquiry'])->middleware('throttle:10,1');

    // Public About Us, Brands, Industries & Knowledge Base FAQs
    Route::get('/about', [AboutController::class, 'index']);
    Route::get('/about/brands', [AboutController::class, 'brands']);
    Route::get('/about/industries', [AboutController::class, 'industries']);
    Route::get('/faqs', [FaqController::class, 'index']);
    Route::get('/faqs/categories', [FaqController::class, 'categories']);

    // Public Technology Solutions, Detail, Products & Technical Documents
    Route::get('/solutions', [SolutionController::class, 'index']);
    Route::get('/solutions/{slug}', [SolutionController::class, 'show']);
    Route::get('/solutions/{slug}/products', [SolutionController::class, 'products']);
    Route::get('/solutions/{slug}/documents', [SolutionController::class, 'documents']);

    // Public Solution Project Showcase (Categories, Projects, Videos, Documents, Products)
    Route::get('/solution-categories', [SolutionProjectController::class, 'categories']);
    Route::get('/solution-projects', [SolutionProjectController::class, 'index']);
    Route::get('/solution-projects/{slug}', [SolutionProjectController::class, 'show']);
    Route::get('/solution-projects/{slug}/videos', [SolutionProjectController::class, 'videos']);
    Route::get('/solution-projects/{slug}/documents', [SolutionProjectController::class, 'documents']);
    Route::get('/solution-projects/{slug}/products', [SolutionProjectController::class, 'products']);

    // Public or Authenticated RFQ Quotation Submission & Customer VAT Request (rate-limited)
    Route::post('/quotations', [QuotationController::class, 'store'])->middleware('throttle:15,1');
    Route::post('/quotations/{id}/request-vat', [QuotationController::class, 'requestVat'])->middleware('throttle:10,1');

    // Public Telegram dispatch endpoints (used by frontend fallback / Vite proxy parity)
    Route::post('/telegram/send-order', [TelegramController::class, 'publicSendOrder'])->middleware('throttle:20,1');
    Route::post('/telegram/send-vat-request', [TelegramController::class, 'publicSendVatRequest'])->middleware('throttle:20,1');
    Route::get('/telegram/status', [TelegramController::class, 'publicStatus'])->middleware('throttle:30,1');

    // Authenticated User & Admin Management Routes
    Route::middleware(['auth:sanctum'])->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        // User Profile & Account Security
        Route::get('/profile', [ProfileController::class, 'show']);
        Route::put('/profile', [ProfileController::class, 'update']);
        Route::post('/profile', [ProfileController::class, 'update']);
        Route::post('/profile/change-password', [ProfileController::class, 'changePassword'])->middleware('throttle:10,1');
        Route::post('/logout', [ProfileController::class, 'logout']);

        // Quotations & Orders (customer own quotes + staff/admin operations)
        Route::get('/quotations', [QuotationController::class, 'index']);
        Route::get('/quotations/{id}', [QuotationController::class, 'show']);
        Route::middleware(['role:admin,sales,accountant'])->group(function () {
            Route::put('/quotations/{id}', [QuotationController::class, 'updateStatus']);
            Route::post('/quotations/{id}/retry-telegram', [QuotationController::class, 'retryTelegram'])->middleware('throttle:15,1');
            Route::delete('/quotations/{id}', [QuotationController::class, 'destroy']);
        });
        Route::delete('/quotations', [QuotationController::class, 'resetAll'])->middleware('role:admin');

        // Admin & Staff Product, Partner, Document, Solutions CMS, About, FAQ & Inquiry Management
        Route::middleware(['role:admin,sales'])->group(function () {
            Route::post('/products', [ProductController::class, 'store']);
            Route::put('/products/{identifier}', [ProductController::class, 'update']);
            Route::post('/products/{identifier}/image', [ProductController::class, 'uploadImage']);
            Route::post('/products/{identifier}/model-3d', [ProductController::class, 'uploadModel3D']);
            Route::delete('/products/{identifier}/model-3d', [ProductController::class, 'deleteModel3D']);
            Route::patch('/products/{identifier}/stock', [ProductController::class, 'updateStock']);
            Route::post('/products/{identifier}/stock', [ProductController::class, 'updateStock']);
            Route::delete('/products/{identifier}', [ProductController::class, 'destroy']);

            Route::post('/partners', [PartnerController::class, 'store']);
            Route::put('/partners/{id}', [PartnerController::class, 'update']);
            Route::post('/partners/{id}/logo', [PartnerController::class, 'uploadLogo']);
            Route::delete('/partners/{id}', [PartnerController::class, 'destroy']);

            Route::post('/documents', [DocumentController::class, 'store']);
            Route::post('/documents/bulk', [DocumentController::class, 'bulkStore']);
            Route::put('/documents/{id}', [DocumentController::class, 'update']);
            Route::post('/documents/{id}', [DocumentController::class, 'update']);
            Route::delete('/documents/{id}', [DocumentController::class, 'destroy']);

            Route::post('/admin/solutions', [SolutionController::class, 'store']);
            Route::put('/admin/solutions/settings/process', [SolutionController::class, 'updateProcessSteps']);
            Route::put('/admin/solutions/{id}', [SolutionController::class, 'update']);
            Route::delete('/admin/solutions/{id}', [SolutionController::class, 'destroy']);
            Route::post('/admin/solutions/{id}/image', [SolutionController::class, 'uploadImage']);
            Route::post('/admin/solutions/{id}/categories', [SolutionController::class, 'storeCategory']);
            Route::delete('/admin/solutions/{id}/categories/{categoryId}', [SolutionController::class, 'destroyCategory']);
            Route::post('/admin/solutions/{id}/products', [SolutionController::class, 'syncProducts']);
            Route::post('/admin/solutions/{id}/brands', [SolutionController::class, 'syncBrands']);
            Route::post('/admin/solutions/{id}/documents', [SolutionController::class, 'storeDocument']);
            Route::delete('/admin/solutions/{id}/documents/{documentId}', [SolutionController::class, 'destroyDocument']);

            Route::put('/admin/about', [AboutController::class, 'updateProfile']);
            Route::post('/admin/about/milestones', [AboutController::class, 'storeMilestone']);
            Route::put('/admin/about/milestones/{milestone}', [AboutController::class, 'updateMilestone']);
            Route::delete('/admin/about/milestones/{milestone}', [AboutController::class, 'destroyMilestone']);
            Route::post('/admin/about/values', [AboutController::class, 'storeValue']);
            Route::put('/admin/about/values/{value}', [AboutController::class, 'updateValue']);
            Route::delete('/admin/about/values/{value}', [AboutController::class, 'destroyValue']);
            Route::post('/admin/about/strengths', [AboutController::class, 'storeStrength']);
            Route::put('/admin/about/strengths/{strength}', [AboutController::class, 'updateStrength']);
            Route::delete('/admin/about/strengths/{strength}', [AboutController::class, 'destroyStrength']);
            Route::post('/admin/about/industries', [AboutController::class, 'storeIndustry']);
            Route::put('/admin/about/industries/{industry}', [AboutController::class, 'updateIndustry']);
            Route::delete('/admin/about/industries/{industry}', [AboutController::class, 'destroyIndustry']);

            Route::get('/admin/faqs', [FaqController::class, 'adminIndex']);
            Route::post('/admin/faqs', [FaqController::class, 'store']);
            Route::put('/admin/faqs/{faq}', [FaqController::class, 'update']);
            Route::delete('/admin/faqs/{faq}', [FaqController::class, 'destroy']);

            Route::get('/admin/contact-inquiries', [InquiryController::class, 'adminIndex']);
            Route::get('/admin/contact-inquiries/{contactInquiry}', [InquiryController::class, 'adminShow']);
            Route::put('/admin/contact-inquiries/{contactInquiry}', [InquiryController::class, 'adminUpdate']);
        });

        // Admin Users / Resellers Management (staff can view/approve customers; admin can create/delete)
        Route::middleware(['role:admin,sales,accountant'])->group(function () {
            Route::get('/admin/users', [AdminUserController::class, 'index']);
            Route::put('/admin/users/{id}', [AdminUserController::class, 'update']);
        });
        Route::middleware(['role:admin'])->group(function () {
            Route::post('/admin/users', [AdminUserController::class, 'store']);
            Route::delete('/admin/users/{id}', [AdminUserController::class, 'destroy']);
        });

        // Admin & Staff Solution Project Showcase Management
        Route::middleware(['role:admin,sales,accountant'])->group(function () {
            Route::post('/admin/solution-categories', [SolutionProjectController::class, 'storeCategory']);
            Route::put('/admin/solution-categories/{id}', [SolutionProjectController::class, 'updateCategory']);
            Route::delete('/admin/solution-categories/{id}', [SolutionProjectController::class, 'destroyCategory']);

            Route::post('/admin/solution-projects', [SolutionProjectController::class, 'storeProject']);
            Route::put('/admin/solution-projects/{id}', [SolutionProjectController::class, 'updateProject']);
            Route::delete('/admin/solution-projects/{id}', [SolutionProjectController::class, 'destroyProject']);
            Route::post('/admin/solution-projects/{id}/images', [SolutionProjectController::class, 'storeImage']);
            Route::delete('/admin/solution-projects/{id}/images/{imageId}', [SolutionProjectController::class, 'destroyImage']);
            Route::post('/admin/solution-projects/{id}/videos', [SolutionProjectController::class, 'storeVideo']);
            Route::delete('/admin/solution-projects/{id}/videos/{videoId}', [SolutionProjectController::class, 'destroyVideo']);
            Route::post('/admin/solution-projects/{id}/documents', [SolutionProjectController::class, 'storeDocument']);
            Route::delete('/admin/solution-projects/{id}/documents/{documentId}', [SolutionProjectController::class, 'destroyDocument']);
            Route::post('/admin/solution-projects/{id}/links', [SolutionProjectController::class, 'storeLink']);
            Route::delete('/admin/solution-projects/{id}/links/{linkId}', [SolutionProjectController::class, 'destroyLink']);
            Route::post('/admin/solution-projects/{id}/diagrams', [SolutionProjectController::class, 'storeDiagram']);
            Route::delete('/admin/solution-projects/{id}/diagrams/{diagramId}', [SolutionProjectController::class, 'destroyDiagram']);
        });

        // Admin-Only Telegram Notification Management & Diagnostics
        Route::middleware(['role:admin'])->group(function () {
            Route::get('/admin/telegram/status', [TelegramController::class, 'status'])->middleware('throttle:30,1');
            Route::get('/admin/telegram/groups/status', [TelegramController::class, 'groupsStatus'])->middleware('throttle:30,1');
            Route::post('/admin/telegram/test', [TelegramController::class, 'test'])->middleware('throttle:10,1');
            Route::get('/admin/telegram/logs', [TelegramController::class, 'logs'])->middleware('throttle:60,1');
            Route::get('/admin/telegram/logs/{id}', [TelegramController::class, 'showLog'])->middleware('throttle:60,1');
            Route::post('/admin/telegram/logs/{id}/retry', [TelegramController::class, 'retryLog'])->middleware('throttle:15,1');

            // Legacy compatibility Telegram test endpoint (Admin-only)
            Route::post('/telegram/test', [InquiryController::class, 'telegramTest'])->middleware('throttle:10,1');
        });
    });
};

// Expose both /api/* (for VITE_API_BASE_URL=http://127.0.0.1:8000/api) and /api/v1/* (backward compatibility)
$registerPlanecRoutes();
Route::prefix('v1')->group($registerPlanecRoutes);
