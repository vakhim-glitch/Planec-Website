import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTHORIZED_PRODUCT_SELLER_OPTIONS,
  toggleProductCategorySelection,
  validatePartnerApplication,
} from './partnerApplication.js';

test('AUTHORIZED_PRODUCT_SELLER_OPTIONS defines exact 9 product seller categories in order', () => {
  assert.deepEqual(
    AUTHORIZED_PRODUCT_SELLER_OPTIONS.map((item) => item.label),
    [
      'Structured Cabling Systems',
      'Rack Cabinet',
      'Network Security & Access Control',
      'Fire Alarm Systems',
      'Professional Tools Tester',
      'Media Conversion',
      'Network Switches',
      'Industrial Switches',
      'Peripherals',
    ]
  );
});

test('toggleProductCategorySelection adds and removes selections cleanly', () => {
  const step1 = toggleProductCategorySelection([], 'Network Switches');
  assert.deepEqual(step1, ['Network Switches']);

  const step2 = toggleProductCategorySelection(step1, 'Fire Alarm Systems');
  assert.deepEqual(step2, ['Network Switches', 'Fire Alarm Systems']);

  const step3 = toggleProductCategorySelection(step2, 'Network Switches');
  assert.deepEqual(step3, ['Fire Alarm Systems']);
});

test('validatePartnerApplication enforces required fields and email format', () => {
  const missing = validatePartnerApplication({
    company_name: 'Royal Trust Telecom',
    contact_name: 'Sok Dara',
    email: '',
    address: 'Phnom Penh',
    position: 'Manager',
    phone: '+855 12 345 678',
  });
  assert.equal(missing.valid, false);
  assert.equal(missing.errorCode, 'MISSING_REQUIRED_FIELDS');

  const badEmail = validatePartnerApplication({
    company_name: 'Royal Trust Telecom',
    contact_name: 'Sok Dara',
    email: 'not-an-email',
    address: 'Phnom Penh',
    position: 'Manager',
    phone: '+855 12 345 678',
  });
  assert.equal(badEmail.valid, false);
  assert.equal(badEmail.errorCode, 'INVALID_EMAIL');

  const ok = validatePartnerApplication({
    company_name: 'Royal Trust Telecom / PP Shop',
    contact_name: 'Sok Dara',
    email: 'dara@royaltrust.com.kh',
    address: '#28, Street 271, Phnom Penh',
    position: 'Managing Director',
    phone: '+855 12 345 678',
    productCategories: ['Structured Cabling Systems', 'Network Switches', 'Peripherals'],
    notes: 'Commercial tower project',
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.normalized.email, 'dara@royaltrust.com.kh');
  assert.match(ok.normalized.messageBody, /Authorized Product Seller: Structured Cabling Systems, Network Switches, Peripherals/);
});
