import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/presentations",
  globalTeardown: "./tests/presentations/remove-fixture.mjs",
  use: { baseURL: "http://127.0.0.1:3198", channel: "chrome", reducedMotion: "reduce" },
  webServer: {
    command:
      "node tests/presentations/create-fixture.mjs && npm run dev -- --hostname 127.0.0.1 --port 3198",
    url: "http://127.0.0.1:3198/presentations/test-fixture",
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
