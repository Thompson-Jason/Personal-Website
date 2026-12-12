import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Clock3, MonitorUp, Pause, Play, RotateCcw } from "lucide-react";
import { Slide, useSlides } from "./slides";
import type { useProjector } from "./audience";

const pad = (value: number) => String(value).padStart(2, "0");
const format = (seconds: number) => `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;

function LectureTimer() {
  const duration = Math.round(useSlides().reduce((sum, slide) => sum + slide.minutes * 60, 0));
  const [started, setStarted] = useState<number | null>(null);
  const [banked, setBanked] = useState(0);
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (started === null) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [started]);

  const elapsed = Math.floor((banked + (started === null ? 0 : now - started)) / 1000);
  const remaining = duration - elapsed;
  function toggle() {
    const time = Date.now();
    if (started === null) {
      setNow(time);
      setStarted(time);
    } else {
      setBanked(banked + time - started);
      setStarted(null);
    }
  }

  return (
    <section aria-label="Lecture timer" className="lecture-timer">
      <div>
        Elapsed<b>{format(elapsed)}</b>
      </div>
      <div className={remaining < 0 ? "overtime" : ""}>
        {remaining < 0 ? "Over time" : "Remaining"}
        <b>{format(Math.abs(remaining))}</b>
      </div>
      <button className="tool clock-toggle" onClick={toggle}>
        {started === null ? <Play /> : <Pause />}
        {started !== null ? "Pause" : banked > 0 ? "Resume" : "Start"}
      </button>
      <button
        className="tool"
        aria-label="Reset timer"
        title="Reset timer"
        onClick={() => {
          setStarted(null);
          setBanked(0);
        }}
      >
        <RotateCcw />
      </button>
    </section>
  );
}

export const ExpandFollowUp = createContext(false);

export function SpeakerNotes({ index }: { index: number }) {
  const slide = useSlides()[index];
  const expanded = useContext(ExpandFollowUp);
  return (
    <div className="note-text">
      <div className="timing flex items-center">
        <Clock3 size={16} />
        {slide.minutes} min
      </div>
      <h3>{slide.title}</h3>
      <p>{slide.notes}</p>
      {slide.prompt && (
        <div className="prompt">
          <strong>Ask the room</strong>
          <p>{slide.prompt}</p>
        </div>
      )}
      {slide.followUp && (
        <details className="follow-up" open={expanded}>
          <summary>Optional follow-up</summary>
          <p>{slide.followUp}</p>
        </details>
      )}
    </div>
  );
}

export function Presenter({
  index,
  projector,
  children,
}: {
  index: number;
  projector: ReturnType<typeof useProjector>;
  children: ReactNode;
}) {
  const next = useSlides()[index + 1];
  return (
    <div className="console">
      <section className="monitor-column">
        <div className="monitor-label">
          <strong>Current slide</strong>
          {projector.disconnected ? (
            <button className="tool reopen" onClick={projector.open}>
              <MonitorUp />
              Reopen audience window
            </button>
          ) : (
            <span role="status" className={projector.connected ? "connected" : ""}>
              {projector.connected ? "Audience connected" : "Connecting…"}
            </span>
          )}
        </div>
        <div className="current-preview thumbnail frame">{children}</div>
        <div className="upcoming">
          {next && (
            <div
              className="next-preview thumbnail frame"
              ref={(node) => {
                if (node) node.inert = true;
              }}
              aria-hidden="true"
            >
              <Slide slide={next} />
            </div>
          )}
          <div className="upcoming-label">
            <span>{next ? `Up next · ${pad(index + 2)}` : "End of presentation"}</span>
            <h2>{next ? next.title : "Final slide"}</h2>
          </div>
        </div>
      </section>
      <div className="speaker-column">
        <LectureTimer />
        <aside className="notes" aria-label="Presenter notes" key={index}>
          <h2>Presenter notes</h2>
          <SpeakerNotes index={index} />
        </aside>
      </div>
    </div>
  );
}
