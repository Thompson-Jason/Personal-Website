import { execFileSync } from "node:child_process";
import removeFixture from "./remove-fixture.mjs";

// Clear anything an interrupted run left behind, then use the real starter.
removeFixture();
execFileSync("node", ["scripts/create-presentation.mjs", "Test Fixture"], { stdio: "inherit" });
