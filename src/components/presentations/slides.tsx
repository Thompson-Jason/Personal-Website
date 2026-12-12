import { createContext, useContext, type ReactNode } from "react";
import { ArrowRight, CodeXml, type LucideIcon } from "lucide-react";
import Image from "next/image";

type Step = [LucideIcon, string, string];

export function Flow({ steps }: { steps: Step[] }) {
  return (
    <div className="flow flex items-stretch">
      {steps.map(([Icon, name, text], i) => (
        <div key={name} className="flow-part flex items-center">
          {i > 0 && <ArrowRight className="connector shrink-0" aria-hidden />}
          <div className="panel node">
            <Icon className="symbol" aria-hidden />
            <div>
              <h3>{name}</h3>
              <p>{text}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function Rows({ items }: { items: Step[] }) {
  return (
    <div className="rows">
      {items.map(([Icon, title, text]) => (
        <div key={title} className="row flex items-center">
          <Icon className="symbol shrink-0" aria-hidden />
          <div>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function Code({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="panel code">
      <div className="code-label flex items-center gap-[.6em]">
        <CodeXml size="1.3em" />
        {label}
      </div>
      <pre>
        <code>{children}</code>
      </pre>
    </div>
  );
}

export function Table({ heads, rows }: { heads: string[]; rows: string[][] }) {
  return (
    <div className="panel table-wrap">
      <table>
        <thead>
          <tr>
            {heads.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.map((c) => (
                <td key={c}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Cover({ eyebrow, title, subtitle }: { eyebrow: string; title: ReactNode; subtitle: string }) {
  return (
    <div className="cover">
      <div className="cover-copy">
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <Image className="stack" src="/presentations/stack.svg" width={720} height={640} alt="" priority />
    </div>
  );
}

export const Demo = createContext({ step: 0, advance: () => {} });

export type SlideData = {
  section: string;
  title: string;
  minutes: number;
  notes?: string;
  prompt?: string;
  setup?: string;
  demoSteps?: number;
  revealContent?: boolean;
  /** How many times Next reveals another item before leaving the slide. */
  revealSteps?: number;
  followUp?: string;
  layout?: "cover" | "split" | "statement" | "bio";
  content: ReactNode;
};

export const DeckContext = createContext<SlideData[]>([]);
export const useSlides = () => useContext(DeckContext);
export const stepCount = (slide: SlideData) => {
  if (slide.revealContent) return 2;
  return slide.revealSteps ? slide.revealSteps + 1 : (slide.demoSteps ?? 1);
};

export function Slide({ slide }: { slide: SlideData }) {
  const { step } = useContext(Demo);
  if (slide.layout === "cover") return <>{slide.content}</>;
  return (
    <div className={`lesson ${slide.layout || ""}`}>
      <div className="heading">
        <div className="eyebrow">{slide.section}</div>
        {slide.setup && <p className="scenario">{slide.setup}</p>}
        {!slide.setup && <h2>{slide.title}</h2>}
      </div>
      <div
        className="content"
        style={{ visibility: slide.revealContent && step === 0 ? "hidden" : undefined }}
      >
        {slide.content}
      </div>
      {slide.setup && <h2 className="vote-question">{slide.title}</h2>}
    </div>
  );
}
