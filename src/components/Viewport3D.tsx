import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CHARACTERS, SETS, getShot } from '../data/mock';
import { useI18n } from '../i18n';
import { useAppStore } from '../store';
import type { CharId, CharacterDef, Lang, Selection } from '../types';

type AppSnapshot = ReturnType<typeof useAppStore.getState>;

interface CharacterRig {
  group: THREE.Group;
  body: THREE.Group;
  label: THREE.Sprite;
  ring: THREE.Mesh;
  materials: THREE.MeshStandardMaterial[];
}

interface Runtime {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  characters: Record<CharId, CharacterRig>;
  cameraRig: THREE.Group;
  roots: THREE.Group[];
  raycaster: THREE.Raycaster;
  resizeObserver: ResizeObserver;
  rafId: number;
  cleanup: () => void;
}

const CHAR_POSITIONS: Record<CharId, [number, number]> = {
  mother: [-0.8, 0.35],
  father: [0.7, 0.1],
  girl: [1.75, 0.65],
};

const ALL_CHARACTERS: CharId[] = ['mother', 'father', 'girl'];

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const value = parseInt(full, 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, height / 2, width / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function makeLabelSprite(text: string, accent: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '600 42px Inter, "Microsoft YaHei", "PingFang SC", sans-serif';
    const textWidth = ctx.measureText(text).width;
    const width = Math.min(486, Math.max(170, textWidth + 92));
    const height = 76;
    const x = (canvas.width - width) / 2;
    const y = (canvas.height - height) / 2;

    roundedRect(ctx, x, y, width, height, 38);
    ctx.fillStyle = 'rgba(12, 17, 24, 0.9)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = hexToRgba(accent, 0.68);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x + 37, y + height / 2, 9, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();

    ctx.fillStyle = '#E8ECF2';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 60, y + height / 2 + 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(1.86, 0.465, 1);
  return sprite;
}

function makeCharacter(def: CharacterDef, lang: Lang): CharacterRig {
  const baseColor = new THREE.Color(def.color);
  const mainMat = new THREE.MeshStandardMaterial({
    color: def.color,
    roughness: 0.7,
    metalness: 0.04,
  });
  const limbMat = new THREE.MeshStandardMaterial({
    color: def.color2,
    roughness: 0.78,
    metalness: 0.03,
  });
  const headMat = new THREE.MeshStandardMaterial({
    color: baseColor.clone().lerp(new THREE.Color('#F0DFC9'), 0.45),
    roughness: 0.64,
    metalness: 0.02,
  });
  const materials = [mainMat, limbMat, headMat];

  const group = new THREE.Group();
  const [x, z] = CHAR_POSITIONS[def.id];
  group.position.set(x, 0, z);
  group.userData.characterId = def.id;

  const body = new THREE.Group();
  group.add(body);

  const addMesh = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    position: [number, number, number],
    parent: THREE.Object3D = body,
  ) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // head
  const head = addMesh(new THREE.SphereGeometry(0.165, 32, 24), headMat, [0, 1.56, 0]);
  head.scale.set(0.95, 1.05, 0.98);

  // neck
  addMesh(new THREE.CylinderGeometry(0.075, 0.085, 0.14, 16), limbMat, [0, 1.43, 0]);

  // torso
  addMesh(new THREE.CapsuleGeometry(0.245, 0.54, 8, 20), mainMat, [0, 1.07, 0]);

  // arms
  const leftArm = addMesh(new THREE.CapsuleGeometry(0.08, 0.43, 6, 12), limbMat, [-0.33, 1.09, 0]);
  leftArm.rotation.z = -0.14;
  const rightArm = addMesh(new THREE.CapsuleGeometry(0.08, 0.43, 6, 12), limbMat, [0.33, 1.09, 0]);
  rightArm.rotation.z = 0.14;

  // hands
  addMesh(new THREE.SphereGeometry(0.078, 16, 12), headMat, [-0.38, 0.8, 0]);
  addMesh(new THREE.SphereGeometry(0.078, 16, 12), headMat, [0.38, 0.8, 0]);

  // legs
  addMesh(new THREE.CapsuleGeometry(0.105, 0.48, 6, 12), limbMat, [-0.125, 0.34, 0]);
  addMesh(new THREE.CapsuleGeometry(0.105, 0.48, 6, 12), limbMat, [0.125, 0.34, 0]);

  // shoes
  addMesh(new THREE.BoxGeometry(0.19, 0.09, 0.32), limbMat, [-0.125, 0.05, 0.07]);
  addMesh(new THREE.BoxGeometry(0.19, 0.09, 0.32), limbMat, [0.125, 0.05, 0.07]);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.5, 64),
    new THREE.MeshBasicMaterial({
      color: '#F0B35A',
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.016;
  ring.visible = false;
  ring.renderOrder = 3;
  group.add(ring);

  const label = makeLabelSprite(def.name[lang], def.color);
  label.position.set(0, 2.02, 0);
  label.renderOrder = 10;
  group.add(label);

  return { group, body, label, ring, materials };
}

function addBox(
  parent: THREE.Object3D,
  size: [number, number, number],
  position: [number, number, number],
  material: THREE.Material,
  options?: { cast?: boolean; receive?: boolean },
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.castShadow = options?.cast ?? false;
  mesh.receiveShadow = options?.receive ?? false;
  parent.add(mesh);
  return mesh;
}

function buildScene(container: HTMLDivElement, lang: Lang): Runtime {
  const width = Math.max(1, container.clientWidth);
  const height = Math.max(1, container.clientHeight);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0B1219');
  scene.fog = new THREE.FogExp2('#0B1219', 0.022);

  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
  camera.position.set(6.1, 4.7, 8.7);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const canvas = renderer.domElement;
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.outline = 'none';
  canvas.style.touchAction = 'none';
  container.appendChild(canvas);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 3.2;
  controls.maxDistance = 18;
  controls.maxPolarAngle = Math.PI / 2 - 0.035;
  controls.target.set(0, 1.15, -0.55);
  controls.update();

  // ---------------- lighting ----------------
  const hemi = new THREE.HemisphereLight('#B7C9DA', '#20150E', 0.7);
  scene.add(hemi);

  const key = new THREE.DirectionalLight('#FFD4A0', 2.8);
  key.position.set(-4.6, 6.4, 5.8);
  key.target.position.set(0, 1.05, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -7;
  key.shadow.camera.right = 7;
  key.shadow.camera.top = 7;
  key.shadow.camera.bottom = -3;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 22;
  key.shadow.bias = -0.0005;
  key.shadow.radius = 4;
  scene.add(key);
  scene.add(key.target);

  const fill = new THREE.DirectionalLight('#7FA7D0', 0.85);
  fill.position.set(5.5, 3.4, 2.5);
  scene.add(fill);

  const windowLight = new THREE.PointLight('#9EC7EC', 13, 7, 2);
  windowLight.position.set(1.85, 3.0, -3.7);
  scene.add(windowLight);

  // ---------------- room ----------------
  const floorMat = new THREE.MeshStandardMaterial({
    color: '#15202A',
    roughness: 0.93,
    metalness: 0.04,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.005;
  floor.receiveShadow = true;
  scene.add(floor);

  const grid = new THREE.GridHelper(18, 24, 0x304557, 0x1E2D3A);
  grid.position.y = 0.002;
  const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
  gridMats.forEach((mat) => {
    mat.transparent = true;
    mat.opacity = 0.42;
    mat.depthWrite = false;
  });
  scene.add(grid);

  const wallMat = new THREE.MeshStandardMaterial({ color: '#18242F', roughness: 0.94 });
  const sideWallMat = new THREE.MeshStandardMaterial({ color: '#121C25', roughness: 0.94 });
  addBox(scene, [11.6, 4.9, 0.2], [0, 2.45, -4.5], wallMat, { receive: true });
  addBox(scene, [0.2, 4.9, 8.8], [-5.7, 2.45, -0.15], sideWallMat, { receive: true });
  addBox(scene, [11.6, 0.12, 0.28], [0, 0.08, -4.32], new THREE.MeshStandardMaterial({ color: '#263441', roughness: 0.8 }));
  addBox(scene, [11.6, 0.08, 0.18], [0, 1.25, -4.36], new THREE.MeshStandardMaterial({ color: '#24323F', roughness: 0.85 }));

  // window on the back wall
  const windowGroup = new THREE.Group();
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 2.1),
    new THREE.MeshStandardMaterial({
      color: '#5F7C94',
      emissive: '#54728B',
      emissiveIntensity: 0.78,
      roughness: 0.32,
      metalness: 0.02,
    }),
  );
  glass.position.set(1.85, 2.92, -4.385);
  windowGroup.add(glass);
  const frameMat = new THREE.MeshStandardMaterial({ color: '#1B2A37', roughness: 0.75 });
  addBox(windowGroup, [0.065, 2.14, 0.07], [1.85, 2.92, -4.37], frameMat);
  addBox(windowGroup, [2.24, 0.065, 0.07], [1.85, 2.92, -4.37], frameMat);
  addBox(windowGroup, [0.065, 2.36, 0.1], [0.72, 2.92, -4.35], frameMat);
  addBox(windowGroup, [0.065, 2.36, 0.1], [2.98, 2.92, -4.35], frameMat);
  addBox(windowGroup, [2.32, 0.07, 0.1], [1.85, 4.08, -4.35], frameMat);
  addBox(windowGroup, [2.32, 0.07, 0.1], [1.85, 1.76, -4.35], frameMat);
  // soft curtains
  const curtainMat = new THREE.MeshStandardMaterial({ color: '#3C2A24', roughness: 0.95 });
  addBox(windowGroup, [0.28, 2.5, 0.06], [0.5, 3.02, -4.3], curtainMat);
  addBox(windowGroup, [0.28, 2.5, 0.06], [3.2, 3.02, -4.3], curtainMat);
  scene.add(windowGroup);

  // side table with flowers
  const table = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: '#3D2B1C', roughness: 0.72 });
  const woodDark = new THREE.MeshStandardMaterial({ color: '#2A1B12', roughness: 0.82 });
  addBox(table, [2.2, 0.12, 1.12], [-2.3, 1.03, 0.1], wood, { cast: true, receive: true });
  for (const [lx, lz] of [
    [-3.24, -0.33],
    [-1.36, -0.33],
    [-3.24, 0.53],
    [-1.36, 0.53],
  ] as Array<[number, number]>) {
    addBox(table, [0.11, 1.02, 0.11], [lx, 0.51, lz], woodDark, { cast: true, receive: true });
  }
  const vase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.16, 0.34, 20),
    new THREE.MeshStandardMaterial({ color: '#8B6D45', roughness: 0.62 }),
  );
  vase.position.set(-2.55, 1.26, 0.08);
  vase.castShadow = true;
  table.add(vase);
  const flowerMaterial = new THREE.MeshStandardMaterial({ color: '#CA8673', roughness: 0.7 });
  const flowerMaterial2 = new THREE.MeshStandardMaterial({ color: '#D9B06C', roughness: 0.7 });
  const leafMaterial = new THREE.MeshStandardMaterial({ color: '#547158', roughness: 0.8 });
  for (const [fx, fy, fz, mat] of [
    [-2.63, 1.55, 0.04, flowerMaterial],
    [-2.51, 1.6, 0.1, flowerMaterial2],
    [-2.7, 1.62, 0.12, flowerMaterial2],
    [-2.46, 1.55, 0.02, flowerMaterial],
  ] as Array<[number, number, number, THREE.Material]>) {
    const flower = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), mat);
    flower.position.set(fx, fy, fz);
    flower.castShadow = true;
    table.add(flower);
  }
  for (const [fx, fy, fz, rot] of [
    [-2.66, 1.52, 0.06, -0.5],
    [-2.45, 1.53, 0.06, 0.5],
  ] as Array<[number, number, number, number]>) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), leafMaterial);
    leaf.scale.set(1.3, 0.5, 0.8);
    leaf.rotation.z = rot;
    leaf.position.set(fx, fy, fz);
    table.add(leaf);
  }
  scene.add(table);

  // original film camera rig (visible in director view only)
  const cameraRig = new THREE.Group();
  cameraRig.position.set(0, 0, 4.15);
  const rigMetal = new THREE.MeshStandardMaterial({ color: '#8295A8', roughness: 0.4, metalness: 0.35 });
  const rigDark = new THREE.MeshStandardMaterial({ color: '#1C2732', roughness: 0.6, metalness: 0.2 });
  addBox(cameraRig, [0.34, 0.24, 0.5], [0, 1.4, 0], rigDark, { cast: true });
  addBox(cameraRig, [0.42, 0.08, 0.12], [0, 1.58, -0.06], rigMetal);
  const rigLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.16, 0.26, 24),
    new THREE.MeshStandardMaterial({ color: '#0E1821', roughness: 0.25, metalness: 0.35 }),
  );
  rigLens.rotation.x = Math.PI / 2;
  rigLens.position.set(0, 1.4, -0.38);
  cameraRig.add(rigLens);
  const rigPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.3, 12), rigMetal);
  rigPost.position.set(0, 0.65, 0);
  rigPost.castShadow = true;
  cameraRig.add(rigPost);
  for (const angle of [Math.PI / 2, Math.PI / 2 + (Math.PI * 2) / 3, Math.PI / 2 + (Math.PI * 4) / 3]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.0, 10), rigMetal);
    leg.position.set(Math.cos(angle) * 0.22, 0.46, Math.sin(angle) * 0.22);
    leg.rotation.z = Math.cos(angle) * 0.38;
    leg.rotation.x = Math.sin(angle) * 0.38;
    leg.castShadow = true;
    cameraRig.add(leg);
  }
  scene.add(cameraRig);

  // ---------------- characters ----------------
  const characters = {} as Record<CharId, CharacterRig>;
  const roots: THREE.Group[] = [];
  for (const id of ALL_CHARACTERS) {
    const rig = makeCharacter(CHARACTERS[id], lang);
    characters[id] = rig;
    scene.add(rig.group);
    roots.push(rig.group);
  }

  // ---------------- pointer selection ----------------
  const raycaster = new THREE.Raycaster();
  let downX = 0;
  let downY = 0;
  let downId = -1;

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    downX = event.clientX;
    downY = event.clientY;
    downId = event.pointerId;
  };

  const onPointerUp = (event: PointerEvent) => {
    if (event.button !== 0 || event.pointerId !== downId) return;
    const dx = event.clientX - downX;
    const dy = event.clientY - downY;
    if (Math.hypot(dx, dy) > 6) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const pointer = new THREE.Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(roots, true);

    if (hits.length > 0) {
      let object: THREE.Object3D | null = hits[0].object;
      while (object && !object.userData.characterId) object = object.parent;
      const characterId = object?.userData.characterId as CharId | undefined;
      if (characterId) {
        useAppStore.getState().select({ kind: 'character', id: characterId });
        return;
      }
    }
    useAppStore.getState().select({ kind: 'shot' });
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerup', onPointerUp);

  // ---------------- resize + render loop ----------------
  const resizeObserver = new ResizeObserver(() => {
    const nextWidth = Math.max(1, container.clientWidth);
    const nextHeight = Math.max(1, container.clientHeight);
    renderer.setSize(nextWidth, nextHeight, false);
    camera.aspect = nextWidth / nextHeight;
    camera.updateProjectionMatrix();
  });
  resizeObserver.observe(container);

  let rafId = 0;
  const render = () => {
    rafId = window.requestAnimationFrame(render);
    if (controls.enabled) controls.update();
    renderer.render(scene, camera);
  };
  rafId = window.requestAnimationFrame(render);

  const cleanup = () => {
    window.cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointerup', onPointerUp);
    controls.dispose();
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
      const disposeMaterial = (mat: THREE.Material) => {
        const texture = (mat as THREE.MeshBasicMaterial).map;
        if (texture) texture.dispose();
        mat.dispose();
      };
      if (Array.isArray(material)) material.forEach(disposeMaterial);
      else if (material) disposeMaterial(material);
    });
    renderer.dispose();
    if (canvas.parentElement === container) container.removeChild(canvas);
  };

  return {
    scene,
    camera,
    renderer,
    controls,
    characters,
    cameraRig,
    roots,
    raycaster,
    resizeObserver,
    rafId,
    cleanup,
  };
}

function applyVisibility(rt: Runtime, shotId: number) {
  const shot = getShot(shotId);
  for (const id of ALL_CHARACTERS) {
    rt.characters[id].group.visible = shot.cast.includes(id);
  }
}

function applySelection(rt: Runtime, selection: Selection) {
  for (const id of ALL_CHARACTERS) {
    const rig = rt.characters[id];
    const selected = selection.kind === 'character' && selection.id === id;
    for (const material of rig.materials) {
      material.emissive.set(selected ? '#4B2E09' : '#000000');
      material.emissiveIntensity = selected ? 1 : 0;
    }
    const ringMaterial = rig.ring.material as THREE.MeshBasicMaterial;
    ringMaterial.opacity = selected ? 0.95 : 0;
    rig.ring.visible = selected;
  }
}

function applyHeights(
  rt: Runtime,
  localHeights: Partial<Record<CharId, number>>,
  globalHeights: Record<CharId, number>,
) {
  for (const id of ALL_CHARACTERS) {
    const rig = rt.characters[id];
    const def = CHARACTERS[id];
    const height = localHeights[id] ?? globalHeights[id] ?? def.heightCm;
    const ratio = height / def.heightCm;
    rig.body.scale.y = ratio;
    rig.label.position.y = 2.02 * Math.max(0.8, ratio);
    rig.ring.scale.setScalar(0.86 + 0.14 * Math.min(1.12, ratio));
  }
}

function applyCamera(rt: Runtime, mode: 'director' | 'camera') {
  if (mode === 'director') {
    rt.camera.fov = 38;
    rt.camera.position.set(6.1, 4.7, 8.7);
    rt.controls.target.set(0, 1.15, -0.55);
    rt.controls.enabled = true;
    rt.cameraRig.visible = true;
  } else {
    rt.camera.fov = 32;
    rt.camera.position.set(0.42, 1.62, 7.55);
    rt.controls.target.set(0.36, 1.28, 0.05);
    rt.controls.enabled = false;
    rt.cameraRig.visible = false;
  }
  rt.camera.updateProjectionMatrix();
  rt.controls.update();
}

function applyAll(rt: Runtime, state: AppSnapshot) {
  const scene = rt.scene;
  // Update the scene background to the set color subtly? Keep the room calm.
  const shot = getShot(state.selectedShotId);
  const set = SETS[shot.set];
  rt.cameraRig.visible = state.stageCamera === 'director';
  void set;
  applyVisibility(rt, state.selectedShotId);
  applySelection(rt, state.selection);
  applyHeights(rt, state.localHeights, state.globalHeights);
  applyCamera(rt, state.stageCamera);
  void scene;
}

export function Viewport3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const runtimeRef = useRef<Runtime | null>(null);
  const [failed, setFailed] = useState(false);

  const lang = useAppStore((s) => s.lang);
  const cameraMode = useAppStore((s) => s.stageCamera);
  const selectedShotId = useAppStore((s) => s.selectedShotId);
  const selection = useAppStore((s) => s.selection);
  const localHeights = useAppStore((s) => s.localHeights);
  const globalHeights = useAppStore((s) => s.globalHeights);
  const { tr } = useI18n();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let runtime: Runtime | null = null;
    let cancelled = false;

    try {
      runtime = buildScene(container, lang);
      runtimeRef.current = runtime;
      applyAll(runtime, useAppStore.getState());
      setFailed(false);
    } catch (error) {
      console.error('Unable to initialise WebGL viewport', error);
      if (!cancelled) setFailed(true);
    }

    return () => {
      cancelled = true;
      if (runtime) {
        runtime.cleanup();
        runtime = null;
      }
      runtimeRef.current = null;
    };
  }, [lang]);

  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    applyVisibility(runtime, selectedShotId);
  }, [selectedShotId, lang]);

  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    applySelection(runtime, selection);
  }, [selection, lang]);

  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    applyHeights(runtime, localHeights, globalHeights);
  }, [localHeights, globalHeights, lang]);

  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    applyCamera(runtime, cameraMode);
  }, [cameraMode, lang]);

  return (
    <div ref={containerRef} className="absolute inset-0">
      {failed ? (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0B1219] px-6 text-center text-[12px] leading-6 text-t2">
          {tr(
            'WebGL is not available in this environment. The 3D previs viewport needs WebGL.',
            '当前环境无法使用 WebGL，3D 预演视口需要 WebGL 支持。',
          )}
        </div>
      ) : null}
    </div>
  );
}
