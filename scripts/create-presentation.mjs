import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const title = process.argv.slice(2).join(" ").trim();
const slug = title
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");
if (!slug) {
  console.error('Usage: npm run presentation:new -- "Talk title"');
  process.exit(1);
}

const folder = join("content", "presentations", slug);
try {
  mkdirSync(folder);
} catch (error) {
  if (error.code !== "EEXIST") throw error;
  console.error(`A presentation already exists at ${folder}.`);
  process.exit(1);
}

const metadata = { title, label: title, description: "A presentation by Jason Thompson.", theme: "classic" };
writeFileSync(join(folder, "metadata.json"), JSON.stringify(metadata, null, 2) + "\n");
writeFileSync(
  join(folder, "slides.tsx"),
  `import { Cover, Rows, type SlideData } from "@/components/presentations/slides";
import { Lightbulb, Target } from "lucide-react";
import metadata from "./metadata.json";

const { title } = metadata;

export const slides: SlideData[] = [
  {
    section: "Introduction",
    title,
    layout: "cover",
    minutes: 1,
    notes: "Introduce yourself and the question this talk will answer.",
    content: <Cover eyebrow="Presentation" title={title} subtitle="Jason Thompson" />,
  },
  {
    section: "Discussion",
    title: "Where would you start?",
    minutes: 3,
    prompt: "What would you try first?",
    revealContent: true,
    content: (
      <Rows items={[
        [Target, "Goal", "What would a good outcome look like?"],
        [Lightbulb, "Approach", "How could we test an idea?"],
      ]} />
    ),
  },
  {
    section: "Discussion",
    title: "Questions?",
    minutes: 1,
    layout: "cover",
    content: <Cover eyebrow="Discussion" title="Questions?" subtitle="Jason Thompson" />,
  },
];
`,
);
console.log(`Edit ${folder}/slides.tsx and metadata.json. Preview at /presentations/${slug}.`);
