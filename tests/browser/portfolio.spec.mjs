import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }, info) => {
  const audioSupported = await page.evaluate(() => Boolean(window.AudioContext || window.webkitAudioContext));
  test.skip(!audioSupported && !/unavailable|JavaScript/i.test(info.title),
    "This browser build has no Web Audio API; run the audio matrix in a WebKit build with audio support.");
});

async function load(page, locale = "ar") {
  await page.goto("/" + locale);
  await expect(page.locator("main")).toHaveClass(/obj-live/);
  await page.evaluate(() => document.fonts.ready.then(() => true));
}

async function press(page, selector) {
  const control = page.locator(selector).first();
  if (test.info().project.use.hasTouch) await control.tap();
  else await control.click();
}

const count = (page, cue) => page.evaluate(name => window.__dunesSound.stats.perCue[name] || 0, cue);
const state = page => page.evaluate(() => window.__dunesSound.ctxState());

async function activate(page) {
  await press(page, ".story-intro");
  await expect.poll(() => state(page)).toBe("running");
}

test.describe("header controls", () => {
  test.use({ locale: "ar-EG" });

  test("first visit opens English and dark with both preferences on; the header saves changes", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("main")).toHaveClass(/obj-live/);
    await expect(page).toHaveURL(/\/en$/);
    const root = page.locator("html");
    const notice = page.locator("#controls-intro");
    await expect(root).toHaveAttribute("lang", "en");
    await expect(root).toHaveAttribute("data-mode", "dark");
    await expect(root).toHaveAttribute("data-motion", "on");
    await expect(page.locator("header #sound")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("header #motion")).toBeEnabled();
    await expect(notice).toBeInViewport();
    await expect(notice).toContainText("Sound and motion are on by default");
    await expect(notice.locator("button, a, input")).toHaveCount(0);
    await expect(page.locator("#experience button:not([data-chapter])")).toHaveCount(0);

    // A first tap on the speaker must mute immediately, even before playback starts.
    await press(page, "header #sound");
    await expect(page.locator("#sound")).toHaveAttribute("aria-pressed", "false");
    await expect(notice).toBeHidden();
    await press(page, "header #motion");
    await expect(root).toHaveAttribute("data-motion", "off");
    await press(page, "header #mode");
    await press(page, "header #lang");
    await expect(root).toHaveAttribute("lang", "ar");
    await page.goto("/");
    await expect(page).toHaveURL(/\/ar$/);
    await expect(root).toHaveAttribute("data-mode", "light");
    await expect(root).toHaveAttribute("data-motion", "off");
    await expect(page.locator("#sound")).toHaveAttribute("aria-pressed", "false");
    await expect(notice).toBeHidden();
  });

  test("Arabic notice appears once, even when neither control is used", async ({ page }) => {
    await load(page, "ar");
    await expect(page.locator("#controls-intro")).toContainText("الصوت والحركة");
    await expect(page.locator("#controls-intro")).toBeInViewport();
    await page.reload();
    await expect(page.locator("main")).toHaveClass(/obj-live/);
    await expect(page.locator("#controls-intro")).toBeHidden();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    await expect(page.locator("#sound")).toHaveAttribute("aria-pressed", "true");
  });
});

async function scrollChapter(page, index, resizeAlongsideScroll = false) {
  await page.evaluate(([i, resize]) => {
    if (resize) window.dispatchEvent(new Event("resize"));
    const track = document.querySelector(".story-track");
    const pin = document.querySelector(".story-sticky");
    const cards = document.querySelectorAll(".chapter");
    if (!document.querySelector(".story-mode")) {
      cards[i].scrollIntoView({ block: "center", behavior: "instant" });
    } else {
      const top = track.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(pin).top);
      window.scrollTo({ top: top + parseFloat(track.style.getPropertyValue("--travel")) * i / (cards.length - 1), behavior: "instant" });
    }
  }, [index, resizeAlongsideScroll]);
  await expect(page.locator('[data-chapter="' + index + '"]')).toHaveAttribute("aria-current", "step");
}

test("first scroll is independent of audio activation; repeated chapters emit live audio", async ({ page }) => {
  // Capture PCM on the audio rendering thread, even when scrolling delays the main thread.
  const meterSource = `registerProcessor("level-meter", class extends AudioWorkletProcessor {
      process(inputs) {
        if (inputs[0]?.[0]?.some(sample => Math.abs(sample) > 0.0001)) this.port.postMessage(1);
        return true;
      }
    });`;
  await page.addInitScript(source => {
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (target, ...args) {
      if (target === this.context.destination && this.context instanceof AudioContext && !window.outputProbe) {
        const probe = window.outputProbe = { buffersWithSignal: 0, ready: false };
        const moduleURL = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
        this.context.audioWorklet.addModule(moduleURL).then(() => {
          const monitor = new AudioWorkletNode(this.context, "level-meter");
          monitor.port.onmessage = () => { probe.buffersWithSignal++; };
          connect.call(this, monitor);
          connect.call(monitor, target); // the meter's own output stays silent
          probe.monitor = monitor;
          probe.ready = true;
        }).finally(() => URL.revokeObjectURL(moduleURL));
      }
      return connect.call(this, target, ...args);
    };
  }, meterSource);
  await load(page);
  await expect(page.locator("#sound-unlock")).toHaveCount(0);
  await scrollChapter(page, 0);
  await scrollChapter(page, 1);
  expect(await state(page)).toBe("none");
  expect(await count(page, "tap")).toBe(0);
  await activate(page);
  await expect.poll(() => page.evaluate(() => window.outputProbe?.ready)).toBe(true);
  await scrollChapter(page, 1);
  await page.waitForTimeout(180); // let the activation cue finish before sampling chapters
  for (const index of [2, 3, 2, 1, 2, 3]) {
    const prior = await count(page, "tap");
    const signal = await page.evaluate(() => window.outputProbe.buffersWithSignal);
    await scrollChapter(page, index, index === 3);
    await expect.poll(() => count(page, "tap")).toBe(prior + 1);
    await expect.poll(() => page.evaluate(() => window.outputProbe.buffersWithSignal)).toBeGreaterThan(signal);
    await page.waitForTimeout(120); // space cues beyond the synthesizer's repeat guard
  }
});

test("short viewport, rotation, resized toolbar and reduced motion keep chapters readable", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 600 });
  await load(page);
  await activate(page);
  await expect(page.locator("#experience")).not.toHaveClass(/story-mode/);
  await scrollChapter(page, 0);
  await scrollChapter(page, 1);
  const card = page.locator("#chapter-2");
  await expect(card).toHaveCSS("animation-name", "chapter-enter");
  expect(await card.evaluate(el => getComputedStyle(el).visibility)).toBe("visible");
  const before = await count(page, "tap");
  await page.setViewportSize({ width: 360, height: 590 });
  await expect(page.locator('[data-chapter="1"]')).toHaveAttribute("aria-current", "step");
  expect(await count(page, "tap")).toBe(before);
  await page.setViewportSize({ width: 844, height: 390 });
  await scrollChapter(page, 2);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  await expect(page.locator("#motion")).toBeDisabled();
  const mutedMotionCount = await count(page, "tap");
  await press(page, '[data-chapter="4"]');
  await expect(page.locator("#chapter-5")).toHaveCSS("animation-name", "none");
  await expect.poll(() => count(page, "tap")).toBeGreaterThan(mutedMotionCount);
  await expect(page.locator(".chapter[aria-hidden=true]")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
  await press(page, "#motion");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
});

for (const failure of ["denied", "unavailable", "pending"]) {
  test("audio " + failure + " leaves motion and controls working", async ({ page }) => {
    await page.addInitScript(kind => {
      if (kind === "unavailable") {
        Object.defineProperty(window, "AudioContext", { value: undefined });
        Object.defineProperty(window, "webkitAudioContext", { value: undefined });
        return;
      }
      const Native = window.AudioContext;
      window.AudioContext = class extends Native {
        get state() { return "suspended"; }
        resume() {
          return kind === "pending" ? new Promise(() => {}) : Promise.reject(new DOMException("Blocked", "NotAllowedError"));
        }
      };
    }, failure);
    await load(page);
    await press(page, ".story-intro");
    await scrollChapter(page, 0);
    await scrollChapter(page, 2);
    const active = page.locator("#chapter-3");
    expect(await active.evaluate(el => getComputedStyle(el).transform !== "none" || getComputedStyle(el).animationName === "chapter-enter")).toBe(true);
    expect(await count(page, "tap")).toBe(0);
    if (failure === "unavailable") await expect(page.locator("#sound")).toBeDisabled();
    else await expect(page.locator("#sound")).toBeEnabled();
    if (failure === "denied") await expect(page.locator("#sound-feedback")).not.toBeEmpty();
    await press(page, "#skill-next");
    await expect(page.locator('[data-skill="1"]')).toHaveAttribute("aria-pressed", "true");
  });
}

test("a late resume drops old notes and plays the next chapter once", async ({ page }) => {
  await page.addInitScript(() => {
    const Native = window.AudioContext;
    window.AudioContext = class extends Native {
      held = true;
      get state() { return this.held ? "suspended" : super.state; }
      async resume() {
        await super.resume();
        if (this.held) await new Promise(done => {
          window.releaseAudio = () => { this.held = false; done(); };
        });
      }
    };
  });
  await load(page);
  await press(page, ".story-intro");
  await expect.poll(() => page.evaluate(() => typeof window.releaseAudio)).toBe("function");
  await scrollChapter(page, 1);
  await scrollChapter(page, 2);
  await page.waitForTimeout(350); // older than the allowed resume-to-cue latency
  await page.evaluate(() => window.releaseAudio());
  await expect.poll(() => state(page)).toBe("running");
  expect(await count(page, "tap")).toBe(0);
  expect(await count(page, "soundOn")).toBe(0);
  await scrollChapter(page, 3);
  await expect.poll(() => count(page, "tap")).toBe(1);
});

test("suspension, background lifecycle, mute and reload", async ({ page }) => {
  await load(page, "en");
  await activate(page);
  await page.evaluate(() => window.__dunesSound.suspendCtx());
  await expect.poll(() => state(page)).toBe("suspended");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  const n = await count(page, "tap");
  await scrollChapter(page, 2);
  expect(await count(page, "tap")).toBe(n);
  await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event("visibilitychange"));
    window.dispatchEvent(new Event("pageshow"));
  });
  // Some engines require another gesture even after the page is visible again.
  await page.keyboard.press("a");
  await expect.poll(() => state(page)).toBe("running");
  await press(page, "#sound");
  await expect(page.locator("#sound")).toHaveAttribute("aria-pressed", "false");
  const atMute = await count(page, "tap");
  await scrollChapter(page, 3);
  expect(await count(page, "tap")).toBe(atMute);
  await page.reload();
  await expect(page.locator("#sound")).toHaveAttribute("aria-pressed", "false");
  await press(page, "#sound");
  await expect.poll(() => count(page, "soundOn")).toBe(1);
});

test("slow scripts, missing image and missing observer keep story and projects usable", async ({ page }) => {
  await page.route("**/*.js*", async route => {
    await new Promise(done => setTimeout(done, 180));
    await route.continue();
  });
  await page.route("**/profile/portrait-240.webp", route => route.abort());
  await page.addInitScript(() => { delete window.IntersectionObserver; });
  await load(page);
  await activate(page);
  await scrollChapter(page, 2);
  await press(page, "[data-project]");
  await expect(page.locator("#projectDialog")).toBeVisible();
  await expect.poll(() => count(page, "open")).toBeGreaterThan(0);
});

test("section interactions, landing and gallery cues, keyboard, and language switch", async ({ page }) => {
  await load(page, "en");
  await activate(page);
  const check = async (selector, cue) => {
    const before = await count(page, cue);
    await press(page, selector);
    await expect.poll(() => count(page, cue), { message: selector + " schedules " + cue }).toBeGreaterThan(before);
  };
  await check("#portrait-reveal", "portraitOpen");
  await expect(page.locator("#city-print")).toHaveAttribute("aria-hidden", "false");
  await check("#portrait-reveal", "portraitClose");
  await check("#city-open", "mapOpen");
  await expect(page.locator("#city-map")).toBeVisible();
  await check("#close-map", "close");
  await check('[data-stop="1"]', "tap");
  await check("#skill-next", "detentFwd");
  await check("#skill-prev", "detentBack");
  await check("#folio-next", "folio");
  await expect(page.locator('[data-leaf="1"]')).toHaveAttribute("aria-hidden", "false");
  await check('[data-language-index="1"]', "detentFwd");
  await check("#lanyardHandle", "portraitOpen");
  await check("#mode", "themeLight");
  await page.locator("#replay").evaluate(el => el.scrollIntoView({block: "center", behavior: "instant"}));
  await check("#replay", "replay");
  await page.locator(".card-wrap").first().evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect.poll(() => count(page, "cardLand")).toBeGreaterThan(0);
  await check("[data-project]", "open");
  await check('[data-shot="1"]', "detentFwd");
  await check("#caseClose", "close");
  // Exercise link cues without leaving the portfolio or opening an external app.
  for (const [link, cue] of [["#cv", "cv"], ["#email", "flick"], ["#whatsapp", "flick"]]) {
    await page.locator(link).evaluate(el => el.addEventListener("click", event => event.preventDefault(), { once: true }));
    await check(link, cue);
  }
  await page.locator("#sound").focus();
  await page.keyboard.press("Space");
  await expect(page.locator("#sound")).toHaveAttribute("aria-pressed", "false");
  await press(page, "#lang");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("#sound")).toHaveAttribute("aria-pressed", "false");
});
