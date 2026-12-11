import React, { useEffect } from 'react';
import { ALL_TEAM_MEMBERS, TEAM_GROUPS } from '../data/team';
import { TeamCrestCard } from './TeamCrestCard';
import '../styles/our-team.css';

interface OurTeamPageProps {
  onBack: () => void;
}

export const OurTeamPage: React.FC<OurTeamPageProps> = ({ onBack }) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack]);

  return (
    <div
      className="ot-root"
      role="dialog"
      aria-modal="true"
      aria-label="Our Team Roster"
      data-lenis-prevent
      onWheel={(e) => e.stopPropagation()}
    >
      {/* Full-Viewport Football Stadium Backdrop (/media/football.bg.png) */}
      <div className="ot-stadium-backdrop" aria-hidden="true">
        <img
          src="/media/football.bg.png"
          alt=""
          className="ot-stadium-backdrop__img"
          draggable={false}
        />
        <div className="ot-stadium-backdrop__scrim" />
      </div>

      {/* Subtle Kinetic Solid + Outlined Typography Texture Behind Floating Rows */}
      <div className="ot-stage-kinetic-bg" aria-hidden="true">
        <div className="ot-kinetic-row is-fwd">
          <span>
            <b>ADVITIYA&apos;27</b> <i>ROSTER</i> <b>CORE SQUAD</b> <i>IIT ROPAR</i>{' '}
            <b>ADVITIYA&apos;27</b> <i>ROSTER</i> <b>CORE SQUAD</b> <i>IIT ROPAR</i>
          </span>
          <span>
            <b>ADVITIYA&apos;27</b> <i>ROSTER</i> <b>CORE SQUAD</b> <i>IIT ROPAR</i>{' '}
            <b>ADVITIYA&apos;27</b> <i>ROSTER</i> <b>CORE SQUAD</b> <i>IIT ROPAR</i>
          </span>
        </div>
        <div className="ot-kinetic-row is-rev">
          <span>
            <i>OUR TEAM</i> <b>COORDINATORS</b> <i>ARENA</i> <b>HEADS</b> <i>OUR TEAM</i>{' '}
            <b>COORDINATORS</b> <i>ARENA</i> <b>HEADS</b>
          </span>
          <span>
            <i>OUR TEAM</i> <b>COORDINATORS</b> <i>ARENA</i> <b>HEADS</b> <i>OUR TEAM</i>{' '}
            <b>COORDINATORS</b> <i>ARENA</i> <b>HEADS</b>
          </span>
        </div>
      </div>

      {/* Top Green-Black Editorial Header */}
      <header className="ot-topbar">
        <div className="ot-topbar__left">
          <div className="ot-title-group">
            <h1 className="ot-title">OUR TEAM</h1>
            <span className="ot-eyebrow">ADVITIYA&apos;27 // SCROLL TO EXPLORE SQUADS</span>
          </div>
        </div>

        <div className="ot-topbar__right">
          <div className="ot-stats-pill">
            <span>{ALL_TEAM_MEMBERS.length} MEMBERS</span>
            <span className="ot-stats-pill__dot" aria-hidden="true" />
            <span>{TEAM_GROUPS.length} TEAMS</span>
          </div>

          <button
            type="button"
            className="ot-back-btn"
            onClick={onBack}
          >
            &larr; BACK TO CONTROLLER
          </button>
        </div>
      </header>

      {/* Vertically Scrollable Arena of Direct Floating Horizontal Team Card Rows (No Team Headings) */}
      <main
        className="ot-scroll-arena"
        data-lenis-prevent
        onWheel={(e) => e.stopPropagation()}
        aria-label="Floating Team Cards by Squad"
      >
        <div className="ot-rows-stack">
          {TEAM_GROUPS.map((group, groupIdx) => (
            <section
              key={group.id}
              className={`ot-team-row ${group.cardVariant === 'oc' ? 'is-oc-row' : 'is-gold-row'}`}
              data-team-group={group.id}
              aria-label={group.name}
            >
              {group.members.map((member, memberIdx) => (
                <TeamCrestCard
                  key={member.id}
                  member={member}
                  floatDelayMs={(groupIdx * 180 + memberIdx * 240) % 1600}
                />
              ))}
            </section>
          ))}
        </div>
      </main>

      {/* Bottom Electric Green-Black Perforated Moving Ticket Banner */}
      <footer className="ot-bottom-banner" aria-hidden="true">
        <div className="ot-bottom-banner__badge">
          <span className="ot-bottom-banner__chevrons">&rsaquo;&rsaquo;&rsaquo;</span>
          <span className="ot-bottom-banner__tag">SQUAD PASS</span>
        </div>
        <div className="ot-bottom-banner__marquee">
          <div className="ot-bottom-banner__track">
            <span>
              ADVITIYA&apos;27 IIT ROPAR &bull; OVERALL FEST COORDINATORS &bull; 16 CORE TEAMS &bull;{' '}
              {ALL_TEAM_MEMBERS.length} COORDINATORS &amp; HEADS &bull; SCROLL DOWN TO REVEAL EVERY TEAM ROW &bull;
            </span>
            <span>
              ADVITIYA&apos;27 IIT ROPAR &bull; OVERALL FEST COORDINATORS &bull; 16 CORE TEAMS &bull;{' '}
              {ALL_TEAM_MEMBERS.length} COORDINATORS &amp; HEADS &bull; SCROLL DOWN TO REVEAL EVERY TEAM ROW &bull;
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
