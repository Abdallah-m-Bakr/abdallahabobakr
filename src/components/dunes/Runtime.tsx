"use client";

/* Dunes runtime — the interaction layer ported from the approved reference
   (portfolio-looks.html). Engines are kept as close to the original as
   possible: particles + pointer lens, portrait depth/reveal, city map,
   scroll-driven story, skill/folio/drum objects, lanyard physics, card
   drop + tour dialog (real screenshots, no embedded demos), reading rail,
   scene entrances, motion pause and theme tokens. */

import { useEffect } from "react";
import { look, strings, type Locale, type Project } from "@/lib/dunes-data";
import {
  playCue,
  setSoundEnabled,
  isSoundEnabled,
  getStoredPreference,
  startSound,
  pauseSoundSession,
  watchSound,
  soundState,
} from "@/lib/dunes-sound";

declare global {
  interface HTMLElement {
    reelShift?: number;
    reelHasControls?: boolean;
  }
}

interface RuntimeProps {
  locale: Locale;
  projects: Project[];
}

export default function Runtime({ locale, projects }: RuntimeProps) {
  useEffect(() => {
    const $ = (id: string) => document.getElementById(id) as HTMLElement | null;
    const root = document.documentElement;
    const mast = document.querySelector<HTMLElement>(".mast")!;
    const t = strings[locale];
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const cleanups: (() => void)[] = [];
    const on = (
      target: Window | Document | HTMLElement,
      type: string,
      handler: EventListenerOrEventListenerObject,
      options?: AddEventListenerOptions
    ) => {
      target.addEventListener(type, handler, options);
      cleanups.push(() => target.removeEventListener(type, handler, options));
    };

    const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

    /* ── state ── */
    let mode: "dark" | "light" = root.dataset.mode === "light" ? "light" : "dark";
    let userPaused = false;

    root.lang = locale;
    root.dir = locale === "ar" ? "rtl" : "ltr";
    document.cookie = `NEXT_LOCALE=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
    try {
      const prefs = JSON.parse(localStorage.getItem("portfolio-looks-v2") || "{}");
      if (prefs.mode === "dark" || prefs.mode === "light") mode = prefs.mode;
      if (typeof prefs.paused === "boolean") userPaused = prefs.paused;
    } catch { /* Storage may be unavailable in private browsing. */ }

    let paused = userPaused || reduced.matches;

    /* ── sound toggle ── */
    const soundBtn = $("sound") as HTMLButtonElement | null;
    const soundIconOn =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9.5 9.5 0 0 1 0 13"/></svg>';
    const soundIconOff =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor" stroke="none"/><line x1="16" y1="9" x2="22" y2="15"/><line x1="22" y1="9" x2="16" y2="15"/></svg>';
    const intro = $("controls-intro")!;
    function updateIntro() {
      if (root.dataset.controlsIntro !== "new") return;
      const text = isSoundEnabled() && !paused && soundState() !== "unavailable" ? t.controlsIntro : t.controlsGuide;
      if (intro.textContent !== text) intro.textContent = text;
    }
    if (root.dataset.controlsIntro === "new") {
      try { localStorage.setItem("dunes-controls-intro-seen", "1"); } catch { /* Private browsing may disable storage. */ }
    }
    function dismissIntro() {
      delete root.dataset.controlsIntro;
    }
    const soundFeedback = $("sound-feedback")!;
    const soundPrompt = $("sound-prompt") as HTMLButtonElement;
    let promptTimer: number | undefined;
    function syncSoundPrompt(state: ReturnType<typeof soundState>) {
      if (state === "waiting" && soundPrompt.hidden) {
        // A permitted context normally starts immediately. Avoid flashing the prompt.
        promptTimer ??= window.setTimeout(() => {
          promptTimer = undefined;
          if (soundState() === "waiting") soundPrompt.hidden = false;
        }, 250);
        return;
      }
      window.clearTimeout(promptTimer);
      promptTimer = undefined;
      const hide = state !== "waiting" && state !== "blocked";
      if (hide && document.activeElement === soundPrompt && soundPrompt.matches(":focus-visible")) {
        soundBtn?.focus({ preventScroll: true });
      }
      soundPrompt.hidden = hide;
    }
    function paintSound() {
      if (!soundBtn) return;
      const on = isSoundEnabled();
      soundBtn.setAttribute("aria-pressed", String(on));
      const state = soundState();
      updateIntro();
      syncSoundPrompt(state);
      const feedback = state === "unavailable" ? t.soundUnavailable : "";
      if (soundFeedback.textContent !== feedback) soundFeedback.textContent = feedback;
      soundBtn.disabled = state === "unavailable";
      soundBtn.title = soundBtn.disabled ? t.soundUnavailable : on ? t.soundOffTitle : t.soundOnTitle;
      soundBtn.setAttribute("aria-label", soundBtn.title);
      const icon = soundBtn.querySelector(".sound-icon");
      if (icon) icon.innerHTML = on ? soundIconOn : soundIconOff;
    }
    if (soundBtn) {
      cleanups.push(() => window.clearTimeout(promptTimer));
      cleanups.push(watchSound(paintSound));
      setSoundEnabled(getStoredPreference());
      startSound("automatic");
      const unlockOnGesture = (event: Event) => {
        if (!event.isTrusted || (event.target instanceof Element && event.target.closest("#sound, #sound-prompt"))) return;
        // Browsers can cancel pointerup during a pan. Only the browser can grant activation.
        if (event.type === "touchend" && navigator.userActivation && !navigator.userActivation.isActive) return;
        startSound("gesture");
      };
      on(document, "touchend", unlockOnGesture, { capture: true, passive: true });
      on(document, "pointerup", unlockOnGesture, { capture: true, passive: true });
      on(document, "click", unlockOnGesture, { capture: true });
      on(document, "keydown", unlockOnGesture, { capture: true });
      on(document, "visibilitychange", () => {
        if (document.hidden) pauseSoundSession();
        else startSound("automatic");
      });
      on(window, "pagehide", pauseSoundSession);
      on(window, "pageshow", () => startSound("automatic"));
      on(soundPrompt, "click", () => {
        startSound("gesture");
        playCue("soundOn");
      });
      const soundClick = () => {
        dismissIntro();
        const next = !isSoundEnabled();
        setSoundEnabled(next);
        if (next) { startSound("gesture"); playCue("soundOn"); }
      };
      soundBtn.addEventListener("click", soundClick);
      cleanups.push(() => soundBtn.removeEventListener("click", soundClick));
    }

    /* ── theme tokens (dune) ── */
    const accentRGB = () => {
      const c = look[mode][2];
      return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)).join(",");
    };
    function applyMode() {
      root.dataset.mode = mode;
      const dark = mode === "dark";
      const colors = look[mode];
      const vars: Record<string, string> = {
        bg: colors[0],
        panel: colors[1],
        accent: colors[2],
        accent2: colors[3],
        ink: dark ? "#f3ebde" : "#302921",
        muted: dark ? "#c1b8ab" : "#5f574d",
        line: dark
          ? `color-mix(in srgb,${colors[2]} 22%,#383837)`
          : `color-mix(in srgb,${colors[2]} 22%,#c6c3bd)`,
        on: dark ? "#161514" : "#fff",
        radius: look.radius + "px",
      };
      for (const [key, value] of Object.entries(vars)) root.style.setProperty("--" + key, value);
      rgb = accentRGB();
      const modeButton = $("mode");
      if (modeButton) {
        modeButton.textContent = (dark ? "☀ " : "☾ ") + t[dark ? "day" : "night"];
        modeButton.setAttribute("aria-label", t[dark ? "day" : "night"]);
        modeButton.title = t[dark ? "setDay" : "setNight"];
      }
      persist();
    }
    function persist() {
      try {
        localStorage.setItem(
          "portfolio-looks-v2",
          JSON.stringify({ look: look.id, mode, lang: locale, paused: userPaused })
        );
      } catch {}
    }

    /* ── motion switch ── */
    function updateMotion() {
      updateIntro();
      root.dataset.motion = paused ? "off" : "on";
      const label = reduced.matches ? t.systemMotion : t[paused ? "play" : "pause"];
      const motion = $("motion") as HTMLButtonElement | null;
      if (motion) {
        motion.querySelector(".motion-symbol")!.textContent = paused ? "▷" : "Ⅱ";
        motion.querySelector(".motion-word")!.textContent = label;
        motion.setAttribute("aria-label", label);
        motion.title = label;
        motion.disabled = reduced.matches;
        motion.setAttribute("aria-pressed", String(paused));
      }
      const replay = $("replay") as HTMLButtonElement | null;
      if (replay) {
        replay.disabled = paused;
        replay.title = paused ? t.quiet : "";
      }
    }

    /* ── portrait depth ── */
    const feature = $("feature")!;
    function resetScene() {
      for (const [name, value] of [["--dx", "0px"], ["--dy", "0px"], ["--rx", "0deg"], ["--ry", "0deg"]] as const)
        feature.style.setProperty(name, value);
    }
    const allowDepth = () => !paused && !reduced.matches;
    function aimScene(e: Event) {
      if (!allowDepth()) return;
      const pointer = e as PointerEvent;
      const rect = feature.getBoundingClientRect();
      const x = clamp((2 * (pointer.clientX - rect.left)) / rect.width - 1, -1, 1);
      const y = clamp((2 * (pointer.clientY - rect.top)) / rect.height - 1, -1, 1);
      feature.style.setProperty("--dx", x * 12 + "px");
      feature.style.setProperty("--dy", y * 11 + "px");
      feature.style.setProperty("--ry", x * 6 + "deg");
      feature.style.setProperty("--rx", -y * 6 + "deg");
    }
    on(feature, "pointermove", aimScene);
    on(feature, "pointerdown", aimScene);
    on(feature, "pointerleave", resetScene);
    on(feature, "pointercancel", resetScene);

    /* ── particles + pointer lens ── */
    const bg = $("particles") as HTMLCanvasElement;
    const field = $("pointer-field") as HTMLCanvasElement;
    const ctx = bg.getContext("2d");
    const fieldCtx = field.getContext("2d");
    const fieldRadius = 155;
    const pointer = { x: -1000, y: -1000, active: false };
    let points: {
      x: number; y: number; vx: number; vy: number; fx: number; fy: number;
      depth: number; kind: number; phase: number; rate: number; lit: number; links: number;
    }[] = [];
    let width = 0, height = 0, rgb = accentRGB(), frame = 0, previous = 0;
    let gustX = 0, gustY = 0, lastPointerTime = 0, networkTime = 0;
    // Dwell tracking: how long the pointer has rested in one spot.
    let lastMoveTime = 0, lastMoveX = -1000, lastMoveY = -1000;

    function resizeParticles() {
      const w = innerWidth, h = innerHeight;
      const dpr = Math.min(devicePixelRatio || 1, w < 680 ? 1 : 1.5);
      if (w === width && h === height && bg.width === Math.round(w * dpr) && points.length) return;
      width = w; height = h;
      bg.width = Math.round(w * dpr); bg.height = Math.round(h * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      field.width = field.height = Math.round(fieldRadius * 2 * dpr);
      fieldCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      const spacing = Math.max(w < 680 ? 65 : 54, Math.sqrt((width * height) / 390));
      const cols = Math.ceil(width / spacing), rows = Math.ceil(height / spacing);
      points = Array.from({ length: rows * cols }, (_, i) => {
        const depth = Math.random(), angle = Math.random() * Math.PI * 2, speed = 5 + depth * 11;
        // Varied forms: mostly soft grains, some short streaks, a few hollow rings.
        const roll = Math.random();
        const kind = roll < 0.72 ? 0 : roll < 0.9 ? 1 : 2;
        return {
          x: ((i % cols) + Math.random()) * (width / cols),
          y: (Math.floor(i / cols) + Math.random()) * (height / rows),
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          fx: 0, fy: 0, depth, kind,
          phase: Math.random() * Math.PI * 2, rate: 0.38 + Math.random() * 0.62, lit: 0, links: 0,
        };
      });
      requestPaint();
    }
    function particleLine(c: CanvasRenderingContext2D, x: number, y: number, u: number, v: number, opacity: number) {
      c.strokeStyle = `rgba(${rgb},${opacity})`;
      c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke();
    }
    function particleDot(c: CanvasRenderingContext2D, x: number, y: number, r: number, opacity: number) {
      c.fillStyle = `rgba(${rgb},${opacity})`;
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    }
    function drawNetwork(dt: number, timeMs: number) {
      if (!ctx) return;
      const c = ctx;
      const dark = mode === "dark";
      const interacting = pointer.active && !paused && !reduced.matches && !!fieldCtx && !document.querySelector("dialog[open]");
      const radius = fieldRadius, px = pointer.x, py = pointer.y;
      const nearLimit = width < 500 ? 68 : 76;
      const cells = new Map<number, typeof points>();
      const columns = Math.ceil(width / nearLimit) + 2;
      networkTime += dt;
      const friction = Math.exp(-2.4 * dt);
      gustX *= Math.exp(-4 * dt); gustY *= Math.exp(-4 * dt);
      // Dwell: while the pointer rests in one spot, grains gather gently and
      // orbit it — they never freeze into a single static shape.
      const dwellSec = interacting
        ? clamp((timeMs - (lastMoveTime || timeMs)) / 1000, 0, 3)
        : 0;
      const gather = Math.min(1, dwellSec / 1.6);
      const pull = 1 + gather * 1.35;
      const swirl = 1 + gather * 1.1;
      c.clearRect(0, 0, width, height);
      c.lineWidth = 0.85;
      if (interacting && fieldCtx) {
        field.style.transform = `translate3d(${px - radius}px,${py - radius}px,0)`;
        fieldCtx.clearRect(0, 0, 2 * radius, 2 * radius);
        fieldCtx.lineWidth = 1.05;
      }
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const phase = p.phase + networkTime * p.rate;
        const dx = px - p.x, dy = py - p.y;
        const dist = interacting ? Math.hypot(dx, dy) : radius + 1;
        const k = Math.max(0, 1 - dist / radius);
        p.lit = k * k * (3 - 2 * k);
        const inv = 1 / Math.max(dist, 16);
        const radial = clamp((dist - 42) * 0.52, -22, 23) * pull;
        p.fx = p.fx * friction + dt * p.lit * (dx * inv * radial - dy * inv * 32 * swirl + gustX * 0.1);
        p.fy = p.fy * friction + dt * p.lit * (dy * inv * radial + dx * inv * 32 * swirl + gustY * 0.1);
        p.x += dt * (p.vx + Math.cos(phase) * 9 + p.fx);
        p.y += dt * (p.vy + Math.sin(phase) * 9 + p.fy);
        if (p.x < 0 || p.x > width) {
          p.vx = p.x < 0 ? Math.abs(p.vx) + 1 : -Math.abs(p.vx) - 1;
          p.vx = clamp(p.vx, -18, 18); p.x = clamp(p.x, 0, width);
        }
        if (p.y < 0 || p.y > height) {
          p.vy = p.y < 0 ? Math.abs(p.vy) + 1 : -Math.abs(p.vy) - 1;
          p.vy = clamp(p.vy, -18, 18); p.y = clamp(p.y, 0, height);
        }
        const gx = Math.floor(p.x / nearLimit), gy = Math.floor(p.y / nearLimit);
        p.links = 0;
        for (let row = Math.max(0, gy - 1); row <= gy + 1; row++)
          for (let col = Math.max(0, gx - 1); col <= gx + 1; col++) {
            const neighbours = cells.get(row * columns + col);
            if (!neighbours) continue;
            for (const q of neighbours) {
              if (p.links >= 4 || q.links >= 4) continue;
              const len = Math.hypot(p.x - q.x, p.y - q.y);
              if (len >= nearLimit || len < 6) continue;
              p.links++; q.links++;
              const link = 1 - len / nearLimit;
              particleLine(c, p.x, p.y, q.x, q.y, (dark ? 0.14 : 0.105) * link);
              const glow = Math.min(q.lit, p.lit);
              if (interacting && fieldCtx && glow > 0.025)
                particleLine(fieldCtx, radius + p.x - px, radius + p.y - py, radius + q.x - px, radius + q.y - py, 0.64 * glow * Math.sqrt(link) * (0.85 + gather * 0.45));
            }
          }
        const cell = gy * columns + gx;
        if (!cells.has(cell)) cells.set(cell, []);
        cells.get(cell)!.push(p);
        // Draw per form: grain dot, motion streak, or hollow ring.
        if (p.kind === 1) {
          const spd = Math.hypot(p.vx, p.vy) || 1;
          const tl = 3.2 + p.depth * 3;
          particleLine(c, p.x - (p.vx / spd) * tl, p.y - (p.vy / spd) * tl, p.x + (p.vx / spd) * tl, p.y + (p.vy / spd) * tl, (dark ? 0.2 : 0.15) + p.depth * 0.15);
        } else if (p.kind === 2) {
          c.beginPath();
          c.strokeStyle = `rgba(${rgb},${(dark ? 0.28 : 0.2) + p.depth * 0.14})`;
          c.lineWidth = 0.8;
          c.arc(p.x, p.y, 1.6 + p.depth * 1.6, 0, Math.PI * 2);
          c.stroke();
          c.lineWidth = 0.85;
        } else {
          particleDot(c, p.x, p.y, 0.5 + p.depth * 1.1, (dark ? 0.2 : 0.14) + p.depth * 0.17);
        }
        if (interacting && fieldCtx && p.lit > 0.02)
          particleDot(fieldCtx, radius + p.x - px, radius + p.y - py, 0.75 + p.lit * 1.3, p.lit * (dark ? 0.87 : 0.74));
      }
    }
    function paint(time: number) {
      frame = 0;
      if (document.hidden) return;
      // Some mobile engines deliver the media-query event late during rotation.
      // Reconcile with the current preference on our existing paint loop as well.
      if (paused !== (userPaused || reduced.matches)) setPaused(userPaused, false);
      const resting = paused;
      const interval = 1000 / (pointer.active ? 42 : width < 680 ? 24 : 30);
      if (!resting && previous && time - previous < interval - 2) { requestPaint(); return; }
      const dt = resting ? 0 : clamp((time - (previous || time - 17)) / 1000, 0, 0.075);
      previous = time;
      drawNetwork(dt, time);
      if (!resting) requestPaint();
    }
    function requestPaint() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(paint);
    }
    function clearPointer() {
      pointer.active = false; pointer.x = pointer.y = -1000;
      field.classList.remove("field-on");
    }
    on(window, "pointermove", (e) => {
      const ev = e as PointerEvent;
      if (!allowDepth() || ev.pointerType === "touch") { clearPointer(); return; }
      const now = performance.now(), delta = Math.max(12, now - lastPointerTime);
      // A "rest" is a pointer that stays within ~2px — dwell gathering starts.
      if (Math.hypot(ev.clientX - lastMoveX, ev.clientY - lastMoveY) > 2) {
        lastMoveTime = now;
        lastMoveX = ev.clientX; lastMoveY = ev.clientY;
      }
      if (pointer.active) {
        gustX = clamp(((ev.clientX - pointer.x) * 1000) / delta, -480, 480);
        gustY = clamp(((ev.clientY - pointer.y) * 1000) / delta, -480, 480);
      }
      lastPointerTime = now;
      const reading =
        ev.target instanceof Element &&
        ev.target.closest("p,h1,h2,h3,.intro,.story-side,.chapter,.scene-heading,.about-copy,#route-detail,.skill-tags,.credential");
      field.classList.toggle("over-copy", Boolean(reading));
      pointer.x = ev.clientX; pointer.y = ev.clientY;
      pointer.active = true;
      field.classList.add("field-on");
      requestPaint();
    }, { passive: true });
    on(window, "pointerdown", (e) => {
      if ((e as PointerEvent).pointerType === "touch") clearPointer();
    }, { passive: true });
    on(document.documentElement, "pointerleave", clearPointer);
    on(window, "blur", clearPointer);
    on(window, "resize", resizeParticles);
    const onVisibility = () => {
      previous = 0;
      if (document.hidden) { cancelAnimationFrame(frame); frame = 0; clearPointer(); }
      else requestPaint();
    };
    document.addEventListener("visibilitychange", onVisibility);
    cleanups.push(() => document.removeEventListener("visibilitychange", onVisibility));

    /* ── card entrance / tilt / dialog ── */
    let entriesObserver: IntersectionObserver | undefined;
    const entering = new WeakMap<HTMLElement, Animation>();
    const landings = new Map<HTMLElement, number>();
    function clearLanding(el: HTMLElement) {
      window.clearTimeout(landings.get(el));
      landings.delete(el);
    }
    cleanups.push(() => landings.forEach(timer => clearTimeout(timer)));
    function enter(el: HTMLElement, delay = 0) {
      entering.get(el)?.cancel();
      clearLanding(el);
      delete el.dataset.waiting;
      const flight = el.querySelector(".card-flight");
      if (paused || !flight || !("animate" in flight)) return;
      const distance = clamp((flight as HTMLElement).offsetHeight * 0.52, 68, 132);
      const anim = (flight as HTMLElement).animate(
        [
          { offset: 0, transform: `translate3d(0,-${distance}px,0) rotateX(-9deg)`, opacity: 0, easing: "cubic-bezier(.44,0,.86,.55)" },
          { offset: 0.58, transform: "translate3d(0,6px,0) rotateX(2deg)", opacity: 1, easing: "cubic-bezier(.2,.7,.3,1)" },
          { offset: 0.77, transform: "translate3d(0,-4px,0) rotateX(-1deg)", opacity: 1, easing: "ease-out" },
          { offset: 1, transform: "none", opacity: 1 },
        ],
        { duration: 840, delay, fill: "backwards" }
      );
      entering.set(el, anim);
      landings.set(el, window.setTimeout(() => {
        landings.delete(el);
        if (paused || document.hidden || anim.playState !== "running") return;
        const bounds = el.getBoundingClientRect();
        if (bounds.top < innerHeight && bounds.bottom > mast.offsetHeight) playCue("cardLand");
      }, delay + 840 * 0.58));
    }
    function tilt(btn: HTMLElement, e: PointerEvent) {
      if (paused) return;
      const host = btn.parentElement as HTMLElement;
      const r = host.getBoundingClientRect();
      const x = clamp((e.clientX - r.left) / r.width, 0, 1);
      const y = clamp((e.clientY - r.top) / btn.offsetHeight, 0, 1);
      btn.style.setProperty("--tiltx", (0.5 - y) * 15 + "deg");
      btn.style.setProperty("--tilty", (x - 0.5) * 19 + "deg");
      btn.style.setProperty("--px", x * 100 + "%");
      btn.style.setProperty("--py", y * 100 + "%");
    }
    function cardActive(btn: HTMLElement, onState: boolean) {
      btn.classList.toggle("is-active", onState);
      btn.closest(".card-wrap")?.classList.toggle("active", onState);
      if (!onState) {
        btn.style.removeProperty("--tiltx");
        btn.style.removeProperty("--tilty");
      }
    }
    function wireCards() {
      entriesObserver?.disconnect();
      const wrappers = [...document.querySelectorAll<HTMLElement>(".card-wrap")];
      entriesObserver = typeof IntersectionObserver === "undefined" ? undefined : new IntersectionObserver(
        (entries) => {
          const arriving: HTMLElement[] = [];
          for (const item of entries) {
            const el = item.target as HTMLElement;
            if (!item.isIntersecting) {
              clearLanding(el);
              if (!el.contains(document.activeElement)) {
                el.dataset.waiting = "";
                delete el.dataset.entered;
              }
            } else if (item.intersectionRatio >= 0.14 && !el.dataset.entered) {
              el.dataset.entered = "yes";
              arriving.push(el);
            }
          }
          arriving
            .sort((a, b) => wrappers.indexOf(a) - wrappers.indexOf(b))
            .forEach((el, i) => enter(el, i * 145));
        },
        { threshold: [0, 0.14] }
      );
      wrappers.forEach((el) => {
        const btn = el.querySelector(".project") as HTMLElement;
        if (entriesObserver) el.dataset.waiting = "";
        const focusin = () => {
          clearLanding(el);
          delete el.dataset.waiting;
          el.dataset.entered = "yes";
          entering.get(el)?.cancel();
        };
        el.addEventListener("focusin", focusin);
        cleanups.push(() => el.removeEventListener("focusin", focusin));
        entriesObserver?.observe(el);
        btn.onpointerenter = (e) => { if ((e as PointerEvent).pointerType !== "touch") { cardActive(btn, true); tilt(btn, e as PointerEvent); } };
        btn.onpointermove = (e) => { if ((e as PointerEvent).pointerType !== "touch") tilt(btn, e as PointerEvent); };
        btn.onpointerdown = (e) => { if ((e as PointerEvent).pointerType === "touch") { cardActive(btn, true); tilt(btn, e as PointerEvent); } };
        btn.onpointercancel = () => cardActive(btn, false);
        btn.onpointerleave = () => cardActive(btn, btn.matches(":focus-visible"));
        btn.onfocus = () => cardActive(btn, true);
        btn.onblur = () => cardActive(btn, false);
        btn.onclick = () => openProject(btn.dataset.project!);
      });
    }
    function replay() {
      const visible = [...document.querySelectorAll<HTMLElement>(".card-wrap")].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.top < innerHeight && r.bottom > 0;
      });
      if (!visible.length) {
        document.querySelector(".cards")?.scrollIntoView({ block: "center", behavior: "smooth" });
        return;
      }
      visible.forEach((el, i) => { el.dataset.entered = "yes"; enter(el, i * 145); });
    }

    /* ── project dialog (real screens, real links — no embedded demos) ── */
    let activeProject: Project | null = null;
    let shotIndex = 0;
    let projectFlight: HTMLImageElement | null = null;

    function textItems(tag: "li" | "span", values: string[]) {
      return values.map(value => {
        const item = document.createElement(tag);
        item.textContent = value;
        return item;
      });
    }
    function renderProject() {
      const p = activeProject;
      if (!p) return;
      const dialog = $("projectDialog")!;
      (dialog.querySelector("#caseTitle") as HTMLElement).textContent = p.name;
      (dialog.querySelector("#caseCategory") as HTMLElement).textContent = p.category;
      dialog.querySelector("#caseClose")!.setAttribute("aria-label", t.closeProject);
      const area = dialog.querySelector("#caseArea") as HTMLElement;
      area.querySelector(".case-summary")!.textContent = p.about;
      area.querySelector(".case-role")!.textContent = p.role;
      area.querySelector(".case-workflow")!.replaceChildren(...textItems("li", p.workflow));
      area.querySelector(".case-features")!.replaceChildren(...textItems("li", p.features));
      area.querySelector(".chips")!.replaceChildren(...textItems("span", p.stack));
      area.querySelector<HTMLElement>(".privacy")!.hidden = !p.client;
      const actions = area.querySelector<HTMLElement>(".case-actions")!;
      actions.replaceChildren();
      for (const link of p.client ? [] : p.links) {
        if (!link.href.startsWith("https://")) continue;
        const anchor = document.createElement("a");
        anchor.href = link.href;
        anchor.className = "secondary";
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        anchor.textContent = t.labels[link.kind];
        actions.append(anchor);
      }
      actions.hidden = !actions.childElementCount;
      $("shotControls")!.replaceChildren(...p.shots.map((shot, i) => {
        const button = document.createElement("button");
        button.className = "tool";
        button.dataset.shot = String(i);
        button.type = "button";
        button.textContent = shot.caption;
        return button;
      }));
      renderShot();
    }
    function renderShot() {
      const p = activeProject;
      if (!p) return;
      const shot = p.shots[shotIndex];
      const img = document.querySelector("#caseShot") as HTMLImageElement;
      img.src = shot.src;
      img.alt = shot.caption;
      (document.querySelector("#caseCaption") as HTMLElement).textContent = t.shotKicker + shot.caption;
      document.querySelectorAll<HTMLElement>("[data-shot]").forEach((button) =>
        button.setAttribute("aria-pressed", String(Number(button.dataset.shot) === shotIndex))
      );
    }
    function flyProjectImage(src: string, from: DOMRect, to: DOMRect) {
      if (!allowDepth() || !from.width || !to.width || !from.height || !to.height) return;
      projectFlight?.remove();
      const ghost = document.createElement("img");
      ghost.className = "project-ghost";
      ghost.alt = "";
      ghost.setAttribute("aria-hidden", "true");
      ghost.src = src;
      ghost.setAttribute("popover", "manual");
      Object.assign(ghost.style, { left: to.left + "px", top: to.top + "px", width: to.width + "px", height: to.height + "px" });
      document.body.append(ghost);
      if (!ghost.showPopover) { ghost.remove(); return; }
      ghost.showPopover();
      projectFlight = ghost;
      const dx = from.left - to.left, dy = from.top - to.top;
      const animation = ghost.animate(
        [
          { transform: `translate(${dx}px,${dy}px) scale(${from.width / to.width},${from.height / to.height})`, opacity: 0.95 },
          { offset: 0.83, opacity: 1 },
          { transform: "none", opacity: 0 },
        ],
        { duration: 480, easing: "cubic-bezier(.22,.75,.21,1)" }
      );
      animation.finished.catch(() => {}).then(() => {
        ghost.remove();
        if (projectFlight === ghost) projectFlight = null;
      });
    }
    function openProject(id: string) {
      const cover = document.querySelector(`[data-project="${id}"] .work-cover`) as HTMLImageElement | null;
      const origin = cover?.getBoundingClientRect();
      activeProject = projects.find((p) => p.id === id) || null;
      if (!activeProject) return;
      shotIndex = 0;
      renderProject();
      playCue("open");
      const dialog = $("projectDialog") as HTMLDialogElement;
      dialog.showModal();
      dialog.scrollTop = 0;
      (dialog.querySelector("#caseClose") as HTMLElement | null)?.focus({ preventScroll: true });
      const shot = document.querySelector("#caseShot") as HTMLImageElement | null;
      if (shot && origin) flyProjectImage(cover!.src, origin, shot.getBoundingClientRect());
    }
    function closeProject() {
      const dialog = $("projectDialog") as HTMLDialogElement;
      if (!dialog.open) return;
      playCue("close");
      const gallery = document.querySelector("#caseShot") as HTMLImageElement | null;
      const from = (gallery || dialog).getBoundingClientRect();
      const src = gallery?.src || activeProject?.cover || "";
      dialog.close();
      const cover = document.querySelector(`[data-project="${activeProject?.id}"] .work-cover`) as HTMLImageElement | null;
      if (cover) flyProjectImage(src, from, cover.getBoundingClientRect());
    }
    const projectDialog = $("projectDialog") as HTMLDialogElement;
    on($("caseClose")!, "click", closeProject);
    const dialogClick = (event: Event) => {
      const dialog = $("projectDialog") as HTMLDialogElement;
      const target = (event.target as Element).closest("button");
      if (!target) {
        if (event.target === dialog) {
          const r = dialog.getBoundingClientRect();
          const me = event as MouseEvent;
          if (me.clientX < r.left || me.clientX > r.right || me.clientY < r.top || me.clientY > r.bottom) closeProject();
        }
        return;
      }
      if (target.hasAttribute("data-shot")) {
        const prevShot = shotIndex;
        shotIndex = Number(target.dataset.shot);
        if (shotIndex !== prevShot) playCue(shotIndex > prevShot ? "detentFwd" : "detentBack");
        renderShot();
      }
    };
    projectDialog.addEventListener("click", dialogClick);
    const dialogCancel = (e: Event) => { e.preventDefault(); closeProject(); };
    projectDialog.addEventListener("cancel", dialogCancel);
    cleanups.push(() => {
      projectDialog.removeEventListener("click", dialogClick);
      projectDialog.removeEventListener("cancel", dialogCancel);
    });

    /* ── motion pause / replay / mode ── */
    const entranceMotions = new Set<Animation>();
    function setPaused(value: boolean, remember = true) {
      if (remember) userPaused = value;
      paused = userPaused || reduced.matches;
      updateMotion();
      refreshObjects();
      scheduleReel();
      if (paused) {
        for (const animation of entranceMotions) animation.cancel();
        stopBadge();
        projectFlight?.remove();
        clearPointer();
        resetScene();
        document.querySelectorAll(".card-flight,.intro,.feature-scene").forEach((el) =>
          (el as HTMLElement).getAnimations().forEach((a) => a.cancel())
        );
      }
      previous = 0;
      requestPaint();
      if (remember) persist();
    }
    const reducedChange = () => setPaused(userPaused, false);
    reduced.addEventListener("change", reducedChange);
    cleanups.push(() => reduced.removeEventListener("change", reducedChange));

    const modeButton = $("mode")!;
    const modeClick = () => {
      mode = mode === "dark" ? "light" : "dark";
      applyMode();
      playCue(mode === "light" ? "themeLight" : "themeDark");
      scheduleReel();
    };
    modeButton.addEventListener("click", modeClick);
    cleanups.push(() => modeButton.removeEventListener("click", modeClick));

    const langButton = $("lang")!;
    const langClick = () => playCue("lang");
    langButton.addEventListener("click", langClick);
    cleanups.push(() => langButton.removeEventListener("click", langClick));

    const motionButton = $("motion")!;
    const replayButton = $("replay")!;
    const replayClick = () => { replay(); playCue("replay"); };
    replayButton.addEventListener("click", replayClick);
    cleanups.push(() => replayButton.removeEventListener("click", replayClick));

    /* ── CV download + external links + section anchors (one cue, no delay) ── */
    const cvLink = $("cv");
    const cvClick = () => playCue("cv");
    cvLink?.addEventListener("click", cvClick);
    cleanups.push(() => cvLink?.removeEventListener("click", cvClick));
    const linkCue = (e: Event) => {
      const a = (e.target as Element).closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      if (href.startsWith("mailto:") || (a.target === "_blank" && /^https?:/i.test(href))) playCue("flick");
      else if (href.startsWith("#") && !a.closest("dialog")) playCue("tap");
    };
    document.addEventListener("click", linkCue, true);
    cleanups.push(() => document.removeEventListener("click", linkCue, true));

    /* ── scroll-driven story ── */
    const storySec = $("experience")!;
    const storyTrack = storySec.querySelector(".story-track") as HTMLElement;
    const storyPin = storySec.querySelector(".story-sticky") as HTMLElement;
    const chapters = [...storySec.querySelectorAll<HTMLElement>(".chapter")];
    const chapterBtns = [...storySec.querySelectorAll<HTMLElement>("[data-chapter]")];
    let scrollStory = false, storyPx = 0, storyTravel = 1, storyFrame = 0, storySizing = 0, previousBeat = -1;
    let paintedScrollY = scrollY;
    let lastStoryChapter = -1;
    let visibleStoryChapter = -1;
    function trackChapterSound(index: number, cue: boolean) {
      if (index === visibleStoryChapter) return;
      visibleStoryChapter = index;
      if (cue && index >= 0) playCue("tap");
    }
    const sceneTints = ["#95b8a524", "#789bc32b", "#e6ab5826", "#b991cc2c", "#f5c4832e"];
    function selectChapter(index: number) {
      if (index === lastStoryChapter) return;
      lastStoryChapter = index;
      storyPin.style.setProperty("--scene-glow", sceneTints[index]);
      chapters.forEach((card, i) => {
        card.classList.toggle("chapter-current", i === index);
        chapterBtns[i].setAttribute("aria-current", i === index ? "step" : "false");
      });
    }
    function paintStory(cue = true) {
      storyFrame = 0;
      paintedScrollY = scrollY;
      const middle = (mast.offsetHeight + innerHeight) / 2;
      if (!scrollStory) {
        const bounds = chapters.map(card => card.getBoundingClientRect());
        if (bounds[0].top > middle || bounds.at(-1)!.bottom < middle) {
          trackChapterSound(-1, false);
          return;
        }
        // In a two-column row, retain the chapter chosen with its button.
        let best = lastStoryChapter < 0 ? 0 : lastStoryChapter;
        const distance = (r: DOMRect) => Math.max(r.top - middle, middle - r.bottom, 0);
        bounds.forEach((r, i) => { if (distance(r) < distance(bounds[best])) best = i; });
        selectChapter(best);
        trackChapterSound(best, cue);
        return;
      }
      const track = storyTrack.getBoundingClientRect();
      const progress =
        clamp((storyPx - track.top) / storyTravel, 0, 1) * (chapters.length - 1);
      const active = Math.round(progress);
      trackChapterSound(track.top <= middle && track.bottom >= middle ? active : -1, cue);
      if (progress === previousBeat) return;
      previousBeat = progress;
      selectChapter(active);
      chapters.forEach((card, i) => {
        const offset = i - progress, front = clamp(offset, 0, 1), back = clamp(-offset, 0, 1);
        const hidden = offset > 1.12 || offset < -2;
        card.style.setProperty("--approach", clamp(offset, -1, 1).toFixed(3));
        const distance = Math.abs(offset);
        const depth = Math.min(1, Math.max(0, distance - 0.5));
        const lift = Math.sign(offset) * depth * 12;
        card.style.transform = `perspective(1050px) translateY(${lift}px) rotateX(${depth * 3}deg) scale(${1 - depth * 0.055})`;
        card.style.opacity = hidden ? "0" : String(offset > 0 ? Math.max(0, 1 - front * 1.14) : 1 - back * 0.36);
        card.style.zIndex = String(i === active ? chapters.length + 2 : i + 1);
        if (i === active) card.style.opacity = "1";
        card.setAttribute("aria-hidden", String(i !== active));
      });
    }
    function scheduleStoryPaint() {
      if (!storyFrame) storyFrame = requestAnimationFrame(() => paintStory());
    }
    function measureStory() {
      previousBeat = -1;
      const oldMode = scrollStory;
      const current = chapters[lastStoryChapter];
      const oldRect = current?.getBoundingClientRect();
      const keepPlace = oldRect && oldRect.top < innerHeight * 0.75 && oldRect.bottom > mast.offsetHeight;
      const viewport = Math.min(innerHeight, window.visualViewport?.height ?? innerHeight);
      const head = mast.offsetHeight + 8;
      scrollStory = allowDepth() && viewport >= 490;
      storySec.classList.toggle("story-mode", scrollStory);
      const height = storyPin.offsetHeight;
      scrollStory = scrollStory && height <= viewport - head;
      storySec.classList.toggle("story-mode", scrollStory);
      if (scrollStory) {
        storyPx = Math.max(head, Math.min(viewport * 0.17, (viewport - height) * 0.45));
        storyTravel = (chapters.length - 1) * clamp(viewport * 0.62, 275, 530);
        storyTrack.style.setProperty("--chapter-height", height + "px");
        storyTrack.style.setProperty("--travel", storyTravel + "px");
        storyTrack.style.setProperty("--sticky-top", storyPx + "px");
      } else if (oldMode) {
        chapters.forEach(card => { card.removeAttribute("style"); card.removeAttribute("aria-hidden"); });
      }
      const scrolled = scrollY !== paintedScrollY;
      if (oldMode !== scrollStory && keepPlace) goToChapter(lastStoryChapter, false);
      // Chrome and WebKit can deliver a viewport resize in the same frame as a swipe.
      paintStory(oldMode === scrollStory && scrolled);
    }
    function scheduleStoryMeasure() {
      cancelAnimationFrame(storySizing);
      storySizing = requestAnimationFrame(measureStory);
    }
    on(window, "scroll", scheduleStoryPaint, { passive: true });
    on(window, "resize", scheduleStoryMeasure);
    const viewport = window.visualViewport;
    viewport?.addEventListener("resize", scheduleStoryMeasure);
    cleanups.push(() => viewport?.removeEventListener("resize", scheduleStoryMeasure));
    let mounted = true;
    document.fonts.ready.then(() => { if (mounted) scheduleStoryMeasure(); });
    cleanups.push(() => { mounted = false; });
    function goToChapter(index: number, cue: boolean) {
      if (scrollStory) {
        const top = scrollY + storyTrack.getBoundingClientRect().top - storyPx + storyTravel * index / (chapters.length - 1);
        window.scrollTo({ top, behavior: "instant" });
        paintStory(cue);
      } else {
        selectChapter(index);
        trackChapterSound(index, cue);
        chapters[index].scrollIntoView({ behavior: "instant", block: "center" });
      }
    }
    chapterBtns.forEach((button, i) => { button.onclick = () => goToChapter(i, true); });

    /* ── exam journey stops ── */
    let stopIndex = 0;
    const stationButtons = [...document.querySelectorAll<HTMLElement>(".route-stations button[data-stop]")];
    const routeModel = document.querySelector(".order-model") as HTMLElement;
    function paintStop() {
      const item = t.stops[stopIndex];
      routeModel.dataset.stop = String(stopIndex);
      routeModel.style.setProperty("--route-progress", (stopIndex * 100) / (t.stops.length - 1) + "%");
      ($("route-title") as HTMLElement).textContent = item.title;
      ($("route-copy") as HTMLElement).textContent = item.body;
      ($("route-trace") as HTMLElement).textContent = item.trace;
      stationButtons.forEach((btn, i) => btn.setAttribute("aria-pressed", String(i === stopIndex)));
    }
    stationButtons.forEach((btn, i) => {
      btn.onclick = () => {
        if (stopIndex !== i) {
          stopIndex = i;
          paintStop();
          playCue("tap");
        }
      };
    });

    /* ── layer depth slider ── */
    const layerDepth = $("layerDepth") as HTMLInputElement;
    const depthInput = () => {
      (layerDepth.closest(".order-model") as HTMLElement)?.style.setProperty(
        "--spread",
        4 + Number(layerDepth.value) * 0.8 + "px"
      );
    };
    layerDepth.addEventListener("input", depthInput);
    cleanups.push(() => layerDepth.removeEventListener("input", depthInput));
    depthInput();

    /* ── skills / folio / drum objects ── */
    const skillStage = $("skill-stage") as HTMLElement;
    const skillCards = [...skillStage.querySelectorAll<HTMLElement>(".skill-group")];
    const bookStage = $("folio-stage") as HTMLElement;
    const paper = bookStage.querySelector<HTMLElement>(".folio-paper")!;
    const pages = [...paper.children] as HTMLElement[];
    const bookSize = new ResizeObserver(() => bookStage.style.setProperty("--page-height", paper.offsetHeight + "px"));
    bookSize.observe(paper);
    cleanups.push(() => bookSize.disconnect());
    const drumStage = $("drum-stage") as HTMLElement;
    const languageChoices = [...document.querySelectorAll<HTMLElement>(".drum-choice")];
    let skillIndex = 0, bookIndex = 0, languageIndex = 0;
    const rtlSign = () => (root.dir === "rtl" ? -1 : 1);
    function paintSkills(position = skillIndex) {
      for (const tab of document.querySelectorAll("[data-skill]"))
        tab.setAttribute("aria-pressed", String(Number((tab as HTMLElement).dataset.skill) === skillIndex));
      skillCards.forEach((el, i) => {
        const d = i - position, dist = Math.abs(d);
        el.style.setProperty("--slide-x", rtlSign() * clamp(d, -1.55, 1.55) * 53 + "%");
        el.style.setProperty("--slide-y", rtlSign() * clamp(d, -1.3, 1.3) * -47 + "deg");
        el.style.setProperty("--slide-s", String(1 - Math.min(dist, 1.6) * 0.2));
        el.style.setProperty("--slide-z", String(30 - Math.round(dist * 10)));
        el.style.setProperty("--slide-opacity", String(clamp(1 - Math.max(0, dist - 1) * 1.35, 0, 1)));
        el.setAttribute("aria-hidden", String(i !== skillIndex));
      });
      ($("skill-status") as HTMLOutputElement).value = skillIndex + 1 + " / " + skillCards.length;
      ($("skill-prev") as HTMLButtonElement).disabled = skillIndex === 0;
      ($("skill-next") as HTMLButtonElement).disabled = skillIndex === skillCards.length - 1;
    }
    function paintBook(position = bookIndex) {
      pages.forEach((leaf, i) => {
        const turn = clamp(position - i, 0, 1);
        // Continuous hinge: 0deg = resting on the reader pile, 180deg = resting
        // open on the far pile. Backface CSS shows the leaf's back past 90deg.
        leaf.style.setProperty("--turn", (turn * 180).toFixed(2) + "deg");
        // Physical piles: while mid-turn the leaf rides above both stacks;
        // settled leaves order by index on the far pile, unread by reverse.
        if (turn > 0.02 && turn < 0.98) leaf.style.zIndex = String(pages.length + 6);
        else if (turn >= 0.98) leaf.style.zIndex = String(i + 1);
        else leaf.style.zIndex = String(pages.length - i);
        leaf.setAttribute("aria-hidden", String(i !== bookIndex));
      });
      ($("folio-status") as HTMLOutputElement).value =
        bookIndex === 0 ? (locale === "ar" ? "الغلاف" : "Cover") : `${bookIndex} / ${pages.length - 1}`;
      ($("folio-prev") as HTMLButtonElement).disabled = bookIndex === 0;
      ($("folio-next") as HTMLButtonElement).disabled = bookIndex === pages.length - 1;
    }
    function paintDrum(position = languageIndex) {
      drumStage.style.setProperty("--drum-angle", position * -60 + "deg");
      languageChoices.forEach((b, i) => {
        b.setAttribute("aria-pressed", String(languageIndex === i));
      });
    }
    let bookAnimation = 0, bookPosition = 0;
    function turnBook(to: number, from = bookPosition) {
      cancelAnimationFrame(bookAnimation);
      to = clamp(to, 0, pages.length - 1);
      const prevIndex = bookIndex;
      bookIndex = to;
      if (to !== prevIndex) playCue("folio");
      if (!allowDepth() || Math.abs(to - from) < 0.005) {
        bookPosition = to;
        paintBook();
        return;
      }
      const start = performance.now();
      function step(now: number) {
        const k = Math.min(1, (now - start) / 440);
        bookPosition = from + (to - from) * (1 - Math.pow(1 - k, 3));
        paintBook(bookPosition);
        if (k < 1) bookAnimation = requestAnimationFrame(step);
      }
      bookAnimation = requestAnimationFrame(step);
    }
    function setSkill(i: number) {
      const prev = skillIndex;
      skillIndex = clamp(i, 0, skillCards.length - 1);
      if (skillIndex !== prev) {
        paintSkills();
        playCue(skillIndex > prev ? "detentFwd" : "detentBack");
      }
    }
    function setLanguage(i: number) {
      const prev = languageIndex;
      languageIndex = clamp(i, 0, 1);
      if (languageIndex !== prev) {
        paintDrum();
        playCue(languageIndex > prev ? "detentFwd" : "detentBack");
      }
    }
    function objectControl(
      node: HTMLElement,
      getIndex: () => number,
      max: number,
      render: (v: number) => void,
      setIndex: (i: number) => void,
      axis: "x" | "dial" = "x"
    ) {
      let drag: { id: number; x: number; y: number; start: number; moved: boolean; part: number } | null = null;
      const down = (e: PointerEvent) => {
        if (e.button !== 0 || !e.isPrimary) return;
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, start: getIndex(), moved: false, part: 0 };
        if (node === bookStage) { cancelAnimationFrame(bookAnimation); drag.start = bookPosition; }
      };
      const move = (e: PointerEvent) => {
        if (!drag || drag.id !== e.pointerId) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.moved && Math.abs(dy) > Math.abs(dx) * 1.4 && Math.abs(dy) > 9) { drag = null; return; }
        if (Math.abs(dx) < 5 && !drag.moved) return;
        node.setPointerCapture(e.pointerId);
        drag.moved = true;
        node.classList.add("is-dragging");
        const sign = axis === "x" ? -rtlSign() : 1;
        const travel = node === bookStage ? paper.clientWidth * 0.62 : node.clientWidth * (node === skillStage ? 0.3 : 0.42);
        drag.part = (sign * dx) / Math.max(85, travel);
        const value = clamp(drag.start + drag.part, 0, max);
        if (allowDepth()) render(value);
      };
      function finish(e: PointerEvent, cancel: boolean) {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag;
        drag = null;
        node.classList.remove("is-dragging");
        if (node.hasPointerCapture(e.pointerId)) node.releasePointerCapture(e.pointerId);
        const attempted = d.moved && !cancel && Math.abs(d.part) > 0.16;
        let target = clamp(Math.round(d.start) + (attempted ? Math.sign(d.part) : 0), 0, max);
        if (!d.moved && !cancel && node === bookStage) {
          const back = (e.target as Element).closest(".leaf-back");
          target = clamp(bookIndex + (back ? -1 : 1), 0, max);
        }
        if (!d.moved && !cancel && node === skillStage) {
          const c = (e.target as Element).closest(".skill-group");
          if (c) target = skillCards.indexOf(c as HTMLElement);
        }
        if (!d.moved && !cancel && node === drumStage) target = 1 - languageIndex;
        setIndex(target);
      }
      node.addEventListener("pointerdown", down);
      node.addEventListener("pointermove", move);
      const up = (e: PointerEvent) => finish(e, false);
      const cancelled = (e: PointerEvent) => finish(e, true);
      node.addEventListener("pointerup", up);
      node.addEventListener("pointercancel", cancelled);
      const leave = (e: PointerEvent) => { if (drag && !drag.moved) finish(e, true); };
      node.addEventListener("pointerleave", leave);
      node.onkeydown = (ev) => {
        const key = (ev as KeyboardEvent).key;
        const stepDir = key === "ArrowRight" ? rtlSign() : key === "ArrowLeft" ? -rtlSign() : 0;
        if (stepDir || key === "Home" || key === "End") {
          ev.preventDefault();
          setIndex(stepDir ? getIndex() + stepDir : key === "Home" ? 0 : max);
        }
      };
      cleanups.push(() => {
        node.removeEventListener("pointerdown", down);
        node.removeEventListener("pointermove", move);
        node.removeEventListener("pointerup", up);
        node.removeEventListener("pointercancel", cancelled);
        node.removeEventListener("pointerleave", leave);
      });
    }
    objectControl(skillStage, () => skillIndex, skillCards.length - 1, paintSkills, setSkill);
    objectControl(bookStage, () => bookIndex, pages.length - 1, (v) => { bookPosition = v; paintBook(v); }, turnBook);
    objectControl(drumStage, () => languageIndex, 1, paintDrum, setLanguage, "dial");
    ($("skill-prev") as HTMLButtonElement).onclick = () => setSkill(skillIndex - 1);
    ($("skill-next") as HTMLButtonElement).onclick = () => setSkill(skillIndex + 1);
    ($("folio-prev") as HTMLButtonElement).onclick = () => turnBook(bookIndex - 1);
    ($("folio-next") as HTMLButtonElement).onclick = () => turnBook(bookIndex + 1);
    languageChoices.forEach((b, i) => { b.onclick = () => setLanguage(i); });
    function refreshObjects() {
      document.querySelector("main")!.classList.add("obj-live");
      paintSkills();
      turnBook(bookIndex, bookIndex);
      paintDrum();
      scheduleStoryMeasure();
    }

    /* ── lanyard badge ── */
    const badge = $("lanyardHandle") as HTMLElement;
    const lanyard = $("lanyardDisplay") as HTMLElement;
    let badgeDrag: { id: number; x: number; y: number; a: number; time: number; last: number } | null = null;
    let angle = -5, pull = 0, speed = 0, badgeFrame = 0, badgeTime = 0, flipped = false, suppressBadgeClick = false;
    function drawBadge() {
      lanyard.style.setProperty("--badge-angle", angle + "deg");
      lanyard.style.setProperty("--badge-pull", pull + "px");
      lanyard.style.setProperty("--badge-lean", angle * -0.68 + "deg");
    }
    function stopBadge() {
      cancelAnimationFrame(badgeFrame);
      badgeFrame = 0; badgeTime = 0; angle = 0; pull = 0; speed = 0;
      drawBadge();
    }
    function rebound(now: number) {
      if (!allowDepth()) { stopBadge(); return; }
      const dt = Math.min(0.032, (now - (badgeTime || now - 16)) / 1000);
      badgeTime = now;
      speed += (-83 * angle - 7.5 * speed) * dt;
      angle += speed * dt;
      pull *= Math.exp(-10 * dt);
      drawBadge();
      if (Math.abs(angle) + Math.abs(speed) + pull > 0.18) badgeFrame = requestAnimationFrame(rebound);
      else stopBadge();
    }
    const badgeDown = (e: PointerEvent) => {
      if (e.button !== 0 || !e.isPrimary) return;
      cancelAnimationFrame(badgeFrame);
      badgeTime = 0;
      suppressBadgeClick = false;
      badge.setPointerCapture(e.pointerId);
      badgeDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, a: angle, time: performance.now(), last: angle };
      speed = 0;
    };
    const badgeMove = (e: PointerEvent) => {
      if (!badgeDrag || e.pointerId !== badgeDrag.id || !allowDepth()) return;
      const dx = e.clientX - badgeDrag.x, dy = e.clientY - badgeDrag.y;
      if (Math.abs(dx) + Math.abs(dy) > 5) suppressBadgeClick = true;
      const now = performance.now();
      angle = clamp(badgeDrag.a - dx * 0.28, -38, 38);
      pull = clamp(dy * 0.25, 0, 18);
      speed = clamp(((angle - badgeDrag.last) * 1000) / Math.max(12, now - badgeDrag.time), -155, 155);
      badgeDrag.last = angle;
      badgeDrag.time = now;
      drawBadge();
    };
    const releaseBadge = (e: PointerEvent) => {
      if (!badgeDrag || e.pointerId !== badgeDrag.id) return;
      badgeDrag = null;
      if (badge.hasPointerCapture(e.pointerId)) badge.releasePointerCapture(e.pointerId);
      if (allowDepth()) badgeFrame = requestAnimationFrame(rebound);
    };
    badge.addEventListener("pointerdown", badgeDown);
    badge.addEventListener("pointermove", badgeMove);
    badge.addEventListener("pointerup", releaseBadge);
    badge.addEventListener("pointercancel", releaseBadge);
    cleanups.push(() => {
      badge.removeEventListener("pointerdown", badgeDown);
      badge.removeEventListener("pointermove", badgeMove);
      badge.removeEventListener("pointerup", releaseBadge);
      badge.removeEventListener("pointercancel", releaseBadge);
    });
    badge.onclick = (e) => {
      if (suppressBadgeClick && e.detail) { suppressBadgeClick = false; return; }
      flipped = !flipped;
      lanyard.dataset.flipped = String(flipped);
      badge.setAttribute("aria-pressed", String(flipped));
      badge.querySelector(".id-front")!.setAttribute("aria-hidden", String(flipped));
      badge.querySelector(".id-back")!.setAttribute("aria-hidden", String(!flipped));
      playCue(flipped ? "portraitOpen" : "portraitClose");
    };
    badge.onkeydown = (e) => {
      const key = (e as KeyboardEvent).key;
      if (allowDepth() && ["ArrowLeft", "ArrowRight"].includes(key)) {
        e.preventDefault();
        cancelAnimationFrame(badgeFrame);
        angle = key === "ArrowLeft" ? 24 : -24;
        speed = 0;
        badgeTime = 0;
        drawBadge();
        badgeFrame = requestAnimationFrame(rebound);
      }
    };

    /* ── portrait keyboard tilt ── */
    const portraitHandle = $("portraitHandle") as HTMLElement;
    let keyTilt = 0;
    portraitHandle.onkeydown = (e) => {
      const key = (e as KeyboardEvent).key;
      if (!allowDepth() || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home"].includes(key)) return;
      e.preventDefault();
      if (key === "Home") { keyTilt = 0; resetScene(); return; }
      keyTilt = clamp(keyTilt + (key === "ArrowLeft" || key === "ArrowUp" ? -3 : 3), -10, 10);
      feature.style.setProperty(key === "ArrowLeft" || key === "ArrowRight" ? "--ry" : "--rx", keyTilt + "deg");
      feature.style.setProperty("--dx", keyTilt + "px");
    };
    portraitHandle.onblur = () => { keyTilt = 0; resetScene(); };
    portraitHandle.onpointerup = (e) => { if ((e as PointerEvent).pointerType !== "mouse") resetScene(); };

    /* ── section entrance animations ── */
    const entranceViews: [Element, string, string][] = [
      [document.querySelector(".model-stack")!, "rotateX(22deg) rotateZ(-8deg) translateZ(-40px)", "rotateX(51deg) rotateZ(-24deg)"],
      [document.querySelector(".skill-grid")!, "perspective(850px) translateZ(-95px) rotateY(calc(var(--fold) * 10deg))", "none"],
      [document.querySelector(".folio-paper")!, "perspective(900px) rotateY(calc(var(--fold) * 20deg)) translateY(12px)", "none"],
      [document.querySelector(".lang-instrument")!, "perspective(600px) rotateX(-17deg) translateZ(-22px)", "none"],
    ];
    const entranceObserver = typeof IntersectionObserver === "undefined" ? undefined : new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          entranceObserver?.unobserve(el);
          if (!allowDepth()) continue;
          if (el === lanyard) {
            if (!badgeDrag) {
              cancelAnimationFrame(badgeFrame);
              angle = -15; pull = 3; speed = 34; badgeTime = 0;
              drawBadge();
              badgeFrame = requestAnimationFrame(rebound);
            }
            continue;
          }
          const view = entranceViews.find((row) => row[0] === el);
          if (!view) continue;
          const animation = (el as HTMLElement).animate(
            [{ transform: view[1] }, { transform: view[2] }],
            { duration: 730, easing: "cubic-bezier(.18,.72,.22,1)" }
          );
          entranceMotions.add(animation);
          animation.finished.catch(() => {}).then(() => entranceMotions.delete(animation));
        }
      },
      { threshold: 0.32 }
    );
    for (const [el] of entranceViews) entranceObserver?.observe(el);
    entranceObserver?.observe(lanyard);

    /* ── Mansoura postcard reveal ── */
    const cityDialog = $("city-map") as HTMLDialogElement;
    const cityButton = $("city-open") as HTMLButtonElement;
    const printButton = $("portrait-reveal") as HTMLButtonElement;
    let printOpen = false;
    function paintPrint() {
      feature.classList.toggle("print-open", printOpen);
      const label = printOpen ? t.printBack : t.printReveal;
      ($("print-action") as HTMLElement).textContent = label;
      portraitHandle.setAttribute("aria-label", `AB · ${t.brand} · ${label}`);
      for (const btn of [printButton, portraitHandle]) btn.setAttribute("aria-expanded", String(printOpen));
      $("city-print")!.setAttribute("aria-hidden", String(!printOpen));
    }
    let portraitPress: { x: number; y: number } | null = null;
    const portraitPressHandler = (e: PointerEvent) => { portraitPress = { x: e.clientX, y: e.clientY }; };
    portraitHandle.addEventListener("pointerdown", portraitPressHandler);
    cleanups.push(() => portraitHandle.removeEventListener("pointerdown", portraitPressHandler));
    function togglePrint(e: Event) {
      const me = e as MouseEvent;
      if (e.currentTarget === portraitHandle && portraitPress && me.detail &&
          Math.hypot(me.clientX - portraitPress.x, me.clientY - portraitPress.y) > 8) return;
      printOpen = !printOpen;
      const photo = $("city-print")!.querySelector("img")!;
      if (printOpen && !photo.hasAttribute("src")) photo.src = photo.dataset.src!;
      paintPrint();
      playCue(printOpen ? "portraitOpen" : "portraitClose");
    }
    portraitHandle.addEventListener("click", togglePrint);
    printButton.addEventListener("click", togglePrint);
    cleanups.push(() => {
      portraitHandle.removeEventListener("click", togglePrint);
      printButton.removeEventListener("click", togglePrint);
    });
    const cityOpenClick = () => {
      if (cityDialog.open) return;
      const frame = cityDialog.querySelector("iframe")!;
      if (!frame.hasAttribute("src")) frame.src = frame.dataset.src!;
      cityDialog.showModal();
      playCue("mapOpen");
    };
    cityButton.addEventListener("click", cityOpenClick);
    cleanups.push(() => cityButton.removeEventListener("click", cityOpenClick));
    const closeMap = $("close-map") as HTMLButtonElement;
    function closeCity() {
      if (!cityDialog.open) return;
      playCue("close");
      cityDialog.close();
    }
    const closeMapClick = () => closeCity();
    closeMap.addEventListener("click", closeMapClick);
    cleanups.push(() => closeMap.removeEventListener("click", closeMapClick));
    const cityBackdrop = (e: Event) => {
      if (e.target !== cityDialog) return;
      const r = cityDialog.getBoundingClientRect();
      const me = e as MouseEvent;
      if (me.clientX < r.left || me.clientX > r.right || me.clientY < r.top || me.clientY > r.bottom) closeCity();
    };
    cityDialog.addEventListener("click", cityBackdrop);
    const cityCancel = () => { if (cityDialog.open) playCue("close"); };
    cityDialog.addEventListener("cancel", cityCancel);
    cleanups.push(() => {
      cityDialog.removeEventListener("click", cityBackdrop);
      cityDialog.removeEventListener("cancel", cityCancel);
    });

    /* ── data-skill picker buttons ── */
    document.querySelectorAll<HTMLElement>("[data-skill]").forEach((btn) => {
      btn.onclick = () => setSkill(Number(btn.dataset.skill));
    });

    /* ── reading rail + scene entrances ── */
    const reader = $("reading-rail") as HTMLElement;
    const main = $("portfolio-main") as HTMLElement;
    let railPointer: number | null = null, reelFrame = 0;
    root.classList.add("with-rail");
    function scrollLimit() { return Math.max(0, document.documentElement.scrollHeight - innerHeight); }
    function railMove(y: number) {
      const track = (reader.firstElementChild as HTMLElement).getBoundingClientRect();
      scrollTo({ top: clamp((y - track.top) / track.height, 0, 1) * scrollLimit(), behavior: "instant" as ScrollBehavior });
    }
    const railDown = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0) return;
      e.preventDefault();
      reader.focus({ preventScroll: true });
      railPointer = e.pointerId;
      reader.setPointerCapture(e.pointerId);
      railMove(e.clientY);
    };
    const railMoveHandler = (e: PointerEvent) => { if (railPointer === e.pointerId) railMove(e.clientY); };
    const railLost = () => { railPointer = null; };
    reader.addEventListener("pointerdown", railDown);
    reader.addEventListener("pointermove", railMoveHandler);
    reader.addEventListener("lostpointercapture", railLost);
    cleanups.push(() => {
      reader.removeEventListener("pointerdown", railDown);
      reader.removeEventListener("pointermove", railMoveHandler);
      reader.removeEventListener("lostpointercapture", railLost);
    });
    reader.onkeydown = (e) => {
      const limit = scrollLimit();
      const key = (e as KeyboardEvent).key;
      const targets: Record<string, number> = {
        Home: 0, End: limit,
        PageDown: scrollY + innerHeight * 0.85, PageUp: scrollY - innerHeight * 0.85,
        ArrowDown: scrollY + 50, ArrowUp: scrollY - 50,
      };
      if (Object.hasOwn(targets, key)) {
        e.preventDefault();
        scrollTo({ top: clamp(targets[key], 0, limit), behavior: "instant" as ScrollBehavior });
      }
    };

    const sequenceSpec: [string, string[]][] = [
      ["#about", [".about-copy", ".order-model"]],
      ["#experience", [".story-side", ".story-stage"]],
      ["#skills", [".scene-heading", ".resume-body"]],
      ["#work", [".sectionhead"]],
      ["#education", [".scene-heading", ".resume-body"]],
      ["#languages", [".scene-heading", ".resume-body"]],
      ["#contact", [":scope > div:first-child", ".ctas", ".lanyard-display"]],
    ];
    const sequences: { section: HTMLElement; parts: HTMLElement[] }[] = sequenceSpec.map(([id, selectors]) => {
      const section = document.querySelector(id) as HTMLElement;
      const parts = selectors.map((selector) => {
        const el = section.querySelector(selector) as HTMLElement;
        el.classList.add("scene-part");
        el.reelHasControls = Boolean(el.querySelector("button,a[href],input,[tabindex]"));
        return el;
      });
      return { section, parts };
    });
    function paintReel() {
      reelFrame = 0;
      const limit = scrollLimit();
      const fraction = limit ? clamp(scrollY / limit, 0, 1) : 0;
      const depth = allowDepth();
      reader.style.setProperty("--rail-y", (fraction * 100).toFixed(2) + "%");
      reader.setAttribute("aria-valuenow", String(Math.round(fraction * 100)));
      main.classList.toggle("scene-running", depth);
      const view = innerHeight;
      const boxes = sequences.map((s) => s.parts.map((el) => el.getBoundingClientRect().top));
      sequences.forEach(({ section, parts }, i) => {
        parts.forEach((el, j) => {
          const restingTop = boxes[i][j] - (el.reelShift || 0);
          const delay = j * (view < 650 ? 0.024 : 0.042);
          let progress = depth ? clamp((view * (1 - delay) - restingTop) / (view * 0.29), 0, 1) : 1;
          if ((fraction > 0.998 && limit > 0) || el.contains(document.activeElement)) progress = 1;
          const ease = 1 - Math.pow(1 - progress, 2);
          const rise = depth && !el.reelHasControls ? Math.round((1 - ease) * (j ? 38 : 20)) : 0;
          el.reelShift = rise;
          el.style.setProperty("--scene-alpha", (0.85 + 0.15 * ease).toFixed(3));
          el.style.setProperty("--scene-rise", rise + "px");
          if (!j) section.style.setProperty("--scene-line", String(ease));
        });
      });
    }
    function scheduleReel() { if (!reelFrame) reelFrame = requestAnimationFrame(paintReel); }
    on(window, "scroll", scheduleReel, { passive: true });
    on(window, "resize", scheduleReel);
    document.addEventListener("focusin", scheduleReel);
    cleanups.push(() => document.removeEventListener("focusin", scheduleReel));
    const reelResize = new ResizeObserver(scheduleReel);
    reelResize.observe(main);
    cleanups.push(() => reelResize.disconnect());
    document.fonts.ready.then(scheduleReel);

    const mastSize = new ResizeObserver(() => {
      root.style.setProperty("--mast-height", mast.offsetHeight + "px");
      scheduleStoryMeasure();
    });
    mastSize.observe(mast);
    mastSize.observe(storyPin);
    cleanups.push(() => mastSize.disconnect());
    motionButton.onclick = () => {
      dismissIntro();
      setPaused(!userPaused);
      playCue(paused ? "motionOff" : "motionOn");
    };

    /* ── boot ── */
    applyMode();
    updateMotion();
    refreshObjects();
    paintPrint();
    paintStop();
    wireCards();
    scheduleReel();
    resizeParticles();
    if (!paused) {
      const els = [document.querySelector(".intro"), feature];
      els.forEach((el, i) => {
        const target = el as HTMLElement;
        if (!target) return;
        target.getAnimations().forEach((a) => a.cancel());
        target.animate(
          [
            { transform: `translateY(${i ? 33 : -32}px) rotateX(${i ? 5 : -5}deg)`, opacity: 0.1 },
            { transform: "none", opacity: 1 },
          ],
          { duration: 590, easing: "cubic-bezier(.16,.7,.2,1)" }
        );
      });
    }

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(storyFrame);
      cancelAnimationFrame(storySizing);
      cancelAnimationFrame(bookAnimation);
      cancelAnimationFrame(badgeFrame);
      cancelAnimationFrame(reelFrame);
      entriesObserver?.disconnect();
      entranceObserver?.disconnect();
      for (const cleanup of cleanups.reverse()) cleanup();
    };
  }, [locale, projects]);

  return null;
}
