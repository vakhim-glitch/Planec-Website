<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\TelegramNotificationLog;
use App\Models\User;
use App\Services\Telegram\TelegramBotService;
use App\Services\Telegram\TelegramMessageFormatter;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TelegramNotificationTest extends TestCase
{
    use RefreshDatabase;

    private const FAKE_TOKEN = '123456789:FAKE_TEST_TOKEN_DO_NOT_EXPOSURE_XYZ';
    private const INTERNAL_CHAT_ID = '-5391437207';
    private const RESELLER_CHAT_ID = '-1002003004001';
    private const NUSER_CHAT_ID = '-1002003004002';

    protected function setUp(): void
    {
        parent::setUp();

        Config::set('queue.default', 'sync');
        Config::set('services.telegram.enabled', true);
        Config::set('services.telegram.bot_token', self::FAKE_TOKEN);
        Config::set('services.telegram.bot_username', 'PLANEC_Cambodia_Bot');
        Config::set('services.telegram.groups.internal', self::INTERNAL_CHAT_ID);
        Config::set('services.telegram.groups.reseller', self::RESELLER_CHAT_ID);
        Config::set('services.telegram.groups.nuser', self::NUSER_CHAT_ID);
        Config::set('services.telegram.timeout', 10);
        Config::set('services.telegram.retry_times', 3);
        Config::set('services.telegram.retry_delay', 500);
    }

    private function createSampleProduct(): Product
    {
        return Product::create([
            'part_number' => 'PLC-CAT6A-305',
            'description' => 'Cat6A S/FTP Cable 305m Box',
            'category_name' => 'Structured Cabling',
            'brand_name' => 'Panduit',
            'unit' => 'box',
            'list_price' => 250.00,
            'reseller_price' => 200.00,
            'stock_qty' => 50,
            'moq' => 1,
        ]);
    }

    private function sampleOrderPayload(array $overrides = []): array
    {
        return array_merge([
            'customer_name' => 'Sok Dara',
            'company_name' => 'Cambodia Net Solutions',
            'phone' => '+855 12 888 999',
            'telegram_contact' => '@sokdara',
            'email' => 'dara@example.com',
            'address' => 'Phum Thmey, Sangkat Dangkao, Khan Dangkao, Phnom Penh, Cambodia',
            'notes' => 'Deliver before 4 PM',
            'include_vat' => true,
            'items' => [
                [
                    'part_number' => 'PLC-CAT6A-305',
                    'description' => 'Cat6A S/FTP Cable 305m Box',
                    'brand' => 'Panduit',
                    'unit' => 'box',
                    'quantity' => 2,
                    // Intentionally tampered client price — server must ignore and compute from DB
                    'unit_price' => 1.00,
                ],
            ],
        ], $overrides);
    }

    /**
     * Test 1: Reseller order notifies Internal and Reseller groups only (never N-user)
     * and enforces server-side reseller pricing.
     */
    public function test_reseller_order_notifies_internal_and_reseller_groups_only(): void
    {
        $this->createSampleProduct();
        $reseller = User::create([
            'name' => 'Partner Reseller',
            'email' => 'reseller@example.com',
            'password' => bcrypt('password123'),
            'role' => 'reseller',
            'is_reseller' => true,
        ]);

        Http::fake([
            'https://api.telegram.org/*' => Http::response([
                'ok' => true,
                'result' => ['message_id' => 701],
            ], 200),
        ]);

        Sanctum::actingAs($reseller);

        $response = $this->postJson('/api/quotations', $this->sampleOrderPayload());
        $response->assertCreated();

        // Verify server-side reseller pricing was enforced ($200 * 2 = $400 subtotal, +10% VAT = $440)
        $this->assertEquals(400.00, (float) $response->json('data.subtotal'));
        $this->assertEquals(440.00, (float) $response->json('data.total'));

        // Verify exactly 2 Telegram API calls: Internal + Reseller (NEVER N-user)
        Http::assertSentCount(2);
        Http::assertSent(fn ($req) => (string) $req['chat_id'] === self::INTERNAL_CHAT_ID);
        Http::assertSent(fn ($req) => (string) $req['chat_id'] === self::RESELLER_CHAT_ID);
        Http::assertNotSent(fn ($req) => (string) $req['chat_id'] === self::NUSER_CHAT_ID);

        $this->assertDatabaseHas('telegram_notification_logs', [
            'destination' => 'internal',
            'status' => 'sent',
        ]);
        $this->assertDatabaseHas('telegram_notification_logs', [
            'destination' => 'reseller',
            'status' => 'sent',
        ]);
        $this->assertDatabaseMissing('telegram_notification_logs', [
            'destination' => 'nuser',
        ]);
    }

    /**
     * Test 2: N-user order notifies Internal and N-user groups only (never Reseller)
     * and enforces server-side standard list pricing.
     */
    public function test_nuser_order_notifies_internal_and_nuser_groups_only(): void
    {
        $this->createSampleProduct();
        $customer = User::create([
            'name' => 'Normal Customer',
            'email' => 'customer@example.com',
            'password' => bcrypt('password123'),
            'role' => 'customer',
            'is_reseller' => false,
        ]);

        Http::fake([
            'https://api.telegram.org/*' => Http::response([
                'ok' => true,
                'result' => ['message_id' => 702],
            ], 200),
        ]);

        Sanctum::actingAs($customer);

        $response = $this->postJson('/api/quotations', $this->sampleOrderPayload());
        $response->assertCreated();

        // Verify server-side list pricing ($250 * 2 = $500 subtotal, +10% VAT = $550)
        $this->assertEquals(500.00, (float) $response->json('data.subtotal'));
        $this->assertEquals(550.00, (float) $response->json('data.total'));

        Http::assertSentCount(2);
        Http::assertSent(fn ($req) => (string) $req['chat_id'] === self::INTERNAL_CHAT_ID);
        Http::assertSent(fn ($req) => (string) $req['chat_id'] === self::NUSER_CHAT_ID);
        Http::assertNotSent(fn ($req) => (string) $req['chat_id'] === self::RESELLER_CHAT_ID);
    }

    /**
     * Test 3: Internal group receives every order across all customer types.
     */
    public function test_internal_group_receives_every_order(): void
    {
        $this->createSampleProduct();
        $reseller = User::create([
            'name' => 'Reseller One',
            'email' => 'r1@example.com',
            'password' => bcrypt('password123'),
            'role' => 'reseller',
            'is_reseller' => true,
        ]);
        $customer = User::create([
            'name' => 'Customer One',
            'email' => 'c1@example.com',
            'password' => bcrypt('password123'),
            'role' => 'customer',
            'is_reseller' => false,
        ]);

        Http::fake([
            'https://api.telegram.org/*' => Http::response([
                'ok' => true,
                'result' => ['message_id' => 703],
            ], 200),
        ]);

        Sanctum::actingAs($reseller);
        $this->postJson('/api/quotations', $this->sampleOrderPayload(['idempotency_key' => 'key-reseller-1']))->assertCreated();

        Sanctum::actingAs($customer);
        $this->postJson('/api/quotations', $this->sampleOrderPayload(['idempotency_key' => 'key-nuser-1']))->assertCreated();

        $this->assertEquals(2, TelegramNotificationLog::where('destination', 'internal')->where('status', 'sent')->count());
    }

    /**
     * Test 4: Unknown / unauthenticated guest customer type notifies Internal group only and logs routing issue.
     */
    public function test_unknown_guest_customer_notifies_internal_group_only_and_logs_warning(): void
    {
        $this->createSampleProduct();

        Log::shouldReceive('warning')
            ->once()
            ->withArgs(fn ($msg) => str_contains($msg, 'guest or unverified customer'));

        Http::fake([
            'https://api.telegram.org/*' => Http::response([
                'ok' => true,
                'result' => ['message_id' => 704],
            ], 200),
        ]);

        $response = $this->postJson('/api/quotations', $this->sampleOrderPayload());
        $response->assertCreated();

        Http::assertSentCount(1);
        Http::assertSent(fn ($req) => (string) $req['chat_id'] === self::INTERNAL_CHAT_ID);
        Http::assertNotSent(fn ($req) => (string) $req['chat_id'] === self::RESELLER_CHAT_ID);
        Http::assertNotSent(fn ($req) => (string) $req['chat_id'] === self::NUSER_CHAT_ID);
    }

    /**
     * Test 5: Duplicate order submission with the same idempotency_key does not trigger duplicate Telegram messages.
     */
    public function test_duplicate_order_does_not_trigger_duplicate_telegram_messages(): void
    {
        $this->createSampleProduct();
        $customer = User::create([
            'name' => 'Repeat Clicker',
            'email' => 'repeat@example.com',
            'password' => bcrypt('password123'),
            'role' => 'customer',
            'is_reseller' => false,
        ]);

        Http::fake([
            'https://api.telegram.org/*' => Http::response([
                'ok' => true,
                'result' => ['message_id' => 705],
            ], 200),
        ]);

        Sanctum::actingAs($customer);
        $payload = $this->sampleOrderPayload(['idempotency_key' => 'checkout-idem-001']);

        $first = $this->postJson('/api/quotations', $payload);
        $first->assertCreated();

        $second = $this->postJson('/api/quotations', $payload);
        $second->assertOk();
        $this->assertTrue((bool) $second->json('duplicate'));
        $this->assertEquals($first->json('data.id'), $second->json('data.id'));

        // Still only 2 messages sent total (Internal + N-user from first submission only)
        Http::assertSentCount(2);
    }

    /**
     * Test 6: Failed Telegram API call does NOT fail or roll back the customer order.
     */
    public function test_failed_telegram_api_call_does_not_fail_order_creation(): void
    {
        $this->createSampleProduct();
        $customer = User::create([
            'name' => 'Order Safe User',
            'email' => 'safe@example.com',
            'password' => bcrypt('password123'),
            'role' => 'customer',
            'is_reseller' => false,
        ]);

        Http::fake([
            'https://api.telegram.org/*' => Http::response([
                'ok' => false,
                'error_code' => 500,
                'description' => 'Internal Telegram outage',
            ], 500),
        ]);

        Sanctum::actingAs($customer);

        $response = $this->postJson('/api/quotations', $this->sampleOrderPayload());
        $response->assertCreated();

        $this->assertDatabaseHas('quotations', [
            'quotation_number' => $response->json('data.quotation_number'),
        ]);
        $this->assertDatabaseHas('telegram_notification_logs', [
            'order_number' => $response->json('data.quotation_number'),
            'destination' => 'internal',
            'status' => 'failed',
        ]);
    }

    /**
     * Test 7: Invalid bot token (401) is logged safely without exposing the bot token anywhere.
     */
    public function test_invalid_bot_token_is_logged_safely_without_token_exposure(): void
    {
        $this->createSampleProduct();
        $customer = User::create([
            'name' => 'Token Test User',
            'email' => 'token@example.com',
            'password' => bcrypt('password123'),
            'role' => 'customer',
            'is_reseller' => false,
        ]);

        Http::fake([
            'https://api.telegram.org/*' => Http::response([
                'ok' => false,
                'error_code' => 401,
                'description' => 'Unauthorized for bot' . self::FAKE_TOKEN,
            ], 401),
        ]);

        Sanctum::actingAs($customer);
        $response = $this->postJson('/api/quotations', $this->sampleOrderPayload());
        $response->assertCreated();

        $this->assertStringNotContainsString(self::FAKE_TOKEN, $response->getContent());

        $log = TelegramNotificationLog::first();
        $this->assertNotNull($log);
        $this->assertEquals('failed', $log->status);
        $this->assertStringNotContainsString(self::FAKE_TOKEN, (string) $log->error_message);
    }

    /**
     * Test 8: Missing Reseller or N-user group ID logs clear configuration error while Internal still succeeds.
     */
    public function test_missing_reseller_group_id_logs_configuration_error_without_blocking_internal(): void
    {
        Config::set('services.telegram.groups.reseller', '');
        $this->createSampleProduct();

        $reseller = User::create([
            'name' => 'Reseller Missing Group',
            'email' => 'reseller-nogroup@example.com',
            'password' => bcrypt('password123'),
            'role' => 'reseller',
            'is_reseller' => true,
        ]);

        Http::fake([
            'https://api.telegram.org/*' => Http::response([
                'ok' => true,
                'result' => ['message_id' => 708],
            ], 200),
        ]);

        Sanctum::actingAs($reseller);
        $response = $this->postJson('/api/quotations', $this->sampleOrderPayload());
        $response->assertCreated();

        // Internal succeeded
        $this->assertDatabaseHas('telegram_notification_logs', [
            'destination' => 'internal',
            'status' => 'sent',
        ]);

        // Reseller logged a clear configuration error without crashing
        $resellerLog = TelegramNotificationLog::where('destination', 'reseller')->first();
        $this->assertNotNull($resellerLog);
        $this->assertEquals('failed', $resellerLog->status);
        $this->assertStringContainsString('TELEGRAM_RESELLER_GROUP_ID', (string) $resellerLog->error_message);
    }

    /**
     * Test 9: Customer, Reseller, and non-admin staff accounts cannot access Admin Telegram endpoints (403).
     */
    public function test_non_admin_accounts_receive_403_on_admin_telegram_endpoints(): void
    {
        $customer = User::create([
            'name' => 'Customer',
            'email' => 'cust403@example.com',
            'password' => bcrypt('password123'),
            'role' => 'customer',
            'is_reseller' => false,
        ]);
        $reseller = User::create([
            'name' => 'Reseller',
            'email' => 'res403@example.com',
            'password' => bcrypt('password123'),
            'role' => 'reseller',
            'is_reseller' => true,
        ]);

        foreach ([$customer, $reseller] as $nonAdmin) {
            Sanctum::actingAs($nonAdmin);

            $this->getJson('/api/admin/telegram/status')->assertForbidden();
            $this->getJson('/api/admin/telegram/groups/status')->assertForbidden();
            $this->postJson('/api/admin/telegram/test', ['destination' => 'internal'])->assertForbidden();
            $this->getJson('/api/admin/telegram/logs')->assertForbidden();
        }
    }

    /**
     * Test 10: Admin can check status, groups status, trigger test notification, and query logs without exposing bot token.
     */
    public function test_admin_can_access_status_and_send_test_notification(): void
    {
        $admin = User::create([
            'name' => 'PLANEC Admin',
            'email' => 'admin@planec.com.kh',
            'password' => bcrypt('password123'),
            'role' => 'admin',
            'is_reseller' => false,
        ]);

        Http::fake([
            'https://api.telegram.org/*/getMe' => Http::response([
                'ok' => true,
                'result' => [
                    'id' => 99999,
                    'first_name' => 'PLANEC_Bot',
                    'username' => 'PLANEC_Cambodia_Bot',
                ],
            ], 200),
            'https://api.telegram.org/*/sendMessage' => Http::response([
                'ok' => true,
                'result' => ['message_id' => 810],
            ], 200),
        ]);

        Sanctum::actingAs($admin);

        $statusResp = $this->getJson('/api/admin/telegram/status?verify=1');
        $statusResp->assertOk();
        $this->assertEquals('CONNECTED', $statusResp->json('data.connection_status'));
        $this->assertStringNotContainsString(self::FAKE_TOKEN, $statusResp->getContent());

        $testResp = $this->postJson('/api/admin/telegram/test', ['destination' => 'internal']);
        $testResp->assertOk();
        $this->assertEquals('MESSAGE SENT', $testResp->json('data.results.internal.status'));
        $this->assertStringNotContainsString(self::FAKE_TOKEN, $testResp->getContent());

        $logsResp = $this->getJson('/api/admin/telegram/logs?destination=internal');
        $logsResp->assertOk();
        $this->assertGreaterThanOrEqual(1, count($logsResp->json('data')));
    }

    /**
     * Test 11: HTML special characters in customer data are properly escaped.
     */
    public function test_html_special_characters_are_properly_escaped_in_telegram_messages(): void
    {
        $formatter = new TelegramMessageFormatter();
        $escaped = $formatter->escape('<script>alert("xss")</script> & A > B');

        $this->assertStringNotContainsString('<script>', $escaped);
        $this->assertStringContainsString('&lt;script&gt;', $escaped);
        $this->assertStringContainsString('&amp;', $escaped);
        $this->assertStringContainsString('&gt;', $escaped);
    }

    /**
     * Test 12: Retry failed notification endpoint re-delivers and updates status from failed to sent.
     */
    public function test_retry_failed_notification_updates_log_status_to_sent(): void
    {
        $admin = User::create([
            'name' => 'PLANEC Admin',
            'email' => 'admin-retry@planec.com.kh',
            'password' => bcrypt('password123'),
            'role' => 'admin',
            'is_reseller' => false,
        ]);

        $failedLog = TelegramNotificationLog::create([
            'order_number' => 'PLQ-20261204-999',
            'delivery_key' => 'quotation:999:internal:initial',
            'notification_type' => 'quotation',
            'destination' => 'internal',
            'chat_id' => self::INTERNAL_CHAT_ID,
            'message' => '<b>Test Retry Message</b>',
            'status' => 'failed',
            'attempts' => 1,
            'error_message' => 'Temporary Telegram timeout',
        ]);

        Http::fake([
            'https://api.telegram.org/*/sendMessage' => Http::response([
                'ok' => true,
                'result' => ['message_id' => 912],
            ], 200),
        ]);

        Sanctum::actingAs($admin);

        $response = $this->postJson("/api/admin/telegram/logs/{$failedLog->id}/retry");
        $response->assertOk();
        $this->assertEquals('sent', $response->json('data.status'));
        $this->assertEquals('912', $response->json('data.telegram_message_id'));

        $failedLog->refresh();
        $this->assertEquals('sent', $failedLog->status);
        $this->assertEquals(2, $failedLog->attempts);
        $this->assertNull($failedLog->error_message);
        $this->assertNotNull($failedLog->sent_at);
    }

    public function test_photo_dispatch_respects_caption_limit_and_sends_full_details(): void
    {
        $imagePath = dirname(__DIR__, 3) . '/Frontend/public/assets/catalog/cabling.jpg';
        $this->assertFileExists($imagePath);

        Http::fake([
            'https://api.telegram.org/*/sendPhoto' => Http::response([
                'ok' => true,
                'result' => ['message_id' => 101],
            ], 200),
            'https://api.telegram.org/*/sendMessage' => Http::response([
                'ok' => true,
                'result' => ['message_id' => 102],
            ], 200),
        ]);

        $fullMessage = '<b>NEW PLANEC ORDER</b>' . str_repeat(' • item details', 120);
        $result = app(TelegramBotService::class)->sendPhotoWithDetails(
            self::INTERNAL_CHAT_ID,
            $fullMessage,
            [$imagePath],
            '<b>NEW PLANEC ORDER</b> — Ref: TEST-1 — $100.00'
        );

        $this->assertTrue($result['ok']);
        $this->assertEquals('102', $result['message_id']);
        Http::assertSent(function ($request) {
            if (!str_contains($request->url(), '/sendPhoto')) {
                return false;
            }
            preg_match('/name="caption"(?:\r?\n[^\r\n]+)*\r?\n\r?\n(.*?)\r?\n--/s', $request->body(), $match);
            $caption = $match[1] ?? '';

            return $caption !== ''
                && mb_strlen($caption, 'UTF-8') <= TelegramBotService::MAX_CAPTION_LENGTH;
        });
        Http::assertSent(function ($request) use ($fullMessage) {
            return str_contains($request->url(), '/sendMessage')
                && $request['text'] === $fullMessage;
        });
    }

    public function test_photo_failure_falls_back_to_full_text_message(): void
    {
        $imagePath = dirname(__DIR__, 3) . '/Frontend/public/assets/catalog/fiber.jpg';
        $this->assertFileExists($imagePath);

        Http::fake([
            'https://api.telegram.org/*/sendPhoto' => Http::response([
                'ok' => false,
                'description' => 'Bad Request: PHOTO_INVALID_DIMENSIONS',
            ], 400),
            'https://api.telegram.org/*/sendMessage' => Http::response([
                'ok' => true,
                'result' => ['message_id' => 205],
            ], 200),
        ]);

        $result = app(TelegramBotService::class)->sendPhotoWithDetails(
            self::INTERNAL_CHAT_ID,
            '<b>ORDER</b> Ref: TEST-2',
            [$imagePath],
            ''
        );

        $this->assertTrue($result['ok']);
        $this->assertEquals('205', $result['message_id']);
        $this->assertNotEmpty($result['photo_error'] ?? '');
    }

    public function test_resolve_order_image_paths_finds_catalog_image(): void
    {
        $paths = app(TelegramMessageFormatter::class)->resolveOrderImagePaths(null, [
            ['part_number' => 'N100.614', 'image_url' => '/assets/catalog/cabling.jpg'],
        ]);

        $this->assertNotEmpty($paths);
        $this->assertStringEndsWith('cabling.jpg', $paths[0]);
        $this->assertFileExists($paths[0]);
    }
}
