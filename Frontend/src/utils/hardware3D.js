// Photorealistic Multi-Part Procedural 3D Hardware Model Library for PLANEC Co., Ltd
// Every hero model is assembled as a multi-part THREE.Group with distinct material roughness/metalness,
// LatheGeometry / TubeGeometry profiles, procedural CanvasTexture markings, and smooth explode offsets.
import * as THREE from 'three';
import {
  createFrontBrandDecalTexture,
  createOpticalLensTexture,
  createPowderCoatBumpTexture,
  createRearRatingLabelTexture,
} from './hardwareTextures.js';
import { resolveHardwareBrandMark } from './viewer3DConfig.js';

export function setExplode(mesh, dx, dy, dz) {
  mesh.userData.explodedOffset = { x: dx, y: dy, z: dz };
  mesh.userData.basePos = { x: mesh.position.x, y: mesh.position.y, z: mesh.position.z };
  return mesh;
}

function makeMat(color, metalness = 0.35, roughness = 0.45, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness,
    roughness,
    ...extra,
  });
}

function makeBox(w, h, d) {
  const seg = (dim) => {
    if (dim >= 2.2) return 4;
    if (dim >= 1.1) return 3;
    if (dim >= 0.42) return 2;
    return 1;
  };
  return new THREE.BoxGeometry(w, h, d, seg(w), seg(h), seg(d));
}

function enableShadows(obj) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = !child.material?.transparent;
      child.receiveShadow = true;
    }
  });
}

/**
 * Builds the photorealistic Tyco | Illustra Vandal-Proof IK10/IP67 Dome IP Camera
 * matching all 5 studio turnaround angles (FRONT, SIDE 90°, REAR 180°, SIDE 270°, TOP).
 */
function buildDomeCamera({ isSoftwareGl, brandMark, anisotropy }) {
  const root = new THREE.Group();
  root.name = 'camera-dome-root';

  const powderBump = createPowderCoatBumpTexture(anisotropy);
  const lensTex = createOpticalLensTexture(anisotropy);
  const frontDecalTex = createFrontBrandDecalTexture(brandMark, anisotropy);
  const rearLabelTex = createRearRatingLabelTexture(brandMark, anisotropy);

  // Calibrated industrial PBR materials with clear roughness/metalness contrast
  const whiteDieCast = new THREE.MeshPhysicalMaterial({
    color: 0xedeff3,
    metalness: 0.06,
    roughness: 0.42,
    clearcoat: 0.14,
    clearcoatRoughness: 0.45,
    bumpMap: powderBump || null,
    bumpScale: 0.003,
  });

  const basePlateWhite = makeMat(0xe2e6ec, 0.08, 0.54, {
    bumpMap: powderBump || null,
    bumpScale: 0.0025,
  });
  const gasketGray = makeMat(0x8c94a0, 0.04, 0.80);
  const subtleRecessGray = makeMat(0xc5ccd6, 0.08, 0.62);
  const darkRubber = makeMat(0x161a22, 0.05, 0.86);
  const matteBlackShroud = makeMat(0x090c12, 0.14, 0.68);
  const anodizedLensMetal = makeMat(0x181e28, 0.56, 0.30);
  const satinBlackRing = makeMat(0x232a36, 0.48, 0.36);
  const brushedSteel = makeMat(0xd4dbe5, 0.88, 0.22);
  const darkRecess = makeMat(0x262d38, 0.25, 0.78);

  // ---------------------------------------------------------------------------
  // 1. TOP CEILING MOUNTING BASEPLATE + GASKET + SHIELDED PIGTAIL CABLE (TOP VIEW)
  // ---------------------------------------------------------------------------
  const topAssembly = new THREE.Group();
  topAssembly.name = 'dome-top-baseplate';

  // Weatherproof EPDM top perimeter gasket ring
  const topGasket = new THREE.Mesh(
    new THREE.CylinderGeometry(1.13, 1.15, 0.045, 56),
    gasketGray
  );
  topGasket.position.y = 0.76;
  topAssembly.add(topGasket);

  // Machined circular die-cast top backplate
  const topDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.09, 1.11, 0.06, 56),
    basePlateWhite
  );
  topDisc.position.y = 0.74;
  topAssembly.add(topDisc);

  // Concentric structural stiffening ring on top face
  const topInnerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.022, 12, 48),
    whiteDieCast
  );
  topInnerRing.rotation.x = Math.PI / 2;
  topInnerRing.position.y = 0.77;
  topAssembly.add(topInnerRing);

  // 4 recessed circular ceiling mounting holes + 2 auxiliary bosses
  const mountHoleAngles = [0.65, 2.49, -0.65, -2.49];
  for (const ang of mountHoleAngles) {
    const r = 0.82;
    const bx = Math.sin(ang) * r;
    const bz = Math.cos(ang) * r;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.022, 20), whiteDieCast);
    collar.position.set(bx, 0.775, bz);
    const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.028, 16), darkRecess);
    bore.position.set(bx, 0.778, bz);
    topAssembly.add(collar, bore);
  }

  for (const ang of [Math.PI * 0.5, -Math.PI * 0.5]) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.025, 14), darkRecess);
    pin.position.set(Math.sin(ang) * 0.68, 0.775, Math.cos(ang) * 0.68);
    topAssembly.add(pin);
  }

  // Central rubber cable exit grommet + recessed radial channel to rear conduit
  const centerGrommet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.16, 0.06, 24),
    darkRubber
  );
  centerGrommet.position.set(0, 0.77, 0);
  topAssembly.add(centerGrommet);

  const cableChannel = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.03, 1.05),
    gasketGray
  );
  cableChannel.position.set(0, 0.768, -0.54);
  topAssembly.add(cableChannel);

  // Shielded black PoE Ethernet pigtail cable curving smoothly from center toward rear -Z
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.76, 0.0),
    new THREE.Vector3(0, 0.79, -0.35),
    new THREE.Vector3(0, 0.79, -0.95),
    new THREE.Vector3(0, 0.75, -1.16),
    new THREE.Vector3(0, 0.60, -1.23),
  ]);
  const pigtailCable = new THREE.Mesh(
    new THREE.TubeGeometry(cableCurve, 28, 0.044, 12, false),
    darkRubber
  );
  topAssembly.add(pigtailCable);

  setExplode(topAssembly, 0, 0.44, 0);
  root.add(topAssembly);

  // ---------------------------------------------------------------------------
  // 2. MAIN WHITE DIE-CAST ALUMINUM CYLINDRICAL HOUSING + LOWER TAPERED BEZEL
  // ---------------------------------------------------------------------------
  const housingGroup = new THREE.Group();
  housingGroup.name = 'dome-white-housing';

  const lathePoints = [
    new THREE.Vector2(0.89, -0.14),
    new THREE.Vector2(0.955, -0.14),
    new THREE.Vector2(0.985, -0.115),
    new THREE.Vector2(1.045, -0.055),
    new THREE.Vector2(1.125, 0.025),
    new THREE.Vector2(1.19, 0.105),
    new THREE.Vector2(1.22, 0.185),
    // Crisp circumferential parting seam groove
    new THREE.Vector2(1.22, 0.215),
    new THREE.Vector2(1.196, 0.228),
    new THREE.Vector2(1.196, 0.244),
    new THREE.Vector2(1.22, 0.256),
    // Upper vertical cylindrical wall
    new THREE.Vector2(1.22, 0.675),
    new THREE.Vector2(1.205, 0.715),
    new THREE.Vector2(1.165, 0.745),
    new THREE.Vector2(1.11, 0.755),
  ];
  const housingGeo = new THREE.LatheGeometry(lathePoints, 72);
  const housingMesh = new THREE.Mesh(housingGeo, whiteDieCast);
  housingGroup.add(housingMesh);

  // Inner dark baffle ring beneath the tapered bezel
  const innerCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.90, 0.18, 48, 1, true),
    matteBlackShroud
  );
  innerCollar.material.side = THREE.DoubleSide;
  innerCollar.position.y = -0.04;
  housingGroup.add(innerCollar);

  // Subtle flush recessed security Torx notch at top center above `tyco | Illustra`
  const latchSeam = new THREE.Mesh(
    new THREE.BoxGeometry(0.165, 0.112, 0.04),
    subtleRecessGray
  );
  latchSeam.position.set(0, 0.688, 1.198);
  housingGroup.add(latchSeam);

  const latchTab = new THREE.Mesh(
    new THREE.BoxGeometry(0.148, 0.102, 0.046),
    whiteDieCast
  );
  latchTab.position.set(0, 0.692, 1.201);
  housingGroup.add(latchTab);

  const latchScrewRecess = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.022, 18),
    subtleRecessGray
  );
  latchScrewRecess.rotation.x = Math.PI / 2;
  latchScrewRecess.position.set(0, 0.684, 1.22);
  housingGroup.add(latchScrewRecess);

  const latchTorxHead = new THREE.Mesh(
    new THREE.CylinderGeometry(0.021, 0.021, 0.026, 6),
    brushedSteel
  );
  latchTorxHead.rotation.x = Math.PI / 2;
  latchTorxHead.position.set(0, 0.684, 1.224);
  housingGroup.add(latchTorxHead);

  // Authentic curved front branding decal (`tyco | Illustra` or product brand)
  if (frontDecalTex) {
    const decalArc = 1.18;
    const decalGeo = new THREE.CylinderGeometry(
      1.224,
      1.224,
      0.34,
      36,
      1,
      true,
      -decalArc / 2,
      decalArc
    );
    const decalMat = new THREE.MeshStandardMaterial({
      map: frontDecalTex,
      transparent: true,
      roughness: 0.45,
      metalness: 0.04,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const decalMesh = new THREE.Mesh(decalGeo, decalMat);
    decalMesh.position.y = 0.47;
    housingGroup.add(decalMesh);
  }

  // 4 Angled IK10 Tamper-Resistant Screw Pockets on the lower tapered bezel
  const screwPocketAngles = [0.68, -0.68, Math.PI - 0.68, -(Math.PI - 0.68)];
  for (const ang of screwPocketAngles) {
    const pocketGroup = new THREE.Group();
    const r = 1.095;
    pocketGroup.position.set(Math.sin(ang) * r, 0.012, Math.cos(ang) * r);
    pocketGroup.rotation.y = ang;
    pocketGroup.rotation.x = 0.72;

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.068, 0.05, 20), subtleRecessGray);
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.042, 0.058, 18), darkRecess);
    hole.position.y = -0.008;
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.022, 6), brushedSteel);
    screw.position.y = -0.02;
    pocketGroup.add(rim, hole, screw);
    housingGroup.add(pocketGroup);
  }

  // Rear 180° Weatherproof Conduit Ports (Twin circular IP67 cable glands flanking rear cable channel)
  for (const gx of [-0.36, 0.36]) {
    const glandGroup = new THREE.Group();
    glandGroup.position.set(gx, 0.50, -1.16);
    glandGroup.rotation.x = -Math.PI / 2;

    const housingBoss = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.18, 0.14, 24),
      basePlateWhite
    );
    const nutHex = new THREE.Mesh(
      new THREE.CylinderGeometry(0.125, 0.125, 0.08, 6),
      whiteDieCast
    );
    nutHex.position.y = 0.07;
    const plugRubber = new THREE.Mesh(
      new THREE.CylinderGeometry(0.074, 0.074, 0.095, 18),
      darkRubber
    );
    plugRubber.position.y = 0.085;
    glandGroup.add(housingBoss, nutHex, plugRubber);
    housingGroup.add(glandGroup);
  }

  // Rear 180° Metallic-Silver Compliance & Serial Rating Plate
  // Curved cleanly onto the outer rear tapered lower bezel & rear white collar so it is clearly visible in REAR 180°!
  if (rearLabelTex) {
    const labelArc = 0.68;
    const rearLabelGeo = new THREE.CylinderGeometry(
      1.226,
      1.226,
      0.23,
      24,
      1,
      true,
      Math.PI - labelArc / 2,
      labelArc
    );
    const rearLabelMat = new THREE.MeshStandardMaterial({
      map: rearLabelTex,
      roughness: 0.36,
      metalness: 0.18,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const rearLabelMesh = new THREE.Mesh(rearLabelGeo, rearLabelMat);
    rearLabelMesh.position.y = 0.255;
    housingGroup.add(rearLabelMesh);
  }

  root.add(housingGroup);

  // ---------------------------------------------------------------------------
  // 3. INTERNAL 3-AXIS GIMBAL LINER + PROMINENT MULTI-RING VARIFOCAL LENS MODULE
  // ---------------------------------------------------------------------------
  const gimbalGroup = new THREE.Group();
  gimbalGroup.name = 'dome-internal-gimbal';

  // Solid satin-black internal chassis core inside upper cavity
  const upperCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.86, 0.85, 0.34, 40),
    matteBlackShroud
  );
  upperCore.position.y = -0.02;
  gimbalGroup.add(upperCore);

  // Sculpted open-front C-shaped satin-black inner gimbal liner (leaves the front optical bay wide open!)
  // phiStart = 0.42 rad, phiLength = 2*PI - 0.84 rad leaves an authentic open front aperture facing +Z!
  const linerMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b0e14,
    metalness: 0.14,
    roughness: 0.36,
    clearcoat: 0.32,
    clearcoatRoughness: 0.28,
    side: THREE.DoubleSide,
  });
  // Three.js SphereGeometry phi=0 is +X, phi=PI/2 is -Z, phi=3*PI/2 is +Z.
  // So opening centered at +Z (3*PI/2 = 4.712) spans ~3.75..5.67; solid back liner spans from 5.67 wrapping around to 3.75 (length ~4.36 rad).
  const innerShroud = new THREE.Mesh(
    new THREE.SphereGeometry(0.815, 44, 28, Math.PI * 1.78, Math.PI * 1.44, Math.PI * 0.47, Math.PI * 0.53),
    linerMat
  );
  innerShroud.position.y = -0.10;
  gimbalGroup.add(innerShroud);

  // Dark inner recess wall behind the varifocal lens so the open bay has deep dark shadow contrast
  const opticalBayBack = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 36, 22, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55),
    matteBlackShroud
  );
  opticalBayBack.position.y = -0.10;
  gimbalGroup.add(opticalBayBack);

  // Side cheek baffles framing the lens left & right (authentic Illustra gimbal look!)
  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.15, 0.52, 20),
      anodizedLensMetal
    );
    cheek.position.set(sx * 0.58, -0.34, 0.20);
    cheek.rotation.z = sx * 0.28;
    gimbalGroup.add(cheek);
  }

  // Prominent Tilted Motorized Varifocal Camera Lens Assembly facing forward (+Z) right inside the clear dome!
  const lensPivot = new THREE.Group();
  lensPivot.position.set(0, -0.40, 0.24);
  lensPivot.rotation.x = 0.14;

  // Outer stepped matte-black lens shroud barrel (fills ~55% of dome width like the real hero closeup)
  const outerCradle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.49, 0.46, 0.46, 44),
    matteBlackShroud
  );
  outerCradle.rotation.x = Math.PI / 2;
  outerCradle.position.z = 0.18;
  lensPivot.add(outerCradle);

  // Chamfered outer anodized retaining ring catching subtle studio light
  const shroudRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.455, 0.036, 16, 48),
    satinBlackRing
  );
  shroudRing.position.z = 0.41;
  lensPivot.add(shroudRing);

  // Secondary stepped focus/zoom barrel ring
  const midBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.39, 0.41, 0.18, 44),
    anodizedLensMetal
  );
  midBarrel.rotation.x = Math.PI / 2;
  midBarrel.position.z = 0.40;
  lensPivot.add(midBarrel);

  // Inner chamfered optical bezel ring
  const innerBezel = new THREE.Mesh(
    new THREE.TorusGeometry(0.345, 0.028, 16, 44),
    satinBlackRing
  );
  innerBezel.position.z = 0.49;
  lensPivot.add(innerBezel);

  // Fine inner machined optical aperture trim ring
  const fineRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.265, 0.015, 14, 40),
    makeMat(0x374151, 0.72, 0.26)
  );
  fineRing.position.z = 0.51;
  lensPivot.add(fineRing);

  // Deep optical chamber behind glass element
  const lensBackChamber = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.18, 0.14, 36),
    makeMat(0x04070d, 0.2, 0.9)
  );
  lensBackChamber.rotation.x = Math.PI / 2;
  lensBackChamber.position.z = 0.44;
  lensPivot.add(lensBackChamber);

  // Prominent curved multi-coated front glass element (clearly visible through the clear polycarbonate bubble!)
  const lensGlassGeo = new THREE.SphereGeometry(0.31, 40, 26, 0, Math.PI * 2, 0, Math.PI * 0.36);
  lensGlassGeo.rotateX(Math.PI / 2);
  const lensGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: lensTex || null,
    metalness: 0.10,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    reflectivity: 1.0,
    envMapIntensity: 1.55,
  });
  const lensGlass = new THREE.Mesh(lensGlassGeo, lensGlassMat);
  lensGlass.position.z = 0.26;
  lensPivot.add(lensGlass);

  // Small recessed IR / Ambient Light Sensor dot at 6 o'clock right below the lens (matches FRONT closeup!)
  const sensorDotRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.052, 0.012, 10, 20),
    satinBlackRing
  );
  sensorDotRing.position.set(0, -0.44, 0.36);
  sensorDotRing.rotation.x = 0.58;
  const sensorDotCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.038, 16, 12),
    makeMat(0x050810, 0.25, 0.06)
  );
  sensorDotCore.position.set(0, -0.44, 0.355);
  lensPivot.add(sensorDotRing, sensorDotCore);

  gimbalGroup.add(lensPivot);
  setExplode(gimbalGroup, 0, -0.34, 0);
  root.add(gimbalGroup);

  // ---------------------------------------------------------------------------
  // 4. CRYSTAL-CLEAR IK10 POLYCARBONATE HEMISPHERE DOME BUBBLE + SEAL GASKET
  // ---------------------------------------------------------------------------
  const bubbleGroup = new THREE.Group();
  bubbleGroup.name = 'dome-polycarbonate-bubble';

  // Black EPDM dome compression ring seated inside white lower lip
  const domeSeal = new THREE.Mesh(
    new THREE.TorusGeometry(0.905, 0.028, 14, 56),
    darkRubber
  );
  domeSeal.rotation.x = Math.PI / 2;
  domeSeal.position.y = -0.115;
  bubbleGroup.add(domeSeal);

  // Crisp optical rim glint around the polycarbonate bubble lip
  const glassRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.896, 0.012, 12, 56),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.12,
      roughness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    })
  );
  glassRim.rotation.x = Math.PI / 2;
  glassRim.position.y = -0.14;
  glassRim.renderOrder = 9;
  bubbleGroup.add(glassRim);

  // Outer crystal-clear IK10 polycarbonate hemisphere
  const domeBubbleGeo = new THREE.SphereGeometry(
    0.908,
    56,
    36,
    0,
    Math.PI * 2,
    Math.PI * 0.49,
    Math.PI * 0.51
  );
  const domeBubbleMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fbff,
    metalness: 0.04,
    roughness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    ior: 1.58,
    reflectivity: 1.0,
    envMapIntensity: 2.1,
    transparent: true,
    opacity: isSoftwareGl ? 0.17 : 0.15,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  const domeBubble = new THREE.Mesh(domeBubbleGeo, domeBubbleMat);
  domeBubble.position.y = -0.10;
  domeBubble.renderOrder = 10;
  bubbleGroup.add(domeBubble);

  // Crisp glossy polycarbonate wall thickness silhouette rim (gives authentic glass-edge refraction halo!)
  const outerGlassEdge = new THREE.Mesh(
    new THREE.SphereGeometry(0.916, 48, 28, 0, Math.PI * 2, Math.PI * 0.50, Math.PI * 0.50),
    new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      metalness: 0.12,
      roughness: 0.04,
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
      side: THREE.BackSide,
    })
  );
  outerGlassEdge.position.y = -0.10;
  outerGlassEdge.renderOrder = 9;
  bubbleGroup.add(outerGlassEdge);

  setExplode(bubbleGroup, 0, -0.76, 0);
  root.add(bubbleGroup);

  enableShadows(root);
  return root;
}

/**
 * Builds a realistic multi-part IP67/IK10 Outdoor IR Bullet IP Camera.
 */
function buildBulletCamera({ brandMark, anisotropy }) {
  const root = new THREE.Group();
  const powderBump = createPowderCoatBumpTexture(anisotropy);
  const lensTex = createOpticalLensTexture(anisotropy);
  const decalTex = createFrontBrandDecalTexture(brandMark, anisotropy);

  const whiteBody = new THREE.MeshPhysicalMaterial({
    color: 0xedeff3,
    metalness: 0.08,
    roughness: 0.4,
    clearcoat: 0.14,
    bumpMap: powderBump || null,
    bumpScale: 0.0025,
  });
  const darkMetal = makeMat(0x181e27, 0.5, 0.36);
  const brushedSteel = makeMat(0xcbd5e1, 0.88, 0.25);

  // Main cylindrical weatherproof aluminum body
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.52, 1.75, 44), whiteBody);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.12, 0.2);
  root.add(body);

  // Brand decal on side of bullet body
  if (decalTex) {
    const sideDecal = new THREE.Mesh(
      new THREE.PlaneGeometry(0.75, 0.19),
      new THREE.MeshStandardMaterial({
        map: decalTex,
        transparent: true,
        roughness: 0.45,
        depthWrite: false,
      })
    );
    sideDecal.position.set(0.545, 0.12, 0.22);
    sideDecal.rotation.y = Math.PI / 2;
    root.add(sideDecal);
  }

  // Removable sunshield / rain hood on top
  const hood = new THREE.Mesh(
    new THREE.CylinderGeometry(0.59, 0.58, 1.92, 40, 1, true, -Math.PI * 0.42, Math.PI * 0.84),
    whiteBody
  );
  hood.rotation.x = Math.PI / 2;
  hood.rotation.z = Math.PI; // open downward
  hood.material.side = THREE.DoubleSide;
  hood.position.set(0, 0.16, 0.34);
  setExplode(hood, 0, 0.55, 0.2);
  root.add(hood);

  // Front black optical bezel + IR LED ring + convex multi-coated glass lens
  const frontBezel = new THREE.Group();
  frontBezel.position.set(0, 0.12, 1.08);
  const facePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.51, 0.08, 40), darkMetal);
  facePlate.rotation.x = Math.PI / 2;
  const lensRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 14, 36), brushedSteel);
  lensRim.position.z = 0.045;
  const lensGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.22, 32),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: lensTex || null,
      roughness: 0.04,
      clearcoat: 1.0,
    })
  );
  lensGlass.position.z = 0.052;
  // Twin Smart IR emitter lenses
  for (const ix of [-0.32, 0.32]) {
    const irLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 16, 12),
      makeMat(0x0b1019, 0.2, 0.08, { emissive: 0x7f1d1d, emissiveIntensity: 0.25 })
    );
    irLed.position.set(ix, -0.06, 0.04);
    frontBezel.add(irLed);
  }
  frontBezel.add(facePlate, lensRim, lensGlass);
  setExplode(frontBezel, 0, 0, 0.55);
  root.add(frontBezel);

  // Articulated 3-axis wall/ceiling mounting arm & base
  const bracket = new THREE.Group();
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.95, 24), whiteBody);
  arm.rotation.x = Math.PI / 2;
  arm.position.set(0, -0.18, -0.82);
  const joint = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 18), darkMetal);
  joint.position.set(0, -0.12, -0.36);
  const wallBase = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 0.16, 36), whiteBody);
  wallBase.rotation.x = Math.PI / 2;
  wallBase.position.set(0, -0.18, -1.32);
  bracket.add(arm, joint, wallBase);
  setExplode(bracket, 0, 0, -0.58);
  root.add(bracket);

  enableShadows(root);
  return root;
}

/**
 * Builds a realistic high-speed outdoor PTZ dome camera with pendant collar,
 * white turret housing, twin long-range IR windows, and tinted speed dome.
 */
function buildPtzCamera({ isSoftwareGl, brandMark, anisotropy }) {
  const root = new THREE.Group();
  const powderBump = createPowderCoatBumpTexture(anisotropy);
  const lensTex = createOpticalLensTexture(anisotropy);
  const decalTex = createFrontBrandDecalTexture(brandMark, anisotropy);

  const whiteBody = new THREE.MeshPhysicalMaterial({
    color: 0xedeff3,
    metalness: 0.08,
    roughness: 0.4,
    clearcoat: 0.15,
    bumpMap: powderBump || null,
    bumpScale: 0.0025,
  });
  const darkHousing = makeMat(0x161b24, 0.32, 0.46);
  const brushedMetal = makeMat(0xcbd5e1, 0.85, 0.25);

  // Pendant top mount neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 0.42, 36), whiteBody);
  neck.position.y = 1.08;
  setExplode(neck, 0, 0.48, 0);
  root.add(neck);

  // Upper turret shell
  const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.04, 0.72, 48), whiteBody);
  turret.position.y = 0.56;
  root.add(turret);

  if (decalTex) {
    const decal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.97, 1.02, 0.26, 32, 1, true, -0.52, 1.04),
      new THREE.MeshStandardMaterial({
        map: decalTex,
        transparent: true,
        roughness: 0.42,
        depthWrite: false,
      })
    );
    decal.position.y = 0.54;
    root.add(decal);
  }

  // Motorized 360° pan/tilt dark optical core
  const ptzCore = new THREE.Group();
  const coreSphere = new THREE.Mesh(new THREE.SphereGeometry(0.86, 40, 28), darkHousing);
  coreSphere.position.y = -0.18;
  const zoomLensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.4, 32), brushedMetal);
  zoomLensBarrel.rotation.x = Math.PI / 2 + 0.18;
  zoomLensBarrel.position.set(0, -0.26, 0.72);
  const zoomGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.24, 32),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: lensTex || null, roughness: 0.04, clearcoat: 1.0 })
  );
  zoomGlass.position.set(0, -0.295, 0.91);
  zoomGlass.rotation.x = 0.18;
  ptzCore.add(coreSphere, zoomLensBarrel, zoomGlass);
  setExplode(ptzCore, 0, -0.35, 0);
  root.add(ptzCore);

  // Lower protective tinted dome skirt
  const lowerDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.92, 44, 24, 0, Math.PI * 2, Math.PI * 0.54, Math.PI * 0.46),
    new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      roughness: 0.04,
      clearcoat: 1.0,
      transparent: true,
      opacity: isSoftwareGl ? 0.28 : 0.24,
      depthWrite: false,
    })
  );
  lowerDome.position.y = -0.18;
  lowerDome.renderOrder = 10;
  setExplode(lowerDome, 0, -0.85, 0);
  root.add(lowerDome);

  enableShadows(root);
  return root;
}

export function buildHardwareGroup(type, options = {}) {
  const isSoftwareGl = Boolean(options?.isSoftwareGl);
  const anisotropy = Number(options?.anisotropy || 4);
  const brandMark = resolveHardwareBrandMark(options?.product || null, type);

  if (type === 'camera-dome') {
    return buildDomeCamera({ isSoftwareGl, brandMark, anisotropy });
  }
  if (type === 'camera-bullet') {
    return buildBulletCamera({ isSoftwareGl, brandMark, anisotropy });
  }
  if (type === 'camera-ptz') {
    return buildPtzCamera({ isSoftwareGl, brandMark, anisotropy });
  }

  const group = new THREE.Group();

  const darkSteel = makeMat(0x1b2636, 0.78, 0.34);
  const charcoalSteel = makeMat(0x2a374b, 0.72, 0.38);
  const lightAlloy = makeMat(0xcbd5e1, 0.85, 0.24);
  const brightSilver = makeMat(0xe2e8f0, 0.9, 0.18);
  const navyChassis = makeMat(0x0f4c81, 0.62, 0.32);
  const whitePolymer = makeMat(0xedeff3, 0.08, 0.38);
  const darkPolymer = makeMat(0x111827, 0.18, 0.58);
  const copperGold = makeMat(0xd97706, 0.9, 0.2);
  const ledGreen = makeMat(0x10b981, 0.1, 0.3, { emissive: 0x10b981, emissiveIntensity: 1.2 });
  const ledCyan = makeMat(0x0ea5e9, 0.1, 0.3, { emissive: 0x0ea5e9, emissiveIntensity: 1.0 });
  const ledAmber = makeMat(0xf59e0b, 0.1, 0.3, { emissive: 0xf59e0b, emissiveIntensity: 0.95 });
  const glassPane = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    metalness: 0.04,
    roughness: 0.05,
    clearcoat: 1.0,
    transparent: true,
    opacity: isSoftwareGl ? 0.32 : 0.28,
    depthWrite: false,
  });

  switch (type) {
    case 'rack-wall': {
      const body = new THREE.Mesh(makeBox(2.1, 1.85, 1.45), darkSteel);
      group.add(body);
      for (const sx of [-1.06, 1.06]) {
        const vent = new THREE.Mesh(makeBox(0.04, 1.1, 0.85), charcoalSteel);
        vent.position.set(sx, 0, 0);
        setExplode(vent, sx * 0.35, 0, 0);
        group.add(vent);
      }
      const fanTop = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 24), navyChassis);
      fanTop.position.set(0, 0.96, 0);
      setExplode(fanTop, 0, 0.45, 0);
      group.add(fanTop);
      const eqUnit = new THREE.Mesh(makeBox(1.75, 0.24, 0.7), navyChassis);
      eqUnit.position.set(0, 0.2, 0.1);
      setExplode(eqUnit, 0, 0, 0.35);
      group.add(eqUnit);
      const door = new THREE.Group();
      const glass = new THREE.Mesh(makeBox(1.82, 1.6, 0.03), glassPane);
      glass.renderOrder = 8;
      const handle = new THREE.Mesh(makeBox(0.06, 0.24, 0.08), lightAlloy);
      handle.position.set(0.86, 0, 0.05);
      door.add(glass, handle);
      door.position.z = 0.76;
      setExplode(door, 0, 0, 0.85);
      group.add(door);
      break;
    }

    case 'rack-floor':
    case 'rack-open': {
      const isOpen = type === 'rack-open';
      const w = 1.65;
      const h = 3.1;
      const d = 1.9;
      const plinth = new THREE.Mesh(makeBox(w + 0.06, 0.14, d + 0.06), charcoalSteel);
      plinth.position.y = -h / 2 - 0.07;
      group.add(plinth);
      for (const [px, pz] of [
        [-w / 2 + 0.05, -d / 2 + 0.05],
        [w / 2 - 0.05, -d / 2 + 0.05],
        [-w / 2 + 0.05, d / 2 - 0.05],
        [w / 2 - 0.05, d / 2 - 0.05],
      ]) {
        const post = new THREE.Mesh(makeBox(0.1, h, 0.1), darkSteel);
        post.position.set(px, 0, pz);
        group.add(post);
      }
      if (!isOpen) {
        const sideL = new THREE.Mesh(makeBox(0.04, h - 0.08, d - 0.12), charcoalSteel);
        sideL.position.x = -w / 2;
        setExplode(sideL, -0.75, 0, 0);
        const sideR = sideL.clone();
        sideR.position.x = w / 2;
        setExplode(sideR, 0.75, 0, 0);
        const frontDoor = new THREE.Mesh(makeBox(w - 0.08, h - 0.08, 0.04), charcoalSteel);
        frontDoor.position.z = d / 2;
        setExplode(frontDoor, 0, 0, 0.85);
        group.add(sideL, sideR, frontDoor);
      }
      for (let idx = 0; idx < 4; idx++) {
        const u = new THREE.Mesh(
          makeBox(w - 0.26, 0.16, d * 0.55),
          idx % 2 === 0 ? navyChassis : lightAlloy
        );
        u.position.set(0, 0.9 - idx * 0.55, 0.2);
        setExplode(u, 0, 0, 0.25 + idx * 0.12);
        group.add(u);
      }
      break;
    }

    case 'pdu-strip':
    case 'rack-accessory': {
      const bar = new THREE.Mesh(makeBox(3.1, 0.34, 0.45), darkSteel);
      group.add(bar);
      for (let i = 0; i < 6; i++) {
        const outlet = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.06), darkPolymer);
        outlet.position.set(-1.05 + i * 0.42, 0, 0.24);
        setExplode(outlet, 0, 0, 0.25);
        group.add(outlet);
      }
      break;
    }

    case 'nvr-recorder':
    case 'vms-console': {
      const chassis = new THREE.Mesh(makeBox(3.2, 0.78, 2.05), darkSteel);
      group.add(chassis);
      const topLid = new THREE.Mesh(makeBox(3.14, 0.04, 1.98), charcoalSteel);
      topLid.position.y = 0.41;
      setExplode(topLid, 0, 0.62, 0);
      group.add(topLid);
      // 4 hot-swap enterprise HDD drive caddies on front face
      for (let i = 0; i < 4; i++) {
        const bay = new THREE.Mesh(makeBox(0.62, 0.48, 0.12), charcoalSteel);
        bay.position.set(-1.05 + i * 0.68, -0.02, 1.04);
        setExplode(bay, 0, 0, 0.45 + i * 0.08);
        const latch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.05), navyChassis);
        latch.position.set(-1.26 + i * 0.68, -0.02, 1.11);
        const statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), ledGreen);
        statusLed.position.set(-0.82 + i * 0.68, 0.14, 1.11);
        group.add(bay, latch, statusLed);
      }
      for (const sx of [-1, 1]) {
        const ear = new THREE.Mesh(makeBox(0.16, 0.78, 0.06), lightAlloy);
        ear.position.set(sx * 1.66, 0, 0.96);
        group.add(ear);
      }
      break;
    }

    case 'switch-core':
    case 'switch-poe': {
      const isPoe = type === 'switch-poe';
      const chassis = new THREE.Mesh(makeBox(3.4, 0.44, 1.75), isPoe ? charcoalSteel : navyChassis);
      group.add(chassis);
      const topCover = new THREE.Mesh(makeBox(3.34, 0.04, 1.68), darkSteel);
      topCover.position.y = 0.23;
      setExplode(topCover, 0, 0.65, 0);
      group.add(topCover);
      for (const sx of [-1, 1]) {
        const ear = new THREE.Mesh(makeBox(0.18, 0.44, 0.06), lightAlloy);
        ear.position.set(sx * 1.78, 0, 0.82);
        group.add(ear);
      }
      for (let i = 0; i < 12; i++) {
        for (let r = 0; r < 2; r++) {
          const port = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, 0.06), darkPolymer);
          port.position.set(-1.2 + i * 0.175, r === 0 ? 0.08 : -0.07, 0.88);
          group.add(port);
        }
      }
      for (let i = 0; i < 4; i++) {
        const sfp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.08), brightSilver);
        sfp.position.set(1.0 + i * 0.17, 0, 0.88);
        group.add(sfp);
      }
      for (let i = 0; i < 3; i++) {
        const led = new THREE.Mesh(
          new THREE.SphereGeometry(0.025, 10, 10),
          i === 0 ? ledGreen : isPoe ? ledAmber : ledCyan
        );
        led.position.set(-1.52 + i * 0.08, 0.12, 0.88);
        group.add(led);
      }
      break;
    }

    case 'sfp-transceiver': {
      const body = new THREE.Mesh(makeBox(0.65, 0.34, 1.95), brightSilver);
      const lcDuplex = new THREE.Mesh(makeBox(0.52, 0.26, 0.35), makeMat(0x0284c7, 0.25, 0.35));
      lcDuplex.position.z = 1.08;
      setExplode(lcDuplex, 0, 0, 0.45);
      const goldEdge = new THREE.Mesh(makeBox(0.45, 0.06, 0.3), copperGold);
      goldEdge.position.z = -1.05;
      group.add(body, lcDuplex, goldEdge);
      break;
    }

    case 'media-converter':
    case 'poe-injector': {
      const box = new THREE.Mesh(makeBox(1.5, 0.42, 1.05), darkSteel);
      const topPlate = new THREE.Mesh(makeBox(1.44, 0.04, 0.98), navyChassis);
      topPlate.position.y = 0.22;
      setExplode(topPlate, 0, 0.5, 0);
      const rjPort = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.08), darkPolymer);
      rjPort.position.set(-0.35, 0, 0.54);
      const scPort = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.12), ledCyan);
      scPort.position.set(0.32, 0, 0.55);
      group.add(box, topPlate, rjPort, scPort);
      break;
    }

    case 'patch-panel':
    case 'fiber-enclosure': {
      const isFiber = type === 'fiber-enclosure';
      const panel = new THREE.Mesh(makeBox(3.3, 0.38, isFiber ? 1.8 : 0.42), darkSteel);
      group.add(panel);
      for (let i = 0; i < (isFiber ? 12 : 24); i++) {
        const port = new THREE.Mesh(
          new THREE.BoxGeometry(isFiber ? 0.16 : 0.095, 0.12, 0.06),
          isFiber ? makeMat(0x06b6d4, 0.3, 0.35) : copperGold
        );
        port.position.set(-1.35 + i * (isFiber ? 0.24 : 0.118), 0, isFiber ? 0.91 : 0.22);
        group.add(port);
      }
      break;
    }

    case 'cable-box': {
      const carton = new THREE.Mesh(makeBox(2.1, 2.0, 1.55), whitePolymer);
      const stripe = new THREE.Mesh(makeBox(2.12, 0.28, 1.57), navyChassis);
      stripe.position.y = 0.4;
      const topFlap = new THREE.Mesh(makeBox(2.12, 0.06, 1.57), makeMat(0xe2e8f0, 0.1, 0.6));
      topFlap.position.y = 1.03;
      setExplode(topFlap, 0, 0.65, 0);
      const coil = new THREE.Mesh(
        new THREE.TorusGeometry(0.55, 0.18, 16, 36),
        makeMat(0x0284c7, 0.2, 0.45)
      );
      coil.rotation.x = Math.PI / 2;
      setExplode(coil, 0, 0.35, 0);
      group.add(carton, stripe, topFlap, coil);
      break;
    }

    case 'cable-reel': {
      const flangeL = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.1, 32), darkSteel);
      flangeL.rotation.z = Math.PI / 2;
      flangeL.position.x = -0.7;
      setExplode(flangeL, -0.45, 0, 0);
      const flangeR = flangeL.clone();
      flangeR.position.x = 0.7;
      setExplode(flangeR, 0.45, 0, 0);
      const drumCore = new THREE.Mesh(
        new THREE.CylinderGeometry(0.88, 0.88, 1.32, 32),
        makeMat(0x06b6d4, 0.22, 0.42)
      );
      drumCore.rotation.z = Math.PI / 2;
      group.add(flangeL, flangeR, drumCore);
      break;
    }

    case 'patch-cord': {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.3, 0.15, 0.4),
        new THREE.Vector3(-0.7, -0.25, 0.9),
        new THREE.Vector3(0.0, 0.35, -0.7),
        new THREE.Vector3(0.7, -0.25, -0.9),
        new THREE.Vector3(1.3, 0.15, -0.3),
      ]);
      const cord = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 48, 0.065, 12, false),
        makeMat(0xf97316, 0.15, 0.4)
      );
      group.add(cord);
      break;
    }

    case 'tester-handheld': {
      const body = new THREE.Mesh(makeBox(1.42, 2.35, 0.46), makeMat(0x0284c7, 0.2, 0.45));
      const screen = new THREE.Mesh(
        makeBox(1.06, 0.92, 0.05),
        makeMat(0x0f172a, 0.1, 0.15, { emissive: 0x0ea5e9, emissiveIntensity: 0.45 })
      );
      screen.position.set(0, 0.45, 0.24);
      setExplode(screen, 0, 0, 0.4);
      const keypad = new THREE.Mesh(makeBox(1.04, 0.65, 0.05), charcoalSteel);
      keypad.position.set(0, -0.52, 0.24);
      group.add(body, screen, keypad);
      break;
    }

    case 'router-ap': {
      const dome = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.38, 0.32, 40), whitePolymer);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.032, 12, 40), ledCyan);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.17;
      group.add(dome, ring);
      break;
    }

    case 'access-controller': {
      const cabinet = new THREE.Mesh(makeBox(2.05, 2.45, 0.65), charcoalSteel);
      const pcb = new THREE.Mesh(makeBox(1.55, 1.75, 0.08), makeMat(0x059669, 0.3, 0.45));
      pcb.position.z = 0.25;
      const door = new THREE.Mesh(makeBox(2.0, 2.4, 0.06), makeMat(0x475569, 0.65, 0.35));
      door.position.z = 0.36;
      setExplode(door, 0, 0, 0.85);
      group.add(cabinet, pcb, door);
      break;
    }

    default: {
      const chassis = new THREE.Mesh(makeBox(2.0, 0.8, 1.4), darkSteel);
      const cover = new THREE.Mesh(makeBox(1.92, 0.08, 1.32), navyChassis);
      cover.position.y = 0.44;
      setExplode(cover, 0, 0.45, 0);
      const badge = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.18, 0.08), ledCyan);
      badge.position.set(0, 0, 0.72);
      group.add(chassis, cover, badge);
      break;
    }
  }

  enableShadows(group);
  return group;
}
