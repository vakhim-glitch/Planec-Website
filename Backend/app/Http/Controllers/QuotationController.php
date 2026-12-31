<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Product;
use App\Models\Quotation;
use App\Services\Telegram\TelegramOrderNotifier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;

class QuotationController extends Controller
{
    public function __construct(private readonly TelegramOrderNotifier $telegramNotifier)
    {
    }

    public function index(Request $request)
    {
        $user = $request->user();
        $query = Quotation::with(['items', 'order'])->latest();

        if (!in_array($user?->role, ['admin', 'sales', 'accountant'], true)) {
            $query->where('user_id', $user?->id);
        }

        return response()->json(['data' => $query->get()]);
    }

    public function show(Request $request, string $id)
    {
        $quotation = Quotation::with(['items', 'order'])
            ->where('quotation_number', $id)
            ->orWhere('id', is_numeric($id) ? (int) $id : 0)
            ->firstOrFail();

        $user = $request->user();
        if ($user && !in_array($user->role, ['admin', 'sales', 'accountant'], true) && $quotation->user_id !== $user->id) {
            abort(403, 'Unauthorized to access this quotation.');
        }

        return response()->json(['data' => $quotation]);
    }

    public function store(Request $request)
    {
        // Support both `qty` (from cart.js) and `quantity` seamlessly
        $rawItems = $request->input('items');
        if (is_array($rawItems)) {
            $normalizedItems = array_map(function ($row) {
                if (is_array($row) && !isset($row['quantity']) && isset($row['qty'])) {
                    $row['quantity'] = $row['qty'];
                }
                return $row;
            }, $rawItems);
            $request->merge(['items' => $normalizedItems]);
        }

        $validated = $request->validate([
            'customer_name' => ['required', 'string', 'max:150'],
            'company_name' => ['nullable', 'string', 'max:180'],
            'phone' => ['required', 'string', 'max:60'],
            'telegram_contact' => ['nullable', 'string', 'max:100'],
            'email' => ['nullable', 'email', 'max:190'],
            'address' => ['nullable', 'string', 'max:500'],
            'notes' => ['nullable', 'string', 'max:1500'],
            'idempotency_key' => ['nullable', 'string', 'max:120'],
            'include_vat' => ['sometimes', 'boolean'],
            'create_order' => ['sometimes', 'boolean'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.part_number' => ['required', 'string', 'max:100'],
            'items.*.description' => ['required', 'string', 'max:500'],
            'items.*.brand' => ['nullable', 'string', 'max:120'],
            'items.*.unit' => ['nullable', 'string', 'max:40'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:100000'],
            'items.*.unit_price' => ['sometimes', 'numeric', 'min:0'],
            'items.*.image_url' => ['nullable', 'string', 'max:500'],
        ]);

        // Resolve authenticated user strictly from server-side Sanctum guard (never trust client role/tier)
        $authUser = $request->user('sanctum') ?? $request->user();
        $isReseller = $authUser !== null
            && ((bool) ($authUser->is_reseller ?? false) === true || strtolower((string) ($authUser->role ?? '')) === 'reseller');

        // Idempotency protection: prevent duplicate orders and duplicate Telegram alerts on refresh/double-click
        $idempotencyKey = trim((string) ($validated['idempotency_key'] ?? $request->header('X-Idempotency-Key', '')));
        $hasIdempotencyColumn = Schema::hasTable('quotations') && Schema::hasColumn('quotations', 'idempotency_key');

        if ($idempotencyKey !== '' && $hasIdempotencyColumn) {
            $existingQuotation = Quotation::with(['items', 'order'])
                ->where('idempotency_key', $idempotencyKey)
                ->first();

            if ($existingQuotation) {
                return response()->json([
                    'data' => $existingQuotation,
                    'duplicate' => true,
                    'telegram' => [
                        'sent' => (bool) $existingQuotation->telegram_sent,
                        'duplicate_skipped' => true,
                    ],
                ], 200);
            }
        }

        $result = DB::transaction(function () use ($authUser, $isReseller, $validated, $idempotencyKey, $hasIdempotencyColumn) {
            $subtotal = 0.0;
            $preparedItems = [];

            foreach ($validated['items'] as $row) {
                $qty = (int) $row['quantity'];
                $product = Product::where('part_number', $row['part_number'])->first();

                // Server-side authoritative pricing: NEVER trust client-supplied prices for catalog products
                if ($product !== null) {
                    $serverPrice = $isReseller
                        ? (float) ($product->reseller_price ?? $product->list_price ?? 0)
                        : (float) ($product->list_price ?? 0);
                } else {
                    $serverPrice = round((float) ($row['unit_price'] ?? 0), 2);
                }

                $unitPrice = round(max(0.0, $serverPrice), 2);
                $lineTotal = round($unitPrice * $qty, 2);
                $subtotal += $lineTotal;

                $preparedItems[] = [
                    'product_id' => $product?->id,
                    'part_number' => $product?->part_number ?? $row['part_number'],
                    'description' => $product?->description ?? $row['description'],
                    'brand' => $product?->brand_name ?? ($row['brand'] ?? 'PLANEC'),
                    'unit' => $product?->unit ?? ($row['unit'] ?? 'pcs'),
                    'quantity' => $qty,
                    'unit_price' => $unitPrice,
                    'line_total' => $lineTotal,
                    'image_url' => $product?->image_url ?? ($row['image_url'] ?? null),
                ];
            }

            // Customers cannot self-apply arbitrary discounts; staff adjust discounts/VAT via updateStatus()
            $discount = 0.0;
            $net = max(0.0, round($subtotal, 2) - $discount);
            $includeVat = array_key_exists('include_vat', $validated)
                ? (bool) $validated['include_vat']
                : false;
            $vat = $includeVat ? round($net * 0.10, 2) : 0.0;
            $total = round($net + $vat, 2);

            $quotationNumber = 'PLQ-' . now()->format('Ymd') . '-' . str_pad((string) random_int(100, 999), 3, '0', STR_PAD_LEFT);

            $createPayload = [
                'quotation_number' => $quotationNumber,
                'user_id' => $authUser?->id,
                'status' => 'Pending',
                'customer_name' => trim($validated['customer_name']),
                'company_name' => isset($validated['company_name']) && trim((string) $validated['company_name']) !== ''
                    ? trim((string) $validated['company_name'])
                    : null,
                'phone' => trim($validated['phone']),
                'telegram_contact' => trim((string) ($validated['telegram_contact'] ?? $validated['phone'])),
                'email' => $validated['email'] ?? null,
                'address' => $validated['address'] ?? null,
                'notes' => $validated['notes'] ?? null,
                'subtotal' => round($subtotal, 2),
                'discount' => $discount,
                'vat_amount' => $vat,
                'total' => $total,
                'payment_status' => 'Unpaid',
            ];

            if ($hasIdempotencyColumn && $idempotencyKey !== '') {
                $createPayload['idempotency_key'] = $idempotencyKey;
            }

            $quotation = Quotation::create($createPayload);
            $quotation->items()->createMany($preparedItems);

            $order = null;
            if (!empty($validated['create_order'])) {
                $order = Order::create([
                    'order_number' => 'PLO-' . now()->format('Ymd') . '-' . $quotation->id,
                    'quotation_id' => $quotation->id,
                    'user_id' => $authUser?->id,
                    'status' => 'Pending',
                    'payment_status' => 'Unpaid',
                    'total_amount' => $quotation->total,
                    'delivery_address' => $quotation->address,
                    'notes' => $quotation->notes,
                ]);
            }

            return ['quotation' => $quotation, 'order' => $order];
        });

        /** @var Quotation $quotation */
        $quotation = $result['quotation'];
        /** @var Order|null $order */
        $order = $result['order'];

        // Dispatch Telegram notification strictly AFTER DB transaction commit.
        // Never fails or rolls back the customer order if Telegram is down or misconfigured.
        $tgResult = $order !== null
            ? $this->telegramNotifier->notifyOrder($order, $quotation)
            : $this->telegramNotifier->notifyQuotation($quotation);

        $salesEmail = trim((string) env('MAIL_SALES_TO', 'sales@planec.com.kh')) ?: 'sales@planec.com.kh';
        $telegramDirectUrl = trim((string) env('TELEGRAM_DIRECT_URL', 'https://t.me/Vaakhimm')) ?: 'https://t.me/Vaakhimm';
        $mailSent = false;
        try {
            $freshQuotation = $quotation->fresh(['items', 'order']);
            $itemLines = [];
            foreach ($freshQuotation->items as $idx => $item) {
                $itemLines[] = ($idx + 1) . '. ' . $item->part_number . ' (' . $item->description . ') x ' . $item->quantity . ' ' . ($item->unit ?: 'pcs') . ' = $' . number_format((float) $item->line_total, 2);
            }
            $plainBody = implode("\n", [
                'PLANEC CO., LTD — NEW PRODUCT ORDER / QUOTATION',
                'Reference: ' . $freshQuotation->quotation_number,
                'Customer: ' . $freshQuotation->customer_name,
                'Company: ' . ($freshQuotation->company_name ?: 'End User'),
                'Phone / Telegram: ' . ($freshQuotation->telegram_contact ?: $freshQuotation->phone),
                'Email: ' . ($freshQuotation->email ?: 'N/A'),
                'Delivery Address: ' . ($freshQuotation->address ?: 'Phnom Penh, Cambodia'),
                '',
                'Items:',
                ...$itemLines,
                '',
                'Grand Total: $' . number_format((float) $freshQuotation->total, 2),
                ...(!empty($freshQuotation->notes) ? ['Notes: ' . $freshQuotation->notes] : []),
            ]);
            Mail::raw($plainBody, function ($message) use ($salesEmail, $freshQuotation) {
                $message->to($salesEmail)
                    ->subject('[PLANEC Quotation ' . $freshQuotation->quotation_number . '] ' . $freshQuotation->customer_name . ' — $' . number_format((float) $freshQuotation->total, 2));
                if (!empty($freshQuotation->email)) {
                    $message->replyTo($freshQuotation->email, $freshQuotation->customer_name);
                }
            });
            $mailSent = true;
        } catch (\Throwable $e) {
            Log::warning('PLANEC quotation email dispatch skipped/failed: ' . $e->getMessage());
        }

        return response()->json([
            'data' => $quotation->fresh(['items', 'order']),
            'telegram' => [
                'sent' => (bool) ($tgResult['sent'] ?? false),
                'queued' => (bool) ($tgResult['queued'] ?? false),
            ],
            'dispatch' => [
                'gmail_to' => $salesEmail,
                'mail_sent' => $mailSent,
                'telegram_url' => $telegramDirectUrl,
            ],
        ], 201);
    }

    public function updateStatus(Request $request, string $id)
    {
        if (!in_array($request->user()?->role, ['admin', 'sales', 'accountant'], true)) {
            abort(403, 'Staff authorization required.');
        }

        $quotation = Quotation::with(['items', 'order'])
            ->where('quotation_number', $id)
            ->orWhere('id', is_numeric($id) ? (int) $id : 0)
            ->firstOrFail();

        $validated = $request->validate([
            'status' => ['sometimes', 'string', 'in:Pending,Reviewing,Quoted,Approved,Rejected,Completed'],
            'payment_status' => ['sometimes', 'in:Unpaid,Paid'],
            'customer_name' => ['sometimes', 'string', 'max:150'],
            'company_name' => ['sometimes', 'nullable', 'string', 'max:180'],
            'phone' => ['sometimes', 'string', 'max:60'],
            'telegram_contact' => ['sometimes', 'nullable', 'string', 'max:100'],
            'email' => ['sometimes', 'nullable', 'email', 'max:190'],
            'notes' => ['sometimes', 'nullable', 'string', 'max:1500'],
            'discount' => ['sometimes', 'numeric', 'min:0'],
            'include_vat' => ['sometimes', 'boolean'],
            'items' => ['sometimes', 'array', 'min:1'],
            'items.*.part_number' => ['required_with:items', 'string', 'max:100'],
            'items.*.description' => ['required_with:items', 'string', 'max:500'],
            'items.*.brand' => ['nullable', 'string', 'max:120'],
            'items.*.unit' => ['nullable', 'string', 'max:40'],
            'items.*.quantity' => ['required_with:items', 'integer', 'min:1'],
            'items.*.unit_price' => ['required_with:items', 'numeric', 'min:0'],
            'create_order' => ['sometimes', 'boolean'],
            'notify_telegram' => ['sometimes', 'boolean'],
            'notification_note' => ['sometimes', 'nullable', 'string', 'max:500'],
        ]);

        $previousStatus = $quotation->status;
        $createdOrder = null;

        DB::transaction(function () use ($quotation, $validated, &$createdOrder) {
            $updateData = collect($validated)->only([
                'status',
                'payment_status',
                'customer_name',
                'company_name',
                'phone',
                'telegram_contact',
                'email',
                'notes',
            ])->all();

            $recalculate = array_key_exists('items', $validated)
                || array_key_exists('discount', $validated)
                || array_key_exists('include_vat', $validated);

            if (array_key_exists('items', $validated)) {
                $quotation->items()->delete();
                $subtotal = 0.0;
                $prepared = [];
                foreach ($validated['items'] as $row) {
                    $qty = (int) $row['quantity'];
                    $price = round((float) $row['unit_price'], 2);
                    $lineTotal = round($qty * $price, 2);
                    $subtotal += $lineTotal;
                    $product = Product::where('part_number', $row['part_number'])->first();
                    $prepared[] = [
                        'product_id' => $product?->id,
                        'part_number' => $row['part_number'],
                        'description' => $row['description'],
                        'brand' => $row['brand'] ?? $product?->brand_name ?? 'PLANEC',
                        'unit' => $row['unit'] ?? $product?->unit ?? 'pcs',
                        'quantity' => $qty,
                        'unit_price' => $price,
                        'line_total' => $lineTotal,
                        'image_url' => $product?->image_url,
                    ];
                }
                $quotation->items()->createMany($prepared);
                $updateData['subtotal'] = round($subtotal, 2);
            }

            if ($recalculate) {
                $subtotal = (float) ($updateData['subtotal'] ?? $quotation->subtotal);
                $discount = array_key_exists('discount', $validated)
                    ? round((float) $validated['discount'], 2)
                    : (float) $quotation->discount;
                $includeVat = array_key_exists('include_vat', $validated)
                    ? (bool) $validated['include_vat']
                    : ((float) $quotation->vat_amount > 0);
                $net = max(0, $subtotal - $discount);
                $vat = $includeVat ? round($net * 0.10, 2) : 0.0;
                $updateData['discount'] = $discount;
                $updateData['vat_amount'] = $vat;
                $updateData['total'] = round($net + $vat, 2);
            }

            if (!empty($updateData)) {
                $quotation->update($updateData);
            }

            if (!empty($validated['create_order']) && !$quotation->order) {
                $createdOrder = Order::create([
                    'order_number' => 'PLO-' . now()->format('Ymd') . '-' . $quotation->id,
                    'quotation_id' => $quotation->id,
                    'user_id' => $quotation->user_id,
                    'status' => 'Confirmed',
                    'payment_status' => $quotation->payment_status,
                    'total_amount' => $quotation->total,
                    'delivery_address' => $quotation->address,
                    'notes' => $quotation->notes,
                ]);
            }
        });

        $quotation->refresh()->load(['items', 'order']);

        $shouldNotify = $validated['notify_telegram'] ?? true;
        $tgResult = null;
        if ($shouldNotify) {
            if ($createdOrder !== null) {
                $tgResult = $this->telegramNotifier->notifyOrder($createdOrder, $quotation);
            } else {
                $actor = $request->user()?->name ?: 'PLANEC Staff';
                $tgResult = $this->telegramNotifier->notifyStatusUpdate(
                    $quotation,
                    $previousStatus,
                    $actor,
                    $validated['notification_note'] ?? null
                );
            }
        }

        return response()->json([
            'data' => $quotation->fresh(['items', 'order']),
            'telegram' => $tgResult ? [
                'sent' => (bool) ($tgResult['sent'] ?? false),
                'queued' => (bool) ($tgResult['queued'] ?? false),
            ] : null,
        ]);
    }

    public function retryTelegram(Request $request, string $id)
    {
        if (!in_array($request->user()?->role, ['admin', 'sales', 'accountant'], true)) {
            abort(403, 'Staff authorization required.');
        }

        $quotation = Quotation::with(['items', 'order', 'user'])
            ->where('quotation_number', $id)
            ->orWhere('id', is_numeric($id) ? (int) $id : 0)
            ->firstOrFail();

        $actor = $request->user()?->name ?: 'PLANEC Staff';
        $tgResult = $this->telegramNotifier->notifyQuotation($quotation, $actor, true, true);

        return response()->json([
            'data' => $quotation->fresh(['items', 'order']),
            'telegram' => [
                'sent' => (bool) ($tgResult['sent'] ?? false),
                'customer_type' => $tgResult['customer_type'] ?? null,
                'destinations' => $tgResult['destinations'] ?? [],
            ],
        ]);
    }

    public function requestVat(Request $request, string $id)
    {
        $authUser = $request->user('sanctum') ?? $request->user();
        $isStaff = $authUser && in_array($authUser->role, ['admin', 'sales', 'accountant'], true);

        // Unauthenticated guests must reference an exact quotation number (never sequential numeric IDs)
        $query = Quotation::with(['items', 'order']);
        if ($authUser) {
            $query->where('quotation_number', $id)
                ->orWhere('id', is_numeric($id) ? (int) $id : 0);
        } else {
            if (is_numeric($id)) {
                abort(403, 'Authentication or exact quotation reference is required.');
            }
            $query->where('quotation_number', $id);
        }
        $quotation = $query->firstOrFail();

        // Quotations belonging to a registered account require authentication as the owner or staff
        if ($quotation->user_id !== null) {
            if (! $authUser) {
                abort(403, 'Please sign in to request VAT for this quotation.');
            }
            if (! $isStaff && (int) $quotation->user_id !== (int) $authUser->id) {
                abort(403, 'Unauthorized to request VAT for this quotation.');
            }
        }

        $validated = $request->validate([
            'vat_tin' => ['nullable', 'string', 'max:80'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $vatTin = trim((string) ($validated['vat_tin'] ?? ''));
        $vatNote = trim((string) ($validated['note'] ?? ''));
        $tag = '[VAT 10% REQUESTED BY CUSTOMER' . ($vatTin !== '' ? " · TIN: {$vatTin}" : '') . ']'
            . ($vatNote !== '' ? " {$vatNote}" : '');

        $existingNotes = trim((string) ($quotation->notes ?? ''));
        if (!str_contains($existingNotes, '[VAT 10% REQUESTED BY CUSTOMER')) {
            $quotation->notes = $existingNotes !== '' ? "{$existingNotes}\n{$tag}" : $tag;
            $quotation->save();
        }

        $freshQuotation = $quotation->fresh(['items', 'order']);
        $tgResult = $this->telegramNotifier->notifyStatusUpdate(
            $freshQuotation,
            $freshQuotation->status,
            $freshQuotation->customer_name ?: 'Customer',
            $tag
        );

        // Return full quotation only to authenticated owner/staff; return minimal non-PII confirmation for guests
        $responseData = $authUser
            ? $freshQuotation
            : [
                'id' => $freshQuotation->id,
                'quotation_number' => $freshQuotation->quotation_number,
                'status' => $freshQuotation->status,
                'vat_requested' => true,
            ];

        return response()->json([
            'success' => true,
            'data' => $responseData,
            'telegram' => [
                'sent' => (bool) ($tgResult['sent'] ?? false),
                'queued' => (bool) ($tgResult['queued'] ?? false),
            ],
        ]);
    }

    public function destroy(Request $request, string $id)
    {
        if (!in_array($request->user()?->role, ['admin', 'sales', 'accountant'], true)) {
            abort(403, 'Staff authorization required.');
        }

        $quotation = Quotation::where('quotation_number', $id)
            ->orWhere('id', is_numeric($id) ? (int) $id : 0)
            ->firstOrFail();

        $quotation->delete();

        return response()->json(['success' => true]);
    }

    public function resetAll(Request $request)
    {
        if ($request->user()?->role !== 'admin') {
            abort(403, 'Administrator authorization required to reset quotations.');
        }

        $deleted = DB::transaction(function () {
            $count = Quotation::count();
            Order::query()->delete();
            Quotation::query()->delete();
            return $count;
        });

        return response()->json([
            'success' => true,
            'deleted_count' => $deleted,
        ]);
    }
}
