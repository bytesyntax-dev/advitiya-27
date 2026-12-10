import React from 'react';
import { FestPageDef } from '../data/pages';

interface ComingSoonPageProps {
  page: FestPageDef;
  onBack: () => void;
}

export const ComingSoonPage: React.FC<ComingSoonPageProps> = ({ page, onBack }) => {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        background: 'radial-gradient(circle at 50% 35%, rgba(144, 218, 255, 0.08), #05070b 65%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        textAlign: 'center',
      }}
    >
      <div
        className="sw-track"
        style={{
          maxWidth: '640px',
          width: '100%',
          padding: '48px 32px',
          background: 'rgba(7, 9, 13, 0.92)',
          border: '1px solid rgba(244, 244, 246, 0.16)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <span className="sw-track-handle is-1" />
        <span className="sw-track-handle is-2" />
        <span className="sw-track-handle is-3" />
        <span className="sw-track-handle is-4" />

        <div className="sw-track-tag" style={{ justifyContent: 'center', marginBottom: '12px' }}>
          {page.buttonLabel} // {page.title} PAGE
        </div>

        <h1
          className="panel-heading"
          style={{
            fontSize: 'clamp(42px, 7vw, 76px)',
            lineHeight: 0.95,
            margin: '8px 0 14px',
            color: '#f4f4f6',
          }}
        >
          COMING SOON
        </h1>

        <p
          className="body-copy"
          style={{
            maxWidth: '420px',
            margin: '0 auto 28px',
            color: '#a9b1be',
          }}
        >
          ADVITIYA // {page.title} section is currently under construction.
        </p>

        <button
          type="button"
          onClick={onBack}
          className="sw-tagbtn is-s is-solid"
          style={{ margin: '0 auto', cursor: 'pointer' }}
        >
          <span className="sw-tagbtn-face is-plate">
            <span className="sw-tagbtn-grid" aria-hidden="true">
              <i />
            </span>
            <span className="sw-tagbtn-body">
              <span className="sw-tagbtn-label">&larr; BACK TO CONTROLLER</span>
            </span>
          </span>
          <span className="sw-tagbtn-face is-invert" aria-hidden="true">
            <span className="sw-tagbtn-grid">
              <i />
            </span>
            <span className="sw-tagbtn-body">
              <span className="sw-tagbtn-label">&larr; BACK TO CONTROLLER</span>
            </span>
          </span>
        </button>
      </div>
    </div>
  );
};
