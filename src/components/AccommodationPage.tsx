import React, { useEffect, useState, type FormEvent } from 'react';

interface AccommodationPageProps {
  onBack: () => void;
}

const STAY_PLANS = [
  { id: '01', label: 'One Day', price: '₹200', accent: '#4ade80' },
  { id: '02', label: 'Two Days', price: '₹400', accent: '#facc15' },
  { id: '03', label: 'Three Days', price: '₹600', accent: '#38bdf8' },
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
    accent: '#4ade80',
    text: 'Flexible timings based on event schedule. Early check-in available on request.',
  },
  {
    title: 'Security',
    icon: '🛡️',
    accent: '#38bdf8',
    text: '24/7 security personnel and CCTV surveillance for your safety.',
  },
  {
    title: 'Meals',
    icon: '🍽️',
    accent: '#facc15',
    text: 'Basic meals can be arranged at an additional cost. Please inquire during booking.',
  },
  {
    title: 'Requirements',
    icon: '📋',
    accent: '#fb923c',
    text: 'Valid ID proof and college ID card mandatory at the time of check-in.',
  },
];

const mcPanelStyle = (borderColor = '#57534e'): React.CSSProperties => ({
  background: 'rgba(20, 24, 20, 0.94)',
  border: `3px solid ${borderColor}`,
  boxShadow:
    'inset 0 2px 0 rgba(255,255,255,0.14), inset 0 -4px 0 rgba(0,0,0,0.5), 0 18px 42px rgba(0,0,0,0.65)',
});

export const AccommodationPage: React.FC<AccommodationPageProps> = ({ onBack }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [villagerHover, setVillagerHover] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('02');
  const [activeForm, setActiveForm] = useState<string | null>(null);
  const [guestName, setGuestName] = useState('');
  const [guestCollege, setGuestCollege] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeForm) setActiveForm(null);
        else if (modalOpen) setModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, activeForm]);

  const handleBookingSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestPhone.trim()) return;
    setSubmitted(true);
  };

  const activePlanObj = STAY_PLANS.find((p) => p.id === selectedPlan) ?? STAY_PLANS[1];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 70,
        backgroundColor: '#0e1612',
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
          backgroundImage: "url('/media/minecraft-bg.jpg')",
          backgroundSize: '100% 100%',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        {/* Minecraft Sheep Placed on the Grassy Lawn */}
        <div
          style={{
            position: 'absolute',
            left: '57.5%',
            top: '62.5%',
            width: '9.2%',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              bottom: '2%',
              left: '16%',
              right: '14%',
              height: '16%',
              borderRadius: '999px',
              background: 'rgba(10, 18, 10, 0.55)',
              filter: 'blur(6px)',
            }}
          />
          <img
            src="/media/sheep.png"
            alt="Minecraft Sheep on Grass"
            style={{
              position: 'relative',
              width: '100%',
              height: 'auto',
              display: 'block',
              filter: 'drop-shadow(0 6px 10px rgba(0, 0, 0, 0.35))',
            }}
          />
        </div>

        {/* Interactive Minecraft Villager Near Sheep */}
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          onMouseEnter={() => setVillagerHover(true)}
          onMouseLeave={() => setVillagerHover(false)}
          aria-label="Click to talk"
          style={{
            position: 'absolute',
            left: '68.5%',
            top: '52.5%',
            width: '7.4%',
            padding: 0,
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            transform: villagerHover ? 'translateY(-6px) scale(1.04)' : 'translateY(0) scale(1)',
            transition: 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Floating Label Above Villager */}
          <div
            style={{
              position: 'absolute',
              bottom: '104%',
              left: '50%',
              transform: 'translateX(-50%)',
              whiteSpace: 'nowrap',
              background: villagerHover ? '#16a34a' : 'rgba(15, 22, 18, 0.92)',
              color: '#ffffff',
              padding: '7px 14px',
              borderRadius: '6px',
              border: '2px solid #86efac',
              boxShadow: 'inset 0 -3px 0 rgba(0,0,0,0.4), 0 8px 20px rgba(0, 0, 0, 0.45)',
              fontFamily: 'var(--font-tech)',
              fontWeight: 900,
              fontSize: 'clamp(10px, 0.8vw, 13px)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              transition: 'background 0.2s ease',
            }}
          >
            <span
              style={{
                width: '7px',
                height: '7px',
                background: '#fde047',
                boxShadow: '0 0 8px #fde047',
              }}
            />
            <span>CLICK TO TALK</span>
          </div>

          {/* Ground Contact Shadow */}
          <div
            style={{
              position: 'absolute',
              bottom: '1%',
              left: '14%',
              right: '14%',
              height: '12%',
              borderRadius: '999px',
              background: 'rgba(10, 18, 10, 0.58)',
              filter: 'blur(6px)',
            }}
          />

          <img
            src="/media/villager.png"
            alt="Minecraft Villager"
            style={{
              position: 'relative',
              width: '100%',
              height: 'auto',
              display: 'block',
              filter: villagerHover
                ? 'drop-shadow(0 0 14px rgba(134, 239, 172, 0.7))'
                : 'drop-shadow(0 8px 14px rgba(0, 0, 0, 0.4))',
            }}
          />
        </button>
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
          background: 'rgba(20, 24, 20, 0.88)',
          color: '#ffffff',
          padding: '10px 18px',
          border: '2px solid #86efac',
          boxShadow: 'inset 0 -3px 0 rgba(0,0,0,0.45)',
          fontFamily: 'var(--font-tech)',
          fontWeight: 800,
          fontSize: '11px',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          cursor: 'pointer',
          backdropFilter: 'blur(6px)',
        }}
      >
        &larr; BACK TO CONTROLLER
      </button>

      {/* Minecraft-Themed Spacious, Scrollable Accommodation Details Modal */}
      {modalOpen ? (
        <div
          onClick={() => setModalOpen(false)}
          onWheel={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            background: 'rgba(10, 14, 10, 0.72)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'clamp(14px, 3vw, 32px)',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onWheel={(e) => e.stopPropagation()}
            style={{
              ...mcPanelStyle('#4ade80'),
              position: 'relative',
              width: '100%',
              maxWidth: '1040px',
              maxHeight: '86vh',
              overflowY: 'auto',
              overscrollBehavior: 'contain',
              borderTop: '6px solid #4ade80',
              padding: 'clamp(26px, 4vw, 46px)',
              color: '#f8fafc',
              display: 'flex',
              flexDirection: 'column',
              gap: '32px',
            }}
          >
            {/* Sticky Cross Close Button */}
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close Accommodation Details"
              style={{
                position: 'sticky',
                top: 0,
                alignSelf: 'flex-end',
                zIndex: 10,
                width: '40px',
                height: '40px',
                background: '#27272a',
                border: '2px solid #86efac',
                boxShadow: 'inset 0 -3px 0 #09090b',
                color: '#ffffff',
                fontSize: '18px',
                fontWeight: 900,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
                marginBottom: '-24px',
              }}
            >
              ✕
            </button>

            {/* Section 1: Hero Intro + 3 Room Form Buttons */}
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
              <span
                style={{
                  padding: '6px 16px',
                  background: 'rgba(34, 197, 94, 0.16)',
                  border: '2px solid #4ade80',
                  fontFamily: 'var(--font-telemetry)',
                  fontSize: '11px',
                  letterSpacing: '0.18em',
                  color: '#86efac',
                }}
              >
                VILLAGER INN &bull; ACCOMMODATION
              </span>

              <h1
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-display)',
                  fontWeight: 900,
                  fontSize: 'clamp(34px, 5vw, 56px)',
                  lineHeight: 1,
                  letterSpacing: '0.04em',
                  color: '#ffffff',
                  textShadow: '0 4px 0 #14532d',
                }}
              >
                ACCOMMODATION
              </h1>

              <p
                style={{
                  margin: 0,
                  maxWidth: '640px',
                  padding: '16px 24px',
                  background: 'rgba(15, 20, 16, 0.72)',
                  border: '2px solid #52525b',
                  fontSize: '14.5px',
                  lineHeight: 1.6,
                  color: '#e2e8f0',
                }}
              >
                Experience comfort and convenience during ADVITIYA. Book your stay with us and
                enjoy hassle-free accommodation at affordable rates.
              </p>

              {/* 3 Registration Form Buttons */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: '14px',
                  marginTop: '6px',
                }}
              >
                {ROOM_FORMS.map((form) => (
                  <button
                    key={form.id}
                    type="button"
                    onClick={() => {
                      setActiveForm(form.label);
                      setSubmitted(false);
                    }}
                    style={{
                      padding: '13px 24px',
                      background: 'linear-gradient(180deg, #16a34a 0%, #15803d 100%)',
                      border: '2px solid #86efac',
                      boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.28), inset 0 -4px 0 #052e16',
                      color: '#ffffff',
                      fontFamily: 'var(--font-tech)',
                      fontWeight: 900,
                      fontSize: '13px',
                      letterSpacing: '0.04em',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <span>{form.icon}</span>
                    <span>{form.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Inline Booking Form Box when a Form Button is Clicked */}
            {activeForm ? (
              <div
                style={{
                  padding: '24px',
                  background: 'rgba(15, 22, 17, 0.88)',
                  border: '2px solid #86efac',
                  boxShadow: 'inset 0 -4px 0 rgba(0,0,0,0.45)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontFamily: 'var(--font-telemetry)', fontSize: '10px', color: '#fde047' }}>
                      SELECTED PLAN: {activePlanObj.label.toUpperCase()} ({activePlanObj.price} PER PERSON)
                    </div>
                    <h3 style={{ margin: '4px 0 0', fontSize: '20px', fontWeight: 800 }}>
                      {activeForm}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveForm(null)}
                    style={{ color: '#94a3b8', fontSize: '16px', cursor: 'pointer' }}
                  >
                    ✕
                  </button>
                </div>

                {submitted ? (
                  <div style={{ padding: '16px', background: 'rgba(34, 197, 94, 0.16)', border: '2px solid #4ade80' }}>
                    <strong>Stay Request Logged:</strong> {guestName} — {activeForm} ({activePlanObj.label}, {activePlanObj.price})
                  </div>
                ) : (
                  <form
                    onSubmit={handleBookingSubmit}
                    className="mc-booking-row"
                    style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '12px' }}
                  >
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Full Name"
                      style={{
                        padding: '11px 14px',
                        background: '#0d110e',
                        border: '2px solid #52525b',
                        color: '#ffffff',
                        fontSize: '13px',
                      }}
                    />
                    <input
                      type="text"
                      value={guestCollege}
                      onChange={(e) => setGuestCollege(e.target.value)}
                      placeholder="College Name"
                      style={{
                        padding: '11px 14px',
                        background: '#0d110e',
                        border: '2px solid #52525b',
                        color: '#ffffff',
                        fontSize: '13px',
                      }}
                    />
                    <input
                      type="tel"
                      required
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="Phone Number"
                      style={{
                        padding: '11px 14px',
                        background: '#0d110e',
                        border: '2px solid #52525b',
                        color: '#ffffff',
                        fontSize: '13px',
                      }}
                    />
                    <button
                      type="submit"
                      style={{
                        padding: '11px 16px',
                        background: '#22c55e',
                        border: '2px solid #86efac',
                        boxShadow: 'inset 0 -3px 0 #052e16',
                        color: '#052e16',
                        fontWeight: 900,
                        fontSize: '12px',
                        letterSpacing: '0.06em',
                        cursor: 'pointer',
                      }}
                    >
                      SUBMIT REQUEST
                    </button>
                  </form>
                )}
              </div>
            ) : null}

            {/* Section 2: Accommodation Plans (Choose Your Stay) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div style={{ textAlign: 'center' }}>
                <div
                  style={{
                    fontFamily: 'var(--font-telemetry)',
                    fontSize: '10.5px',
                    letterSpacing: '0.2em',
                    color: '#fde047',
                  }}
                >
                  ACCOMMODATION PLANS
                </div>
                <h2
                  style={{
                    margin: '6px 0 0',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 900,
                    fontSize: 'clamp(24px, 3vw, 34px)',
                    color: '#ffffff',
                    textShadow: '0 3px 0 #14532d',
                  }}
                >
                  CHOOSE YOUR STAY
                </h2>
              </div>

              <div
                className="mc-plans-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: '18px',
                }}
              >
                {STAY_PLANS.map((plan) => {
                  const active = selectedPlan === plan.id;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedPlan(plan.id)}
                      style={{
                        textAlign: 'left',
                        padding: '24px',
                        background: active ? 'rgba(26, 36, 28, 0.92)' : 'rgba(14, 18, 15, 0.78)',
                        border: `3px solid ${active ? plan.accent : '#52525b'}`,
                        boxShadow: active
                          ? `0 0 22px ${plan.accent}33, inset 0 -4px 0 rgba(0,0,0,0.45)`
                          : 'inset 0 -4px 0 rgba(0,0,0,0.45)',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <div
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontWeight: 900,
                          fontSize: '32px',
                          color: plan.accent,
                          lineHeight: 1,
                        }}
                      >
                        {plan.id}
                      </div>
                      <div
                        style={{
                          marginTop: '12px',
                          fontSize: '15px',
                          fontWeight: 800,
                          color: '#bbf7d0',
                        }}
                      >
                        {plan.label}
                      </div>
                      <div style={{ marginTop: '6px', display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                        <span
                          style={{
                            fontFamily: 'var(--font-display)',
                            fontWeight: 900,
                            fontSize: '30px',
                            color: '#ffffff',
                          }}
                        >
                          {plan.price}
                        </span>
                        <span style={{ fontSize: '12.5px', color: '#94a3b8' }}>per person</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Section 3: Important Information (2x2 Grid with Generous Space) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <h2
                style={{
                  margin: 0,
                  textAlign: 'center',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 900,
                  fontSize: 'clamp(22px, 2.8vw, 32px)',
                  color: '#86efac',
                  textShadow: '0 3px 0 #14532d',
                }}
              >
                IMPORTANT INFORMATION
              </h2>

              <div
                className="mc-info-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: '18px',
                }}
              >
                {INFO_CARDS.map((card) => (
                  <div
                    key={card.title}
                    style={{
                      padding: '22px 24px',
                      background: 'rgba(14, 18, 15, 0.82)',
                      border: `2px solid ${card.accent}66`,
                      boxShadow: 'inset 0 -3px 0 rgba(0,0,0,0.45)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                    }}
                  >
                    <div style={{ fontSize: '24px', lineHeight: 1 }}>{card.icon}</div>
                    <h3
                      style={{
                        margin: 0,
                        fontSize: '16px',
                        fontWeight: 800,
                        color: card.accent,
                      }}
                    >
                      {card.title}
                    </h3>
                    <p style={{ margin: 0, fontSize: '13.5px', lineHeight: 1.55, color: '#cbd5e1' }}>
                      {card.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
