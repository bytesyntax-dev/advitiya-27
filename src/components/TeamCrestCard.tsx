import React, { useCallback, useId, useRef } from 'react';
import type { TeamMember } from '../data/team';

interface TeamCrestCardProps {
  member: TeamMember;
  floatDelayMs?: number;
}

export const TeamCrestCard: React.FC<TeamCrestCardProps> = ({ member, floatDelayMs = 0 }) => {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const cardWrapRef = useRef<HTMLDivElement>(null);
  const isOc = member.cardVariant === 'oc';
  const cardImageSrc = isOc ? '/media/oc-card.png' : '/media/team-card.png';

  const silGradId = `ot-sil-grad-${uid}`;
  const silFadeId = `ot-sil-fade-${uid}`;
  const silMaskId = `ot-sil-mask-${uid}`;
  const isLongName = member.name.length > 12;

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardWrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    el.style.setProperty('--tilt-x', nx.toFixed(3));
    el.style.setProperty('--tilt-y', ny.toFixed(3));
  }, []);

  const handlePointerLeave = useCallback(() => {
    const el = cardWrapRef.current;
    if (!el) return;
    el.style.setProperty('--tilt-x', '0');
    el.style.setProperty('--tilt-y', '0');
  }, []);

  return (
    <div
      ref={cardWrapRef}
      className={`ot-card-pedestal ${isOc ? 'is-oc' : 'is-team'}`}
      data-member-id={member.id}
      data-card-variant={member.cardVariant}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Floating Collectible PNG Card */}
      <div
        className="ot-holo-float"
        style={{ animationDelay: `${floatDelayMs}ms` }}
      >
        <div className="ot-holo-tilt">
          <article
            className={`ot-crest-card ${isOc ? 'is-oc' : 'is-team'}`}
            aria-label={`${member.name} — ${member.teamName} collectible card`}
          >
            <img
              className="ot-crest-card__bg"
              src={cardImageSrc}
              alt=""
              draggable={false}
              aria-hidden="true"
            />

            <div className="ot-crest-card__sheen" aria-hidden="true" />

            {/* Person Silhouette Portrait Seated Cleanly Above Horizontal Belt Line */}
            <div className="ot-crest-card__portrait" aria-hidden="true">
              <svg viewBox="0 0 180 200" className="ot-crest-card__portrait-svg">
                <defs>
                  {isOc ? (
                    <linearGradient id={silGradId} x1="90" y1="16" x2="90" y2="195" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#1b1852" />
                      <stop offset="55%" stopColor="#0c092a" />
                      <stop offset="100%" stopColor="#050414" />
                    </linearGradient>
                  ) : (
                    <linearGradient id={silGradId} x1="90" y1="16" x2="90" y2="195" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#422f0a" />
                      <stop offset="55%" stopColor="#261a04" />
                      <stop offset="100%" stopColor="#170f02" />
                    </linearGradient>
                  )}
                  <linearGradient id={silFadeId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="white" stopOpacity="1" />
                    <stop offset="78%" stopColor="white" stopOpacity="0.96" />
                    <stop offset="100%" stopColor="white" stopOpacity="0" />
                  </linearGradient>
                  <mask id={silMaskId}>
                    <rect x="0" y="0" width="180" height="200" fill={`url(#${silFadeId})`} />
                  </mask>
                </defs>

                <g mask={`url(#${silMaskId})`}>
                  <ellipse
                    cx="90"
                    cy="98"
                    rx="62"
                    ry="76"
                    fill={isOc ? 'rgba(144, 218, 255, 0.16)' : 'rgba(255, 248, 206, 0.22)'}
                  />
                  <path
                    d="M 90 20
                       C 70 20, 56 36, 56 58
                       C 56 78, 65 93, 75 100
                       L 73 115
                       C 49 121, 27 133, 16 155
                       L 8 198
                       L 172 198
                       L 164 155
                       C 153 133, 131 121, 107 115
                       L 105 100
                       C 115 93, 124 78, 124 58
                       C 124 36, 110 20, 90 20 Z"
                    fill={`url(#${silGradId})`}
                    stroke={isOc ? 'rgba(144, 218, 255, 0.65)' : 'rgba(255, 244, 194, 0.58)'}
                    strokeWidth="1.8"
                  />
                  <path
                    d="M 67 119 L 90 142 L 113 119"
                    stroke={isOc ? 'rgba(196, 181, 253, 0.45)' : 'rgba(255, 240, 178, 0.4)'}
                    strokeWidth="1.5"
                    fill="none"
                  />
                </g>
              </svg>
            </div>

            <div className="ot-crest-card__overlay">
              <div className="ot-crest-card__rating-col">
                <div className="ot-crest-card__rating">{member.rating}</div>
                <div className="ot-crest-card__code">{member.squadCode}</div>
                <span className="ot-crest-card__mini-rule" aria-hidden="true" />
                <svg className="ot-crest-card__mini-emblem" viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12,2 21,9 17.5,21 6.5,21 3,9" fill="none" stroke="currentColor" strokeWidth="1.8" />
                  <polygon points="12,6 16.5,12 12,18 7.5,12" fill="currentColor" opacity="0.88" />
                </svg>
              </div>

              <div className="ot-crest-card__plaque">
                <h2 className={`ot-crest-card__name ${isLongName ? 'is-compact' : ''}`}>
                  {member.name}
                </h2>

                <div className="ot-crest-card__divider" aria-hidden="true">
                  <span className="ot-crest-card__divider-line" />
                  <span className="ot-crest-card__divider-pip" />
                  <span className="ot-crest-card__divider-line" />
                </div>

                <div className="ot-crest-card__team">{member.teamName}</div>
                <div className="ot-crest-card__role">{member.role}</div>

                {/* Non-Navigating LinkedIn & Email Placeholders */}
                <div className="ot-crest-card__socials">
                  <button
                    type="button"
                    className="ot-card-social-btn"
                    aria-disabled="true"
                    aria-label="LinkedIn profile link coming soon"
                    title="LinkedIn link coming soon"
                    onClick={(e) => e.preventDefault()}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    className="ot-card-social-btn"
                    aria-disabled="true"
                    aria-label="Email contact link coming soon"
                    title="Email link coming soon"
                    onClick={(e) => e.preventDefault()}
                  >
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="M3 7l9 6 9-6" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>

      {/* Compact Mini Holographic Light-Projector Below Card (Smaller Than Card) */}
      <div className="ot-mini-projector" aria-hidden="true">
        <div className="ot-mini-projector__beam" />
        <div className="ot-mini-projector__base">
          <div className="ot-mini-projector__ring" />
          <div className="ot-mini-projector__core" />
        </div>
      </div>
    </div>
  );
};
