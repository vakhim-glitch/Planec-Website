// Pure configuration & math helpers for the PLANEC Interactive 3D Hardware Studio.
// Kept DOM-free so angle presets, framing math, and camera metadata are directly unit-testable.

export const STUDIO_CAMERA_PRESETS = [
  {
    id: 'front',
    label: 'Front',
    shortLabel: 'Front',
    angleLabel: 'FRONT 0°',
    // Slightly elevated natural product hero angle matching manufacturer catalog photography
    azimuth: 0,
    polar: Math.PI * 0.47,
    distance: 4.5,
  },
  {
    id: 'hero',
    label: '3/4 View',
    shortLabel: '3/4',
    angleLabel: 'HERO 35°',
    azimuth: 0.56,
    polar: Math.PI * 0.43,
    distance: 4.65,
  },
  {
    id: 'side90',
    label: 'Side 90°',
    shortLabel: '90°',
    angleLabel: 'SIDE 90°',
    azimuth: Math.PI / 2,
    polar: Math.PI * 0.48,
    distance: 4.55,
  },
  {
    id: 'rear180',
    label: 'Rear 180°',
    shortLabel: '180°',
    angleLabel: 'REAR 180°',
    azimuth: Math.PI,
    polar: Math.PI * 0.47,
    distance: 4.55,
  },
  {
    id: 'side270',
    label: 'Side 270°',
    shortLabel: '270°',
    angleLabel: 'SIDE 270°',
    azimuth: -Math.PI / 2,
    polar: Math.PI * 0.48,
    distance: 4.55,
  },
  {
    id: 'top',
    label: 'Top',
    shortLabel: 'Top',
    angleLabel: 'TOP',
    azimuth: 0,
    polar: 0.14,
    distance: 4.75,
  },
];

export const STUDIO_THEMES = {
  light: {
    id: 'light',
    label: 'White Studio',
    bgHex: 0xf4f6fa,
    bgCss: 'radial-gradient(circle at 50% 42%, #ffffff 0%, #f1f5f9 65%, #e2e8f0 100%)',
    shadowOpacity: 0.28,
    keyIntensity: 2.0,
    fillIntensity: 1.05,
    rimIntensity: 0.95,
    envIntensity: 0.85,
  },
  dark: {
    id: 'dark',
    label: 'Dark Studio',
    bgHex: 0x091627,
    bgCss: 'radial-gradient(circle at 50% 42%, #132d4f 0%, #09182c 68%, #050d18 100%)',
    shadowOpacity: 0.55,
    keyIntensity: 2.15,
    fillIntensity: 0.85,
    rimIntensity: 1.3,
    envIntensity: 0.95,
  },
};

/**
 * Computes Cartesian camera position from spherical studio preset coordinates.
 * Azimuth 0 faces +Z (Front); +PI/2 faces +X (Side 90°); PI faces -Z (Rear 180°); -PI/2 faces -X (Side 270°).
 */
export function sphericalToCartesian(azimuth, polar, distance, target = { x: 0, y: 0, z: 0 }) {
  const sinPhi = Math.sin(polar);
  return {
    x: target.x + distance * sinPhi * Math.sin(azimuth),
    y: target.y + distance * Math.cos(polar),
    z: target.z + distance * sinPhi * Math.cos(azimuth),
  };
}

export function getCameraPresetById(id) {
  return STUDIO_CAMERA_PRESETS.find((p) => p.id === id) || STUDIO_CAMERA_PRESETS[0];
}

/**
 * Resolves camera distance multiplier by model silhouette so tall racks, wide switches,
 * and compact dome cameras each fill ~62–72% of the studio frame cleanly.
 */
export function getModelFraming(modelType) {
  switch (modelType) {
    case 'camera-dome':
      return {
        defaultPreset: 'front',
        distanceScale: 1.26,
        explodeDistanceMult: 1.28,
        targetY: -0.24,
        groundY: -1.12,
        shadowRadius: 1.38,
      };
    case 'camera-bullet':
      return {
        defaultPreset: 'hero',
        distanceScale: 1.24,
        explodeDistanceMult: 1.22,
        targetY: -0.14,
        groundY: -0.95,
        shadowRadius: 1.55,
      };
    case 'camera-ptz':
      return {
        defaultPreset: 'hero',
        distanceScale: 1.32,
        explodeDistanceMult: 1.24,
        targetY: -0.18,
        groundY: -1.48,
        shadowRadius: 1.5,
      };
    case 'rack-floor':
    case 'rack-open':
      return {
        defaultPreset: 'hero',
        distanceScale: 1.38,
        targetY: 0.0,
        groundY: -1.7,
        shadowRadius: 1.85,
      };
    case 'switch-core':
    case 'switch-poe':
    case 'patch-panel':
    case 'fiber-enclosure':
    case 'nvr-recorder':
    case 'pdu-strip':
      return {
        defaultPreset: 'hero',
        distanceScale: 1.18,
        targetY: 0.0,
        groundY: -0.78,
        shadowRadius: 2.15,
      };
    default:
      return {
        defaultPreset: 'hero',
        distanceScale: 1.05,
        targetY: 0.0,
        groundY: -1.15,
        shadowRadius: 1.65,
      };
  }
}

/**
 * Resolves authentic branding text printed on procedural 3D hardware decals.
 */
export function resolveHardwareBrandMark(product = null, modelType = 'camera-dome') {
  const brandRaw = String(product?.brand || '').trim();
  const skuRaw = String(product?.partNumber || '').trim();
  const upperBrand = brandRaw.toUpperCase();

  if (
    upperBrand.includes('TYCO') ||
    upperBrand.includes('ILLUSTRA') ||
    upperBrand.includes('JOHNSON') ||
    (!brandRaw && modelType === 'camera-dome')
  ) {
    return {
      primary: 'tyco',
      secondary: 'Illustra',
      sku: skuRaw || 'ISV-V05M023S-N',
      isTyco: true,
    };
  }

  return {
    primary: brandRaw || 'PLANEC',
    secondary: modelType.startsWith('camera') ? 'IP Vision' : 'Enterprise',
    sku: skuRaw || 'PLANEC-PRO',
    isTyco: false,
  };
}
