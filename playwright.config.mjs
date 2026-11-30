import { defineConfig } from "@playwright/test";

const baseURL = process.env.PORTFOLIO_TEST_URL || "http://127.0.0.1:4173";
const browsers = [
  ["Chrome", "chromium", "chrome"],
  ["Edge", "chromium", "msedge"],
  ["Firefox", "firefox"],
  ["WebKit", "webkit"],
];

export default defineConfig({
  testDir: "./tests/browser",
  timeout: 60_000,
  workers: 2,
  use: { baseURL, actionTimeout: 8000, trace: "retain-on-failure" },
  projects: browsers.flatMap(([name, browserName, channel]) => [false, true].map(touch => ({
    name: name + (touch ? "-touch" : "-desktop"),
    testIgnore: touch && browserName === "chromium" ? [] : ["**/native-swipe.spec.mjs"],
    use: {
      browserName, channel, hasTouch: touch,
      isMobile: touch && browserName !== "firefox",
      viewport: touch ? { width: 390, height: 844 } : { width: 1280, height: 800 },
    },
  }))),
  webServer: process.env.PORTFOLIO_TEST_URL ? undefined : {
    command: "npm run start -- -H 127.0.0.1 -p 4173",
    url: baseURL + "/robots.txt",
    reuseExistingServer: false,
  },
});
