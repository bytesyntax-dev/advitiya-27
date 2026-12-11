import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Navbar } from './components/Navbar';
import { ComingSoonPage } from './components/ComingSoonPage';
import { EventsPage } from './components/EventsPage';
import { MerchandisePage } from './components/MerchandisePage';
import { ContactUsPage } from './components/ContactUsPage';
import { AccommodationPage } from './components/AccommodationPage';
import { WorkshopsPage } from './components/WorkshopsPage';
import { CAPage } from './components/CAPage';
import { OurTeamPage } from './components/OurTeamPage';
import { CHAPTER_MARKS, FEST_HERO } from './data/characters';
import { getPageByHotspotId, getPageBySlug } from './data/pages';
import {
  ButtonScreenAnchor,
  CinemaScrollStage,
  ControllerHotspot,
  StageTelemetry,
} from './three/CinemaScrollStage';

gsap.registerPlugin(ScrollTrigger);

function computeBandOpacity(
  progress: number,
  fadeInStart: number,
  peakStart: number,
  peakEnd: number,
  fadeOutEnd: number
): number {
  if (progress <= fadeInStart || progress >= fadeOutEnd) return 0;
  if (progress >= peakStart && progress <= peakEnd) return 1;
  if (progress < peakStart) {
    const t = (progress - fadeInStart) / Math.max(0.0001, peakStart - fadeInStart);
    return t * t * (3 - 2 * t);
  }
  const t = 1 - (progress - peakEnd) / Math.max(0.0001, fadeOutEnd - peakEnd);
  return t * t * (3 - 2 * t);
}

export function App() {
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const webglMountRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<CinemaScrollStage | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const cursorDotRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);

  const [_loadPct, setLoadPct] = useState(0);
  const [preloaderDone, setPreloaderDone] = useState(false);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [footerOverlapPx, setFooterOverlapPx] = useState(0);
  const [frameLabel, setFrameLabel] = useState('000 / 240');

  const [hoveredHotspot, setHoveredHotspot] = useState<ControllerHotspot | null>(null);
  const [hoveredHotspotPos, setHoveredHotspotPos] = useState<{ x: number; y: number } | null>(null);
  const [buttonAnchors, setButtonAnchors] = useState<ButtonScreenAnchor[]>([]);
  const [activePageSlug, setActivePageSlug] = useState<string | null>(() => {
    const slug = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
    return getPageBySlug(slug) ? slug : null;
  });
  const [portalState, setPortalState] = useState<'idle' | 'entering' | 'exiting'>('idle');
  const portalTimersRef = useRef<number[]>([]);

  const clearPortalTimers = useCallback(() => {
    portalTimersRef.current.forEach((id) => window.clearTimeout(id));
    portalTimersRef.current = [];
  }, []);

  const openPage = useCallback(
    (slug: string) => {
      if (activePageSlug === slug) return;
      clearPortalTimers();
      setPortalState('entering');

      const t1 = window.setTimeout(() => {
        setActivePageSlug(slug);
        const targetPath = `/${slug}`;
        if (window.location.pathname !== targetPath) {
          window.history.pushState({ pageSlug: slug }, '', targetPath);
        }
        setPortalState('exiting');
      }, 480);

      const t2 = window.setTimeout(() => {
        setPortalState('idle');
      }, 1050);

      portalTimersRef.current = [t1, t2];
    },
    [activePageSlug, clearPortalTimers]
  );

  const openPageRef = useRef(openPage);
  openPageRef.current = openPage;
  const activePageSlugRef = useRef(activePageSlug);
  activePageSlugRef.current = activePageSlug;

  useEffect(() => {
    return () => clearPortalTimers();
  }, [clearPortalTimers]);

  const closePage = useCallback(() => {
    setActivePageSlug(null);
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const slug = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
      setActivePageSlug(getPageBySlug(slug) ? slug : null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Apply unified blue theme tokens cleanly
  useEffect(() => {
    const t = FEST_HERO.theme;
    const root = document.documentElement.style;
    root.setProperty('--bg-accent', t.bgAccent);
    root.setProperty('--ui-accent', t.uiAccent);
    root.setProperty('--ui-ink', t.uiInk);
    root.setProperty('--ink-primary', t.inkPrimary);
    root.setProperty('--ink-secondary', t.inkSecondary);
    root.setProperty('--surface-panel', t.surfacePanel);
    root.setProperty('--border-hairline', t.borderHairline);
    root.setProperty('--border-accent', t.borderAccent);
  }, []);

  // Preloader progress + deterministic unlock
  useEffect(() => {
    let targetPct = 24;
    const interval = window.setInterval(() => {
      setLoadPct((prev) => {
        if (prev >= 100) return 100;
        const step = Math.max(3, Math.ceil((targetPct - prev) * 0.25));
        return Math.min(targetPct, prev + step);
      });
    }, 32);

    const mountTimer = window.setTimeout(() => {
      targetPct = 100;
      setLoadPct(100);
      window.setTimeout(() => setPreloaderDone(true), 220);
    }, 1150);

    (window as unknown as { __setVideoReadyRatio?: (r: number) => void }).__setVideoReadyRatio = (
      ratio: number
    ) => {
      targetPct = Math.max(targetPct, Math.round(ratio * 100));
      if (ratio >= 1) {
        setLoadPct(100);
        window.setTimeout(() => setPreloaderDone(true), 220);
      }
    };

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(mountTimer);
    };
  }, []);

  // Three.js CinemaScrollStage + Lenis + ScrollTrigger
  useEffect(() => {
    const mount = webglMountRef.current;
    const track = scrollTrackRef.current;
    if (!mount || !track) return;

    const stage = new CinemaScrollStage(mount, {
      onLoadProgress: (ratio) => {
        const setter = (window as unknown as { __setVideoReadyRatio?: (r: number) => void })
          .__setVideoReadyRatio;
        setter?.(ratio);
      },
      onControllerPress: (hs) => {
        const targetPage = getPageByHotspotId(hs.id);
        if (targetPage) {
          openPageRef.current(targetPage.slug);
        }
      },
      onTelemetry: (t: StageTelemetry) => {
        setScrollProgress((prev) => (Math.abs(prev - t.scrollProgress) < 0.0005 ? prev : t.scrollProgress));
        const frameNum = Math.min(240, Math.max(0, Math.round((t.scrollProgress / 0.83) * 240)));
        setFrameLabel(`${String(frameNum).padStart(3, '0')} / 240`);
        setHoveredHotspot((prev) => (prev?.id === t.hoveredHotspot?.id ? prev : t.hoveredHotspot));
        setHoveredHotspotPos((prev) => {
          const next = t.hoveredHotspotScreen;
          if (!next) return prev ? null : prev;
          if (prev && Math.abs(prev.x - next.x) < 1 && Math.abs(prev.y - next.y) < 1) return prev;
          return next;
        });
        setButtonAnchors((prev) => {
          const next = t.controllerButtonAnchors;
          if (prev.length === 0 && next.length === 0) return prev;
          if (
            prev.length === next.length &&
            prev.every((p, idx) => p.id === next[idx].id && Math.abs(p.x - next[idx].x) < 1 && Math.abs(p.y - next[idx].y) < 1)
          ) {
            return prev;
          }
          return next;
        });
      },
    });
    stageRef.current = stage;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let lastY = window.scrollY;
    let velCa = 0;

    const syncScroll = () => {
      const stageTrackHeight = scrollTrackRef.current?.offsetHeight || document.documentElement.scrollHeight;
      const stageMaxScroll = Math.max(1, stageTrackHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / stageMaxScroll));
      const overlap = Math.max(0, window.scrollY - stageMaxScroll);
      const delta = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      velCa = Math.min(1.6, velCa + delta * 0.015);
      document.documentElement.style.setProperty('--vel-ca', velCa.toFixed(3));

      setFooterOverlapPx((prev) => (Math.abs(prev - overlap) < 1 ? prev : overlap));
      stage.setScroll(ratio);
      ScrollTrigger.update();
    };

    lenis.on('scroll', syncScroll);
    window.addEventListener('scroll', syncScroll, { passive: true });

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
      if (velCa > 0.005) {
        velCa *= 0.88;
        document.documentElement.style.setProperty('--vel-ca', velCa.toFixed(3));
      }
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    const onResize = () => {
      stage.resize();
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', onResize);

    const onPointerMove = (e: PointerEvent) => {
      document.documentElement.style.setProperty('--cursor-x', `${e.clientX}px`);
      document.documentElement.style.setProperty('--cursor-y', `${e.clientY}px`);
      if (activePageSlugRef.current) return;
      stage.handlePointerMove(e.clientX, e.clientY);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (activePageSlugRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, nav, header, .fr, .lv')) {
        return;
      }
      stage.handlePointerDown(e.clientX, e.clientY);
    };

    const onPointerUp = () => {
      stage.handlePointerUp();
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      window.removeEventListener('scroll', syncScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      stage.dispose();
    };
  }, []);

  // Smooth RAF cursor tracking
  useEffect(() => {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (cursorDotRef.current) {
        cursorDotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }
    };

    const tick = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      if (cursorRingRef.current) {
        cursorRingRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      raf = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove);
    raf = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.cancelAnimationFrame(raf);
    };
  }, []);

  const handleJumpToSection = useCallback((progress: number) => {
    const stageTrackHeight = scrollTrackRef.current?.offsetHeight || document.documentElement.scrollHeight;
    const stageMaxScroll = Math.max(1, stageTrackHeight - window.innerHeight);
    const targetY = progress * stageMaxScroll;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.15 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  }, []);

  const heroOpacity = useMemo(() => computeBandOpacity(scrollProgress, -0.05, 0.0, 0.16, 0.24), [scrollProgress]);
  const aboutOpacity = useMemo(() => computeBandOpacity(scrollProgress, 0.19, 0.27, 0.45, 0.53), [scrollProgress]);
  const tracksOpacity = useMemo(() => computeBandOpacity(scrollProgress, 0.49, 0.57, 0.73, 0.80), [scrollProgress]);
  const controllerOpacity = useMemo(() => computeBandOpacity(scrollProgress, 0.84, 0.91, 1.1, 1.2), [scrollProgress]);
  const marqueeOpacity = useMemo(() => computeBandOpacity(scrollProgress, 0.14, 0.24, 0.72, 0.80), [scrollProgress]);

  const activeChapter = useMemo(() => {
    if (scrollProgress >= 0.84) return 3;
    if (scrollProgress >= 0.50) return 2;
    if (scrollProgress >= 0.21) return 1;
    return 0;
  }, [scrollProgress]);

  const nextChapterLabel = useMemo(() => {
    if (activeChapter < CHAPTER_MARKS.length - 1) {
      return `NEXT // ${CHAPTER_MARKS[activeChapter + 1].label}`;
    }
    return 'CHAMBER FLOOR // DECK ACTIVE';
  }, [activeChapter]);

  const footerClearFade = Math.max(0, 1 - footerOverlapPx / 85);

  const hoveredPage = useMemo(() => {
    if (!hoveredHotspot) return null;
    return getPageByHotspotId(hoveredHotspot.id);
  }, [hoveredHotspot]);

  const activePage = useMemo(() => {
    if (!activePageSlug) return null;
    return getPageBySlug(activePageSlug);
  }, [activePageSlug]);

  const pctStr = String(Math.round(scrollProgress * 100)).padStart(3, '0');

  return (
    <>
      {/* Cinematic Arcade Portal Entry */}
      <div className={`preloader ${preloaderDone ? 'is-done' : ''}`} aria-hidden={preloaderDone}>
        <div className="portal-entry__rings" aria-hidden="true">
          <span className="portal-ring is-outer" />
          <span className="portal-ring is-mid" />
          <span className="portal-ring is-inner" />
        </div>

        <div className="portal-entry__content">
          <div className="portal-entry__eyebrow">ADVITIYA // ARCADE AETHERIUM</div>
          <div className="preloader__title">
            ENTERING INTO
            <span>WORLD OF ARCADE</span>
          </div>
          <div className="portal-entry__sub">INITIALIZING PLAYVERSE</div>
        </div>
      </div>

      {/* Custom Circular Scope Crosshair Cursor */}
      <div className="custom-cursor" aria-hidden="true">
        <div ref={cursorDotRef} className="cursor-dot" />
        <div ref={cursorRingRef} className="cursor-ring">
          <svg className="cursor-scope-svg" viewBox="0 0 36 36" fill="none">
            <defs>
              <linearGradient id="scopeStroke" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#80d4ff" />
                <stop offset="100%" stopColor="#5e6ad2" />
              </linearGradient>
            </defs>
            <circle cx="18" cy="18" r="9.5" stroke="url(#scopeStroke)" strokeWidth="2.1" />
            <line x1="18" y1="2.5" x2="18" y2="11.5" stroke="url(#scopeStroke)" strokeWidth="2.1" strokeLinecap="round" />
            <line x1="18" y1="24.5" x2="18" y2="33.5" stroke="url(#scopeStroke)" strokeWidth="2.1" strokeLinecap="round" />
            <line x1="2.5" y1="18" x2="11.5" y2="18" stroke="url(#scopeStroke)" strokeWidth="2.1" strokeLinecap="round" />
            <line x1="24.5" y1="18" x2="33.5" y2="18" stroke="url(#scopeStroke)" strokeWidth="2.1" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      {/* Perimeter HUD Frame + Top-Right Nav Dock */}
      <Navbar
        onJumpToSection={handleJumpToSection}
        scrollProgress={scrollProgress}
        activePageSlug={activePageSlug}
        onOpenPage={openPage}
        onClosePage={closePage}
      />

      {/* Scroll-Driven Three.js Canvas */}
      <div className="stage-viewport">
        <div ref={webglMountRef} className="webgl-mount" />
      </div>

      {/* CHAPTER I: HERO STATEMENT (Behind-Character ARCADE AETHERIUM + Front Blue Lined ADVITIYA'27) */}
      <section
        className={`chapter-panel ${heroOpacity > 0.02 ? 'is-visible' : ''}`}
        style={{
          opacity: heroOpacity,
          transform: `translate3d(0, ${(1 - heroOpacity) * 16}px, 0) scale(${(0.985 + heroOpacity * 0.015).toFixed(4)})`,
        }}
        aria-label="Hero Overview"
      >
        <div className="hero-layer">
          <div />
          <div className="hero-scan-word is-bottom" data-pop>
            {FEST_HERO.hero.headlineBottom}
          </div>
        </div>
      </section>

      {/* CHAPTER II: ABOUT US & ARCADE AETHERIUM THEME STATS */}
      <section
        className={`chapter-panel ${aboutOpacity > 0.02 ? 'is-visible' : ''}`}
        style={{
          opacity: aboutOpacity,
          transform: `translate3d(0, ${(1 - aboutOpacity) * 20}px, 0) scale(${(0.985 + aboutOpacity * 0.015).toFixed(4)})`,
        }}
        aria-label="About Us"
      >
        <div className="split-grid">
          <div className="sw-track" data-pop>
            <span className="sw-track-handle is-1" />
            <span className="sw-track-handle is-2" />
            <span className="sw-track-handle is-3" />
            <span className="sw-track-handle is-4" />
            <div className="sw-track-tag">{FEST_HERO.aboutFest.kicker}</div>
            <h2 className="panel-heading">{FEST_HERO.aboutFest.title}</h2>
            <p className="body-copy">{FEST_HERO.aboutFest.bodyLeft}</p>
          </div>

          <div />

          <div data-pop>
            <div className="sw-track">
              <span className="sw-track-handle is-1" />
              <span className="sw-track-handle is-2" />
              <span className="sw-track-handle is-3" />
              <span className="sw-track-handle is-4" />
              <div className="sw-track-tag">{FEST_HERO.aboutFest.themeKicker}</div>
              <p className="body-copy">{FEST_HERO.aboutFest.bodyRight}</p>
              <div className="stats-ledger">
                {FEST_HERO.aboutFest.stats.map((st) => (
                  <div key={st.label} className="stat-cell">
                    <div className="stat-cell__val">{st.value}</div>
                    <div className="stat-cell__label">{st.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER III: OUR SPONSORS (BLANK LOGO TILES) & TEASER YT VIDEO HERO */}
      <section
        className={`chapter-panel ${tracksOpacity > 0.02 ? 'is-visible' : ''}`}
        style={{
          opacity: tracksOpacity,
          transform: `translate3d(0, ${(1 - tracksOpacity) * 20}px, 0) scale(${(0.985 + tracksOpacity * 0.015).toFixed(4)})`,
        }}
        aria-label="Sponsors and Teaser"
      >
        <div className="split-grid">
          <div className="tracks-col" data-pop>
            <div className="sw-track">
              <span className="sw-track-handle is-1" />
              <span className="sw-track-handle is-2" />
              <span className="sw-track-handle is-3" />
              <span className="sw-track-handle is-4" />
              <div className="sw-track-tag">{FEST_HERO.sponsorsSection.kicker}</div>
              <h2 className="panel-heading">{FEST_HERO.sponsorsSection.title}</h2>
              <p className="body-copy">{FEST_HERO.sponsorsSection.description}</p>
              <div className="sponsor-grid" aria-label="Sponsor Placeholder Tiles">
                {FEST_HERO.sponsorsSection.slots.map((slot) => (
                  <div key={slot.id} className="sponsor-tile" aria-hidden="true" />
                ))}
              </div>
            </div>
          </div>

          <div />

          <div className="tracks-col" data-pop>
            <div className="sw-track">
              <span className="sw-track-handle is-1" />
              <span className="sw-track-handle is-2" />
              <span className="sw-track-handle is-3" />
              <span className="sw-track-handle is-4" />
              <div className="sw-track-tag">{FEST_HERO.teaserSection.kicker}</div>
              <h2 className="panel-heading">{FEST_HERO.teaserSection.title}</h2>
              <p className="body-copy">{FEST_HERO.teaserSection.description}</p>
              <div className="teaser-video-slot">
                <div className="teaser-play-badge" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M4 2.8v10.4L13 8 4 2.8z" />
                  </svg>
                </div>
                <span className="teaser-placeholder-label">
                  {FEST_HERO.teaserSection.placeholderLabel}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER IV: CENTERED UPPER "TACTICAL CONTROL DECK" ABOVE LOWERED 3D DUALSENSE */}
      <section
        className={`chapter-panel ${controllerOpacity > 0.02 ? 'is-visible' : ''}`}
        style={{
          opacity: controllerOpacity,
          transform: `translate3d(0, ${(1 - controllerOpacity) * 16}px, 0) scale(${(0.985 + controllerOpacity * 0.015).toFixed(4)})`,
        }}
        aria-label="Controller Command Surface"
      >
        <div className="controller-hud">
          <div className="controller-hud__top" data-pop>
            <div className="sw-track" style={{ padding: '12px 24px', textAlign: 'center' }}>
              <span className="sw-track-handle is-1" />
              <span className="sw-track-handle is-2" />
              <span className="sw-track-handle is-3" />
              <span className="sw-track-handle is-4" />
              <div className="sw-track-tag">{FEST_HERO.controllerSection.kicker}</div>
              <h2 className="panel-heading" style={{ marginBottom: 0 }}>
                {FEST_HERO.controllerSection.title}
              </h2>
            </div>
          </div>

          <div
            className="controller-hud__bottom"
            style={{ opacity: footerClearFade }}
            data-pop
          >
            <div className="controller-instruction">
              {FEST_HERO.controllerSection.instruction}
            </div>
          </div>
        </div>
      </section>

      {/* Outer-Frame Bounded Slightly Darker Blue Moving Banner (Far Right -> Far Left) with Black Text */}
      {marqueeOpacity > 0.02 ? (
        <div className="marquee-band" style={{ opacity: marqueeOpacity }} aria-hidden="true">
          <div className="marquee-track">
            <span>
              ADVITIYA&apos;27 <b>•</b> IIT ROPAR <b>•</b> ARCADE AETHERIUM <b>•</b> 50+ EVENTS
              <b>•</b> 10 LAKHS+ PRIZE POOL <b>•</b> 5000+ PARTICIPANTS <b>•</b> 12-14 FEB <b>•</b>
            </span>
            <span>
              ADVITIYA&apos;27 <b>•</b> IIT ROPAR <b>•</b> ARCADE AETHERIUM <b>•</b> 50+ EVENTS
              <b>•</b> 10 LAKHS+ PRIZE POOL <b>•</b> 5000+ PARTICIPANTS <b>•</b> 12-14 FEB <b>•</b>
            </span>
          </div>
        </div>
      ) : null}

      {/* Bottom-Left Scroll Progress Indicator (.tr) */}
      <div className="tr" style={{ opacity: footerClearFade }} aria-hidden="true">
        <div className="tr-num">
          {pctStr}
          <small>%</small>
        </div>
        <div className="tr-next">{nextChapterLabel}</div>
        <div className="tr-scroll">FRM {frameLabel}</div>
      </div>

      {/* Smooth Vertical Scroll Track */}
      <main ref={scrollTrackRef} className="scroll-experience" />

      {/* Clean Small Non-Blinking Circular Dots across all 13 Individual PS5 DualSense Controls */}
      {buttonAnchors.length > 0 && !activePage
        ? buttonAnchors.map((anchor) => {
            const isHovered = hoveredHotspot?.id === anchor.id;
            return (
              <div
                key={anchor.id}
                data-hotspot={anchor.id}
                aria-hidden="true"
                className={`ps-blinking-dot ${isHovered ? 'is-hovered' : ''}`}
                style={{ left: anchor.x, top: anchor.y }}
              >
                <span className="ps-blinking-dot__core" />
              </div>
            );
          })
        : null}

      {/* Short Line-Morph Hover Callout anchored to Hovered 3D Control */}
      {hoveredHotspot && hoveredPage && hoveredHotspotPos && !activePage ? (() => {
        const alignLeft = hoveredHotspotPos.x < window.innerWidth * 0.45;
        return (
          <div
            key={hoveredHotspot.id}
            aria-hidden="true"
            className={`ps-line-morph ${alignLeft ? 'is-left' : ''}`}
            style={{ left: hoveredHotspotPos.x, top: hoveredHotspotPos.y }}
          >
            <svg
              className="ps-line-morph__svg"
              width="70"
              height="40"
              style={{
                left: alignLeft ? -56 : 0,
                top: -28,
              }}
            >
              <path
                className="ps-line-morph__path"
                d={alignLeft ? 'M 56 28 L 36 8 L 0 8' : 'M 0 28 L 20 8 L 56 8'}
              />
            </svg>

            <div
              className="ps-line-morph__card"
              style={alignLeft ? { right: 56 } : { left: 56 }}
            >
              <span className="ps-line-morph__press">{hoveredPage.pressLabel}</span>
              <span className="ps-line-morph__page">{hoveredPage.title}</span>
            </div>
          </div>
        );
      })() : null}

      {/* Destination Page Overlay */}
      {activePage ? (
        activePage.slug === 'events' ? (
          <EventsPage onBack={closePage} />
        ) : activePage.slug === 'merchandise' ? (
          <MerchandisePage onBack={closePage} />
        ) : activePage.slug === 'contact-us' ? (
          <ContactUsPage onBack={closePage} />
        ) : activePage.slug === 'accommodation' ? (
          <AccommodationPage onBack={closePage} />
        ) : activePage.slug === 'workshops' ? (
          <WorkshopsPage onBack={closePage} />
        ) : activePage.slug === 'ca' ? (
          <CAPage onBack={closePage} />
        ) : activePage.slug === 'our-team' ? (
          <OurTeamPage onBack={closePage} />
        ) : (
          <ComingSoonPage page={activePage} onBack={closePage} />
        )
      ) : null}

      {/* Portal Rings Warp Transition */}
      {portalState !== 'idle' ? (
        <div
          aria-hidden="true"
          className={`preloader portal-transition ${portalState === 'exiting' ? 'is-done' : ''}`}
        >
          <div className="portal-entry__rings">
            <span className="portal-ring is-outer" />
            <span className="portal-ring is-mid" />
            <span className="portal-ring is-inner" />
          </div>
        </div>
      ) : null}
    </>
  );
}

export default App;
