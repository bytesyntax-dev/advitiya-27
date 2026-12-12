import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { FEST_HERO } from '../data/characters';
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
 * Unified 3D DualSense button zones in centered model local space (width [-1..1], height [-0.69..0.69]).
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

/** Exact small-dot anchors projected directly from the 3D GLB controller onto the viewport (all 13 individual buttons) */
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
  hoveredHotspot: ControllerHotspot | null;
  hoveredHotspotScreen: { x: number; y: number } | null;
  controllerButtonAnchors: ButtonScreenAnchor[];
  pressedHotspot: ControllerHotspot | null;
  isControllerActive: boolean;
}

export interface StageCallbacks {
  onLoadProgress?: (ratio: number) => void;
  onTelemetry?: (telemetry: StageTelemetry) => void;
  onControllerPress?: (hotspot: ControllerHotspot) => void;
}

const VIDEO_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const VIDEO_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uVideoTex;
  uniform sampler2D uDepthTextTex;
  uniform vec3 uBgAccent;
  uniform float uHeroTextAlpha;
  uniform float uVideoFade;

  varying vec2 vUv;

  void main() {
    vec2 sampleUv = clamp(vUv, 0.001, 0.999);

    // Top 2/3 of 1280x1080 packed frame is untouched raw 1280x720 video; bottom 1/3 is person mask
    vec2 rawUv = vec2(sampleUv.x, 0.333333 + sampleUv.y * 0.666667);
    vec2 maskUv = vec2(sampleUv.x, sampleUv.y * 0.333333);

    vec3 rawRgb = texture2D(uVideoTex, rawUv).rgb;
    float fgRaw = texture2D(uVideoTex, maskUv).r;
    float fgMask = smoothstep(0.18, 0.55, fgRaw);

    vec4 depthText = texture2D(uDepthTextTex, sampleUv);
    float behindMask = depthText.a * uHeroTextAlpha * (1.0 - fgMask);
    vec3 composited = mix(rawRgb, depthText.rgb, clamp(behindMask, 0.0, 1.0));

    // Only feather the very top border seam where the shifted plane meets the stage background
    float topBlend = smoothstep(1.0, 0.975, vUv.y);
    float videoAlpha = topBlend * uVideoFade;

    vec3 finalRgb = mix(uBgAccent, composited, videoAlpha);
    gl_FragColor = vec4(finalRgb, 1.0);
    #include <colorspace_fragment>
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

  private videoEl!: HTMLVideoElement;
  private videoCtx!: CanvasRenderingContext2D;
  private videoTex!: THREE.CanvasTexture;
  private videoBlobUrl: string | null = null;
  private stagingCanvas!: HTMLCanvasElement;
  private stagingCtx!: CanvasRenderingContext2D;
  private videoReady = false;
  private lastPaintedTime = -1;

  private depthTextCanvas!: HTMLCanvasElement;
  private depthTextTex!: THREE.CanvasTexture;

  private videoMesh!: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private videoUniforms!: Record<string, THREE.IUniform>;

  // Equal vertical downward shift for both video & 3D controller so upper deck headline sits centered
  private readonly videoShiftY = -0.22;
  private modelShiftY = -0.183;

  // 3D GLB DualSense Controller Group, Attached bg.png Plane & Uniforms
  private dualsenseGroup = new THREE.Group();
  private dualsenseModelContainer = new THREE.Group();
  private bgPlaneMesh!: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
  private dualsenseMeshes: THREE.Mesh[] = [];
  private dualsenseMaterials: THREE.MeshStandardMaterial[] = [];
  private dualsenseBaseScale = 1.45;
  private dualsenseMatchScaleFactor = 0.87;
  private dualsenseMatchY = -0.328;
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

  private targetScroll = 0;
  private smoothScroll = 0;

  private readonly bgAccentColor = new THREE.Color(FEST_HERO.theme.bgAccent);
  private readonly uiAccentColor = new THREE.Color(FEST_HERO.theme.uiAccent);

  private hoveredHotspot: ControllerHotspot | null = null;
  private pressedHotspot: ControllerHotspot | null = null;
  private pressStrength = 0;
  private targetPressStrength = 0;
  private pressLocal = new THREE.Vector3(0, 0, 0);
  private pressRadius = 0.2;
  private pressIsBumper = 0;
  private stickOffset = new THREE.Vector2(0, 0);
  private isDraggingStick = false;

  private rafId = 0;
  private clock = new THREE.Clock();
  private disposed = false;

  private ambientSparks!: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private ambientSparkMat!: THREE.PointsMaterial;
  private ambientSparkTex: THREE.CanvasTexture | null = null;
  private ambientSparkSeeds: Array<{ x: number; y: number; z: number; speed: number; phase: number }> = [];

  constructor(container: HTMLElement, callbacks: StageCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    this.scene = new THREE.Scene();
    this.scene.background = this.bgAccentColor.clone();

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
    this.createDepthTextTexture();
    this.setupVideo();
    this.createVideoStage();
    this.createAttachedBgPlane();
    this.loadDualSenseGLB();
    this.createChamberDial();
    this.createAmbientSparks();
    this.fitVideoPlane(width, height);

    this.animate();
  }

  private setupLighting(): void {
    const ambient = new THREE.AmbientLight(0xdce6f5, 0.22);
    this.scene.add(ambient);

    // Dramatic left-side studio key light for sculpted shadows & highlights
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

    const fill = new THREE.DirectionalLight(0x8bb6ff, 0.54);
    fill.position.set(4.5, -1.0, 2.6);
    this.scene.add(fill);

    this.dualsenseRimLight = new THREE.DirectionalLight(this.uiAccentColor.clone(), 0.70);
    this.dualsenseRimLight.position.set(0.2, 4.0, -1.8);
    this.scene.add(this.dualsenseRimLight);
  }

  /** Renders monumental "ARCADE AETHERIUM" tight-tracked & vertically stretched behind silhouettes */
  private createDepthTextTexture(): void {
    this.depthTextCanvas = document.createElement('canvas');
    this.depthTextCanvas.width = 2048;
    this.depthTextCanvas.height = 1152;
    this.depthTextTex = new THREE.CanvasTexture(this.depthTextCanvas);
    this.depthTextTex.colorSpace = THREE.SRGBColorSpace;
    this.depthTextTex.minFilter = THREE.LinearFilter;
    this.depthTextTex.magFilter = THREE.LinearFilter;

    const drawText = () => {
      if (this.disposed) return;
      const ctx = this.depthTextCanvas.getContext('2d')!;
      const w = this.depthTextCanvas.width;
      const h = this.depthTextCanvas.height;
      ctx.clearRect(0, 0, w, h);

      const text = FEST_HERO.hero.headlineTop;
      const scaleX = 0.72;
      const scaleY = 1.85;
      let fontSize = 184;

      const measureTracked = (size: number) => {
        ctx.font = `900 ${size}px "Unbounded", sans-serif`;
        const track = -size * 0.055;
        let total = 0;
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          const cw = ch === ' ' ? ctx.measureText(' ').width * 0.55 : ctx.measureText(ch).width;
          total += cw + (i < text.length - 1 ? track : 0);
        }
        return total * scaleX;
      };

      while (fontSize > 60) {
        if (measureTracked(fontSize) <= w * 0.9) break;
        fontSize -= 4;
      }

      ctx.font = `900 ${fontSize}px "Unbounded", sans-serif`;
      const track = -fontSize * 0.055;
      let unscaledWidth = 0;
      const advances: number[] = [];
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        const cw = ch === ' ' ? ctx.measureText(' ').width * 0.55 : ctx.measureText(ch).width;
        advances.push(cw);
        unscaledWidth += cw + (i < text.length - 1 ? track : 0);
      }

      ctx.save();
      ctx.translate(w * 0.5, h * 0.34);
      ctx.scale(scaleX, scaleY);
      ctx.fillStyle = '#f4f4f6';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      let cursorX = -unscaledWidth * 0.5;
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch !== ' ') {
          ctx.fillText(ch, cursorX, 0);
        }
        cursorX += advances[i] + track;
      }
      ctx.restore();
      this.depthTextTex.needsUpdate = true;
    };

    drawText();
    if (document.fonts) {
      void document.fonts.load('900 180px "Unbounded"').then(drawText);
      void document.fonts.ready.then(drawText);
    }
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

  private paintVideoToCanvas(): void {
    const video = this.videoEl;
    const ctx = this.videoCtx;
    const tex = this.videoTex;
    if (!video || !ctx || !tex || video.seeking || video.readyState < 2) return;

    const w = this.stagingCanvas.width;
    const h = this.stagingCanvas.height;
    this.stagingCtx.drawImage(video, 0, 0, w, h);

    // Probe 9 points in top raw video portion (y in [0.15..0.55] of 1280x1080 packed canvas) so uninitialized/black seek frames never overwrite the canvas
    let brightSum = 0;
    for (const fy of [0.15, 0.34, 0.52]) {
      for (const fx of [0.22, 0.5, 0.78]) {
        const px = this.stagingCtx.getImageData(Math.floor(w * fx), Math.floor(h * fy), 2, 2).data;
        brightSum += px[0] + px[1] + px[2] + px[4] + px[5] + px[6];
      }
    }
    if (brightSum < 180) return;

    ctx.drawImage(this.stagingCanvas, 0, 0);
    tex.needsUpdate = true;
    this.lastPaintedTime = video.currentTime;
  }

  private setupVideo(): void {
    this.stagingCanvas = document.createElement('canvas');
    this.stagingCanvas.width = 1280;
    this.stagingCanvas.height = 1080;
    this.stagingCtx = this.stagingCanvas.getContext('2d', { willReadFrequently: true })!;

    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');

    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = FEST_HERO.theme.bgAccent;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false;

    const markReady = () => {
      if (!this.videoReady) {
        this.videoReady = true;
        // Prime Chromium's hardware video decoder so rapid scroll seeks never emit black frames
        void video
          .play()
          .then(() => {
            video.pause();
            if (video.currentTime < 0.005) {
              video.currentTime = 0.015;
            }
            this.paintVideoToCanvas();
          })
          .catch(() => {
            if (video.currentTime < 0.005) {
              video.currentTime = 0.015;
            }
            this.paintVideoToCanvas();
          });
        this.callbacks.onLoadProgress?.(1);
      }
    };

    video.addEventListener('loadeddata', () => {
      this.paintVideoToCanvas();
      markReady();
    });
    video.addEventListener('canplay', markReady);
    video.addEventListener('seeked', () => {
      this.paintVideoToCanvas();
    });

    this.videoEl = video;
    this.videoCtx = ctx;
    this.videoTex = tex;

    // Fetch single scene video cleanly into memory Blob for instant seek with zero range stalls
    void (async () => {
      try {
        const resp = await fetch(FEST_HERO.videoSrc);
        if (!resp.ok || this.disposed) return;
        const blob = await resp.blob();
        if (this.disposed) return;
        this.videoBlobUrl = URL.createObjectURL(blob);
        video.src = this.videoBlobUrl;
        video.load();
      } catch {
        if (!this.disposed) {
          video.src = FEST_HERO.videoSrc;
          video.load();
        }
      }
    })();

    window.setTimeout(() => {
      if (!this.disposed) {
        this.callbacks.onLoadProgress?.(this.videoReady ? 1 : 0.65);
      }
    }, 650);
  }

  private createVideoStage(): void {
    const geometry = new THREE.PlaneGeometry(16, 9, 64, 36);

    this.videoUniforms = {
      uVideoTex: { value: this.videoTex },
      uDepthTextTex: { value: this.depthTextTex },
      uBgAccent: { value: this.bgAccentColor.clone() },
      uHeroTextAlpha: { value: 1 },
      uVideoFade: { value: 1 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VIDEO_VERTEX_SHADER,
      fragmentShader: VIDEO_FRAGMENT_SHADER,
      uniforms: this.videoUniforms,
      depthWrite: true,
    });

    this.videoMesh = new THREE.Mesh(geometry, material);
    this.videoMesh.position.set(0, this.videoShiftY, -0.95);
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
    const count = 105;
    const positions = new Float32Array(count * 3);
    this.ambientSparkSeeds = [];

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 9.5;
      const y = (Math.random() - 0.5) * 5.2;
      const z = 0.45 + Math.random() * 1.9;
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

    const dotCanvas = document.createElement('canvas');
    dotCanvas.width = 64;
    dotCanvas.height = 64;
    const dctx = dotCanvas.getContext('2d');
    if (dctx) {
      const grad = dctx.createRadialGradient(32, 32, 0, 32, 32, 30);
      grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
      grad.addColorStop(0.32, 'rgba(255, 255, 255, 0.85)');
      grad.addColorStop(0.7, 'rgba(255, 255, 255, 0.22)');
      grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
      dctx.fillStyle = grad;
      dctx.fillRect(0, 0, 64, 64);
    }
    this.ambientSparkTex = new THREE.CanvasTexture(dotCanvas);
    this.ambientSparkTex.colorSpace = THREE.SRGBColorSpace;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    this.ambientSparkMat = new THREE.PointsMaterial({
      color: this.uiAccentColor.clone(),
      map: this.ambientSparkTex,
      size: 0.044,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.ambientSparks = new THREE.Points(geo, this.ambientSparkMat);
    this.scene.add(this.ambientSparks);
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
    }
  }

  public handlePointerDown(clientX: number, clientY: number): void {
    const isControllerMode = this.smoothScroll >= 0.86;
    if (!isControllerMode) return;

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

      // Physical 3D torque & recoil on DualSense click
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
  }

  public handlePointerUp(): void {
    this.targetPressStrength = 0;
    this.isDraggingStick = false;
  }

  private fitVideoPlane(width: number, height: number): void {
    const aspect = width / Math.max(1, height);
    const vFovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const visibleHeight = 2 * Math.tan(vFovRad / 2) * (this.camera.position.z + 0.95);
    const visibleWidth = visibleHeight * aspect;

    const videoAspect = 16 / 9;
    let planeW = visibleWidth * 1.03;
    let planeH = planeW / videoAspect;

    if (planeH < visibleHeight * 1.03) {
      planeH = visibleHeight * 1.03;
      planeW = planeH * videoAspect;
    }

    const scale = planeW / 16;
    this.videoMesh.scale.set(scale, scale, 1);
    this.videoMesh.position.set(0, this.videoShiftY, -0.95);

    this.bgPlaneBaseScale = (planeW * 2.15) / 16;
    if (this.bgPlaneMesh) {
      this.bgPlaneMesh.scale.set(this.bgPlaneBaseScale, this.bgPlaneBaseScale, 1);
    }

    const perspectiveRatio = (this.camera.position.z - 0.24) / (this.camera.position.z + 0.95);
    this.modelShiftY = this.videoShiftY * perspectiveRatio;

    const heroVisibleW = 2 * Math.tan(vFovRad / 2) * this.camera.position.z * aspect;
    const targetGlbWorldW = Math.min(planeW * perspectiveRatio * 0.44, heroVisibleW * 0.56);
    this.dualsenseBaseScale = targetGlbWorldW / 2.0;

    // 1:1 width (~45.8% of videoMesh at z=-0.95) & equal downward Y shift projected onto z=+0.24
    const matchWorldW = planeW * 0.458 * perspectiveRatio;
    this.dualsenseMatchScaleFactor = (matchWorldW / 2.0) / Math.max(0.001, this.dualsenseBaseScale);
    this.dualsenseMatchY = -0.0253 * planeW * perspectiveRatio + this.modelShiftY;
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

    const activeVideo = this.videoEl;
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
        Math.abs(activeVideo.currentTime - this.lastPaintedTime) > 0.002
      ) {
        this.paintVideoToCanvas();
      }
    }

    // Fade behind-character ADVITIYA smoothly out over 0.0 -> 0.22 alongside front AETHERIUM
    this.videoUniforms.uHeroTextAlpha.value = 1.0 - THREE.MathUtils.smoothstep(this.smoothScroll, 0.03, 0.22);

    // 1:1 Size-Matched Handoff + Hero Zoom-In, shifted cleanly downward so "TACTICAL CONTROL DECK" sits centered above
    // Keep video visible if DualSense GLB hasn't finished loading so screen never goes black
    const glbReady = this.dualsenseMeshes.length > 0;
    const bgBlend = glbReady ? THREE.MathUtils.smoothstep(this.smoothScroll, 0.822, 0.852) : 0;
    const zoomRaw = THREE.MathUtils.smoothstep(this.smoothScroll, 0.842, 0.93);
    const zoomT = 1 - Math.pow(1 - zoomRaw, 3);

    this.videoUniforms.uVideoFade.value = 1.0 - bgBlend;
    if (this.videoMesh) {
      this.videoMesh.visible = bgBlend < 0.995;
    }

    this.pressStrength = THREE.MathUtils.lerp(
      this.pressStrength,
      this.targetPressStrength,
      1 - Math.exp(-dt * 24)
    );
    if (!this.isDraggingStick) {
      this.stickOffset.lerp(new THREE.Vector2(0, 0), 1 - Math.exp(-dt * 12));
    }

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
      this.dualsenseModelContainer.visible = bgBlend > 0.45;

      const hoverTiltX = -this.pointerNdc.y * 0.11 * zoomT;
      const hoverTiltY = this.pointerNdc.x * 0.15 * zoomT;
      const floatBreathY = Math.sin(elapsed * 1.45) * 0.011 * zoomT;
      const basePitch = THREE.MathUtils.lerp(0.02, 0.055, zoomT);

      const springK = 145;
      const damp = 14;
      this.glbVelRotX += ((hoverTiltX - this.glbRotX) * springK - this.glbVelRotX * damp) * dt;
      this.glbVelRotY += ((hoverTiltY - this.glbRotY) * springK - this.glbVelRotY * damp) * dt;
      this.glbVelPosZ += ((-this.glbPosZ) * springK - this.glbVelPosZ * damp) * dt;

      this.glbRotX += this.glbVelRotX * dt;
      this.glbRotY += this.glbVelRotY * dt;
      this.glbPosZ += this.glbVelPosZ * dt;

      this.dualsenseGroup.rotation.set(this.glbRotX + basePitch, this.glbRotY, 0);
      this.dualsenseGroup.position.set(0, floatBreathY, this.glbPosZ);

      const modelScale = THREE.MathUtils.lerp(this.dualsenseMatchScaleFactor, 1.0, zoomT);
      const modelZ = THREE.MathUtils.lerp(0.18, 0.24, zoomT);
      const settledY = -0.055 + this.modelShiftY;
      const modelY = THREE.MathUtils.lerp(this.dualsenseMatchY, settledY, zoomT);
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
    this.dialTickMat.color.copy(this.uiAccentColor);

    if (this.ambientSparks) {
      this.ambientSparks.visible = true;
      const attr = this.ambientSparkMat
        ? (this.ambientSparks.geometry.getAttribute('position') as THREE.BufferAttribute)
        : null;
      if (attr) {
        for (let i = 0; i < this.ambientSparkSeeds.length; i++) {
          const s = this.ambientSparkSeeds[i];
          const depthFactor = 0.65 + s.z * 0.35;
          s.y += s.speed * depthFactor * dt;
          if (s.y > 2.7) s.y = -2.7;
          const swayX =
            (Math.sin(elapsed * 0.8 + s.phase) * 0.12 + this.pointerNdc.x * 0.18) * depthFactor;
          const swayY = this.pointerNdc.y * 0.11 * depthFactor;
          attr.setXYZ(i, s.x + swayX, s.y + swayY, s.z);
        }
        attr.needsUpdate = true;
      }
      this.ambientSparkMat.color.copy(this.uiAccentColor);
    }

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

    this.renderer.render(this.scene, this.camera);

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

    void FEST_PAGES;

    this.callbacks.onTelemetry?.({
      scrollProgress: this.smoothScroll,
      videoTime: activeVideo ? activeVideo.currentTime : 0,
      videoDuration: duration,
      hoveredHotspot: this.hoveredHotspot,
      hoveredHotspotScreen,
      controllerButtonAnchors,
      pressedHotspot: this.pressedHotspot,
      isControllerActive: this.smoothScroll >= 0.86,
    });
  };

  public dispose(): void {
    this.disposed = true;
    window.cancelAnimationFrame(this.rafId);

    if (this.videoEl) {
      this.videoEl.pause();
      this.videoEl.removeAttribute('src');
      this.videoEl.load();
    }
    if (this.videoBlobUrl) URL.revokeObjectURL(this.videoBlobUrl);
    if (this.videoTex) this.videoTex.dispose();
    if (this.depthTextTex) this.depthTextTex.dispose();
    if (this.ambientSparkTex) this.ambientSparkTex.dispose();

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
