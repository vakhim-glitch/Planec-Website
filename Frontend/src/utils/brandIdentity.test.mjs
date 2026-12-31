import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PLANEC_BRAND_COLORS,
  PLANEC_WORDMARK_FONT_OPTIONS,
  PLANEC_TYPOGRAPHY_ROLES,
  PLANEC_LOGO_VARIATIONS,
  getAllSymbolNodes,
  buildPlanecLogoSvg,
} from './brandIdentity.js';

test('Official Brand Color Palette defines all 7 corporate hex codes with zero orange/yellow', () => {
  const hexes = PLANEC_BRAND_COLORS.map((c) => c.hex.toUpperCase());
  const required = ['#153549', '#129CCB', '#0471A6', '#1C3E72', '#0C539F', '#123E66', '#FFFFFF'];
  assert.equal(hexes.length, 7);
  for (const hex of required) {
    assert.ok(hexes.includes(hex), `Missing required brand color ${hex}`);
  }
  const shareSum = PLANEC_BRAND_COLORS.reduce((sum, c) => sum + c.share, 0);
  assert.equal(shareSum, 100, 'Palette allocation shares should sum to 100%');
});

test('Refined circuit symbol has 12 balanced terminal nodes within bounds and clean non-overlapping clearance', () => {
  const nodes = getAllSymbolNodes();
  assert.equal(nodes.length, 12, 'Expected 12 evenly distributed terminal connection nodes (4 per 120° cluster)');

  for (const n of nodes) {
    assert.ok(n.cx - n.r >= 3 && n.cx + n.r <= 97, `Node x=${n.cx} out of safe bounds`);
    assert.ok(n.cy - n.r >= 3 && n.cy + n.r <= 97, `Node y=${n.cy} out of safe bounds`);
  }

  // Ensure every pair of nodes maintains crisp visual separation (>= 12px center-to-center)
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dist = Math.hypot(nodes[i].cx - nodes[j].cx, nodes[i].cy - nodes[j].cy);
      assert.ok(dist >= 12, `Nodes ${i} and ${j} are too close (${dist.toFixed(2)}px)`);
    }
  }
});

test('All 6 logo variations generate valid SVG markup using official palette colors', () => {
  assert.equal(PLANEC_LOGO_VARIATIONS.length, 6);

  for (const variant of PLANEC_LOGO_VARIATIONS) {
    const svg = buildPlanecLogoSvg({
      layout: variant.layout,
      tone: variant.tone,
      showSubtitle: Boolean(variant.showSubtitle),
      uid: variant.id,
    });
    assert.ok(svg.startsWith('<svg '), `${variant.id} should start with <svg`);
    assert.ok(svg.includes('</svg>'), `${variant.id} should close </svg>`);
    if (variant.layout !== 'symbol') {
      assert.ok(svg.includes('>PLANEC</text>'), `${variant.id} must include uppercase PLANEC wordmark`);
    } else {
      assert.ok(!svg.includes('>PLANEC</text>'), 'Symbol-only mark should not contain wordmark text');
    }
    // Verify no orange or yellow hex leaks into brand SVGs
    assert.ok(!/#(f59e0b|fbbf24|ea580c|f97316|eab308)/i.test(svg), `${variant.id} contains banned orange/yellow color`);
  }
});

test('Typography system covers Manrope, Sora, Plus Jakarta Sans, Montserrat, Inter, and Noto Sans Khmer', () => {
  const families = PLANEC_WORDMARK_FONT_OPTIONS.map((f) => f.family);
  assert.deepEqual(families, ['Manrope', 'Sora', 'Plus Jakarta Sans', 'Montserrat']);
  assert.ok(PLANEC_TYPOGRAPHY_ROLES.some((r) => r.font === 'Manrope'));
  assert.ok(PLANEC_TYPOGRAPHY_ROLES.some((r) => r.font === 'Inter'));
  assert.ok(PLANEC_TYPOGRAPHY_ROLES.every((r) => r.fallback.includes('Noto Sans Khmer')));
  assert.ok(PLANEC_TYPOGRAPHY_ROLES.every((r) => r.sampleKh && r.sampleKh.length > 5));
});
