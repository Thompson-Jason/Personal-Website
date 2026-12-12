"use client";

import { useEffect, useRef, useState, type TouchEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  MonitorUp,
  Square,
  LayoutGrid,
  Maximize,
  Minimize,
  NotebookText,
  X,
} from "lucide-react";
import { Demo, DeckContext, useSlides, stepCount, Slide, type SlideData } from "./slides";
import type { Talk } from "@/lib/talks";
import "./player.css";
import { isAudience, useAudience, useProjector, sendCommand } from "./audience";
import { ExpandFollowUp, Presenter, SpeakerNotes } from "./Presenter";

const number = (value: number) => String(value).padStart(2, "0");
function Overview({
  current,
  close,
  jump,
}: {
  current: number;
  close: () => void;
  jump: (index: number) => void;
}) {
  const slides = useSlides();
  const modal = useRef<HTMLDialogElement>(null);
  const selected = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = modal.current!;
    el.showModal();
    selected.current?.focus({ preventScroll: true });
    selected.current?.scrollIntoView({ block: "center" });
    return () => el.close();
  }, []);

  return (
    <dialog className="overview" ref={modal} aria-labelledby="overview-heading" onCancel={close}>
      <div className="overview-header flex items-center justify-between">
        <h2 id="overview-heading">
          Slide overview <span>{slides.length} slides</span>
        </h2>
        <button className="tool" aria-label="Close overview" onClick={close}>
          <X />
        </button>
      </div>
      <div className="tiles grid">
        {slides.map((slide, index) => (
          <div className="tile relative" key={index}>
            <div
              className="thumbnail frame"
              ref={(node) => {
                if (node) node.inert = true;
              }}
              aria-hidden="true"
            >
              <Slide slide={slide} />
            </div>
            <button
              ref={index === current ? selected : undefined}
              aria-current={index === current ? "step" : undefined}
              onClick={() => jump(index)}
              className="flex w-full items-baseline text-left"
            >
              <span>{number(index + 1)}</span>
              {slide.title}
            </button>
          </div>
        ))}
      </div>
    </dialog>
  );
}

function Notes({ index, close }: { index: number; close: () => void }) {
  return (
    <aside id="notes" className="notes" aria-label="Presenter notes">
      <div className="flex items-center justify-between">
        <h2>Presenter notes</h2>
        <button className="tool" aria-label="Close notes" onClick={close}>
          <X />
        </button>
      </div>
      <SpeakerNotes index={index} />
    </aside>
  );
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    // Embedded browsers can revoke access after the page loads.
  }
}

function Audience() {
  const slides = useSlides();
  const { index, step, direction } = useAudience();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const key = event.key.toLowerCase();
      if (key === "f" && !event.repeat && document.fullscreenEnabled) void toggleFullscreen();
      if (key === "arrowright" || key === "arrowleft" || key === " ") {
        event.preventDefault();
        sendCommand(key === "arrowleft" ? "back" : "forward");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <div
      className="app audience"
      onDoubleClick={(event) => {
        if (document.fullscreenEnabled && !(event.target as Element).closest("button"))
          void toggleFullscreen();
      }}
    >
      <main className="frame relative size-full" aria-label="Audience display">
        <div
          key={index}
          className={`slide absolute inset-0 ${direction > 0 ? "forward" : direction < 0 ? "backward" : ""}`}
        >
          <Demo.Provider value={{ step, advance: () => sendCommand("demo") }}>
            <Slide slide={slides[index]} />
          </Demo.Provider>
        </div>
      </main>
    </div>
  );
}

function App({ label }: { label: string }) {
  const slides = useSlides();
  const clamp = (index: number) => Math.max(0, Math.min(slides.length - 1, index));
  const linkedSlide = () => clamp((Number(location.hash.match(/^#(\d+)$/)?.[1]) || 1) - 1);
  const [index, setIndex] = useState(linkedSlide);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(0);
  const [notes, setNotes] = useState(false);
  const [overview, setOverview] = useState(false);
  const [fullscreen, setFullscreen] = useState(!!document.fullscreenElement);
  const start = useRef<[number, number] | null>(null);

  function goTo(target: number) {
    setOverview(false);
    const next = clamp(target);
    if (next !== index) {
      setDirection(next > index ? 1 : -1);
      setStep(0);
      setIndex(next);
      history.replaceState(null, "", "#" + (next + 1));
    }
  }

  const reveals = slides[index].revealContent || slides[index].revealSteps;
  const awaitingReveal = !!reveals && step < stepCount(slides[index]) - 1;
  function navigate(delta: number) {
    if (awaitingReveal && delta > 0) setStep(step + 1);
    else goTo(index + delta);
  }

  const advanceDemo = () => setStep((s) => (s + 1) % stepCount(slides[index]));
  const projector = useProjector({ index, step }, (action) => {
    if (action === "demo") advanceDemo();
    else navigate(action === "forward" ? 1 : -1);
  });
  const { presenting } = projector;
  const togglePresenter = () => {
    if (presenting) projector.end();
    else {
      setNotes(false);
      projector.open();
    }
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
      const key = event.key.toLowerCase();
      if (key === "g" && !event.repeat) setOverview(!overview);
      if (overview) return;
      if (key === "p" && !event.repeat) togglePresenter();
      if (!presenting && key === "n" && !event.repeat) setNotes(!notes);
      if (key === "escape") setNotes(false);
      if (key === "f" && !event.repeat && document.fullscreenEnabled) void toggleFullscreen();
      if (key === "arrowright" || key === " " || key === "arrowleft") {
        event.preventDefault();
        navigate(key === "arrowleft" ? -1 : 1);
      }
    };
    const onHash = () => goTo(linkedSlide());
    const onFullscreen = () => setFullscreen(!!document.fullscreenElement);
    window.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", onHash);
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("fullscreenchange", onFullscreen);
    };
  });

  function endSwipe(event: TouchEvent) {
    if (!start.current) return;
    const dx = event.changedTouches[0].clientX - start.current[0];
    const dy = event.changedTouches[0].clientY - start.current[1];
    start.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) navigate(dx < 0 ? 1 : -1);
  }

  const current = (
    <main
      className="frame relative min-w-0 flex-1"
      aria-roledescription="presentation"
      onClick={awaitingReveal ? () => setStep(step + 1) : undefined}
      onTouchStart={(e) => {
        start.current = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null;
      }}
      onTouchEnd={endSwipe}
      onTouchCancel={() => {
        start.current = null;
      }}
    >
      <div
        key={index}
        role="group"
        aria-roledescription="slide"
        aria-label={`${index + 1} of ${slides.length}`}
        className={`slide absolute inset-0 ${direction > 0 ? "forward" : direction < 0 ? "backward" : ""}`}
      >
        <Demo.Provider value={{ step, advance: advanceDemo }}>
          <Slide slide={slides[index]} />
        </Demo.Provider>
      </div>
    </main>
  );

  return (
    <div className={`app flex flex-col${presenting ? " presenting" : ""}`}>
      <header className="flex shrink-0 items-center justify-between">
        <Link href="/presentations" title="All presentations" className="brand flex items-center">
          <Image src="/presentations/mark.svg" width={32} height={32} alt="" />
          <span>{presenting ? "Presenter view" : label}</span>
        </Link>
        <nav className="flex items-center" aria-label="Presentation tools">
          <button
            className="tool"
            aria-label="Slide overview"
            title="Slide overview (G)"
            aria-keyshortcuts="g"
            onClick={() => setOverview(true)}
          >
            <LayoutGrid />
            <span>Overview</span>
            <kbd>G</kbd>
          </button>
          {!presenting && (
            <button
              className="tool"
              aria-label="Presenter notes"
              title="Presenter notes (N)"
              aria-keyshortcuts="n"
              aria-pressed={notes}
              onClick={() => setNotes(!notes)}
            >
              <NotebookText />
              <span>Notes</span>
              <kbd>N</kbd>
            </button>
          )}
          <button
            className="tool present-toggle"
            aria-label={presenting ? "End presentation" : "Open presenter view"}
            title={presenting ? "End presentation (P)" : "Open presenter view (P)"}
            aria-keyshortcuts="p"
            onClick={togglePresenter}
          >
            {presenting ? <Square /> : <MonitorUp />}
            <span>{presenting ? "End" : "Present"}</span>
            <kbd>P</kbd>
          </button>
          {document.fullscreenEnabled && (
            <>
              <div className="divider" />
              <button
                className="tool"
                aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                title="Toggle fullscreen (F)"
                onClick={toggleFullscreen}
              >
                {fullscreen ? <Minimize /> : <Maximize />}
              </button>
            </>
          )}
        </nav>
      </header>
      <div className="stage flex min-h-0 flex-1 relative">
        {presenting ? (
          <Presenter index={index} projector={projector}>
            {current}
          </Presenter>
        ) : (
          current
        )}
        {notes && <Notes key={index} index={index} close={() => setNotes(false)} />}
      </div>
      <footer className="flex shrink-0 items-center">
        <div className="counter flex items-baseline" aria-hidden="true">
          <b>{number(index + 1)}</b>
          <span>/</span>
          {number(slides.length)}
        </div>
        <span
          className="sr-only"
          aria-live="polite"
        >{`Slide ${index + 1} of ${slides.length}. ${slides[index].title}`}</span>
        <div
          className="progress flex-1"
          role="progressbar"
          aria-label="Lecture progress"
          aria-valuenow={index + 1}
          aria-valuemax={slides.length}
        >
          <div style={{ transform: `scaleX(${(index + 1) / slides.length})` }} />
        </div>
        <div className="arrows flex">
          <button
            className="previous"
            aria-label="Previous slide"
            title="Previous slide (←)"
            disabled={index === 0}
            onClick={() => goTo(index - 1)}
          >
            <ArrowLeft />
          </button>
          <button
            className="next"
            aria-label="Next slide"
            title={awaitingReveal ? "Reveal content (→)" : "Next slide (→)"}
            disabled={!awaitingReveal && index === slides.length - 1}
            onClick={() => navigate(1)}
          >
            <ArrowRight />
          </button>
        </div>
      </footer>
      {projector.blocked && (
        <div role="alert" className="popup-warning">
          Allow pop-ups for this deck, then try opening the audience window again.
          <button className="tool" aria-label="Dismiss" onClick={projector.dismiss}>
            <X />
          </button>
        </div>
      )}
      {overview && <Overview current={index} close={() => setOverview(false)} jump={goTo} />}
    </div>
  );
}

export default function Player({ talk }: { talk: Talk }) {
  const [slides, setSlides] = useState<SlideData[]>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    import(`../../../content/presentations/${talk.slug}/slides`)
      .then((module) => {
        if (!module.slides?.length) throw new Error("Empty presentation");
        if (active) setSlides(module.slides);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [talk.slug]);
  if (!slides)
    return (
      <div className="grid h-dvh place-items-center text-primary-text" role="status">
        {failed ? (
          <Link href="/presentations">Couldn’t load slides. Return to presentations</Link>
        ) : (
          "Loading slides…"
        )}
      </div>
    );
  return (
    <DeckContext.Provider value={slides}>
      <div className="talk-player" data-theme={talk.theme}>
        <ExpandFollowUp.Provider value={talk.expandFollowUp ?? false}>
          {isAudience() ? <Audience /> : <App label={talk.label} />}
        </ExpandFollowUp.Provider>
      </div>
    </DeckContext.Provider>
  );
}
