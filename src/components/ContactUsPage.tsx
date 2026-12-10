import React, { useEffect, useRef, useState, type FormEvent } from 'react';
import * as THREE from 'three';

interface ContactUsPageProps {
  onBack: () => void;
}

const LIQUID_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const LIQUID_FRAGMENT = /* glsl */ `
  uniform sampler2D uTexFront;
  uniform sampler2D uTexBack;
  uniform sampler2D uTrail;
  uniform vec2 uResolution;
  uniform vec2 uFrontSize;
  uniform vec2 uBackSize;
  uniform float uTime;

  varying vec2 vUv;

  vec2 coverUv(vec2 uv, vec2 texSize, vec2 viewSize) {
    float viewAspect = viewSize.x / max(1.0, viewSize.y);
    float texAspect = texSize.x / max(1.0, texSize.y);
    vec2 scale = vec2(1.0);
    if (viewAspect > texAspect) {
      scale.y = texAspect / viewAspect;
    } else {
      scale.x = viewAspect / texAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  void main() {
    vec2 trailStep = vec2(0.012, 0.018);
    float mC = texture2D(uTrail, vUv).r;
    float mL = texture2D(uTrail, vUv - vec2(trailStep.x, 0.0)).r;
    float mR = texture2D(uTrail, vUv + vec2(trailStep.x, 0.0)).r;
    float mD = texture2D(uTrail, vUv - vec2(0.0, trailStep.y)).r;
    float mU = texture2D(uTrail, vUv + vec2(0.0, trailStep.y)).r;

    // Liquid gradient normal for organic refraction
    vec2 grad = vec2(mR - mL, mU - mD);
    float wobble = sin(vUv.x * 26.0 + uTime * 3.2) * cos(vUv.y * 22.0 - uTime * 2.6) * 0.06;
    float liquidMask = smoothstep(0.18, 0.62, mC + wobble * smoothstep(0.02, 0.25, mC));

    vec2 frontUv = coverUv(vUv - grad * 0.055, uFrontSize, uResolution);
    vec2 backUv = coverUv(vUv + grad * 0.032, uBackSize, uResolution);

    vec3 frontCol = texture2D(uTexFront, frontUv).rgb;
    vec3 backCol = texture2D(uTexBack, backUv).rgb;

    // Subtle chromatic neon rim right along the liquid melt boundary
    float edgeBand = smoothstep(0.06, 0.38, mC) * (1.0 - smoothstep(0.45, 0.85, mC));
    vec3 rimGlow = mix(vec3(0.0, 0.94, 1.0), vec3(1.0, 0.0, 0.35), 0.5 + 0.5 * sin(uTime * 2.5 + vUv.x * 8.0));

    vec3 blended = mix(frontCol, backCol, liquidMask) + rimGlow * edgeBand * 0.42;

    // Subtle left scrim so transparent form stays crisp
    float leftScrim = smoothstep(0.65, 0.0, vUv.x) * 0.28;
    blended *= (1.0 - leftScrim);

    gl_FragColor = vec4(blended, 1.0);
  }
`;

export const ContactUsPage: React.FC<ContactUsPageProps> = ({ onBack }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const canvasMountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);

    const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    // Offscreen fluid trail canvas
    const trailCanvas = document.createElement('canvas');
    trailCanvas.width = 256;
    trailCanvas.height = 144;
    const trailCtx = trailCanvas.getContext('2d')!;
    trailCtx.fillStyle = '#000000';
    trailCtx.fillRect(0, 0, trailCanvas.width, trailCanvas.height);

    const trailTex = new THREE.CanvasTexture(trailCanvas);
    trailTex.minFilter = THREE.LinearFilter;
    trailTex.magFilter = THREE.LinearFilter;

    const loader = new THREE.TextureLoader();
    const uniforms = {
      uTexFront: { value: new THREE.Texture() },
      uTexBack: { value: new THREE.Texture() },
      uTrail: { value: trailTex },
      uResolution: { value: new THREE.Vector2(width, height) },
      uFrontSize: { value: new THREE.Vector2(16, 9) },
      uBackSize: { value: new THREE.Vector2(16, 9) },
      uTime: { value: 0 },
    };

    const frontTex = loader.load('/media/cyberpunk-bg.jpg', (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      const img = tex.image as HTMLImageElement | undefined;
      if (img?.width && img?.height) {
        uniforms.uFrontSize.value.set(img.width, img.height);
      }
    });
    const backTex = loader.load('/media/cyberpunk2-bg.jpg', (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      const img = tex.image as HTMLImageElement | undefined;
      if (img?.width && img?.height) {
        uniforms.uBackSize.value.set(img.width, img.height);
      }
    });
    uniforms.uTexFront.value = frontTex;
    uniforms.uTexBack.value = backTex;

    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      vertexShader: LIQUID_VERTEX,
      fragmentShader: LIQUID_FRAGMENT,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });
    const quad = new THREE.Mesh(geo, mat);
    scene.add(quad);

    let lastPtr: { x: number; y: number } | null = null;
    const stampBrush = (nx: number, ny: number) => {
      const cx = nx * trailCanvas.width;
      const cy = ny * trailCanvas.height;
      const radius = 11;
      const grad = trailCtx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.48)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      trailCtx.fillStyle = grad;
      trailCtx.beginPath();
      trailCtx.arc(cx, cy, radius, 0, Math.PI * 2);
      trailCtx.fill();
    };

    const onPointerMove = (e: PointerEvent) => {
      const nx = e.clientX / Math.max(1, window.innerWidth);
      const ny = e.clientY / Math.max(1, window.innerHeight);
      if (lastPtr) {
        const steps = Math.min(8, Math.max(1, Math.ceil(Math.hypot(nx - lastPtr.x, ny - lastPtr.y) * 45)));
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          stampBrush(lastPtr.x + (nx - lastPtr.x) * t, lastPtr.y + (ny - lastPtr.y) * t);
        }
      } else {
        stampBrush(nx, ny);
      }
      lastPtr = { x: nx, y: ny };
    };

    const onResize = () => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const startTime = performance.now();
    const tick = (now: number) => {
      uniforms.uTime.value = (now - startTime) * 0.001;

      // Gently heal/fade the liquid reveal wake
      trailCtx.globalCompositeOperation = 'source-over';
      trailCtx.fillStyle = 'rgba(0, 0, 0, 0.032)';
      trailCtx.fillRect(0, 0, trailCanvas.width, trailCanvas.height);
      trailTex.needsUpdate = true;

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      window.cancelAnimationFrame(rafId);
      geo.dispose();
      mat.dispose();
      frontTex.dispose();
      backTex.dispose();
      trailTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 70,
        backgroundColor: '#050812',
        backgroundImage: "url('/media/cyberpunk-bg.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center right',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 'clamp(18px, 2.8vw, 34px) clamp(20px, 4vw, 56px)',
        overflowY: 'auto',
        color: '#f4f4f6',
        cursor: 'auto',
      }}
    >
      {/* WebGL Liquid Reveal Canvas (Front: cyberpunk.jpg -> Back: cyberpunk2.jpg) */}
      <div
        ref={canvasMountRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
        }}
      />

      {/* Top Bar */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          flexWrap: 'wrap',
        }}
      >
        <button
          type="button"
          onClick={onBack}
          style={{
            background: 'rgba(10, 14, 26, 0.86)',
            color: '#fcee0a',
            padding: '9px 18px',
            border: '1px solid #fcee0a',
            fontFamily: 'var(--font-tech)',
            fontWeight: 800,
            fontSize: '11px',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            clipPath: 'polygon(0 0, 100% 0, 100% 72%, 92% 100%, 0 100%)',
          }}
        >
          &larr; BACK TO CONTROLLER
        </button>

        <div
          style={{
            padding: '7px 14px',
            background: 'rgba(10, 14, 26, 0.82)',
            border: '1px solid rgba(0, 240, 255, 0.45)',
            fontFamily: 'var(--font-telemetry)',
            fontSize: '10px',
            letterSpacing: '0.18em',
            color: '#00f0ff',
            textTransform: 'uppercase',
          }}
        >
          NIGHT CITY // MOVE CURSOR TO REVEAL
        </div>
      </div>

      {/* Left-Aligned Transparent Cyberpunk Contact Form */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          maxWidth: '580px',
          margin: 'auto 0',
          padding: '16px 0',
        }}
      >
        <div
          style={{
            position: 'relative',
            background: 'rgba(6, 10, 22, 0.12)',
            border: '1px solid rgba(0, 240, 255, 0.45)',
            boxShadow: '0 0 28px rgba(0, 240, 255, 0.12)',
            backdropFilter: 'blur(2px)',
            padding: 'clamp(22px, 3vw, 34px)',
            borderRadius: '14px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '18px',
              paddingBottom: '12px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.15)',
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: 'var(--font-telemetry)',
                  fontSize: '10px',
                  letterSpacing: '0.2em',
                  color: '#fcee0a',
                  textTransform: 'uppercase',
                }}
              >
                ADVITIYA 2026 // DIRECT UPLINK
              </div>
              <h1
                style={{
                  margin: '4px 0 0',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 900,
                  fontSize: 'clamp(26px, 3vw, 36px)',
                  letterSpacing: '0.03em',
                  color: '#ffffff',
                  textTransform: 'uppercase',
                }}
              >
                CONTACT <span style={{ color: '#00f0ff' }}>US</span>
              </h1>
            </div>
            <span
              style={{
                width: '10px',
                height: '10px',
                background: '#ff003c',
                boxShadow: '0 0 12px #ff003c',
              }}
            />
          </div>

          {submitted ? (
            <div
              style={{
                padding: '28px 20px',
                background: 'rgba(0, 240, 255, 0.1)',
                border: '1px solid #00f0ff',
                borderRadius: '10px',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-tech)',
                  fontWeight: 900,
                  fontSize: '16px',
                  color: '#fcee0a',
                  letterSpacing: '0.1em',
                }}
              >
                TRANSMISSION RECEIVED
              </div>
              <p style={{ margin: '10px 0 18px', fontSize: '14px', color: '#f1f5f9' }}>
                Thanks {fullName}! Your message has been logged in the Advitiya terminal.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setFullName('');
                  setEmail('');
                  setSubject('');
                  setMessage('');
                }}
                style={{
                  padding: '10px 20px',
                  background: '#00f0ff',
                  color: '#060913',
                  fontFamily: 'var(--font-tech)',
                  fontWeight: 900,
                  fontSize: '12px',
                  letterSpacing: '0.1em',
                  borderRadius: '8px',
                  cursor: 'pointer',
                }}
              >
                SEND ANOTHER MESSAGE
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div
                className="cp-form-row"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: '14px',
                }}
              >
                <div>
                  <label
                    htmlFor="cp-name"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px',
                      fontSize: '13px',
                      fontWeight: 700,
                      color: '#f1f5f9',
                      marginBottom: '7px',
                      textShadow: '0 1px 4px rgba(0,0,0,0.8)',
                    }}
                  >
                    <span style={{ color: '#00f0ff' }}>&#9787;</span>
                    <span>Full Name</span>
                  </label>
                  <input
                    id="cp-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '8px',
                      background: 'rgba(8, 14, 28, 0.28)',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      color: '#ffffff',
                      fontSize: '13px',
                      outline: 'none',
                    }}
                  />
                </div>

                <div>
                  <label
                    htmlFor="cp-email"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px',
                      fontSize: '13px',
                      fontWeight: 700,
                      color: '#f1f5f9',
                      marginBottom: '7px',
                      textShadow: '0 1px 4px rgba(0,0,0,0.8)',
                    }}
                  >
                    <span style={{ color: '#00f0ff' }}>&#9993;</span>
                    <span>Email Address</span>
                  </label>
                  <input
                    id="cp-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '8px',
                      background: 'rgba(8, 14, 28, 0.28)',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      color: '#ffffff',
                      fontSize: '13px',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="cp-subject"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#f1f5f9',
                    marginBottom: '7px',
                    textShadow: '0 1px 4px rgba(0,0,0,0.8)',
                  }}
                >
                  <span style={{ color: '#00f0ff' }}>&#9998;</span>
                  <span>Subject</span>
                </label>
                <input
                  id="cp-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="What's this about?"
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '8px',
                    background: 'rgba(8, 14, 28, 0.28)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: '#ffffff',
                    fontSize: '13px',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="cp-message"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#f1f5f9',
                    marginBottom: '7px',
                    textShadow: '0 1px 4px rgba(0,0,0,0.8)',
                  }}
                >
                  <span style={{ color: '#00f0ff' }}>&#9993;</span>
                  <span>Message</span>
                </label>
                <textarea
                  id="cp-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us more about your feedback, questions, or suggestions..."
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    background: 'rgba(8, 14, 28, 0.28)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: '#ffffff',
                    fontSize: '13px',
                    resize: 'vertical',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <button
                  type="submit"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '9px',
                    padding: '12px 24px',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, #1d63ff 0%, #00b4ff 100%)',
                    color: '#ffffff',
                    fontWeight: 800,
                    fontSize: '14px',
                    letterSpacing: '0.04em',
                    cursor: 'pointer',
                    boxShadow: '0 6px 22px rgba(29, 99, 255, 0.45)',
                  }}
                >
                  <span>&#10148;</span>
                  <span>Send Message</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Bottom Footer */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          fontFamily: 'var(--font-telemetry)',
          fontSize: '10px',
          letterSpacing: '0.16em',
          color: 'rgba(244, 244, 246, 0.55)',
          textTransform: 'uppercase',
        }}
      >
        ADVITIYA 2026 // CYBERPUNK LIQUID UPLINK
      </div>
    </div>
  );
};
