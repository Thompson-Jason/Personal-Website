import {
  ArrowDown,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  ArrowUpRight,
  Database,
  GitFork,
  Inbox,
  Mail,
  Monitor,
  Send,
  Server,
  Zap,
  type LucideIcon,
} from "lucide-react";

type Stage = "basic" | "scale" | "cache" | "email" | "review";

function Node({ icon: Icon, label, highlight = false }: { icon: LucideIcon; label: string; highlight?: boolean }) {
  return (
    <div className={`map-node panel ${highlight ? "highlight" : ""}`}>
      <Icon aria-hidden />
      <span>{label}</span>
    </div>
  );
}

// Three arrows, one for each app server: spreading out from the load balancer, then meeting at the database.
const spread = [ArrowUpRight, ArrowRight, ArrowDownRight];
const gather = [ArrowDownRight, ArrowRight, ArrowUpRight];

function Fan({ arrows }: { arrows: LucideIcon[] }) {
  return (
    <div className="fan">
      {arrows.map((Arrow, i) => (
        <Arrow key={i} aria-hidden />
      ))}
    </div>
  );
}

export function Architecture({ stage, caption }: { stage: Stage; caption: string }) {
  const scaled = stage !== "basic";
  // Spell out the copies when they are introduced; later slides keep one box to stay readable.
  const stacked = stage === "scale";
  const cached = scaled && stage !== "scale";
  const queued = stage === "email" || stage === "review";
  return (
    <div className="architecture">
      <div className={`system-map ${scaled ? "" : "basic"}`}>
        {cached && (
          <div className="cache-path">
            <Node icon={Zap} label="Catalog cache" highlight={stage === "cache"} />
            <ArrowUpDown aria-label="Read or refresh" />
          </div>
        )}
        <div className="main-path">
          <Node icon={Monitor} label="Browser" />
          <ArrowRight aria-hidden />
          {scaled && (
            <>
              <Node icon={GitFork} label="Load balancer" highlight={stage === "scale"} />
              {stacked ? <Fan arrows={spread} /> : <ArrowRight aria-hidden />}
            </>
          )}
          {stacked ? (
            <>
              <div className="server-stack">
                {[1, 2, 3].map((copy) => (
                  <Node key={copy} icon={Server} label="App server" highlight />
                ))}
              </div>
              <Fan arrows={gather} />
            </>
          ) : (
            <>
              <Node icon={Server} label={scaled ? "App servers" : "App server"} />
              <ArrowRight aria-hidden />
            </>
          )}
          <Node icon={Database} label="Database" />
        </div>
        {queued && (
          <div className="mail-path">
            <ArrowDown aria-label="Read saved task" />
            <Node icon={Send} label="Publisher" highlight={stage === "email"} />
            <ArrowLeft aria-hidden />
            <Node icon={Inbox} label="Email queue" highlight={stage === "email"} />
            <ArrowLeft aria-hidden />
            <Node icon={Mail} label="Email worker" highlight={stage === "email"} />
          </div>
        )}
      </div>
      <p className="caption">{caption}</p>
    </div>
  );
}
