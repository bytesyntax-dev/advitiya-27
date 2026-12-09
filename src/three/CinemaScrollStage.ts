import * as THREE from 'three';
import { CHARACTERS, CharacterProfile } from '../data/characters';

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

export interface StageTelemetry {
  scrollProgress: number;
  videoTime: number;
  videoDuration: number;
  activeCharacterIndex: number;
  hoveredHotspot: ControllerHotspot | null;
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

    // Pop-burst 3D radial ripple wave along Z axis when switching archetypes
    vec2 centered = uv - 0.5;
    float radial = length(centered);
    float shockWave = sin(radial * 15.0 - uBurstAge * 20.0) * exp(-abs(radial - uBurstAge * 0.85) * 9.0) * uBurstImpulse;
    pos.z += shockWave * 0.45;
    pos.xy *= 1.0 + uBurstImpulse * 0.048;

    // Tactile physical vertex depression on DualSense buttons & triggers
    float dPress = distance(uv, uPressUV);
    float mask = 1.0 - smoothstep(uPressRadius * 0.25, uPressRadius * 1.18, dPress);
    vPressMask = mask * uPressStrength * uControllerMode;
    pos.z -= vPressMask * 0.125;

    // Torque lever tilt across controller chassis from physical finger push
    vec2 leverArm = uPressUV - vec2(0.5);
    pos.z -= dot(centered, leverArm) * (uPressStrength * uControllerMode * 0.15);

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

    // Stacked 1280x1440 layout:
    // Top half (UV y: 0.502..0.998) = Healed full-color character + couch + controller
    // Bottom half (UV y: 0.002..0.498) = Vision AI segmentation matte
    float safeU = clamp(sampleUv.x, 0.002, 0.998);
    float safeV = clamp(sampleUv.y, 0.0, 1.0);
    vec2 colorUv = vec2(safeU, 0.502 + safeV * 0.496);
    vec2 matteUv = vec2(safeU, 0.002 + safeV * 0.496);

    vec3 fgRgb;
    if (uBurstImpulse > 0.01) {
      vec2 dir = normalize(vUv - 0.5 + 1e-4);
      float shift = uBurstImpulse * 0.014;
      float r = texture2D(uVideoTex, clamp(colorUv + vec2(dir.x, dir.y * 0.5) * shift, vec2(0.002, 0.502), vec2(0.998, 0.998))).r;
      float g = texture2D(uVideoTex, colorUv).g;
      float b = texture2D(uVideoTex, clamp(colorUv - vec2(dir.x, dir.y * 0.5) * shift, vec2(0.002, 0.502), vec2(0.998, 0.998))).b;
      fgRgb = vec3(r, g, b);
    } else {
      fgRgb = texture2D(uVideoTex, colorUv).rgb;
    }

    float rawMatte = texture2D(uVideoTex, matteUv).r;
    float alpha = smoothstep(0.10, 0.84, rawMatte);

    // Subtle edge spill guard so dark anti-aliased silhouettes don't carry muddy room halo against bright accents
    float edgeBand = alpha * (1.0 - alpha) * 4.0;
    vec3 rimMix = mix(fgRgb, mix(fgRgb, uUiAccent, 0.22), edgeBand * 0.55);

    // Crisp exposure polish keeping character skin/leather/controller vivid
    vec3 finalRgb = pow(max(rimMix, vec3(0.0)), vec3(0.97)) * 1.04;

    // Tactile pressed button cavity shadow & rim feedback on DualSense
    if (uControllerMode > 0.15 && uPressStrength > 0.005) {
      float dP = length((vUv - uPressUV) * vec2(1.0, 0.5625));
      float rScaled = uPressRadius * 0.72;
      float cavity = smoothstep(rScaled, 0.0, dP);
      float rimRing = smoothstep(rScaled * 0.55, rScaled * 0.88, dP) * (1.0 - smoothstep(rScaled * 0.88, rScaled * 1.18, dP));
      finalRgb = mix(finalRgb, finalRgb * 0.66, cavity * uPressStrength * 0.65);
      finalRgb += uUiAccent * rimRing * uPressStrength * 0.55;
    }

    // Subtle Screenagers reticle highlight when hovering a DualSense button
    if (uControllerMode > 0.5 && uHoverActive > 0.01) {
      float dH = length((vUv - uHoverUV) * vec2(1.0, 0.5625));
      float rH = uHoverRadius * 0.72;
      float hoverRing = smoothstep(rH * 0.78, rH * 0.94, dH) * (1.0 - smoothstep(rH * 0.94, rH * 1.10, dH));
      finalRgb += uUiAccent * hoverRing * uHoverActive * 0.38;
    }

    // Brief highlight flash during Pop-Burst frames
    finalRgb += uUiAccent * (uBurstImpulse * 0.18 * alpha);

    // Discard zero-alpha pixels cleanly so pure solid uBgAccent + geometric chamber ring show cleanly behind
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(finalRgb, alpha);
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

  private videos: HTMLVideoElement[] = [];
  private videoTextures: THREE.VideoTexture[] = [];
  private videoReady: boolean[] = new Array(CHARACTERS.length).fill(false);

  private videoMesh!: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private videoUniforms!: Record<string, THREE.IUniform>;

  // Subtle architectural chamber reticle dial behind cutout on pure accent backdrop
  private dialGroup = new THREE.Group();
  private dialRingMat!: THREE.MeshBasicMaterial;
  private dialTickMat!: THREE.LineBasicMaterial;

  // Pop-Burst 3D Particles + Dual Shockwave Rings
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
    // Prioritize primary character ready state so preloader stays snappy while remaining 3 cache in parallel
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
      transparent: true,
      depthWrite: false,
    });

    this.videoMesh = new THREE.Mesh(geometry, material);
    this.videoMesh.position.set(0, 0, 0);
    this.scene.add(this.videoMesh);
  }

  private createChamberDial(): void {
    // Minimal Screenagers architectural circular radar reticle behind extracted subject on pure solid bg
    const ringGeo = new THREE.RingGeometry(1.78, 1.792, 128);
    this.dialRingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ffffff'),
      transparent: true,
      opacity: 0.12,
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
      const rIn = i % 5 === 0 ? 1.84 : 1.87;
      const rOut = 1.94;
      tickPositions.push(Math.cos(a) * rIn, Math.sin(a) * rIn, -1.2);
      tickPositions.push(Math.cos(a) * rOut, Math.sin(a) * rOut, -1.2);
    }
    const tickGeo = new THREE.BufferGeometry();
    tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickPositions, 3));
    this.dialTickMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#ffffff'),
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
    });
    const ticks = new THREE.LineSegments(tickGeo, this.dialTickMat);
    this.dialGroup.add(ticks);

    this.scene.add(this.dialGroup);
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

    // Fill vertical viewport cleanly on landscape so waist/couch edges anchor seamlessly at bottom: 0
    const videoAspect = 16 / 9;
    let planeH = visibleHeight * 0.99;
    let planeW = planeH * videoAspect;

    if (aspect < 1.15) {
      planeW = visibleWidth * 1.25;
      planeH = planeW / videoAspect;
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

    // Sync active stacked VideoTexture with scroll position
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

    // Architectural Screenagers radar dial behind cutout rotates gently with time + scroll
    this.dialGroup.rotation.z = elapsed * 0.025 + this.smoothScroll * 1.4;
    this.dialTickMat.color.copy(this.uiAccentCurrent);

    // Subtle parallax tightening when directly pressing controller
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

    this.callbacks.onTelemetry?.({
      scrollProgress: this.smoothScroll,
      videoTime: activeVideo ? activeVideo.currentTime : 0,
      videoDuration: duration,
      activeCharacterIndex: this.activeCharIndex,
      hoveredHotspot: this.hoveredHotspot,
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
