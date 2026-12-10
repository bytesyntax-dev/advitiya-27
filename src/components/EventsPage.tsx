import React, { useCallback, useEffect, useRef, useState } from 'react';

interface EventsPageProps {
  onBack: () => void;
}

interface DummyEvent {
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

const DUMMY_EVENTS: DummyEvent[] = [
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
    title: 'ROBOWARS ARENA',
    squad: 'MAX 4',
    category: 'COMBAT',
    players: '180+ REGISTERED',
    description:
      'Dodge the spinners, outlast rival bots, and push opponents off the arena platform!',
    venue: 'MECHA DOME // BAY 02',
    accentGradient: 'linear-gradient(135deg, #db2777 0%, #f97316 55%, #facc15 100%)',
    goldPrize: '₹30,000',
    silverPrize: '₹18,000',
    bronzePrize: '₹10,000',
  },
  {
    id: '03',
    title: 'CIPHER RACE',
    squad: 'SOLO / DUO',
    category: 'CODING RACE',
    players: '540+ REGISTERED',
    description:
      'Sprint through algorithmic obstacles and debug checkpoints before the timer runs out!',
    venue: 'CYBER LAB // STAGE 03',
    accentGradient: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 55%, #6366f1 100%)',
    goldPrize: '₹15,000',
    silverPrize: '₹10,000',
    bronzePrize: '₹5,000',
  },
  {
    id: '04',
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
    id: '05',
    title: 'NEURAL BLUNDERDOME',
    squad: '2–3 PLAYERS',
    category: 'AI / ML',
    players: '260+ REGISTERED',
    description:
      'Train autonomous agents to navigate chaotic digital obstacle courses in real time!',
    venue: 'NEXUS HALL // LAB 05',
    accentGradient: 'linear-gradient(135deg, #10b981 0%, #06b6d4 52%, #3b82f6 100%)',
    goldPrize: '₹20,000',
    silverPrize: '₹12,000',
    bronzePrize: '₹8,000',
  },
];

function MedalIcon({ tier }: { tier: 'gold' | 'silver' | 'bronze' }) {
  const fill =
    tier === 'gold' ? '#FFD233' : tier === 'silver' ? '#D6F5FF' : '#E59A6C';
  const stroke =
    tier === 'gold' ? '#B86E00' : tier === 'silver' ? '#4C8B99' : '#8A4624';

  return (
    <svg viewBox="0 0 64 64" style={{ width: '54px', height: '54px', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.28))' }}>
      <polygon
        points="32,4 56,18 56,46 32,60 8,46 8,18"
        fill={fill}
        stroke="#FFFFFF"
        strokeWidth="4"
      />
      <polygon
        points="32,12 49,22 49,42 32,52 15,42 15,22"
        fill="none"
        stroke={stroke}
        strokeWidth="2.5"
      />
      <path
        d="M23 36 L26 24 L32 29 L38 24 L41 36 Z"
        fill={stroke}
      />
    </svg>
  );
}

export const EventsPage: React.FC<EventsPageProps> = ({ onBack }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [animKey, setAnimKey] = useState(0);
  const wheelLockRef = useRef(0);
  const touchStartY = useRef<number | null>(null);

  const stepEvent = useCallback((dir: 1 | -1) => {
    const now = performance.now();
    if (now - wheelLockRef.current < 360) return;
    wheelLockRef.current = now;

    setActiveIndex((prev) => {
      const next = (prev + dir + DUMMY_EVENTS.length) % DUMMY_EVENTS.length;
      return next;
    });
    setAnimKey((k) => k + 1);
  }, []);

  const selectEvent = useCallback((idx: number) => {
    setActiveIndex(idx);
    setAnimKey((k) => k + 1);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        stepEvent(1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        stepEvent(-1);
      } else if (e.key === 'Escape') {
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepEvent, onBack]);

  const current = DUMMY_EVENTS[activeIndex];

  return (
    <div
      onWheel={(e) => {
        if (Math.abs(e.deltaY) < 8) return;
        stepEvent(e.deltaY > 0 ? 1 : -1);
      }}
      onTouchStart={(e) => {
        touchStartY.current = e.touches[0]?.clientY ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartY.current === null) return;
        const endY = e.changedTouches[0]?.clientY ?? touchStartY.current;
        const diff = touchStartY.current - endY;
        if (Math.abs(diff) > 35) {
          stepEvent(diff > 0 ? 1 : -1);
        }
        touchStartY.current = null;
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 70,
        backgroundImage:
          "linear-gradient(rgba(10, 14, 30, 0.25), rgba(10, 14, 30, 0.35)), url('/media/events-bg.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 'clamp(16px, 2.6vw, 32px) clamp(18px, 3.5vw, 48px)',
        overflowY: 'auto',
        color: '#ffffff',
        cursor: 'auto',
      }}
    >
      {/* Top Row: Skewed Pink Event Banner (Left) + Round Switcher & Back (Right) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
        }}
      >
        <div
          key={`banner-${animKey}`}
          style={{
            background: '#ff127f',
            padding: '10px 30px 10px 24px',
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
              fontSize: 'clamp(22px, 3vw, 34px)',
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
          {/* Quick Round Selector Dots */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(17, 13, 34, 0.48)',
              padding: '6px 10px',
              borderRadius: '999px',
              backdropFilter: 'blur(6px)',
            }}
          >
            {DUMMY_EVENTS.map((ev, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => selectEvent(idx)}
                  aria-label={`Select ${ev.title}`}
                  style={{
                    width: active ? '26px' : '10px',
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
              padding: '10px 18px',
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

      {/* Center Content: Left White-Framed Event Card + Right Event Details & Medal Prize Pool */}
      <div
        key={`card-${animKey}`}
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.55fr) minmax(290px, 0.95fr)',
          gap: 'clamp(20px, 3vw, 44px)',
          alignItems: 'center',
          maxWidth: '1320px',
          width: '100%',
          margin: 'auto',
          padding: '18px 0',
          animation: 'fgCardSwap 0.36s cubic-bezier(0.22, 1, 0.36, 1) both',
        }}
        className="fg-events-grid"
      >
        {/* Left: Big White-Framed Event Card */}
        <div
          style={{
            position: 'relative',
            aspectRatio: '16 / 9.5',
            borderRadius: '22px',
            border: '5px solid #ffffff',
            overflow: 'hidden',
            background: current.accentGradient,
            boxShadow: '0 18px 42px rgba(17, 12, 42, 0.35)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '22px',
          }}
        >
          {/* Decorative Blueprint / Arcade Grid Overlay inside Card */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
              opacity: 0.45,
              pointerEvents: 'none',
            }}
          />

          {/* Card Top Tag */}
          <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span
              style={{
                background: 'rgba(15, 18, 36, 0.72)',
                padding: '6px 14px',
                borderRadius: '999px',
                fontFamily: 'var(--font-tech)',
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '0.1em',
                border: '1px solid rgba(255,255,255,0.35)',
              }}
            >
              ROUND {current.id} // {current.category}
            </span>
            <span
              style={{
                background: '#ffd233',
                color: '#1b1300',
                padding: '6px 14px',
                borderRadius: '999px',
                fontFamily: 'var(--font-tech)',
                fontSize: '11px',
                fontWeight: 900,
                letterSpacing: '0.08em',
                boxShadow: '0 3px 0 rgba(0,0,0,0.25)',
              }}
            >
              DUMMY PREVIEW
            </span>
          </div>

          {/* Center Card Graphic Placeholder */}
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              textAlign: 'center',
              margin: 'auto 0',
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 900,
                fontSize: 'clamp(34px, 4.5vw, 62px)',
                lineHeight: 0.95,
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
                fontSize: '12px',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                opacity: 0.92,
              }}
            >
              {current.venue}
            </div>
          </div>

          {/* Bottom-Left Fall Guys Style Organizer Pill Box */}
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              maxWidth: '300px',
              borderRadius: '14px',
              overflow: 'hidden',
              background: 'rgba(18, 22, 34, 0.88)',
              border: '2px solid rgba(255,255,255,0.28)',
              boxShadow: '0 6px 16px rgba(0,0,0,0.3)',
            }}
          >
            <div
              style={{
                padding: '7px 12px',
                background: 'rgba(0,0,0,0.45)',
                fontFamily: 'var(--font-tech)',
                fontSize: '12px',
                fontWeight: 800,
                display: 'flex',
                justifyContent: 'space-between',
              }}
            >
              <span>Advitiya Arena</span>
              <span style={{ opacity: 0.75 }}>{current.id} / 05</span>
            </div>
            <div style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '999px',
                  background: '#ffd233',
                  color: '#1b1300',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: '13px',
                  flexShrink: 0,
                }}
              >
                ★
              </span>
              <div style={{ fontSize: '12px', lineHeight: 1.25 }}>
                <div style={{ fontWeight: 800 }}>Advitiya Official</div>
                <div style={{ opacity: 0.75, fontSize: '11px' }}>Entry Open • Scroll for Next</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Event Details + Gold/Silver/Bronze Prize Pool Medals */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '14px',
          }}
        >
          {/* Pink Pill Metadata Tags */}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px' }}>
            {[current.squad, current.category, current.players].map((pill) => (
              <span
                key={pill}
                style={{
                  background: '#ff127f',
                  color: '#ffffff',
                  padding: '5px 14px',
                  borderRadius: '999px',
                  fontFamily: 'var(--font-tech)',
                  fontSize: '11px',
                  fontWeight: 900,
                  letterSpacing: '0.07em',
                  boxShadow: '0 3px 0 rgba(20, 12, 34, 0.35)',
                }}
              >
                {pill}
              </span>
            ))}
          </div>

          {/* Event Details Heading + Copy */}
          <div>
            <h2
              style={{
                margin: 0,
                fontFamily: 'var(--font-display)',
                fontWeight: 900,
                fontSize: 'clamp(26px, 2.8vw, 38px)',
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
                maxWidth: '340px',
                fontSize: '15px',
                fontWeight: 700,
                lineHeight: 1.4,
                color: '#ffffff',
                textShadow: '0 2px 6px rgba(16, 12, 42, 0.35)',
              }}
            >
              {current.description}
            </p>
          </div>

          {/* Prize Pool Medals (Gold / Silver / Bronze) */}
          <div style={{ width: '100%', marginTop: '4px' }}>
            <h3
              style={{
                margin: '0 0 10px',
                fontFamily: 'var(--font-display)',
                fontWeight: 900,
                fontSize: 'clamp(20px, 2.1vw, 26px)',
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
                      padding: '5px 8px',
                      fontFamily: 'var(--font-tech)',
                      fontWeight: 900,
                      fontSize: '12px',
                      letterSpacing: '0.06em',
                      color: '#ffffff',
                    }}
                  >
                    {m.label}
                  </div>
                  <div
                    style={{
                      padding: '12px 6px 10px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <MedalIcon tier={m.tier} />
                    <div
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontWeight: 900,
                        fontSize: '17px',
                        color: '#ffffff',
                        textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                      }}
                    >
                      {m.prize}
                    </div>
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        color: 'rgba(255,255,255,0.9)',
                      }}
                    >
                      {m.sub}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Scroll Prompt */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontFamily: 'var(--font-tech)',
            fontWeight: 900,
            fontSize: '13px',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            textShadow: '0 2px 4px rgba(0,0,0,0.25)',
          }}
        >
          <span
            style={{
              width: '14px',
              height: '14px',
              borderRadius: '999px',
              background: '#ffffff',
              display: 'inline-block',
              animation: 'psTargetPulse 1.8s infinite',
            }}
          />
          <span>SCROLL TO SWITCH EVENTS ({current.id} / 05)</span>
        </div>

        <button
          type="button"
          onClick={() => stepEvent(1)}
          style={{
            background: '#ff127f',
            color: '#ffffff',
            padding: '8px 18px',
            borderRadius: '999px',
            fontFamily: 'var(--font-tech)',
            fontWeight: 900,
            fontSize: '11px',
            letterSpacing: '0.08em',
            boxShadow: '0 4px 0 #170e24',
            cursor: 'pointer',
          }}
        >
          NEXT EVENT &rarr;
        </button>
      </div>
    </div>
  );
};
