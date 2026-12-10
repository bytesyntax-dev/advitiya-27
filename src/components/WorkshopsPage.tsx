import React, { useEffect, useRef, useState, type FormEvent } from 'react';

interface WorkshopsPageProps {
  onBack: () => void;
}

interface WorkshopItem {
  id: string;
  num: string;
  bannerTitle: string;
  speaker: string;
  speakerRole: string;
  organization: string;
  title: string;
  dateTimeLine: string;
  date: string;
  time: string;
  fee: string;
  accent: string;
}

const WORKSHOPS: WorkshopItem[] = [
  {
    id: 'derivatives',
    num: '01',
    bannerTitle: 'DERIVATIVES & FUTURE OPTIONS',
    speaker: 'SAURABH KHANNA',
    speakerRole: 'Learning and Development Specialist',
    organization: 'Multi-Commodity Exchange of India Limited',
    title: 'Derivatives (Futures & Options) Workshop',
    dateTimeLine: '8th Feb 2026 • 11AM onwards',
    date: '8th Feb 2026',
    time: '11AM onwards',
    fee: 'Rs 150/-',
    accent: '#22c55e',
  },
  {
    id: 'ai-agents',
    num: '02',
    bannerTitle: 'AI AGENTS & LLM PIPELINES',
    speaker: 'ANANYA VERMA',
    speakerRole: 'Applied AI Architect (Dummy)',
    organization: 'Aetherium AI Research Lab',
    title: 'AI Agents & Prompt Engineering Lab',
    dateTimeLine: '9th Feb 2026 • 10AM onwards',
    date: '9th Feb 2026',
    time: '10AM onwards',
    fee: 'Rs 199/-',
    accent: '#38bdf8',
  },
  {
    id: 'webgl-shaders',
    num: '03',
    bannerTitle: 'WEBGL SHADERS & 3D WEB',
    speaker: 'KABIR MEHTA',
    speakerRole: 'Creative Technologist (Dummy)',
    organization: 'Playverse Graphics Studio',
    title: 'WebGL Shaders & 3D Web Architecture',
    dateTimeLine: '9th Feb 2026 • 2PM onwards',
    date: '9th Feb 2026',
    time: '2PM onwards',
    fee: 'Rs 149/-',
    accent: '#c084fc',
  },
  {
    id: 'robotics-ros',
    num: '04',
    bannerTitle: 'AUTONOMOUS ROBOTICS & ROS2',
    speaker: 'ROHAN NAIR',
    speakerRole: 'Robotics Lead (Dummy)',
    organization: 'Mecha Colosseum Robotics',
    title: 'Autonomous Robotics & ROS2 Sprint',
    dateTimeLine: '10th Feb 2026 • 11AM onwards',
    date: '10th Feb 2026',
    time: '11AM onwards',
    fee: 'Rs 249/-',
    accent: '#f97316',
  },
];

function WorkshopPoster({ item }: { item: WorkshopItem }) {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio: '1.22 / 1',
        borderRadius: '14px',
        overflow: 'hidden',
        background: `radial-gradient(circle at 75% 25%, ${item.accent}44, transparent 55%), linear-gradient(135deg, #0b192c 0%, #102a46 60%, #091422 100%)`,
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        textAlign: 'center',
        border: `1px solid ${item.accent}55`,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.22) 1px, transparent 1px)',
          backgroundSize: '14px 14px',
          opacity: 0.55,
          pointerEvents: 'none',
        }}
      />

      <div style={{ position: 'relative', zIndex: 2 }}>
        <div
          style={{
            fontFamily: 'var(--font-tech)',
            fontSize: '11px',
            fontWeight: 900,
            letterSpacing: '0.18em',
            color: '#f8fafc',
          }}
        >
          ADVITIYA // {item.num}
        </div>
        <div
          style={{
            marginTop: '3px',
            fontFamily: 'var(--font-display)',
            fontWeight: 900,
            fontSize: 'clamp(16px, 1.8vw, 22px)',
            color: '#facc15',
            letterSpacing: '0.04em',
          }}
        >
          WORKSHOP
        </div>
        <div
          style={{
            marginTop: '2px',
            fontFamily: 'var(--font-tech)',
            fontWeight: 800,
            fontSize: 'clamp(10px, 1vw, 13px)',
            color: '#ffffff',
            letterSpacing: '0.04em',
          }}
        >
          {item.bannerTitle}
        </div>
      </div>

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '38%',
          aspectRatio: '1 / 1',
          borderRadius: '14px',
          background: 'linear-gradient(180deg, #e7c565 0%, #c9a23f 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 10px 24px rgba(0,0,0,0.4)',
          border: '2px solid rgba(255,255,255,0.4)',
        }}
      >
        <svg viewBox="0 0 64 64" style={{ width: '64%', height: '64%' }}>
          <circle cx="32" cy="22" r="11" fill="#1e293b" />
          <path d="M14 54 C14 40 50 40 50 54 Z" fill="#0f172a" />
          <path d="M29 36 L32 45 L35 36 Z" fill={item.accent} />
        </svg>
      </div>

      <div style={{ position: 'relative', zIndex: 2 }}>
        <div
          style={{
            fontFamily: 'var(--font-tech)',
            fontWeight: 900,
            fontSize: 'clamp(11px, 1.1vw, 14px)',
            color: '#facc15',
            letterSpacing: '0.06em',
          }}
        >
          {item.speaker}
        </div>
        <div style={{ fontSize: '9px', color: '#cbd5e1', marginTop: '2px' }}>
          {item.speakerRole}
        </div>
      </div>
    </div>
  );
}

export const WorkshopsPage: React.FC<WorkshopsPageProps> = ({ onBack }) => {
  const [targetDepth, setTargetDepth] = useState(0);
  const [smoothDepth, setSmoothDepth] = useState(0);
  const targetDepthRef = useRef(0);
  const smoothDepthRef = useRef(0);
  const touchStartY = useRef<number | null>(null);

  const [mouseNorm, setMouseNorm] = useState({ x: 0, y: 0 });
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [cardTilt, setCardTilt] = useState({ rx: 0, ry: 0 });

  const [selected, setSelected] = useState<WorkshopItem | null>(null);
  const [portalFlash, setPortalFlash] = useState(false);
  const [registerMode, setRegisterMode] = useState(false);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regDone, setRegDone] = useState(false);

  const maxDepth = WORKSHOPS.length - 1;

  // Smooth spring-damped tunnel travel animation
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const diff = targetDepthRef.current - smoothDepthRef.current;
      if (Math.abs(diff) > 0.0008) {
        smoothDepthRef.current += diff * 0.12;
        setSmoothDepth(smoothDepthRef.current);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const jumpToIndex = (idx: number) => {
    const clamped = Math.max(0, Math.min(maxDepth, idx));
    targetDepthRef.current = clamped;
    setTargetDepth(clamped);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selected) {
        setSelected(null);
        return;
      }
      if (selected) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        jumpToIndex(Math.round(targetDepthRef.current) + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        jumpToIndex(Math.round(targetDepthRef.current) - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const openModal = (item: WorkshopItem) => {
    setPortalFlash(true);
    window.setTimeout(() => {
      setPortalFlash(false);
      setSelected(item);
      setRegisterMode(false);
      setRegDone(false);
    }, 320);
  };

  const handleRegisterSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim()) return;
    setRegDone(true);
  };

  // Continuous background tunnel zoom as user travels deeper
  const bgScale = 1 + smoothDepth * 0.12;
  const activeIdx = Math.round(smoothDepth);

  return (
    <div
      onWheel={(e) => {
        if (selected) return;
        const next = Math.max(0, Math.min(maxDepth, targetDepthRef.current + e.deltaY * 0.0022));
        targetDepthRef.current = next;
        setTargetDepth(Math.round(next));
      }}
      onTouchStart={(e) => {
        if (selected) return;
        touchStartY.current = e.touches[0]?.clientY ?? null;
      }}
      onTouchMove={(e) => {
        if (selected || touchStartY.current === null) return;
        const y = e.touches[0]?.clientY ?? touchStartY.current;
        const dy = touchStartY.current - y;
        touchStartY.current = y;
        const next = Math.max(0, Math.min(maxDepth, targetDepthRef.current + dy * 0.008));
        targetDepthRef.current = next;
        setTargetDepth(Math.round(next));
      }}
      onTouchEnd={() => {
        touchStartY.current = null;
      }}
      onMouseMove={(e) => {
        const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
        setMouseNorm({ x: nx, y: ny });
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 70,
        backgroundColor: '#05070c',
        overflow: 'hidden',
        color: '#f8fafc',
        cursor: 'auto',
      }}
    >
      {/* Zooming 3D Grid Gallery Tunnel Background with Mouse Parallax */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-3%',
          backgroundImage:
            "linear-gradient(180deg, rgba(6, 9, 16, 0.54) 0%, rgba(6, 9, 16, 0.42) 50%, rgba(6, 9, 16, 0.72) 100%), url('/media/workshop-bg.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          transform: `translate3d(${(-mouseNorm.x * 16).toFixed(1)}px, ${(-mouseNorm.y * 10).toFixed(1)}px, 0) scale(${bgScale.toFixed(3)})`,
          transition: 'transform 0.14s ease-out',
          willChange: 'transform',
        }}
      />

      {/* Top Bar */}
      <div
        style={{
          position: 'relative',
          zIndex: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          padding: 'clamp(16px, 2.5vw, 28px) clamp(20px, 4vw, 56px)',
        }}
      >
        <button
          type="button"
          onClick={onBack}
          style={{
            background: 'rgba(14, 18, 28, 0.88)',
            color: '#ffffff',
            padding: '10px 18px',
            borderRadius: '10px',
            border: '1px solid rgba(255, 255, 255, 0.3)',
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

        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              fontFamily: 'var(--font-telemetry)',
              fontSize: '10px',
              letterSpacing: '0.2em',
              color: '#90daff',
            }}
          >
            SCROLL TO TRAVEL TUNNEL
          </div>
          <h1
            style={{
              margin: '2px 0 0',
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: 'clamp(22px, 3vw, 36px)',
              color: '#ffffff',
            }}
          >
            Upcoming Workshops
          </h1>
        </div>

        <div
          style={{
            padding: '7px 14px',
            borderRadius: '999px',
            background: 'rgba(14, 18, 28, 0.82)',
            border: '1px solid rgba(56, 189, 248, 0.45)',
            fontFamily: 'var(--font-telemetry)',
            fontSize: '10px',
            letterSpacing: '0.16em',
            color: '#90daff',
          }}
        >
          CHAMBER {WORKSHOPS[activeIdx]?.num ?? '01'} / 04
        </div>
      </div>

      {/* 3D Scroll-Through Tunnel Viewport */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          height: 'calc(100vh - 180px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: '1100px',
        }}
      >
        {WORKSHOPS.map((item, idx) => {
          // rel > 0 => deeper ahead in the tunnel; rel < 0 => passed behind camera
          const rel = idx - smoothDepth;
          if (rel < -0.95 || rel > 2.4) return null;

          const scale =
            rel >= 0 ? Math.max(0.28, 1 - rel * 0.34) : 1 + Math.abs(rel) * 0.65;
          const opacity =
            rel >= 0
              ? Math.max(0, 1 - rel * 0.42)
              : Math.max(0, 1 - Math.abs(rel) * 1.35);
          const translateY = rel >= 0 ? -rel * 28 : Math.abs(rel) * 20;
          const isFront = Math.abs(rel) < 0.45;
          const isHovered = isFront && hoveredCardId === item.id;
          const rx = isHovered ? cardTilt.rx : 0;
          const ry = isHovered ? cardTilt.ry : 0;
          const parallaxX = -mouseNorm.x * (isFront ? 10 : 4);
          const parallaxY = -mouseNorm.y * (isFront ? 6 : 2);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (isFront) openModal(item);
                else jumpToIndex(idx);
              }}
              onMouseEnter={() => {
                if (isFront) setHoveredCardId(item.id);
              }}
              onMouseLeave={() => {
                setHoveredCardId((prev) => (prev === item.id ? null : prev));
                setCardTilt({ rx: 0, ry: 0 });
              }}
              onMouseMove={(e) => {
                if (!isFront) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const px = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
                const py = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
                setCardTilt({ rx: -py * 16, ry: px * 18 });
              }}
              style={{
                position: 'absolute',
                width: 'min(88vw, 376px)',
                textAlign: 'left',
                background: 'linear-gradient(180deg, rgba(16, 20, 28, 0.96) 0%, rgba(10, 13, 19, 0.98) 100%)',
                border: `2px solid ${isHovered ? '#00a8ff' : isFront ? item.accent : 'rgba(255,255,255,0.22)'}`,
                borderRadius: '20px',
                padding: '16px',
                backdropFilter: 'blur(10px)',
                boxShadow: isHovered
                  ? `0 0 42px rgba(0, 168, 255, 0.5), 0 0 26px rgba(255, 122, 0, 0.28), inset 0 0 0 3px rgba(255,255,255,0.06), 0 24px 48px rgba(0,0,0,0.75)`
                  : isFront
                    ? `0 0 34px ${item.accent}44, inset 0 0 0 3px rgba(255,255,255,0.04), 0 24px 48px rgba(0,0,0,0.65)`
                    : '0 14px 32px rgba(0,0,0,0.5)',
                transform: `translate3d(${parallaxX.toFixed(1)}px, ${(translateY + parallaxY).toFixed(1)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${(scale * (isHovered ? 1.05 : 1)).toFixed(3)})`,
                opacity,
                zIndex: Math.round((3 - rel) * 10),
                pointerEvents: opacity > 0.15 ? 'auto' : 'none',
                cursor: 'pointer',
                willChange: 'transform, opacity',
                overflow: 'visible',
                transition: isHovered ? 'border-color 0.2s ease, box-shadow 0.2s ease' : 'transform 0.22s ease-out, border-color 0.2s ease',
              }}
            >
              {/* Hover Badge Above Wall-Mounted Screen */}
              {isHovered ? (
                <div
                  style={{
                    position: 'absolute',
                    bottom: 'calc(100% + 12px)',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    whiteSpace: 'nowrap',
                    padding: '6px 14px',
                    borderRadius: '999px',
                    background: 'rgba(6, 12, 22, 0.94)',
                    border: '1.5px solid #00a8ff',
                    boxShadow: '0 0 18px rgba(0, 168, 255, 0.45)',
                    fontFamily: 'var(--font-tech)',
                    fontWeight: 900,
                    fontSize: '10.5px',
                    letterSpacing: '0.12em',
                    color: '#ffffff',
                    zIndex: 12,
                  }}
                >
                  CLICK SCREEN TO ENTER WORKSHOP
                </div>
              ) : null}

              {/* Hologram Portal Scanline Beam on Hover */}
              {isHovered ? (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '18px',
                    overflow: 'hidden',
                    pointerEvents: 'none',
                  }}
                >
                  <span className="ws-holo-scanline" aria-hidden="true" />
                </div>
              ) : null}

              <WorkshopPoster item={item} />

              <div style={{ padding: '12px 4px 4px' }}>
                <h2
                  style={{
                    margin: 0,
                    fontSize: '17px',
                    fontWeight: 700,
                    lineHeight: 1.3,
                    color: '#f8fafc',
                  }}
                >
                  {item.title}
                </h2>
                <div
                  style={{
                    marginTop: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '12px',
                    color: '#9ca3af',
                  }}
                >
                  <span>{item.dateTimeLine}</span>
                  <span style={{ color: item.accent, fontWeight: 800 }}>
                    {isFront ? 'OPEN →' : 'JUMP →'}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom Tunnel Station Selector */}
      <div
        style={{
          position: 'fixed',
          bottom: '22px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 20,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '8px 14px',
          borderRadius: '999px',
          background: 'rgba(14, 18, 28, 0.85)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          backdropFilter: 'blur(8px)',
        }}
      >
        {WORKSHOPS.map((w, idx) => {
          const active = Math.round(targetDepth) === idx;
          return (
            <button
              key={w.id}
              type="button"
              onClick={() => jumpToIndex(idx)}
              style={{
                padding: '6px 12px',
                borderRadius: '999px',
                background: active ? w.accent : 'transparent',
                color: active ? '#060913' : '#cbd5e1',
                fontFamily: 'var(--font-tech)',
                fontWeight: 900,
                fontSize: '11px',
                cursor: 'pointer',
              }}
            >
              {w.num}
            </button>
          );
        })}
      </div>

      {/* Portal Blue/Orange Ring Flash on Card Click */}
      {portalFlash ? (
        <div className="ws-portal-flash" aria-hidden="true">
          <span className="ws-portal-flash__blue" />
          <span className="ws-portal-flash__orange" />
        </div>
      ) : null}

      {/* Workshop Details Modal */}
      {selected ? (
        <div
          onClick={() => setSelected(null)}
          onWheel={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            background: 'rgba(4, 7, 14, 0.78)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onWheel={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '580px',
              maxHeight: '88vh',
              overflowY: 'auto',
              overscrollBehavior: 'contain',
              background: '#1c1d21',
              border: `1px solid ${selected.accent}66`,
              borderRadius: '20px',
              boxShadow: '0 28px 64px rgba(0, 0, 0, 0.65)',
              color: '#f8fafc',
            }}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close Workshop Details"
              style={{
                position: 'sticky',
                top: '12px',
                float: 'right',
                marginRight: '12px',
                zIndex: 10,
                width: '36px',
                height: '36px',
                borderRadius: '999px',
                background: 'rgba(15, 23, 42, 0.85)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                color: '#ffffff',
                fontSize: '16px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              ✕
            </button>

            <div style={{ padding: '20px' }}>
              <WorkshopPoster item={selected} />

              <div
                style={{
                  marginTop: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px',
                  flexWrap: 'wrap',
                }}
              >
                <h2
                  style={{
                    margin: 0,
                    fontSize: '20px',
                    fontWeight: 700,
                    lineHeight: 1.3,
                    color: '#ffffff',
                    maxWidth: '300px',
                  }}
                >
                  {selected.title}
                </h2>

                <button
                  type="button"
                  onClick={() => setRegisterMode((prev) => !prev)}
                  style={{
                    padding: '12px 24px',
                    borderRadius: '999px',
                    background: '#16c653',
                    color: '#ffffff',
                    fontWeight: 800,
                    fontSize: '14px',
                    cursor: 'pointer',
                    boxShadow: '0 6px 18px rgba(22, 198, 83, 0.35)',
                  }}
                >
                  Register Now
                </button>
              </div>

              {registerMode ? (
                <div
                  style={{
                    marginTop: '18px',
                    padding: '16px',
                    borderRadius: '12px',
                    background: 'rgba(22, 198, 83, 0.1)',
                    border: '1px solid rgba(22, 198, 83, 0.45)',
                  }}
                >
                  {regDone ? (
                    <div style={{ fontSize: '14px', color: '#86efac', fontWeight: 700 }}>
                      Registration recorded for {regName} ({selected.title}).
                    </div>
                  ) : (
                    <form
                      onSubmit={handleRegisterSubmit}
                      style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
                    >
                      <input
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Your Full Name"
                        style={{
                          padding: '10px 12px',
                          borderRadius: '8px',
                          background: '#111318',
                          border: '1px solid rgba(255,255,255,0.2)',
                          color: '#ffffff',
                          fontSize: '13px',
                        }}
                      />
                      <input
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="Your Email Address"
                        style={{
                          padding: '10px 12px',
                          borderRadius: '8px',
                          background: '#111318',
                          border: '1px solid rgba(255,255,255,0.2)',
                          color: '#ffffff',
                          fontSize: '13px',
                        }}
                      />
                      <button
                        type="submit"
                        style={{
                          padding: '10px 16px',
                          borderRadius: '8px',
                          background: '#16c653',
                          color: '#052e16',
                          fontWeight: 900,
                          fontSize: '13px',
                          cursor: 'pointer',
                        }}
                      >
                        Confirm Registration ({selected.fee})
                      </button>
                    </form>
                  )}
                </div>
              ) : null}

              <div style={{ marginTop: '24px' }}>
                <h3 style={{ margin: '0 0 10px', fontSize: '15px', fontWeight: 800, color: '#ffffff' }}>
                  Educator Details:
                </h3>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#d1d5db', fontSize: '14px', lineHeight: 1.7 }}>
                  <li>Name: Mr./Ms. {selected.speaker}</li>
                  <li>{selected.speakerRole}</li>
                  <li>{selected.organization}</li>
                </ul>
              </div>

              <div style={{ marginTop: '20px' }}>
                <h3 style={{ margin: '0 0 10px', fontSize: '15px', fontWeight: 800, color: '#ffffff' }}>
                  Session Details:
                </h3>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#d1d5db', fontSize: '14px', lineHeight: 1.7 }}>
                  <li>Date: {selected.date}</li>
                  <li>Time: {selected.time}</li>
                  <li>Session Fee: {selected.fee}</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
