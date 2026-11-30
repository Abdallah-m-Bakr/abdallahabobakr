import { test, expect } from "@playwright/test";

test("native touch scrolling changes chapters before and after audio unlock", async ({ page, context }) => {
  await page.goto("/ar");
  await expect(page.locator("#experience")).toHaveClass(/story-mode/);
  await expect(page.locator("#sound-unlock")).toBeVisible();
  const client = await context.newCDPSession(page);
  // CDP evaluates without granting a gesture, preserving autoplay policy while measuring.
  const read = async expression => (await client.send("Runtime.evaluate", {
    expression, returnByValue: true, userGesture: false,
  })).result.value;
  const start = () => read(`window.scrollTo({top: scrollY + document.querySelector(".story-track").getBoundingClientRect().top -
    parseFloat(getComputedStyle(document.querySelector(".story-sticky")).top), behavior: "instant"})`);
  const active = () => read('document.querySelector("[data-chapter][aria-current=step]")?.dataset.chapter');
  const swipe = async () => {
    const point = y => [{ x: 170, y }];
    await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: point(680) });
    for (let y = 650; y >= 250; y -= 40) {
      await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: point(y) });
      await page.waitForTimeout(30);
    }
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  await read('window.swipeEvents = []; for (const name of ["pointerup", "pointercancel"]) document.addEventListener(name, e => window.swipeEvents.push(e.type), { capture: true })');
  await start();
  await expect.poll(active).toBe("0");
  await swipe();
  await expect.poll(active).not.toBe("0");
  expect(await read("window.__dunesSound.ctxState()")).toBe("none");
  expect(await read("window.swipeEvents")).toEqual(["pointercancel"]);
  await page.locator("#sound-unlock").tap();
  await expect.poll(() => read("window.__dunesSound.ctxState()")).toBe("running");
  await start();
  await expect.poll(active).toBe("0");
  const before = await read("window.__dunesSound.stats.perCue.tap || 0");
  await swipe();
  await expect.poll(() => read("window.__dunesSound.stats.perCue.tap || 0")).toBeGreaterThan(before);
});
