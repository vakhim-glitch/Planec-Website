<?php

namespace App\Http\Controllers;

use App\Models\ContactInquiry;
use App\Services\TelegramNotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;

class InquiryController extends Controller
{
    private const ALLOWED_INQUIRY_TYPES = [
        'General Inquiry',
        'Product Inquiry',
        'Request a Quotation',
        'Technical Information',
        'Business Partnership',
        'Project Consultation',
        'Other',
    ];

    private const ALLOWED_STATUSES = [
        'New',
        'In Progress',
        'Replied',
        'Closed',
    ];

    public function __construct(private readonly TelegramNotificationService $telegram)
    {
    }

    private function authorizeStaff(Request $request): void
    {
        if (!in_array($request->user()?->role, ['admin', 'sales'], true)) {
            abort(403, 'Staff authorization required to access customer inquiries.');
        }
    }

    public function storeContactInquiry(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'min:2', 'max:150'],
            'company_name' => ['nullable', 'string', 'max:180'],
            'email' => ['required', 'email', 'max:190'],
            'phone' => ['nullable', 'string', 'max:60', 'regex:/^[0-9+\-\s().]{6,40}$/'],
            'subject' => ['required', 'string', 'min:3', 'max:200'],
            'inquiry_type' => ['required', 'string', Rule::in(self::ALLOWED_INQUIRY_TYPES)],
            'related_part_number' => ['nullable', 'string', 'max:120'],
            'message' => ['required', 'string', 'min:10', 'max:4000'],
        ]);

        $fingerprint = hash('sha256', strtolower(trim($validated['email'])) . '|' . strtolower(trim($validated['subject'])) . '|' . strtolower(trim($validated['message'])));

        if (Schema::hasTable('contact_inquiries')) {
            $recentDuplicate = ContactInquiry::query()
                ->where('submission_fingerprint', $fingerprint)
                ->where('created_at', '>=', now()->subMinutes(2))
                ->first();

            if ($recentDuplicate) {
                return response()->json([
                    'status' => 'duplicate',
                    'message' => 'This inquiry was already received moments ago. Our team has your reference code.',
                    'data' => [
                        'id' => $recentDuplicate->id,
                        'reference_code' => $recentDuplicate->reference_code,
                        'submitted_at' => $recentDuplicate->submitted_at,
                    ],
                ], 200);
            }
        }

        $referenceCode = 'INQ-' . now()->format('Ymd') . '-' . strtoupper(substr(bin2hex(random_bytes(3)), 0, 5));
        $inquiry = null;

        if (Schema::hasTable('contact_inquiries')) {
            $inquiry = ContactInquiry::create([
                'reference_code' => $referenceCode,
                'full_name' => trim($validated['full_name']),
                'company_name' => isset($validated['company_name']) && trim($validated['company_name']) !== '' ? trim($validated['company_name']) : null,
                'email' => trim($validated['email']),
                'phone' => isset($validated['phone']) && trim($validated['phone']) !== '' ? trim($validated['phone']) : null,
                'subject' => trim($validated['subject']),
                'inquiry_type' => $validated['inquiry_type'],
                'related_part_number' => isset($validated['related_part_number']) && trim($validated['related_part_number']) !== '' ? trim($validated['related_part_number']) : null,
                'message' => trim($validated['message']),
                'status' => 'New',
                'submission_fingerprint' => $fingerprint,
                'submitted_at' => now(),
            ]);
        }

        $textLines = [
            '<b>PLANEC CO., LTD — CLIENT INQUIRY (' . e($referenceCode) . ')</b>',
            '<b>Type:</b> ' . e($validated['inquiry_type']),
            '<b>From:</b> ' . e($validated['full_name']) . (!empty($validated['company_name']) ? ' (' . e($validated['company_name']) . ')' : ''),
            '<b>Email:</b> ' . e($validated['email']),
            '<b>Phone:</b> ' . e($validated['phone'] ?: 'N/A'),
            '<b>Subject:</b> ' . e($validated['subject']),
        ];
        if (!empty($validated['related_part_number'])) {
            $textLines[] = '<b>Related Product / SKU:</b> ' . e($validated['related_part_number']);
        }
        $textLines[] = '';
        $textLines[] = e($validated['message']);

        $tg = $this->telegram->sendCustomMessage(implode("\n", $textLines));

        $salesEmail = trim((string) env('MAIL_SALES_TO', 'sales@planec.com.kh')) ?: 'sales@planec.com.kh';
        $telegramDirectUrl = trim((string) env('TELEGRAM_DIRECT_URL', 'https://t.me/Vaakhimm')) ?: 'https://t.me/Vaakhimm';
        $mailSent = false;
        try {
            $plainBody = implode("\n", [
                'PLANEC CO., LTD — CLIENT INQUIRY (' . $referenceCode . ')',
                'Type: ' . $validated['inquiry_type'],
                'From: ' . $validated['full_name'] . (!empty($validated['company_name']) ? ' (' . $validated['company_name'] . ')' : ''),
                'Email: ' . $validated['email'],
                'Phone: ' . ($validated['phone'] ?: 'N/A'),
                'Subject: ' . $validated['subject'],
                ...(!empty($validated['related_part_number']) ? ['Related Product / SKU: ' . $validated['related_part_number']] : []),
                '',
                $validated['message'],
            ]);
            Mail::raw($plainBody, function ($message) use ($salesEmail, $referenceCode, $validated) {
                $message->to($salesEmail)
                    ->replyTo($validated['email'], $validated['full_name'])
                    ->subject('[PLANEC Inquiry ' . $referenceCode . '] ' . $validated['subject']);
            });
            $mailSent = true;
        } catch (\Throwable $e) {
            Log::warning('PLANEC inquiry email dispatch skipped/failed: ' . $e->getMessage());
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Thank you. Your inquiry has been received by PLANEC and logged for our team.',
            'data' => [
                'id' => $inquiry?->id,
                'reference_code' => $referenceCode,
                'status' => 'New',
                'submitted_at' => $inquiry?->submitted_at ?? now()->toIso8601String(),
            ],
            'telegram' => $tg,
            'dispatch' => [
                'gmail_to' => $salesEmail,
                'mail_sent' => $mailSent,
                'telegram_url' => $telegramDirectUrl,
            ],
        ], 201);
    }

    public function contact(Request $request): JsonResponse
    {
        $normalized = $request->all();
        if (!isset($normalized['full_name']) && isset($normalized['name'])) {
            $normalized['full_name'] = $normalized['name'];
        }
        if (empty($normalized['subject'])) {
            $normalized['subject'] = 'General Engineering Inquiry';
        }
        if (empty($normalized['inquiry_type']) || !in_array($normalized['inquiry_type'], self::ALLOWED_INQUIRY_TYPES, true)) {
            $normalized['inquiry_type'] = 'General Inquiry';
        }

        $request->replace($normalized);
        return $this->storeContactInquiry($request);
    }

    public function adminIndex(Request $request): JsonResponse
    {
        $this->authorizeStaff($request);

        $status = trim((string) $request->query('status', ''));
        $inquiryType = trim((string) $request->query('inquiry_type', ''));
        $search = trim((string) $request->query('q', ''));
        $perPage = min(max((int) $request->query('per_page', 50), 1), 100);

        $query = ContactInquiry::query()->orderByDesc('submitted_at')->orderByDesc('id');

        if ($status !== '' && $status !== 'All' && in_array($status, self::ALLOWED_STATUSES, true)) {
            $query->where('status', $status);
        }

        if ($inquiryType !== '' && $inquiryType !== 'All' && in_array($inquiryType, self::ALLOWED_INQUIRY_TYPES, true)) {
            $query->where('inquiry_type', $inquiryType);
        }

        if ($search !== '') {
            $like = '%' . str_replace(['%', '_'], ['\\%', '\\_'], $search) . '%';
            $query->where(function ($q) use ($like) {
                $q->where('full_name', 'like', $like)
                    ->orWhere('company_name', 'like', $like)
                    ->orWhere('email', 'like', $like)
                    ->orWhere('subject', 'like', $like)
                    ->orWhere('reference_code', 'like', $like)
                    ->orWhere('related_part_number', 'like', $like);
            });
        }

        $paginated = $query->paginate($perPage);

        return response()->json([
            'status' => 'success',
            'data' => $paginated->items(),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
        ]);
    }

    public function adminShow(Request $request, ContactInquiry $contactInquiry): JsonResponse
    {
        $this->authorizeStaff($request);

        return response()->json([
            'status' => 'success',
            'data' => $contactInquiry,
        ]);
    }

    public function adminUpdate(Request $request, ContactInquiry $contactInquiry): JsonResponse
    {
        $this->authorizeStaff($request);

        $validated = $request->validate([
            'status' => ['sometimes', 'string', Rule::in(self::ALLOWED_STATUSES)],
            'internal_notes' => ['nullable', 'string', 'max:3000'],
        ]);

        $contactInquiry->update($validated);

        return response()->json([
            'status' => 'success',
            'data' => $contactInquiry->fresh(),
        ]);
    }

    public function partnerApply(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'companyName' => ['required', 'string', 'max:180'],
            'contactPerson' => ['required', 'string', 'max:150'],
            'phone' => ['required', 'string', 'max:60'],
            'email' => ['required', 'email', 'max:190'],
            'brands' => ['nullable', 'array'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $brandsText = !empty($validated['brands']) ? implode(', ', $validated['brands']) : 'General Portfolio';

        $text = implode("\n", [
            '<b>PLANEC CO., LTD — NEW PARTNER APPLICATION</b>',
            '<b>Company:</b> ' . e($validated['companyName']),
            '<b>Contact:</b> ' . e($validated['contactPerson']),
            '<b>Phone / Telegram:</b> ' . e($validated['phone']),
            '<b>Email:</b> ' . e($validated['email']),
            '<b>Brands of Interest:</b> ' . e($brandsText),
            '<b>Notes:</b> ' . e($validated['notes'] ?: '—'),
        ]);

        $tg = $this->telegram->sendCustomMessage($text);

        return response()->json([
            'status' => 'success',
            'message' => 'Partnership application submitted to PLANEC channel desk.',
            'telegram' => $tg,
        ], 201);
    }

    public function telegramStatus(Request $request): JsonResponse
    {
        if (strtolower((string) ($request->user()?->role ?? '')) !== 'admin') {
            abort(403, 'Administrator authorization required.');
        }

        return response()->json([
            'status' => 'success',
            'data' => $this->telegram->getStatus(),
        ]);
    }

    public function telegramTest(Request $request): JsonResponse
    {
        if (strtolower((string) ($request->user()?->role ?? '')) !== 'admin') {
            abort(403, 'Administrator authorization required.');
        }

        $sender = $request->user()?->name ?: 'Admin';
        $res = $this->telegram->sendCustomMessage(
            "<b>PLANEC CO., LTD — TELEGRAM TEST ALERT</b>\nTriggered by: " . e($sender) . "\nTimestamp: " . now()->toDateTimeString()
        );

        return response()->json([
            'status' => ($res['sent'] ?? false) ? 'success' : 'error',
            'telegram' => $res,
        ]);
    }
}
