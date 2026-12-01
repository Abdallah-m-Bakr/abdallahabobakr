import { test, expect, chromium } from "@playwright/test";
import { installAudioMeter } from "./audio-meter.mjs";

// Trace snapshots may evaluate page scripts with a synthetic user gesture.
test.use({ trace: "off" });

for (const allowed of [true, false]) {
  const policy = allowed ? "no-user-gesture-required" : "document-user-activation-required";
  test("scroll-only story and project effects with " + policy, async ({ baseURL }, info) => {
    const { channel, viewport, hasTouch, isMobile } = info.project.use;
    const browser = await chromium.launch({ channel, args: [
      "--autoplay-policy=" + policy,
      "--disable-features=PreloadMediaEngagementData,MediaEngagementBypassAutoplayPolicies",
    ] });
    try {
      const context = await browser.newContext({ baseURL, viewport, hasTouch, isMobile });
      const page = await context.newPage();
      await installAudioMeter(page);
      const client = await context.newCDPSession(page);
      // Read the app without granting activation through the automation protocol.
      const read = async expression => {
        const result = await client.send("Runtime.evaluate", { expression, returnByValue: true, userGesture: false });
        if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
        return result.result.value;
      };
      const scroll = async () => {
        if (!info.project.use.hasTouch) {
          await page.mouse.wheel(0, 450);
          return;
        }
        const point = y => [{ x: 170, y }];
        await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: point(680) });
        for (let y = 640; y >= 200; y -= 40) {
          await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: point(y) });
          await page.waitForTimeout(30);
        }
        await page.waitForTimeout(150); // settle velocity before release
        await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      };
      const cueCount = name => read("window.__dunesSound.stats.perCue." + name + " || 0");
      const signal = () => read("window.outputProbe?.buffersWithSignal || 0");
      await client.send("Page.enable");
      await client.send("Page.navigate", { url: new URL("/ar", baseURL).href });
      await expect.poll(() => read('!!document.querySelector("#experience.story-mode")')).toBe(true);
      expect(await read("navigator.userActivation.hasBeenActive")).toBe(false);
      await expect.poll(() => read("window.__dunesSound.ctxState()")).toBe(allowed ? "running" : "suspended");
      expect(await read('document.querySelector("#sound").getAttribute("aria-pressed")')).toBe("true");
      if (allowed) await expect.poll(() => read("window.outputProbe?.ready")).toBe(true);

      // Approach each section without a tap, then let a real wheel or swipe cross its threshold.
      await read('scrollBy({top: document.querySelector(".story-track").getBoundingClientRect().top - innerHeight * .9, behavior: "instant"})');
      const initialSignal = await signal();
      await scroll();
      await expect.poll(() => read('document.querySelector(".story-track").getBoundingClientRect().top < innerHeight / 2')).toBe(true);
      if (allowed) {
        await expect.poll(() => cueCount("tap")).toBeGreaterThan(0);
        await expect.poll(signal).toBeGreaterThan(initialSignal);
      }
      await scroll();
      await expect.poll(() => read('Number(document.querySelector("[data-chapter][aria-current=step]")?.dataset.chapter)')).toBeGreaterThan(0);
      if (allowed) await expect.poll(() => cueCount("tap")).toBeGreaterThan(1);

      await read('scrollBy({top: document.querySelector(".card-wrap").getBoundingClientRect().top - innerHeight - 80, behavior: "instant"})');
      const beforeLanding = await signal();
      await scroll();
      await expect.poll(() => read('document.querySelector(".card-wrap").getBoundingClientRect().top < innerHeight - 50')).toBe(true);
      if (allowed) {
        await expect.poll(() => cueCount("cardLand")).toBeGreaterThan(0);
        await expect.poll(signal).toBeGreaterThan(beforeLanding);
      } else {
        await page.waitForTimeout(1000); // past the card landing and pending-cue lifetime
        expect(await cueCount("tap")).toBe(0);
        expect(await cueCount("cardLand")).toBe(0);
        expect(await signal()).toBe(0);
      }
      expect(await read("navigator.userActivation.hasBeenActive")).toBe(false);
      if (!allowed) {
        await page.keyboard.press("ArrowDown"); // a permitted scrolling gesture, with no sound button
        await expect.poll(() => read("window.__dunesSound.ctxState()")).toBe("running");
        const beforeReturn = await signal();
        await read('scrollBy({top: document.querySelector(".story-track").getBoundingClientRect().top, behavior: "instant"})');
        await expect.poll(() => cueCount("tap")).toBeGreaterThan(0);
        await expect.poll(signal).toBeGreaterThan(beforeReturn);
      }
    } finally {
      await browser.close();
    }
  });
}
