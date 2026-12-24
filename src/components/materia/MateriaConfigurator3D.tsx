import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ArrowUpRight, Minus, Plus, RotateCcw } from 'lucide-react';

export type CreationType = 'vaso' | 'tavolino' | 'lampada';
export type FinishType = 'satinata' | 'opaca' | 'levigata';

export interface StoneSurface {
  id: string;
  label: string;
  baseHex: string;
  veinHex: string;
  accentHex: string;
  previewGradient: string;
  style: 'marble' | 'stone' | 'terrazzo';
  basePrice: number;
}

export const MATERIA_SURFACES: StoneSurface[] = [
  {
    id: 'grigio-minerale',
    label: 'Grigio minerale',
    baseHex: '#8E9190',
    veinHex: '#4E5150',
    accentHex: '#C5C7C4',
    previewGradient: 'linear-gradient(125deg, #6E7170 0%, #A9ACAA 40%, #595C5B 72%, #BFC1BF 100%)',
    style: 'marble',
    basePrice: 380,
  },
  {
    id: 'verde-venato',
    label: 'Verde venato',
    baseHex: '#2E4337',
    veinHex: '#19261F',
    accentHex: '#DCE3DD',
    previewGradient: 'linear-gradient(120deg, #1E2E25 0%, #3E594A 45%, #233329 70%, #8CA094 100%)',
    style: 'marble',
    basePrice: 460,
  },
  {
    id: 'gres-grigio',
    label: 'Gres grigio',
    baseHex: '#595855',
    veinHex: '#3E3D3A',
    accentHex: '#8E8C87',
    previewGradient: 'linear-gradient(135deg, #4B4A47 0%, #6A6965 55%, #464542 100%)',
    style: 'stone',
    basePrice: 340,
  },
  {
    id: 'ceramica-beige',
    label: 'Ceramica beige',
    baseHex: '#AFA596',
    veinHex: '#867C6D',
    accentHex: '#D8D1C4',
    previewGradient: 'linear-gradient(125deg, #988E7F 0%, #C2B9AA 50%, #8C8274 100%)',
    style: 'stone',
    basePrice: 360,
  },
  {
    id: 'marmo-bianco',
    label: 'Marmo bianco (aspetto)',
    baseHex: '#EAE5DC',
    veinHex: '#C2B8AA',
    accentHex: '#F7F4EE',
    previewGradient: 'linear-gradient(125deg, #E2DDD3 0%, #F6F3EC 42%, #CEC5B8 70%, #F0ECE3 100%)',
    style: 'marble',
    basePrice: 490,
  },
  {
    id: 'minerale-caldo',
    label: 'Minerale caldo',
    baseHex: '#9C825B',
    veinHex: '#735D3E',
    accentHex: '#CBB692',
    previewGradient: 'linear-gradient(125deg, #876E48 0%, #B49A71 48%, #7C6643 100%)',
    style: 'terrazzo',
    basePrice: 420,
  },
];

const CHROMATIC_VARIANTS = [
  { id: 'neutro', label: 'Calda', swatch: '#BDB6AA', tint: '#FFFFFF' },
  { id: 'profonda', label: 'Scura', swatch: '#7A746C', tint: '#D4CFC7' },
  { id: 'chiara', label: 'Chiara', swatch: '#EAE4D9', tint: '#FFFDF8' },
];

export interface CustomConfigQuote {
  creationLabel: string;
  surfaceLabel: string;
  variantLabel: string;
  finishLabel: string;
  widthCm: number;
  heightCm: number;
  depthCm: number;
  estimatedPrice: number;
}

interface MateriaConfigurator3DProps {
  onRequestQuote: (config: CustomConfigQuote) => void;
}

function createProceduralStoneTexture(
  surface: StoneSurface,
  maxAnisotropy: number
): { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;

  // Deterministic pseudo-random helper so veins look identical across switches
  let seed = 0;
  for (let i = 0; i < surface.id.length; i++) seed += surface.id.charCodeAt(i) * (i + 7);
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  ctx.fillStyle = surface.baseHex;
  ctx.fillRect(0, 0, size, size);

  rctx.fillStyle = '#999999';
  rctx.fillRect(0, 0, size, size);

  // Broad mineral clouding
  for (let i = 0; i < 65; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 28 + rand() * 90;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, i % 2 === 0 ? `${surface.accentHex}30` : `${surface.veinHex}26`);
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Organic veins for marble / mineral slabs
  const veinCount = surface.style === 'marble' ? 18 : surface.style === 'terrazzo' ? 8 : 5;
  for (let v = 0; v < veinCount; v++) {
    let x = rand() * size;
    let y = 0;
    ctx.beginPath();
    rctx.beginPath();
    ctx.moveTo(x, y);
    rctx.moveTo(x, y);
    const bright = v % 3 === 0;
    ctx.strokeStyle = bright ? `${surface.accentHex}66` : `${surface.veinHex}55`;
    ctx.lineWidth = bright ? 1 + rand() * 2.5 : 1.5 + rand() * 4.2;
    rctx.strokeStyle = '#666666';
    rctx.lineWidth = ctx.lineWidth;

    while (y < size + 20) {
      x += (rand() - 0.42) * 34;
      y += 18 + rand() * 26;
      ctx.lineTo(x, y);
      rctx.lineTo(x, y);
    }
    ctx.stroke();
    rctx.stroke();
  }

  // Fine stone grain & speckles
  const speckCount = surface.style === 'stone' ? 3200 : surface.style === 'terrazzo' ? 2400 : 1400;
  for (let s = 0; s < speckCount; s++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = surface.style === 'terrazzo' ? 1 + rand() * 2.4 : 0.6 + rand() * 1.4;
    ctx.fillStyle = s % 2 === 0 ? `${surface.veinHex}36` : `${surface.accentHex}34`;
    ctx.fillRect(x, y, r, r);

    rctx.fillStyle = s % 2 === 0 ? '#777777' : '#C2C2C2';
    rctx.fillRect(x, y, r, r);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = maxAnisotropy;

  return { map, roughnessMap };
}

function buildCreationParts(
  type: CreationType,
  stoneMat: THREE.MeshPhysicalMaterial,
  plinthMat: THREE.MeshStandardMaterial,
  accentMat: THREE.MeshStandardMaterial
): {
  group: THREE.Group;
  animatedParts: Array<{ mesh: THREE.Object3D; restY: number; explodeY: number }>;
  disposables: THREE.BufferGeometry[];
} {
  const group = new THREE.Group();
  const animatedParts: Array<{ mesh: THREE.Object3D; restY: number; explodeY: number }> = [];
  const disposables: THREE.BufferGeometry[] = [];

  if (type === 'vaso') {
    // 1. Sculpted faceted hexagonal lathe body (matches hero & screenshot 3!)
    const profile = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.46, 0),
      new THREE.Vector2(0.76, 0.72),
      new THREE.Vector2(0.78, 0.96),
      new THREE.Vector2(0.54, 1.85),
      new THREE.Vector2(0.44, 1.85),
      new THREE.Vector2(0.44, 0.24),
      new THREE.Vector2(0.01, 0.24),
    ];
    const outerGeo = new THREE.LatheGeometry(profile, 6);
    outerGeo.computeVertexNormals();
    const outer = new THREE.Mesh(outerGeo, stoneMat);
    outer.castShadow = true;
    outer.receiveShadow = true;
    group.add(outer);
    disposables.push(outerGeo);
    animatedParts.push({ mesh: outer, restY: 0, explodeY: 0.35 });

    // 2. Recessed matte dark inner vessel liner
    const linerGeo = new THREE.CylinderGeometry(0.42, 0.38, 1.56, 6, 1, false);
    const liner = new THREE.Mesh(linerGeo, accentMat);
    liner.position.y = 1.03;
    liner.castShadow = true;
    group.add(liner);
    disposables.push(linerGeo);
    animatedParts.push({ mesh: liner, restY: 1.03, explodeY: 2.0 });

    // 3. Thin brushed base collar ring flush with plinth
    const ringGeo = new THREE.CylinderGeometry(0.49, 0.51, 0.06, 6);
    const ring = new THREE.Mesh(ringGeo, plinthMat);
    ring.position.y = 0.03;
    ring.receiveShadow = true;
    group.add(ring);
    disposables.push(ringGeo);
    animatedParts.push({ mesh: ring, restY: 0.03, explodeY: -0.22 });
  } else if (type === 'tavolino') {
    // 1. Interlocking lower cross slab A
    const legGeoA = new THREE.BoxGeometry(1.75, 0.52, 0.14);
    const legA = new THREE.Mesh(legGeoA, stoneMat);
    legA.position.y = 0.26;
    legA.rotation.y = Math.PI / 6;
    legA.castShadow = true;
    legA.receiveShadow = true;
    group.add(legA);
    disposables.push(legGeoA);
    animatedParts.push({ mesh: legA, restY: 0.26, explodeY: 0.05 });

    // 2. Interlocking lower cross slab B
    const legGeoB = new THREE.BoxGeometry(1.75, 0.52, 0.14);
    const legB = new THREE.Mesh(legGeoB, stoneMat);
    legB.position.y = 0.26;
    legB.rotation.y = -Math.PI / 3;
    legB.castShadow = true;
    legB.receiveShadow = true;
    group.add(legB);
    disposables.push(legGeoB);
    animatedParts.push({ mesh: legB, restY: 0.26, explodeY: 0.32 });

    // 3. Shadow-gap recessed collar spacer
    const spacerGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.08, 24);
    const spacer = new THREE.Mesh(spacerGeo, accentMat);
    spacer.position.y = 0.56;
    group.add(spacer);
    disposables.push(spacerGeo);
    animatedParts.push({ mesh: spacer, restY: 0.56, explodeY: 0.92 });

    // 4. Wide chamfered marble top slab
    const topGeo = new THREE.BoxGeometry(2.15, 0.13, 1.35);
    const top = new THREE.Mesh(topGeo, stoneMat);
    top.position.y = 0.66;
    top.castShadow = true;
    top.receiveShadow = true;
    group.add(top);
    disposables.push(topGeo);
    animatedParts.push({ mesh: top, restY: 0.66, explodeY: 1.45 });
  } else {
    // 'lampada' — sculptural U-cradle monolith with glowing alabaster sphere
    const shape = new THREE.Shape();
    shape.moveTo(-0.68, 0);
    shape.lineTo(0.68, 0);
    shape.lineTo(0.72, 1.45);
    shape.quadraticCurveTo(0.7, 1.62, 0.52, 1.62);
    shape.quadraticCurveTo(0.36, 1.62, 0.36, 1.42);
    shape.lineTo(0.36, 0.64);
    shape.quadraticCurveTo(0, 0.42, -0.36, 0.64);
    shape.lineTo(-0.36, 1.42);
    shape.quadraticCurveTo(-0.36, 1.62, -0.52, 1.62);
    shape.quadraticCurveTo(-0.7, 1.62, -0.72, 1.45);
    shape.closePath();

    const archGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.46,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 4,
    });
    archGeo.center();
    const arch = new THREE.Mesh(archGeo, stoneMat);
    arch.position.y = 0.84;
    arch.castShadow = true;
    arch.receiveShadow = true;
    group.add(arch);
    disposables.push(archGeo);
    animatedParts.push({ mesh: arch, restY: 0.84, explodeY: 0.84 });

    // Glowing frosted alabaster globe
    const globeGeo = new THREE.SphereGeometry(0.34, 32, 24);
    const globeMat = new THREE.MeshStandardMaterial({
      color: '#FFF1D6',
      emissive: '#FFC982',
      emissiveIntensity: 0.85,
      roughness: 0.5,
      metalness: 0,
    });
    const globe = new THREE.Mesh(globeGeo, globeMat);
    globe.position.y = 0.96;
    globe.castShadow = false;
    group.add(globe);
    disposables.push(globeGeo);
    animatedParts.push({ mesh: globe, restY: 0.96, explodeY: 1.92 });

    // Subtle brass collar under globe
    const collarGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.07, 24);
    const collar = new THREE.Mesh(collarGeo, accentMat);
    collar.position.y = 0.62;
    group.add(collar);
    disposables.push(collarGeo);
    animatedParts.push({ mesh: collar, restY: 0.62, explodeY: 1.32 });
  }

  return { group, animatedParts, disposables };
}

export function MateriaConfigurator3D({ onRequestQuote }: MateriaConfigurator3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  const [creation, setCreation] = useState<CreationType>('vaso');
  const [surfaceId, setSurfaceId] = useState<string>(MATERIA_SURFACES[0].id);
  const [variantId, setVariantId] = useState<string>(CHROMATIC_VARIANTS[0].id);
  const [finish, setFinish] = useState<FinishType>('satinata');
  const [widthCm, setWidthCm] = useState(24);
  const [heightCm, setHeightCm] = useState(30);
  const [depthCm, setDepthCm] = useState(12);
  const [exploded, setExploded] = useState(false);

  const selectedSurface =
    MATERIA_SURFACES.find((s) => s.id === surfaceId) || MATERIA_SURFACES[0];
  const selectedVariant =
    CHROMATIC_VARIANTS.find((v) => v.id === variantId) || CHROMATIC_VARIANTS[0];

  const creationLabel =
    creation === 'vaso'
      ? 'Forma · Vaso geometrico'
      : creation === 'tavolino'
      ? 'Forma · Tavolino incrocio'
      : 'Forma · Lampada monolite';

  const sizeMultiplier = Math.max(0.85, (widthCm + heightCm + depthCm) / 66);
  const finishDelta = finish === 'levigata' ? 60 : finish === 'satinata' ? 20 : 0;
  const creationBase = creation === 'tavolino' ? 320 : creation === 'lampada' ? 140 : 0;
  const estimatedPrice = Math.round(
    (selectedSurface.basePrice + creationBase + finishDelta) * sizeMultiplier
  );

  // Refs bridging React controls into the mounted Three.js scene without tearing down WebGL
  const sceneControlRef = useRef<{
    setCreation: (c: CreationType) => void;
    setMaterial: (surface: StoneSurface, tint: string, finish: FinishType) => void;
    setScale: (w: number, h: number, d: number) => void;
    setExploded: (val: boolean) => void;
    zoom: (factor: number) => void;
    resetCamera: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EAE6DE');

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    const defaultCamPos = new THREE.Vector3(2.8, 2.55, 4.15);
    const defaultTarget = new THREE.Vector3(0, 0.92, 0);
    camera.position.copy(defaultCamPos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Studio warm/cool 3-point lighting
    const hemi = new THREE.HemisphereLight('#FFFDF9', '#C8C1B4', 1.15);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFF6EA', 2.2);
    keyLight.position.set(4.5, 6.2, 3.8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 16;
      keyLight.shadow.camera.left = -3.2;
      keyLight.shadow.camera.right = 3.2;
      keyLight.shadow.camera.top = 3.2;
      keyLight.shadow.camera.bottom = -3.2;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#DCE4EC', 0.85);
    rimLight.position.set(-4.2, 3.0, -3.5);
    scene.add(rimLight);

    // Subtle travertine gallery plinth grounded beneath object
    const plinthGeo = new THREE.BoxGeometry(2.85, 0.22, 2.85);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: '#DED8CE',
      roughness: 0.9,
      metalness: 0,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.11;
    plinth.receiveShadow = true;
    scene.add(plinth);

    // Soft radial contact shadow plane for physical grounding
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sctx = shadowCanvas.getContext('2d')!;
    const grad = sctx.createRadialGradient(128, 128, 12, 128, 128, 120);
    grad.addColorStop(0, 'rgba(28, 25, 22, 0.34)');
    grad.addColorStop(1, 'rgba(28, 25, 22, 0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 256, 256);
    const contactTex = new THREE.CanvasTexture(shadowCanvas);
    const contactGeo = new THREE.PlaneGeometry(2.4, 2.4);
    const contactMat = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    });
    const contactPlane = new THREE.Mesh(contactGeo, contactMat);
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = 0.005;
    scene.add(contactPlane);

    const accentMat = new THREE.MeshStandardMaterial({
      color: '#46433E',
      roughness: 0.52,
      metalness: 0.35,
    });

    let activeTextures = createProceduralStoneTexture(MATERIA_SURFACES[0], maxAnisotropy);
    const stoneMat = new THREE.MeshPhysicalMaterial({
      map: activeTextures.map,
      roughnessMap: activeTextures.roughnessMap,
      color: '#FFFFFF',
      roughness: 0.45,
      metalness: 0.04,
      clearcoat: 0.18,
      clearcoatRoughness: 0.35,
    });

    const subjectPivot = new THREE.Group();
    scene.add(subjectPivot);

    let currentBuild = buildCreationParts('vaso', stoneMat, plinthMat, accentMat);
    subjectPivot.add(currentBuild.group);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 7.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.update();

    let explodeTarget = 0;
    let explodeCurrent = 0;
    let frameId = 0;
    let lastTime = performance.now();
    let renderBusy = false;
    let renderDirty = false;
    let resetGoal: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;
    const _vec = new THREE.Vector3();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        let needsMore = false;

        // Smooth exploded view interpolation
        if (Math.abs(explodeCurrent - explodeTarget) > 0.002) {
          explodeCurrent = isSoftwareGl
            ? explodeTarget
            : THREE.MathUtils.damp(explodeCurrent, explodeTarget, 6.5, dt);
          for (const part of currentBuild.animatedParts) {
            part.mesh.position.y = THREE.MathUtils.lerp(part.restY, part.explodeY, explodeCurrent);
          }
          needsMore = true;
        }

        // Smooth camera reset
        if (resetGoal) {
          if (isSoftwareGl) {
            camera.position.copy(resetGoal.pos);
            controls.target.copy(resetGoal.target);
            resetGoal = null;
          } else {
            camera.position.x = THREE.MathUtils.damp(camera.position.x, resetGoal.pos.x, 7, dt);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, resetGoal.pos.y, 7, dt);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, resetGoal.pos.z, 7, dt);
            controls.target.x = THREE.MathUtils.damp(controls.target.x, resetGoal.target.x, 7, dt);
            controls.target.y = THREE.MathUtils.damp(controls.target.y, resetGoal.target.y, 7, dt);
            controls.target.z = THREE.MathUtils.damp(controls.target.z, resetGoal.target.z, 7, dt);
            if (camera.position.distanceTo(resetGoal.pos) < 0.02) {
              resetGoal = null;
            } else {
              needsMore = true;
            }
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMore) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    controls.addEventListener('change', requestRender);
    controls.addEventListener('start', () => {
      resetGoal = null;
    });

    if (!isSoftwareGl) renderer.compile(scene, camera);
    requestRender();

    const resizeObs = new ResizeObserver(() => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObs.observe(container);

    sceneControlRef.current = {
      setCreation: (nextType) => {
        subjectPivot.remove(currentBuild.group);
        for (const geo of currentBuild.disposables) geo.dispose();
        currentBuild = buildCreationParts(nextType, stoneMat, plinthMat, accentMat);
        for (const part of currentBuild.animatedParts) {
          part.mesh.position.y = THREE.MathUtils.lerp(part.restY, part.explodeY, explodeCurrent);
        }
        subjectPivot.add(currentBuild.group);
        requestRender();
      },
      setMaterial: (surface, tint, nextFinish) => {
        const nextTex = createProceduralStoneTexture(surface, maxAnisotropy);
        activeTextures.map.dispose();
        activeTextures.roughnessMap.dispose();
        activeTextures = nextTex;
        stoneMat.map = activeTextures.map;
        stoneMat.roughnessMap = activeTextures.roughnessMap;
        stoneMat.color.set(tint);
        if (nextFinish === 'opaca') {
          stoneMat.roughness = 0.85;
          stoneMat.clearcoat = 0.0;
        } else if (nextFinish === 'levigata') {
          stoneMat.roughness = 0.22;
          stoneMat.clearcoat = 0.65;
          stoneMat.clearcoatRoughness = 0.14;
        } else {
          stoneMat.roughness = 0.45;
          stoneMat.clearcoat = 0.2;
          stoneMat.clearcoatRoughness = 0.35;
        }
        stoneMat.needsUpdate = true;
        requestRender();
      },
      setScale: (w, h, d) => {
        subjectPivot.scale.set(
          Math.max(0.72, Math.min(1.32, w / 24)),
          Math.max(0.72, Math.min(1.32, h / 30)),
          Math.max(0.72, Math.min(1.32, d / 12))
        );
        requestRender();
      },
      setExploded: (val) => {
        explodeTarget = val ? 1 : 0;
        requestRender();
      },
      zoom: (factor) => {
        resetGoal = null;
        _vec.copy(camera.position).sub(controls.target);
        const len = Math.max(2.6, Math.min(7.5, _vec.length() * factor));
        _vec.setLength(len);
        camera.position.copy(controls.target).add(_vec);
        requestRender();
      },
      resetCamera: () => {
        resetGoal = {
          pos: defaultCamPos.clone(),
          target: defaultTarget.clone(),
        };
        requestRender();
      },
    };

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObs.disconnect();
      controls.dispose();
      for (const geo of currentBuild.disposables) geo.dispose();
      plinthGeo.dispose();
      plinthMat.dispose();
      contactGeo.dispose();
      contactMat.dispose();
      contactTex.dispose();
      accentMat.dispose();
      activeTextures.map.dispose();
      activeTextures.roughnessMap.dispose();
      stoneMat.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneControlRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneControlRef.current?.setCreation(creation);
  }, [creation]);

  useEffect(() => {
    sceneControlRef.current?.setMaterial(selectedSurface, selectedVariant.tint, finish);
  }, [selectedSurface, selectedVariant.tint, finish]);

  useEffect(() => {
    sceneControlRef.current?.setScale(widthCm, heightCm, depthCm);
  }, [widthCm, heightCm, depthCm]);

  useEffect(() => {
    sceneControlRef.current?.setExploded(exploded);
  }, [exploded]);

  const handleContinueQuote = () => {
    onRequestQuote({
      creationLabel,
      surfaceLabel: selectedSurface.label,
      variantLabel: selectedVariant.label,
      finishLabel: finish === 'satinata' ? 'Satinata' : finish === 'opaca' ? 'Opaca' : 'Levigata',
      widthCm,
      heightCm,
      depthCm,
      estimatedPrice,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* LEFT: Live Interactive 3D Viewport */}
      <div className="lg:col-span-7 relative overflow-hidden bg-[#EAE6DE] border border-[#DDD7CD]">
        <p className="pointer-events-none absolute top-4 left-5 z-10 text-[11px] font-medium tracking-[0.14em] uppercase text-[#5C574F]">
          Ricostruzione 3D dimostrativa
        </p>

        <div
          ref={mountRef}
          className="h-[380px] sm:h-[490px] lg:h-[560px] w-full cursor-grab active:cursor-grabbing"
          aria-label="Configuratore 3D interattivo — trascina per ruotare"
        />

        {/* Solid (non-blur) viewport controls matching screenshot 3 */}
        <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => sceneControlRef.current?.zoom(1.18)}
            aria-label="Riduci zoom"
            className="flex h-9 w-9 items-center justify-center border border-[#D4CFC5] bg-[#FAF8F4] text-[#1D1C19] hover:bg-white transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => sceneControlRef.current?.zoom(0.84)}
            aria-label="Aumenta zoom"
            className="flex h-9 w-9 items-center justify-center border border-[#D4CFC5] bg-[#FAF8F4] text-[#1D1C19] hover:bg-white transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setExploded(false);
              sceneControlRef.current?.resetCamera();
            }}
            className="inline-flex h-9 items-center gap-1.5 border border-[#D4CFC5] bg-[#FAF8F4] px-3 text-xs font-medium text-[#1D1C19] hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Ripristina</span>
          </button>
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            className={`h-9 border px-3 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              exploded
                ? 'border-[#1D1C19] bg-[#1D1C19] text-white'
                : 'border-[#D4CFC5] bg-[#FAF8F4] text-[#1D1C19] hover:bg-white'
            }`}
          >
            {exploded ? 'Componi' : 'Vista esplosa'}
          </button>
        </div>
      </div>

      {/* RIGHT: Configurator Controls Panel */}
      <div className="lg:col-span-5 space-y-5">
        <div>
          <label htmlFor="mat-creation" className="block text-xs font-medium text-[#57534C] mb-1.5">
            Creazione
          </label>
          <select
            id="mat-creation"
            value={creation}
            onChange={(e) => setCreation(e.target.value as CreationType)}
            className="w-full border border-[#D4CFC5] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1D1C19] focus:border-[#1D1C19] focus:outline-none"
          >
            <option value="vaso">Forma · Vaso geometrico</option>
            <option value="tavolino">Forma · Tavolino incrocio</option>
            <option value="lampada">Forma · Lampada monolite</option>
          </select>
        </div>

        <div>
          <label htmlFor="mat-surface" className="block text-xs font-medium text-[#57534C] mb-1.5">
            Superficie
          </label>
          <select
            id="mat-surface"
            value={surfaceId}
            onChange={(e) => setSurfaceId(e.target.value)}
            className="w-full border border-[#D4CFC5] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1D1C19] mb-3 focus:border-[#1D1C19] focus:outline-none"
          >
            {MATERIA_SURFACES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-3 gap-2.5">
            {MATERIA_SURFACES.map((s) => {
              const active = s.id === surfaceId;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSurfaceId(s.id)}
                  className="text-left group cursor-pointer focus-visible:outline-none"
                >
                  <div
                    className={`h-10 w-full transition-all ${
                      active
                        ? 'ring-2 ring-[#1D1C19] ring-offset-2 ring-offset-[#FAF8F4]'
                        : 'opacity-85 hover:opacity-100 border border-[#D8D3CA]'
                    }`}
                    style={{ backgroundImage: s.previewGradient }}
                  />
                  <span className="mt-1 block text-[11px] text-[#57534C] truncate">
                    {s.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-[#57534C] mb-2">Variante cromatica</span>
          <div className="flex items-center gap-2.5">
            {CHROMATIC_VARIANTS.map((v) => {
              const active = v.id === variantId;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVariantId(v.id)}
                  aria-label={`Variante ${v.label}`}
                  title={v.label}
                  className={`h-8 w-8 rounded-full transition-all cursor-pointer ${
                    active
                      ? 'ring-2 ring-[#1D1C19] ring-offset-2 ring-offset-[#FAF8F4]'
                      : 'border border-[#C9C3B8] hover:scale-105'
                  }`}
                  style={{ backgroundColor: v.swatch }}
                />
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="mat-finish" className="block text-xs font-medium text-[#57534C] mb-1.5">
            Finitura
          </label>
          <select
            id="mat-finish"
            value={finish}
            onChange={(e) => setFinish(e.target.value as FinishType)}
            className="w-full border border-[#D4CFC5] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1D1C19] focus:border-[#1D1C19] focus:outline-none"
          >
            <option value="satinata">Satinata</option>
            <option value="opaca">Opaca naturale</option>
            <option value="levigata">Levigata lucida</option>
          </select>
        </div>

        <div>
          <span className="block text-xs font-medium text-[#57534C] mb-2">
            Proporzioni indicative (cm)
          </span>
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label htmlFor="mat-w" className="block text-[11px] text-[#6E6960] mb-1">
                Larghezza
              </label>
              <input
                id="mat-w"
                type="number"
                min={12}
                max={120}
                value={widthCm}
                onChange={(e) => setWidthCm(Math.max(12, Math.min(120, Number(e.target.value) || 24)))}
                className="w-full border border-[#D4CFC5] bg-[#FAF8F4] px-3 py-2 text-sm tabular-nums text-[#1D1C19] focus:border-[#1D1C19] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="mat-h" className="block text-[11px] text-[#6E6960] mb-1">
                Altezza
              </label>
              <input
                id="mat-h"
                type="number"
                min={15}
                max={140}
                value={heightCm}
                onChange={(e) => setHeightCm(Math.max(15, Math.min(140, Number(e.target.value) || 30)))}
                className="w-full border border-[#D4CFC5] bg-[#FAF8F4] px-3 py-2 text-sm tabular-nums text-[#1D1C19] focus:border-[#1D1C19] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="mat-d" className="block text-[11px] text-[#6E6960] mb-1">
                Profondità
              </label>
              <input
                id="mat-d"
                type="number"
                min={8}
                max={100}
                value={depthCm}
                onChange={(e) => setDepthCm(Math.max(8, Math.min(100, Number(e.target.value) || 12)))}
                className="w-full border border-[#D4CFC5] bg-[#FAF8F4] px-3 py-2 text-sm tabular-nums text-[#1D1C19] focus:border-[#1D1C19] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleContinueQuote}
          className="flex w-full items-center justify-between bg-[#1D1C19] px-5 py-3.5 text-sm font-medium text-[#FAF8F4] hover:bg-[#32302B] transition-colors cursor-pointer"
        >
          <span>Continua con il preventivo</span>
          <span className="inline-flex items-center gap-2 tabular-nums">
            <span className="text-xs text-[#CFC9BE]">da €{estimatedPrice}</span>
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </button>

        <p className="text-[11px] text-[#7A746B]">
          La fattibilità e le misure effettive saranno valutate insieme all’atelier.
        </p>
      </div>
    </div>
  );
}
