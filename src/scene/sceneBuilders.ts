import * as THREE from 'three';

export type PersonArchetype =
  | 'moallem'
  | 'belya'
  | 'chef'
  | 'barista'
  | 'delivery'
  | 'staff'
  | 'woman_abaya'
  | 'woman_dress'
  | 'woman_blouse_pants'
  | 'college_girl'
  | 'man_beard'
  | 'man_clean'
  | 'man_bald'
  | 'man_suit'
  | 'man_shirt_pants'
  | 'man_galabeya'
  | 'youth_casual'
  | 'college_boy'
  | 'elderly_man'
  | 'elderly_woman'
  | 'school_kid'
  | 'kid_casual'
  | 'blogger';

export interface CharacterRig {
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  headGroup: THREE.Group;
  torsoGroup: THREE.Group;
  animMode: 'walk' | 'work' | 'idle' | 'film' | 'talk' | 'take_order' | 'pay';
  phase: number;
  cashProp?: THREE.Mesh;
  orderProp?: THREE.Group;
}

export function createAsphaltTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1d232e';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4500; i++) {
    const v = 22 + Math.floor(Math.random() * 34);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMicroRoughnessMap(base = 175, variance = 60, repeatX = 14, repeatY = 3): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.max(0, Math.min(255, base + Math.floor((Math.random() - 0.5) * variance)));
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

/**
 * Subdivision Surface helper:
 * Creates a smooth organic LatheGeometry Copper Ful Pot with rolled rim, neck, and belly
 * (high subdivision 36 radial x 24 profile segments with smooth interpolated normals).
 */
export function createSubdividedCopperPot(): THREE.Group {
  const grp = new THREE.Group();
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24, 0.02),
    new THREE.Vector2(0.36, 0.14),
    new THREE.Vector2(0.41, 0.3),
    new THREE.Vector2(0.38, 0.46),
    new THREE.Vector2(0.24, 0.58),
    new THREE.Vector2(0.21, 0.68),
    new THREE.Vector2(0.26, 0.74),
    new THREE.Vector2(0.22, 0.76),
    new THREE.Vector2(0.18, 0.68),
  ];
  const geo = new THREE.LatheGeometry(pts, 36);
  geo.computeVertexNormals();

  const copperMat = new THREE.MeshPhysicalMaterial({
    color: 0xd97706,
    metalness: 0.94,
    roughness: 0.16,
    clearcoat: 0.65,
    clearcoatRoughness: 0.12,
    reflectivity: 1.0,
    bumpMap: createMicroRoughnessMap(140, 80, 4, 4),
    bumpScale: 0.008,
  });

  const potMesh = new THREE.Mesh(geo, copperMat);
  potMesh.castShadow = true;
  potMesh.receiveShadow = true;
  grp.add(potMesh);

  // Brass side handles
  const handleMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    metalness: 0.95,
    roughness: 0.14,
  });
  [-0.36, 0.36].forEach((hx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 12, 24), handleMat);
    ring.position.set(hx, 0.42, 0);
    ring.rotation.y = Math.PI / 2;
    grp.add(ring);
  });

  return grp;
}

/**
 * Creates a soft ray-traced-style ambient occlusion contact shadow disc under characters & vehicles.
 */
export function createContactShadow(radius = 0.42): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0,0,0,0.48)');
  grad.addColorStop(0.65, 'rgba(0,0,0,0.18)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.015;
  return m;
}

export function createSidewalkTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  // Clean bright warm-stone large plaza tiles matching the reference screenshots!
  ctx.fillStyle = '#d8d3cb';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#aba49a';
  ctx.lineWidth = 4;
  const step = 128;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      const shade = 212 + Math.floor(Math.random() * 14);
      ctx.fillStyle = `rgb(${shade},${shade - 4},${shade - 9})`;
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      ctx.strokeRect(x, y, step, step);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGrassTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#4d7c0f';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4200; i++) {
    const g = 105 + Math.floor(Math.random() * 55);
    ctx.fillStyle = `rgb(${Math.floor(g * 0.55)},${g},${Math.floor(g * 0.22)})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createShopTileTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  for (let y = 0; y < 256; y += 64) {
    for (let x = 0; x < 256; x += 64) {
      const even = ((x + y) / 64) % 2 === 0;
      ctx.fillStyle = even ? '#d9f2d0' : '#cbe8c2';
      ctx.fillRect(x, y, 64, 64);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPatioUmbrella(color = 0xe8b86d): THREE.Group {
  const g = new THREE.Group();
  // Heavy chrome/stone base
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.48, 0.14, 16),
    new THREE.MeshPhysicalMaterial({ color: 0xcbd5e1, metalness: 0.75, roughness: 0.25 })
  );
  base.position.y = 0.07;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  // Pole
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 2.75, 10),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.3 })
  );
  pole.position.y = 1.42;
  pole.castShadow = true;
  g.add(pole);

  // Octagonal warm canvas canopy
  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(1.75, 0.62, 10),
    new THREE.MeshPhysicalMaterial({ color, roughness: 0.85, sheen: 0.3 })
  );
  canopy.position.y = 2.68;
  canopy.castShadow = true;
  g.add(canopy);

  // Finial cap
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.5 })
  );
  cap.position.y = 3.0;
  g.add(cap);
  return g;
}

export function createParkBench(): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb4692c, roughness: 0.72 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.65, roughness: 0.4 });

  // Iron legs & armrests
  [-0.95, 0.95].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, 0.58), ironMat);
    leg.position.set(lx, 0.26, 0);
    leg.castShadow = true;
    g.add(leg);
    const backPost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.08), ironMat);
    backPost.position.set(lx, 0.66, -0.26);
    backPost.rotation.x = -0.18;
    g.add(backPost);
  });

  // Wooden seat slats
  [-0.14, 0.02, 0.18].forEach((sz) => {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.06, 0.12), woodMat);
    slat.position.set(0, 0.46, sz);
    slat.castShadow = true;
    g.add(slat);
  });
  // Wooden backrest slats
  [0.64, 0.8].forEach((sy) => {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.11, 0.05), woodMat);
    slat.position.set(0, sy, -0.25);
    slat.castShadow = true;
    g.add(slat);
  });
  return g;
}

export function createCoolerBox(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.48, 0.46),
    new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, roughness: 0.35, clearcoat: 0.4 })
  );
  body.position.y = 0.24;
  body.castShadow = true;
  g.add(body);
  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.1, 0.5),
    new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.3, clearcoat: 0.5 })
  );
  lid.position.y = 0.5;
  lid.castShadow = true;
  g.add(lid);
  return g;
}

export function createChalkboardSign(title = 'فول • طعمية'): THREE.Group {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 });
  const boardMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });

  [-1, 1].forEach((side) => {
    const panel = new THREE.Group();
    panel.rotation.x = side * 0.22;
    panel.position.z = side * 0.16;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.92, 0.05), frameMat);
    frame.position.y = 0.46;
    frame.castShadow = true;
    panel.add(frame);
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.76, 0.06), boardMat);
    board.position.y = 0.48;
    panel.add(board);
    g.add(panel);
  });
  void title;
  return g;
}

export function createWoodTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#854d0e';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? '#78350f' : '#92400e';
    ctx.fillRect(0, y, 256, 30);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, y + 30, 256, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStripedAwningTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  for (let x = 0; x < 256; x += 32) {
    ctx.fillStyle = (x / 32) % 2 === 0 ? '#dc2626' : '#fef3c7';
    ctx.fillRect(x, 0, 32, 128);
  }
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 116, 256, 12);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface HorseRig {
  legs: THREE.Group[];
  headGroup: THREE.Group;
  tail: THREE.Object3D;
  wheels: THREE.Object3D[];
  phase: number;
}

const SKIN_TONES = [0xe4b892, 0xd8a175, 0xc98c5c, 0xedb996, 0xb87b4b];
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export function createRealisticCharacter(
  archetype: PersonArchetype,
  animMode: 'walk' | 'work' | 'idle' | 'film' | 'talk' | 'take_order' | 'pay' = 'idle',
  options?: { scale?: number; colorOverride?: number; skinOverride?: number }
): THREE.Group {
  const g = new THREE.Group();
  const skinColor = options?.skinOverride ?? pick(SKIN_TONES);

  // Pick realistic Egyptian street clothing palettes per archetype
  let topColor = options?.colorOverride ?? 0x2563eb;
  let bottomColor = 0x1e293b;
  let scarfColor = 0xf5d0fe;
  let isRobe = false;
  let isDress = false;
  let isFemale = false;
  let isElderly = false;
  let isBald = false;
  let hasBeard = false;
  let hasMustache = false;
  let hasGlasses = false;
  let hasBackpack = false;
  let hasHandbag = false;
  let hasBriefcase = false;
  let hasCane = false;
  let hasTaqiyah = false;
  let hasCap = false;
  let hasChefHat = false;
  let hasApron = false;
  let hasTie = false;
  let hasPhone = false;
  let hasHijab = false;

  switch (archetype) {
    case 'moallem':
      topColor = 0x1e3a8a;
      isRobe = true;
      hasApron = true;
      hasMustache = true;
      hasTaqiyah = true;
      break;
    case 'belya':
      topColor = 0x059669;
      bottomColor = 0x1e293b;
      hasApron = true;
      break;
    case 'chef':
      topColor = 0xf8fafc;
      bottomColor = 0x0f172a;
      hasChefHat = true;
      hasApron = true;
      hasMustache = true;
      break;
    case 'barista':
      topColor = 0x78350f;
      bottomColor = 0x18181b;
      hasApron = true;
      hasCap = true;
      break;
    case 'delivery':
      topColor = 0xdc2626;
      bottomColor = 0x1e293b;
      hasCap = true;
      break;
    case 'staff':
      topColor = 0x0284c7;
      bottomColor = 0x0f172a;
      hasApron = true;
      break;
    case 'woman_abaya':
      topColor = pick([0x18181b, 0x312e81, 0x3f1d38, 0x064e3b]);
      scarfColor = pick([0xf5d0fe, 0xfde68a, 0xe0e7ff, 0xfecdd3]);
      isRobe = true;
      isFemale = true;
      hasHijab = true;
      hasHandbag = true;
      break;
    case 'woman_dress':
      topColor = pick([0xe11d48, 0x0d9488, 0x9333ea, 0xd97706, 0x2563eb]);
      scarfColor = 0xfef3c7;
      isDress = true;
      isFemale = true;
      hasHijab = Math.random() < 0.45;
      hasHandbag = true;
      break;
    case 'woman_blouse_pants':
      topColor = pick([0xf43f5e, 0xec4899, 0x38bdf8, 0xf59e0b, 0x10b981, 0xf8fafc]);
      bottomColor = pick([0x1e3a8a, 0x18181b, 0x334155]);
      scarfColor = pick([0xfef08a, 0xfbcfe8, 0xffffff]);
      isFemale = true;
      hasHijab = Math.random() < 0.65;
      hasHandbag = true;
      break;
    case 'college_girl':
      topColor = pick([0xec4899, 0x8b5cf6, 0x06b6d4, 0xf97316, 0x84cc16]);
      bottomColor = 0x1d4ed8;
      scarfColor = 0xfef9c3;
      isFemale = true;
      hasHijab = Math.random() < 0.55;
      hasBackpack = true;
      break;
    case 'man_beard':
      topColor = pick([0x334155, 0x0f766e, 0x7c2d12, 0x1e40af]);
      bottomColor = 0x1e293b;
      hasBeard = true;
      break;
    case 'man_clean':
      topColor = pick([0x0284c7, 0x475569, 0x15803d, 0xb91c1c]);
      bottomColor = 0x1f2937;
      break;
    case 'man_bald':
      topColor = pick([0x475569, 0x1e3a8a, 0x78350f, 0x065f46]);
      bottomColor = 0x18181b;
      isBald = true;
      hasMustache = Math.random() < 0.5;
      break;
    case 'man_suit':
      topColor = pick([0x0f172a, 0x1e293b, 0x172554, 0x374151]);
      bottomColor = topColor;
      hasTie = true;
      hasBriefcase = true;
      break;
    case 'man_shirt_pants':
      topColor = pick([0xe0f2fe, 0xfef3c7, 0xdcfce7, 0xf1f5f9, 0xbae6fd]);
      bottomColor = pick([0x1e293b, 0x3f3f46, 0x1e3a8a]);
      break;
    case 'man_galabeya':
      topColor = pick([0xf1f5f9, 0xd6d3d1, 0x1e3a8a, 0x78350f, 0x334155]);
      isRobe = true;
      hasTaqiyah = true;
      hasMustache = true;
      break;
    case 'youth_casual':
      topColor = pick([0x16a34a, 0xea580c, 0x2563eb, 0xdc2626, 0x7c3aed, 0xeab308]);
      bottomColor = 0x1e40af;
      break;
    case 'college_boy':
      topColor = pick([0x0ea5e9, 0x10b981, 0xf59e0b, 0x6366f1]);
      bottomColor = 0x1e293b;
      hasBackpack = true;
      break;
    case 'elderly_man':
      topColor = pick([0xf8fafc, 0xe7e5e4, 0xcbd5e1]);
      isRobe = true;
      isElderly = true;
      hasBeard = true;
      hasGlasses = true;
      hasTaqiyah = true;
      hasCane = true;
      break;
    case 'elderly_woman':
      topColor = pick([0x1e1b4b, 0x1f2937, 0x3b0764]);
      scarfColor = 0xf1f5f9;
      isRobe = true;
      isFemale = true;
      isElderly = true;
      hasHijab = true;
      hasGlasses = true;
      hasCane = true;
      break;
    case 'school_kid':
      topColor = pick([0x1d4ed8, 0x0369a1, 0x9f1239]);
      bottomColor = 0x0f172a;
      hasBackpack = true;
      break;
    case 'kid_casual':
      topColor = pick([0xfacc15, 0xf97316, 0xec4899, 0x22c55e, 0x38bdf8]);
      bottomColor = 0x1e40af;
      break;
    case 'blogger':
      topColor = 0xec4899;
      bottomColor = 0x0f172a;
      hasPhone = true;
      break;
  }

  // Physically-Based Materials (PBR) with subtle subsurface-like sheen on skin & fabric
  const skinMat = new THREE.MeshPhysicalMaterial({
    color: skinColor,
    roughness: 0.48,
    metalness: 0.02,
    sheen: 0.25,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(0xffe4cc),
  });
  const clothMat = new THREE.MeshPhysicalMaterial({
    color: topColor,
    roughness: 0.82,
    sheen: 0.45,
    sheenRoughness: 0.75,
  });
  const pantsMat = new THREE.MeshPhysicalMaterial({ color: bottomColor, roughness: 0.85, sheen: 0.2 });
  const hairColor = isElderly ? 0xe2e8f0 : pick([0x2d221c, 0x3b2c22, 0x262626, 0x453224]);
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.85 });
  const shoeMat = new THREE.MeshPhysicalMaterial({
    color:
      archetype === 'youth_casual' ||
      archetype === 'college_boy' ||
      archetype === 'college_girl' ||
      archetype === 'kid_casual' ||
      archetype === 'school_kid'
        ? 0xf8fafc
        : 0x1c1917,
    roughness: 0.35,
    clearcoat: 0.4,
  });

  // Soft AO Contact Shadow beneath feet
  g.add(createContactShadow(0.38));

  // ===== 1. SUBDIVIDED SMOOTH ARTICULATED LEGS & SHOES =====
  const buildLeg = (xOff: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOff, 0.74, 0);

    const upper = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.076, 0.24, 8, 16),
      isRobe ? clothMat : isDress ? skinMat : pantsMat
    );
    upper.position.y = -0.19;
    upper.castShadow = true;
    legPivot.add(upper);

    const lower = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.06, 0.22, 8, 16),
      isRobe || isDress ? skinMat : pantsMat
    );
    lower.position.y = -0.52;
    lower.castShadow = true;
    legPivot.add(lower);

    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.11, 6, 12), shoeMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.position.set(0, -0.69, 0.045);
    shoe.castShadow = true;
    legPivot.add(shoe);

    return legPivot;
  };

  const leftLeg = buildLeg(-0.105);
  const rightLeg = buildLeg(0.105);
  g.add(leftLeg, rightLeg);

  // ===== 2. TORSO, SHOULDERS & CLOTHING =====
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.74, 0);
  g.add(torsoGroup);

  const shoulderWidth = isFemale ? 0.2 : 0.24;

  if (isRobe) {
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.28, 0.64, 14), clothMat);
    skirt.position.y = -0.25;
    skirt.castShadow = true;
    torsoGroup.add(skirt);

    const chest = new THREE.Mesh(
      new THREE.CylinderGeometry(isFemale ? 0.19 : 0.225, 0.19, 0.56, 14),
      clothMat
    );
    chest.position.y = 0.28;
    chest.scale.set(1.06, 1, 0.72);
    chest.castShadow = true;
    torsoGroup.add(chest);

    if (!isFemale) {
      const placket = new THREE.Mesh(
        new THREE.BoxGeometry(0.048, 0.26, 0.03),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7 })
      );
      placket.position.set(0, 0.4, 0.155);
      torsoGroup.add(placket);
    }
  } else if (isDress) {
    const dressSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.31, 0.54, 16), clothMat);
    dressSkirt.position.y = -0.14;
    dressSkirt.castShadow = true;
    torsoGroup.add(dressSkirt);

    const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.155, 0.45, 14), clothMat);
    bodice.position.y = 0.33;
    bodice.scale.set(1.04, 1, 0.72);
    bodice.castShadow = true;
    torsoGroup.add(bodice);

    // Waist sash
    const sash = new THREE.Mesh(
      new THREE.CylinderGeometry(0.165, 0.165, 0.055, 14),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7 })
    );
    sash.position.y = 0.13;
    sash.scale.set(1.05, 1, 0.75);
    torsoGroup.add(sash);
  } else {
    const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.18, 0.16, 12), pantsMat);
    waist.position.y = 0.06;
    waist.scale.set(1.06, 1, 0.72);
    torsoGroup.add(waist);

    const belt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.175, 0.175, 0.042, 12),
      new THREE.MeshStandardMaterial({ color: 0x292524 })
    );
    belt.position.y = 0.12;
    belt.scale.set(1.08, 1, 0.74);
    torsoGroup.add(belt);

    const chest = new THREE.Mesh(
      new THREE.CylinderGeometry(isFemale ? 0.19 : 0.22, 0.168, 0.44, 14),
      clothMat
    );
    chest.position.y = 0.35;
    chest.scale.set(1.1, 1, 0.72);
    chest.castShadow = true;
    torsoGroup.add(chest);
  }

  // Shoulders
  const shGeo = new THREE.SphereGeometry(isFemale ? 0.082 : 0.094, 10, 10);
  [-shoulderWidth, shoulderWidth].forEach((sx) => {
    const sh = new THREE.Mesh(shGeo, clothMat);
    sh.position.set(sx, 0.5, 0);
    torsoGroup.add(sh);
  });

  // School uniform white collar
  if (archetype === 'school_kid') {
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.15, 0.07, 10),
      new THREE.MeshStandardMaterial({ color: 0xffffff })
    );
    collar.position.set(0, 0.55, 0.02);
    torsoGroup.add(collar);
  }

  // Suit shirt & tie
  if (hasTie) {
    const shirt = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.34, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xffffff })
    );
    shirt.position.set(0, 0.38, 0.15);
    torsoGroup.add(shirt);
    const tie = new THREE.Mesh(
      new THREE.BoxGeometry(0.044, 0.29, 0.034),
      new THREE.MeshStandardMaterial({ color: pick([0xdc2626, 0x0284c7, 0xb45309]) })
    );
    tie.position.set(0, 0.36, 0.164);
    torsoGroup.add(tie);
  }

  // Apron
  if (hasApron) {
    const apronColor =
      archetype === 'moallem' || archetype === 'chef'
        ? 0xf8fafc
        : archetype === 'barista'
        ? 0x451a03
        : 0xf59e0b;
    const apron = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.55, 0.04),
      new THREE.MeshStandardMaterial({ color: apronColor, roughness: 0.75 })
    );
    apron.position.set(0, 0.12, 0.162);
    torsoGroup.add(apron);
  }

  // Backpack (school kids & college students)
  if (hasBackpack) {
    const packColor = pick([0xef4444, 0xf59e0b, 0x0ea5e9, 0x10b981, 0x8b5cf6]);
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.34, 0.14),
      new THREE.MeshStandardMaterial({ color: packColor, roughness: 0.7 })
    );
    pack.position.set(0, 0.34, -0.19);
    pack.castShadow = true;
    torsoGroup.add(pack);
  }

  // ===== 3. SUBDIVIDED SMOOTH ARTICULATED ARMS & HANDS =====
  const buildArm = (side: -1 | 1) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * (shoulderWidth + 0.02), 0.49, 0);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.17, 8, 14), clothMat);
    upperArm.position.y = -0.14;
    upperArm.castShadow = true;
    armPivot.add(upperArm);

    const longSleeve = isRobe || hasTie || archetype === 'man_shirt_pants' || archetype === 'chef';
    const forearm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.046, 0.16, 8, 14),
      longSleeve ? clothMat : skinMat
    );
    forearm.position.y = -0.37;
    forearm.castShadow = true;
    armPivot.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), skinMat);
    hand.position.y = -0.51;
    armPivot.add(hand);

    return armPivot;
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  torsoGroup.add(leftArm, rightArm);

  if (hasBriefcase) {
    const brief = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.24, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.4 })
    );
    brief.position.set(-0.02, -0.61, 0.02);
    leftArm.add(brief);
  }
  if (hasHandbag) {
    const bag = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.19, 0.21),
      new THREE.MeshStandardMaterial({ color: pick([0x7c2d12, 0x18181b, 0x991b1b, 0xb45309]) })
    );
    bag.position.set(0.02, -0.57, 0.04);
    rightArm.add(bag);
  }
  if (hasCane) {
    const cane = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.015, 0.86, 8),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5 })
    );
    cane.position.set(0.02, -0.85, 0.08);
    rightArm.add(cane);
  }
  if (hasPhone) {
    const phone = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.14, 0.07),
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.9,
      })
    );
    phone.position.set(0, -0.54, 0.08);
    rightArm.add(phone);
    rightArm.rotation.x = -1.25;
  }

  // ===== 4. NECK, SCULPTED HEAD & CRISP FACIAL FEATURES =====
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.57, 0);
  torsoGroup.add(headGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.12, 10), skinMat);
  neck.position.y = 0.05;
  headGroup.add(neck);

  // Clean smooth oval head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.162, 20, 18), skinMat);
  head.position.y = 0.215;
  head.scale.set(0.92, 1.07, 0.94);
  head.castShadow = true;
  headGroup.add(head);

  // Ears
  [-0.148, 0.148].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), skinMat);
    ear.position.set(ex, 0.215, -0.01);
    ear.scale.set(0.45, 1.05, 0.75);
    headGroup.add(ear);
  });

  // Sculpted Nose (cleanly in front of face plane z ≈ 0.152)
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.048, 8), skinMat);
  nose.position.set(0, 0.205, 0.162);
  nose.rotation.x = Math.PI / 2.1;
  headGroup.add(nose);

  // Crisp Eyes (whites + iris/pupil) & Eyebrows cleanly offset in front of skin
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15 });
  [-0.052, 0.052].forEach((ex) => {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.021, 10, 10), eyeWhiteMat);
    sclera.position.set(ex, 0.242, 0.142);
    sclera.scale.set(1.15, 0.88, 0.65);
    headGroup.add(sclera);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), pupilMat);
    pupil.position.set(ex, 0.242, 0.154);
    pupil.scale.set(1, 1, 0.6);
    headGroup.add(pupil);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.012, 0.014), hairMat);
    brow.position.set(ex, 0.276, 0.149);
    headGroup.add(brow);
  });

  // Clean Smile / Mouth
  const mouth = new THREE.Mesh(
    new THREE.BoxGeometry(0.054, 0.013, 0.012),
    new THREE.MeshStandardMaterial({ color: isFemale ? 0xe11d48 : 0x9f1239, roughness: 0.5 })
  );
  mouth.position.set(0, 0.154, 0.148);
  headGroup.add(mouth);

  // Neat Trimmed Jaw Beard (stays BELOW the mouth — never covers face!)
  if (hasBeard) {
    const chinBeard = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), hairMat);
    chinBeard.position.set(0, 0.108, 0.068);
    chinBeard.scale.set(1.15, 0.68, 0.88);
    headGroup.add(chinBeard);
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.018, 0.016), hairMat);
    stache.position.set(0, 0.172, 0.152);
    headGroup.add(stache);
  } else if (hasMustache) {
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.022, 0.018), hairMat);
    stache.position.set(0, 0.174, 0.153);
    headGroup.add(stache);
  }

  if (hasGlasses) {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8 });
    [-0.052, 0.052].forEach((gx) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.005, 6, 14), frameMat);
      ring.position.set(gx, 0.242, 0.165);
      headGroup.add(ring);
    });
  }

  // ===== 5. HAIR, OPEN-FRONT HIJAB, BALD, HATS =====
  if (hasHijab) {
    const hijabMat = new THREE.MeshStandardMaterial({ color: scarfColor, roughness: 0.72 });
    // Back & top hood positioned BEHIND face plane so face is 100% visible!
    const backHood = new THREE.Mesh(new THREE.SphereGeometry(0.172, 16, 14), hijabMat);
    backHood.position.set(0, 0.228, -0.055);
    backHood.scale.set(1.02, 1.08, 0.96);
    headGroup.add(backHood);

    // Forehead scarf rim framing the top & sides of the face cleanly
    const faceFrame = new THREE.Mesh(
      new THREE.TorusGeometry(0.145, 0.032, 10, 20),
      hijabMat
    );
    faceFrame.position.set(0, 0.218, 0.068);
    faceFrame.scale.set(0.96, 1.08, 0.8);
    headGroup.add(faceFrame);

    // Neck & shoulder drape
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.21, 0.18, 14), hijabMat);
    drape.position.set(0, 0.045, -0.02);
    headGroup.add(drape);
  } else if (hasChefHat) {
    const hatMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.15, 0.12, 12), hatMat);
    band.position.y = 0.36;
    headGroup.add(band);
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.175, 12, 10), hatMat);
    puff.position.y = 0.47;
    puff.scale.set(1.05, 0.85, 1.05);
    headGroup.add(puff);
  } else if (hasTaqiyah) {
    const taqiyah = new THREE.Mesh(
      new THREE.CylinderGeometry(0.142, 0.155, 0.105, 14),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 })
    );
    taqiyah.position.y = 0.37;
    headGroup.add(taqiyah);
  } else if (hasCap) {
    const capMat = new THREE.MeshStandardMaterial({
      color: archetype === 'delivery' ? 0xdc2626 : 0x292524,
      roughness: 0.6,
    });
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.174, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      capMat
    );
    dome.position.y = 0.255;
    headGroup.add(dome);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.02, 0.13), capMat);
    visor.position.set(0, 0.275, 0.175);
    headGroup.add(visor);
  } else if (isBald) {
    // Bald head with realistic side hair fringe only!
    const fringe = new THREE.Mesh(
      new THREE.TorusGeometry(0.15, 0.025, 6, 14, Math.PI),
      hairMat
    );
    fringe.position.set(0, 0.23, -0.02);
    fringe.rotation.x = Math.PI / 2;
    fringe.rotation.z = Math.PI;
    headGroup.add(fringe);
  } else if (isFemale) {
    // Long flowing styled hair for uncovered women/girls
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.176, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6),
      hairMat
    );
    crown.position.set(0, 0.235, -0.015);
    headGroup.add(crown);
    const backHair = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.17, 0.34, 10), hairMat);
    backHair.position.set(0, 0.07, -0.07);
    headGroup.add(backHair);
  } else {
    // Natural sculpted short haircut (sits high on crown & back — leaves forehead completely clear!)
    const hairCrown = new THREE.Mesh(
      new THREE.SphereGeometry(0.166, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.34),
      hairMat
    );
    hairCrown.position.set(0, 0.242, -0.025);
    hairCrown.rotation.x = -0.24;
    hairCrown.scale.set(0.95, 0.92, 0.98);
    headGroup.add(hairCrown);

    // Subtle back-of-head hair taper
    const hairBack = new THREE.Mesh(
      new THREE.SphereGeometry(0.158, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
      hairMat
    );
    hairBack.position.set(0, 0.21, -0.038);
    hairBack.rotation.x = -Math.PI / 2.2;
    hairBack.scale.set(0.93, 0.9, 0.88);
    headGroup.add(hairBack);
  }

  if (options?.scale) {
    g.scale.setScalar(options.scale);
  }

  // Attach hidden interactive props (Egyptian banknotes & wrapped sandwich tray) to hands for live customer-Moallem interactions!
  const cashProp = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.012, 0.09),
    new THREE.MeshStandardMaterial({
      color: 0x16a34a,
      emissive: 0x22c55e,
      emissiveIntensity: 0.45,
      roughness: 0.4,
    })
  );
  cashProp.position.set(0, -0.54, 0.08);
  cashProp.visible = false;
  rightArm.add(cashProp);

  const orderProp = new THREE.Group();
  const paperWrap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.22, 8),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 })
  );
  paperWrap.rotation.z = Math.PI / 2;
  orderProp.add(paperWrap);
  const fulFill = new THREE.Mesh(
    new THREE.SphereGeometry(0.048, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0x92400e })
  );
  fulFill.position.x = 0.09;
  orderProp.add(fulFill);
  orderProp.position.set(0, -0.54, 0.1);
  orderProp.visible = false;
  leftArm.add(orderProp);

  const rig: CharacterRig = {
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    headGroup,
    torsoGroup,
    animMode,
    phase: Math.random() * Math.PI * 2,
    cashProp,
    orderProp,
  };
  g.userData.rig = rig;
  return g;
}

export function animateCharacterRig(obj: THREE.Object3D, nowSec: number, speedMult = 1) {
  const rig = obj.userData.rig as CharacterRig | undefined;
  if (!rig) return;
  const t = nowSec * speedMult + rig.phase;

  if (rig.cashProp) rig.cashProp.visible = rig.animMode === 'pay';
  if (rig.orderProp) rig.orderProp.visible = rig.animMode === 'take_order';

  const lerp = (a: number, b: number, f = 0.14) => a + (b - a) * f;

  if (rig.animMode === 'walk') {
    const stride = Math.sin(t * 5.8);
    rig.leftLeg.rotation.x = lerp(rig.leftLeg.rotation.x, stride * 0.48);
    rig.rightLeg.rotation.x = lerp(rig.rightLeg.rotation.x, -stride * 0.48);
    rig.leftArm.rotation.x = lerp(rig.leftArm.rotation.x, -stride * 0.36);
    rig.rightArm.rotation.x = lerp(rig.rightArm.rotation.x, stride * 0.36);
    rig.torsoGroup.position.y = 0.74 + Math.abs(stride) * 0.025;
    rig.headGroup.rotation.y = lerp(rig.headGroup.rotation.y, Math.sin(t * 1.2) * 0.09);
    rig.headGroup.rotation.x = lerp(rig.headGroup.rotation.x, 0);
  } else if (rig.animMode === 'work') {
    // Moallem / Staff smoothly preparing & scooping food at counter height
    rig.leftLeg.rotation.x = lerp(rig.leftLeg.rotation.x, 0);
    rig.rightLeg.rotation.x = lerp(rig.rightLeg.rotation.x, 0);
    rig.rightArm.rotation.x = lerp(rig.rightArm.rotation.x, -0.62 + Math.sin(t * 3.8) * 0.22);
    rig.leftArm.rotation.x = lerp(rig.leftArm.rotation.x, -0.45 + Math.cos(t * 3.1) * 0.15);
    rig.torsoGroup.rotation.y = lerp(rig.torsoGroup.rotation.y, Math.sin(t * 1.2) * 0.1);
    rig.headGroup.rotation.y = lerp(rig.headGroup.rotation.y, Math.sin(t * 1.5) * 0.15);
    rig.headGroup.rotation.x = lerp(rig.headGroup.rotation.x, 0.1);
  } else if (rig.animMode === 'talk') {
    // Calm, realistic ordering conversation at counter
    rig.leftLeg.rotation.x = lerp(rig.leftLeg.rotation.x, 0);
    rig.rightLeg.rotation.x = lerp(rig.rightLeg.rotation.x, 0);
    rig.rightArm.rotation.x = lerp(rig.rightArm.rotation.x, -0.38 + Math.sin(t * 2.8) * 0.12);
    rig.leftArm.rotation.x = lerp(rig.leftArm.rotation.x, -0.15 + Math.cos(t * 2.2) * 0.06);
    rig.headGroup.rotation.x = lerp(rig.headGroup.rotation.x, Math.sin(t * 3.2) * 0.07);
    rig.headGroup.rotation.y = lerp(rig.headGroup.rotation.y, Math.sin(t * 1.4) * 0.08);
    rig.torsoGroup.position.y = 0.74 + Math.sin(t * 2.0) * 0.008;
  } else if (rig.animMode === 'take_order') {
    // Natural polite reach to hold wrapped sandwich at waist/counter level
    rig.leftLeg.rotation.x = lerp(rig.leftLeg.rotation.x, 0);
    rig.rightLeg.rotation.x = lerp(rig.rightLeg.rotation.x, 0);
    rig.leftArm.rotation.x = lerp(rig.leftArm.rotation.x, -0.68 + Math.sin(t * 2.0) * 0.05);
    rig.rightArm.rotation.x = lerp(rig.rightArm.rotation.x, -0.32);
    rig.headGroup.rotation.x = lerp(rig.headGroup.rotation.x, 0.08);
    rig.headGroup.rotation.y = lerp(rig.headGroup.rotation.y, 0);
  } else if (rig.animMode === 'pay') {
    // Natural counter-height handoff of green Egyptian banknotes
    rig.leftLeg.rotation.x = lerp(rig.leftLeg.rotation.x, 0);
    rig.rightLeg.rotation.x = lerp(rig.rightLeg.rotation.x, 0);
    rig.rightArm.rotation.x = lerp(rig.rightArm.rotation.x, -0.74 + Math.sin(t * 2.2) * 0.06);
    rig.leftArm.rotation.x = lerp(rig.leftArm.rotation.x, -0.18);
    rig.headGroup.rotation.x = lerp(rig.headGroup.rotation.x, 0.05);
    rig.headGroup.rotation.y = lerp(rig.headGroup.rotation.y, 0);
  } else if (rig.animMode === 'film') {
    rig.leftLeg.rotation.x = lerp(rig.leftLeg.rotation.x, 0);
    rig.rightLeg.rotation.x = lerp(rig.rightLeg.rotation.x, 0);
    rig.rightArm.rotation.x = lerp(rig.rightArm.rotation.x, -0.95 + Math.sin(t * 1.8) * 0.08);
    rig.leftArm.rotation.x = lerp(rig.leftArm.rotation.x, -0.15);
    rig.headGroup.rotation.y = lerp(rig.headGroup.rotation.y, Math.sin(t * 1.3) * 0.16);
  } else {
    rig.leftLeg.rotation.x = lerp(rig.leftLeg.rotation.x, 0);
    rig.rightLeg.rotation.x = lerp(rig.rightLeg.rotation.x, 0);
    rig.torsoGroup.position.y = 0.74 + Math.sin(t * 2.0) * 0.008;
    rig.leftArm.rotation.x = lerp(rig.leftArm.rotation.x, Math.sin(t * 1.4) * 0.04);
    rig.rightArm.rotation.x = lerp(rig.rightArm.rotation.x, -Math.sin(t * 1.4) * 0.04);
    rig.headGroup.rotation.y = lerp(rig.headGroup.rotation.y, Math.sin(t * 1.0) * 0.14);
    rig.headGroup.rotation.x = lerp(rig.headGroup.rotation.x, 0);
  }
}

/**
 * Creates a full walking Egyptian group:
 * - Solo pedestrian
 * - Father + Child
 * - Mother + Child
 * - Full Family (Father + Mother + 2 Kids of different ages)
 * - School Kids walking together
 */
export function createPedestrianGroup(
  kind:
    | 'family_full'
    | 'father_kid'
    | 'mother_kid'
    | 'school_pair'
    | 'college_pair'
    | 'elderly_couple'
    | PersonArchetype
): THREE.Group {
  const grp = new THREE.Group();
  if (kind === 'family_full') {
    const dad = createRealisticCharacter('man_shirt_pants', 'walk');
    dad.position.set(0, 0, -0.45);
    const mom = createRealisticCharacter('woman_abaya', 'walk');
    mom.position.set(-0.2, 0, 0.35);
    const kid1 = createRealisticCharacter('kid_casual', 'walk', { scale: 0.68 });
    kid1.position.set(0.35, 0, -0.05);
    const toddler = createRealisticCharacter('kid_casual', 'walk', { scale: 0.52 });
    toddler.position.set(-0.45, 0, -0.05);
    grp.add(dad, mom, kid1, toddler);
  } else if (kind === 'father_kid') {
    const dad = createRealisticCharacter(pick(['man_beard', 'man_suit', 'man_bald']), 'walk');
    dad.position.set(0, 0, -0.25);
    const kid = createRealisticCharacter('kid_casual', 'walk', { scale: 0.64 });
    kid.position.set(0.15, 0, 0.28);
    grp.add(dad, kid);
  } else if (kind === 'mother_kid') {
    const mom = createRealisticCharacter(pick(['woman_dress', 'woman_blouse_pants', 'woman_abaya']), 'walk');
    mom.position.set(0, 0, -0.25);
    const kid = createRealisticCharacter('school_kid', 'walk', { scale: 0.66 });
    kid.position.set(0.2, 0, 0.28);
    grp.add(mom, kid);
  } else if (kind === 'school_pair') {
    const k1 = createRealisticCharacter('school_kid', 'walk', { scale: 0.72 });
    k1.position.set(0, 0, -0.25);
    const k2 = createRealisticCharacter('school_kid', 'walk', { scale: 0.64 });
    k2.position.set(-0.35, 0, 0.25);
    grp.add(k1, k2);
  } else if (kind === 'college_pair') {
    const b = createRealisticCharacter('college_boy', 'walk');
    b.position.set(0, 0, -0.28);
    const gl = createRealisticCharacter('college_girl', 'walk');
    gl.position.set(-0.25, 0, 0.28);
    grp.add(b, gl);
  } else if (kind === 'elderly_couple') {
    const em = createRealisticCharacter('elderly_man', 'walk');
    em.position.set(0, 0, -0.28);
    const ew = createRealisticCharacter('elderly_woman', 'walk');
    ew.position.set(-0.2, 0, 0.28);
    grp.add(em, ew);
  } else {
    grp.add(createRealisticCharacter(kind, 'walk'));
  }
  return grp;
}

export type VehicleKind =
  | 'alex_taxi'
  | 'sedan'
  | 'suv'
  | 'hatchback'
  | 'pickup'
  | 'microbus'
  | 'city_bus'
  | 'horse_cart';

function addWheels(g: THREE.Group, xPositions: number[], zHalf: number, radius = 0.34) {
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88 });
  const rimMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.88,
    roughness: 0.18,
    clearcoat: 0.9,
  });
  const hubMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 });
  xPositions.forEach((wx) => {
    [-zHalf, zHalf].forEach((wz) => {
      const wheelGrp = new THREE.Group();
      wheelGrp.position.set(wx, radius, wz);
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.25, 22), tireMat);
      tire.rotation.x = Math.PI / 2;
      tire.castShadow = true;
      wheelGrp.add(tire);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.58, radius * 0.58, 0.265, 16), rimMat);
      rim.rotation.x = Math.PI / 2;
      wheelGrp.add(rim);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.22, radius * 0.22, 0.28, 12), hubMat);
      hub.rotation.x = Math.PI / 2;
      wheelGrp.add(hub);
      g.add(wheelGrp);
    });
  });
}

function addCarDetails(
  g: THREE.Group,
  frontX: number,
  backX: number,
  yLight: number,
  zHalf: number,
  mirrorX?: number,
  mirrorY?: number
) {
  const hlMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.0 });
  const tlMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.75 });
  const chromeMat = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.15 });
  const bumperMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });

  // Rounded front & rear bumpers
  const fBumper = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, zHalf * 1.9, 6, 12), bumperMat);
  fBumper.rotation.x = Math.PI / 2;
  fBumper.position.set(frontX + 0.02, yLight - 0.16, 0);
  g.add(fBumper);

  const rBumper = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, zHalf * 1.9, 6, 12), bumperMat);
  rBumper.rotation.x = Math.PI / 2;
  rBumper.position.set(backX - 0.02, yLight - 0.16, 0);
  g.add(rBumper);

  // Chrome front grille
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, zHalf * 0.95), chromeMat);
  grille.position.set(frontX + 0.01, yLight - 0.02, 0);
  g.add(grille);

  // Rounded headlights & taillights
  [-zHalf * 0.72, zHalf * 0.72].forEach((lz) => {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), hlMat);
    hl.scale.set(0.5, 0.8, 1.2);
    hl.position.set(frontX, yLight, lz);
    g.add(hl);
    const tl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), tlMat);
    tl.scale.set(0.5, 0.75, 1.3);
    tl.position.set(backX, yLight + 0.04, lz);
    g.add(tl);
  });

  // Side mirrors
  if (mirrorX !== undefined && mirrorY !== undefined) {
    [-zHalf - 0.08, zHalf + 0.08].forEach((mz) => {
      const mir = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), bumperMat);
      mir.scale.set(0.8, 0.7, 1.2);
      mir.position.set(mirrorX, mirrorY, mz);
      g.add(mir);
    });
  }
}

/**
 * Creates a smooth beveled aerodynamic 3D car body from a 2D side silhouette (NO Roblox boxes!)
 */
function extrudeCarProfile(
  pts: [number, number][],
  width: number,
  mat: THREE.Material,
  bevel = 0.09
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    shape.lineTo(pts[i][0], pts[i][1]);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 12,
  });
  geo.center();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createSpokedWoodenWheel(radius = 0.56): THREE.Group {
  const wheel = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c2d0c, roughness: 0.8 });
  const ironRimMat = new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.7, roughness: 0.4 });

  // Outer rim + iron tire band
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.048, 10, 24), woodMat);
  wheel.add(rim);
  const iron = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.032, 0.022, 8, 24), ironRimMat);
  wheel.add(iron);

  // Center hub
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 12), woodMat);
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);

  // 8 wooden spokes
  for (let i = 0; i < 8; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, radius * 1.9, 6), woodMat);
    spoke.rotation.z = (i / 8) * Math.PI;
    wheel.add(spoke);
  }
  return wheel;
}

export function createRealisticVehicle(kind: VehicleKind): THREE.Group {
  const g = new THREE.Group();
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    metalness: 0.35,
    roughness: 0.06,
    reflectivity: 1.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });
  const carPaint = (hex: number) =>
    new THREE.MeshPhysicalMaterial({
      color: hex,
      metalness: 0.45,
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
      reflectivity: 1.0,
    });
  g.add(createContactShadow(kind === 'city_bus' ? 2.6 : 1.7));

  if (kind === 'horse_cart') {
    // ===== ORGANIC SCULPTED REALISTIC HORSE + SPOKED WOODEN CART (عربية كارّو بحصان) =====
    const horseGroup = new THREE.Group();
    horseGroup.position.set(1.7, 0, 0);

    const coatColor = pick([0x7c3f1d, 0x924822, 0x542a12, 0x3f2212]);
    const horseMat = new THREE.MeshPhysicalMaterial({
      color: coatColor,
      roughness: 0.58,
      sheen: 0.4,
      sheenRoughness: 0.6,
    });
    const maneMat = new THREE.MeshStandardMaterial({ color: 0x181412, roughness: 0.9 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.1 });

    // Sculpted Muscular Barrel Torso + Rounded Chest & Haunches
    const barrel = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.85, 10, 18), horseMat);
    barrel.rotation.z = Math.PI / 2;
    barrel.position.set(0, 1.12, 0);
    barrel.scale.set(1.0, 1.0, 0.86);
    barrel.castShadow = true;
    horseGroup.add(barrel);

    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.33, 14, 12), horseMat);
    chest.position.set(0.46, 1.13, 0);
    chest.scale.set(0.95, 1.02, 0.84);
    chest.castShadow = true;
    horseGroup.add(chest);

    const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12), horseMat);
    haunch.position.set(-0.48, 1.14, 0);
    haunch.scale.set(1.02, 1.04, 0.88);
    haunch.castShadow = true;
    horseGroup.add(haunch);

    // Graceful Arched Neck, Sculpted Head, Tapered Muzzle, Ears, Eyes & Flowing Mane
    const headGroup = new THREE.Group();
    headGroup.position.set(0.56, 1.24, 0);

    const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.48, 8, 14), horseMat);
    neck.position.set(0.16, 0.24, 0);
    neck.rotation.z = -0.52;
    neck.scale.set(0.95, 1.0, 0.78);
    neck.castShadow = true;
    headGroup.add(neck);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), horseMat);
    cranium.position.set(0.36, 0.52, 0);
    cranium.scale.set(1.15, 0.92, 0.8);
    headGroup.add(cranium);

    const muzzle = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.26, 8, 12), horseMat);
    muzzle.position.set(0.54, 0.42, 0);
    muzzle.rotation.z = 1.12;
    muzzle.scale.set(1.0, 1.0, 0.85);
    headGroup.add(muzzle);

    // Horse eyes & pointed ears
    [-0.1, 0.1].forEach((ez) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), eyeMat);
      eye.position.set(0.42, 0.54, ez);
      headGroup.add(eye);
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.15, 8), horseMat);
      ear.position.set(0.3, 0.68, ez * 0.85);
      ear.rotation.z = -0.18;
      headGroup.add(ear);
    });

    // Flowing Mane along arched neck
    for (let i = 0; i < 5; i++) {
      const tuft = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.12, 6, 8), maneMat);
      tuft.position.set(0.04 + i * 0.06, 0.14 + i * 0.095, 0);
      tuft.rotation.z = -0.5;
      headGroup.add(tuft);
    }
    horseGroup.add(headGroup);

    // Curved Flowing Horsetail (CatmullRomCurve3 + TubeGeometry)
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.74, 1.2, 0),
      new THREE.Vector3(-0.92, 1.04, 0),
      new THREE.Vector3(-0.98, 0.72, 0),
      new THREE.Vector3(-0.92, 0.45, 0),
    ]);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.055, 8, false), maneMat);
    horseGroup.add(tail);

    // 4 Anatomically Tapered Articulated Horse Legs (Thigh + Cannon + Fetlock + Hoof)
    const legs: THREE.Group[] = [];
    [
      [0.48, 0.18],
      [0.48, -0.18],
      [-0.48, 0.18],
      [-0.48, -0.18],
    ].forEach(([lx, lz]) => {
      const lp = new THREE.Group();
      lp.position.set(lx, 0.92, lz);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.34, 6, 10), horseMat);
      upper.position.y = -0.2;
      upper.castShadow = true;
      lp.add(upper);
      const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.36, 6, 10), horseMat);
      lower.position.y = -0.58;
      lower.castShadow = true;
      lp.add(lower);
      const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.068, 0.1, 10), maneMat);
      hoof.position.y = -0.84;
      lp.add(hoof);
      horseGroup.add(lp);
      legs.push(lp);
    });
    g.add(horseGroup);

    // Wooden Cart Shafts + Bed + Rails
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.85 });
    [-0.38, 0.38].forEach((sz) => {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.85, 8), woodMat);
      shaft.rotation.z = Math.PI / 2;
      shaft.position.set(0.65, 0.98, sz);
      g.add(shaft);
    });

    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.14, 1.45), woodMat);
    bed.position.set(-1.1, 0.8, 0);
    bed.castShadow = true;
    g.add(bed);

    [-0.68, 0.68].forEach((rz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.34, 0.07), woodMat);
      rail.position.set(-1.1, 1.04, rz);
      g.add(rail);
    });

    // Rounded Produce Piles (Watermelons, Tomatoes, Oranges!)
    const produceColors = [0x15803d, 0xdc2626, 0xf97316, 0xeab308];
    for (let i = 0; i < 4; i++) {
      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(0.58, 0.3, 0.54),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 })
      );
      crate.position.set(-1.72 + (i % 2) * 0.72, 1.03, i < 2 ? -0.32 : 0.32);
      g.add(crate);
      for (let f = 0; f < 3; f++) {
        const fruit = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 10, 10),
          new THREE.MeshPhysicalMaterial({ color: produceColors[i], roughness: 0.35, clearcoat: 0.3 })
        );
        fruit.position.set(
          crate.position.x + (f - 1) * 0.14,
          1.24 + (f === 1 ? 0.07 : 0),
          crate.position.z
        );
        g.add(fruit);
      }
    }

    const vendor = createRealisticCharacter('man_galabeya', 'idle', { scale: 0.86 });
    vendor.position.set(-0.2, 0.56, 0);
    vendor.rotation.y = Math.PI / 2;
    g.add(vendor);

    // Real Spoked Wooden Cart Wheels!
    const wheels: THREE.Object3D[] = [];
    [-0.82, 0.82].forEach((wz) => {
      const w = createSpokedWoodenWheel(0.56);
      w.position.set(-1.1, 0.58, wz);
      g.add(w);
      wheels.push(w);
    });

    const horseRig: HorseRig = { legs, headGroup, tail, wheels, phase: Math.random() * Math.PI * 2 };
    g.userData.horseRig = horseRig;
    return g;
  }

  if (kind === 'city_bus') {
    // ===== SCULPTED ALEXANDRIA PUBLIC BUS =====
    const busAccent = pick([0xdc2626, 0x1d4ed8]);
    const busBody = extrudeCarProfile(
      [
        [-3.5, 0.4],
        [3.35, 0.4],
        [3.55, 0.72],
        [3.42, 2.45],
        [3.15, 2.65],
        [-3.25, 2.65],
        [-3.5, 2.4],
      ],
      2.05,
      carPaint(0xf8fafc),
      0.1
    );
    busBody.position.y = 1.52;
    g.add(busBody);

    const lowerStripe = new THREE.Mesh(
      new THREE.BoxGeometry(7.04, 0.92, 2.09),
      carPaint(busAccent)
    );
    lowerStripe.position.y = 0.95;
    g.add(lowerStripe);

    const winBand = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.76, 2.1), glassMat);
    winBand.position.set(0.05, 1.98, 0);
    g.add(winBand);

    [-1.6, 1.1].forEach((ax) => {
      const ac = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.18, 1.1, 6, 12),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })
      );
      ac.rotation.z = Math.PI / 2;
      ac.position.set(ax, 2.74, 0);
      g.add(ac);
    });

    addWheels(g, [-2.2, 2.2], 0.98, 0.44);
    addCarDetails(g, 3.55, -3.55, 0.85, 0.92, 3.35, 1.65);
    return g;
  }

  if (kind === 'alex_taxi') {
    // ===== SCULPTED AERODYNAMIC ALEXANDRIA YELLOW & BLACK TAXI =====
    const blackMat = carPaint(0x0f172a);
    const yellowMat = carPaint(0xfacc15);

    const lowerBody = extrudeCarProfile(
      [
        [-1.78, 0.28],
        [1.75, 0.28],
        [1.82, 0.56],
        [1.62, 0.84],
        [0.85, 0.9],
        [-1.55, 0.88],
        [-1.8, 0.65],
      ],
      1.58,
      blackMat,
      0.09
    );
    lowerBody.position.y = 0.62;
    g.add(lowerBody);

    const cabin = extrudeCarProfile(
      [
        [-1.08, 0.84],
        [0.82, 0.84],
        [0.42, 1.44],
        [-0.65, 1.44],
      ],
      1.42,
      yellowMat,
      0.08
    );
    cabin.position.set(-0.08, 1.16, 0);
    g.add(cabin);

    // Yellow Alexandria hood & beltline trim
    const belt = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.14, 1.61), yellowMat);
    belt.position.y = 0.84;
    g.add(belt);

    const glass = extrudeCarProfile(
      [
        [-0.95, 0.92],
        [0.72, 0.92],
        [0.36, 1.38],
        [-0.58, 1.38],
      ],
      1.46,
      glassMat,
      0.04
    );
    glass.position.set(-0.08, 1.15, 0);
    g.add(glass);

    const taxiSign = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.1, 0.24, 6, 10),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.1 })
    );
    taxiSign.rotation.x = Math.PI / 2;
    taxiSign.position.set(-0.1, 1.56, 0);
    g.add(taxiSign);

    addWheels(g, [-1.08, 1.08], 0.77, 0.33);
    addCarDetails(g, 1.78, -1.78, 0.65, 0.72, 0.55, 0.98);
    return g;
  }

  if (kind === 'microbus') {
    const body = extrudeCarProfile(
      [
        [-2.12, 0.35],
        [2.05, 0.35],
        [2.22, 0.75],
        [1.92, 1.78],
        [1.55, 1.92],
        [-1.95, 1.92],
        [-2.15, 1.65],
      ],
      1.72,
      carPaint(0xf8fafc),
      0.1
    );
    body.position.y = 1.14;
    g.add(body);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(4.28, 0.28, 1.76), carPaint(0x2563eb));
    stripe.position.y = 0.88;
    g.add(stripe);

    const wins = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.55, 1.76), glassMat);
    wins.position.set(-0.05, 1.44, 0);
    g.add(wins);

    addWheels(g, [-1.3, 1.3], 0.84, 0.36);
    addCarDetails(g, 2.15, -2.15, 0.72, 0.78, 1.72, 1.25);
    return g;
  }

  if (kind === 'suv') {
    const col = pick([0x0f172a, 0xf8fafc, 0x1e3a8a, 0x475569, 0x7f1d1d]);
    const mat = carPaint(col);
    const body = extrudeCarProfile(
      [
        [-1.92, 0.36],
        [1.88, 0.36],
        [1.96, 0.76],
        [1.72, 1.04],
        [0.95, 1.08],
        [0.52, 1.74],
        [-1.58, 1.74],
        [-1.92, 1.32],
      ],
      1.74,
      mat,
      0.1
    );
    body.position.y = 1.06;
    g.add(body);

    const glass = extrudeCarProfile(
      [
        [-1.65, 1.08],
        [0.85, 1.08],
        [0.48, 1.64],
        [-1.48, 1.64],
      ],
      1.78,
      glassMat,
      0.04
    );
    glass.position.set(-0.18, 1.38, 0);
    g.add(glass);

    addWheels(g, [-1.2, 1.2], 0.86, 0.4);
    addCarDetails(g, 1.94, -1.94, 0.78, 0.8, 0.68, 1.15);
    return g;
  }

  if (kind === 'pickup') {
    const col = pick([0xf8fafc, 0xdc2626, 0x0284c7, 0x334155]);
    const mat = carPaint(col);
    const body = extrudeCarProfile(
      [
        [-1.95, 0.34],
        [1.92, 0.34],
        [2.0, 0.72],
        [1.75, 0.98],
        [1.0, 1.02],
        [0.62, 1.68],
        [-0.25, 1.68],
        [-0.28, 1.02],
        [-1.95, 1.02],
      ],
      1.66,
      mat,
      0.09
    );
    body.position.y = 1.02;
    g.add(body);

    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.5, 1.7), glassMat);
    glass.position.set(0.35, 1.35, 0);
    g.add(glass);

    const cargo = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.48, 1.32),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 })
    );
    cargo.position.set(-1.08, 1.15, 0);
    g.add(cargo);

    addWheels(g, [-1.22, 1.22], 0.82, 0.38);
    addCarDetails(g, 1.98, -1.98, 0.74, 0.76, 0.85, 1.12);
    return g;
  }

  if (kind === 'hatchback') {
    const col = pick([0xe11d48, 0x0ea5e9, 0x10b981, 0xf97316, 0x8b5cf6, 0xf8fafc]);
    const mat = carPaint(col);
    const body = extrudeCarProfile(
      [
        [-1.42, 0.28],
        [1.42, 0.28],
        [1.48, 0.58],
        [1.22, 0.86],
        [0.65, 0.9],
        [0.25, 1.44],
        [-1.08, 1.44],
        [-1.44, 0.88],
      ],
      1.48,
      mat,
      0.09
    );
    body.position.y = 0.86;
    g.add(body);

    const glass = extrudeCarProfile(
      [
        [-1.12, 0.9],
        [0.58, 0.9],
        [0.22, 1.36],
        [-0.95, 1.36],
      ],
      1.52,
      glassMat,
      0.04
    );
    glass.position.set(-0.18, 1.14, 0);
    g.add(glass);

    addWheels(g, [-0.88, 0.88], 0.72, 0.31);
    addCarDetails(g, 1.46, -1.46, 0.62, 0.66, 0.45, 0.95);
    return g;
  }

  // Default: Sculpted Aerodynamic Sedan in diverse colors!
  const col = pick([0x991b1b, 0x1d4ed8, 0x475569, 0x0f766e, 0xe2e8f0, 0x18181b, 0xca8a04]);
  const mat = carPaint(col);
  const body = extrudeCarProfile(
    [
      [-1.78, 0.28],
      [1.75, 0.28],
      [1.82, 0.56],
      [1.6, 0.84],
      [0.85, 0.9],
      [0.4, 1.46],
      [-0.75, 1.46],
      [-1.25, 0.92],
      [-1.78, 0.82],
    ],
    1.56,
    mat,
    0.09
  );
  body.position.y = 0.87;
  g.add(body);

  const glass = extrudeCarProfile(
    [
      [-1.08, 0.92],
      [0.72, 0.92],
      [0.34, 1.38],
      [-0.68, 1.38],
    ],
    1.6,
    glassMat,
    0.04
  );
  glass.position.set(-0.12, 1.15, 0);
  g.add(glass);

  addWheels(g, [-1.08, 1.08], 0.76, 0.33);
  addCarDetails(g, 1.78, -1.78, 0.64, 0.72, 0.55, 0.98);
  return g;
}

export function animateHorseCart(obj: THREE.Object3D, nowSec: number, speed = 1) {
  const rig = obj.userData.horseRig as HorseRig | undefined;
  if (!rig) return;
  const t = nowSec * speed * 4.5 + rig.phase;
  rig.legs[0].rotation.x = Math.sin(t) * 0.42;
  rig.legs[1].rotation.x = -Math.sin(t) * 0.42;
  rig.legs[2].rotation.x = -Math.sin(t) * 0.42;
  rig.legs[3].rotation.x = Math.sin(t) * 0.42;
  rig.headGroup.rotation.z = Math.sin(t * 0.8) * 0.08;
  rig.tail.rotation.z = Math.sin(t * 1.4) * 0.14;
  rig.wheels.forEach((w) => {
    w.rotation.z -= 0.06 * speed;
  });
}
