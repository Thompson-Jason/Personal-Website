import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { getPresentations } from "@/lib/presentations";
import { RESPONSIVE_PADDING } from "@/constants/styles";

export const metadata = {
  title: "Presentations | Jason Thompson",
  description: "Interactive talks and guest lectures by Jason Thompson.",
};

const covers = {
  classic: "bg-[#0c1631] text-[#a9c4ff]",
  minimalist: "bg-[#0c0c0c] text-[#efefec]",
  keynote: "bg-[#070619] text-[#eaddff]",
  editorial: "bg-[#f7f1e4] text-[#542919] font-serif",
};

export default function Presentations() {
  const talks = getPresentations();
  return (
    <main className={`min-h-[calc(100dvh-6rem)] bg-primary-bg py-12 text-primary-text ${RESPONSIVE_PADDING}`}>
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-10 text-4xl font-semibold tracking-tight sm:text-5xl">Presentations</h1>
        {talks.length === 0 && <p className="text-primary-text/80">No talks yet.</p>}
        {talks.map((talk) => (
          <article key={talk.slug} className="border-t border-primary-border py-8">
            <Link
              href={`/presentations/${talk.slug}`}
              className="group grid items-center gap-6 md:grid-cols-[36%_1fr] md:gap-10"
            >
              <div
                aria-hidden="true"
                className={`relative aspect-video overflow-hidden rounded-lg ring-1 ring-primary-border group-hover:ring-primary-accent ${covers[talk.theme]}`}
              >
                <Image
                  src={`/presentations/${talk.theme === "classic" ? "stack" : talk.theme}.svg`}
                  alt=""
                  fill
                  className={
                    talk.theme === "keynote" ? "object-cover" : "translate-x-1/4 scale-75 object-contain"
                  }
                />
                <span className="absolute left-[7%] top-1/2 w-[46%] -translate-y-1/2 break-words text-xl font-semibold leading-tight lg:text-2xl">
                  {talk.label}
                </span>
              </div>
              <div className="max-w-xl">
                <h2 className="text-2xl font-semibold sm:text-3xl">{talk.title}</h2>
                <p className="mt-3 leading-relaxed text-primary-text/80">{talk.description}</p>
                <span className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary-accent px-4 py-3 font-semibold text-primary-secondary group-hover:bg-primary-text">
                  Open slides <ArrowUpRight size={19} />
                </span>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </main>
  );
}
