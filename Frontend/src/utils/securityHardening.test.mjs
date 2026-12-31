import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE_ROOT = path.resolve(__dirname, '../../..');

function readText(relPath) {
  return fs.readFileSync(path.join(WORKSPACE_ROOT, relPath), 'utf8');
}

function walkFiles(dir, exts, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', 'vendor', '.git'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, exts, out);
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

test('gitignore excludes env files, vendor, node_modules, and dist', () => {
  const gi = readText('.gitignore');
  for (const pattern of ['.env', 'Backend/.env', 'Frontend/.env', 'Backend/vendor/', 'node_modules/', 'dist/']) {
    assert.ok(gi.includes(pattern), `Expected .gitignore to include ${pattern}`);
  }
});

test('Frontend source has no exposed backend secrets or unsafe HTML injection', () => {
  const files = walkFiles(path.join(WORKSPACE_ROOT, 'Frontend/src'), ['.vue', '.js', '.ts']);
  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    assert.equal(/\bv-html\b|\.innerHTML\b|document\.write\(/i.test(src), false, `Unsafe HTML sink in ${file}`);
    assert.equal(/VITE_TELEGRAM_BOT_TOKEN|VITE_DB_PASSWORD|VITE_MAIL_PASSWORD/i.test(src), false, `Secret VITE var in ${file}`);
  }
});

test('Backend controllers and models contain zero raw SQL calls', () => {
  const files = walkFiles(path.join(WORKSPACE_ROOT, 'Backend/app'), ['.php']);
  const rawSql = /\b(DB::raw|whereRaw|orWhereRaw|selectRaw|orderByRaw|havingRaw|DB::select|DB::statement|DB::unprepared)\s*\(/;
  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    assert.equal(rawSql.test(src), false, `Raw SQL found in ${file}`);
  }
});

test('CORS config does not use wildcard origins with credentials enabled', () => {
  const cors = readText('Backend/config/cors.php');
  assert.ok(cors.includes("'supports_credentials' => true"));
  assert.equal(/['"]allowed_origins['"]\s*=>\s*\[\s*['"]\*['"]\s*\]/.test(cors), false);
});

test('Backend routes enforce rate limits, role guards, and minimal health metadata', () => {
  const routes = readText('Backend/routes/api.php');
  assert.equal(routes.includes("config('database.connections.mysql.database')"), false);
  assert.ok(routes.includes("Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');"));
  assert.ok(routes.includes("Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:6,1');"));
  assert.ok(routes.includes("Route::post('/partners/apply', [InquiryController::class, 'partnerApply'])->middleware('throttle:10,1');"));
  assert.ok(routes.includes("Route::post('/quotations', [QuotationController::class, 'store'])->middleware('throttle:15,1');"));
  assert.ok(routes.includes("Route::post('/quotations/{id}/request-vat', [QuotationController::class, 'requestVat'])->middleware('throttle:10,1');"));
  assert.ok(routes.includes("Route::middleware(['role:admin'])->group"));
  assert.ok(routes.includes("Route::middleware(['role:admin,sales'])->group"));
});

test('Laravel bootstrap registers SecurityHeadersMiddleware and role alias', () => {
  const bootstrap = readText('Backend/bootstrap/app.php');
  assert.ok(bootstrap.includes('SecurityHeadersMiddleware::class'));
  assert.ok(bootstrap.includes("'role' => EnsureUserRole::class"));
  const headers = readText('Backend/app/Http/Middleware/SecurityHeadersMiddleware.php');
  assert.ok(headers.includes('X-Content-Type-Options'));
  assert.ok(headers.includes('X-Frame-Options'));
  assert.ok(headers.includes('Referrer-Policy'));
});

test('Quotation VAT request blocks unauthenticated numeric ID lookup and enforces ownership', () => {
  const ctrl = readText('Backend/app/Http/Controllers/QuotationController.php');
  assert.ok(ctrl.includes('if (is_numeric($id))'));
  assert.ok(ctrl.includes('if ($quotation->user_id !== null)'));
  assert.ok(ctrl.includes("'vat_requested' => true"));
});

test('UploadSafety rejects unsafe SVG content and confines public deletions', () => {
  const safety = readText('Backend/app/Support/UploadSafety.php');
  assert.ok(safety.includes('assertSafeSvgIfApplicable'));
  assert.ok(safety.includes('deleteConfinedPublicFile'));
  assert.ok(safety.includes('str_contains($relative, \'..\')'));
});

test('Admin dashboard and quotation panel use Reset All label and unused root aistudio screenshots are removed', () => {
  const adminPage = readText('Frontend/src/pages/AdminPage.vue');
  const quotesPanel = readText('Frontend/src/components/QuotationOrdersPanel.vue');
  assert.equal(adminPage.includes('Reset All to 00'), false);
  assert.ok(adminPage.includes("ui.tx('Reset All'"));
  assert.equal(quotesPanel.includes('Reset All to 0'), false);
  assert.ok(quotesPanel.includes("ui.tx('Reset All'"));
  assert.equal(fs.existsSync(path.join(WORKSPACE_ROOT, 'public/assets/aistudio')), false);
});
