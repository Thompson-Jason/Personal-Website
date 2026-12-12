import { rmSync } from "node:fs";

export default function removeFixture() {
  rmSync("src/presentations/test-fixture", { recursive: true, force: true });
}
