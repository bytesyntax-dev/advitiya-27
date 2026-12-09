import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Navbar } from './components/Navbar';
import { CHAPTER_MARKS, CHARACTERS, ControllerMapping } from './data/characters';
import { CinemaScrollStage, ControllerHotspot, StageTelemetry } from './three/CinemaScrollStage';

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
  const domBurstRef = useRef<HTMLDivElement>(null);
  const cursorDotRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);

  const [loadPct, setLoadPct] = useState(0);
  const [preloaderDone, setPreloaderDone] = useState(false);

  const [activeCharIdx, setActiveCharIdx] = useState(0);
  const activeCharIdxRef = useRef(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [frameLabel, setFrameLabel] = useState('000 / 240');

  const [hoveredHotspot, setHoveredHotspot] = useState<ControllerHotspot | null>(null);
  const [pressedControlId, setPressedControlId] = useState<string | null>(null);
  const [isHoveringSubject, setIsHoveringSubject] = useState(false);

  const activeCharacter = CHARACTERS[activeCharIdx];

  // Apply root CSS character-accent & Screenagers HUD theme tokens dynamically
  useEffect(() => {
    const t = CHARACTERS[activeCharIdx].theme;
    const root = document.documentElement.style;
    root.setProperty('--bg-accent', t.bgAccent);
    root.setProperty('--ui-accent', t.uiAccent);
    root.setProperty('--ui-ink', t.uiInk);
    root.setProperty('--ink-primary', t.inkPrimary);
    root.setProperty('--ink-secondary', t.inkSecondary);
    root.setProperty('--surface-panel', t.surfacePanel);
    root.setProperty('--border-hairline', t.borderHairline);
    root.setProperty('--border-accent', t.borderAccent);
  }, [activeCharIdx]);

  const runDomPopBurst = useCallback(() => {
    if (domBurstRef.current) {
      gsap.killTweensOf(domBurstRef.current);
      gsap.fromTo(
        domBurstRef.current,
        { scale: 0.25, opacity: 0.92 },
        { scale: 6.4, opacity: 0, duration: 0.72, ease: 'power3.out' }
      );
    }

    const targets = document.querySelectorAll('.chapter-panel.is-visible [data-pop]');
    if (targets.length > 0) {
      gsap.killTweensOf(targets);
      gsap.fromTo(
        targets,
        { y: 18, scale: 0.94, opacity: 0.2 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.56,
          stagger: 0.04,
          ease: 'back.out(1.75)',
        }
      );
    }
  }, []);

  const switchCharacter = useCallback(
    (nextIndex?: number) => {
      const targetIdx =
        typeof nextIndex === 'number'
          ? ((nextIndex % CHARACTERS.length) + CHARACTERS.length) % CHARACTERS.length
          : (activeCharIdxRef.current + 1) % CHARACTERS.length;

      activeCharIdxRef.current = targetIdx;
      setActiveCharIdx(targetIdx);
      stageRef.current?.setCharacter(targetIdx, true);
      runDomPopBurst();
    },
    [runDomPopBurst]
  );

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

  // Three.js CinemaScrollStage + Lenis + ScrollTrigger + Screenagers Velocity Chromatic Shift (--vel-ca)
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
      onSubjectClick: () => {
        switchCharacter();
      },
      onControllerPress: (hs) => {
        setPressedControlId(hs.id);
      },
      onTelemetry: (t: StageTelemetry) => {
        const frameNum = Math.min(240, Math.max(0, Math.round((t.scrollProgress / 0.94) * 240)));
        setFrameLabel(`${String(frameNum).padStart(3, '0')} / 240`);
        setHoveredHotspot((prev) => (prev?.id === t.hoveredHotspot?.id ? prev : t.hoveredHotspot));
        setIsHoveringSubject((prev) => (prev === t.isHoveringSubject ? prev : t.isHoveringSubject));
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
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const delta = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      velCa = Math.min(1.6, velCa + delta * 0.015);
      document.documentElement.style.setProperty('--vel-ca', velCa.toFixed(3));

      stage.setScroll(ratio);
      setScrollProgress(ratio);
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
      stage.handlePointerMove(e.clientX, e.clientY);
    };

    const onPointerDown = (e: PointerEvent) => {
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
  }, [switchCharacter]);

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

  const handleJumpToSection = useCallback((progress: number, hotspotId?: string) => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const targetY = progress * maxScroll;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.15 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }

    if (hotspotId) {
      setPressedControlId(hotspotId);
    }
  }, []);

  const heroOpacity = useMemo(() => computeBandOpacity(scrollProgress, -0.1, 0.0, 0.18, 0.25), [scrollProgress]);
  const aboutOpacity = useMemo(() => computeBandOpacity(scrollProgress, 0.20, 0.28, 0.47, 0.54), [scrollProgress]);
  const tracksOpacity = useMemo(() => computeBandOpacity(scrollProgress, 0.50, 0.57, 0.77, 0.84), [scrollProgress]);
  const controllerOpacity = useMemo(() => computeBandOpacity(scrollProgress, 0.80, 0.87, 1.1, 1.2), [scrollProgress]);
  const marqueeOpacity = useMemo(() => computeBandOpacity(scrollProgress, 0.16, 0.26, 0.75, 0.83), [scrollProgress]);

  const activeChapter = useMemo(() => {
    if (scrollProgress >= 0.80) return 3;
    if (scrollProgress >= 0.52) return 2;
    if (scrollProgress >= 0.22) return 1;
    return 0;
  }, [scrollProgress]);

  const nextChapterLabel = useMemo(() => {
    if (activeChapter < CHAPTER_MARKS.length - 1) {
      return `NEXT // ${CHAPTER_MARKS[activeChapter + 1].label}`;
    }
    return 'CHAMBER FLOOR // DECK ACTIVE';
  }, [activeChapter]);

  const activeMapping: ControllerMapping | null = useMemo(() => {
    if (!pressedControlId) return null;
    return activeCharacter.controllerSection.mappings[pressedControlId] ?? null;
  }, [activeCharacter, pressedControlId]);

  const cursorLabel = useMemo(() => {
    if (hoveredHotspot) return hoveredHotspot.label;
    if (isHoveringSubject && scrollProgress < 0.80) return 'POP SWITCH';
    return '';
  }, [hoveredHotspot, isHoveringSubject, scrollProgress]);

  const pctStr = String(Math.round(scrollProgress * 100)).padStart(3, '0');
  const activeStageMeta = CHAPTER_MARKS[activeChapter] ?? CHAPTER_MARKS[0];

  return (
    <>
      {/* Clip-path Wipe Preloader */}
      <div className={`preloader ${preloaderDone ? 'is-done' : ''}`} aria-hidden={preloaderDone}>
        <div className="preloader__top">
          <span>ADVITIYA // ARCADE AETHERIUM</span>
          <span>CHAMBER PIPELINE // 4 SUBJECTS READY</span>
        </div>
        <div className="preloader__center">
          <div className="preloader__title">INITIALIZING DECK</div>
          <div className="preloader__count">[{String(loadPct).padStart(3, '0')}]</div>
        </div>
        <div className="preloader__bottom">
          <span>GHOST · KRATOS · ARTHUR · LARA // MATTE EXTRACTION</span>
          <span>2026 EDITION</span>
        </div>
      </div>

      {/* Subtle Architectural Film Grain & Top/Bottom Bezel Vignette */}
      <div className="film-grain" aria-hidden="true" />
      <div className="hud-bezel-shade" aria-hidden="true" />

      {/* Custom Magnetic Cursor */}
      <div className="custom-cursor" aria-hidden="true">
        <div ref={cursorDotRef} className="cursor-dot" />
        <div
          ref={cursorRingRef}
          className={`cursor-ring ${cursorLabel ? 'is-interactive' : ''}`}
        >
          {cursorLabel ? <span className="cursor-ring__label">{cursorLabel}</span> : null}
        </div>
      </div>

      {/* Screenagers Outer HUD Frame + Nav Dock + Switcher */}
      <Navbar
        onJumpToSection={handleJumpToSection}
        activeChapter={activeChapter}
        scrollProgress={scrollProgress}
        characters={CHARACTERS}
        activeCharacterIndex={activeCharIdx}
        onSelectCharacter={(idx) => switchCharacter(idx)}
        onCycleCharacter={() => switchCharacter()}
      />

      {/* Scroll-Driven Three.js Canvas (Extracted Subject + Couch + Controller over Solid Accent) */}
      <div className="stage-viewport">
        <div ref={webglMountRef} className="webgl-mount" />
        <div ref={domBurstRef} className="dom-burst-ring" aria-hidden="true" />
      </div>

      {/* CHAPTER I: SCREENAGERS HERO STATEMENT & SUBJECT LOCK */}
      <section
        className={`chapter-panel ${heroOpacity > 0.02 ? 'is-visible' : ''}`}
        style={{
          opacity: heroOpacity,
          transform: `translate3d(0, ${(1 - heroOpacity) * 16}px, 0)`,
        }}
        aria-label="Hero Overview"
      >
        <div className="hero-layer">
          <div data-pop>
            <div className="hero-eyebrow">{activeCharacter.hero.eyebrow}</div>
            <div className="hero-scan-word is-top">{activeCharacter.hero.headlineTop}</div>
          </div>

          <div className="hero-flank">
            <div className="hero-badge-side" aria-hidden="true">
              UNIT ID: ADV-2026 // {activeCharacter.name}
            </div>

            <div className="hero-side-card" data-pop>
              <div className="sw-track">
                <span className="sw-track-handle is-1" />
                <span className="sw-track-handle is-2" />
                <span className="sw-track-handle is-3" />
                <span className="sw-track-handle is-4" />
                <div className="sw-track-tag">{activeCharacter.codename}</div>
                <div className="track-row__title">{activeCharacter.archetype}</div>
                <p className="body-copy">{activeCharacter.hero.lead}</p>
              </div>

              <button
                type="button"
                className="cta-reticle"
                onClick={() => switchCharacter()}
              >
                <span className="cta-tk is-tl" />
                <span className="cta-tk is-br" />
                <span>{activeCharacter.hero.subjectHint} // {activeCharacter.indexLabel}</span>
              </button>
            </div>
          </div>

          <div className="hero-scan-word is-bottom" data-pop>
            {activeCharacter.hero.headlineBottom}
          </div>
        </div>
      </section>

      {/* CHAPTER II: ABOUT THE FEST (SHOULDER & COUCH ORBIT) */}
      <section
        className={`chapter-panel ${aboutOpacity > 0.02 ? 'is-visible' : ''}`}
        style={{
          opacity: aboutOpacity,
          transform: `translate3d(0, ${(1 - aboutOpacity) * 20}px, 0)`,
        }}
        aria-label="About the Fest"
      >
        <div className="split-grid">
          <div className="sw-track" data-pop>
            <span className="sw-track-handle is-1" />
            <span className="sw-track-handle is-2" />
            <span className="sw-track-handle is-3" />
            <span className="sw-track-handle is-4" />
            <div className="sw-track-tag">{activeCharacter.aboutFest.kicker}</div>
            <h2 className="panel-heading">{activeCharacter.aboutFest.title}</h2>
            <p className="body-copy">{activeCharacter.aboutFest.bodyLeft}</p>
          </div>

          <div />

          <div data-pop>
            <div className="sw-track">
              <span className="sw-track-handle is-1" />
              <span className="sw-track-handle is-2" />
              <span className="sw-track-handle is-3" />
              <span className="sw-track-handle is-4" />
              <div className="sw-track-tag">ARENA TELEMETRY // 2026</div>
              <p className="body-copy">{activeCharacter.aboutFest.bodyRight}</p>
              <div className="stats-ledger">
                {activeCharacter.aboutFest.stats.map((st) => (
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

      {/* CHAPTER III: FEST TRACKS & WORKSHOPS (ARM DESCENT) */}
      <section
        className={`chapter-panel ${tracksOpacity > 0.02 ? 'is-visible' : ''}`}
        style={{
          opacity: tracksOpacity,
          transform: `translate3d(0, ${(1 - tracksOpacity) * 20}px, 0)`,
        }}
        aria-label="Festival Tracks and Workshops"
      >
        <div className="split-grid">
          <div className="tracks-col" data-pop>
            <div className="sw-track" style={{ padding: '12px 16px' }}>
              <span className="sw-track-handle is-1" />
              <span className="sw-track-handle is-2" />
              <span className="sw-track-handle is-3" />
              <span className="sw-track-handle is-4" />
              <div className="sw-track-tag">{activeCharacter.scrollTracks.kicker}</div>
              <h2 className="panel-heading" style={{ marginBottom: 0 }}>
                {activeCharacter.scrollTracks.title}
              </h2>
            </div>

            {activeCharacter.scrollTracks.tracks.slice(0, 2).map((trk) => (
              <div key={trk.code} className="track-row sw-track">
                <span className="sw-track-handle is-1" />
                <span className="sw-track-handle is-2" />
                <span className="sw-track-handle is-3" />
                <span className="sw-track-handle is-4" />
                <div className="track-row__top">
                  <span className="track-row__code">{trk.code}</span>
                  <span className="track-row__tag">{trk.tag}</span>
                </div>
                <div className="track-row__title">{trk.title}</div>
                <p className="body-copy">{trk.detail}</p>
              </div>
            ))}
          </div>

          <div />

          <div className="tracks-col" data-pop>
            {activeCharacter.scrollTracks.tracks.slice(2, 4).map((trk) => (
              <div key={trk.code} className="track-row sw-track">
                <span className="sw-track-handle is-1" />
                <span className="sw-track-handle is-2" />
                <span className="sw-track-handle is-3" />
                <span className="sw-track-handle is-4" />
                <div className="track-row__top">
                  <span className="track-row__code">{trk.code}</span>
                  <span className="track-row__tag">{trk.tag}</span>
                </div>
                <div className="track-row__title">{trk.title}</div>
                <p className="body-copy">{trk.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CHAPTER IV: PURE TOP-VIEW DUALSENSE COMMAND SURFACE */}
      <section
        className={`chapter-panel ${controllerOpacity > 0.02 ? 'is-visible' : ''}`}
        style={{
          opacity: controllerOpacity,
          transform: `translate3d(0, ${(1 - controllerOpacity) * 16}px, 0)`,
        }}
        aria-label="Controller Command Surface"
      >
        <div className="controller-hud">
          <div data-pop style={{ alignSelf: 'flex-start' }}>
            <div className="sw-track" style={{ padding: '12px 16px' }}>
              <span className="sw-track-handle is-1" />
              <span className="sw-track-handle is-2" />
              <span className="sw-track-handle is-3" />
              <span className="sw-track-handle is-4" />
              <div className="sw-track-tag">{activeCharacter.controllerSection.kicker}</div>
              <h2 className="panel-heading" style={{ marginBottom: 0 }}>
                {activeCharacter.controllerSection.title}
              </h2>
            </div>
          </div>

          <div className="controller-hud__bottom" data-pop>
            <div className="telemetry-card sw-track">
              <span className="sw-track-handle is-1" />
              <span className="sw-track-handle is-2" />
              <span className="sw-track-handle is-3" />
              <span className="sw-track-handle is-4" />
              <div className="sw-track-tag">
                {activeMapping
                  ? `${activeMapping.buttonId} // ${activeMapping.festModule}`
                  : 'HARDWARE TELEMETRY // READY'}
              </div>
              <div className="track-row__title">
                {activeMapping ? activeMapping.actionTitle : 'PRESS ANY DUALSENSE CONTROL'}
              </div>
              <p className="body-copy">
                {activeMapping
                  ? activeMapping.summary
                  : activeCharacter.controllerSection.defaultPrompt}
              </p>
            </div>

            <div className="controller-instruction">
              {activeCharacter.controllerSection.instruction}
            </div>
          </div>
        </div>
      </section>

      {/* Screenagers Horizontal Marquee Band during Scroll Descent */}
      {marqueeOpacity > 0.02 ? (
        <div className="marquee-band" style={{ opacity: marqueeOpacity }} aria-hidden="true">
          <div className="marquee-track">
            <span>
              ADVITIYA 2026 <b>//</b> SELECTED FEST TRACKS <b>//</b> {activeCharacter.codename}
              <b>//</b> ESPORTS CIRCUIT <b>//</b> SYSTEMS HACKATHON <b>//</b> ROBOWARS ARENA
              <b>//</b> SHADER & UX LABS <b>//</b> 72H CONTINUOUS ARENA
            </span>
            <span>
              ADVITIYA 2026 <b>//</b> SELECTED FEST TRACKS <b>//</b> {activeCharacter.codename}
              <b>//</b> ESPORTS CIRCUIT <b>//</b> SYSTEMS HACKATHON <b>//</b> ROBOWARS ARENA
              <b>//</b> SHADER & UX LABS <b>//</b> 72H CONTINUOUS ARENA
            </span>
          </div>
        </div>
      ) : null}

      {/* Screenagers Bottom-Left Scroll Telemetry (.tr) */}
      <div className="tr" aria-hidden="true">
        <div className="tr-num">
          {pctStr}
          <small>%</small>
        </div>
        <div className="tr-next">{nextChapterLabel}</div>
        <div className="tr-scroll">
          FRM {frameLabel} // {activeCharacter.name}
        </div>
      </div>

      {/* Screenagers Bottom-Right Interactive 4-Layer Stage Stack (.lv) */}
      <aside className="lv" aria-label="Chamber Stage Selector">
        <div className="lv-read">
          <div className="lv-read-num">
            {activeStageMeta.roman}
            <small>/ 04</small>
          </div>
          <div className="lv-read-label">{activeStageMeta.label}</div>
          <div className="lv-read-at">{activeStageMeta.elevation}</div>
        </div>
        <div className="lv-stack" role="group" aria-label="Scroll Chapters">
          {CHAPTER_MARKS.map((mark, idx) => (
            <button
              key={mark.roman}
              type="button"
              className={`lv-slice ${activeChapter === idx ? 'is-cur' : ''}`}
              title={`${mark.roman} ${mark.label}`}
              aria-label={`Jump to ${mark.label}`}
              onClick={() => handleJumpToSection(mark.progress)}
            />
          ))}
        </div>
      </aside>

      {/* Smooth Vertical Scroll Track */}
      <main ref={scrollTrackRef} className="scroll-experience" />
    </>
  );
}

export default App;
