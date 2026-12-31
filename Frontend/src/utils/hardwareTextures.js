// 100% Procedural HTML5 CanvasTexture library for photorealistic 3D hardware surfaces.
// Zero external image fetches or 404s; every color map uses SRGBColorSpace + max anisotropy.
import * as THREE from 'three';

function createCanvas(width, height) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function finalizeTexture(canvas, { isColor = true, anisotropy = 4, repeatX = 1, repeatY = 1 } = {}) {
  if (!canvas) return null;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.max(1, anisotropy);
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a crisp transparent decal strip for the front cylindrical housing
 * reproducing the iconic `tyco | Illustra` mark (or dynamic brand mark for other vendors).
 */
export function createFrontBrandDecalTexture(brandMark, anisotropy = 8) {
  const canvas = createCanvas(1024, 256);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2 + 4;

  ctx.textBaseline = 'middle';

  if (brandMark?.isTyco) {
    // Bold geometric italic lowercase "tyco"
    ctx.fillStyle = '#535c68';
    ctx.font = 'italic 900 78px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('tyco', centerX - 24, centerY);

    // Crisp vertical divider bar
    ctx.fillStyle = '#8b95a3';
    ctx.fillRect(centerX - 2.5, centerY - 38, 3.5, 76);

    // Clean light-medium "Illustra" wordmark
    ctx.fillStyle = '#5b6472';
    ctx.font = '500 56px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Illustra', centerX + 20, centerY + 1);
  } else {
    ctx.fillStyle = '#526071';
    ctx.font = '800 66px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(brandMark?.primary || 'PLANEC', centerX - 22, centerY);

    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(centerX - 2, centerY - 34, 3.5, 68);

    ctx.fillStyle = '#64748b';
    ctx.font = '500 46px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(brandMark?.secondary || 'Enterprise', centerX + 20, centerY + 2);
  }

  return finalizeTexture(canvas, { isColor: true, anisotropy });
}

/**
 * Creates an authentic metallic-silver rear compliance & serial rating plate
 * matching the REAR 180° view of the Tyco Illustra dome camera.
 */
export function createRearRatingLabelTexture(brandMark, anisotropy = 8) {
  const canvas = createCanvas(512, 320);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');

  // Subtle brushed-silver adhesive rating label background
  const grad = ctx.createLinearGradient(0, 0, 512, 320);
  grad.addColorStop(0, '#eef1f5');
  grad.addColorStop(0.5, '#e2e7ee');
  grad.addColorStop(1, '#d7dde6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);

  // Fine perimeter border
  ctx.strokeStyle = '#aeb7c4';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 304);

  // Header brand + model
  ctx.fillStyle = '#1e293b';
  ctx.font = 'italic 900 40px "Inter", Arial, sans-serif';
  ctx.fillText(brandMark?.isTyco ? 'tyco' : brandMark?.primary || 'PLANEC', 28, 58);

  ctx.fillStyle = '#475569';
  ctx.font = '600 22px "Inter", Arial, sans-serif';
  ctx.fillText(brandMark?.isTyco ? '| Illustra Series' : '| Enterprise Hardware', 142, 55);

  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(28, 76, 456, 2);

  // Technical compliance specs
  ctx.fillStyle = '#334155';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText(`MODEL: ${brandMark?.sku || 'ISV-V05M023S-N'}`, 28, 110);

  ctx.font = '500 16px "Inter", Arial, sans-serif';
  ctx.fillStyle = '#475569';
  ctx.fillText('INPUT: DC 12V / PoE (IEEE 802.3af/at) 12.95W MAX', 28, 138);
  ctx.fillText('RATING: IP67 WEATHERPROOF · IK10 VANDAL RESISTANT', 28, 162);
  ctx.fillText('MAC: 00-18-AE-7C-4B-92   NDAA COMPLIANT', 28, 186);

  // Compliance badges (CE, FCC, UL, RoHS)
  ctx.fillStyle = '#1e293b';
  ctx.font = '900 26px Arial, sans-serif';
  ctx.fillText('CE   FC   UL', 28, 240);

  // Barcode block on bottom right
  const bx = 260;
  const by = 208;
  const bars = [3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1, 2, 4, 1, 2, 3, 2, 1, 3];
  let cursor = bx;
  ctx.fillStyle = '#0f172a';
  for (let i = 0; i < bars.length; i++) {
    const w = bars[i] * 2.2;
    if (i % 2 === 0) ctx.fillRect(cursor, by, w, 58);
    cursor += w + 2.5;
  }

  ctx.fillStyle = '#475569';
  ctx.font = '600 14px "JetBrains Mono", monospace';
  ctx.fillText('S/N: PL2606-8841920', 260, 286);
  ctx.fillText('PLANEC CO., LTD', 28, 286);

  return finalizeTexture(canvas, { isColor: true, anisotropy });
}

/**
 * Generates a fine powder-coated sandblasted die-cast aluminum bump map
 * so matte-white camera enclosures look tactile instead of plastic-flat.
 */
export function createPowderCoatBumpTexture(anisotropy = 4) {
  const canvas = createCanvas(256, 256);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(256, 256);
  const data = img.data;
  // Deterministic PRNG for zero flicker across reloads
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < data.length; i += 4) {
    const v = Math.floor(118 + rand() * 20);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return finalizeTexture(canvas, { isColor: false, anisotropy, repeatX: 4, repeatY: 4 });
}

/**
 * Generates a concentric optical multi-coated lens reflection texture
 * giving the inner varifocal camera glass authentic depth, aperture rings, and subtle specular glint.
 */
export function createOpticalLensTexture(anisotropy = 8) {
  const canvas = createCanvas(512, 512);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  const cx = 256;
  const cy = 256;

  // Deep optical chamber base
  const baseGrad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 252);
  baseGrad.addColorStop(0, '#070b14');
  baseGrad.addColorStop(0.28, '#101d32');
  baseGrad.addColorStop(0.46, '#1a2f4a');
  baseGrad.addColorStop(0.62, '#0b1220');
  baseGrad.addColorStop(0.84, '#182230');
  baseGrad.addColorStop(1, '#080b10');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle purple/cyan anti-reflective lens coating crescents
  const coat1 = ctx.createRadialGradient(cx - 58, cy - 58, 10, cx - 32, cy - 32, 165);
  coat1.addColorStop(0, 'rgba(186, 230, 253, 0.55)');
  coat1.addColorStop(0.35, 'rgba(99, 102, 241, 0.22)');
  coat1.addColorStop(0.7, 'rgba(16, 185, 129, 0.08)');
  coat1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = coat1;
  ctx.beginPath();
  ctx.arc(cx, cy, 225, 0, Math.PI * 2);
  ctx.fill();

  // Secondary lower-right warm studio bounce reflection inside glass
  const coat2 = ctx.createRadialGradient(cx + 76, cy + 72, 6, cx + 68, cy + 68, 92);
  coat2.addColorStop(0, 'rgba(226, 232, 240, 0.32)');
  coat2.addColorStop(0.55, 'rgba(56, 189, 248, 0.14)');
  coat2.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = coat2;
  ctx.beginPath();
  ctx.arc(cx, cy, 220, 0, Math.PI * 2);
  ctx.fill();

  // Concentric precision aperture & internal lens element rings
  const rings = [52, 86, 124, 164, 204, 232];
  rings.forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = idx % 2 === 0 ? 'rgba(148, 163, 184, 0.22)' : 'rgba(15, 23, 42, 0.72)';
    ctx.lineWidth = idx === 0 ? 3 : 2;
    ctx.stroke();
  });

  // Soft studio window reflection streaks across the front curved glass (seen in user reference!)
  ctx.save();
  ctx.translate(cx - 26, cy - 28);
  ctx.rotate(-0.55);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.fillRect(-72, -16, 144, 14);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fillRect(-54, 6, 110, 9);
  ctx.restore();

  return finalizeTexture(canvas, { isColor: true, anisotropy });
}

/**
 * Generates a soft radial studio floor contact shadow texture to ground the 3D hardware.
 */
export function createContactShadowTexture() {
  const canvas = createCanvas(256, 256);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.72)');
  grad.addColorStop(0.38, 'rgba(15, 23, 42, 0.36)');
  grad.addColorStop(0.7, 'rgba(15, 23, 42, 0.10)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return finalizeTexture(canvas, { isColor: true, anisotropy: 2 });
}
