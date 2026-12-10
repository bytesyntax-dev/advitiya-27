import * as THREE from 'three';
import { CHARACTERS, CharacterProfile } from '../data/characters';
import { FEST_PAGES } from '../data/pages';

export interface ControllerHotspot {
  id: string;
  label: string;
  u: number;
  v: number;
  radius: number;
  isStick?: boolean;
}

export const CONTROLLER_HOTSPOTS: ControllerHotspot[] = [
  { id: 'L1', label: 'L1 Bumper', u: 0.360, v: 0.745, radius: 0.036 },
  { id: 'R1', label: 'R1 Bumper', u: 0.642, v: 0.745, radius: 0.036 },
  { id: 'TOUCHPAD', label: 'Touchpad', u: 0.500, v: 0.645, radius: 0.075 },
  { id: 'D_UP', label: 'D-Pad Up', u: 0.350, v: 0.640, radius: 0.024 },
  { id: 'D_DOWN', label: 'D-Pad Down', u: 0.350, v: 0.547, radius: 0.024 },
  { id: 'D_LEFT', label: 'D-Pad Left', u: 0.322, v: 0.595, radius: 0.024 },
  { id: 'D_RIGHT', label: 'D-Pad Right', u: 0.376, v: 0.595, radius: 0.024 },
  { id: 'TRIANGLE', label: 'Triangle △', u: 0.648, v: 0.655, radius: 0.026 },
  { id: 'CIRCLE', label: 'Circle ○', u: 0.684, v: 0.595, radius: 0.026 },
  { id: 'CROSS', label: 'Cross ✕', u: 0.649, v: 0.534, radius: 0.026 },
  { id: 'SQUARE', label: 'Square □', u: 0.615, v: 0.595, radius: 0.026 },
  { id: 'L3', label: 'Left Stick (L3)', u: 0.418, v: 0.488, radius: 0.038, isStick: true },
  { id: 'R3', label: 'Right Stick (R3)', u: 0.578, v: 0.488, radius: 0.038, isStick: true },
  { id: 'PS5', label: 'PS Button', u: 0.498, v: 0.480, radius: 0.025 },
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
  uniform float uScroll;
  uniform float uBurstImpulse;
  uniform float uBurstAge;
  uniform vec2 uPressUV;
  uniform float uPressStrength;
  uniform float uPressRadius;
  uniform float uControllerMode;
  uniform vec2 uStickOffset;
  uniform float uStickActive;

  varying vec2 vUv;
  varying float vPressMask;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Pop-burst 3D radial ripple wave along Z axis when switching characters
    vec2 centered = uv - 0.5;
    float radial = length(centered);
    float shockWave = sin(radial * 15.0 - uBurstAge * 20.0) * exp(-abs(radial - uBurstAge * 0.85) * 9.0) * uBurstImpulse;
    pos.z += shockWave * 0.42;
    pos.xy *= 1.0 + uBurstImpulse * 0.045;

    // Tactile physical vertex depression on DualSense buttons & triggers
    float dPress = distance(uv, uPressUV);
    float mask = 1.0 - smoothstep(uPressRadius * 0.25, uPressRadius * 1.18, dPress);
    vPressMask = mask * uPressStrength * uControllerMode;
    pos.z -= vPressMask * 0.125;

    // Torque lever tilt across controller chassis from physical push
    vec2 leverArm = uPressUV - vec2(0.5);
    pos.z -= dot(centered, leverArm) * (uPressStrength * uControllerMode * 0.14);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const VIDEO_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uVideoTex;
  uniform vec3 uUiAccent;
  uniform vec3 uBgAccent;
  uniform float uBurstImpulse;
  uniform float uControllerMode;
  uniform vec2 uPressUV;
  uniform float uPressStrength;
  uniform float uPressRadius;
  uniform vec2 uHoverUV;
  uniform float uHoverRadius;
  uniform float uHoverActive;
  uniform vec2 uStickOffset;
  uniform float uStickActive;

  varying vec2 vUv;
  varying float vPressMask;

  vec3 sampleCAS(vec2 uv) {
    vec2 texel = vec2(1.0 / 3840.0, 1.0 / 2160.0);
    vec3 c = texture2D(uVideoTex, uv).rgb;
    vec3 n = texture2D(uVideoTex, clamp(uv + vec2(0.0, texel.y), 0.001, 0.999)).rgb;
    vec3 s = texture2D(uVideoTex, clamp(uv - vec2(0.0, texel.y), 0.001, 0.999)).rgb;
    vec3 e = texture2D(uVideoTex, clamp(uv + vec2(texel.x, 0.0), 0.001, 0.999)).rgb;
    vec3 w = texture2D(uVideoTex, clamp(uv - vec2(texel.x, 0.0), 0.001, 0.999)).rgb;

    // Local Contrast Adaptive Sharpening with clamping to prevent halo artifacts
    vec3 minC = min(c, min(min(n, s), min(e, w)));
    vec3 maxC = max(c, max(max(n, s), max(e, w)));
    vec3 avg = (n + s + e + w) * 0.25;
    vec3 sharpened = c + (c - avg) * 0.42;
    return clamp(sharpened, minC * 0.96, maxC * 1.04);
  }

  void main() {
    vec2 sampleUv = vUv;

    // Analog stick dome deflection toward pointer vector
    if (uStickActive > 0.01 && uControllerMode > 0.2) {
      float dStick = distance(vUv, uPressUV);
      float stickDome = 1.0 - smoothstep(uPressRadius * 0.15, uPressRadius * 0.95, dStick);
      sampleUv -= uStickOffset * stickDome * 0.022;
    }

    // Concave physical depression zoom on active DualSense button
    if (vPressMask > 0.005) {
      vec2 toCenter = vUv - uPressUV;
      sampleUv -= toCenter * (vPressMask * 0.06);
    }

    vec3 fgRgb;
    if (uBurstImpulse > 0.01) {
      vec2 dir = normalize(vUv - 0.5 + 1e-4);
      float shift = uBurstImpulse * 0.012;
      float r = texture2D(uVideoTex, clamp(sampleUv + dir * shift, 0.001, 0.999)).r;
      float g = sampleCAS(clamp(sampleUv, 0.001, 0.999)).g;
      float b = texture2D(uVideoTex, clamp(sampleUv - dir * shift, 0.001, 0.999)).b;
      fgRgb = vec3(r, g, b);
    } else {
      fgRgb = sampleCAS(clamp(sampleUv, 0.001, 0.999));
    }

    // Gentle optical vignette & perimeter melt into deep theme-tinted canvas (zero hard rectangular edge, zero bg flicker)
    float edgeX = smoothstep(0.0, 0.075, vUv.x) * smoothstep(1.0, 0.925, vUv.x);
    float edgeY = smoothstep(0.0, 0.075, vUv.y) * smoothstep(1.0, 0.925, vUv.y);
    float perimeterBlend = edgeX * edgeY;

    // Subtle rich tonal polish
    vec3 litRgb = pow(max(fgRgb, vec3(0.0)), vec3(0.98)) * 1.02;
    vec3 finalRgb = mix(uBgAccent, litRgb, perimeterBlend);

    // Tactile pressed button cavity shadow & rim feedback on DualSense
    if (uControllerMode > 0.15 && uPressStrength > 0.005) {
      float dP = length((vUv - uPressUV) * vec2(1.0, 0.5625));
      float rScaled = uPressRadius * 0.72;
      float cavity = smoothstep(rScaled, 0.0, dP);
      float rimRing = smoothstep(rScaled * 0.55, rScaled * 0.88, dP) * (1.0 - smoothstep(rScaled * 0.88, rScaled * 1.18, dP));
      finalRgb = mix(finalRgb, finalRgb * 0.66, cavity * uPressStrength * 0.65);
      finalRgb += uUiAccent * rimRing * uPressStrength * 0.55;
    }

    // Screenagers reticle highlight when hovering a DualSense button
    if (uControllerMode > 0.5 && uHoverActive > 0.01) {
      float dH = length((vUv - uHoverUV) * vec2(1.0, 0.5625));
      float rH = uHoverRadius * 0.72;
      float hoverRing = smoothstep(rH * 0.78, rH * 0.94, dH) * (1.0 - smoothstep(rH * 0.94, rH * 1.10, dH));
      finalRgb += uUiAccent * hoverRing * uHoverActive * 0.38;
    }

    // Brief sheen pulse during Pop-Burst switch
    finalRgb += uUiAccent * (uBurstImpulse * 0.14 * perimeterBlend);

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
  private videoTextures: THREE.VideoTexture[] = [];
  private videoReady: boolean[] = new Array(CHARACTERS.length).fill(false);

  private videoMesh!: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private videoUniforms!: Record<string, THREE.IUniform>;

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
  private pressUV = new THREE.Vector2(0.5, 0.5);
  private pressRadius = 0.04;
  private hoverActive = 0;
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
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.setupVideos();
    this.createVideoStage();
    this.createChamberDial();
    this.createPopBurstRig();
    this.createAmbientSparks();
    this.fitVideoPlane(width, height);

    this.animate();
  }

  private setupVideos(): void {
    CHARACTERS.forEach((char, idx) => {
      const video = document.createElement('video');
      video.src = char.videoSrc;
      video.muted = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.crossOrigin = 'anonymous';
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');

      const tex = new THREE.VideoTexture(video);
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.generateMipmaps = false;

      const markReady = () => {
        if (!this.videoReady[idx]) {
          this.videoReady[idx] = true;
          if (video.currentTime < 0.005) {
            video.currentTime = 0.01;
          }
          tex.needsUpdate = true;
          this.reportProgress();
        }
      };

      video.addEventListener('loadeddata', markReady);
      video.addEventListener('canplay', markReady);
      video.addEventListener('seeked', () => {
        tex.needsUpdate = true;
      });

      video.load();
      this.videos.push(video);
      this.videoTextures.push(tex);
    });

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
    const geometry = new THREE.PlaneGeometry(16, 9, 96, 54);
    const char = CHARACTERS[0];

    this.videoUniforms = {
      uVideoTex: { value: this.videoTextures[0] },
      uBgAccent: { value: new THREE.Color(char.theme.bgAccent) },
      uUiAccent: { value: new THREE.Color(char.theme.uiAccent) },
      uScroll: { value: 0 },
      uBurstImpulse: { value: 0 },
      uBurstAge: { value: 0 },
      uControllerMode: { value: 0 },
      uPressUV: { value: new THREE.Vector2(0.5, 0.5) },
      uPressStrength: { value: 0 },
      uPressRadius: { value: 0.045 },
      uHoverUV: { value: new THREE.Vector2(0.5, 0.5) },
      uHoverRadius: { value: 0.045 },
      uHoverActive: { value: 0 },
      uStickOffset: { value: new THREE.Vector2(0, 0) },
      uStickActive: { value: 0 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VIDEO_VERTEX_SHADER,
      fragmentShader: VIDEO_FRAGMENT_SHADER,
      uniforms: this.videoUniforms,
      depthWrite: true,
    });

    this.videoMesh = new THREE.Mesh(geometry, material);
    this.videoMesh.position.set(0, 0, 0);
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
      const z = 0.35 + Math.random() * 1.4;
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
      size: 0.032,
      transparent: true,
      opacity: 0.55,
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
    const scrubRatio = THREE.MathUtils.clamp(this.smoothScroll / 0.94, 0, 1);
    const targetTime = scrubRatio * Math.max(0.05, duration - 0.04);

    if (newVideo.readyState >= 1) {
      newVideo.currentTime = Math.max(0.005, targetTime);
    }
    newTex.needsUpdate = true;
    this.videoUniforms.uVideoTex.value = newTex;

    if (withBurst) {
      this.triggerPopBurst();
    }
  }

  public setScroll(progress: number): void {
    this.targetScroll = THREE.MathUtils.clamp(progress, 0, 1);
  }

  private getPlaneHitUV(clientX: number, clientY: number): THREE.Vector2 | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObject(this.videoMesh, false);
    if (hits.length > 0 && hits[0].uv) {
      return hits[0].uv.clone();
    }
    return null;
  }

  private findClosestHotspot(uv: THREE.Vector2): ControllerHotspot | null {
    let best: ControllerHotspot | null = null;
    let bestNormDist = 1.0;

    for (const hs of CONTROLLER_HOTSPOTS) {
      const dx = uv.x - hs.u;
      const dy = (uv.y - hs.v) * 0.5625;
      const dist = Math.hypot(dx, dy);
      const normDist = dist / (hs.radius * 0.85);
      if (normDist < bestNormDist) {
        bestNormDist = normDist;
        best = hs;
      }
    }
    return best;
  }

  public handlePointerMove(clientX: number, clientY: number): void {
    const uv = this.getPlaneHitUV(clientX, clientY);
    if (!uv) {
      this.hoveredHotspot = null;
      this.isHoveringSubject = false;
      this.hoverActive = 0;
      return;
    }

    const isControllerMode = this.smoothScroll >= 0.82;
    if (isControllerMode) {
      this.isHoveringSubject = false;
      const hs = this.findClosestHotspot(uv);
      this.hoveredHotspot = hs;
      if (hs) {
        this.videoUniforms.uHoverUV.value.set(hs.u, hs.v);
        this.videoUniforms.uHoverRadius.value = hs.radius;
        this.hoverActive = 1;

        if (this.isDraggingStick && hs.isStick) {
          const dx = THREE.MathUtils.clamp((uv.x - hs.u) / hs.radius, -1, 1);
          const dy = THREE.MathUtils.clamp((uv.y - hs.v) / hs.radius, -1, 1);
          this.stickOffset.set(dx, dy);
        }
      } else {
        this.hoverActive = 0;
      }
    } else {
      this.hoveredHotspot = null;
      this.hoverActive = 0;
      const centerDist = Math.hypot((uv.x - 0.5) * 1.45, uv.y - 0.48);
      this.isHoveringSubject = centerDist < 0.36;
    }
  }

  public handlePointerDown(clientX: number, clientY: number): void {
    const uv = this.getPlaneHitUV(clientX, clientY);
    if (!uv) return;

    const isControllerMode = this.smoothScroll >= 0.82;
    if (isControllerMode) {
      const hs = this.findClosestHotspot(uv);
      if (hs) {
        this.pressedHotspot = hs;
        this.pressUV.set(hs.u, hs.v);
        this.pressRadius = hs.radius;
        this.targetPressStrength = 1.0;
        this.isDraggingStick = Boolean(hs.isStick);

        if (hs.isStick) {
          const dx = THREE.MathUtils.clamp((uv.x - hs.u) / hs.radius, -1, 1);
          const dy = THREE.MathUtils.clamp((uv.y - hs.v) / hs.radius, -1, 1);
          this.stickOffset.set(dx, dy);
        }

        this.callbacks.onControllerPress?.(hs);
      }
    } else {
      const centerDist = Math.hypot((uv.x - 0.5) * 1.45, uv.y - 0.48);
      if (centerDist < 0.42) {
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

    // Full-screen cover framing (with slight 1.03x bleed for subtle camera parallax)
    const videoAspect = 16 / 9;
    let planeW = visibleWidth * 1.03;
    let planeH = planeW / videoAspect;

    if (planeH < visibleHeight * 1.03) {
      planeH = visibleHeight * 1.03;
      planeW = planeH * videoAspect;
    }

    const scale = planeW / 16;
    this.videoMesh.scale.set(scale, scale, 1);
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
      1 - Math.exp(-dt * 12)
    );

    const colorBlend = 1 - Math.exp(-dt * 6.0);
    this.bgAccentCurrent.lerp(this.bgAccentTarget, colorBlend);
    this.uiAccentCurrent.lerp(this.uiAccentTarget, colorBlend);

    (this.scene.background as THREE.Color).copy(this.bgAccentCurrent);
    this.videoUniforms.uBgAccent.value.copy(this.bgAccentCurrent);
    this.videoUniforms.uUiAccent.value.copy(this.uiAccentCurrent);

    const activeVideo = this.videos[this.activeCharIndex];
    const activeTex = this.videoTextures[this.activeCharIndex];
    const duration =
      activeVideo && activeVideo.duration && Number.isFinite(activeVideo.duration)
        ? activeVideo.duration
        : 10;

    const scrubRatio = THREE.MathUtils.clamp(this.smoothScroll / 0.94, 0, 1);
    const desiredTime = scrubRatio * Math.max(0.05, duration - 0.04);

    if (activeVideo && activeVideo.readyState >= 2) {
      if (!activeVideo.seeking && Math.abs(activeVideo.currentTime - desiredTime) > 0.012) {
        activeVideo.currentTime = desiredTime;
        activeTex.needsUpdate = true;
      } else if (Math.abs(this.targetScroll - this.smoothScroll) > 0.001) {
        activeTex.needsUpdate = true;
      }
    }

    this.pressStrength = THREE.MathUtils.lerp(
      this.pressStrength,
      this.targetPressStrength,
      1 - Math.exp(-dt * 24)
    );
    if (!this.isDraggingStick) {
      this.stickOffset.lerp(new THREE.Vector2(0, 0), 1 - Math.exp(-dt * 12));
    }

    const controllerMode = THREE.MathUtils.smoothstep(this.smoothScroll, 0.78, 0.90);
    this.videoUniforms.uScroll.value = this.smoothScroll;
    this.videoUniforms.uControllerMode.value = controllerMode;
    this.videoUniforms.uPressUV.value.copy(this.pressUV);
    this.videoUniforms.uPressStrength.value = this.pressStrength;
    this.videoUniforms.uPressRadius.value = this.pressRadius;
    this.videoUniforms.uHoverActive.value = THREE.MathUtils.lerp(
      this.videoUniforms.uHoverActive.value,
      this.hoverActive,
      1 - Math.exp(-dt * 16)
    );
    this.videoUniforms.uStickOffset.value.copy(this.stickOffset);
    this.videoUniforms.uStickActive.value =
      this.pressedHotspot?.isStick || this.hoveredHotspot?.isStick ? 1 : 0;

    this.dialGroup.rotation.z = elapsed * 0.025 + this.smoothScroll * 1.4;
    this.dialTickMat.color.copy(this.uiAccentCurrent);

    if (this.ambientSparks) {
      const attr = this.ambientSparks.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < this.ambientSparkSeeds.length; i++) {
        const s = this.ambientSparkSeeds[i];
        s.y += s.speed * dt;
        if (s.y > 2.7) s.y = -2.7;
        const swayX = Math.sin(elapsed * 0.8 + s.phase) * 0.12 + this.pointerNdc.x * 0.16;
        const swayY = this.pointerNdc.y * 0.1;
        attr.setXYZ(i, s.x + swayX, s.y + swayY, s.z);
      }
      attr.needsUpdate = true;
      this.ambientSparkMat.color.copy(this.uiAccentCurrent);
    }

    const parallaxGain = 1 - controllerMode * 0.80;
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

    let hoveredHotspotScreen: { x: number; y: number } | null = null;
    const controllerButtonAnchors: ButtonScreenAnchor[] = [];
    if (this.smoothScroll >= 0.82) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.videoMesh.updateMatrixWorld();

      for (const page of FEST_PAGES) {
        const hs = CONTROLLER_HOTSPOTS.find((item) => item.id === page.hotspotId);
        if (!hs) continue;
        this.hotspotScreenVec
          .set((hs.u - 0.5) * 16, (hs.v - 0.5) * 9, 0)
          .applyMatrix4(this.videoMesh.matrixWorld)
          .project(this.camera);
        controllerButtonAnchors.push({
          id: hs.id,
          x: Math.round((this.hotspotScreenVec.x * 0.5 + 0.5) * rect.width + rect.left),
          y: Math.round((-this.hotspotScreenVec.y * 0.5 + 0.5) * rect.height + rect.top),
        });
      }

      if (this.hoveredHotspot) {
        const match = controllerButtonAnchors.find((a) => a.id === this.hoveredHotspot?.id);
        if (match) {
          hoveredHotspotScreen = { x: match.x, y: match.y };
        } else {
          this.hotspotScreenVec
            .set((this.hoveredHotspot.u - 0.5) * 16, (this.hoveredHotspot.v - 0.5) * 9, 0)
            .applyMatrix4(this.videoMesh.matrixWorld)
            .project(this.camera);
          hoveredHotspotScreen = {
            x: Math.round((this.hotspotScreenVec.x * 0.5 + 0.5) * rect.width + rect.left),
            y: Math.round((-this.hotspotScreenVec.y * 0.5 + 0.5) * rect.height + rect.top),
          };
        }
      }
    }

    this.callbacks.onTelemetry?.({
      scrollProgress: this.smoothScroll,
      videoTime: activeVideo ? activeVideo.currentTime : 0,
      videoDuration: duration,
      activeCharacterIndex: this.activeCharIndex,
      hoveredHotspot: this.hoveredHotspot,
      hoveredHotspotScreen,
      controllerButtonAnchors,
      pressedHotspot: this.pressedHotspot,
      isControllerActive: this.smoothScroll >= 0.82,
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
