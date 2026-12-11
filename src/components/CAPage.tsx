import React, { useEffect, useRef, useState, type FormEvent } from 'react';

interface CAPageProps {
  onBack: () => void;
}

const ROLES = [
  {
    num: '01',
    title: 'YOU IDEATE',
    color: '#ef4444',
    desc: 'Generate innovative ideas and strategies to promote ADVITIYA.',
  },
  {
    num: '02',
    title: 'YOU PROMOTE',
    color: '#eab308',
    desc: 'Spread awareness and excitement about ADVITIYA across your campus.',
  },
  {
    num: '03',
    title: 'YOU ENGAGE',
    color: '#0284c7',
    desc: 'Connect with students and build a strong community around the event.',
  },
  {
    num: '04',
    title: 'YOU REPRESENT',
    color: '#16a34a',
    desc: "Be the face of your college at ADVITIYA's national platform.",
  },
];

const PERKS = [
  {
    title: 'Certificates of Appreciation',
    color: '#0284c7',
    desc: 'Recognizing your efforts and contributions.',
  },
  {
    title: 'Exclusive ADVITIYA Merchandise',
    color: '#ef4444',
    desc: 'Hoodies, T-shirts, and goodies to flaunt your association.',
  },
  {
    title: 'Free Passes',
    color: '#d97706',
    desc: 'Get complimentary access to workshops, sessions, and events.',
  },
  {
    title: 'Exciting Rewards',
    color: '#16a34a',
    desc: 'Win prizes and incentives based on milestone achievements.',
  },
];

function PokeballBadge({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 32 32" style={{ width: '28px', height: '28px', flexShrink: 0 }}>
      <circle cx="16" cy="16" r="14" fill="#f8fafc" stroke="#111827" strokeWidth="2.5" />
      <path d="M2 16 A14 14 0 0 1 30 16 Z" fill={color} />
      <rect x="2" y="14.5" width="28" height="3" fill="#111827" />
      <circle cx="16" cy="16" r="4.5" fill="#f8fafc" stroke="#111827" strokeWidth="2.5" />
    </svg>
  );
}

export const CAPage: React.FC<CAPageProps> = ({ onBack }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [hoverBall, setHoverBall] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const screenRef = useRef<HTMLDivElement>(null);
  const formSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modalOpen) {
        setModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !college.trim()) return;
    setSubmitted(true);
  };

  const scrollScreenBy = (dy: number) => {
    screenRef.current?.scrollBy({ top: dy, behavior: 'smooth' });
  };

  const scrollToApply = () => {
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 70,
        backgroundColor: '#091422',
        overflow: 'hidden',
        cursor: 'auto',
      }}
    >
      {/* 16:9 Stage Locked 1:1 to Background */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          width: 'max(100vw, 177.78vh)',
          height: 'max(100vh, 56.25vw)',
          backgroundImage: "url('/media/ca-forest-bg.jpg')",
          backgroundSize: '100% 100%',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        {/* Clickable Hotspot Over the Glowing Energy Orb */}
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          onMouseEnter={() => setHoverBall(true)}
          onMouseLeave={() => setHoverBall(false)}
          aria-label="Click to open Pokédex"
          style={{
            position: 'absolute',
            left: '26%',
            top: '51%',
            width: '21%',
            height: '36%',
            padding: 0,
            background: hoverBall
              ? 'radial-gradient(circle, rgba(250, 204, 21, 0.22) 0%, transparent 70%)'
              : 'transparent',
            borderRadius: '999px',
            border: 'none',
            cursor: 'pointer',
            transition: 'background 0.25s ease',
          }}
        >
          <div
            style={{
              position: 'absolute',
              bottom: '104%',
              left: '50%',
              transform: 'translateX(-50%)',
              whiteSpace: 'nowrap',
              background: hoverBall ? '#ef4444' : 'rgba(11, 18, 32, 0.92)',
              color: '#ffffff',
              padding: '7px 14px',
              borderRadius: '999px',
              border: '2px solid #facc15',
              boxShadow: '0 8px 22px rgba(0, 0, 0, 0.45)',
              fontFamily: 'var(--font-tech)',
              fontWeight: 900,
              fontSize: 'clamp(10px, 0.8vw, 13px)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              transition: 'background 0.2s ease, transform 0.2s ease',
            }}
          >
            <span
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '999px',
                background: '#facc15',
                boxShadow: '0 0 8px #facc15',
              }}
            />
            <span>CLICK TO OPEN POKEDEX</span>
          </div>
        </button>

        {/* Trainer Character Standing on the Grassy Clearing Beside the Energy Orb */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '49%',
            bottom: '10%',
            width: '18.5%',
            zIndex: 3,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              bottom: '1%',
              left: '18%',
              right: '20%',
              height: '8%',
              borderRadius: '999px',
              background: 'rgba(10, 22, 6, 0.52)',
              filter: 'blur(7px)',
            }}
          />
          <img
            src="/media/ca-companion.png"
            alt="Forest Companion"
            style={{
              position: 'relative',
              width: '100%',
              height: 'auto',
              display: 'block',
              filter: 'drop-shadow(0 8px 14px rgba(0, 0, 0, 0.35))',
            }}
          />
        </div>
      </div>

      {/* Top-Left Back Button */}
      <button
        type="button"
        onClick={onBack}
        style={{
          position: 'fixed',
          top: '18px',
          left: '24px',
          zIndex: 80,
          background: 'rgba(11, 18, 32, 0.88)',
          color: '#facc15',
          padding: '10px 18px',
          borderRadius: '999px',
          border: '2px solid #facc15',
          fontFamily: 'var(--font-tech)',
          fontWeight: 900,
          fontSize: '11px',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          cursor: 'pointer',
          backdropFilter: 'blur(6px)',
        }}
      >
        &larr; BACK TO CONTROLLER
      </button>

      {/* Authentic Red Pokédex Device Modal */}
      {modalOpen ? (
        <div
          onClick={() => setModalOpen(false)}
          onWheel={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            background: 'rgba(8, 12, 22, 0.78)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'clamp(12px, 2.5vw, 26px)',
          }}
        >
          {/* Red Pokédex Outer Shell */}
          <div
            onClick={(e) => e.stopPropagation()}
            onWheel={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '760px',
              maxHeight: '92vh',
              background: 'linear-gradient(180deg, #ff2a2a 0%, #dc2626 100%)',
              border: '4px solid #111827',
              borderRadius: '26px',
              boxShadow: '0 26px 60px rgba(0, 0, 0, 0.7), inset 0 4px 0 rgba(255,255,255,0.28)',
              padding: 'clamp(14px, 2vw, 22px)',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            {/* Top Pokédex Lens + Header + Close Button */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                paddingBottom: '10px',
                borderBottom: '3px solid #111827',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {/* Big Glowing Cyan Sensor Lens */}
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '999px',
                    background: 'radial-gradient(circle at 35% 35%, #a5f3fc 0%, #00f0ff 45%, #0284c7 100%)',
                    border: '4px solid #ffffff',
                    boxShadow: '0 0 0 3px #111827, 0 0 18px rgba(0, 240, 255, 0.75)',
                    flexShrink: 0,
                  }}
                />
                {/* Three Small Indicator LEDs */}
                <div style={{ display: 'flex', gap: '6px' }}>
                  {['#991b1b', '#facc15', '#22c55e'].map((c) => (
                    <span
                      key={c}
                      style={{
                        width: '11px',
                        height: '11px',
                        borderRadius: '999px',
                        background: c,
                        border: '2px solid #111827',
                      }}
                    />
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span
                  style={{
                    fontFamily: 'var(--font-tech)',
                    fontWeight: 900,
                    fontSize: 'clamp(11px, 1.2vw, 15px)',
                    letterSpacing: '0.1em',
                    color: '#111827',
                    textTransform: 'uppercase',
                  }}
                >
                  POKÉDEX // ADVITIYA CA
                </span>
                <PokeballBadge color="#ef4444" />
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close Pokédex"
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '999px',
                    background: '#111827',
                    color: '#ffffff',
                    fontSize: '15px',
                    fontWeight: 900,
                    cursor: 'pointer',
                    marginLeft: '4px',
                  }}
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Center Scrollable Pokédex White LCD Screen */}
            <div
              ref={screenRef}
              onWheel={(e) => e.stopPropagation()}
              style={{
                flex: 1,
                minHeight: '300px',
                maxHeight: '54vh',
                overflowY: 'auto',
                overscrollBehavior: 'contain',
                background: '#f8fafc',
                border: '4px solid #111827',
                borderRadius: '14px',
                boxShadow: 'inset 0 4px 12px rgba(0, 0, 0, 0.14)',
                padding: 'clamp(18px, 2.8vw, 28px)',
                color: '#0f172a',
                display: 'flex',
                flexDirection: 'column',
                gap: '26px',
              }}
            >
              {/* Screen Top Intro + Quick Apply */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '14px',
                  flexWrap: 'wrap',
                  paddingBottom: '16px',
                  borderBottom: '2px dashed #cbd5e1',
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-telemetry)',
                      fontSize: '10px',
                      fontWeight: 800,
                      letterSpacing: '0.16em',
                      color: '#dc2626',
                    }}
                  >
                    ENTRY #026 // CAMPUS AMBASSADOR
                  </div>
                  <h2
                    style={{
                      margin: '4px 0 0',
                      fontFamily: 'var(--font-display)',
                      fontWeight: 900,
                      fontSize: 'clamp(22px, 2.6vw, 30px)',
                      color: '#0f172a',
                    }}
                  >
                    ADVITIYA CA LEAGUE
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={scrollToApply}
                  style={{
                    padding: '10px 18px',
                    borderRadius: '999px',
                    background: '#ef4444',
                    border: '2px solid #111827',
                    boxShadow: '0 3px 0 #111827',
                    color: '#ffffff',
                    fontFamily: 'var(--font-tech)',
                    fontWeight: 900,
                    fontSize: '11px',
                    letterSpacing: '0.08em',
                    cursor: 'pointer',
                  }}
                >
                  APPLY NOW &darr;
                </button>
              </div>

              {/* Section 1: YOUR ROLE (01 - 04) */}
              <div>
                <div
                  style={{
                    fontFamily: 'var(--font-telemetry)',
                    fontSize: '10px',
                    fontWeight: 800,
                    letterSpacing: '0.18em',
                    color: '#0284c7',
                  }}
                >
                  TRAINER DUTIES
                </div>
                <h3
                  style={{
                    margin: '2px 0 14px',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 900,
                    fontSize: '24px',
                    color: '#111827',
                  }}
                >
                  YOUR ROLE
                </h3>

                <div
                  className="pokedex-grid-4"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: '12px',
                  }}
                >
                  {ROLES.map((role) => (
                    <div
                      key={role.num}
                      style={{
                        padding: '14px',
                        borderRadius: '12px',
                        background: '#ffffff',
                        border: '2px solid #e2e8f0',
                        borderLeft: `5px solid ${role.color}`,
                        boxShadow: '0 4px 10px rgba(15, 23, 42, 0.05)',
                      }}
                    >
                      <div
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontWeight: 900,
                          fontSize: '20px',
                          color: role.color,
                          lineHeight: 1,
                        }}
                      >
                        {role.num}
                      </div>
                      <div
                        style={{
                          marginTop: '6px',
                          fontFamily: 'var(--font-tech)',
                          fontWeight: 900,
                          fontSize: '12.5px',
                          color: '#0f172a',
                        }}
                      >
                        {role.title}
                      </div>
                      <p style={{ margin: '5px 0 0', fontSize: '12px', lineHeight: 1.45, color: '#475569' }}>
                        {role.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 2: PERKS */}
              <div>
                <div
                  style={{
                    fontFamily: 'var(--font-telemetry)',
                    fontSize: '10px',
                    fontWeight: 800,
                    letterSpacing: '0.18em',
                    color: '#16a34a',
                  }}
                >
                  BADGE REWARDS
                </div>
                <h3
                  style={{
                    margin: '2px 0 14px',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 900,
                    fontSize: '24px',
                    color: '#111827',
                  }}
                >
                  PERKS
                </h3>

                <div
                  className="pokedex-grid-2"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: '12px',
                  }}
                >
                  {PERKS.map((perk) => (
                    <div
                      key={perk.title}
                      style={{
                        padding: '14px',
                        borderRadius: '12px',
                        background: '#ffffff',
                        border: `2px solid ${perk.color}55`,
                        boxShadow: '0 4px 10px rgba(15, 23, 42, 0.05)',
                      }}
                    >
                      <div
                        style={{
                          fontFamily: 'var(--font-tech)',
                          fontWeight: 900,
                          fontSize: '13px',
                          color: perk.color,
                        }}
                      >
                        {perk.title}
                      </div>
                      <p style={{ margin: '5px 0 0', fontSize: '12px', lineHeight: 1.45, color: '#475569' }}>
                        {perk.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 3: APPLY FORM INSIDE POKÉDEX */}
              <div
                ref={formSectionRef}
                style={{
                  padding: '18px',
                  borderRadius: '14px',
                  background: '#fef9c3',
                  border: '2.5px solid #111827',
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-telemetry)',
                    fontSize: '10px',
                    fontWeight: 900,
                    letterSpacing: '0.16em',
                    color: '#b45309',
                  }}
                >
                  REGISTER TRAINER CARD
                </div>
                <h3
                  style={{
                    margin: '4px 0 14px',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 900,
                    fontSize: '22px',
                    color: '#111827',
                  }}
                >
                  APPLY FOR CA
                </h3>

                {submitted ? (
                  <div
                    style={{
                      padding: '16px',
                      borderRadius: '10px',
                      background: '#dcfce7',
                      border: '2px solid #16a34a',
                      color: '#14532d',
                    }}
                  >
                    <strong>Application Logged!</strong> Welcome {name} ({college}) to the ADVITIYA
                    Campus Ambassador League.
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
                  >
                    <div
                      className="pokedex-grid-2"
                      style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}
                    >
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full Name"
                        style={{
                          padding: '10px 12px',
                          borderRadius: '8px',
                          background: '#ffffff',
                          border: '2px solid #111827',
                          color: '#0f172a',
                          fontSize: '13px',
                        }}
                      />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email Address"
                        style={{
                          padding: '10px 12px',
                          borderRadius: '8px',
                          background: '#ffffff',
                          border: '2px solid #111827',
                          color: '#0f172a',
                          fontSize: '13px',
                        }}
                      />
                    </div>
                    <div
                      className="pokedex-grid-2"
                      style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}
                    >
                      <input
                        type="text"
                        required
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                        placeholder="College / Institute"
                        style={{
                          padding: '10px 12px',
                          borderRadius: '8px',
                          background: '#ffffff',
                          border: '2px solid #111827',
                          color: '#0f172a',
                          fontSize: '13px',
                        }}
                      />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Phone Number"
                        style={{
                          padding: '10px 12px',
                          borderRadius: '8px',
                          background: '#ffffff',
                          border: '2px solid #111827',
                          color: '#0f172a',
                          fontSize: '13px',
                        }}
                      />
                    </div>
                    <button
                      type="submit"
                      style={{
                        marginTop: '4px',
                        padding: '12px',
                        borderRadius: '10px',
                        background: '#16a34a',
                        border: '2px solid #111827',
                        boxShadow: '0 3px 0 #111827',
                        color: '#ffffff',
                        fontFamily: 'var(--font-tech)',
                        fontWeight: 900,
                        fontSize: '12.5px',
                        letterSpacing: '0.1em',
                        cursor: 'pointer',
                      }}
                    >
                      APPLY AS CAMPUS AMBASSADOR &rarr;
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Bottom Pokédex Slate Console (D-Pad + Lime LCD + X / Check Buttons) */}
            <div
              style={{
                background: '#64748b',
                border: '3px solid #111827',
                borderRadius: '14px',
                padding: '12px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              {/* Top Lime Status Strip */}
              <div
                style={{
                  background: '#84cc16',
                  border: '2px solid #111827',
                  borderRadius: '999px',
                  padding: '4px 14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontFamily: 'var(--font-telemetry)',
                  fontSize: '10.5px',
                  fontWeight: 900,
                  color: '#111827',
                }}
              >
                <span>ADVITIYA CA</span>
                <span>TYPE: TRAINER / LEADER</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '14px',
                }}
              >
                {/* Interactive D-Pad (Up/Down Scrolls Pokédex Screen) */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <button
                    type="button"
                    onClick={() => scrollScreenBy(-180)}
                    title="Scroll Up"
                    style={{
                      width: '32px',
                      height: '32px',
                      background: '#334155',
                      border: '2px solid #111827',
                      color: '#f8fafc',
                      fontWeight: 900,
                      cursor: 'pointer',
                    }}
                  >
                    &uarr;
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollScreenBy(180)}
                    title="Scroll Down"
                    style={{
                      width: '32px',
                      height: '32px',
                      background: '#334155',
                      border: '2px solid #111827',
                      color: '#f8fafc',
                      fontWeight: 900,
                      cursor: 'pointer',
                    }}
                  >
                    &darr;
                  </button>
                </div>

                {/* Center Lime LCD Box */}
                <div
                  style={{
                    flex: 1,
                    background: '#84cc16',
                    border: '2px solid #111827',
                    padding: '8px 12px',
                    textAlign: 'center',
                    fontFamily: 'var(--font-telemetry)',
                    fontSize: '11px',
                    fontWeight: 900,
                    color: '#111827',
                    letterSpacing: '0.06em',
                  }}
                >
                  {submitted
                    ? 'TRAINER REGISTERED!'
                    : 'SCROLL SCREEN FOR ROLE, PERKS & APPLY!'}
                </div>

                {/* Red X (Close) & Green Check (Scroll to Apply) */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    title="Close Pokédex"
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '999px',
                      background: '#ef4444',
                      border: '2px solid #111827',
                      color: '#111827',
                      fontWeight: 900,
                      cursor: 'pointer',
                    }}
                  >
                    ✕
                  </button>
                  <button
                    type="button"
                    onClick={scrollToApply}
                    title="Jump to Apply Form"
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '999px',
                      background: '#22c55e',
                      border: '2px solid #111827',
                      color: '#111827',
                      fontWeight: 900,
                      cursor: 'pointer',
                    }}
                  >
                    ✓
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
