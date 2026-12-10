import React from 'react';
import { CharacterProfile } from '../data/characters';
import { FEST_PAGES } from '../data/pages';

export interface NavbarProps {
  onJumpToSection: (progress: number, hotspotId?: string) => void;
  activeChapter: number;
  scrollProgress: number;
  characters: CharacterProfile[];
  activeCharacterIndex: number;
  onSelectCharacter: (index: number) => void;
  onCycleCharacter?: () => void;
  activePageSlug: string | null;
  onOpenPage: (slug: string) => void;
  onClosePage: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onJumpToSection,
  scrollProgress,
  characters,
  activeCharacterIndex,
  onSelectCharacter,
  activePageSlug,
  onOpenPage,
  onClosePage,
}) => {
  return (
    <div className="fr is-in" style={{ ['--fr-p' as string]: scrollProgress }}>
      {/* Perimeter Octagonal Chamfered HUD Frame SVG */}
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
          onClick={() => {
            onClosePage();
            onJumpToSection(0);
          }}
          aria-label="ADVITIYA Home"
        >
          <span className="fr-logogram" aria-hidden="true">
            <span className="fr-sq is-a" />
            <span className="fr-sq is-b" />
          </span>
          <span className="fr-logotype">ADVITIYA</span>
        </button>

        {/* Top-Center Navigation Pocket */}
        <nav className="fr-dock" aria-label="Festival Navigation">
          {FEST_PAGES.filter((page) => page.slug !== 'prefest').map((page) => {
            const isActive = activePageSlug === page.slug;
            return (
              <button
                key={page.slug}
                type="button"
                className={`fr-item ${isActive ? 'is-active' : ''}`}
                onClick={() => onOpenPage(page.slug)}
              >
                <span className="fr-label">{page.title}</span>
              </button>
            );
          })}
        </nav>

        {/* Top-Right 4-Archetype Invert-Wipe Switcher Buttons */}
        <div className="fr-switcher" role="group" aria-label="Character Deck Selector">
          {characters.map((char, idx) => {
            const isActive = idx === activeCharacterIndex;
            return (
              <button
                key={char.id}
                type="button"
                className={`sw-tagbtn is-s ${isActive ? 'is-solid' : 'is-line'}`}
                onClick={() => {
                  onClosePage();
                  onSelectCharacter(idx);
                }}
              >
                <span className="sw-tagbtn-face is-plate">
                  <span className="sw-tagbtn-grid" aria-hidden="true">
                    <i />
                  </span>
                  <span className="sw-tagbtn-body">
                    <span className="sw-tagbtn-label">
                      {char.indexLabel} {char.name}
                    </span>
                  </span>
                </span>
                <span className="sw-tagbtn-face is-invert" aria-hidden="true">
                  <span className="sw-tagbtn-grid">
                    <i />
                  </span>
                  <span className="sw-tagbtn-body">
                    <span className="sw-tagbtn-label">
                      {char.indexLabel} {char.name}
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </header>
    </div>
  );
};
