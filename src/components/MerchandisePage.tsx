import React, { useEffect, useRef, useState } from 'react';

interface MerchandisePageProps {
  onBack: () => void;
}

interface MerchSlot {
  id: string;
  name: string;
  price: string;
  tier: string;
  accent: string;
  image: string;
  sizes: string[];
  left: string;
  top: string;
  width: string;
  height: string;
}

const MERCH_SLOTS: MerchSlot[] = [
  {
    id: 'hoodie',
    name: 'AETHERIUM HOODIE',
    price: '₹1,299',
    tier: 'DELUXE',
    accent: '#00e5ff',
    image: '/media/merch-1.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    left: '15.5%',
    top: '28.5%',
    width: '11.7%',
    height: '52%',
  },
  {
    id: 'tee',
    name: 'TACTICAL TEE',
    price: '₹699',
    tier: 'SELECT',
    accent: '#38bdf8',
    image: '/media/merch-2.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    left: '28.8%',
    top: '27.5%',
    width: '12.1%',
    height: '54%',
  },
  {
    id: 'jacket',
    name: 'ARCADE VARSITY',
    price: '₹1,999',
    tier: 'EXCLUSIVE',
    accent: '#ff4655',
    image: '/media/merch-3.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    left: '42.2%',
    top: '25.8%',
    width: '12.6%',
    height: '57%',
  },
  {
    id: 'cap',
    name: 'DELTA SNAPBACK',
    price: '₹499',
    tier: 'PREMIUM',
    accent: '#facc15',
    image: '/media/merch-4.jpg',
    sizes: ['FREE SIZE'],
    left: '56.3%',
    top: '27.5%',
    width: '12.1%',
    height: '54%',
  },
  {
    id: 'deskmat',
    name: 'CYBER DESKMAT',
    price: '₹799',
    tier: 'PRO KIT',
    accent: '#4ade80',
    image: '/media/merch-5.jpg',
    sizes: ['900×400 MM'],
    left: '69.7%',
    top: '28.5%',
    width: '11.7%',
    height: '52%',
  },
];

export const MerchandisePage: React.FC<MerchandisePageProps> = ({ onBack }) => {
  const [selectedId, setSelectedId] = useState<string>('jacket');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [orderItem, setOrderItem] = useState<MerchSlot | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [orderPlaced, setOrderPlaced] = useState(false);
  const sparksCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Rising Valorant Fire Embers & Sparks Canvas
  useEffect(() => {
    const canvas = sparksCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const palette = ['#ff4655', '#ff7b29', '#ffb347', '#ffd233'];
    const sparks = Array.from({ length: 65 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.1 + Math.random() * 2.4,
      vy: 0.45 + Math.random() * 1.15,
      vx: (Math.random() - 0.5) * 0.45,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.6,
      color: palette[Math.floor(Math.random() * palette.length)],
    }));

    const render = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      for (const s of sparks) {
        s.y -= s.vy;
        s.x += s.vx + Math.sin(t * 0.0015 + s.phase) * 0.28;

        if (s.y < -12) {
          s.y = height + 12;
          s.x = Math.random() * width;
        }
        if (s.x < -12) s.x = width + 12;
        if (s.x > width + 12) s.x = -12;

        const flicker = 0.7 + 0.3 * Math.sin(t * 0.006 + s.phase);
        const a = s.alpha * flicker;

        ctx.save();
        ctx.globalAlpha = a;
        ctx.shadowBlur = 12;
        ctx.shadowColor = s.color;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.removeEventListener('resize', onResize);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const openOrder = (item: MerchSlot) => {
    setSelectedId(item.id);
    setSelectedSize(item.sizes[1] ?? item.sizes[0]);
    setOrderPlaced(false);
    setOrderItem(item);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 70,
        backgroundColor: '#06131e',
        overflow: 'hidden',
        color: '#ece8e1',
        cursor: 'auto',
      }}
    >
      {/* 16:9 Stage Locked 1:1 to Background Slots */}
      <div
        className="val-stage-16x9"
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          width: 'max(100vw, 177.78vh)',
          height: 'max(100vh, 56.25vw)',
          backgroundImage: "url('/media/merch-bg.png')",
          backgroundSize: '100% 100%',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        {MERCH_SLOTS.map((item) => {
          const isHovered = hoveredId === item.id;
          const isSelected = selectedId === item.id;
          const isLit = isHovered || (!hoveredId && isSelected);
          return (
            <React.Fragment key={item.id}>
              {/* Background Colored Spotlight & Vertical Aura Behind Hovered Card */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: item.left,
                  top: item.top,
                  width: item.width,
                  height: item.height,
                  pointerEvents: 'none',
                  zIndex: 1,
                  opacity: isHovered ? 1 : isLit ? 0.45 : 0,
                  transform: isHovered ? 'scale(1.55)' : 'scale(1.15)',
                  transition: 'opacity 0.35s ease, transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
                  background: `radial-gradient(ellipse at 50% 48%, ${item.accent}88 0%, ${item.accent}33 42%, transparent 75%)`,
                  filter: 'blur(34px)',
                }}
              />

              <div
                onClick={() => setSelectedId(item.id)}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                style={{
                  position: 'absolute',
                  left: item.left,
                  top: item.top,
                  width: item.width,
                  height: item.height,
                  zIndex: isHovered ? 8 : 2,
                  display: 'flex',
                  flexDirection: 'column',
                  cursor: 'pointer',
                  transition: 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), filter 0.28s ease',
                  transform: isHovered
                    ? 'translateY(-10px) scale(1.04)'
                    : isSelected
                      ? 'translateY(-5px) scale(1.015)'
                      : 'translateY(0) scale(1)',
                  filter: isHovered
                    ? `drop-shadow(0 0 26px ${item.accent}aa)`
                    : isSelected
                      ? `drop-shadow(0 0 16px ${item.accent}55)`
                      : 'drop-shadow(0 12px 24px rgba(0,0,0,0.55))',
                }}
              >
              {/* Exact Valorant Shield / V-Chevron Banner Silhouette */}
              <div
                style={{
                  position: 'relative',
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  background: 'linear-gradient(180deg, rgba(10, 22, 34, 0.94) 0%, rgba(8, 18, 28, 0.88) 78%, rgba(6, 14, 22, 0.96) 100%)',
                  clipPath: 'polygon(0 0, 100% 0, 100% 79%, 50% 94%, 0 79%)',
                }}
              >
                {/* Thin Outer Geometric Frame */}
                <svg
                  viewBox="0 0 100 180"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    pointerEvents: 'none',
                    zIndex: 5,
                  }}
                >
                  <polygon
                    points="1,1 99,1 99,142 50,169 1,142"
                    fill="none"
                    stroke={isLit ? item.accent : 'rgba(236, 232, 225, 0.42)'}
                    strokeWidth={isHovered ? '1.8' : '1.2'}
                  />
                  {/* Left & Right Glowing Angled Wing Slashes */}
                  <polygon
                    points="8,143 32,156 29,161 5,148"
                    fill={isLit ? '#fff6c4' : 'rgba(245, 232, 184, 0.85)'}
                  />
                  <polygon
                    points="92,143 68,156 71,161 95,148"
                    fill={isLit ? '#fff6c4' : 'rgba(245, 232, 184, 0.85)'}
                  />
                </svg>

                {/* Upper Merch Photo (~62% height) */}
                <div
                  style={{
                    position: 'relative',
                    height: '62%',
                    width: '100%',
                    overflow: 'hidden',
                    background: '#0b1a26',
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                      transform: isHovered ? 'scale(1.06)' : 'scale(1)',
                      transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  />
                  {/* Valorant Diagonal Sheen Sweep on Hover */}
                  <div
                    className={`val-sheen ${isHovered ? 'is-active' : ''}`}
                    aria-hidden="true"
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'linear-gradient(180deg, transparent 55%, rgba(8, 18, 28, 0.95) 100%)',
                    }}
                  />
                </div>

                {/* Status Label + Cream/Gold Nameplate Bar + Price */}
                <div
                  style={{
                    position: 'relative',
                    zIndex: 3,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    marginTop: '-6px',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-telemetry)',
                      fontSize: 'clamp(7px, 0.5vw, 9px)',
                      letterSpacing: '0.14em',
                      color: '#ece8e1',
                      marginBottom: '2px',
                    }}
                  >
                    {item.tier}
                  </span>

                  {/* Bright Gold/Cream Nameplate Strip */}
                  <div
                    style={{
                      width: '100%',
                      background: isLit
                        ? 'linear-gradient(90deg, #e7d17e 0%, #fff1a8 50%, #e7d17e 100%)'
                        : 'linear-gradient(90deg, #d8c273 0%, #f3e39a 50%, #d8c273 100%)',
                      color: '#141a21',
                      padding: '4px 6px',
                      textAlign: 'center',
                      fontFamily: 'var(--font-tech)',
                      fontWeight: 900,
                      fontSize: 'clamp(8px, 0.65vw, 11px)',
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {item.name}
                  </div>

                  {/* Price Subtitle */}
                  <div
                    style={{
                      marginTop: '4px',
                      fontFamily: 'var(--font-display)',
                      fontWeight: 900,
                      fontSize: 'clamp(12px, 1vw, 16px)',
                      color: '#ece8e1',
                      letterSpacing: '0.04em',
                    }}
                  >
                    {item.price}
                  </div>
                </div>
              </div>

              {/* Center Diamond Crest + ORDER NOW Button at V-Tip */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 6,
                  marginTop: '-18%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <div
                  style={{
                    width: 'clamp(22px, 2vw, 32px)',
                    height: 'clamp(22px, 2vw, 32px)',
                    background: '#162536',
                    border: `1.5px solid ${isLit ? item.accent : 'rgba(236, 232, 225, 0.55)'}`,
                    transform: 'rotate(45deg)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: isHovered ? `0 0 14px ${item.accent}` : '0 4px 12px rgba(0,0,0,0.6)',
                  }}
                >
                  <span
                    style={{
                      width: '6px',
                      height: '6px',
                      background: item.accent,
                    }}
                  />
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openOrder(item);
                  }}
                  style={{
                    padding: '5px 12px',
                    background: '#ff4655',
                    color: '#ffffff',
                    fontFamily: 'var(--font-tech)',
                    fontWeight: 900,
                    fontSize: 'clamp(8px, 0.62vw, 10px)',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(255, 70, 85, 0.45)',
                    border: '1px solid rgba(255,255,255,0.25)',
                  }}
                >
                  ORDER NOW
                </button>
              </div>
              </div>
            </React.Fragment>
          );
        })}

        {/* Right-Side Tactical Operative Character (Grounded on Floor) */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '79.5%',
            bottom: '7%',
            width: '18.5%',
            zIndex: 4,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              bottom: '0.5%',
              left: '12%',
              right: '10%',
              height: '5%',
              borderRadius: '999px',
              background: 'rgba(0, 0, 0, 0.82)',
              filter: 'blur(7px)',
            }}
          />
          <img
            src="/media/merch-operative.png"
            alt="Tactical Operative"
            style={{
              position: 'relative',
              width: '100%',
              height: 'auto',
              display: 'block',
              filter: 'drop-shadow(0 10px 22px rgba(0, 0, 0, 0.7))',
            }}
          />
        </div>
      </div>

      {/* Top-Left Back Button + Live Armory Tag */}
      <div
        style={{
          position: 'fixed',
          top: '18px',
          left: '24px',
          zIndex: 80,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <button
          type="button"
          onClick={onBack}
          style={{
            background: 'rgba(10, 22, 34, 0.88)',
            color: '#ece8e1',
            padding: '8px 16px',
            border: '1px solid rgba(236, 232, 225, 0.4)',
            fontFamily: 'var(--font-tech)',
            fontWeight: 800,
            fontSize: '11px',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            backdropFilter: 'blur(6px)',
          }}
        >
          &larr; BACK TO CONTROLLER
        </button>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            padding: '8px 12px',
            background: 'rgba(10, 22, 34, 0.82)',
            border: '1px solid rgba(255, 70, 85, 0.55)',
            fontFamily: 'var(--font-telemetry)',
            fontSize: '10px',
            letterSpacing: '0.12em',
            color: '#ece8e1',
            backdropFilter: 'blur(6px)',
          }}
        >
          <span
            style={{
              width: '7px',
              height: '7px',
              borderRadius: '999px',
              background: '#ff4655',
              boxShadow: '0 0 10px #ff4655',
              animation: 'psTargetPulse 1.6s infinite',
            }}
          />
          <span>NIGHT DROP // LIVE</span>
        </div>
      </div>

      {/* Subtle Bottom Fire Glow + Rising Fire Sparkles Canvas */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 73,
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at 50% 105%, rgba(255, 70, 85, 0.22) 0%, rgba(255, 123, 41, 0.08) 38%, transparent 68%)',
        }}
      />
      <canvas
        ref={sparksCanvasRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 74,
          pointerEvents: 'none',
        }}
      />

      {/* Quick Order Modal */}
      {orderItem ? (
        <div
          onClick={() => setOrderItem(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            background: 'rgba(5, 11, 18, 0.85)',
            backdropFilter: 'blur(8px)',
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
              maxWidth: '460px',
              background: '#0f1923',
              border: `1.5px solid ${orderItem.accent}`,
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div
                  style={{
                    fontFamily: 'var(--font-telemetry)',
                    fontSize: '10px',
                    color: orderItem.accent,
                    letterSpacing: '0.14em',
                  }}
                >
                  {orderItem.tier} EDITION
                </div>
                <h2
                  style={{
                    margin: '2px 0 0',
                    fontFamily: 'var(--font-display)',
                    fontSize: '26px',
                    fontWeight: 900,
                    color: '#ece8e1',
                  }}
                >
                  {orderItem.name} — {orderItem.price}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOrderItem(null)}
                style={{
                  color: '#ece8e1',
                  fontSize: '18px',
                  padding: '4px 8px',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            {orderPlaced ? (
              <div
                style={{
                  padding: '18px',
                  background: 'rgba(0, 229, 255, 0.1)',
                  border: '1px solid #00e5ff',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontFamily: 'var(--font-tech)', fontWeight: 900, color: '#00e5ff' }}>
                  ORDER RESERVED (PREVIEW)
                </div>
                <p style={{ margin: '8px 0 0', fontSize: '13px', color: '#cbd5e1' }}>
                  {orderItem.name} ({selectedSize}) added to your Advitiya merch request.
                </p>
              </div>
            ) : (
              <>
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-telemetry)',
                      fontSize: '10px',
                      color: '#8ca0b3',
                      marginBottom: '8px',
                    }}
                  >
                    SELECT SIZE
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {orderItem.sizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        style={{
                          padding: '8px 14px',
                          background: selectedSize === sz ? '#ff4655' : 'rgba(255,255,255,0.06)',
                          border:
                            selectedSize === sz
                              ? '1px solid #ff4655'
                              : '1px solid rgba(255,255,255,0.2)',
                          color: '#ffffff',
                          fontFamily: 'var(--font-tech)',
                          fontWeight: 800,
                          fontSize: '11px',
                          cursor: 'pointer',
                        }}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setOrderPlaced(true)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    background: '#ff4655',
                    color: '#ffffff',
                    fontFamily: 'var(--font-tech)',
                    fontWeight: 900,
                    fontSize: '12px',
                    letterSpacing: '0.14em',
                    cursor: 'pointer',
                  }}
                >
                  CONFIRM ORDER // {orderItem.price}
                </button>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};
