import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { themes, type Talk } from "./talks";

const directory = join(process.cwd(), "content/presentations");

export function getPresentations(): Talk[] {
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(entry.name))
    .map(({ name: slug }) => {
      const file = join(directory, slug, "metadata.json");
      const data = JSON.parse(readFileSync(file, "utf8"));
      if (!data.title || !data.description || !data.label || !themes.includes(data.theme)) {
        throw new Error(`Invalid presentation metadata in ${file}`);
      }
      return { ...data, slug };
    })
    .sort((a, b) => a.title.localeCompare(b.title));
}
