import { rmSync } from "node:fs";

export default function removeFixture() {
  rmSync("content/presentations/test-fixture", { recursive: true, force: true });
}
