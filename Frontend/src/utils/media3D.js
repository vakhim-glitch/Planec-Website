/**
 * Pure validation, URL safety, procedural preset registry, and KPI helpers
 * for Admin & Staff Product Image and 3D Model (.glb / .gltf) management.
 */

export const MAX_3D_MODEL_BYTES = 25 * 1024 * 1024; // 25MB

export const ALLOWED_3D_MODEL_EXTENSIONS = ['.glb', '.gltf'];

export const ALLOWED_3D_MODEL_MIMES = [
  'model/gltf-binary',
  'model/gltf+json',
  'application/octet-stream',
  'application/json',
  '',
];

export const PROCEDURAL_3D_MODEL_OPTIONS = [
  { value: 'camera-dome', label: 'Vandal-Proof Dome IP Camera (Tyco / Illustra)' },
  { value: 'camera-bullet', label: 'Smart IR Bullet IP Camera' },
  { value: 'camera-ptz', label: 'PTZ Speed Dome Camera' },
  { value: 'nvr-recorder', label: 'Network Video Recorder (NVR / VMS)' },
  { value: 'switch-core', label: 'Enterprise Managed Core Switch' },
  { value: 'switch-poe', label: 'Industrial / Enterprise PoE+ Switch' },
  { value: 'rack-floor', label: '42U / 27U Floor Server Rack Cabinet' },
  { value: 'rack-wall', label: 'Wall-Mount Network Cabinet' },
  { value: 'rack-open', label: 'Open Frame Relay Rack' },
  { value: 'patch-panel', label: '24/48-Port Modular Patch Panel' },
  { value: 'patch-cord', label: 'Cat6 / Cat6A Patch Cord' },
  { value: 'cable-box', label: '305m UTP / STP Cable Reel-in-Box' },
  { value: 'cable-reel', label: 'Fiber Optic / Armored Cable Reel' },
  { value: 'sfp-transceiver', label: 'SFP / SFP+ Optical Transceiver' },
  { value: 'media-converter', label: 'Industrial Fiber Media Converter' },
  { value: 'tester-handheld', label: 'Cable Certifier / Qualification Tester' },
  { value: 'router-ap', label: 'Enterprise Wi-Fi Access Point' },
  { value: 'voip-phone', label: 'IP Telephony Desk Phone' },
  { value: 'access-controller', label: 'Door Access Controller Panel' },
  { value: 'card-reader', label: 'RFID / Biometric Card Reader' },
  { value: 'pdu-strip', label: '19-inch Rackmount PDU Strip' },
  { value: 'connector', label: 'Keystone Jack / Snap-In Connector' },
  { value: 'faceplate', label: 'Structured Cabling Wall Faceplate' },
  { value: 'crimp-tool', label: 'Termination / Crimping Tool' },
];

/**
 * Formats byte count into a human-readable KB / MB label.
 */
export function formatMediaFileSize(bytes) {
  const n = Number(bytes || 0);
  if (!Number.isFinite(n) || n <= 0) return '0 KB';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Validates a 3D model File object by extension, MIME type, and 25MB size cap.
 */
export function validate3DModelFile(file) {
  if (!file) {
    return { ok: false, error: 'Please select a 3D model file (.glb or .gltf).' };
  }

  const name = String(file.name || '').trim().toLowerCase();
  const type = String(file.type || '').trim().toLowerCase();
  const size = Number(file.size || 0);

  const hasValidExt = ALLOWED_3D_MODEL_EXTENSIONS.some((ext) => name.endsWith(ext));
  if (!hasValidExt) {
    return {
      ok: false,
      error: 'Invalid 3D file format. Upload binary .glb or .gltf files only.',
    };
  }

  if (type && !ALLOWED_3D_MODEL_MIMES.includes(type) && !type.includes('gltf')) {
    return {
      ok: false,
      error: 'Unsupported MIME type for 3D model. Upload a valid .glb or .gltf file.',
    };
  }

  if (size <= 0) {
    return { ok: false, error: 'The selected 3D model file is empty.' };
  }

  if (size > MAX_3D_MODEL_BYTES) {
    return {
      ok: false,
      error: '3D model exceeds the 25MB limit. Please compress or optimize the mesh.',
    };
  }

  return {
    ok: true,
    error: '',
    format: name.endsWith('.gltf') ? 'gltf' : 'glb',
  };
}

/**
 * Verifies the raw binary header of a .glb file ("glTF" magic 0x46546C67)
 * or valid JSON structure of a .gltf file (asset.version) to reject spoofed uploads.
 */
export function validate3DModelBuffer(arrayBuffer, fileName = '') {
  if (!(arrayBuffer instanceof ArrayBuffer) || arrayBuffer.byteLength < 12) {
    return { ok: false, error: 'Invalid or truncated 3D model file.' };
  }

  const lowerName = String(fileName || '').toLowerCase();
  const bytes = new Uint8Array(arrayBuffer);

  // Check GLB magic header: 0x67 0x6C 0x54 0x46 ("glTF")
  const isGlbMagic =
    bytes[0] === 0x67 &&
    bytes[1] === 0x6c &&
    bytes[2] === 0x54 &&
    bytes[3] === 0x46;

  if (lowerName.endsWith('.glb') || isGlbMagic) {
    if (!isGlbMagic) {
      return { ok: false, error: 'File does not contain a valid binary GLB (glTF) header.' };
    }
    const view = new DataView(arrayBuffer);
    const version = view.getUint32(4, true);
    const declaredLength = view.getUint32(8, true);
    if (version !== 2) {
      return { ok: false, error: `Unsupported GLB version (${version}). glTF 2.0 (.glb) is required.` };
    }
    if (declaredLength > arrayBuffer.byteLength + 16 || declaredLength < 12) {
      return { ok: false, error: 'GLB header length is corrupted.' };
    }
    return { ok: true, error: '', format: 'glb' };
  }

  if (lowerName.endsWith('.gltf')) {
    try {
      const text = new TextDecoder('utf-8').decode(bytes);
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object' || !parsed.asset?.version) {
        return { ok: false, error: 'Invalid .gltf JSON: missing required asset.version field.' };
      }
      return { ok: true, error: '', format: 'gltf' };
    } catch {
      return { ok: false, error: 'Invalid .gltf file: unable to parse JSON payload.' };
    }
  }

  return { ok: false, error: 'Unsupported 3D model format. Upload .glb or .gltf only.' };
}

/**
 * Validates a 3D model URL to block unsafe schemes (e.g. javascript:, data:text/html, //).
 */
export function isSafeModel3DUrl(url) {
  const clean = String(url || '').trim();
  if (!clean) return true;
  if (clean.startsWith('idb-3d://')) {
    return /^idb-3d:\/\/[a-zA-Z0-9._-]+$/.test(clean);
  }
  if (clean.startsWith('/') && !clean.startsWith('//')) {
    return !/[<>"'`\s]/.test(clean);
  }
  if (/^https?:\/\//i.test(clean)) {
    try {
      const parsed = new URL(clean);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Detects whether a product image is a custom uploaded photo (data URL, /storage/, or /assets/aistudio/)
 * vs a generic category placeholder (/assets/catalog/...).
 */
export function hasCustomProductImage(product) {
  const img = String(product?.image || product?.image_url || '').trim();
  if (!img) return false;
  if (img.startsWith('data:image/')) return true;
  if (img.startsWith('/storage/')) return true;
  if (img.startsWith('/assets/aistudio/')) return true;
  if (/^https?:\/\//i.test(img)) return true;
  return false;
}

/**
 * Detects whether a product has a custom uploaded/linked 3D model file (.glb / .gltf / idb-3d).
 */
export function hasCustom3DModel(product) {
  const url = String(product?.model3DUrl || product?.model_3d_url || '').trim();
  return Boolean(url && isSafeModel3DUrl(url));
}

/**
 * Computes media & 3D coverage KPIs for the Admin/Staff Media & 3D Studio dashboard.
 */
export function computeMediaCoverageSummary(products = []) {
  const list = Array.isArray(products) ? products : [];
  let customImagesCount = 0;
  let custom3DCount = 0;
  let enabled3DCount = 0;
  let disabled3DCount = 0;

  for (const p of list) {
    if (hasCustomProductImage(p)) customImagesCount += 1;
    if (hasCustom3DModel(p)) custom3DCount += 1;
    if (p?.has3D !== false) enabled3DCount += 1;
    else disabled3DCount += 1;
  }

  return {
    totalSkus: list.length,
    customImagesCount,
    custom3DCount,
    enabled3DCount,
    disabled3DCount,
  };
}

/**
 * Filters products for the Admin/Staff Media & 3D Studio panel.
 */
export function filterMediaProducts(
  products = [],
  { search = '', category = 'All', mediaFilter = 'all' } = {}
) {
  const q = String(search || '').trim().toLowerCase();
  const cat = String(category || 'All');
  const mf = String(mediaFilter || 'all');

  return (Array.isArray(products) ? products : []).filter((p) => {
    if (cat && cat !== 'All' && p.category !== cat) return false;

    if (mf === 'custom_3d' && !hasCustom3DModel(p)) return false;
    if (mf === 'procedural_only' && (hasCustom3DModel(p) || p.has3D === false)) return false;
    if (mf === 'custom_image' && !hasCustomProductImage(p)) return false;
    if (mf === 'disabled_3d' && p.has3D !== false) return false;

    if (!q) return true;
    return (
      String(p.partNumber || '').toLowerCase().includes(q) ||
      String(p.description || '').toLowerCase().includes(q) ||
      String(p.brand || '').toLowerCase().includes(q) ||
      String(p.category || '').toLowerCase().includes(q) ||
      String(p.model3DName || '').toLowerCase().includes(q)
    );
  });
}

/**
 * Builds a minimal valid glTF 2.0 binary (.glb) ArrayBuffer representing a clean unit cube.
 * Useful for unit testing and deterministic verification without external network dependencies.
 */
export function buildMinimalValidGlbBuffer() {
  const positions = new Float32Array([
    -0.5, -0.5,  0.5,  0.5, -0.5,  0.5,  0.5,  0.5,  0.5, -0.5,  0.5,  0.5,
    -0.5, -0.5, -0.5, -0.5,  0.5, -0.5,  0.5,  0.5, -0.5,  0.5, -0.5, -0.5,
  ]);
  const indices = new Uint16Array([
    0, 1, 2, 0, 2, 3,
    4, 5, 6, 4, 6, 7,
    3, 2, 6, 3, 6, 5,
    0, 4, 7, 0, 7, 1,
    1, 7, 6, 1, 6, 2,
    4, 0, 3, 4, 3, 5,
  ]);

  const binByteLength = positions.byteLength + indices.byteLength;
  const binPaddedLength = Math.ceil(binByteLength / 4) * 4;
  const binBytes = new Uint8Array(binPaddedLength);
  binBytes.set(new Uint8Array(positions.buffer), 0);
  binBytes.set(new Uint8Array(indices.buffer), positions.byteLength);

  const gltfJson = {
    asset: { version: '2.0', generator: 'PLANEC 3D Studio' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0, name: 'UploadedHardware' }],
    materials: [
      {
        name: 'StudioChassis',
        pbrMetallicRoughness: {
          baseColorFactor: [0.09, 0.32, 0.56, 1.0],
          metallicFactor: 0.35,
          roughnessFactor: 0.38,
        },
      },
    ],
    meshes: [
      {
        primitives: [{ attributes: { POSITION: 0 }, indices: 1, material: 0 }],
      },
    ],
    buffers: [{ byteLength: binByteLength }],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: positions.byteLength, target: 34962 },
      { buffer: 0, byteOffset: positions.byteLength, byteLength: indices.byteLength, target: 34963 },
    ],
    accessors: [
      {
        bufferView: 0,
        componentType: 5126,
        count: 8,
        type: 'VEC3',
        min: [-0.5, -0.5, -0.5],
        max: [0.5, 0.5, 0.5],
      },
      {
        bufferView: 1,
        componentType: 5123,
        count: 36,
        type: 'SCALAR',
      },
    ],
  };

  const jsonStr = JSON.stringify(gltfJson);
  const rawJsonBytes = new TextEncoder().encode(jsonStr);
  const jsonPaddedLength = Math.ceil(rawJsonBytes.length / 4) * 4;
  const jsonBytes = new Uint8Array(jsonPaddedLength);
  jsonBytes.fill(0x20); // space padding per glTF 2.0 spec
  jsonBytes.set(rawJsonBytes, 0);

  const totalLength = 12 + 8 + jsonPaddedLength + 8 + binPaddedLength;
  const out = new ArrayBuffer(totalLength);
  const view = new DataView(out);
  const u8 = new Uint8Array(out);

  // Header
  view.setUint32(0, 0x46546c67, true); // 'glTF'
  view.setUint32(4, 2, true); // version 2
  view.setUint32(8, totalLength, true);

  // JSON chunk
  view.setUint32(12, jsonPaddedLength, true);
  view.setUint32(16, 0x4e4f534a, true); // 'JSON'
  u8.set(jsonBytes, 20);

  // BIN chunk
  const binOffset = 20 + jsonPaddedLength;
  view.setUint32(binOffset, binPaddedLength, true);
  view.setUint32(binOffset + 4, 0x004e4942, true); // 'BIN\0'
  u8.set(binBytes, binOffset + 8);

  return out;
}
