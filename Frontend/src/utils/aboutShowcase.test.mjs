import test from 'node:test';
import assert from 'node:assert/strict';
import { formatCardIndex, splitAccentHeadline } from './about.js';

test('splitAccentHeadline splits standard About Us English headings into lead + 2-word accent', () => {
  assert.deepEqual(splitAccentHeadline('The Values That Guide Us', 2), {
    lead: 'The Values That',
    accent: 'Guide Us',
  });
  assert.deepEqual(splitAccentHeadline('Strengths That Drive Our Business', 2), {
    lead: 'Strengths That Drive',
    accent: 'Our Business',
  });
});

test('splitAccentHeadline handles short, single-word, Khmer, and empty titles safely', () => {
  assert.deepEqual(splitAccentHeadline('Our Values', 2), {
    lead: '',
    accent: 'Our Values',
  });
  assert.deepEqual(splitAccentHeadline('គុណតម្លៃស្នូលរបស់ក្រុមហ៊ុន', 2), {
    lead: '',
    accent: 'គុណតម្លៃស្នូលរបស់ក្រុមហ៊ុន',
  });
  assert.deepEqual(splitAccentHeadline('   '), {
    lead: '',
    accent: '',
  });
});

test('formatCardIndex zero-pads single-digit card indices and preserves double-digit indices', () => {
  assert.equal(formatCardIndex(0), '01');
  assert.equal(formatCardIndex(4), '05');
  assert.equal(formatCardIndex(7), '08');
  assert.equal(formatCardIndex(9), '10');
});
