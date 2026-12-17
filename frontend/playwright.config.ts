import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:17923";
export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  workers: 1,
  timeout: 60000,
  outputDir: "node_modules/.tanim-results",
  use: { baseURL, reducedMotion: "reduce" },
  webServer: {
    command: "cd .. && python -m scripts.browser_fixture",
    url: baseURL,
    reuseExistingServer: false,
  },
});
