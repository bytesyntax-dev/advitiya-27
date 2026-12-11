import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CHARACTERS, CharacterProfile } from '../data/characters';
import { FEST_PAGES } from '../data/pages';

export interface ControllerHotspot {
  id: string;
  label: string;
  lx: number;
  ly: number;
  lz: number;
  radius: number;
  isStick?: boolean;
  isBumper?: boolean;
  anchorId: string;
}

/**
 * Unified 3D DualSense button zones in centered model local space (width [-1..1], height [-0.65..0.65]).
 * Shared across all 4 characters once the 3D GLB DualSense blends seamlessly over the video deck.
 */
export const CONTROLLER_HOTSPOTS: ControllerHotspot[] = [
  { id: 'L1', anchorId: 'L1', label: 'L1', lx: -0.545, ly: 0.625, lz: 0.25, radius: 0.19, isBumper: true },
  { id: 'R1', anchorId: 'R1', label: 'R1', lx: 0.545, ly: 0.625, lz: 0.25, radius: 0.19, isBumper: true },
  { id: 'TOUCHPAD', anchorId: 'TOUCHPAD', label: 'Touchpad', lx: 0.0, ly: 0.40, lz: 0.30, radius: 0.28 },
  { id: 'D_UP', anchorId: 'D_UP', label: 'D-Pad Up', lx: -0.615, ly: 0.415, lz: 0.30, radius: 0.095 },
  { id: 'D_DOWN', anchorId: 'D_DOWN', label: 'D-Pad Down', lx: -0.615, ly: 0.185, lz: 0.30, radius: 0.095 },
  { id: 'D_LEFT', anchorId: 'D_LEFT', label: 'D-Pad Left', lx: -0.73, ly: 0.305, lz: 0.30, radius: 0.095 },
  { id: 'D_RIGHT', anchorId: 'D_RIGHT', label: 'D-Pad Right', lx: -0.505, ly: 0.305, lz: 0.30, radius: 0.095 },
  { id: 'TRIANGLE', anchorId: 'TRIANGLE', label: 'Triangle', lx: 0.61, ly: 0.415, lz: 0.30, radius: 0.095 },
  { id: 'CIRCLE', anchorId: 'CIRCLE', label: 'Circle', lx: 0.725, ly: 0.305, lz: 0.30, radius: 0.095 },
  { id: 'CROSS', anchorId: 'CROSS', label: 'Cross', lx: 0.61, ly: 0.185, lz: 0.30, radius: 0.095 },
  { id: 'SQUARE', anchorId: 'SQUARE', label: 'Square', lx: 0.50, ly: 0.305, lz: 0.30, radius: 0.095 },
  { id: 'L3', anchorId: 'L3', label: 'L3 Stick', lx: -0.315, ly: -0.005, lz: 0.41, radius: 0.175, isStick: true },
  { id: 'R3', anchorId: 'R3', label: 'R3 Stick', lx: 0.315, ly: -0.005, lz: 0.41, radius: 0.175, isStick: true },
];

/** Exact single-dot anchors projected directly from the 3D GLB controller onto the viewport (all 13 individual buttons) */
const GLB_DOT_ANCHORS: Array<{ id: string; lx: number; ly: number; lz: number }> = [
  { id: 'L1', lx: -0.545, ly: 0.625, lz: 0.25 },
  { id: 'R1', lx: 0.545, ly: 0.625, lz: 0.25 },
  { id: 'TOUCHPAD', lx: 0.0, ly: 0.40, lz: 0.31 },
  { id: 'D_UP', lx: -0.615, ly: 0.415, lz: 0.31 },
  { id: 'D_DOWN', lx: -0.615, ly: 0.185, lz: 0.31 },
  { id: 'D_LEFT', lx: -0.73, ly: 0.305, lz: 0.31 },
  { id: 'D_RIGHT', lx: -0.505, ly: 0.305, lz: 0.31 },
  { id: 'TRIANGLE', lx: 0.61, ly: 0.415, lz: 0.31 },
  { id: 'CIRCLE', lx: 0.725, ly: 0.305, lz: 0.31 },
  { id: 'CROSS', lx: 0.61, ly: 0.185, lz: 0.31 },
  { id: 'SQUARE', lx: 0.50, ly: 0.305, lz: 0.31 },
  { id: 'L3', lx: -0.315, ly: -0.005, lz: 0.41 },
  { id: 'R3', lx: 0.315, ly: -0.005, lz: 0.41 },
];

export interface ButtonScreenAnchor {
  id: string;
  x: number;
  y: number;
}

export interface StageTelemetry {
  scrollProgress: number;
  videoTime: number;
  videoDuration: number;
  activeCharacterIndex: number;
  hoveredHotspot: ControllerHotspot | null;
  hoveredHotspotScreen: { x: number; y: number } | null;
  controllerButtonAnchors: ButtonScreenAnchor[];
  pressedHotspot: ControllerHotspot | null;
  isControllerActive: boolean;
  isHoveringSubject: boolean;
}

export interface StageCallbacks {
  onLoadProgress?: (ratio: number) => void;
  onTelemetry?: (telemetry: StageTelemetry) => void;
  onSubjectClick?: () => void;
  onControllerPress?: (hotspot: ControllerHotspot) => void;
}

interface BurstParticleData {
  vx: number;
  vy: number;
  vz: number;
  speed: number;
}

const VIDEO_VERTEX_SHADER = /* glsl */ `
  uniform float uBurstImpulse;
  uniform float uBurstAge;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    vec2 centered = uv - 0.5;
    float radial = length(centered);
    float shockWave = sin(radial * 15.0 - uBurstAge * 20.0) * exp(-abs(radial - uBurstAge * 0.85) * 9.0) * uBurstImpulse;
    pos.z += shockWave * 0.42;
    pos.xy *= 1.0 + uBurstImpulse * 0.045;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const VIDEO_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uVideoTex;
  uniform vec3 uUiAccent;
  uniform vec3 uBgAccent;
  uniform float uBurstImpulse;
  uniform float uVideoFade;

  varying vec2 vUv;

  vec3 sampleCAS(vec2 uv) {
    vec2 texel = vec2(1.0 / 1920.0, 1.0 / 1080.0);
    vec3 c = texture2D(uVideoTex, uv).rgb;
    vec3 n = texture2D(uVideoTex, clamp(uv + vec2(0.0, texel.y), 0.001, 0.999)).rgb;
    vec3 s = texture2D(uVideoTex, clamp(uv - vec2(0.0, texel.y), 0.001, 0.999)).rgb;
    vec3 e = texture2D(uVideoTex, clamp(uv + vec2(texel.x, 0.0), 0.001, 0.999)).rgb;
    vec3 w = texture2D(uVideoTex, clamp(uv - vec2(texel.x, 0.0), 0.001, 0.999)).rgb;

    vec3 minC = min(c, min(min(n, s), min(e, w)));
    vec3 maxC = max(c, max(max(n, s), max(e, w)));
    vec3 avg = (n + s + e + w) * 0.25;
    vec3 sharpened = c + (c - avg) * 0.52;
    return clamp(sharpened, minC * 0.95, maxC * 1.05);
  }

  void main() {
    vec2 sampleUv = clamp(vUv, 0.001, 0.999);

    vec3 fgRgb;
    if (uBurstImpulse > 0.01) {
      vec2 dir = normalize(vUv - 0.5 + 1e-4);
      float shift = uBurstImpulse * 0.012;
      float r = texture2D(uVideoTex, clamp(sampleUv + dir * shift, 0.001, 0.999)).r;
      float g = sampleCAS(sampleUv).g;
      float b = texture2D(uVideoTex, clamp(sampleUv - dir * shift, 0.001, 0.999)).b;
      fgRgb = vec3(r, g, b);
    } else {
      fgRgb = sampleCAS(sampleUv);
    }

    // Perimeter softness into deep studio tone
    float edgeX = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
    float edgeY = smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.94, vUv.y);
    float perimeterBlend = edgeX * edgeY;

    // Enhanced brightness & crisp detail without crushing dark tones or blowing highlights
    vec3 lifted = fgRgb + vec3(0.022) * (1.0 - fgRgb);
    vec3 litRgb = pow(max(lifted, vec3(0.0)), vec3(0.90)) * 1.14;

    // When transitioning seamlessly into the 3D GLB DualSense, keep a dark studio desk fade underneath
    float videoAlpha = perimeterBlend * uVideoFade;
    vec3 finalRgb = mix(uBgAccent * 0.45, litRgb, videoAlpha);
    finalRgb += uUiAccent * (uBurstImpulse * 0.14 * videoAlpha);

    gl_FragColor = vec4(finalRgb, 1.0);
  }
`;

export class CinemaScrollStage {
  private container: HTMLElement;
  private callbacks: StageCallbacks;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2(0, 0);
  private hotspotScreenVec = new THREE.Vector3();

  private videos: HTMLVideoElement[] = [];
  private videoCanvases: HTMLCanvasElement[] = [];
  private videoContexts: CanvasRenderingContext2D[] = [];
  private videoTextures: THREE.CanvasTexture[] = [];
  private videoBlobUrls: Array<string | null> = new Array(CHARACTERS.length).fill(null);
  private videoFetching: boolean[] = new Array(CHARACTERS.length).fill(false);
  private stagingCanvas!: HTMLCanvasElement;
  private stagingCtx!: CanvasRenderingContext2D;
  private videoReady: boolean[] = new Array(CHARACTERS.length).fill(false);
  private lastPaintedTimes: number[] = new Array(CHARACTERS.length).fill(-1);

  private videoMesh!: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private videoUniforms!: Record<string, THREE.IUniform>;

  // 3D GLB DualSense Controller Group, Attached bg.png Plane & Uniforms
  private dualsenseGroup = new THREE.Group();
  private dualsenseModelContainer = new THREE.Group();
  private bgPlaneMesh!: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
  private dualsenseMeshes: THREE.Mesh[] = [];
  private dualsenseMaterials: THREE.MeshStandardMaterial[] = [];
  private dualsenseBaseScale = 1.45;
  private dualsenseMatchScaleFactor = 0.87;
  private dualsenseMatchY = -0.145;
  private bgPlaneBaseScale = 1.0;
  private dualsenseShaderUniforms = {
    uGlbPressPos: { value: new THREE.Vector3(0, 0, 0) },
    uGlbPressRadius: { value: 0.2 },
    uGlbPressStrength: { value: 0 },
    uGlbIsBumper: { value: 0 },
    uGlbStickOffset: { value: new THREE.Vector2(0, 0) },
    uGlbStickActive: { value: 0 },
  };
  private dualsenseKeyLight!: THREE.DirectionalLight;
  private dualsenseRimLight!: THREE.DirectionalLight;

  // Torque / 3D recoil kinematics on GLB press
  private glbRotX = 0;
  private glbRotY = 0;
  private glbVelRotX = 0;
  private glbVelRotY = 0;
  private glbPosZ = 0;
  private glbVelPosZ = 0;

  private dialGroup = new THREE.Group();
  private dialRingMat!: THREE.MeshBasicMaterial;
  private dialTickMat!: THREE.LineBasicMaterial;

  private burstPoints!: THREE.Points;
  private burstPointsGeo!: THREE.BufferGeometry;
  private burstPointsMat!: THREE.PointsMaterial;
  private burstVelocities: BurstParticleData[] = [];
  private burstActive = false;
  private burstElapsed = 0;

  private shockRingOuter!: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  private shockRingInner!: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;

  private activeCharIndex = 0;
  private targetScroll = 0;
  private smoothScroll = 0;

  private bgAccentCurrent = new THREE.Color(CHARACTERS[0].theme.bgAccent);
  private bgAccentTarget = new THREE.Color(CHARACTERS[0].theme.bgAccent);
  private uiAccentCurrent = new THREE.Color(CHARACTERS[0].theme.uiAccent);
  private uiAccentTarget = new THREE.Color(CHARACTERS[0].theme.uiAccent);

  private hoveredHotspot: ControllerHotspot | null = null;
  private pressedHotspot: ControllerHotspot | null = null;
  private pressStrength = 0;
  private targetPressStrength = 0;
  private pressLocal = new THREE.Vector3(0, 0, 0);
  private pressRadius = 0.2;
  private pressIsBumper = 0;
  private stickOffset = new THREE.Vector2(0, 0);
  private isDraggingStick = false;
  private isHoveringSubject = false;

  private rafId = 0;
  private clock = new THREE.Clock();
  private disposed = false;

  private ambientSparks!: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private ambientSparkMat!: THREE.PointsMaterial;
  private ambientSparkSeeds: Array<{ x: number; y: number; z: number; speed: number; phase: number }> = [];

  constructor(container: HTMLElement, callbacks: StageCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    this.scene = new THREE.Scene();
    this.scene.background = this.bgAccentCurrent.clone();

    this.camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 80);
    this.camera.position.set(0, 0, 6.2);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.44;
    pmrem.dispose();

    this.setupLighting();
    this.setupVideos();
    this.createVideoStage();
    this.createAttachedBgPlane();
    this.loadDualSenseGLB();
    this.createChamberDial();
    this.createPopBurstRig();
    this.createAmbientSparks();
    this.fitVideoPlane(width, height);

    this.animate();
  }

  private setupLighting(): void {
    const ambient = new THREE.AmbientLight(0xdce6f5, 0.20);
    this.scene.add(ambient);

    // Dramatic left-side studio key light for sculpted real shadows & highlights
    this.dualsenseKeyLight = new THREE.DirectionalLight(0xfff8ee, 2.55);
    this.dualsenseKeyLight.position.set(-5.2, 2.6, 3.8);
    this.dualsenseKeyLight.castShadow = true;
    this.dualsenseKeyLight.shadow.mapSize.set(2048, 2048);
    this.dualsenseKeyLight.shadow.camera.near = 1.0;
    this.dualsenseKeyLight.shadow.camera.far = 15.0;
    this.dualsenseKeyLight.shadow.camera.left = -2.8;
    this.dualsenseKeyLight.shadow.camera.right = 2.8;
    this.dualsenseKeyLight.shadow.camera.top = 2.2;
    this.dualsenseKeyLight.shadow.camera.bottom = -2.2;
    this.dualsenseKeyLight.shadow.bias = -0.0005;
    this.dualsenseKeyLight.shadow.normalBias = 0.02;
    this.scene.add(this.dualsenseKeyLight);

    // Subtle cool right-side bounce fill so right curves retain form without washing shadows
    const fill = new THREE.DirectionalLight(0x8bb6ff, 0.52);
    fill.position.set(4.5, -1.0, 2.6);
    this.scene.add(fill);

    // Overhead silhouette separation rim light
    this.dualsenseRimLight = new THREE.DirectionalLight(this.uiAccentCurrent.clone(), 0.72);
    this.dualsenseRimLight.position.set(0.2, 4.0, -1.8);
    this.scene.add(this.dualsenseRimLight);
  }

  private createAttachedBgPlane(): void {
    const texLoader = new THREE.TextureLoader();
    const bgTex = texLoader.load('/media/bg.png');
    bgTex.colorSpace = THREE.SRGBColorSpace;
    bgTex.anisotropy = 8;

    const geo = new THREE.PlaneGeometry(16, 9);
    const mat = new THREE.MeshStandardMaterial({
      map: bgTex,
      roughness: 0.88,
      metalness: 0.06,
      transparent: true,
      opacity: 0,
      depthWrite: true,
    });

    this.bgPlaneMesh = new THREE.Mesh(geo, mat);
    this.bgPlaneMesh.receiveShadow = true;
    this.bgPlaneMesh.position.set(0, 0, -0.28);
    this.dualsenseGroup.add(this.bgPlaneMesh);
  }

  private loadDualSenseGLB(): void {
    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');
    loader.setDRACOLoader(dracoLoader);

    loader.load('/models/controller.glb', (gltf) => {
      if (this.disposed) return;

      const root = gltf.scene;
      // Compute bounds and normalize controller directly into [-1..1] local coordinates
      const box = new THREE.Box3().setFromObject(root);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const normalizeScale = 2.0 / Math.max(0.001, size.x);

      root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry.translate(-center.x, -center.y, -center.z);
          mesh.geometry.scale(normalizeScale, normalizeScale, normalizeScale);
          mesh.geometry.computeVertexNormals();
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          this.dualsenseMeshes.push(mesh);

          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((rawMat) => {
            if (!rawMat || !(rawMat instanceof THREE.MeshStandardMaterial)) return;
            rawMat.depthWrite = true;
            rawMat.transparent = false;
            rawMat.roughness = 0.42;
            rawMat.metalness = 0.06;
            rawMat.envMapIntensity = 0.48;

            rawMat.onBeforeCompile = (shader) => {
              shader.uniforms.uGlbPressPos = this.dualsenseShaderUniforms.uGlbPressPos;
              shader.uniforms.uGlbPressRadius = this.dualsenseShaderUniforms.uGlbPressRadius;
              shader.uniforms.uGlbPressStrength = this.dualsenseShaderUniforms.uGlbPressStrength;
              shader.uniforms.uGlbIsBumper = this.dualsenseShaderUniforms.uGlbIsBumper;
              shader.uniforms.uGlbStickOffset = this.dualsenseShaderUniforms.uGlbStickOffset;
              shader.uniforms.uGlbStickActive = this.dualsenseShaderUniforms.uGlbStickActive;

              shader.vertexShader = `
                uniform vec3 uGlbPressPos;
                uniform float uGlbPressRadius;
                uniform float uGlbPressStrength;
                uniform float uGlbIsBumper;
                uniform vec2 uGlbStickOffset;
                uniform float uGlbStickActive;
                ${shader.vertexShader}
              `.replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
                 float dBtn = length(transformed.xy - uGlbPressPos.xy);
                 float frontSurface = step(-0.08, transformed.z);
                 float btnMask = (1.0 - smoothstep(uGlbPressRadius * 0.16, uGlbPressRadius, dBtn)) * frontSurface;
                 transformed.z -= btnMask * uGlbPressStrength * 0.088;
                 transformed.y -= btnMask * uGlbPressStrength * uGlbIsBumper * 0.052;

                 if (uGlbStickActive > 0.5) {
                   float stickMask = (1.0 - smoothstep(0.05, 0.19, dBtn)) * smoothstep(0.18, 0.36, transformed.z);
                   transformed.xy += uGlbStickOffset * stickMask * 0.06;
                 }
                `
              );

              shader.fragmentShader = shader.fragmentShader.replace(
                '#include <roughnessmap_fragment>',
                `#include <roughnessmap_fragment>
                 float lumTex = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
                 float shellGloss = mix(0.62, 0.30, smoothstep(0.26, 0.72, lumTex));
                 roughnessFactor = clamp(shellGloss, 0.18, 0.72);
                `
              );
            };
            rawMat.needsUpdate = true;
            this.dualsenseMaterials.push(rawMat);
          });
        }
      });

      this.dualsenseModelContainer.add(root);
      this.dualsenseGroup.add(this.dualsenseModelContainer);
      this.dualsenseGroup.position.set(0, 0, 0);
      this.dualsenseGroup.visible = false;
      this.scene.add(this.dualsenseGroup);
      dracoLoader.dispose();
    });
  }

  private paintVideoToCanvas(idx: number): void {
    const video = this.videos[idx];
    const ctx = this.videoContexts[idx];
    const tex = this.videoTextures[idx];
    if (!video || !ctx || !tex || video.seeking || video.readyState < 2) return;

    const w = this.stagingCanvas.width;
    const h = this.stagingCanvas.height;
    this.stagingCtx.drawImage(video, 0, 0, w, h);

    // Probe 9 points spread across the frame so uninitialized/black seek frames never overwrite the canvas
    let brightSum = 0;
    for (const fy of [0.22, 0.5, 0.78]) {
      for (const fx of [0.22, 0.5, 0.78]) {
        const px = this.stagingCtx.getImageData(Math.floor(w * fx), Math.floor(h * fy), 2, 2).data;
        brightSum += px[0] + px[1] + px[2] + px[4] + px[5] + px[6];
      }
    }
    if (brightSum < 180) return;

    ctx.drawImage(this.stagingCanvas, 0, 0);
    tex.needsUpdate = true;
    this.lastPaintedTimes[idx] = video.currentTime;
  }

  private async ensureVideoBlobLoaded(idx: number): Promise<void> {
    if (this.disposed || this.videoBlobUrls[idx] || this.videoFetching[idx]) return;
    this.videoFetching[idx] = true;
    const char = CHARACTERS[idx];
    const video = this.videos[idx];

    try {
      const resp = await fetch(char.videoSrc);
      if (!resp.ok || this.disposed) return;
      const blob = await resp.blob();
      if (this.disposed) return;
      const blobUrl = URL.createObjectURL(blob);
      this.videoBlobUrls[idx] = blobUrl;
      video.src = blobUrl;
      video.load();
    } catch {
      if (!this.disposed && !video.src) {
        video.src = char.videoSrc;
        video.load();
      }
    } finally {
      this.videoFetching[idx] = false;
    }
  }

  private setupVideos(): void {
    this.stagingCanvas = document.createElement('canvas');
    this.stagingCanvas.width = 1920;
    this.stagingCanvas.height = 1080;
    this.stagingCtx = this.stagingCanvas.getContext('2d', { willReadFrequently: true })!;

    CHARACTERS.forEach((char, idx) => {
      const video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');

      const canvas = document.createElement('canvas');
      canvas.width = 1920;
      canvas.height = 1080;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = char.theme.bgAccent;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const tex = new THREE.CanvasTexture(canvas);
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.generateMipmaps = false;

      const markReady = () => {
        if (!this.videoReady[idx]) {
          this.videoReady[idx] = true;
          // Prime Chromium's hardware video decoder so rapid scroll seeks never emit black frames
          void video
            .play()
            .then(() => {
              video.pause();
              if (video.currentTime < 0.005) {
                video.currentTime = 0.01;
              }
              this.paintVideoToCanvas(idx);
            })
            .catch(() => {
              if (video.currentTime < 0.005) {
                video.currentTime = 0.01;
              }
              this.paintVideoToCanvas(idx);
            });
          this.reportProgress();
        }
      };

      video.addEventListener('loadeddata', () => {
        this.paintVideoToCanvas(idx);
        markReady();
      });
      video.addEventListener('canplay', markReady);
      video.addEventListener('seeked', () => {
        this.paintVideoToCanvas(idx);
      });

      this.videos.push(video);
      this.videoCanvases.push(canvas);
      this.videoContexts.push(ctx);
      this.videoTextures.push(tex);
    });

    // Fetch active hero video cleanly into RAM Blob first (zero 206 range stalls), then queue remaining sequentially
    void (async () => {
      for (let i = 0; i < CHARACTERS.length; i++) {
        if (this.disposed) break;
        await this.ensureVideoBlobLoaded(i);
      }
    })();

    window.setTimeout(() => {
      if (!this.disposed) this.reportProgress();
    }, 650);
  }

  private reportProgress(): void {
    const readyCount = this.videoReady.filter(Boolean).length;
    const primaryReady = this.videoReady[0] ? 0.65 : 0.15;
    const ratio = Math.min(1, primaryReady + (readyCount / CHARACTERS.length) * 0.35);
    this.callbacks.onLoadProgress?.(this.videoReady[0] ? 1 : ratio);
  }

  private createVideoStage(): void {
    const geometry = new THREE.PlaneGeometry(16, 9, 64, 36);
    const char = CHARACTERS[0];

    this.videoUniforms = {
      uVideoTex: { value: this.videoTextures[0] },
      uBgAccent: { value: new THREE.Color(char.theme.bgAccent) },
      uUiAccent: { value: new THREE.Color(char.theme.uiAccent) },
      uBurstImpulse: { value: 0 },
      uBurstAge: { value: 0 },
      uVideoFade: { value: 1 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VIDEO_VERTEX_SHADER,
      fragmentShader: VIDEO_FRAGMENT_SHADER,
      uniforms: this.videoUniforms,
      depthWrite: true,
    });

    this.videoMesh = new THREE.Mesh(geometry, material);
    this.videoMesh.position.set(0, 0, -0.95);
    this.scene.add(this.videoMesh);
  }

  private createChamberDial(): void {
    const ringGeo = new THREE.RingGeometry(2.15, 2.162, 128);
    this.dialRingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ffffff'),
      transparent: true,
      opacity: 0.11,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, this.dialRingMat);
    ring.position.z = -1.2;
    this.dialGroup.add(ring);

    const tickPositions: number[] = [];
    const tickCount = 60;
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2;
      const rIn = i % 5 === 0 ? 2.20 : 2.23;
      const rOut = 2.30;
      tickPositions.push(Math.cos(a) * rIn, Math.sin(a) * rIn, -1.2);
      tickPositions.push(Math.cos(a) * rOut, Math.sin(a) * rOut, -1.2);
    }
    const tickGeo = new THREE.BufferGeometry();
    tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickPositions, 3));
    this.dialTickMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#ffffff'),
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    const ticks = new THREE.LineSegments(tickGeo, this.dialTickMat);
    this.dialGroup.add(ticks);

    this.scene.add(this.dialGroup);
  }

  private createAmbientSparks(): void {
    const count = 85;
    const positions = new Float32Array(count * 3);
    this.ambientSparkSeeds = [];

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 9.5;
      const y = (Math.random() - 0.5) * 5.2;
      const z = 0.5 + Math.random() * 1.4;
      this.ambientSparkSeeds.push({
        x,
        y,
        z,
        speed: 0.14 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
      });
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    this.ambientSparkMat = new THREE.PointsMaterial({
      color: this.uiAccentCurrent.clone(),
      size: 0.030,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.ambientSparks = new THREE.Points(geo, this.ambientSparkMat);
    this.scene.add(this.ambientSparks);
  }

  private createPopBurstRig(): void {
    const count = 240;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const accent = new THREE.Color(CHARACTERS[0].theme.uiAccent);
    const white = new THREE.Color('#ffffff');

    for (let i = 0; i < count; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0.22;

      const angle = Math.random() * Math.PI * 2;
      const speed = 2.6 + Math.random() * 6.5;

      this.burstVelocities.push({
        vx: Math.cos(angle),
        vy: Math.sin(angle),
        vz: (Math.random() - 0.5) * 1.1,
        speed,
      });

      const mixCol = i % 3 === 0 ? white : accent;
      colors[i * 3] = mixCol.r;
      colors[i * 3 + 1] = mixCol.g;
      colors[i * 3 + 2] = mixCol.b;
    }

    this.burstPointsGeo = new THREE.BufferGeometry();
    this.burstPointsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.burstPointsGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this.burstPointsMat = new THREE.PointsMaterial({
      size: 0.068,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.burstPoints = new THREE.Points(this.burstPointsGeo, this.burstPointsMat);
    this.burstPoints.visible = false;
    this.scene.add(this.burstPoints);

    const outerGeo = new THREE.RingGeometry(0.96, 1.0, 96);
    const outerMat = new THREE.MeshBasicMaterial({
      color: accent.clone(),
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.shockRingOuter = new THREE.Mesh(outerGeo, outerMat);
    this.shockRingOuter.position.z = 0.25;
    this.shockRingOuter.visible = false;
    this.scene.add(this.shockRingOuter);

    const innerGeo = new THREE.RingGeometry(0.92, 0.99, 96);
    const innerMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ffffff'),
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.shockRingInner = new THREE.Mesh(innerGeo, innerMat);
    this.shockRingInner.position.z = 0.26;
    this.shockRingInner.visible = false;
    this.scene.add(this.shockRingInner);
  }

  public triggerPopBurst(): void {
    this.burstActive = true;
    this.burstElapsed = 0;

    const char: CharacterProfile = CHARACTERS[this.activeCharIndex];
    const accent = new THREE.Color(char.theme.uiAccent);
    const bone = new THREE.Color('#ffffff');

    const posAttr = this.burstPointsGeo.getAttribute('position') as THREE.BufferAttribute;
    const colAttr = this.burstPointsGeo.getAttribute('color') as THREE.BufferAttribute;

    for (let i = 0; i < this.burstVelocities.length; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r0 = 0.08 + Math.random() * 0.28;
      posAttr.setXYZ(i, Math.cos(angle) * r0, Math.sin(angle) * r0, 0.24);

      this.burstVelocities[i].vx = Math.cos(angle);
      this.burstVelocities[i].vy = Math.sin(angle);
      this.burstVelocities[i].vz = (Math.random() - 0.35) * 1.4;
      this.burstVelocities[i].speed = 3.0 + Math.random() * 6.8;

      const c = i % 3 === 0 ? bone : accent;
      colAttr.setXYZ(i, c.r, c.g, c.b);
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;

    this.burstPoints.visible = true;
    this.burstPointsMat.opacity = 1;

    this.shockRingOuter.visible = true;
    this.shockRingOuter.material.color.copy(accent);
    this.shockRingOuter.material.opacity = 0.92;
    this.shockRingOuter.scale.setScalar(0.18);

    this.shockRingInner.visible = true;
    this.shockRingInner.material.color.copy(bone);
    this.shockRingInner.material.opacity = 0.85;
    this.shockRingInner.scale.setScalar(0.10);
  }

  public setCharacter(index: number, withBurst = true): void {
    const safeIdx = ((index % CHARACTERS.length) + CHARACTERS.length) % CHARACTERS.length;
    if (safeIdx === this.activeCharIndex && !withBurst) return;

    this.activeCharIndex = safeIdx;
    const char = CHARACTERS[safeIdx];

    this.bgAccentTarget.set(char.theme.bgAccent);
    this.uiAccentTarget.set(char.theme.uiAccent);

    const newVideo = this.videos[safeIdx];
    const newTex = this.videoTextures[safeIdx];
    const duration = newVideo.duration && Number.isFinite(newVideo.duration) ? newVideo.duration : 10;
    const scrubRatio = THREE.MathUtils.clamp(this.smoothScroll / 0.83, 0, 1);
    const targetTime = scrubRatio * Math.max(0.05, duration - 0.04);

    if (!this.videoBlobUrls[safeIdx]) {
      void this.ensureVideoBlobLoaded(safeIdx);
    }
    if (newVideo.readyState >= 1) {
      newVideo.currentTime = Math.max(0.005, targetTime);
    }
    this.paintVideoToCanvas(safeIdx);
    this.videoUniforms.uVideoTex.value = newTex;

    if (withBurst) {
      this.triggerPopBurst();
    }
  }

  public setScroll(progress: number): void {
    this.targetScroll = THREE.MathUtils.clamp(progress, 0, 1);
  }

  private getDualSenseLocalHit(clientX: number, clientY: number): THREE.Vector3 | null {
    if (this.dualsenseMeshes.length === 0 || !this.dualsenseGroup.visible) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.dualsenseMeshes, false);
    if (hits.length > 0) {
      return this.dualsenseModelContainer.worldToLocal(hits[0].point.clone());
    }
    return null;
  }

  private findClosestGlbHotspot(localPt: THREE.Vector3): ControllerHotspot | null {
    let best: ControllerHotspot | null = null;
    let bestNormDist = 1.0;

    for (const hs of CONTROLLER_HOTSPOTS) {
      const dist = Math.hypot(localPt.x - hs.lx, localPt.y - hs.ly);
      const normDist = dist / hs.radius;
      if (normDist < bestNormDist) {
        bestNormDist = normDist;
        best = hs;
      }
    }
    return best;
  }

  public handlePointerMove(clientX: number, clientY: number): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    }

    const isControllerMode = this.smoothScroll >= 0.86;
    if (isControllerMode) {
      this.isHoveringSubject = false;
      const localPt = this.getDualSenseLocalHit(clientX, clientY);
      if (localPt) {
        const hs = this.findClosestGlbHotspot(localPt);
        this.hoveredHotspot = hs;
        if (hs && this.isDraggingStick && hs.isStick) {
          const dx = THREE.MathUtils.clamp((localPt.x - hs.lx) / hs.radius, -1, 1);
          const dy = THREE.MathUtils.clamp((localPt.y - hs.ly) / hs.radius, -1, 1);
          this.stickOffset.set(dx, dy);
        }
      } else {
        this.hoveredHotspot = null;
      }
    } else {
      this.hoveredHotspot = null;
      const centerDist = Math.hypot(this.pointerNdc.x * 0.9, this.pointerNdc.y);
      this.isHoveringSubject = centerDist < 0.45;
    }
  }

  public handlePointerDown(clientX: number, clientY: number): void {
    const isControllerMode = this.smoothScroll >= 0.86;
    if (isControllerMode) {
      const localPt = this.getDualSenseLocalHit(clientX, clientY);
      if (!localPt) return;
      const hs = this.findClosestGlbHotspot(localPt);
      if (hs) {
        this.pressedHotspot = hs;
        this.pressLocal.set(hs.lx, hs.ly, hs.lz);
        this.pressRadius = hs.radius;
        this.pressIsBumper = hs.isBumper ? 1 : 0;
        this.targetPressStrength = 1.0;
        this.isDraggingStick = Boolean(hs.isStick);

        // Apply tangible physical 3D torque & recoil velocity on DualSense click
        this.glbVelRotY += hs.lx * 0.95;
        this.glbVelRotX -= hs.ly * 1.15;
        this.glbVelPosZ -= 0.72;

        if (hs.isStick) {
          const dx = THREE.MathUtils.clamp((localPt.x - hs.lx) / hs.radius, -1, 1);
          const dy = THREE.MathUtils.clamp((localPt.y - hs.ly) / hs.radius, -1, 1);
          this.stickOffset.set(dx, dy);
        }

        this.callbacks.onControllerPress?.(hs);
      }
    } else {
      const centerDist = Math.hypot(this.pointerNdc.x * 0.9, this.pointerNdc.y);
      if (centerDist < 0.48) {
        this.callbacks.onSubjectClick?.();
      }
    }
  }

  public handlePointerUp(): void {
    this.targetPressStrength = 0;
    this.isDraggingStick = false;
  }

  private fitVideoPlane(width: number, height: number): void {
    const aspect = width / Math.max(1, height);
    const vFovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const visibleHeight = 2 * Math.tan(vFovRad / 2) * this.camera.position.z;
    const visibleWidth = visibleHeight * aspect;

    // Cover scaling matching the bright UHD studio stage
    const videoAspect = 16 / 9;
    let planeW = visibleWidth * 1.03;
    let planeH = planeW / videoAspect;

    if (planeH < visibleHeight * 1.03) {
      planeH = visibleHeight * 1.03;
      planeW = planeH * videoAspect;
    }

    const scale = planeW / 16;
    this.videoMesh.scale.set(scale, scale, 1);

    // Oversized cover scale (2.15x) on attached bg.png plane so 3D tilt/recoil never exposes bare edges
    this.bgPlaneBaseScale = (planeW * 2.15) / 16;
    if (this.bgPlaneMesh) {
      this.bgPlaneMesh.scale.set(this.bgPlaneBaseScale, this.bgPlaneBaseScale, 1);
    }

    // Hero DualSense scale vs exact final video controller width/Y match
    const targetGlbWorldW = Math.min(planeW * 0.44, visibleWidth * 0.58);
    this.dualsenseBaseScale = targetGlbWorldW / 2.0;

    // Match width (~45.8% of videoMesh at z=-0.95) & vertical center projected cleanly onto z=+0.24
    const perspectiveRatio = (this.camera.position.z - 0.24) / (this.camera.position.z + 0.95);
    const matchWorldW = planeW * 0.458 * perspectiveRatio;
    this.dualsenseMatchScaleFactor = (matchWorldW / 2.0) / Math.max(0.001, this.dualsenseBaseScale);
    this.dualsenseMatchY = -0.0253 * planeW * perspectiveRatio;
  }

  public resize(): void {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.fitVideoPlane(width, height);
  }

  private updatePopBurst(dt: number): void {
    if (!this.burstActive) {
      this.videoUniforms.uBurstImpulse.value = THREE.MathUtils.lerp(
        this.videoUniforms.uBurstImpulse.value,
        0,
        Math.min(1, dt * 10)
      );
      return;
    }

    this.burstElapsed += dt;
    const duration = 0.82;
    const t = THREE.MathUtils.clamp(this.burstElapsed / duration, 0, 1);

    const impulse = Math.exp(-t * 5.2) * Math.sin((1 - t) * Math.PI);
    this.videoUniforms.uBurstImpulse.value = Math.max(0, impulse);
    this.videoUniforms.uBurstAge.value = t;

    const posAttr = this.burstPointsGeo.getAttribute('position') as THREE.BufferAttribute;
    const drag = Math.exp(-t * 2.2);
    for (let i = 0; i < this.burstVelocities.length; i++) {
      const p = this.burstVelocities[i];
      const step = p.speed * drag * dt;
      posAttr.setXYZ(
        i,
        posAttr.getX(i) + p.vx * step,
        posAttr.getY(i) + p.vy * step,
        posAttr.getZ(i) + p.vz * step
      );
    }
    posAttr.needsUpdate = true;
    this.burstPointsMat.opacity = (1 - t) * (1 - t);

    const ringEase = 1 - Math.pow(1 - t, 3);
    this.shockRingOuter.scale.setScalar(0.18 + ringEase * 4.0);
    this.shockRingOuter.material.opacity = (1 - t) * 0.78;

    this.shockRingInner.scale.setScalar(0.1 + ringEase * 2.7);
    this.shockRingInner.material.opacity = (1 - t) * 0.7;

    if (t >= 1) {
      this.burstActive = false;
      this.burstPoints.visible = false;
      this.shockRingOuter.visible = false;
      this.shockRingInner.visible = false;
      this.videoUniforms.uBurstImpulse.value = 0;
    }
  }

  private animate = (): void => {
    if (this.disposed) return;
    this.rafId = window.requestAnimationFrame(this.animate);

    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;

    this.smoothScroll = THREE.MathUtils.lerp(
      this.smoothScroll,
      this.targetScroll,
      1 - Math.exp(-dt * 9.0)
    );

    const colorBlend = 1 - Math.exp(-dt * 6.0);
    this.bgAccentCurrent.lerp(this.bgAccentTarget, colorBlend);
    this.uiAccentCurrent.lerp(this.uiAccentTarget, colorBlend);

    (this.scene.background as THREE.Color).copy(this.bgAccentCurrent);
    this.videoUniforms.uBgAccent.value.copy(this.bgAccentCurrent);
    this.videoUniforms.uUiAccent.value.copy(this.uiAccentCurrent);
    this.dualsenseRimLight.color.copy(this.uiAccentCurrent);

    // Sync 48fps optical-flow enhanced video canvas smoothly up to 83% scroll (zero black-seek glitches)
    const activeVideo = this.videos[this.activeCharIndex];
    const duration =
      activeVideo && activeVideo.duration && Number.isFinite(activeVideo.duration)
        ? activeVideo.duration
        : 10;

    const scrubRatio = THREE.MathUtils.clamp(this.smoothScroll / 0.83, 0, 1);
    const desiredTime = Math.max(0.015, scrubRatio * Math.max(0.05, duration - 0.04));

    if (activeVideo && activeVideo.readyState >= 2) {
      if (!activeVideo.seeking && Math.abs(activeVideo.currentTime - desiredTime) > 0.005) {
        activeVideo.currentTime = desiredTime;
      } else if (
        !activeVideo.seeking &&
        Math.abs(activeVideo.currentTime - (this.lastPaintedTimes[this.activeCharIndex] ?? -1)) > 0.002
      ) {
        this.paintVideoToCanvas(this.activeCharIndex);
      }
    }

    // 1:1 Size-Matched Handoff + Hero Zoom-In:
    // Keep video visible if DualSense GLB hasn't finished loading so screen never goes black
    const glbReady = this.dualsenseMeshes.length > 0;
    const bgBlend = glbReady ? THREE.MathUtils.smoothstep(this.smoothScroll, 0.822, 0.852) : 0;
    const zoomRaw = THREE.MathUtils.smoothstep(this.smoothScroll, 0.842, 0.93);
    const zoomT = 1 - Math.pow(1 - zoomRaw, 3);

    this.videoUniforms.uVideoFade.value = 1.0 - bgBlend;
    if (this.videoMesh) {
      this.videoMesh.visible = bgBlend < 0.995;
      const planeW = this.bgPlaneBaseScale * (16 / 2.15);
      const baseVidScale = planeW / 16;
      this.videoMesh.scale.set(baseVidScale, baseVidScale, 1);
    }

    this.pressStrength = THREE.MathUtils.lerp(
      this.pressStrength,
      this.targetPressStrength,
      1 - Math.exp(-dt * 24)
    );
    if (!this.isDraggingStick) {
      this.stickOffset.lerp(new THREE.Vector2(0, 0), 1 - Math.exp(-dt * 12));
    }

    // Update attached bg.png + 3D controller.glb zoom-in rig & spring physics
    this.dualsenseGroup.visible = bgBlend > 0.01;
    if (this.bgPlaneMesh) {
      const bgMat = this.bgPlaneMesh.material;
      if (bgBlend >= 0.99) {
        if (bgMat.transparent) {
          bgMat.transparent = false;
          bgMat.opacity = 1;
          bgMat.needsUpdate = true;
        }
      } else {
        if (!bgMat.transparent) {
          bgMat.transparent = true;
          bgMat.needsUpdate = true;
        }
        bgMat.opacity = bgBlend;
      }
    }

    if (this.dualsenseMeshes.length > 0) {
      // Appears only once video controller has reached the matched size at 0.83
      this.dualsenseModelContainer.visible = bgBlend > 0.45;

      const hoverTiltX = -this.pointerNdc.y * 0.11 * zoomT;
      const hoverTiltY = this.pointerNdc.x * 0.15 * zoomT;
      const floatBreathY = Math.sin(elapsed * 1.45) * 0.011 * zoomT;
      const basePitch = THREE.MathUtils.lerp(0.02, 0.055, zoomT);

      // Damped spring integration for physical click torque + recoil (moves controller & attached bg.png as one unit)
      const springK = 145;
      const damp = 14;
      this.glbVelRotX += ((hoverTiltX - this.glbRotX) * springK - this.glbVelRotX * damp) * dt;
      this.glbVelRotY += ((hoverTiltY - this.glbRotY) * springK - this.glbVelRotY * damp) * dt;
      this.glbVelPosZ += ((-this.glbPosZ) * springK - this.glbVelPosZ * damp) * dt;

      this.glbRotX += this.glbVelRotX * dt;
      this.glbRotY += this.glbVelRotY * dt;
      this.glbPosZ += this.glbVelPosZ * dt;

      // Entire dualsenseGroup (controller + attached bg.png) rotates & recoils together
      this.dualsenseGroup.rotation.set(this.glbRotX + basePitch, this.glbRotY, 0);
      this.dualsenseGroup.position.set(0, floatBreathY, this.glbPosZ);

      // Starts at exact video controller size & vertical center, then zooms in smoothly to settled deck scale
      const modelScale = THREE.MathUtils.lerp(this.dualsenseMatchScaleFactor, 1.0, zoomT);
      const modelZ = THREE.MathUtils.lerp(0.18, 0.24, zoomT);
      const modelY = THREE.MathUtils.lerp(this.dualsenseMatchY, -0.055, zoomT);
      this.dualsenseModelContainer.position.set(0, modelY, modelZ);
      this.dualsenseModelContainer.scale.setScalar(this.dualsenseBaseScale * modelScale);

      this.dualsenseShaderUniforms.uGlbPressPos.value.copy(this.pressLocal);
      this.dualsenseShaderUniforms.uGlbPressRadius.value = this.pressRadius;
      this.dualsenseShaderUniforms.uGlbPressStrength.value = this.pressStrength;
      this.dualsenseShaderUniforms.uGlbIsBumper.value = this.pressIsBumper;
      this.dualsenseShaderUniforms.uGlbStickOffset.value.copy(this.stickOffset);
      this.dualsenseShaderUniforms.uGlbStickActive.value =
        this.pressedHotspot?.isStick || this.hoveredHotspot?.isStick ? 1 : 0;
    }

    this.dialGroup.rotation.z = elapsed * 0.025 + this.smoothScroll * 1.4;
    this.dialTickMat.color.copy(this.uiAccentCurrent);

    if (this.ambientSparks) {
      const attr = this.ambientSparkMat ? this.ambientSparks.geometry.getAttribute('position') as THREE.BufferAttribute : null;
      if (attr) {
        for (let i = 0; i < this.ambientSparkSeeds.length; i++) {
          const s = this.ambientSparkSeeds[i];
          s.y += s.speed * dt;
          if (s.y > 2.7) s.y = -2.7;
          const swayX = Math.sin(elapsed * 0.8 + s.phase) * 0.12 + this.pointerNdc.x * 0.16;
          const swayY = this.pointerNdc.y * 0.1;
          attr.setXYZ(i, s.x + swayX, s.y + swayY, s.z);
        }
        attr.needsUpdate = true;
      }
      this.ambientSparkMat.color.copy(this.uiAccentCurrent);
    }

    // Parallax quiets gently in 3D controller view so button clicks stay dead-on
    const parallaxGain = 1 - zoomT * 0.85;
    const camX = this.pointerNdc.x * 0.14 * parallaxGain;
    const camY = this.pointerNdc.y * 0.09 * parallaxGain;
    this.camera.position.x = THREE.MathUtils.lerp(
      this.camera.position.x,
      camX,
      1 - Math.exp(-dt * 6)
    );
    this.camera.position.y = THREE.MathUtils.lerp(
      this.camera.position.y,
      camY,
      1 - Math.exp(-dt * 6)
    );
    this.camera.lookAt(0, 0, 0);

    this.updatePopBurst(dt);
    this.renderer.render(this.scene, this.camera);

    // Project all 13 unified GLB button anchors & active hovered control into DOM pixels
    let hoveredHotspotScreen: { x: number; y: number } | null = null;
    const controllerButtonAnchors: ButtonScreenAnchor[] = [];
    if (this.smoothScroll >= 0.86 && this.dualsenseModelContainer.visible) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.dualsenseGroup.updateMatrixWorld(true);

      for (const anchor of GLB_DOT_ANCHORS) {
        this.hotspotScreenVec
          .set(anchor.lx, anchor.ly, anchor.lz)
          .applyMatrix4(this.dualsenseModelContainer.matrixWorld)
          .project(this.camera);
        controllerButtonAnchors.push({
          id: anchor.id,
          x: Math.round((this.hotspotScreenVec.x * 0.5 + 0.5) * rect.width + rect.left),
          y: Math.round((-this.hotspotScreenVec.y * 0.5 + 0.5) * rect.height + rect.top),
        });
      }

      if (this.hoveredHotspot) {
        const match = controllerButtonAnchors.find((a) => a.id === this.hoveredHotspot?.anchorId);
        if (match) {
          hoveredHotspotScreen = { x: match.x, y: match.y };
        }
      }
    }

    // Unused FEST_PAGES reference guard kept clean if needed
    void FEST_PAGES;

    this.callbacks.onTelemetry?.({
      scrollProgress: this.smoothScroll,
      videoTime: activeVideo ? activeVideo.currentTime : 0,
      videoDuration: duration,
      activeCharacterIndex: this.activeCharIndex,
      hoveredHotspot: this.hoveredHotspot,
      hoveredHotspotScreen,
      controllerButtonAnchors,
      pressedHotspot: this.pressedHotspot,
      isControllerActive: this.smoothScroll >= 0.86,
      isHoveringSubject: this.isHoveringSubject,
    });
  };

  public dispose(): void {
    this.disposed = true;
    window.cancelAnimationFrame(this.rafId);

    this.videos.forEach((v) => {
      v.pause();
      v.removeAttribute('src');
      v.load();
    });
    this.videoBlobUrls.forEach((url) => {
      if (url) URL.revokeObjectURL(url);
    });
    this.videoTextures.forEach((t) => t.dispose());

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) {
        (obj as THREE.Mesh).geometry.dispose();
      }
      const mat = (obj as THREE.Mesh).material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => m.dispose());
      } else if (mat) {
        mat.dispose();
      }
    });

    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
