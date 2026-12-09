import React from 'react';
import { CHAPTER_MARKS, CharacterProfile } from '../data/characters';

interface NavItem {
  label: string;
  progress: number;
  chapter: number;
  hotspotId?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', progress: 0.0, chapter: 0 },
  { label: 'Events', progress: 0.65, chapter: 2, hotspotId: 'TOUCHPAD' },
  { label: 'Workshops', progress: 0.96, chapter: 3, hotspotId: 'R1' },
  { label: 'Prefest', progress: 0.96, chapter: 3, hotspotId: 'L1' },
  { label: 'CA', progress: 0.96, chapter: 3, hotspotId: 'D_LEFT' },
  { label: 'Our Team', progress: 0.96, chapter: 3, hotspotId: 'L3' },
  { label: 'Merchandise', progress: 0.96, chapter: 3, hotspotId: 'D_RIGHT' },
  { label: 'Accommodation', progress: 0.96, chapter: 3, hotspotId: 'D_DOWN' },
  { label: 'Contact Us', progress: 0.96, chapter: 3, hotspotId: 'R3' },
];

export interface NavbarProps {
  onJumpToSection: (progress: number, hotspotId?: string) => void;
  activeChapter: number;
  scrollProgress: number;
  characters: CharacterProfile[];
  activeCharacterIndex: number;
  onSelectCharacter: (index: number) => void;
  onCycleCharacter: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onJumpToSection,
  activeChapter,
  scrollProgress,
  characters,
  activeCharacterIndex,
  onSelectCharacter,
  onCycleCharacter,
}) => {
  const activeChar = characters[activeCharacterIndex];
  const chapterMeta = CHAPTER_MARKS[activeChapter] ?? CHAPTER_MARKS[0];

  return (
    <div className="fr is-in" style={{ ['--fr-p' as string]: scrollProgress }}>
      {/* Perimeter Octagonal Chamfered HUD Frame SVG (Screenagers .fr signature) */}
      <svg className="fr-svg" width="100%" height="100%" aria-hidden="true">
        <rect
          className="fr-line"
          x="16"
          y="16"
          width="calc(100% - 32px)"
          height="calc(100% - 32px)"
          rx="14"
          pathLength={1}
        />
      </svg>

      {/* Left Edge Scroll Runner Indicator */}
      <div className="fr-run" aria-hidden="true" />

      {/* Top Perimeter Bar */}
      <header className="fr-top">
        <button
          type="button"
          className="fr-brand"
          onClick={() => onJumpToSection(0)}
          aria-label="ADVITIYA Home"
        >
          <span className="fr-logogram" aria-hidden="true">
            <span className="fr-sq is-a" />
            <span className="fr-sq is-b" />
          </span>
          <span className="fr-logotype">ADVITIYA</span>
        </button>

        {/* Center Rolling Chapter Telemetry Capsule */}
        <div className="fr-head is-on">
          <div className="fr-head-line">
            <span className="fr-head-idx">
              <b>{chapterMeta.roman}</b> / 04
            </span>
            <span className="fr-head-roll">
              <span className="fr-head-name">{chapterMeta.label}</span>
            </span>
            <span className="fr-head-tag">{activeChar.name}</span>
            <span className="fr-head-rule" aria-hidden="true" />
            <button
              type="button"
              className="fr-head-act is-go"
              onClick={onCycleCharacter}
            >
              POP SWITCH
            </button>
          </div>
        </div>

        {/* Top-Right 4-Archetype Invert-Wipe Switcher Buttons (.sw-tagbtn DNA) */}
        <div className="fr-switcher" role="group" aria-label="Character Deck Selector">
          {characters.map((char, idx) => {
            const isActive = idx === activeCharacterIndex;
            return (
              <button
                key={char.id}
                type="button"
                className={`sw-tagbtn is-s ${isActive ? 'is-solid' : 'is-line'}`}
                onClick={() => onSelectCharacter(idx)}
              >
                <span className="sw-tagbtn-face is-plate">
                  <span className="sw-tagbtn-grid" aria-hidden="true">
                    <i />
                  </span>
                  <span className="sw-tagbtn-body">
                    <span className="sw-tagbtn-label">{char.indexLabel} {char.name}</span>
                  </span>
                </span>
                <span className="sw-tagbtn-face is-invert" aria-hidden="true">
                  <span className="sw-tagbtn-grid">
                    <i />
                  </span>
                  <span className="sw-tagbtn-body">
                    <span className="sw-tagbtn-label">{char.indexLabel} {char.name}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Bottom Center Bracket-Wipe Navigation Pocket (.fr-dock) */}
      <nav className="fr-dock" aria-label="Festival Navigation">
        {NAV_ITEMS.map((item) => {
          const isActive =
            (item.chapter === 0 && activeChapter === 0) ||
            (item.chapter === 2 && activeChapter === 2);
          return (
            <button
              key={item.label}
              type="button"
              className={`fr-item ${isActive ? 'is-active' : ''}`}
              onClick={() => onJumpToSection(item.progress, item.hotspotId)}
            >
              <span className="fr-label">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
