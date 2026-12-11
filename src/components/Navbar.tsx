import React from 'react';
import { FEST_PAGES } from '../data/pages';

export interface NavbarProps {
  onJumpToSection: (progress: number) => void;
  scrollProgress: number;
  activePageSlug: string | null;
  onOpenPage: (slug: string) => void;
  onClosePage: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onJumpToSection,
  scrollProgress,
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

      {/* Top Perimeter Bar: Left Brand + Top-Right Navigation Banner */}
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

        {/* Top-Right Navigation Pocket */}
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
      </header>
    </div>
  );
};
