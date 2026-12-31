<?php

namespace App\Services\Telegram;

use App\Models\Order;
use App\Models\Product;
use App\Models\Quotation;

class TelegramMessageFormatter
{
    public function escape(?string $value, string $fallback = 'N/A'): string
    {
        $trimmed = trim((string) ($value ?? ''));
        if ($trimmed === '') {
            return htmlspecialchars($fallback, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        }

        return htmlspecialchars($trimmed, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }

    public function formatAccountTypeLabel(string $customerType): string
    {
        return match (strtolower(trim($customerType))) {
            TelegramRoutingService::CUSTOMER_RESELLER => 'Reseller (Partner Account)',
            TelegramRoutingService::CUSTOMER_NUSER => 'End User (Standard Customer)',
            default => 'Guest / Unverified (Internal Only)',
        };
    }

    public function formatDestinationLabel(?string $destination): string
    {
        return match (strtolower(trim((string) ($destination ?? '')))) {
            'internal' => 'PLANEC | Internal Sales & Orders',
            'reseller' => 'PLANEC Reseller Group',
            'nuser' => 'PLANEC End User Group',
            default => 'PLANEC Telegram Gateway',
        };
    }

    public function formatOrderMessage(
        Quotation $quotation,
        ?Order $order = null,
        string $customerType = TelegramRoutingService::CUSTOMER_NUSER,
        ?string $destination = null
    ): string {
        $quotation->loadMissing(['items', 'user']);

        $orderNumber = $order?->order_number ?: $quotation->quotation_number;
        $timestamp = ($order?->created_at ?? $quotation->created_at ?? now())->format('Y-m-d H:i:s');
        $status = $order?->status ?: ($quotation->status ?: 'Pending');
        $deliveryAddress = $order?->delivery_address ?: $quotation->address;
        $notes = $order?->notes ?: $quotation->notes;

        $lines = [
            '🛒 <b>NEW PLANEC ORDER</b>',
            '━━━━━━━━━━━━━━━━━━━━',
            '<b>Order Information</b>',
            '• <b>Order No:</b> <code>' . $this->escape($orderNumber) . '</code>',
        ];

        if ($order && $quotation->quotation_number && $quotation->quotation_number !== $order->order_number) {
            $lines[] = '• <b>Quotation Ref:</b> <code>' . $this->escape($quotation->quotation_number) . '</code>';
        }

        $lines[] = '• <b>Date &amp; Time:</b> ' . $this->escape($timestamp);
        $lines[] = '• <b>Order Status:</b> ' . $this->escape($status);
        $lines[] = '• <b>Payment Status:</b> ' . $this->escape($quotation->payment_status ?: 'Unpaid');

        $lines = array_merge($lines, $this->buildCustomerSection($quotation, $customerType, $deliveryAddress));
        $lines = array_merge($lines, $this->buildItemsSection($quotation));
        $lines = array_merge($lines, $this->buildTotalsSection($quotation, $order?->total_amount));

        if (trim((string) ($notes ?? '')) !== '') {
            $lines[] = '';
            $lines[] = '<b>Notes</b>';
            $lines[] = $this->escape($notes);
        }

        if ($destination !== null) {
            $lines[] = '';
            $lines[] = '<i>Channel: ' . $this->escape($this->formatDestinationLabel($destination)) . '</i>';
        }

        return implode("\n", $lines);
    }

    public function formatQuotationMessage(
        Quotation $quotation,
        string $customerType = TelegramRoutingService::CUSTOMER_NUSER,
        ?string $destination = null,
        ?string $actorName = null,
        bool $isResend = false
    ): string {
        $quotation->loadMissing(['items', 'user']);

        $timestamp = ($quotation->created_at ?? now())->format('Y-m-d H:i:s');
        $header = $isResend
            ? '📋 <b>PLANEC QUOTATION REQUEST (RESENT)</b>'
            : '📋 <b>NEW PLANEC QUOTATION REQUEST</b>';

        $lines = [
            $header,
            '━━━━━━━━━━━━━━━━━━━━',
            '<b>Quotation Information</b>',
            '• <b>Quotation No:</b> <code>' . $this->escape($quotation->quotation_number) . '</code>',
            '• <b>Date &amp; Time:</b> ' . $this->escape($timestamp),
            '• <b>Status:</b> ' . $this->escape($quotation->status ?: 'Pending'),
            '• <b>Payment Status:</b> ' . $this->escape($quotation->payment_status ?: 'Unpaid'),
        ];

        if ($actorName !== null && trim($actorName) !== '') {
            $lines[] = '• <b>Triggered By:</b> ' . $this->escape($actorName);
        }

        $lines = array_merge($lines, $this->buildCustomerSection($quotation, $customerType, $quotation->address));
        $lines = array_merge($lines, $this->buildItemsSection($quotation));
        $lines = array_merge($lines, $this->buildTotalsSection($quotation));

        if (trim((string) ($quotation->notes ?? '')) !== '') {
            $lines[] = '';
            $lines[] = '<b>Notes</b>';
            $lines[] = $this->escape($quotation->notes);
        }

        if ($destination !== null) {
            $lines[] = '';
            $lines[] = '<i>Channel: ' . $this->escape($this->formatDestinationLabel($destination)) . '</i>';
        }

        return implode("\n", $lines);
    }

    public function formatStatusUpdateMessage(
        Quotation $quotation,
        ?string $previousStatus = null,
        ?string $actorName = null,
        ?string $note = null,
        string $customerType = TelegramRoutingService::CUSTOMER_NUSER
    ): string {
        $quotation->loadMissing(['items', 'user']);

        $statusChange = ($previousStatus && $previousStatus !== $quotation->status)
            ? $this->escape($previousStatus) . ' → <b>' . $this->escape($quotation->status) . '</b>'
            : '<b>' . $this->escape($quotation->status) . '</b>';

        $lines = [
            '🔔 <b>PLANEC ORDER / QUOTATION UPDATE</b>',
            '━━━━━━━━━━━━━━━━━━━━',
            '• <b>Reference No:</b> <code>' . $this->escape($quotation->quotation_number) . '</code>',
            '• <b>Account Type:</b> ' . $this->escape($this->formatAccountTypeLabel($customerType)),
            '• <b>Status:</b> ' . $statusChange,
            '• <b>Payment:</b> ' . $this->escape($quotation->payment_status ?: 'Unpaid'),
            '• <b>Customer:</b> ' . $this->escape($quotation->customer_name)
                . (!empty($quotation->company_name) ? ' (' . $this->escape($quotation->company_name) . ')' : ''),
            '• <b>Phone / Telegram:</b> ' . $this->escape($quotation->telegram_contact ?: $quotation->phone),
            '• <b>Line Items:</b> ' . $quotation->items->count() . ' SKU(s)',
            '• <b>Grand Total:</b> <b>$' . number_format((float) $quotation->total, 2) . '</b>',
        ];

        if ((float) $quotation->discount > 0) {
            $lines[] = '• <b>Discount:</b> -$' . number_format((float) $quotation->discount, 2);
        }

        if ($actorName !== null && trim($actorName) !== '') {
            $lines[] = '• <b>Updated By:</b> ' . $this->escape($actorName);
        }

        if ($note !== null && trim($note) !== '') {
            $lines[] = '• <b>Note:</b> ' . $this->escape($note);
        }

        return implode("\n", $lines);
    }

    public function formatTestMessage(string $destination, string $groupName, string $triggeredBy): string
    {
        return implode("\n", [
            '✅ <b>PLANEC TELEGRAM DIAGNOSTIC TEST</b>',
            '━━━━━━━━━━━━━━━━━━━━',
            '• <b>Destination Key:</b> <code>' . $this->escape($destination) . '</code>',
            '• <b>Target Group:</b> ' . $this->escape($groupName),
            '• <b>Triggered By:</b> ' . $this->escape($triggeredBy),
            '• <b>Timestamp:</b> ' . $this->escape(now()->format('Y-m-d H:i:s')),
            '',
            'If you can read this message, PLANEC_Bot (@PLANEC_Cambodia_Bot) is connected and authorized to post in this group.',
        ]);
    }

    /**
     * @return array<int, string>
     */
    private function buildCustomerSection(Quotation $quotation, string $customerType, ?string $address): array
    {
        $lines = [
            '',
            '<b>Customer Information</b>',
            '• <b>Account Type:</b> ' . $this->escape($this->formatAccountTypeLabel($customerType)),
            '• <b>Full Name:</b> ' . $this->escape($quotation->customer_name),
            '• <b>Company:</b> ' . $this->escape($quotation->company_name, 'End User / Individual'),
            '• <b>Phone:</b> ' . $this->escape($quotation->phone),
        ];

        if (!empty($quotation->telegram_contact) && $quotation->telegram_contact !== $quotation->phone) {
            $lines[] = '• <b>Telegram:</b> ' . $this->escape($quotation->telegram_contact);
        }

        $lines[] = '• <b>Email:</b> ' . $this->escape($quotation->email, 'Not provided');
        $lines[] = '• <b>Delivery Address:</b> ' . $this->escape($address, 'Not provided');

        return $lines;
    }

    /**
     * @return array<int, string>
     */
    private function buildItemsSection(Quotation $quotation): array
    {
        $lines = [
            '',
            '<b>Items Summary (' . $quotation->items->count() . ' SKU)</b>',
        ];

        foreach ($quotation->items as $idx => $item) {
            $brand = trim((string) ($item->brand ?? ''));
            $brandSuffix = $brand !== '' ? ' [' . $this->escape($brand) . ']' : '';
            $unit = trim((string) ($item->unit ?? 'pcs')) ?: 'pcs';

            $lines[] = sprintf(
                '%d. <b>%s</b>%s' . "\n" . '   %s' . "\n" . '   Qty: %d %s × $%s = <b>$%s</b>',
                $idx + 1,
                $this->escape($item->part_number),
                $brandSuffix,
                $this->escape($item->description),
                (int) $item->quantity,
                $this->escape($unit),
                number_format((float) $item->unit_price, 2),
                number_format((float) $item->line_total, 2)
            );
        }

        return $lines;
    }

    /**
     * @return array<int, string>
     */
    private function buildTotalsSection(Quotation $quotation, ?float $overrideGrandTotal = null): array
    {
        $grandTotal = $overrideGrandTotal !== null ? $overrideGrandTotal : (float) $quotation->total;

        $lines = [
            '',
            '<b>Totals</b>',
            '• <b>Subtotal:</b> $' . number_format((float) $quotation->subtotal, 2),
        ];

        if ((float) $quotation->discount > 0) {
            $lines[] = '• <b>Discount:</b> -$' . number_format((float) $quotation->discount, 2);
        }

        if ((float) $quotation->vat_amount > 0) {
            $lines[] = '• <b>VAT (10%):</b> $' . number_format((float) $quotation->vat_amount, 2);
        }

        $lines[] = '• <b>Grand Total:</b> <b>$' . number_format($grandTotal, 2) . '</b>';

        return $lines;
    }

    public function buildShortOrderCaption(Quotation $quotation, ?string $reference = null, ?float $totalOverride = null): string
    {
        $reference = trim((string) ($reference ?: $quotation->quotation_number));
        $total = $totalOverride !== null ? $totalOverride : (float) $quotation->total;

        return implode("\n", [
            '🛒 <b>NEW PLANEC ORDER / QUOTATION</b>',
            '• <b>Ref:</b> <code>' . $this->escape($reference) . '</code>',
            '• <b>Customer:</b> ' . $this->escape($quotation->customer_name)
                . (!empty($quotation->company_name) ? ' (' . $this->escape($quotation->company_name) . ')' : ''),
            '• <b>Phone/Telegram:</b> ' . $this->escape($quotation->telegram_contact ?: $quotation->phone),
            '• <b>Items:</b> ' . $quotation->items->count() . ' SKU(s)',
            '• <b>Grand Total:</b> <b>$' . number_format($total, 2) . '</b>',
            '',
            '<i>Full itemized order details follow.</i>',
        ]);
    }

    /**
     * Resolve primary product image paths for the submitted quotation/order items.
     * Checks explicit item image URLs first, then falls back to catalog product images.
     *
     * @param  array<int, array<string, mixed>>  $rawItems
     * @return array<int, string>
     */
    public function resolveOrderImagePaths(?Quotation $quotation = null, array $rawItems = []): array
    {
        $candidates = [];
        $partNumbers = [];

        if ($quotation !== null) {
            $quotation->loadMissing('items');
            foreach ($quotation->items as $item) {
                $imageUrl = trim((string) ($item->image_url ?? ''));
                if ($imageUrl !== '') {
                    $candidates[] = $imageUrl;
                }
                $pn = trim((string) ($item->part_number ?? ''));
                if ($pn !== '') {
                    $partNumbers[] = $pn;
                }
            }
        }

        foreach ($rawItems as $item) {
            if (!is_array($item)) continue;
            $imageUrl = trim((string) ($item['image_url'] ?? $item['imageUrl'] ?? ''));
            if ($imageUrl !== '') {
                $candidates[] = $imageUrl;
            }
            $pn = trim((string) ($item['part_number'] ?? $item['partNumber'] ?? ''));
            if ($pn !== '') {
                $partNumbers[] = $pn;
            }
        }

        foreach (array_values(array_unique($partNumbers)) as $pn) {
            $productImage = Product::where('part_number', $pn)->value('image_url');
            if (is_string($productImage) && trim($productImage) !== '') {
                $candidates[] = trim($productImage);
            }
        }

        $resolved = [];
        foreach ($candidates as $candidate) {
            $path = $this->resolveLocalImagePath($candidate);
            if ($path !== '' && !in_array($path, $resolved, true)) {
                $resolved[] = $path;
            }
            if (count($resolved) >= 3) {
                break;
            }
        }

        return $resolved;
    }

    public function resolveLocalImagePath(?string $imageUrl): string
    {
        $raw = trim((string) ($imageUrl ?? ''));
        if ($raw === '' || str_starts_with($raw, 'data:')) {
            return '';
        }

        $backendRoot = dirname(__DIR__, 3);
        $workspaceRoot = dirname($backendRoot);

        if (preg_match('/^https?:\/\//i', $raw)) {
            $path = parse_url($raw, PHP_URL_PATH);
            $raw = is_string($path) ? $path : '';
            if ($raw === '') {
                return '';
            }
        }

        $relative = ltrim($raw, '/');
        if (str_starts_with($relative, 'storage/')) {
            $relative = substr($relative, strlen('storage/'));
        } elseif (str_contains($relative, '/assets/')) {
            $relative = 'assets/' . substr($relative, strpos($relative, '/assets/') + strlen('/assets/'));
        }

        if ($relative === '' || str_contains($relative, '..')) {
            return '';
        }

        $bases = [
            $backendRoot . DIRECTORY_SEPARATOR . 'storage' . DIRECTORY_SEPARATOR . 'app' . DIRECTORY_SEPARATOR . 'public' . DIRECTORY_SEPARATOR,
            $workspaceRoot . DIRECTORY_SEPARATOR . 'Frontend' . DIRECTORY_SEPARATOR . 'public' . DIRECTORY_SEPARATOR,
            $backendRoot . DIRECTORY_SEPARATOR . 'public' . DIRECTORY_SEPARATOR,
        ];

        foreach ($bases as $base) {
            $full = $base . str_replace('/', DIRECTORY_SEPARATOR, $relative);
            if (is_file($full) && is_readable($full)) {
                return $full;
            }
        }

        return '';
    }
}
