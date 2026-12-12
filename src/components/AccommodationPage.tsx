import React, { useEffect, useRef, useState, type FormEvent } from 'react';

interface AccommodationPageProps {
  onBack: () => void;
}

const STAY_PLANS = [
  { id: '01', label: 'ONE DAY', price: '₹200', sub: 'per person', accent: '#38bdf8' },
  { id: '02', label: 'TWO DAYS', price: '₹400', sub: 'per person', accent: '#facc15' },
  { id: '03', label: 'THREE DAYS', price: '₹600', sub: 'per person', accent: '#4ade80' },
];

const ROOM_FORMS = [
  { id: 'boys-shared', label: 'Boys Shared Room Form', icon: '🛏️' },
  { id: 'boys-common', label: 'Boys Common Room Form', icon: '🏕️' },
  { id: 'girls', label: 'Girls Accommodation Form', icon: '🏡' },
];

const INFO_ITEMS = [
  { title: 'Check-in & Out', icon: '🏠', text: 'Flexible timings per event schedule' },
  { title: '24/7 Security', icon: '🛡️', text: 'CCTV & hostel guards round the clock' },
  { title: 'Meals', icon: '🍽️', text: 'Available at minimal additional cost' },
  { title: 'ID Mandatory', icon: '📋', text: 'College ID & valid Govt ID required' },
];

const MINECRAFT_PAN_ANCHORS: ReadonlyArray<readonly [angle: number, timeSec: number]> = [
  [0.0, 0.6],
  [0.025, 1.5],
  [0.073, 2.5],
  [0.115, 3.0],
  [0.23, 4.0],
  [0.386, 5.0],
  [0.484, 5.5],
  [0.599, 6.0],
  [0.805, 7.0],
  [0.976, 8.0],
  [1.0, 8.6],
];

function angleToVideoTime(angle: number, duration: number): number {
  const scale = duration / 10;
  const clamped = Math.max(0, Math.min(1, angle));
  for (let i = 1; i < MINECRAFT_PAN_ANCHORS.length; i++) {
    const [a0, t0] = MINECRAFT_PAN_ANCHORS[i - 1];
    const [a1, t1] = MINECRAFT_PAN_ANCHORS[i];
    if (clamped <= a1) {
      const f = (clamped - a0) / Math.max(0.0001, a1 - a0);
      return (t0 + (t1 - t0) * f) * scale;
    }
  }
  return MINECRAFT_PAN_ANCHORS[MINECRAFT_PAN_ANCHORS.length - 1][1] * scale;
}

function videoTimeToAngle(timeSec: number, duration: number): number {
  const t = timeSec / Math.max(0.05, duration / 10);
  if (t <= MINECRAFT_PAN_ANCHORS[0][1]) return 0;
  for (let i = 1; i < MINECRAFT_PAN_ANCHORS.length; i++) {
    const [a0, t0] = MINECRAFT_PAN_ANCHORS[i - 1];
    const [a1, t1] = MINECRAFT_PAN_ANCHORS[i];
    if (t <= t1) {
      const f = (t - t0) / Math.max(0.0001, t1 - t0);
      return Math.max(0, Math.min(1, a0 + (a1 - a0) * f));
    }
  }
  return 1;
}

function easeInOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

export const AccommodationPage: React.FC<AccommodationPageProps> = ({ onBack }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  const [videoReady, setVideoReady] = useState(false);
  const [wallSide, setWallSide] = useState<'left' | 'right'>('left');
  const [scrollNorm, setScrollNorm] = useState(0);
  const targetNormRef = useRef(0);
  const smoothLinearRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [selectedPlan, setSelectedPlan] = useState('02');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeForm, setActiveForm] = useState<string | null>(null);
  const [guestName, setGuestName] = useState('');
  const [guestCollege, setGuestCollege] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const activeFormRef = useRef(activeForm);
  activeFormRef.current = activeForm;

  const goToWall = (side: 'left' | 'right') => {
    setWallSide(side);
    targetNormRef.current = side === 'right' ? 1 : 0;
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeFormRef.current) {
        setActiveForm(null);
        return;
      }
      if (activeFormRef.current) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        goToWall('right');
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        goToWall('left');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Smooth scroll-driven rotation synced 1:1 with video.currentTime
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let disposed = false;
    let blobUrl: string | null = null;
    let rafId = 0;
    let lastTime = performance.now();

    const syncFromVideo = () => {
      if (disposed || !Number.isFinite(video.duration) || video.duration <= 0) return;
      setScrollNorm(videoTimeToAngle(video.currentTime, video.duration));
    };

    const onLoaded = () => {
      if (disposed) return;
      setVideoReady(true);
      const startSec = angleToVideoTime(targetNormRef.current, video.duration || 10);
      void video
        .play()
        .then(() => {
          video.pause();
          video.currentTime = startSec;
          syncFromVideo();
        })
        .catch(() => {
          video.currentTime = startSec;
          syncFromVideo();
        });
    };

    video.addEventListener('loadeddata', onLoaded);
    video.addEventListener('seeked', syncFromVideo);

    void (async () => {
      try {
        const resp = await fetch('/media/minecraft-room.mp4');
        if (!resp.ok || disposed) return;
        const blob = await resp.blob();
        if (disposed) return;
        blobUrl = URL.createObjectURL(blob);
        video.src = blobUrl;
        video.load();
      } catch {
        if (!disposed) {
          video.src = '/media/minecraft-room.mp4';
          video.load();
        }
      }
    })();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const prev = smoothLinearRef.current;
      const target = targetNormRef.current;
      const diff = target - prev;

      if (Math.abs(diff) > 0.0005) {
        // Smooth 1.05s eased room rotation locked to the measured Minecraft camera pan curve
        const maxStep = dt / 1.05;
        const step = Math.abs(diff) <= maxStep ? diff : Math.sign(diff) * maxStep;
        smoothLinearRef.current = Math.max(0, Math.min(1, prev + step));
      }

      if (video.readyState >= 2 && Number.isFinite(video.duration) && video.duration > 0) {
        const easedAngle = easeInOutCubic(smoothLinearRef.current);
        const desired = angleToVideoTime(easedAngle, video.duration);
        if (!video.seeking && Math.abs(video.currentTime - desired) > 0.006) {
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

  const handleBookingSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestPhone.trim()) return;
    setSubmitted(true);
  };

  const activePlanObj = STAY_PLANS.find((p) => p.id === selectedPlan) ?? STAY_PLANS[1];
  const wall1Alpha = Math.max(0, Math.min(1, 1 - Math.max(0, scrollNorm - 0.06) / 0.36));
  const wall2Alpha = Math.max(0, Math.min(1, Math.max(0, scrollNorm - 0.58) / 0.36));

  return (
    <div
      onWheel={(e) => {
        if (activeForm) return;
        const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        if (delta > 6) goToWall('right');
        else if (delta < -6) goToWall('left');
      }}
      onTouchStart={(e) => {
        if (activeForm) return;
        const t = e.touches[0];
        if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
      }}
      onTouchMove={(e) => {
        if (activeForm || !touchStartRef.current) return;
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
      {/* 16:9 Locked Minecraft Room Video Stage */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          width: 'max(100vw, 177.78vh)',
          height: 'max(100vh, 56.25vw)',
          zIndex: 1,
          overflow: 'hidden',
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

        {/* WALL 1 (Front Wall): 3 Stay Plan Wooden Plaques (img1.png) */}
        {wall1Alpha > 0.02 ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: wall1Alpha,
              transform: `translate3d(${-scrollNorm * 195}%, 0, 0)`,
              pointerEvents: wall1Alpha > 0.5 ? 'auto' : 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '22px',
              padding: '0 7%',
            }}
          >
            <div
              style={{
                padding: '7px 20px',
                borderRadius: '8px',
                background: 'rgba(18, 12, 8, 0.86)',
                border: '2px solid #facc15',
                fontFamily: 'var(--font-telemetry)',
                fontSize: 'clamp(10px, 1vw, 13px)',
                fontWeight: 900,
                letterSpacing: '0.18em',
                color: '#fef08a',
                boxShadow: '0 8px 22px rgba(0, 0, 0, 0.55)',
              }}
            >
              CHOOSE YOUR STAY PLAN
            </div>

            <div
              style={{
                width: '100%',
                maxWidth: '980px',
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 'clamp(12px, 2vw, 26px)',
              }}
            >
              {STAY_PLANS.map((plan) => {
                const isSelected = selectedPlan === plan.id;
                const isHover = hoveredId === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlan(plan.id)}
                    onMouseEnter={() => setHoveredId(plan.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    style={{
                      position: 'relative',
                      background: 'transparent',
                      border: 'none',
                      padding: 0,
                      cursor: 'pointer',
                      transform: isHover || isSelected ? 'translateY(-4px) scale(1.03)' : 'scale(1)',
                      filter: isSelected
                        ? `drop-shadow(0 0 18px ${plan.accent}aa)`
                        : 'drop-shadow(0 14px 20px rgba(0, 0, 0, 0.65))',
                      transition: 'transform 0.2s ease, filter 0.2s ease',
                    }}
                  >
                    <img
                      src="/media/mc-plaque.png"
                      alt={plan.label}
                      style={{ width: '100%', height: 'auto', display: 'block' }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        inset: '16% 14%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textAlign: 'center',
                        color: '#fefce8',
                        textShadow: '0 2px 4px rgba(0, 0, 0, 0.85)',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'var(--font-telemetry)',
                          fontSize: 'clamp(10px, 1vw, 13px)',
                          fontWeight: 900,
                          color: plan.accent,
                          letterSpacing: '0.12em',
                        }}
                      >
                        PLAN {plan.id}
                      </span>
                      <span
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: 'clamp(14px, 1.5vw, 20px)',
                          fontWeight: 900,
                          marginTop: '2px',
                        }}
                      >
                        {plan.label}
                      </span>
                      <span
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: 'clamp(18px, 2.2vw, 30px)',
                          fontWeight: 900,
                          color: '#fde047',
                          lineHeight: 1.1,
                          marginTop: '2px',
                        }}
                      >
                        {plan.price}
                      </span>
                      <span style={{ fontSize: 'clamp(9px, 0.8vw, 11px)', color: '#e2e8f0' }}>
                        {plan.sub}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* WALL 2 (Next Wall): 3 Hanging Form Banners (img2.png) + Important Info Board (img3.png) */}
        {wall2Alpha > 0.02 ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: wall2Alpha,
              transform: `translate3d(${(1 - scrollNorm) * 195}%, 0, 0)`,
              pointerEvents: wall2Alpha > 0.5 ? 'auto' : 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'clamp(10px, 1.6vw, 20px)',
              padding: '0 7%',
            }}
          >
            {/* 3 Hanging Registration Form Banners */}
            <div
              style={{
                width: '100%',
                maxWidth: '940px',
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 'clamp(10px, 1.8vw, 22px)',
              }}
            >
              {ROOM_FORMS.map((form) => {
                const isHover = hoveredId === form.id;
                return (
                  <button
                    key={form.id}
                    type="button"
                    onClick={() => {
                      setActiveForm(form.id);
                      setSubmitted(false);
                    }}
                    onMouseEnter={() => setHoveredId(form.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    style={{
                      position: 'relative',
                      background: 'transparent',
                      border: 'none',
                      padding: 0,
                      cursor: 'pointer',
                      transform: isHover ? 'translateY(-4px) scale(1.03)' : 'scale(1)',
                      filter: isHover
                        ? 'drop-shadow(0 0 18px rgba(168, 85, 247, 0.85))'
                        : 'drop-shadow(0 14px 20px rgba(0, 0, 0, 0.7))',
                      transition: 'transform 0.2s ease, filter 0.2s ease',
                    }}
                  >
                    <img
                      src="/media/mc-banner.png"
                      alt={form.label}
                      style={{ width: '100%', height: 'auto', display: 'block' }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        inset: '27% 14% 12% 14%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textAlign: 'center',
                        gap: '4px',
                        color: '#ffffff',
                        textShadow: '0 2px 4px rgba(0, 0, 0, 0.9)',
                      }}
                    >
                      <span style={{ fontSize: 'clamp(16px, 1.8vw, 24px)', lineHeight: 1 }}>
                        {form.icon}
                      </span>
                      <span
                        style={{
                          fontFamily: 'var(--font-tech)',
                          fontSize: 'clamp(10px, 1.05vw, 14px)',
                          fontWeight: 900,
                          lineHeight: 1.2,
                        }}
                      >
                        {form.label}
                      </span>
                      <span
                        style={{
                          fontFamily: 'var(--font-telemetry)',
                          fontSize: 'clamp(8px, 0.75vw, 10px)',
                          color: '#d8b4fe',
                          letterSpacing: '0.1em',
                        }}
                      >
                        CLICK TO APPLY &rarr;
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Wide Oak & Stone Important Information Notice Board */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '680px',
                filter: 'drop-shadow(0 16px 24px rgba(0, 0, 0, 0.7))',
              }}
            >
              <img
                src="/media/mc-notice.png"
                alt="Important Information"
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: '14% 10%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  gap: '8px',
                  color: '#fefce8',
                  textShadow: '0 2px 4px rgba(0, 0, 0, 0.85)',
                }}
              >
                <div
                  style={{
                    textAlign: 'center',
                    fontFamily: 'var(--font-telemetry)',
                    fontSize: 'clamp(10px, 1vw, 13px)',
                    fontWeight: 900,
                    letterSpacing: '0.16em',
                    color: '#fde047',
                  }}
                >
                  IMPORTANT INFORMATION
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: '6px 14px',
                  }}
                >
                  {INFO_ITEMS.map((item) => (
                    <div
                      key={item.title}
                      style={{
                        background: 'rgba(15, 10, 6, 0.45)',
                        borderRadius: '6px',
                        padding: '5px 8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '7px',
                      }}
                    >
                      <span style={{ fontSize: 'clamp(12px, 1.2vw, 16px)' }}>{item.icon}</span>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 'clamp(9px, 0.9vw, 12px)', fontWeight: 900, color: '#93c5fd' }}>
                          {item.title}
                        </div>
                        <div style={{ fontSize: 'clamp(8px, 0.75vw, 10.5px)', color: '#f1f5f9', lineHeight: 1.2 }}>
                          {item.text}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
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
            color: '#facc15',
          }}
        >
          LOADING MINECRAFT ACCOMMODATION ROOM...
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
            border: '1px solid rgba(250, 204, 21, 0.45)',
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
            border: '1px solid rgba(250, 204, 21, 0.45)',
            fontFamily: 'var(--font-telemetry)',
            fontSize: '10px',
            letterSpacing: '0.16em',
            color: '#fef08a',
            backdropFilter: 'blur(8px)',
          }}
        >
          SELECTED: {activePlanObj.label} ({activePlanObj.price})
        </div>
      </div>

      {/* Bottom Contextual Scroll Hint */}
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
          border: '1.5px solid rgba(250, 204, 21, 0.55)',
          backdropFilter: 'blur(10px)',
          fontFamily: 'var(--font-telemetry)',
          fontSize: '11px',
          fontWeight: 800,
          letterSpacing: '0.14em',
          color: '#fef08a',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
        }}
      >
        {wallSide === 'left'
          ? 'SCROLL DOWN / RIGHT FOR REGISTRATION FORMS & INFO \u2192'
          : '\u2190 SCROLL UP / LEFT FOR STAY PLANS'}
      </div>

      {/* Registration Form Modal (Opened by Clicking Any Banner on Wall 2) */}
      {activeForm ? (
        <div
          onClick={() => setActiveForm(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            background: 'rgba(5, 8, 16, 0.82)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '520px',
              borderRadius: '18px',
              background: 'linear-gradient(160deg, #16100b 0%, #0d1322 100%)',
              border: '2px solid #facc15',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.8)',
              padding: '28px',
              color: '#f8fafc',
              position: 'relative',
            }}
          >
            <button
              type="button"
              onClick={() => setActiveForm(null)}
              aria-label="Close Form"
              style={{
                position: 'absolute',
                top: '14px',
                right: '14px',
                width: '32px',
                height: '32px',
                borderRadius: '999px',
                background: 'rgba(255,255,255,0.1)',
                color: '#fff',
                fontSize: '18px',
                fontWeight: 900,
                cursor: 'pointer',
              }}
            >
              &times;
            </button>

            <div
              style={{
                fontFamily: 'var(--font-telemetry)',
                fontSize: '10.5px',
                letterSpacing: '0.16em',
                color: '#fde047',
                marginBottom: '6px',
              }}
            >
              REGISTRATION // {activePlanObj.label} ({activePlanObj.price})
            </div>
            <h2 style={{ margin: '0 0 16px', fontSize: '22px', fontWeight: 900 }}>
              {ROOM_FORMS.find((f) => f.id === activeForm)?.icon}{' '}
              {ROOM_FORMS.find((f) => f.id === activeForm)?.label}
            </h2>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
              {STAY_PLANS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPlan(p.id)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '999px',
                    background: selectedPlan === p.id ? p.accent : 'rgba(255,255,255,0.08)',
                    color: selectedPlan === p.id ? '#060913' : '#e2e8f0',
                    fontWeight: 800,
                    fontSize: '11.5px',
                    cursor: 'pointer',
                  }}
                >
                  {p.label} ({p.price})
                </button>
              ))}
            </div>

            {submitted ? (
              <div
                style={{
                  padding: '18px',
                  borderRadius: '12px',
                  background: 'rgba(34, 197, 94, 0.16)',
                  border: '1px solid #4ade80',
                  color: '#bbf7d0',
                  fontSize: '14.5px',
                  lineHeight: 1.5,
                }}
              >
                Request received for <strong>{guestName}</strong> ({activePlanObj.label} —{' '}
                {activePlanObj.price})! Our hospitality desk will contact you shortly.
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} style={{ display: 'grid', gap: '12px' }}>
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  style={{
                    padding: '11px 14px',
                    borderRadius: '10px',
                    background: 'rgba(2, 6, 23, 0.8)',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    color: '#fff',
                    fontSize: '14px',
                  }}
                />
                <input
                  type="text"
                  required
                  placeholder="College / Institute Name"
                  value={guestCollege}
                  onChange={(e) => setGuestCollege(e.target.value)}
                  style={{
                    padding: '11px 14px',
                    borderRadius: '10px',
                    background: 'rgba(2, 6, 23, 0.8)',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    color: '#fff',
                    fontSize: '14px',
                  }}
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone / WhatsApp Number"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  style={{
                    padding: '11px 14px',
                    borderRadius: '10px',
                    background: 'rgba(2, 6, 23, 0.8)',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    color: '#fff',
                    fontSize: '14px',
                  }}
                />
                <button
                  type="submit"
                  style={{
                    padding: '12px 20px',
                    borderRadius: '999px',
                    background: 'linear-gradient(90deg, #facc15 0%, #f97316 100%)',
                    color: '#060913',
                    fontWeight: 900,
                    fontSize: '14px',
                    cursor: 'pointer',
                  }}
                >
                  Submit Registration ({activePlanObj.price})
                </button>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};
