/* Dunes sound — Web Audio cue synthesis per the approved cue sheet.
   Single AudioContext initialized when an enabled page becomes visible,
   on-demand resume, one cached noise buffer, bounded voices, a short guard
   against accidental repeats, full teardown on mute, safe silent failure.
   The browser decides when playback may start. Explicit mute persists. */

export type CueName =
  | "tap" | "open" | "close" | "detentFwd" | "detentBack" | "folio"
  | "portraitOpen" | "portraitClose" | "mapOpen" | "themeLight" | "themeDark"
  | "lang" | "cv" | "flick" | "motionOn" | "motionOff" | "replay"
  | "soundOn" | "neutral" | "cardLand";

const STORAGE_KEY = "dunes-sound";
const MASTER_GAIN = 0.25;
const MASTER_LP = 2400;
const VOICE_CAP = 12;
const GUARD_MS = 50;

let enabled = false;
let ctx: AudioContext | null = null;
let unavailable = false;
let resumeDenied = false;
let resumeAttempt: { audio: AudioContext; started: number; gesture: boolean } | null = null;
let pendingCue: { name: CueName; at: number } | null = null;
const listeners = new Set<() => void>();

export function soundState() {
  if (unavailable) return "unavailable";
  if (!enabled) return "muted";
  if (ctx?.state === "running") return "ready";
  return resumeDenied ? "blocked" : "waiting";
}

export function watchSound(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function notifySound() {
  for (const listener of listeners) listener();
}
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
/* Tracked voices remember their scheduled end time: pruning is deterministic
   (by schedule) instead of relying only on the onended event, which real
   Chrome may delay while a context is briefly suspended — a leak here used to
   fill the voice cap and mute every later cue until refresh. */
let active: { node: AudioScheduledSourceNode; end: number }[] = [];
const last: Partial<Record<CueName, number>> = {};

export function isSoundEnabled(): boolean {
  return enabled;
}

export function getStoredPreference(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "0";
  } catch {
    return true;
  }
}

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
  } catch {}
}

export function setSoundEnabled(on: boolean) {
  enabled = on;
  if (on) soundEnabledAtMs = performance.now();
  persist();
  if (!on) pauseSoundSession();
  notifySound();
}

function cancelVoices() {
  for (const v of active) {
    try { v.node.stop(); } catch {}
  }
  active = [];
}

function pruneVoices(c: AudioContext) {
  const cutoff = c.currentTime - 0.05;
  // in-place splice — keeps the array identity so tone()/paperNoise() pushes
  // land in the same array the mute path and activeCount() read.
  for (let i = active.length - 1; i >= 0; i--) if (active[i].end <= cutoff) active.splice(i, 1);
}

function ensureCtx(): AudioContext | null {
  try {
    if (!ctx || ctx.state === "closed") {
      const AC = window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) { unavailable = true; notifySound(); return null; }
      const audio = new AC({ latencyHint: "interactive" });
      const gain = audio.createGain();
      gain.gain.value = MASTER_GAIN;
      const lp = audio.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = MASTER_LP;
      gain.connect(lp);
      lp.connect(audio.destination);
      master = gain;
      ctx = audio;
      notifySound();
      audio.onstatechange = () => {
        if (audio !== ctx) return;
        if (audio.state === "running") { resumeDenied = false; flushPending(audio); }
        notifySound();
      };
    }
    return ctx;
  } catch {
    resumeDenied = true;
    notifySound();
    return null;
  }
}

export function pauseSoundSession() {
  pendingCue = null;
  resumeAttempt = null;
  cancelVoices();
}

function flushPending(audio: AudioContext) {
  const cue = pendingCue;
  pendingCue = null;
  if (cue && enabled && !document.hidden && performance.now() - cue.at < 250) emitCue(cue.name, audio);
}

// Try autoplay immediately. A pending policy decision may last until real input.
export function startSound(source: "automatic" | "gesture") {
  if (!enabled || unavailable || document.hidden) return;
  const audio = ensureCtx();
  if (!audio) return;
  if (audio.state === "running") return;
  const now = performance.now();
  const gesture = source === "gesture";
  if (resumeAttempt?.audio === audio) {
    if (!gesture || (resumeAttempt.gesture && now - resumeAttempt.started < 750)) return;
    // A newly permitted interaction should not replay sound from a blocked scroll.
    pendingCue = null;
  }
  const attempt = { audio, started: now, gesture };
  resumeAttempt = attempt;
  const finish = () => {
    if (resumeAttempt !== attempt) return;
    resumeAttempt = null;
    resumeDenied = audio.state !== "running";
    if (ctx === audio && audio.state === "running") flushPending(audio);
    notifySound();
  };
  try { void audio.resume().then(finish, finish); } catch { finish(); }
}

function ensureNoise(c: AudioContext): AudioBuffer {
  if (!noiseBuf || noiseBuf.sampleRate !== c.sampleRate) {
    const len = Math.max(1, Math.floor(c.sampleRate * 0.25));
    noiseBuf = c.createBuffer(1, len, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

interface ToneSpec {
  type: OscillatorType;
  f0: number;
  f1?: number;
  dur: number;
  peak: number;
  at?: number;
  lpHz?: number;
}

function tone(c: AudioContext, masterNode: GainNode, voices: { node: AudioScheduledSourceNode; end: number }[], o: ToneSpec) {
  if (voices.length >= VOICE_CAP) {
    // Never let a stale tracker mute the interface: retire the oldest voice.
    const oldest = voices.shift();
    try { oldest?.node.stop(); } catch {}
  }
  const t0 = c.currentTime + 0.001 + (o.at ?? 0);
  const osc = c.createOscillator();
  osc.type = o.type;
  osc.frequency.setValueAtTime(o.f0, t0);
  if (o.f1 && o.f1 !== o.f0) osc.frequency.exponentialRampToValueAtTime(o.f1, t0 + o.dur);
  const g = c.createGain();
  // 3–6 ms attack, exponential tail down to near zero (duration includes tail).
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(o.peak, t0 + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0009, t0 + o.dur);
  g.gain.setValueAtTime(0, t0 + o.dur + 0.004);
  osc.connect(g);
  let head: AudioNode = g;
  if (o.lpHz) {
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = o.lpHz;
    g.connect(f);
    head = f;
  }
  head.connect(masterNode);
  osc.start(t0);
  osc.stop(t0 + o.dur + 0.02);
  voices.push({ node: osc, end: t0 + o.dur + 0.02 });
}

function paperNoise(
  c: AudioContext,
  masterNode: GainNode,
  voices: { node: AudioScheduledSourceNode; end: number }[],
  o: { dur: number; peak: number; at?: number; center: number }
) {
  if (voices.length >= VOICE_CAP) {
    const oldest = voices.shift();
    try { oldest?.node.stop(); } catch {}
  }
  const t0 = c.currentTime + 0.001 + (o.at ?? 0);
  const src = c.createBufferSource();
  src.buffer = ensureNoise(c);
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = o.center;
  bp.Q.value = 1.1;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(o.peak, t0 + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0009, t0 + o.dur);
  src.connect(bp);
  bp.connect(g);
  g.connect(masterNode);
  src.start(t0);
  src.stop(t0 + o.dur + 0.02);
  voices.push({ node: src, end: t0 + o.dur + 0.02 });
}

/* The approved cue sheet — exact pitches, durations, levels. */
function schedule(name: CueName, c: AudioContext, masterNode: GainNode, voices: { node: AudioScheduledSourceNode; end: number }[]) {
  switch (name) {
    case "cardLand":
      tone(c, masterNode, voices, { type: "triangle", f0: 820, f1: 510, dur: 0.045, peak: 0.26, lpHz: 1700 });
      break;
    case "tap":
    case "neutral":
      tone(c, masterNode, voices, { type: "triangle", f0: 294, f1: 247, dur: 0.039, peak: 0.32, lpHz: 1150 });
      break;
    case "open":
      tone(c, masterNode, voices, { type: "sine", f0: 293.66, dur: 0.075, peak: 0.30 });
      tone(c, masterNode, voices, { type: "sine", f0: 440, dur: 0.088, peak: 0.26, at: 0.032 });
      break;
    case "close":
      tone(c, masterNode, voices, { type: "sine", f0: 440, dur: 0.046, peak: 0.20 });
      tone(c, masterNode, voices, { type: "sine", f0: 293.66, dur: 0.065, peak: 0.18, at: 0.022 });
      break;
    case "detentFwd":
      tone(c, masterNode, voices, { type: "triangle", f0: 330, f1: 370, dur: 0.036, peak: 0.28 });
      break;
    case "detentBack":
      tone(c, masterNode, voices, { type: "triangle", f0: 330, f1: 294, dur: 0.036, peak: 0.28 });
      break;
    case "folio":
      paperNoise(c, masterNode, voices, { dur: 0.07, peak: 0.22, center: 1150 });
      tone(c, masterNode, voices, { type: "sine", f0: 246, dur: 0.02, peak: 0.14, at: 0.05 });
      break;
    case "portraitOpen":
      tone(c, masterNode, voices, { type: "sine", f0: 196, f1: 247, dur: 0.075, peak: 0.30 });
      tone(c, masterNode, voices, { type: "sine", f0: 392, dur: 0.075, peak: 0.08 });
      break;
    case "portraitClose":
      tone(c, masterNode, voices, { type: "sine", f0: 247, f1: 196, dur: 0.075, peak: 0.30 });
      tone(c, masterNode, voices, { type: "sine", f0: 392, dur: 0.075, peak: 0.08 });
      break;
    case "mapOpen":
      tone(c, masterNode, voices, { type: "sine", f0: 392, dur: 0.065, peak: 0.28 });
      tone(c, masterNode, voices, { type: "sine", f0: 587.33, dur: 0.08, peak: 0.16, at: 0.028 });
      break;
    case "themeLight":
      tone(c, masterNode, voices, { type: "sine", f0: 330, f1: 440, dur: 0.082, peak: 0.28 });
      break;
    case "themeDark":
      tone(c, masterNode, voices, { type: "sine", f0: 440, f1: 330, dur: 0.082, peak: 0.28 });
      break;
    case "lang":
      tone(c, masterNode, voices, { type: "sine", f0: 349.23, dur: 0.055, peak: 0.26 });
      tone(c, masterNode, voices, { type: "sine", f0: 392, dur: 0.055, peak: 0.24, at: 0.023 });
      break;
    case "cv":
      tone(c, masterNode, voices, { type: "sine", f0: 220, dur: 0.084, peak: 0.30 });
      tone(c, masterNode, voices, { type: "sine", f0: 440, dur: 0.084, peak: 0.09 });
      break;
    case "flick":
      tone(c, masterNode, voices, { type: "triangle", f0: 392, f1: 523, dur: 0.052, peak: 0.28 });
      break;
    case "motionOn":
      tone(c, masterNode, voices, { type: "triangle", f0: 247, f1: 330, dur: 0.054, peak: 0.28 });
      break;
    case "motionOff":
      tone(c, masterNode, voices, { type: "triangle", f0: 330, f1: 247, dur: 0.054, peak: 0.28 });
      break;
    case "replay":
      tone(c, masterNode, voices, { type: "sine", f0: 293.66, dur: 0.05, peak: 0.26 });
      tone(c, masterNode, voices, { type: "sine", f0: 293.66, dur: 0.05, peak: 0.24, at: 0.034 });
      break;
    case "soundOn":
      tone(c, masterNode, voices, { type: "sine", f0: 293.66, dur: 0.055, peak: 0.30 });
      tone(c, masterNode, voices, { type: "sine", f0: 370, dur: 0.055, peak: 0.26, at: 0.026 });
      break;
  }
}

function scheduleAndCount(name: CueName, c: AudioContext) {
  try {
    pruneVoices(c);
    schedule(name, c, master as GainNode, active);
    hook.stats.played++;
    hook.stats.perCue[name] = (hook.stats.perCue[name] || 0) + 1;
    hook.lastError = null;
  } catch (e) {
    hook.lastError = String((e as Error)?.message || e).slice(0, 200);
  }
}

let soundEnabledAtMs = 0;

export function soundEnabledAt() {
  return soundEnabledAtMs;
}

function emitCue(name: CueName, audio: AudioContext) {
  const now = performance.now();
  const previous = last[name];
  if (previous !== undefined && now - previous < GUARD_MS) return;
  last[name] = now;
  scheduleAndCount(name, audio);
}

export function playCue(name: CueName) {
  if (!enabled || document.hidden || !ctx || unavailable) return;
  if (ctx.state === "running") { emitCue(name, ctx); return; }
  // Keep only the current interaction while its activation is settling.
  if (resumeAttempt) pendingCue = { name, at: performance.now() };
}

/* Offline render of one cue for signal verification (tests). */
export async function renderCueForTest(name: CueName, sampleRate = 44100): Promise<AudioBuffer> {
  const lengths: Partial<Record<CueName, number>> = {
    tap: 0.06, open: 0.14, close: 0.1, detentFwd: 0.06, detentBack: 0.06,
    folio: 0.09, portraitOpen: 0.1, portraitClose: 0.1, mapOpen: 0.12,
    themeLight: 0.1, themeDark: 0.1, lang: 0.09, cv: 0.11, flick: 0.08,
    motionOn: 0.08, motionOff: 0.08, replay: 0.1, soundOn: 0.1, neutral: 0.06,
  };
  const dur = lengths[name] ?? 0.1;
  const OAC =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext }).webkitOfflineAudioContext;
  const octx = new OAC(1, Math.ceil(sampleRate * dur), sampleRate);
  const m = octx.createGain();
  m.gain.value = MASTER_GAIN;
  const lp = octx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = MASTER_LP;
  m.connect(lp);
  lp.connect(octx.destination);
  schedule(name, octx as unknown as AudioContext, m, []);
  return octx.startRendering();
}

/* Small surface for the runtime and for digital signal tests. */
export const hook = {
  stats: { played: 0, perCue: {} as Record<string, number> },
  ctxCreated: () => ctx !== null,
  activeCount: () => active.length,
  ringingCount: () => {
    try {
      const c = ctx;
      if (!c) return 0;
      const now = c.currentTime;
      return active.filter((v) => v.end > now).length;
    } catch { return 0; }
  },
  ctxState: () => (ctx ? ctx.state : "none"),
  suspendCtx: () => { try { void ctx?.suspend(); } catch {} },
  soundEnabledAt: () => soundEnabledAtMs,
  lastError: null as string | null,
};

if (typeof window !== "undefined") {
  (window as unknown as { __dunesSound?: unknown }).__dunesSound = {
    isSoundEnabled,
    setSoundEnabled,
    playCue,
    renderCueForTest,
    ctxCreated: hook.ctxCreated,
    activeCount: hook.activeCount,
    ringingCount: hook.ringingCount,
    ctxState: hook.ctxState,
    suspendCtx: hook.suspendCtx,
    soundEnabledAt: hook.soundEnabledAt,
    stats: hook.stats,
  };
}
