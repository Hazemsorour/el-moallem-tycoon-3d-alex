import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { ActiveCustomer3D, BranchState } from '../types/game';
import {
  animateCharacterRig,
  animateHorseCart,
  createAsphaltTexture,
  createChalkboardSign,
  createCoolerBox,
  createGrassTexture,
  createMicroRoughnessMap,
  createParkBench,
  createPatioUmbrella,
  createPedestrianGroup,
  createRealisticCharacter,
  createRealisticVehicle,
  createShopTileTexture,
  createSidewalkTexture,
  createSubdividedCopperPot,
  createWoodTexture,
  type CharacterRig,
  type PersonArchetype,
  type VehicleKind,
} from './sceneBuilders';

interface AlexandriaSceneProps {
  brandName: string;
  branch: BranchState;
  hour: number;
  viewingFloor: 1 | 2;
  customers: ActiveCustomer3D[];
  isMatchActive: boolean;
  isBoostActive: boolean;
  onOpenMysteryBox: (boxId: string) => void;
}

interface ProjectedBubble {
  id: string;
  text: string;
  phaseBadge: string;
  phaseColor: string;
  x: number;
  y: number;
  visible: boolean;
}

function makeArabicSignTexture(
  text: string,
  bgColor: string,
  textColor = '#ffffff',
  subtext?: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 502, 118);

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 42px Cairo, Tahoma, sans-serif';
  ctx.fillText(text, 256, subtext ? 48 : 64);

  if (subtext) {
    ctx.fillStyle = '#fef3c7';
    ctx.font = '600 22px Cairo, Tahoma, sans-serif';
    ctx.fillText(subtext, 256, 94);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMatTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 240, 112);
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 34px Cairo, Tahoma, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPalmTree(): THREE.Group {
  const g = new THREE.Group();
  const planter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.8, 0.55, 8),
    new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.9 })
  );
  planter.position.y = 0.275;
  g.add(planter);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.26, 4.6, 8),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.95 })
  );
  trunk.position.y = 2.6;
  trunk.castShadow = true;
  g.add(trunk);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 });
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.2, 5), leafMat);
    frond.position.set(Math.cos(angle) * 0.9, 4.85, Math.sin(angle) * 0.9);
    frond.rotation.z = -Math.PI / 2.6;
    frond.rotation.y = -angle;
    g.add(frond);
  }
  return g;
}

function createNeighborBuilding(
  x: number,
  wallColor: number,
  signText: string,
  signBg: string
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, -5.2);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 11.5, 6.2),
    new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.85 })
  );
  body.position.y = 5.75;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const winMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    emissive: 0xfef08a,
    emissiveIntensity: 0.25,
  });
  const acMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 });
  for (let row = 0; row < 3; row++) {
    for (let col = -1; col <= 1; col++) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 0.15), winMat);
      win.position.set(col * 1.9, 4.4 + row * 2.5, 3.12);
      g.add(win);
      if (col === 0 || row === 1) {
        const ac = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.42, 0.35), acMat);
        ac.position.set(col * 1.9 + 0.75, 4.0 + row * 2.5, 3.25);
        g.add(ac);
      }
    }
  }

  const tank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 1.3, 12),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4 })
  );
  tank.position.set(-1.6, 12.15, 0.6);
  g.add(tank);

  const dish = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, side: THREE.DoubleSide })
  );
  dish.position.set(1.7, 12.1, 1.2);
  dish.rotation.x = Math.PI / 3;
  g.add(dish);

  const signTex = makeArabicSignTexture(signText, signBg, '#ffffff');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 1.15, 0.25),
    new THREE.MeshStandardMaterial({
      map: signTex,
      emissive: 0xffffff,
      emissiveMap: signTex,
      emissiveIntensity: 0.35,
    })
  );
  sign.position.set(0, 2.75, 3.22);
  g.add(sign);

  return g;
}

export const AlexandriaScene: React.FC<AlexandriaSceneProps> = ({
  brandName,
  branch,
  hour,
  viewingFloor,
  customers,
  isMatchActive,
  isBoostActive,
  onOpenMysteryBox,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [bubbles, setBubbles] = useState<ProjectedBubble[]>([]);
  const [cameraView, setCameraView] = useState<'inside' | 'street'>('inside');
  const cameraViewRef = useRef<'inside' | 'street'>('inside');
  cameraViewRef.current = cameraView;

  const propsRef = useRef({
    brandName,
    branch,
    hour,
    viewingFloor,
    customers,
    isMatchActive,
    isBoostActive,
    onOpenMysteryBox,
  });
  propsRef.current = {
    brandName,
    branch,
    hour,
    viewingFloor,
    customers,
    isMatchActive,
    isBoostActive,
    onOpenMysteryBox,
  };

  const dynamicGroupRef = useRef<THREE.Group | null>(null);
  const boxesGroupRef = useRef<THREE.Group | null>(null);
  const customersGroupRef = useRef<THREE.Group | null>(null);
  const steamGroupRef = useRef<THREE.Group | null>(null);
  const tvScreenMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const sunLightRef = useRef<THREE.DirectionalLight | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);
  const lampLightsRef = useRef<THREE.PointLight[]>([]);

  // Default orbit offset (0 = crisp high 3/4 sunlit mobile tycoon angle matching the reference screenshots!)
  const orbitRef = useRef({
    yawOffset: 0.0,
    pitchOffset: 0.0,
    zoomOffset: 0.0,
    targetY: 0.8,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  // 1. Initialize Three.js World
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x38bdf8);
    scene.fog = new THREE.Fog(0x38bdf8, 30, 82);

    const camera = new THREE.PerspectiveCamera(
      46,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      130
    );

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xffffff, 0xd6cfc4, 0.98);
    scene.add(hemi);
    hemiLightRef.current = hemi;

    // Warm golden afternoon sunlight casting crisp long diagonal shadows across the light stone plaza!
    const sun = new THREE.DirectionalLight(0xfff5e4, 1.68);
    sun.position.set(14, 17, 11);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -18;
    sun.shadow.camera.right = 18;
    sun.shadow.camera.top = 18;
    sun.shadow.camera.bottom = -18;
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 55;
    sun.shadow.bias = -0.0004;
    scene.add(sun);
    sunLightRef.current = sun;

    // Textured PBR Alexandria Asphalt Road (with micro-roughness & bump map for sun/lamp specular glints!)
    const asphaltTex = createAsphaltTexture();
    const asphaltRough = createMicroRoughnessMap(175, 70, 14, 3);
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(88, 14),
      new THREE.MeshPhysicalMaterial({
        map: asphaltTex,
        roughnessMap: asphaltRough,
        bumpMap: asphaltRough,
        bumpScale: 0.015,
        roughness: 0.78,
        clearcoat: 0.12,
        clearcoatRoughness: 0.45,
      })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0, 9.5);
    road.receiveShadow = true;
    scene.add(road);

    // ===== GPU INSTANCING #1: Road Lane Dashes (1 draw call!) =====
    const dashCount = 19;
    const dashInstanced = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(2.1, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 }),
      dashCount
    );
    const dummy = new THREE.Object3D();
    for (let i = 0; i < dashCount; i++) {
      dummy.position.set(-38 + i * 4.2, 0.02, 9.5);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      dashInstanced.setMatrixAt(i, dummy.matrix);
    }
    dashInstanced.instanceMatrix.needsUpdate = true;
    scene.add(dashInstanced);

    // Textured PBR Bright Warm-Stone Plaza Sidewalk (matching reference screenshots!)
    const sidewalkTex = createSidewalkTexture();
    const sidewalk = new THREE.Mesh(
      new THREE.BoxGeometry(88, 0.22, 13.5),
      new THREE.MeshStandardMaterial({
        map: sidewalkTex,
        roughness: 0.85,
      })
    );
    sidewalk.position.set(0, 0.11, -4.0);
    sidewalk.receiveShadow = true;
    scene.add(sidewalk);

    // Foreground Lush Green Grass Strip & 2 Wooden Park Benches (bottom of screen like reference!)
    const grassTex = createGrassTexture();
    const grassStrip = new THREE.Mesh(
      new THREE.BoxGeometry(88, 0.28, 6.5),
      new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.95 })
    );
    grassStrip.position.set(0, 0.14, -9.8);
    grassStrip.receiveShadow = true;
    scene.add(grassStrip);

    [-3.4, 3.4].forEach((bx) => {
      const bench = createParkBench();
      bench.position.set(bx, 0.22, -6.15);
      scene.add(bench);
    });

    // Opposite Sidewalk + Classic Alexandrian Buildings Across the Street + Corniche Sea Peek
    const cornicheWalk = new THREE.Mesh(
      new THREE.BoxGeometry(96, 0.26, 5.2),
      new THREE.MeshStandardMaterial({ map: sidewalkTex, roughness: 0.85 })
    );
    cornicheWalk.position.set(0, 0.13, 18.8);
    cornicheWalk.receiveShadow = true;
    scene.add(cornicheWalk);

    // Neighbor Alexandrian Buildings across the street (visible at top of high 3/4 view!)
    const leftAcross = createNeighborBuilding(-8.5, 0xd8c3a5, 'بقالة البركة • عصير الفيروز', '#065f46');
    leftAcross.position.set(-8.5, 0, 22.8);
    leftAcross.rotation.y = Math.PI;
    scene.add(leftAcross);

    const rightAcross = createNeighborBuilding(8.5, 0xe7d3b0, 'صيدلية النيل • مخبز الشاطبي', '#1e3a8a');
    rightAcross.position.set(8.5, 0, 22.8);
    rightAcross.rotation.y = Math.PI;
    scene.add(rightAcross);

    const seaNormal = createMicroRoughnessMap(128, 90, 24, 14);
    const sea = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 55),
      new THREE.MeshPhysicalMaterial({
        color: 0x0284c7,
        roughness: 0.08,
        metalness: 0.28,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        reflectivity: 1.0,
        bumpMap: seaNormal,
        bumpScale: 0.05,
      })
    );
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(0, -0.35, 48);
    scene.add(sea);

    // ===== GPU INSTANCING #2: Egyptian Black & White Curb Stones (55 blocks in 1 draw call!) =====
    const curbCount = 55;
    const curbInstanced = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1.4, 0.26, 0.35),
      new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0.05 }),
      curbCount
    );
    const cWhite = new THREE.Color(0xf8fafc);
    const cBlack = new THREE.Color(0x0f172a);
    for (let i = 0; i < curbCount; i++) {
      dummy.position.set(-38 + i * 1.4, 0.13, 2.75);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      curbInstanced.setMatrixAt(i, dummy.matrix);
      curbInstanced.setColorAt(i, i % 2 === 0 ? cWhite : cBlack);
    }
    curbInstanced.instanceMatrix.needsUpdate = true;
    if (curbInstanced.instanceColor) curbInstanced.instanceColor.needsUpdate = true;
    curbInstanced.receiveShadow = true;
    scene.add(curbInstanced);

    // ===== GPU INSTANCING #3: Metallic PBR Street Bollards along the sidewalk =====
    const bollardPositions = [-15, -13, -7.2, -4.2, 4.2, 7.2, 13, 15];
    const bollardInstanced = new THREE.InstancedMesh(
      new THREE.CapsuleGeometry(0.08, 0.55, 6, 12),
      new THREE.MeshPhysicalMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.22, clearcoat: 0.8 }),
      bollardPositions.length
    );
    bollardPositions.forEach((bx, idx) => {
      dummy.position.set(bx, 0.55, 2.45);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      bollardInstanced.setMatrixAt(idx, dummy.matrix);
    });
    bollardInstanced.instanceMatrix.needsUpdate = true;
    bollardInstanced.castShadow = true;
    scene.add(bollardInstanced);

    // ===== SAFE ZERO-FEEDBACK-LOOP PMREM PBR ENVIRONMENT MAP (Sky + Sun + Alexandria Sea Reflections!) =====
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x38bdf8);
    const envSun = new THREE.Mesh(
      new THREE.SphereGeometry(4, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xfff7ed })
    );
    envSun.position.set(18, 28, 16);
    envScene.add(envSun);
    const envSea = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 120),
      new THREE.MeshBasicMaterial({ color: 0x0284c7 })
    );
    envSea.rotation.x = -Math.PI / 2;
    envSea.position.y = -6;
    envScene.add(envSea);
    const envRT = pmremGenerator.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();
    const lampCones: THREE.Mesh[] = [];

    // Palm Trees
    [-11.2, -5.8, 5.8, 11.2].forEach((px) => {
      const palm = createPalmTree();
      palm.position.set(px, 0.22, 1.9);
      scene.add(palm);
    });

    // Street Lamps
    lampLightsRef.current = [];
    [-8.5, 8.5].forEach((lx) => {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.12, 5.4, 8),
        new THREE.MeshStandardMaterial({ color: 0x334155 })
      );
      pole.position.set(lx, 2.9, 2.1);
      scene.add(pole);

      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 10, 10),
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xfbbf24,
          emissiveIntensity: 1.2,
        })
      );
      bulb.position.set(lx, 5.65, 2.1);
      scene.add(bulb);

      const pt = new THREE.PointLight(0xfde047, 0, 14);
      pt.position.set(lx, 5.4, 2.1);
      scene.add(pt);
      lampLightsRef.current.push(pt);

      // Volumetric Ray-Style Streetlamp Light Cone (activates at sunset/night)
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(2.1, 5.4, 18, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xfef08a,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      cone.position.set(lx, 2.95, 2.1);
      scene.add(cone);
      lampCones.push(cone);
    });

    // 2 Neighboring Alexandrian Buildings
    scene.add(
      createNeighborBuilding(-9.4, 0xe7d3b0, 'بقالة البركة • عصير الفيروز', '#065f46')
    );
    scene.add(
      createNeighborBuilding(9.4, 0xd8c3a5, 'صيدلية النيل • مخبز الشاطبي', '#1e3a8a')
    );

    const dynGroup = new THREE.Group();
    scene.add(dynGroup);
    dynamicGroupRef.current = dynGroup;

    const boxesGroup = new THREE.Group();
    scene.add(boxesGroup);
    boxesGroupRef.current = boxesGroup;

    const customersGroup = new THREE.Group();
    scene.add(customersGroup);
    customersGroupRef.current = customersGroup;

    // Rising Steam Particles over the hot Copper Ful Pot
    const steamGroup = new THREE.Group();
    const steamMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.42,
      roughness: 1,
    });
    for (let i = 0; i < 6; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.11 + (i % 3) * 0.03, 8, 8), steamMat);
      puff.position.set(-0.55 + Math.sin(i) * 0.08, 2.0 + i * 0.18, -1.8);
      puff.userData.steamOffset = i * 0.9;
      steamGroup.add(puff);
    }
    scene.add(steamGroup);
    steamGroupRef.current = steamGroup;

    // ===== DIVERSE ALEXANDRIA TRAFFIC =====
    // Yellow/Black Taxis, Sedans, SUVs, Hatchbacks, Pickups, Microbus, Public Bus, Horse-Drawn Vendor Cart!
    const vehicleSpecs: { kind: VehicleKind; speed: number; dir: 1 | -1; laneZ: number; startX: number }[] = [
      { kind: 'alex_taxi', speed: 5.8, dir: 1, laneZ: 6.2, startX: -30 },
      { kind: 'horse_cart', speed: 2.3, dir: 1, laneZ: 4.5, startX: -10 },
      { kind: 'city_bus', speed: 3.9, dir: -1, laneZ: 12.6, startX: 28 },
      { kind: 'suv', speed: 6.4, dir: 1, laneZ: 6.2, startX: 8 },
      { kind: 'microbus', speed: 4.6, dir: -1, laneZ: 10.6, startX: -4 },
      { kind: 'hatchback', speed: 6.1, dir: 1, laneZ: 8.1, startX: 24 },
      { kind: 'alex_taxi', speed: 5.4, dir: -1, laneZ: 10.6, startX: -26 },
      { kind: 'pickup', speed: 4.8, dir: 1, laneZ: 8.1, startX: -22 },
      { kind: 'sedan', speed: 6.3, dir: -1, laneZ: 12.6, startX: 4 },
    ];

    const vehicles = vehicleSpecs.map((spec) => {
      const mesh = createRealisticVehicle(spec.kind);
      mesh.position.set(spec.startX, 0.02, spec.laneZ);
      if (spec.dir === -1) mesh.rotation.y = Math.PI;
      scene.add(mesh);
      return { ...spec, mesh };
    });

    // ===== RICH DIVERSE EGYPTIAN STREET PEDESTRIANS & FAMILIES =====
    const pedRoster: Array<{
      kind: Parameters<typeof createPedestrianGroup>[0];
      speed: number;
      z: number;
      dir: 1 | -1;
    }> = [
      { kind: 'family_full', speed: 1.05, z: 1.4, dir: 1 },
      { kind: 'woman_abaya', speed: 1.25, z: 2.0, dir: -1 },
      { kind: 'woman_dress', speed: 1.35, z: 1.15, dir: 1 },
      { kind: 'woman_blouse_pants', speed: 1.4, z: 1.85, dir: -1 },
      { kind: 'father_kid', speed: 1.15, z: 1.5, dir: 1 },
      { kind: 'mother_kid', speed: 1.15, z: 1.9, dir: -1 },
      { kind: 'school_pair', speed: 1.5, z: 1.25, dir: 1 },
      { kind: 'college_pair', speed: 1.45, z: 1.75, dir: -1 },
      { kind: 'man_beard', speed: 1.35, z: 1.3, dir: 1 },
      { kind: 'man_bald', speed: 1.3, z: 2.1, dir: -1 },
      { kind: 'man_suit', speed: 1.55, z: 1.1, dir: 1 },
      { kind: 'man_shirt_pants', speed: 1.4, z: 1.65, dir: -1 },
      { kind: 'man_galabeya', speed: 1.2, z: 1.95, dir: 1 },
      { kind: 'elderly_couple', speed: 0.85, z: 1.45, dir: -1 },
      { kind: 'youth_casual', speed: 1.6, z: 1.2, dir: 1 },
      { kind: 'man_clean', speed: 1.38, z: 1.8, dir: -1 },
    ];

    const peds = pedRoster.map((spec, idx) => {
      const grp = createPedestrianGroup(spec.kind);
      const startX = -32 + (idx / pedRoster.length) * 64;
      grp.position.set(startX, 0.22, spec.z);
      grp.rotation.y = spec.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      scene.add(grp);
      return { mesh: grp, dir: spec.dir, speed: spec.speed };
    });

    // Raycaster for 3D Mystery Boxes
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      orbitRef.current.dragging = true;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!orbitRef.current.dragging) return;
      const dx = e.clientX - orbitRef.current.lastX;
      const dy = e.clientY - orbitRef.current.lastY;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      orbitRef.current.yawOffset = Math.max(-0.85, Math.min(0.85, orbitRef.current.yawOffset - dx * 0.005));
      orbitRef.current.pitchOffset = Math.max(-0.35, Math.min(0.45, orbitRef.current.pitchOffset + dy * 0.004));
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!orbitRef.current.dragging) return;
      orbitRef.current.dragging = false;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      if (boxesGroupRef.current) {
        const hits = raycaster.intersectObjects(boxesGroupRef.current.children, true);
        if (hits.length > 0) {
          let obj: THREE.Object3D | null = hits[0].object;
          while (obj && !obj.userData.boxId) obj = obj.parent;
          if (obj?.userData.boxId) {
            propsRef.current.onOpenMysteryBox(obj.userData.boxId);
          }
        }
      }
    };
    const onWheel = (e: WheelEvent) => {
      orbitRef.current.zoomOffset = Math.max(-2.5, Math.min(5.0, orbitRef.current.zoomOffset + e.deltaY * 0.005));
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let lastTime = performance.now();
    let frameCounter = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      frameCounter += 1;
      const nowSec = now * 0.001;

      const { hour: curHour, viewingFloor: floor, isMatchActive: matchOn, isBoostActive: boostOn } =
        propsRef.current;

      // Dynamic Day -> Sunset -> Night Lighting
      let skyColor = new THREE.Color(0x38bdf8);
      let sunIntensity = 1.38;
      let lampIntensity = 0;
      if (curHour >= 16.5 && curHour < 19.0) {
        const t = (curHour - 16.5) / 2.5;
        skyColor.lerpColors(new THREE.Color(0x38bdf8), new THREE.Color(0xf97316), t);
        sunIntensity = 1.38 - t * 0.65;
        lampIntensity = t * 1.4;
      } else if (curHour >= 19.0) {
        const t = Math.min(1, (curHour - 19.0) / 1.5);
        skyColor.lerpColors(new THREE.Color(0xf97316), new THREE.Color(0x0f172a), t);
        sunIntensity = 0.72 - t * 0.45;
        lampIntensity = 1.4 + t * 1.5;
      }
      scene.background = skyColor;
      if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(skyColor);
      if (sunLightRef.current) sunLightRef.current.intensity = sunIntensity;
      if (hemiLightRef.current) hemiLightRef.current.intensity = Math.max(0.35, sunIntensity * 0.7);
      lampLightsRef.current.forEach((l) => {
        l.intensity = lampIntensity;
      });
      lampCones.forEach((cone) => {
        (cone.material as THREE.MeshBasicMaterial).opacity = Math.min(0.14, lampIntensity * 0.055);
      });

      // Animate PBR Sea ripple shimmer
      seaNormal.offset.x = (nowSec * 0.025) % 1;
      seaNormal.offset.y = (nowSec * 0.015) % 1;

      if (tvScreenMatRef.current) {
        tvScreenMatRef.current.emissiveIntensity = matchOn
          ? 0.9 + Math.sin(now * 0.008) * 0.35
          : 0.25;
      }

      // Move all Alexandria vehicles + animate horse-drawn cart!
      const speedMult = boostOn ? 1.5 : 1.0;
      vehicles.forEach((v) => {
        v.mesh.position.x += v.dir * v.speed * speedMult * dt;
        if (v.kind === 'horse_cart') {
          animateHorseCart(v.mesh, nowSec, speedMult);
        }
        if (v.dir === 1 && v.mesh.position.x > 40) v.mesh.position.x = -40;
        if (v.dir === -1 && v.mesh.position.x < -40) v.mesh.position.x = 40;
      });

      // Move & animate all Egyptian pedestrians & families
      peds.forEach((p) => {
        p.mesh.position.x += p.dir * p.speed * dt;
        p.mesh.traverse((child) => {
          if (child.userData.rig) animateCharacterRig(child, nowSec, p.speed * 0.85);
        });
        if (p.dir === 1 && p.mesh.position.x > 34) p.mesh.position.x = -34;
        if (p.dir === -1 && p.mesh.position.x < -34) p.mesh.position.x = 34;
      });

      // Animate Moallem, Belya, Staff & Interactive 4-Stage Customer Handoffs!
      if (dynamicGroupRef.current) {
        dynamicGroupRef.current.traverse((obj) => {
          if (obj.userData.rig) animateCharacterRig(obj, nowSec, speedMult);
        });
      }
      if (customersGroupRef.current) {
        const grp = customersGroupRef.current;
        for (let i = grp.children.length - 1; i >= 0; i--) {
          const c = grp.children[i];
          const rig = c.userData.rig as CharacterRig | undefined;
          const isLeaving = Boolean(c.userData.leaving);

          if (isLeaving) {
            // Customer got their order & paid -> turns smoothly and walks away down the sidewalk!
            const exitDir = (c.userData.exitDir as number) || 1;
            if (c.position.z < 1.35) {
              // Step back onto sidewalk first
              c.position.z += dt * 1.25;
              c.rotation.y = 0;
            } else {
              // Walk away along the sidewalk
              c.position.x += exitDir * dt * 1.45;
              c.rotation.y = exitDir === 1 ? Math.PI / 2 : -Math.PI / 2;
            }
            if (rig) {
              rig.animMode = 'walk';
              if (rig.orderProp) rig.orderProp.visible = true;
            }
            animateCharacterRig(c, nowSec, 1.0);
            // Keep sandwich visible in hand as they walk away!
            if (rig?.orderProp) rig.orderProp.visible = true;
            if (Math.abs(c.position.x) > 16) {
              grp.remove(c);
            }
            continue;
          }

          const targetZ = (c.userData.targetZ as number) ?? -0.7;
          const targetX = (c.userData.targetX as number) ?? 0;
          const prog = (c.userData.serviceProgress as number) ?? 0;

          // Smooth physical walk-up from sidewalk to counter!
          const distZ = c.position.z - targetZ;
          if (Math.abs(distZ) > 0.06) {
            c.position.z -= Math.sign(distZ) * Math.min(Math.abs(distZ), dt * 1.55);
            c.position.x += (targetX - c.position.x) * Math.min(1, dt * 3.0);
            c.rotation.y = Math.PI;
            if (rig) rig.animMode = 'walk';
            c.userData.phaseBadge = '🚶 داخل على العربية';
            c.userData.phaseColor = 'bg-slate-700 text-white';
          } else if (rig) {
            // STAY standing at the cart through every stage until order is 100% done!
            c.rotation.y = Math.PI;
            if (c.userData.isBlogger) {
              rig.animMode = 'film';
              c.userData.phaseBadge = '📸 بيصوّر ريلز!';
              c.userData.phaseColor = 'bg-pink-500 text-white';
            } else if (prog < 45) {
              rig.animMode = 'talk';
              c.userData.phaseBadge = '🗣️ بيطلب الأوردر';
              c.userData.phaseColor = 'bg-sky-500 text-white';
            } else if (prog < 78) {
              rig.animMode = 'take_order';
              c.userData.phaseBadge = '🥙 بياخد الطلب';
              c.userData.phaseColor = 'bg-amber-400 text-slate-950';
            } else {
              rig.animMode = 'pay';
              c.userData.phaseBadge = '💵 بيدفع الفلوس';
              c.userData.phaseColor = 'bg-emerald-500 text-slate-950';
            }
          }
          animateCharacterRig(c, nowSec, 1);
        }
      }

      // Animate rising steam from hot copper ful pot
      if (steamGroupRef.current) {
        steamGroupRef.current.visible = propsRef.current.branch.stage === 0;
        steamGroupRef.current.children.forEach((puff) => {
          const off = (puff.userData.steamOffset as number) || 0;
          const p = (nowSec * 0.65 + off) % 1;
          puff.position.y = 1.95 + p * 1.1;
          puff.position.x = -0.55 + Math.sin(nowSec * 2 + off) * 0.12;
          puff.scale.setScalar(0.6 + p * 0.9);
        });
      }

      if (boxesGroupRef.current) {
        boxesGroupRef.current.children.forEach((b, idx) => {
          b.rotation.y += dt * 1.1;
          b.position.y = 0.55 + Math.sin(now * 0.004 + idx) * 0.1;
        });
      }

      // ===== HIGH 3/4 SUNLIT MOBILE TYCOON CAMERA (EXACTLY LIKE REFERENCE SCREENSHOTS!) =====
      const { yawOffset, pitchOffset, zoomOffset } = orbitRef.current;
      const isStage0 = propsRef.current.branch.stage === 0;
      if (cameraViewRef.current === 'inside') {
        const baseY = floor === 2 ? 12.2 : isStage0 ? 10.6 : 11.4;
        const baseZ = isStage0 ? -9.6 - zoomOffset * 0.7 : -11.2 - zoomOffset * 0.7;
        const camX = Math.sin(yawOffset) * 7.2;
        const camY = Math.max(4.5, baseY + pitchOffset * 3.5);
        camera.position.lerp(new THREE.Vector3(camX, camY, baseZ), 0.12);
        camera.lookAt(
          -Math.sin(yawOffset) * 1.6,
          floor === 2 ? 4.2 : 0.45,
          isStage0 ? -0.8 : -2.6
        );
      } else {
        const radius = 16.5 + zoomOffset;
        const targetYGoal = floor === 2 ? 5.6 : 1.8;
        orbitRef.current.targetY += (targetYGoal - orbitRef.current.targetY) * 0.08;
        const phi = Math.max(0.32, Math.min(1.15, 0.58 + pitchOffset));
        camera.position.lerp(
          new THREE.Vector3(
            Math.sin(yawOffset) * Math.cos(phi) * radius,
            orbitRef.current.targetY + Math.sin(phi) * radius,
            Math.cos(yawOffset) * Math.cos(phi) * radius
          ),
          0.1
        );
        camera.lookAt(0, orbitRef.current.targetY, -2.2);
      }

      renderer.render(scene, camera);

      // Project silent floating customer speech bubbles + live interaction phase badge
      if (frameCounter % 6 === 0 && customersGroupRef.current && container) {
        const w = container.clientWidth;
        const h = container.clientHeight;
        const projected: ProjectedBubble[] = [];
        customersGroupRef.current.children.forEach((child) => {
          const cid = child.userData.customerId as string | undefined;
          const bText = child.userData.bubbleText as string | undefined;
          if (!cid || !bText) return;
          const pos = new THREE.Vector3();
          child.getWorldPosition(pos);
          pos.y += 1.98;
          pos.project(camera);
          const visible =
            pos.z < 1 && pos.x >= -0.95 && pos.x <= 0.95 && pos.y >= -0.85 && pos.y <= 0.85;
          projected.push({
            id: cid,
            text: bText,
            phaseBadge: (child.userData.phaseBadge as string) || '🗣️ بيطلب الأوردر',
            phaseColor: (child.userData.phaseColor as string) || 'bg-sky-500 text-white',
            x: (pos.x * 0.5 + 0.5) * w,
            y: (-pos.y * 0.5 + 0.5) * h,
            visible,
          });
        });
        setBubbles(projected);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  // 2. Rebuild Ful Cart / Shop Interior
  useEffect(() => {
    const dyn = dynamicGroupRef.current;
    if (!dyn) return;
    while (dyn.children.length > 0) dyn.remove(dyn.children[0]);
    tvScreenMatRef.current = null;

    if (branch.stage === 0) {
      const cartGroup = new THREE.Group();
      cartGroup.position.set(0, 0.22, -1.8);

      // Open-Top Gleaming Stainless-Steel & Egyptian Wood Ful Cart (Crystal Clear from High 3/4 View!)
      const steelMat = new THREE.MeshPhysicalMaterial({
        color: 0xe2e8f0,
        metalness: 0.78,
        roughness: 0.22,
        clearcoat: 0.7,
      });
      const woodTex = createWoodTexture();
      const cartBody = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.08, 1.45), steelMat);
      cartBody.position.y = 0.82;
      cartBody.castShadow = true;
      cartBody.receiveShadow = true;
      cartGroup.add(cartBody);

      // Decorative Egyptian Wood Front Trim Panel
      const frontTrim = new THREE.Mesh(
        new THREE.BoxGeometry(2.95, 0.78, 0.08),
        new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72 })
      );
      frontTrim.position.set(0, 0.8, 0.72);
      cartGroup.add(frontTrim);

      // Cart Side Prep Wing (POS + Sauce/Oil Bottles)
      const sideWing = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 1.1), steelMat);
      sideWing.position.set(1.98, 1.32, 0.05);
      sideWing.castShadow = true;
      cartGroup.add(sideWing);

      // Red & Yellow Egyptian Sauce / Tahini Squeeze Bottles + Mini POS on Side Wing
      const redBottle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.07, 0.28, 10),
        new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.3, clearcoat: 0.6 })
      );
      redBottle.position.set(1.85, 1.5, 0.22);
      cartGroup.add(redBottle);
      const yelBottle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.07, 0.28, 10),
        new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.3, clearcoat: 0.6 })
      );
      yelBottle.position.set(2.05, 1.5, 0.22);
      cartGroup.add(yelBottle);

      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
      [-1.05, 1.05].forEach((wx) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.18, 16), wheelMat);
        w.rotation.x = Math.PI / 2;
        w.position.set(wx, 0.36, 0.72);
        w.castShadow = true;
        cartGroup.add(w);
      });

      // Subdivision-Surface Lathe-Turned Hammered Copper Ful Pot + Brass Handles + Ladle!
      const pot = createSubdividedCopperPot();
      pot.position.set(-0.92, 1.38, 0);
      cartGroup.add(pot);

      const ladle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 0.55, 6),
        new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.9 })
      );
      ladle.position.set(-0.82, 1.98, -0.05);
      ladle.rotation.z = -0.35;
      cartGroup.add(ladle);

      // Neatly Arranged Open-Top Food Trays (Golden Falafel, Tahini, Salad, Pickles, Fresh Baladi Bread!)
      const trays: Array<{ x: number; z: number; w: number; d: number; col: number }> = [
        { x: -0.1, z: 0.26, w: 0.62, d: 0.45, col: 0x92400e }, // Ful & Taameya tray
        { x: -0.1, z: -0.26, w: 0.62, d: 0.45, col: 0xfacc15 }, // Golden Fries / Taameya
        { x: 0.56, z: 0.26, w: 0.55, d: 0.45, col: 0xfef3c7 }, // Tahini bowl
        { x: 0.56, z: -0.26, w: 0.55, d: 0.45, col: 0x16a34a }, // Egyptian Green Salad
      ];
      trays.forEach((tr) => {
        const pan = new THREE.Mesh(new THREE.BoxGeometry(tr.w, 0.12, tr.d), steelMat);
        pan.position.set(tr.x, 1.42, tr.z);
        cartGroup.add(pan);
        const food = new THREE.Mesh(
          new THREE.BoxGeometry(tr.w - 0.08, 0.06, tr.d - 0.08),
          new THREE.MeshStandardMaterial({ color: tr.col, roughness: 0.55 })
        );
        food.position.set(tr.x, 1.48, tr.z);
        cartGroup.add(food);
      });

      // Fresh Baladi Bread Row
      const breadMat = new THREE.MeshStandardMaterial({ color: 0xd6a96a, roughness: 0.85 });
      for (let i = 0; i < 4; i++) {
        const loaf = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.28, 6, 10), breadMat);
        loaf.rotation.z = Math.PI / 2;
        loaf.position.set(1.18, 1.46, -0.36 + i * 0.24);
        cartGroup.add(loaf);
      }

      // 2 Warm Beige Patio Umbrellas flanking left & right of the Ful Cart (exact reference look!)
      const leftUmbrella = createPatioUmbrella(0xe6b566);
      leftUmbrella.position.set(-3.45, 0, 0.85);
      cartGroup.add(leftUmbrella);

      const rightUmbrella = createPatioUmbrella(0xe6b566);
      rightUmbrella.position.set(3.45, 0, 0.85);
      cartGroup.add(rightUmbrella);

      // Blue-and-White Ice Cooler Box on the left + A-Frame Chalkboard Menu Sign on the right!
      const cooler = createCoolerBox();
      cooler.position.set(-2.65, 0, -1.1);
      cooler.rotation.y = 0.55;
      cartGroup.add(cooler);

      const chalkboard = createChalkboardSign(brandName);
      chalkboard.position.set(2.55, 0, -0.15);
      chalkboard.rotation.y = -0.38;
      cartGroup.add(chalkboard);

      // Clean Floating Egyptian Brand Signboard behind the right wing (never blocks the top-down view!)
      const signTex = makeArabicSignTexture(brandName, branch.signColor || '#b45309', '#ffffff');
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.55, 0.1),
        new THREE.MeshStandardMaterial({
          map: signTex,
          emissive: 0xffffff,
          emissiveMap: signTex,
          emissiveIntensity: 0.3,
        })
      );
      sign.position.set(0, 0.82, -0.78);
      sign.rotation.y = Math.PI;
      cartGroup.add(sign);

      const moallem = createRealisticCharacter('moallem', 'work');
      moallem.position.set(0, 0, -1.05);
      cartGroup.add(moallem);

      if (branch.hasBelya) {
        const belya = createRealisticCharacter('belya', 'work', { scale: 0.88 });
        belya.position.set(1.2, 0, -0.9);
        cartGroup.add(belya);
      }

      if (branch.hasFriesCart) {
        const fries = new THREE.Group();
        fries.position.set(-3.1, 0, 0.2);
        const fBody = new THREE.Mesh(
          new THREE.BoxGeometry(1.7, 1.05, 1.05),
          new THREE.MeshStandardMaterial({ color: 0xeab308 })
        );
        fBody.position.y = 0.65;
        fries.add(fBody);
        const fryer = new THREE.Mesh(
          new THREE.BoxGeometry(0.9, 0.28, 0.7),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7 })
        );
        fryer.position.y = 1.3;
        fries.add(fryer);
        cartGroup.add(fries);
      }

      if (branch.hasFalafelCart) {
        const falafel = new THREE.Group();
        falafel.position.set(3.1, 0, 0.2);
        const tBody = new THREE.Mesh(
          new THREE.BoxGeometry(1.7, 1.05, 1.05),
          new THREE.MeshStandardMaterial({ color: 0x15803d })
        );
        tBody.position.y = 0.65;
        falafel.add(tBody);
        const pan = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 0.35, 0.2, 12),
          new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6 })
        );
        pan.position.y = 1.28;
        falafel.add(pan);
        cartGroup.add(falafel);
      }

      if (branch.hasTeaStand) {
        const tea = new THREE.Group();
        tea.position.set(-1.9, 0, 1.55);
        const stand = new THREE.Mesh(
          new THREE.BoxGeometry(1.3, 1.0, 0.8),
          new THREE.MeshStandardMaterial({ color: 0x78350f })
        );
        stand.position.y = 0.5;
        tea.add(stand);
        const kettle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.22, 0.35, 10),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
        );
        kettle.position.y = 1.18;
        tea.add(kettle);
        cartGroup.add(tea);
      }

      dyn.add(cartGroup);
    } else {
      const shopGroup = new THREE.Group();
      shopGroup.position.set(0, 0.22, -4.6);

      const shopWidth = branch.expandedNeighbor ? 11.4 : 9.4;
      const shopTileTex = createShopTileTexture();

      const floorMesh = new THREE.Mesh(
        new THREE.BoxGeometry(shopWidth, 0.14, 7.6),
        new THREE.MeshStandardMaterial({ map: shopTileTex, roughness: 0.5 })
      );
      floorMesh.position.y = 0.07;
      floorMesh.receiveShadow = true;
      shopGroup.add(floorMesh);

      const wallColor =
        branch.stage === 3 ? 0x1e1b4b : branch.stage === 2 ? 0x1e293b : 0xfef3c7;
      const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.8 });
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(shopWidth, 3.8, 0.25), wallMat);
      backWall.position.set(0, 1.9, -3.7);
      shopGroup.add(backWall);

      [-shopWidth / 2, shopWidth / 2].forEach((wx) => {
        const sideW = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.8, 7.6), wallMat);
        sideW.position.set(wx, 1.9, 0);
        shopGroup.add(sideW);
      });

      const glassMat = new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.35,
        roughness: 0.1,
      });
      [-shopWidth / 4 - 0.7, shopWidth / 4 + 0.7].forEach((gx) => {
        const glass = new THREE.Mesh(new THREE.BoxGeometry(shopWidth / 2 - 1.6, 3.1, 0.1), glassMat);
        glass.position.set(gx, 1.65, 3.75);
        shopGroup.add(glass);
      });

      const matTex = makeMatTexture('نورت المحل');
      const welcomeMat = new THREE.Mesh(
        new THREE.PlaneGeometry(1.9, 0.95),
        new THREE.MeshStandardMaterial({ map: matTex })
      );
      welcomeMat.rotation.x = -Math.PI / 2;
      welcomeMat.position.set(0, 0.16, 4.15);
      shopGroup.add(welcomeMat);

      const signTex = makeArabicSignTexture(
        brandName,
        branch.signColor || '#b45309',
        '#ffffff',
        branch.name
      );
      const signBoard = new THREE.Mesh(
        new THREE.BoxGeometry(shopWidth * 0.88, 1.35, 0.35),
        new THREE.MeshStandardMaterial({
          map: signTex,
          emissive: 0xffffff,
          emissiveMap: signTex,
          emissiveIntensity: 0.55,
        })
      );
      signBoard.position.set(0, 4.25, 3.85);
      shopGroup.add(signBoard);

      const bulbMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfacc15,
        emissiveIntensity: 1.4,
      });
      for (let bx = -shopWidth / 2 + 0.6; bx <= shopWidth / 2 - 0.6; bx += 0.85) {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), bulbMat);
        bulb.position.set(bx, 3.5, 4.02);
        shopGroup.add(bulb);
      }

      if (branch.stage === 3) {
        const goldMat = new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          metalness: 0.85,
          roughness: 0.2,
        });
        [-shopWidth / 2 + 0.4, -1.6, 1.6, shopWidth / 2 - 0.4].forEach((cx) => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.8, 12), goldMat);
          col.position.set(cx, 1.9, 3.75);
          shopGroup.add(col);
        });
        const vipCarpet = new THREE.Mesh(
          new THREE.PlaneGeometry(2.1, 4.6),
          new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.85 })
        );
        vipCarpet.rotation.x = -Math.PI / 2;
        vipCarpet.position.set(0, 0.16, 2.2);
        shopGroup.add(vipCarpet);
      }

      const boothMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 });
      const tableMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 });
      const chairMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });

      [-3.1, 3.1].forEach((tx) => {
        [0.4, 2.2].forEach((tz) => {
          const table = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.85), tableMat);
          table.position.set(tx, 0.42, tz);
          shopGroup.add(table);
          const booth = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.88, 0.35), boothMat);
          booth.position.set(tx, 0.52, tz - 0.62);
          shopGroup.add(booth);
          const chair = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.6, 0.45), chairMat);
          chair.position.set(tx, 0.35, tz + 0.65);
          shopGroup.add(chair);
        });
      });

      const createCashierIsland = (xPos: number) => {
        const island = new THREE.Group();
        island.position.set(xPos, 0.14, 0.4);
        const counter = new THREE.Mesh(
          new THREE.BoxGeometry(1.7, 1.05, 0.85),
          new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 })
        );
        counter.position.y = 0.52;
        island.add(counter);
        const pos = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, 0.34, 0.12),
          new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.6 })
        );
        pos.position.set(-0.25, 1.22, 0);
        island.add(pos);
        const reader = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.14, 0.24),
          new THREE.MeshStandardMaterial({ color: 0x7c3aed, emissive: 0x6d28d9, emissiveIntensity: 0.5 })
        );
        reader.position.set(0.35, 1.12, 0.15);
        island.add(reader);
        return island;
      };
      shopGroup.add(createCashierIsland(-0.9));
      if (branch.equipment.pos_2) shopGroup.add(createCashierIsland(1.15));

      const kitchenMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.5, roughness: 0.4 });
      const backCounter = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.0, 0.9), kitchenMat);
      backCounter.position.set(0, 0.62, -2.95);
      shopGroup.add(backCounter);
      [-2.5, 2.5].forEach((kx) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.0, 1.9), kitchenMat);
        wing.position.set(kx, 0.62, -2.1);
        shopGroup.add(wing);
      });
      const kPot = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8, roughness: 0.2 })
      );
      kPot.position.set(-1.6, 1.32, -2.9);
      shopGroup.add(kPot);
      const esp = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.62, 0.52),
        new THREE.MeshStandardMaterial({
          color: branch.equipment.double_espresso ? 0xdc2626 : 0x94a3b8,
          metalness: 0.7,
        })
      );
      esp.position.set(1.5, 1.4, -2.9);
      shopGroup.add(esp);
      const displayCase = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.68, 0.65),
        new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.65 })
      );
      displayCase.position.set(0, 1.42, -2.9);
      shopGroup.add(displayCase);

      const tvMat = new THREE.MeshStandardMaterial({
        color: 0x16a34a,
        emissive: 0x22c55e,
        emissiveIntensity: isMatchActive ? 1.1 : 0.25,
      });
      tvScreenMatRef.current = tvMat;
      const tvFrame = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 1.35, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x0f172a })
      );
      tvFrame.position.set(0, 2.75, -3.52);
      shopGroup.add(tvFrame);
      const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.38, 1.15), tvMat);
      tvScreen.position.set(0, 2.75, -3.44);
      shopGroup.add(tvScreen);

      const outdoorGroup = new THREE.Group();
      outdoorGroup.visible = !branch.outdoorChairsHidden;
      [-2.8, 2.8].forEach((ox) => {
        const oTable = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.72, 10), tableMat);
        oTable.position.set(ox, 0.36, 5.2);
        outdoorGroup.add(oTable);
        [-0.65, 0.65].forEach((cx) => {
          const oChair = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.55, 0.4), chairMat);
          oChair.position.set(ox + cx, 0.28, 5.2);
          outdoorGroup.add(oChair);
        });
      });
      shopGroup.add(outdoorGroup);

      if (branch.hasSecondFloor || branch.floors === 2) {
        const floor2Slab = new THREE.Mesh(
          new THREE.BoxGeometry(shopWidth, 0.22, 7.6),
          new THREE.MeshStandardMaterial({ color: 0xcbd5e1 })
        );
        floor2Slab.position.set(0, 3.85, 0);
        shopGroup.add(floor2Slab);

        const railMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.6 });
        const rail = new THREE.Mesh(new THREE.BoxGeometry(shopWidth, 0.85, 0.12), railMat);
        rail.position.set(0, 4.4, 3.7);
        shopGroup.add(rail);

        [-2.8, 0, 2.8].forEach((tx) => {
          const t2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 0.8), tableMat);
          t2.position.set(tx, 4.3, 0.8);
          shopGroup.add(t2);
          const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.55, 0.45), chairMat);
          c2.position.set(tx, 4.22, 1.5);
          shopGroup.add(c2);
        });
      }

      branch.staff
        .filter((s) => !s.onLeave)
        .slice(0, 8)
        .forEach((st, idx) => {
          const roleArchetype: PersonArchetype =
            st.role === 'chef'
              ? 'chef'
              : st.role === 'barista'
              ? 'barista'
              : st.role === 'delivery'
              ? 'delivery'
              : 'staff';
          const p = createRealisticCharacter(roleArchetype, 'work');
          p.position.set(-2.5 + (idx % 4) * 1.65, 0.14, idx < 4 ? -1.8 : 0.9);
          shopGroup.add(p);
        });

      dyn.add(shopGroup);
    }
  }, [
    brandName,
    branch.stage,
    branch.signColor,
    branch.expandedNeighbor,
    branch.hasSecondFloor,
    branch.floors,
    branch.hasBelya,
    branch.hasFriesCart,
    branch.hasFalafelCart,
    branch.hasTeaStand,
    branch.outdoorChairsHidden,
    branch.equipment.pos_2,
    branch.equipment.double_espresso,
    branch.staff.length,
    branch.name,
    isMatchActive,
  ]);

  // 3. Mystery Boxes
  useEffect(() => {
    const grp = boxesGroupRef.current;
    if (!grp) return;
    while (grp.children.length > 0) grp.remove(grp.children[0]);

    branch.mysteryBoxes.forEach((box) => {
      const bg = new THREE.Group();
      bg.position.set(box.x, 0.55, box.z);
      bg.userData.boxId = box.id;

      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.65, 0.75),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 })
      );
      crate.castShadow = true;
      bg.add(crate);

      const tape = new THREE.Mesh(
        new THREE.BoxGeometry(0.78, 0.14, 0.78),
        new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          emissive: 0xeab308,
          emissiveIntensity: 0.65,
        })
      );
      bg.add(tape);

      grp.add(bg);
    });
  }, [branch.mysteryBoxes]);

  // 4. Active 3D Customers (walk up, STAY standing until served, then walk away smoothly!)
  useEffect(() => {
    const grp = customersGroupRef.current;
    if (!grp) return;

    const activeMap = new Map(customers.slice(0, 6).map((c) => [c.id, c]));

    // Update existing customers OR transition completed customers into smooth walk-away (NEVER vanish!)
    for (let i = 0; i < grp.children.length; i++) {
      const child = grp.children[i];
      const cid = child.userData.customerId as string;
      const active = activeMap.get(cid);
      if (active) {
        child.userData.serviceProgress = active.serviceProgress ?? 0;
        child.userData.orderValue = active.orderValue;
      } else if (!child.userData.leaving) {
        child.userData.leaving = true;
        child.userData.exitDir = child.position.x >= 0 ? 1 : -1;
        const val = (child.userData.orderValue as number) || 25;
        child.userData.phaseBadge = `✅ +${val} ج 💵`;
        child.userData.phaseColor = 'bg-emerald-500 text-slate-950';
        child.userData.bubbleText = 'تسلم إيدك يا معلم!';
      }
    }

    const existingIds = new Set(grp.children.map((ch) => ch.userData.customerId as string));
    const slots = [-1.05, 0, 1.05];

    customers.slice(0, 6).forEach((c, idx) => {
      if (existingIds.has(c.id)) return;
      const archetype: PersonArchetype =
        c.type === 'hurried_employee'
          ? 'man_suit'
          : c.type === 'am_ashraf'
          ? 'elderly_man'
          : c.type === 'alex_family'
          ? idx % 2 === 0
            ? 'woman_abaya'
            : 'woman_blouse_pants'
          : c.type === 'uni_student'
          ? idx % 2 === 0
            ? 'college_boy'
            : 'college_girl'
          : c.type === 'food_blogger'
          ? 'blogger'
          : idx % 2 === 0
          ? 'man_bald'
          : 'man_beard';

      const person = createRealisticCharacter(archetype, 'walk');
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const targetX = slots[col];
      const targetZ = branch.stage === 0 ? -0.68 + row * 1.05 : -1.2 + row * 1.3;

      person.position.set(targetX + (idx % 2 === 0 ? 0.55 : -0.55), 0.22, targetZ + 2.2);
      person.rotation.y = Math.PI;
      person.userData.customerId = c.id;
      person.userData.bubbleText = c.bubbleText;
      person.userData.orderValue = c.orderValue;
      person.userData.serviceProgress = c.serviceProgress ?? 0;
      person.userData.isBlogger = c.type === 'food_blogger';
      person.userData.targetX = targetX;
      person.userData.targetZ = targetZ;
      person.userData.leaving = false;
      grp.add(person);
    });
  }, [customers, branch.stage]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Silent Floating Arabic Customer Speech Bubbles + Live Interaction State (Talking / Taking Order / Paying Cash) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {bubbles.map(
          (b) =>
            b.visible && (
              <div
                key={b.id}
                style={{ left: `${b.x}px`, top: `${b.y}px` }}
                className="bubble-float absolute flex flex-col items-center gap-0.5"
              >
                <span className={`text-[9px] font-black px-2 py-0.5 rounded-full shadow ${b.phaseColor}`}>
                  {b.phaseBadge}
                </span>
                <div className="bg-white/95 text-slate-900 text-[11px] font-bold px-2.5 py-1 rounded-2xl shadow-lg border border-amber-400/80 whitespace-nowrap max-w-[185px] truncate">
                  {b.text}
                </div>
              </div>
            )
        )}
      </div>

      {/* Quick Camera Angle Switcher (Default: Inside Cart Looking Out at Street!) */}
      <button
        onClick={() => setCameraView((v) => (v === 'inside' ? 'street' : 'inside'))}
        className="fixed bottom-16 left-3 z-20 px-3 py-2 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-amber-400/50 text-amber-300 text-[11px] font-black shadow-xl backdrop-blur-md"
      >
        {cameraView === 'inside' ? '🎥 زاوية الشارع' : '🎥 من جوه العربية'}
      </button>

      {branch.mysteryBoxes.length > 0 && (
        <div className="pointer-events-none absolute bottom-20 left-3 bg-amber-500/90 text-slate-950 text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-lg animate-bounce">
          📦 اضغط على الصناديق المقفولة في الـ 3D لفتح الكاش!
        </div>
      )}
    </div>
  );
};
