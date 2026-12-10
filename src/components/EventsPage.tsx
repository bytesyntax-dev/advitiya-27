import React, { useCallback, useEffect, useRef, useState } from 'react';

interface EventsPageProps {
  onBack: () => void;
}

interface CompetitionItem {
  id: string;
  title: string;
  squad: string;
  category: string;
  players: string;
  description: string;
  venue: string;
  accentGradient: string;
  goldPrize: string;
  silverPrize: string;
  bronzePrize: string;
}

interface EventDomain {
  id: string;
  name: string;
  comps: CompetitionItem[];
}

const EVENT_DOMAINS: EventDomain[] = [
  {
    id: 'coding',
    name: 'Coding & Cyber',
    comps: [
      {
        id: '01',
        title: 'AETHERHACK 36',
        squad: '2–4 PLAYERS',
        category: 'HACKATHON',
        players: '420+ REGISTERED',
        description:
          'Survive 36 hours of rapid prototyping, AI agents, and live system builds to claim the crown!',
        venue: 'MAIN ARENA // FLOOR 01',
        accentGradient: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 52%, #ec4899 100%)',
        goldPrize: '₹25,000',
        silverPrize: '₹15,000',
        bronzePrize: '₹10,000',
      },
      {
        id: '02',
        title: 'CIPHER RACE',
        squad: 'SOLO / DUO',
        category: 'CODING RACE',
        players: '540+ REGISTERED',
        description:
          'Sprint through algorithmic obstacles and debug checkpoints before the countdown hits zero!',
        venue: 'CYBER LAB // STAGE 03',
        accentGradient: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 55%, #6366f1 100%)',
        goldPrize: '₹15,000',
        silverPrize: '₹10,000',
        bronzePrize: '₹5,000',
      },
      {
        id: '03',
        title: 'ZERO-DAY CTF',
        squad: '2–3 PLAYERS',
        category: 'SECURITY',
        players: '310+ REGISTERED',
        description:
          'Breach sandboxed servers, reverse binaries, and patch vulnerabilities in a live red-team arena.',
        venue: 'NEXUS VAULT // SEC 02',
        accentGradient: 'linear-gradient(135deg, #0f172a 0%, #2563eb 55%, #06b6d4 100%)',
        goldPrize: '₹20,000',
        silverPrize: '₹12,000',
        bronzePrize: '₹8,000',
      },
      {
        id: '04',
        title: 'ALGO BLITZ',
        squad: 'SOLO',
        category: 'COMPETITIVE CP',
        players: '610+ REGISTERED',
        description:
          'High-speed knockout rounds solving dynamic programming and graph gauntlets head-to-head.',
        venue: 'TURING HALL // R1',
        accentGradient: 'linear-gradient(135deg, #4f46e5 0%, #ec4899 65%, #f43f5e 100%)',
        goldPrize: '₹18,000',
        silverPrize: '₹10,000',
        bronzePrize: '₹6,000',
      },
    ],
  },
  {
    id: 'ai',
    name: 'AI & Autonomous',
    comps: [
      {
        id: '01',
        title: 'NEURAL BLUNDERDOME',
        squad: '2–3 PLAYERS',
        category: 'RL AGENTS',
        players: '260+ REGISTERED',
        description:
          'Train autonomous agents to navigate chaotic digital obstacle courses and outsmart rivals!',
        venue: 'NEXUS HALL // LAB 05',
        accentGradient: 'linear-gradient(135deg, #10b981 0%, #06b6d4 52%, #3b82f6 100%)',
        goldPrize: '₹20,000',
        silverPrize: '₹12,000',
        bronzePrize: '₹8,000',
      },
      {
        id: '02',
        title: 'VISION FORGE',
        squad: '1–3 PLAYERS',
        category: 'COMPUTER VISION',
        players: '195+ REGISTERED',
        description:
          'Deploy ultra-low-latency spatial tracking and scene segmentation models on live feeds.',
        venue: 'AI STUDIO // DECK B',
        accentGradient: 'linear-gradient(135deg, #059669 0%, #14b8a6 52%, #6366f1 100%)',
        goldPrize: '₹16,000',
        silverPrize: '₹10,000',
        bronzePrize: '₹5,000',
      },
      {
        id: '03',
        title: 'PROMPT ROYALE',
        squad: 'SOLO / DUO',
        category: 'GEN AI',
        players: '380+ REGISTERED',
        description:
          'Craft agentic workflows, multimodal pipelines, and jailbreak defenses in live stage heats.',
        venue: 'SEMINAR ARENA // 04',
        accentGradient: 'linear-gradient(135deg, #7c3aed 0%, #10b981 55%, #0ea5e9 100%)',
        goldPrize: '₹14,000',
        silverPrize: '₹8,000',
        bronzePrize: '₹4,000',
      },
    ],
  },
  {
    id: 'robotics',
    name: 'Robotics & Hardware',
    comps: [
      {
        id: '01',
        title: 'ROBOWARS ARENA',
        squad: 'MAX 4',
        category: 'COMBAT BOTS',
        players: '180+ REGISTERED',
        description:
          'Dodge the spinners, armor your chassis, and push rival combat bots off the cage platform!',
        venue: 'MECHA DOME // BAY 02',
        accentGradient: 'linear-gradient(135deg, #db2777 0%, #f97316 55%, #facc15 100%)',
        goldPrize: '₹30,000',
        silverPrize: '₹18,000',
        bronzePrize: '₹10,000',
      },
      {
        id: '02',
        title: 'DRONE SLALOM',
        squad: '1–2 PILOTS',
        category: 'FPV RACING',
        players: '120+ REGISTERED',
        description:
          'Thread custom FPV quadcopters through neon gates and tight inverted dives at full throttle.',
        venue: 'SKY CAGE // QUAD ZONE',
        accentGradient: 'linear-gradient(135deg, #ea580c 0%, #f43f5e 52%, #7c3aed 100%)',
        goldPrize: '₹22,000',
        silverPrize: '₹14,000',
        bronzePrize: '₹8,000',
      },
      {
        id: '03',
        title: 'SILICON SPRINT',
        squad: '2–3 PLAYERS',
        category: 'EMBEDDED',
        players: '165+ REGISTERED',
        description:
          'Wire sensors, tune PID loops, and calibrate autonomous line-tracers under strict time.',
        venue: 'HARDWARE BAY // W1',
        accentGradient: 'linear-gradient(135deg, #d97706 0%, #2563eb 60%, #1d4ed8 100%)',
        goldPrize: '₹15,000',
        silverPrize: '₹9,000',
        bronzePrize: '₹5,000',
      },
    ],
  },
  {
    id: 'esports',
    name: 'Esports & Play',
    comps: [
      {
        id: '01',
        title: 'PLAYVERSE LAN',
        squad: '5V5 SQUAD',
        category: 'ESPORTS FINALS',
        players: '640+ REGISTERED',
        description:
          'Zero-ping LAN showdown on main stage! Qualify through brackets to win the championship crown.',
        venue: 'ESPORTS STAGE // ARENA 04',
        accentGradient: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 55%, #06b6d4 100%)',
        goldPrize: '₹40,000',
        silverPrize: '₹20,000',
        bronzePrize: '₹12,000',
      },
      {
        id: '02',
        title: 'VALORANT CLASH',
        squad: '5V5 ROSTER',
        category: 'TACTICAL FPS',
        players: '500+ REGISTERED',
        description:
          '240Hz LAN tournament booths with live caster broadcast and double-elimination playoffs.',
        venue: 'MAIN STAGE // BOOTH A',
        accentGradient: 'linear-gradient(135deg, #ef4444 0%, #ec4899 55%, #1e1b4b 100%)',
        goldPrize: '₹35,000',
        silverPrize: '₹18,000',
        bronzePrize: '₹10,000',
      },
      {
        id: '03',
        title: 'CONTROLLER DUEL',
        squad: '1V1 BRACKET',
        category: 'CONSOLE ARENA',
        players: '290+ REGISTERED',
        description:
          'Head-to-head DualSense bracket across fighting classics and high-speed arcade trials.',
        venue: 'LOUNGE DECK // PS5',
        accentGradient: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 52%, #ec4899 100%)',
        goldPrize: '₹12,000',
        silverPrize: '₹7,000',
        bronzePrize: '₹4,000',
      },
    ],
  },
  {
    id: 'design',
    name: 'Design & Product',
    comps: [
      {
        id: '01',
        title: 'PIXEL DUEL',
        squad: '1–2 DESIGNERS',
        category: 'UI / UX SPRINT',
        players: '220+ REGISTERED',
        description:
          'Prototype an interactive product experience from prompt to interactive flow in 6 intense hours.',
        venue: 'DESIGN POD // WING C',
        accentGradient: 'linear-gradient(135deg, #f59e0b 0%, #ec4899 55%, #7c3aed 100%)',
        goldPrize: '₹15,000',
        silverPrize: '₹9,000',
        bronzePrize: '₹5,000',
      },
      {
        id: '02',
        title: 'SHADER SHOWCASE',
        squad: 'SOLO / DUO',
        category: 'CREATIVE TECH',
        players: '140+ REGISTERED',
        description:
          'Craft mesmerizing real-time GLSL visuals and interactive 3D scenes projected on stage.',
        venue: 'AV DOME // STAGE B',
        accentGradient: 'linear-gradient(135deg, #eab308 0%, #06b6d4 55%, #2563eb 100%)',
        goldPrize: '₹16,000',
        silverPrize: '₹10,000',
        bronzePrize: '₹5,000',
      },
      {
        id: '03',
        title: 'PRODUCT ARENA',
        squad: '2–4 FOUNDERS',
        category: 'CASE & PITCH',
        players: '310+ REGISTERED',
        description:
          'Tear down real-world tech scaling bottlenecks and pitch crisp go-to-market roadmaps to judges.',
        venue: 'CONFERENCE HALL // H2',
        accentGradient: 'linear-gradient(135deg, #ec4899 0%, #f59e0b 55%, #10b981 100%)',
        goldPrize: '₹20,000',
        silverPrize: '₹12,000',
        bronzePrize: '₹6,000',
      },
    ],
  },
];

function MedalIcon({ tier }: { tier: 'gold' | 'silver' | 'bronze' }) {
  const fill = tier === 'gold' ? '#FFD233' : tier === 'silver' ? '#D6F5FF' : '#E59A6C';
  const stroke = tier === 'gold' ? '#B86E00' : tier === 'silver' ? '#4C8B99' : '#8A4624';

  return (
    <svg viewBox="0 0 64 64" style={{ width: '46px', height: '46px', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.28))' }}>
      <polygon points="32,4 56,18 56,46 32,60 8,46 8,18" fill={fill} stroke="#FFFFFF" strokeWidth="4" />
      <polygon points="32,12 49,22 49,42 32,52 15,42 15,22" fill="none" stroke={stroke} strokeWidth="2.5" />
      <path d="M23 36 L26 24 L32 29 L38 24 L41 36 Z" fill={stroke} />
    </svg>
  );
}

export const EventsPage: React.FC<EventsPageProps> = ({ onBack }) => {
  const [domainIndex, setDomainIndex] = useState(0);
  const [compIndex, setCompIndex] = useState(0);
  const [animKey, setAnimKey] = useState(0);
  const [swapDir, setSwapDir] = useState<1 | -1>(1);
  const wheelLockRef = useRef(0);
  const touchStartX = useRef<number | null>(null);

  const activeDomain = EVENT_DOMAINS[domainIndex];
  const comps = activeDomain.comps;
  const current = comps[Math.min(compIndex, comps.length - 1)];

  const stepComp = useCallback(
    (dir: 1 | -1) => {
      const now = performance.now();
      if (now - wheelLockRef.current < 260) return;
      wheelLockRef.current = now;

      setSwapDir(dir);
      setCompIndex((prev) => (prev + dir + comps.length) % comps.length);
      setAnimKey((k) => k + 1);
    },
    [comps.length]
  );

  const selectComp = useCallback(
    (idx: number) => {
      if (idx === compIndex) return;
      setSwapDir(idx > compIndex ? 1 : -1);
      setCompIndex(idx);
      setAnimKey((k) => k + 1);
    },
    [compIndex]
  );

  const selectDomain = useCallback(
    (idx: number) => {
      if (idx === domainIndex) return;
      setSwapDir(idx > domainIndex ? 1 : -1);
      setDomainIndex(idx);
      setCompIndex(0);
      setAnimKey((k) => k + 1);
    },
    [domainIndex]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepComp(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepComp(-1);
      } else if (e.key === 'Escape') {
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepComp, onBack]);

  return (
    <div
      onWheel={(e) => {
        const horizDelta =
          Math.abs(e.deltaX) >= Math.abs(e.deltaY)
            ? e.deltaX
            : e.shiftKey
              ? e.deltaY
              : 0;
        if (Math.abs(horizDelta) < 12) return;
        stepComp(horizDelta > 0 ? 1 : -1);
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
        const diff = touchStartX.current - endX;
        if (Math.abs(diff) > 35) {
          stepComp(diff > 0 ? 1 : -1);
        }
        touchStartX.current = null;
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 70,
        backgroundImage:
          "linear-gradient(rgba(10, 14, 30, 0.25), rgba(10, 14, 30, 0.36)), url('/media/events-bg.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 'clamp(16px, 2.2vw, 28px) clamp(18px, 3.2vw, 44px)',
        overflow: 'hidden',
        color: '#ffffff',
        cursor: 'auto',
      }}
    >
      {/* Top Row: Skewed Pink Active Comp Banner (Left) + Comp Dots & Back Button (Right) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          flexWrap: 'wrap',
        }}
      >
        <div
          key={`banner-${animKey}`}
          style={{
            background: '#ff127f',
            padding: '8px 28px 8px 22px',
            borderRadius: '10px',
            transform: 'skewX(-12deg)',
            boxShadow: '0 6px 0 #170e24, 0 12px 24px rgba(0, 0, 0, 0.25)',
            border: '2px solid rgba(255, 255, 255, 0.22)',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              transform: 'skewX(12deg)',
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: 'clamp(19px, 2.5vw, 29px)',
              letterSpacing: '0.03em',
              color: '#ffffff',
              textShadow: '0 3px 0 rgba(0,0,0,0.35)',
              textTransform: 'uppercase',
            }}
          >
            {current.title}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(17, 13, 34, 0.5)',
              padding: '6px 10px',
              borderRadius: '999px',
              backdropFilter: 'blur(6px)',
            }}
          >
            {comps.map((ev, idx) => {
              const active = idx === compIndex;
              return (
                <button
                  key={ev.title}
                  type="button"
                  onClick={() => selectComp(idx)}
                  aria-label={`Select ${ev.title}`}
                  style={{
                    width: active ? '24px' : '10px',
                    height: '10px',
                    borderRadius: '999px',
                    background: active ? '#ff127f' : 'rgba(255, 255, 255, 0.45)',
                    transition: 'all 0.25s ease',
                    cursor: 'pointer',
                  }}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={onBack}
            style={{
              background: '#17132b',
              color: '#ffffff',
              padding: '9px 18px',
              borderRadius: '999px',
              border: '2px solid rgba(255,255,255,0.85)',
              fontFamily: 'var(--font-tech)',
              fontWeight: 800,
              fontSize: '11px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              boxShadow: '0 4px 0 #090714',
              cursor: 'pointer',
            }}
          >
            &larr; BACK TO CONTROLLER
          </button>
        </div>
      </div>

      {/* Generous Upper Event Showcase Row with Left & Right Arrow Buttons */}
      <div
        className="fg-stage-shell"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '20px',
          width: '100%',
          maxWidth: '1240px',
          margin: 'auto',
        }}
      >
        <button
          type="button"
          onClick={() => stepComp(-1)}
          aria-label="Previous Competition"
          style={{
            width: '50px',
            height: '50px',
            borderRadius: '999px',
            background: '#17132b',
            border: '3px solid #ffffff',
            boxShadow: '0 5px 0 #090714, 0 10px 20px rgba(0,0,0,0.35)',
            color: '#ffffff',
            fontSize: '21px',
            fontWeight: 900,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
            transition: 'transform 0.16s ease, background 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#ff127f';
            e.currentTarget.style.transform = 'scale(1.06)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = '#17132b';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          &larr;
        </button>

        {/* Showcase Card + Expanded Event Details & Medals */}
        <div
          key={`card-${activeDomain.id}-${animKey}`}
          style={{
            flex: 1,
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.38fr) minmax(280px, 0.92fr)',
            gap: 'clamp(18px, 2.8vw, 40px)',
            alignItems: 'center',
            animation: `${swapDir > 0 ? 'fgSwapNext' : 'fgSwapPrev'} 0.34s cubic-bezier(0.22, 1, 0.36, 1) both`,
          }}
          className="fg-events-grid"
        >
          {/* Left Framed Event Visual Card */}
          <div
            style={{
              position: 'relative',
              height: 'clamp(280px, 42vh, 385px)',
              borderRadius: '22px',
              border: '5px solid #ffffff',
              overflow: 'hidden',
              background: current.accentGradient,
              boxShadow: '0 18px 40px rgba(17, 12, 42, 0.36)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '20px',
            }}
          >
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage:
                  'linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)',
                backgroundSize: '34px 34px',
                opacity: 0.45,
                pointerEvents: 'none',
              }}
            />

            <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                style={{
                  background: 'rgba(15, 18, 36, 0.75)',
                  padding: '5px 14px',
                  borderRadius: '999px',
                  fontFamily: 'var(--font-tech)',
                  fontSize: '10.5px',
                  fontWeight: 800,
                  letterSpacing: '0.09em',
                  border: '1px solid rgba(255,255,255,0.35)',
                }}
              >
                {activeDomain.name.toUpperCase()} // {current.id}
              </span>
              <span
                style={{
                  background: '#ffd233',
                  color: '#1b1300',
                  padding: '5px 14px',
                  borderRadius: '999px',
                  fontFamily: 'var(--font-tech)',
                  fontSize: '10.5px',
                  fontWeight: 900,
                  letterSpacing: '0.07em',
                  boxShadow: '0 3px 0 rgba(0,0,0,0.25)',
                }}
              >
                {current.category}
              </span>
            </div>

            <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', margin: 'auto 0' }}>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 900,
                  fontSize: 'clamp(28px, 3.6vw, 48px)',
                  lineHeight: 0.96,
                  textTransform: 'uppercase',
                  textShadow: '0 5px 0 rgba(0,0,0,0.28)',
                }}
              >
                {current.title}
              </div>
              <div
                style={{
                  marginTop: '10px',
                  fontFamily: 'var(--font-telemetry)',
                  fontSize: '11.5px',
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  opacity: 0.92,
                }}
              >
                {current.venue}
              </div>
            </div>

            <div
              style={{
                position: 'relative',
                zIndex: 2,
                maxWidth: '280px',
                borderRadius: '13px',
                overflow: 'hidden',
                background: 'rgba(18, 22, 34, 0.88)',
                border: '2px solid rgba(255,255,255,0.28)',
                boxShadow: '0 6px 14px rgba(0,0,0,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 13px',
                fontSize: '12px',
                fontWeight: 800,
              }}
            >
              <span>★ Advitiya Official</span>
              <span style={{ opacity: 0.78 }}>
                {String(compIndex + 1).padStart(2, '0')} / {String(comps.length).padStart(2, '0')}
              </span>
            </div>
          </div>

          {/* Right Expanded Event Details + Prize Pool Medals */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: '13px',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px' }}>
              {[current.squad, current.category, current.players].map((pill) => (
                <span
                  key={pill}
                  style={{
                    background: '#ff127f',
                    color: '#ffffff',
                    padding: '5px 13px',
                    borderRadius: '999px',
                    fontFamily: 'var(--font-tech)',
                    fontSize: '10.5px',
                    fontWeight: 900,
                    letterSpacing: '0.07em',
                    boxShadow: '0 3px 0 rgba(20, 12, 34, 0.35)',
                  }}
                >
                  {pill}
                </span>
              ))}
            </div>

            <div>
              <h2
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-display)',
                  fontWeight: 900,
                  fontSize: 'clamp(22px, 2.5vw, 33px)',
                  letterSpacing: '0.03em',
                  textTransform: 'uppercase',
                  textShadow: '0 3px 0 rgba(16, 12, 42, 0.35)',
                }}
              >
                EVENT DETAILS
              </h2>
              <p
                style={{
                  margin: '8px auto 0',
                  maxWidth: '360px',
                  fontSize: '14.5px',
                  fontWeight: 600,
                  lineHeight: 1.45,
                  color: '#ffffff',
                  textShadow: '0 2px 6px rgba(16, 12, 42, 0.35)',
                }}
              >
                {current.description}
              </p>
            </div>

            <div style={{ width: '100%', marginTop: '2px' }}>
              <h3
                style={{
                  margin: '0 0 10px',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 900,
                  fontSize: 'clamp(18px, 1.9vw, 23px)',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  textShadow: '0 3px 0 rgba(16, 12, 42, 0.3)',
                }}
              >
                PRIZE POOL
              </h3>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: '10px',
                }}
              >
                {[
                  {
                    tier: 'gold' as const,
                    label: 'GOLD',
                    headerBg: '#b87600',
                    bodyBg: 'linear-gradient(180deg, rgba(165, 196, 255, 0.45), rgba(114, 168, 255, 0.35))',
                    prize: current.goldPrize,
                    sub: '1st Place',
                  },
                  {
                    tier: 'silver' as const,
                    label: 'SILVER',
                    headerBg: '#508f9c',
                    bodyBg: 'linear-gradient(180deg, rgba(145, 206, 255, 0.42), rgba(92, 166, 255, 0.32))',
                    prize: current.silverPrize,
                    sub: '2nd Place',
                  },
                  {
                    tier: 'bronze' as const,
                    label: 'BRONZE',
                    headerBg: '#9a5430',
                    bodyBg: 'linear-gradient(180deg, rgba(145, 206, 255, 0.42), rgba(92, 166, 255, 0.32))',
                    prize: current.bronzePrize,
                    sub: '3rd Place',
                  },
                ].map((m) => (
                  <div
                    key={m.label}
                    style={{
                      borderRadius: '12px',
                      overflow: 'hidden',
                      border: '2px solid rgba(255, 255, 255, 0.55)',
                      background: m.bodyBg,
                      backdropFilter: 'blur(6px)',
                      boxShadow: '0 8px 18px rgba(17, 12, 42, 0.22)',
                    }}
                  >
                    <div
                      style={{
                        background: m.headerBg,
                        padding: '4px 8px',
                        fontFamily: 'var(--font-tech)',
                        fontWeight: 900,
                        fontSize: '11px',
                        letterSpacing: '0.06em',
                        color: '#ffffff',
                      }}
                    >
                      {m.label}
                    </div>
                    <div
                      style={{
                        padding: '10px 6px 9px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <MedalIcon tier={m.tier} />
                      <div
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontWeight: 900,
                          fontSize: '16px',
                          color: '#ffffff',
                          textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                        }}
                      >
                        {m.prize}
                      </div>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.9)' }}>
                        {m.sub}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => stepComp(1)}
          aria-label="Next Competition"
          style={{
            width: '50px',
            height: '50px',
            borderRadius: '999px',
            background: '#17132b',
            border: '3px solid #ffffff',
            boxShadow: '0 5px 0 #090714, 0 10px 20px rgba(0,0,0,0.35)',
            color: '#ffffff',
            fontSize: '21px',
            fontWeight: 900,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
            transition: 'transform 0.16s ease, background 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#ff127f';
            e.currentTarget.style.transform = 'scale(1.06)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = '#17132b';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          &rarr;
        </button>
      </div>

      {/* Bottom Plain Domains Section: "------ DOMAINS ------" + Large Pink Circular/Pill Buttons + Tiny Comp Counts */}
      <div
        style={{
          width: '100%',
          maxWidth: '1120px',
          margin: '0 auto 6px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px',
        }}
      >
        {/* Plain Line Header "------ DOMAINS ------" */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '18px',
          }}
        >
          <span
            style={{
              flex: 1,
              height: '2px',
              background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.72))',
            }}
          />
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: '13px',
              letterSpacing: '0.22em',
              color: '#ffffff',
              textTransform: 'uppercase',
              textShadow: '0 2px 6px rgba(17, 12, 42, 0.45)',
            }}
          >
            DOMAINS
          </span>
          <span
            style={{
              flex: 1,
              height: '2px',
              background: 'linear-gradient(90deg, rgba(255, 255, 255, 0.72), transparent)',
            }}
          />
        </div>

        {/* Large Circular / Pill Buttons with Domain Name + Tiny Comp Count Underneath */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '14px',
          }}
        >
          {EVENT_DOMAINS.map((dom, idx) => {
            const isSelected = idx === domainIndex;
            return (
              <button
                key={dom.id}
                type="button"
                onClick={() => selectDomain(idx)}
                style={{
                  minWidth: '170px',
                  padding: '12px 26px',
                  borderRadius: '999px',
                  background: isSelected ? '#ff127f' : 'rgba(255, 18, 127, 0.62)',
                  border: isSelected ? '3px solid #ffffff' : '2px solid rgba(255, 255, 255, 0.28)',
                  boxShadow: isSelected
                    ? '0 5px 0 #170e24, 0 10px 22px rgba(255, 18, 127, 0.35)'
                    : '0 4px 0 rgba(20, 12, 34, 0.48)',
                  color: '#ffffff',
                  display: 'inline-flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '2px',
                  cursor: 'pointer',
                  transform: isSelected ? 'translateY(-2px)' : 'none',
                  transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-tech)',
                    fontWeight: 900,
                    fontSize: '13px',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    lineHeight: 1.15,
                  }}
                >
                  {dom.name}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-telemetry)',
                    fontWeight: 800,
                    fontSize: '9px',
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: isSelected ? '#ffd233' : 'rgba(255, 255, 255, 0.85)',
                    lineHeight: 1,
                  }}
                >
                  {dom.comps.length} COMPS
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
