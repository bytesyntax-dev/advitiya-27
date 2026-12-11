import React, { useEffect, useRef, useState, type FormEvent } from 'react';

interface AccommodationPageProps {
  onBack: () => void;
}

const STAY_PLANS = [
  { id: '01', label: 'One Day', price: '₹200', accent: '#38bdf8' },
  { id: '02', label: 'Two Days', price: '₹400', accent: '#a855f7' },
  { id: '03', label: 'Three Days', price: '₹600', accent: '#22c55e' },
];

const ROOM_FORMS = [
  { id: 'boys-shared', label: 'Boys Shared Room Form', icon: '🛏️' },
  { id: 'boys-common', label: 'Boys Common Room Form', icon: '🏕️' },
  { id: 'girls', label: 'Girls Accommodation Form', icon: '🏡' },
];

const INFO_CARDS = [
  {
    title: 'Check-in & Check-out',
    icon: '🏠',
    text: 'Flexible timings based on event schedule. Early check-in available on request.',
  },
  {
    title: 'Security',
    icon: '🛡️',
    text: '24/7 security personnel and CCTV surveillance for your safety.',
  },
  {
    title: 'Meals',
    icon: '🍽️',
    text: 'Basic meals can be arranged at an additional cost. Please inquire during booking.',
  },
  {
    title: 'Requirements',
    icon: '📋',
    text: 'Valid ID proof and college ID card mandatory at the time of check-in.',
  },
];

function PixelHero({
  facing,
  stride,
  gunAngleDeg,
  muzzleFlash,
}: {
  facing: 'left' | 'right';
  stride: number; // -1, 0, 1
  gunAngleDeg: number;
  muzzleFlash: boolean;
}) {
  const leftLegY = stride === 1 ? 22 : stride === -1 ? 24 : 23;
  const rightLegY = stride === -1 ? 22 : stride === 1 ? 24 : 23;
  const leftLegX = stride === 1 ? 7 : stride === -1 ? 9 : 8;
  const rightLegX = stride === -1 ? 14 : stride === 1 ? 12 : 13;
  const bodyBob = stride !== 0 ? -1 : 0;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <svg
        viewBox="0 0 24 32"
        style={{
          width: '100%',
          height: '100%',
          transform: facing === 'left' ? 'scaleX(-1)' : 'scaleX(1)',
          imageRendering: 'pixelated',
          filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.55))',
        }}
      >
        {/* Head / Cap */}
        <rect x="6" y={2 + bodyBob} width="12" height="3" fill="#ef4444" />
        <rect x="14" y={4 + bodyBob} width="6" height="2" fill="#dc2626" />
        {/* Face & Visor */}
        <rect x="7" y={5 + bodyBob} width="10" height="7" fill="#fed7aa" />
        <rect x="12" y={6 + bodyBob} width="5" height="3" fill="#38bdf8" />
        <rect x="14" y={7 + bodyBob} width="2" height="1" fill="#ffffff" />
        {/* Jacket / Torso */}
        <rect x="6" y={12 + bodyBob} width="12" height="10" fill="#1e293b" />
        <rect x="9" y={12 + bodyBob} width="6" height="9" fill="#0ea5e9" />
        <rect x="6" y={19 + bodyBob} width="12" height="2" fill="#facc15" />
        {/* Animated Left & Right Legs + Boots */}
        <rect x={leftLegX} y={leftLegY} width="4" height="5" fill="#0f172a" />
        <rect x={leftLegX - 1} y={leftLegY + 4} width="5" height="3" fill="#f59e0b" />
        <rect x={rightLegX} y={rightLegY} width="4" height="5" fill="#0f172a" />
        <rect x={rightLegX} y={rightLegY + 4} width="5" height="3" fill="#f59e0b" />
      </svg>

      {/* Aimable Pixel Mini-Gun Mounted at Hero's Hands */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '48%',
          width: '68%',
          height: '24%',
          transformOrigin: '14% 50%',
          transform: `translate(-14%, -50%) rotate(${gunAngleDeg}deg)`,
          pointerEvents: 'none',
        }}
      >
        <svg viewBox="0 0 28 10" style={{ width: '100%', height: '100%', imageRendering: 'pixelated' }}>
          <rect x="0" y="3" width="10" height="5" fill="#334155" />
          <rect x="2" y="2" width="6" height="2" fill="#facc15" />
          <rect x="10" y="2" width="14" height="2" fill="#94a3b8" />
          <rect x="10" y="5" width="14" height="2" fill="#64748b" />
          <rect x="22" y="2" width="3" height="5" fill="#38bdf8" />
          {muzzleFlash ? (
            <>
              <rect x="24" y="1" width="4" height="7" fill="#fef08a" />
              <rect x="25" y="3" width="3" height="3" fill="#f97316" />
            </>
          ) : null}
        </svg>
      </div>
    </div>
  );
}

function PixelBird({ wingUp, accent }: { wingUp: boolean; accent: string }) {
  return (
    <svg
      viewBox="0 0 24 18"
      style={{
        width: '44px',
        height: '33px',
        imageRendering: 'pixelated',
        filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.5))',
      }}
    >
      <rect x="7" y={wingUp ? 1 : 9} width="8" height="4" fill={accent} />
      <rect x="5" y="6" width="12" height="7" fill="#f8fafc" />
      <rect x="6" y="7" width="10" height="5" fill={accent} />
      <rect x="2" y="7" width="4" height="3" fill="#1e293b" />
      <rect x="14" y="7" width="2" height="2" fill="#0f172a" />
      <rect x="17" y="8" width="5" height="3" fill="#facc15" />
    </svg>
  );
}

export const AccommodationPage: React.FC<AccommodationPageProps> = ({ onBack }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  const [videoReady, setVideoReady] = useState(false);
  const [wallSide, setWallSide] = useState<'left' | 'right'>('left');
  const [scrollNorm, setScrollNorm] = useState(0);
  const targetNormRef = useRef(0);
  const smoothNormRef = useRef(0);

  const [hoveredPc, setHoveredPc] = useState<'pc1' | 'pc2' | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalFocus, setModalFocus] = useState<'pc1' | 'pc2'>('pc1');

  const stageRef = useRef<HTMLDivElement>(null);

  // Mini-Gun + Flying Folder Birds State inside Monitor
  const [heroX, setHeroX] = useState(26); // % from left
  const [heroFacing, setHeroFacing] = useState<'left' | 'right'>('right');
  const [heroStride, setHeroStride] = useState(0);
  const [aimPct, setAimPct] = useState<{ x: number; y: number }>({ x: 55, y: 34 });
  const [muzzleFlash, setMuzzleFlash] = useState(false);
  const [bullets, setBullets] = useState<
    Array<{ id: number; x: number; y: number; px: number; py: number; vx: number; vy: number; targetBirdId?: string }>
  >([]);
  const [birds, setBirds] = useState<
    Array<{ id: string; label: string; icon: string; accent: string; x: number; y: number; vx: number; phase: number }>
  >([]);
  const [wingUp, setWingUp] = useState(true);

  const [pc1Folder, setPc1Folder] = useState<'plans' | 'info' | null>(null);
  const [pc2Folder, setPc2Folder] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState('02');
  const [guestName, setGuestName] = useState('');
  const [guestCollege, setGuestCollege] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const heroStateRef = useRef({ x: 26, strideTick: 0 });
  const bulletsRef = useRef<
    Array<{ id: number; x: number; y: number; px: number; py: number; vx: number; vy: number; targetBirdId?: string }>
  >([]);
  const bulletIdRef = useRef(1);
  const modalFocusRef = useRef(modalFocus);
  modalFocusRef.current = modalFocus;
  const birdsRef = useRef<
    Array<{ id: string; label: string; icon: string; accent: string; x: number; y: number; vx: number; phase: number }>
  >([]);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const modalOpenRef = useRef(false);
  modalOpenRef.current = modalOpen;

  const initBirdsForPc = (pc: 'pc1' | 'pc2') => {
    const initial =
      pc === 'pc1'
        ? [
            { id: 'plans', label: 'Plans', icon: '📁', accent: '#38bdf8', x: 30, y: 28, vx: 13, phase: 0.4 },
            { id: 'info', label: 'Information', icon: '📂', accent: '#c084fc', x: 68, y: 40, vx: -12, phase: 2.1 },
          ]
        : [
            { id: 'boys-shared', label: 'Boys Shared Room Form', icon: '🛏️', accent: '#38bdf8', x: 24, y: 25, vx: 14, phase: 0.2 },
            { id: 'boys-common', label: 'Boys Common Room Form', icon: '🏕️', accent: '#a855f7', x: 54, y: 38, vx: -13, phase: 1.8 },
            { id: 'girls', label: 'Girls Accommodation Form', icon: '🏡', accent: '#f472b6', x: 76, y: 29, vx: 11, phase: 3.4 },
          ];
    birdsRef.current = initial;
    setBirds(initial);
  };

  const openPcModal = (pc: 'pc1' | 'pc2') => {
    setModalFocus(pc);
    setPc1Folder(null);
    setPc2Folder(null);
    setSubmitted(false);
    heroStateRef.current = { x: 26, strideTick: 0 };
    setHeroX(26);
    setHeroFacing('right');
    setHeroStride(0);
    bulletsRef.current = [];
    setBullets([]);
    initBirdsForPc(pc);
    setModalOpen(true);
  };

  const getBarrelPos = (hx: number, tx: number, ty: number) => {
    const ang = Math.atan2(ty - 74, tx - hx);
    return {
      x: hx + Math.cos(ang) * 4.4,
      y: 74 + Math.sin(ang) * 6.5,
      ang,
    };
  };

  const fireAtTarget = (targetX: number, targetY: number, directBirdId?: string) => {
    const { x: bx, y: by, ang } = getBarrelPos(heroStateRef.current.x, targetX, targetY);
    setHeroFacing(targetX >= heroStateRef.current.x ? 'right' : 'left');
    setMuzzleFlash(true);
    window.setTimeout(() => setMuzzleFlash(false), 110);

    const speed = 155;
    const newBullet = {
      id: bulletIdRef.current++,
      x: bx,
      y: by,
      px: bx,
      py: by,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      targetBirdId: directBirdId,
    };
    bulletsRef.current = [...bulletsRef.current, newBullet];
    setBullets(bulletsRef.current);
  };

  const handleBookingSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestPhone.trim()) return;
    setSubmitted(true);
  };

  const activePlanObj = STAY_PLANS.find((p) => p.id === selectedPlan) ?? STAY_PLANS[1];

  const goToWall = (side: 'left' | 'right') => {
    setWallSide(side);
    targetNormRef.current = side === 'right' ? 1 : 0;
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pc1Folder) setPc1Folder(null);
        else if (pc2Folder) setPc2Folder(null);
        else if (modalOpenRef.current) setModalOpen(false);
        return;
      }
      if (modalOpenRef.current) {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
      } else {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          goToWall('right');
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          goToWall('left');
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [pc1Folder, pc2Folder]);

  // Mini-Game Loop: Character Leg Stride + Flying Folder Birds
  useEffect(() => {
    if (!modalOpen || pc1Folder || pc2Folder) return;
    let rafId = 0;
    let last = performance.now();
    let wingTimer = 0;

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const st = heroStateRef.current;

      const moveDir = (keysRef.current.right ? 1 : 0) - (keysRef.current.left ? 1 : 0);
      if (moveDir !== 0) {
        st.x = Math.max(11, Math.min(89, st.x + moveDir * 32 * dt));
        setHeroFacing(moveDir > 0 ? 'right' : 'left');
        st.strideTick += dt * 11;
        setHeroStride(Math.floor(st.strideTick) % 2 === 0 ? 1 : -1);
      } else {
        setHeroStride(0);
      }
      setHeroX(st.x);

      wingTimer += dt;
      if (wingTimer >= 0.18) {
        wingTimer = 0;
        setWingUp((w) => !w);
      }

      const t = now * 0.0022;
      birdsRef.current = birdsRef.current.map((b) => {
        let nx = b.x + b.vx * dt;
        let nvx = b.vx;
        if (nx < 15) {
          nx = 15;
          nvx = Math.abs(nvx);
        } else if (nx > 85) {
          nx = 85;
          nvx = -Math.abs(nvx);
        }
        const ny = Math.max(18, Math.min(50, b.y + Math.sin(t + b.phase) * 14 * dt));
        return { ...b, x: nx, y: ny, vx: nvx };
      });
      setBirds([...birdsRef.current]);

      // Advance visible flying bullets & detect bird hits
      if (bulletsRef.current.length > 0) {
        let hitFolderId: string | null = null;
        const surviving: typeof bulletsRef.current = [];
        for (const bul of bulletsRef.current) {
          const nx = bul.x + bul.vx * dt;
          const ny = bul.y + bul.vy * dt;
          if (nx < -5 || nx > 105 || ny < -5 || ny > 105) continue;

          const matched = birdsRef.current.find(
            (b) =>
              (bul.targetBirdId ? b.id === bul.targetBirdId : true) &&
              Math.hypot(b.x - nx, b.y - ny) <= 8.5
          );
          if (matched) {
            hitFolderId = matched.id;
            break;
          }
          surviving.push({ ...bul, px: bul.x, py: bul.y, x: nx, y: ny });
        }

        if (hitFolderId) {
          bulletsRef.current = [];
          setBullets([]);
          if (modalFocusRef.current === 'pc1') {
            setPc1Folder(hitFolderId as 'plans' | 'info');
          } else {
            setPc2Folder(hitFolderId);
            setSubmitted(false);
          }
        } else {
          bulletsRef.current = surviving;
          setBullets(surviving);
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      keysRef.current = { left: false, right: false };
    };
  }, [modalOpen, pc1Folder, pc2Folder]);

  // Smooth rotating video transition between Left Wall (0) and Right Wall (1)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let disposed = false;
    let blobUrl: string | null = null;
    let rafId = 0;
    let lastTime = performance.now();

    const syncFromVideo = () => {
      if (disposed || !Number.isFinite(video.duration) || video.duration <= 0) return;
      const maxDur = Math.max(0.05, video.duration - 0.04);
      const actualNorm = Math.max(0, Math.min(1, video.currentTime / maxDur));
      setScrollNorm(actualNorm);
    };

    const onLoaded = () => {
      if (disposed) return;
      setVideoReady(true);
      void video
        .play()
        .then(() => {
          video.pause();
          video.currentTime = 0.01;
          syncFromVideo();
        })
        .catch(() => {
          video.currentTime = 0.01;
          syncFromVideo();
        });
    };

    video.addEventListener('loadeddata', onLoaded);
    video.addEventListener('seeked', syncFromVideo);

    void (async () => {
      try {
        const resp = await fetch('/media/accommodation-room.mp4');
        if (!resp.ok || disposed) return;
        const blob = await resp.blob();
        if (disposed) return;
        blobUrl = URL.createObjectURL(blob);
        video.src = blobUrl;
        video.load();
      } catch {
        if (!disposed) {
          video.src = '/media/accommodation-room.mp4';
          video.load();
        }
      }
    })();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const prev = smoothNormRef.current;
      const target = targetNormRef.current;
      const diff = target - prev;

      if (Math.abs(diff) > 0.0005) {
        // Snappy ~0.75s room rotation; hotspot box tracks actual video.currentTime 1:1
        const maxStep = dt * 1.35;
        const step = Math.abs(diff) <= maxStep ? diff : Math.sign(diff) * maxStep;
        smoothNormRef.current = Math.max(0, Math.min(1, prev + step));
      }

      if (video.readyState >= 2 && Number.isFinite(video.duration) && video.duration > 0) {
        const maxDur = Math.max(0.05, video.duration - 0.04);
        const desired = Math.max(0.01, Math.min(maxDur, smoothNormRef.current * maxDur));
        if (!video.seeking && Math.abs(video.currentTime - desired) > 0.008) {
          video.currentTime = desired;
        }
        if (!video.seeking) {
          syncFromVideo();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      video.removeEventListener('loadeddata', onLoaded);
      video.removeEventListener('seeked', syncFromVideo);
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, []);

  return (
    <div
      onWheel={(e) => {
        if (modalOpen) return;
        const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        if (delta > 6) goToWall('right');
        else if (delta < -6) goToWall('left');
      }}
      onTouchStart={(e) => {
        if (modalOpen) return;
        const t = e.touches[0];
        if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
      }}
      onTouchMove={(e) => {
        if (modalOpen || !touchStartRef.current) return;
        const t = e.touches[0];
        if (!t) return;
        const dx = touchStartRef.current.x - t.clientX;
        const dy = touchStartRef.current.y - t.clientY;
        const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
        if (delta > 24) {
          goToWall('right');
          touchStartRef.current = null;
        } else if (delta < -24) {
          goToWall('left');
          touchStartRef.current = null;
        }
      }}
      onTouchEnd={() => {
        touchStartRef.current = null;
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 70,
        backgroundColor: '#070b14',
        overflow: 'hidden',
        color: '#f8fafc',
        cursor: 'auto',
      }}
    >
      {/* 16:9 Locked Rotating Room Video Stage */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          width: 'max(100vw, 177.78vh)',
          height: 'max(100vh, 56.25vw)',
          zIndex: 1,
        }}
      >
        <video
          ref={videoRef}
          muted
          playsInline
          preload="auto"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'fill',
            display: 'block',
            pointerEvents: 'none',
          }}
        />

        {/* PC 01 Hotspot (Cyan Dual-Monitor Setup on Left Wall) */}
        {scrollNorm < 0.36 ? (
          <button
            type="button"
            onClick={() => openPcModal('pc1')}
            onMouseEnter={() => setHoveredPc('pc1')}
            onMouseLeave={() => setHoveredPc(null)}
            aria-label="Open PC 01 Stay Plans & Booking"
            style={{
              position: 'absolute',
              left: `${51.5 - scrollNorm * 185}%`,
              top: '43%',
              width: '26%',
              height: '18%',
              background:
                hoveredPc === 'pc1'
                  ? 'rgba(56, 189, 248, 0.14)'
                  : 'rgba(56, 189, 248, 0.03)',
              border:
                hoveredPc === 'pc1'
                  ? '2px solid rgba(56, 189, 248, 0.9)'
                  : '1px solid rgba(56, 189, 248, 0.35)',
              borderRadius: '10px',
              cursor: 'pointer',
              transition: 'background 0.2s ease, border-color 0.2s ease',
            }}
          >
            <span
              style={{
                position: 'absolute',
                bottom: '108%',
                left: '50%',
                transform: 'translateX(-50%)',
                whiteSpace: 'nowrap',
                padding: '6px 12px',
                borderRadius: '999px',
                background: hoveredPc === 'pc1' ? '#0284c7' : 'rgba(7, 11, 20, 0.9)',
                border: '1.5px solid #38bdf8',
                color: '#ffffff',
                fontFamily: 'var(--font-tech)',
                fontWeight: 900,
                fontSize: '10.5px',
                letterSpacing: '0.08em',
              }}
            >
              CLICK PC 01 &rarr; PLANS &amp; INFORMATION
            </span>
          </button>
        ) : null}

        {/* PC 02 Hotspot (Violet Dual-Monitor Setup on Right Wall) */}
        {scrollNorm > 0.36 ? (
          <button
            type="button"
            onClick={() => openPcModal('pc2')}
            onMouseEnter={() => setHoveredPc('pc2')}
            onMouseLeave={() => setHoveredPc(null)}
            aria-label="Open PC 02 Rules, Meals & Info"
            style={{
              position: 'absolute',
              left: `${(1 - scrollNorm) * 116}%`,
              top: '43%',
              width: '26%',
              height: '18%',
              background:
                hoveredPc === 'pc2'
                  ? 'rgba(168, 85, 247, 0.14)'
                  : 'rgba(168, 85, 247, 0.03)',
              border:
                hoveredPc === 'pc2'
                  ? '2px solid rgba(168, 85, 247, 0.9)'
                  : '1px solid rgba(168, 85, 247, 0.35)',
              borderRadius: '10px',
              cursor: 'pointer',
              transition: 'background 0.2s ease, border-color 0.2s ease',
            }}
          >
            <span
              style={{
                position: 'absolute',
                bottom: '108%',
                left: '50%',
                transform: 'translateX(-50%)',
                whiteSpace: 'nowrap',
                padding: '6px 12px',
                borderRadius: '999px',
                background: hoveredPc === 'pc2' ? '#7e22ce' : 'rgba(7, 11, 20, 0.9)',
                border: '1.5px solid #a855f7',
                color: '#ffffff',
                fontFamily: 'var(--font-tech)',
                fontWeight: 900,
                fontSize: '10.5px',
                letterSpacing: '0.08em',
              }}
            >
              CLICK PC 02 &rarr; REGISTRATION FORMS
            </span>
          </button>
        ) : null}
      </div>

      {/* Subtle Loading Overlay */}
      {!videoReady ? (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 15,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(7, 11, 20, 0.85)',
            pointerEvents: 'none',
            fontFamily: 'var(--font-telemetry)',
            fontSize: '11px',
            letterSpacing: '0.2em',
            color: '#38bdf8',
          }}
        >
          LOADING ACCOMMODATION ROOM...
        </div>
      ) : null}

      {/* Top Bar */}
      <div
        style={{
          position: 'fixed',
          top: '18px',
          left: '24px',
          right: '24px',
          zIndex: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
          pointerEvents: 'none',
        }}
      >
        <button
          type="button"
          onClick={onBack}
          style={{
            pointerEvents: 'auto',
            background: 'rgba(12, 18, 30, 0.88)',
            color: '#f8fafc',
            padding: '10px 18px',
            borderRadius: '10px',
            border: '1px solid rgba(56, 189, 248, 0.45)',
            fontFamily: 'var(--font-tech)',
            fontWeight: 800,
            fontSize: '11px',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            backdropFilter: 'blur(8px)',
          }}
        >
          &larr; BACK TO CONTROLLER
        </button>

        <div
          style={{
            padding: '8px 16px',
            borderRadius: '999px',
            background: 'rgba(12, 18, 30, 0.85)',
            border: '1px solid rgba(168, 85, 247, 0.45)',
            fontFamily: 'var(--font-telemetry)',
            fontSize: '10px',
            letterSpacing: '0.16em',
            color: '#e2e8f0',
            backdropFilter: 'blur(8px)',
          }}
        >
          SCROLL TO ROTATE ROOM &bull; CLICK EITHER PC FOR DETAILS
        </div>
      </div>

      {/* Bottom Contextual Scroll Prompt */}
      <div
        style={{
          position: 'fixed',
          bottom: '22px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 20,
          padding: '10px 22px',
          borderRadius: '999px',
          background: 'rgba(10, 15, 26, 0.88)',
          border: `1.5px solid ${wallSide === 'left' ? 'rgba(56, 189, 248, 0.55)' : 'rgba(168, 85, 247, 0.55)'}`,
          backdropFilter: 'blur(10px)',
          fontFamily: 'var(--font-telemetry)',
          fontSize: '11px',
          fontWeight: 800,
          letterSpacing: '0.14em',
          color: wallSide === 'left' ? '#93c5fd' : '#d8b4fe',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
        }}
      >
        {wallSide === 'left'
          ? 'SCROLL TO MOVE TO PC 02 (REGISTRATION FORMS) \u2192'
          : '\u2190 SCROLL TO MOVE TO PC 01 (PLANS & INFO)'}
      </div>

      {/* Interactive Mario.jpg Mini-Game Monitor (Opened by Clicking PC 01 or PC 02) */}
      {modalOpen ? (
        <div
          onClick={() => setModalOpen(false)}
          onWheel={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            background: 'rgba(4, 8, 18, 0.86)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'clamp(10px, 2vw, 24px)',
          }}
        >
          <div
            ref={stageRef}
            onClick={(e) => {
              e.stopPropagation();
              if (pc1Folder || pc2Folder || !stageRef.current) return;
              const rect = stageRef.current.getBoundingClientRect();
              const px = ((e.clientX - rect.left) / rect.width) * 100;
              const py = ((e.clientY - rect.top) / rect.height) * 100;
              fireAtTarget(px, py);
            }}
            onMouseMove={(e) => {
              if (pc1Folder || pc2Folder || !stageRef.current) return;
              const rect = stageRef.current.getBoundingClientRect();
              const px = ((e.clientX - rect.left) / rect.width) * 100;
              const py = ((e.clientY - rect.top) / rect.height) * 100;
              setAimPct({ x: px, y: py });
              setHeroFacing(px >= heroStateRef.current.x ? 'right' : 'left');
            }}
            onWheel={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '940px',
              aspectRatio: '3 / 2',
              maxHeight: '86vh',
              borderRadius: '18px',
              border: '8px solid #0b1120',
              outline: `2px solid ${modalFocus === 'pc1' ? 'rgba(56, 189, 248, 0.6)' : 'rgba(168, 85, 247, 0.6)'}`,
              boxShadow: '0 30px 90px rgba(0, 0, 0, 0.88)',
              overflow: 'hidden',
              backgroundImage: "url('/media/mario.jpg')",
              backgroundSize: '100% 100%',
              backgroundPosition: 'center',
              userSelect: 'none',
              cursor: !pc1Folder && !pc2Folder ? 'crosshair' : 'auto',
            }}
          >
            {/* Top-Right Close Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setModalOpen(false);
              }}
              aria-label="Close Monitor"
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                zIndex: 30,
                width: '34px',
                height: '34px',
                borderRadius: '999px',
                background: 'rgba(5, 9, 18, 0.88)',
                border: '1.5px solid rgba(255, 255, 255, 0.5)',
                color: '#ffffff',
                fontSize: '18px',
                fontWeight: 900,
                cursor: 'pointer',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              &times;
            </button>

            {/* Instruction Pill */}
            {!pc1Folder && !pc2Folder ? (
              <div
                style={{
                  position: 'absolute',
                  top: '9%',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  zIndex: 15,
                  padding: '7px 16px',
                  borderRadius: '999px',
                  background: 'rgba(5, 9, 18, 0.86)',
                  border: '1.5px solid #facc15',
                  color: '#fef08a',
                  fontFamily: 'var(--font-tech)',
                  fontWeight: 900,
                  fontSize: 'clamp(10px, 1vw, 12px)',
                  letterSpacing: '0.08em',
                  whiteSpace: 'nowrap',
                  pointerEvents: 'none',
                }}
              >
                AIM &amp; SHOOT ANY FOLDER BIRD TO OPEN IT!
              </div>
            ) : null}

            {/* Flying Folder Birds in the Sky */}
            {!pc1Folder && !pc2Folder
              ? birds.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      fireAtTarget(b.x, b.y, b.id);
                    }}
                    style={{
                      position: 'absolute',
                      left: `${b.x}%`,
                      top: `${b.y}%`,
                      transform: 'translate(-50%, -50%)',
                      zIndex: 18,
                      background: 'transparent',
                      border: 'none',
                      padding: 0,
                      cursor: 'crosshair',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <div style={{ transform: b.vx < 0 ? 'scaleX(-1)' : 'scaleX(1)' }}>
                      <PixelBird wingUp={wingUp} accent={b.accent} />
                    </div>
                    <span
                      style={{
                        padding: '4px 10px',
                        borderRadius: '999px',
                        background: 'rgba(5, 9, 18, 0.9)',
                        border: `1.5px solid ${b.accent}`,
                        color: '#ffffff',
                        fontFamily: 'var(--font-tech)',
                        fontWeight: 900,
                        fontSize: '10.5px',
                        whiteSpace: 'nowrap',
                        boxShadow: `0 4px 14px ${b.accent}44`,
                      }}
                    >
                      {b.icon} {b.label}
                    </span>
                  </button>
                ))
              : null}

            {/* Dotted Aim Trajectory Line + Visible Flying Bullets */}
            {!pc1Folder && !pc2Folder ? (
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  zIndex: 16,
                  pointerEvents: 'none',
                }}
              >
                {(() => {
                  const barrel = getBarrelPos(heroX, aimPct.x, aimPct.y);
                  return (
                    <>
                      <line
                        x1={barrel.x}
                        y1={barrel.y}
                        x2={aimPct.x}
                        y2={aimPct.y}
                        stroke="rgba(250, 204, 21, 0.78)"
                        strokeWidth="0.45"
                        strokeDasharray="1.4 1.6"
                        strokeLinecap="round"
                      />
                      <circle
                        cx={aimPct.x}
                        cy={aimPct.y}
                        r="1.35"
                        fill="none"
                        stroke="#fde047"
                        strokeWidth="0.4"
                      />
                      <circle cx={aimPct.x} cy={aimPct.y} r="0.42" fill="#ef4444" />
                    </>
                  );
                })()}

                {bullets.map((bul) => (
                  <g key={bul.id}>
                    <line
                      x1={bul.px}
                      y1={bul.py}
                      x2={bul.x}
                      y2={bul.y}
                      stroke="#f97316"
                      strokeWidth="0.95"
                      strokeLinecap="round"
                    />
                    <circle cx={bul.x} cy={bul.y} r="0.85" fill="#fef08a" />
                  </g>
                ))}
              </svg>
            ) : null}

            {/* Animated Pixel Shooter Hero on Grass */}
            {!pc1Folder && !pc2Folder ? (
              <div
                style={{
                  position: 'absolute',
                  left: `${heroX}%`,
                  bottom: '16.5%',
                  width: '7.4%',
                  height: '14.5%',
                  transform: 'translateX(-50%)',
                  zIndex: 14,
                  pointerEvents: 'none',
                }}
              >
                <PixelHero
                  facing={heroFacing}
                  stride={heroStride}
                  gunAngleDeg={
                    (Math.atan2(aimPct.y - 74, aimPct.x - heroX) * 180) / Math.PI
                  }
                  muzzleFlash={muzzleFlash}
                />
              </div>
            ) : null}

            {/* Left / Right Walk Controls */}
            {!pc1Folder && !pc2Folder ? (
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  position: 'absolute',
                  bottom: '16px',
                  left: '24px',
                  zIndex: 25,
                  display: 'flex',
                  gap: '10px',
                }}
              >
                <button
                  type="button"
                  onPointerDown={() => {
                    keysRef.current.left = true;
                  }}
                  onPointerUp={() => {
                    keysRef.current.left = false;
                  }}
                  onPointerLeave={() => {
                    keysRef.current.left = false;
                  }}
                  style={{
                    padding: '9px 16px',
                    borderRadius: '10px',
                    background: 'rgba(5, 9, 18, 0.9)',
                    border: '2px solid #38bdf8',
                    color: '#ffffff',
                    fontFamily: 'var(--font-tech)',
                    fontWeight: 900,
                    fontSize: '11.5px',
                    cursor: 'pointer',
                  }}
                >
                  &#9664; LEFT
                </button>
                <button
                  type="button"
                  onPointerDown={() => {
                    keysRef.current.right = true;
                  }}
                  onPointerUp={() => {
                    keysRef.current.right = false;
                  }}
                  onPointerLeave={() => {
                    keysRef.current.right = false;
                  }}
                  style={{
                    padding: '9px 16px',
                    borderRadius: '10px',
                    background: 'rgba(5, 9, 18, 0.9)',
                    border: '2px solid #38bdf8',
                    color: '#ffffff',
                    fontFamily: 'var(--font-tech)',
                    fontWeight: 900,
                    fontSize: '11.5px',
                    cursor: 'pointer',
                  }}
                >
                  RIGHT &#9654;
                </button>
              </div>
            ) : null}

            {/* Bottom-Right Cross-PC Hint Inside Every PC Screen */}
            <div
              onClick={(e) => {
                e.stopPropagation();
                const otherPc = modalFocus === 'pc1' ? 'pc2' : 'pc1';
                setModalOpen(false);
                goToWall(otherPc === 'pc1' ? 'left' : 'right');
              }}
              style={{
                position: 'absolute',
                bottom: '16px',
                right: '24px',
                zIndex: 30,
                padding: '8px 14px',
                borderRadius: '999px',
                background: 'rgba(5, 9, 18, 0.9)',
                border: `1.5px solid ${modalFocus === 'pc1' ? '#a855f7' : '#38bdf8'}`,
                color: modalFocus === 'pc1' ? '#d8b4fe' : '#93c5fd',
                fontFamily: 'var(--font-telemetry)',
                fontWeight: 800,
                fontSize: '10.5px',
                letterSpacing: '0.1em',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {modalFocus === 'pc1'
                ? 'FOR REGISTRATION FORMS \u2192 MOVE TO PC 02'
                : 'FOR PLANS & INFO \u2192 MOVE TO PC 01'}
            </div>

            {/* Opened Folder Overlay Inside Monitor */}
            {pc1Folder || pc2Folder ? (
              <div
                className="mc-modal-scroll"
                style={{
                  position: 'absolute',
                  inset: '46px 46px 46px 46px',
                  zIndex: 28,
                  borderRadius: '14px',
                  background: 'rgba(7, 12, 26, 0.94)',
                  border: '1.5px solid rgba(96, 165, 250, 0.55)',
                  padding: '22px 26px',
                  overflowY: 'auto',
                  color: '#f8fafc',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setPc1Folder(null);
                      setPc2Folder(null);
                      setSubmitted(false);
                    }}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '8px',
                      background: 'rgba(255, 255, 255, 0.1)',
                      border: '1px solid rgba(148, 163, 184, 0.4)',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '11.5px',
                      cursor: 'pointer',
                    }}
                  >
                    &larr; BACK TO GAME
                  </button>
                </div>

                {pc1Folder === 'plans' ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '14px' }}>
                    {STAY_PLANS.map((plan) => (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => setSelectedPlan(plan.id)}
                        style={{
                          textAlign: 'left',
                          padding: '18px',
                          borderRadius: '14px',
                          background: selectedPlan === plan.id ? 'rgba(30, 41, 59, 0.9)' : 'rgba(15, 23, 42, 0.65)',
                          border: `2px solid ${selectedPlan === plan.id ? plan.accent : 'rgba(148, 163, 184, 0.25)'}`,
                          color: '#ffffff',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ fontSize: '26px', fontWeight: 900, color: '#a855f7' }}>{plan.id}</div>
                        <div style={{ marginTop: '8px', fontWeight: 800, color: '#93c5fd' }}>{plan.label}</div>
                        <div style={{ marginTop: '4px', fontSize: '24px', fontWeight: 900 }}>{plan.price}</div>
                      </button>
                    ))}
                  </div>
                ) : null}

                {pc1Folder === 'info' ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '14px' }}>
                    {INFO_CARDS.map((card) => (
                      <div
                        key={card.title}
                        style={{
                          padding: '16px',
                          borderRadius: '14px',
                          background: 'rgba(15, 23, 42, 0.72)',
                          border: '1px solid rgba(148, 163, 184, 0.25)',
                        }}
                      >
                        <div style={{ fontSize: '22px' }}>{card.icon}</div>
                        <h3 style={{ margin: '6px 0', fontSize: '15px', color: '#60a5fa' }}>{card.title}</h3>
                        <p style={{ margin: 0, fontSize: '13px', color: '#cbd5e1', lineHeight: 1.5 }}>{card.text}</p>
                      </div>
                    ))}
                  </div>
                ) : null}

                {pc2Folder ? (
                  <div>
                    <h3 style={{ margin: '0 0 14px', fontSize: '20px', fontWeight: 900 }}>
                      {ROOM_FORMS.find((f) => f.id === pc2Folder)?.icon}{' '}
                      {ROOM_FORMS.find((f) => f.id === pc2Folder)?.label} &mdash; {activePlanObj.label} ({activePlanObj.price})
                    </h3>
                    {submitted ? (
                      <div style={{ padding: '16px', borderRadius: '10px', background: 'rgba(34, 197, 94, 0.16)', border: '1px solid #4ade80' }}>
                        Request received for <strong>{guestName}</strong> ({activePlanObj.label} — {activePlanObj.price})!
                      </div>
                    ) : (
                      <form onSubmit={handleBookingSubmit} style={{ display: 'grid', gap: '10px' }}>
                        <input
                          type="text"
                          required
                          placeholder="Full Name"
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          style={{ padding: '10px 14px', borderRadius: '8px', background: '#020617', border: '1px solid #475569', color: '#fff' }}
                        />
                        <input
                          type="text"
                          required
                          placeholder="College Name"
                          value={guestCollege}
                          onChange={(e) => setGuestCollege(e.target.value)}
                          style={{ padding: '10px 14px', borderRadius: '8px', background: '#020617', border: '1px solid #475569', color: '#fff' }}
                        />
                        <input
                          type="tel"
                          required
                          placeholder="Phone Number"
                          value={guestPhone}
                          onChange={(e) => setGuestPhone(e.target.value)}
                          style={{ padding: '10px 14px', borderRadius: '8px', background: '#020617', border: '1px solid #475569', color: '#fff' }}
                        />
                        <button
                          type="submit"
                          style={{
                            padding: '11px 18px',
                            borderRadius: '999px',
                            background: 'linear-gradient(90deg, #3b82f6 0%, #9333ea 100%)',
                            color: '#fff',
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          Submit Registration ({activePlanObj.price})
                        </button>
                      </form>
                    )}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
};
