#!/usr/bin/env node
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/core/rational.ts
function absBig(n) {
  return n < 0n ? -n : n;
}
function gcdBig(a, b) {
  let x = absBig(a);
  let y = absBig(b);
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}
function simplifyRational(rt) {
  if (!Number.isFinite(rt.value) || !Number.isFinite(rt.rate) || rt.rate === 0) {
    throw new Error(`Invalid RationalTime: ${JSON.stringify(rt)}`);
  }
  const sign = rt.rate < 0 ? -1n : 1n;
  let num2 = BigInt(Math.round(rt.value)) * sign;
  let den = BigInt(Math.round(Math.abs(rt.rate)));
  if (den === 0n) {
    throw new Error(`RationalTime rate cannot be 0`);
  }
  if (num2 === 0n) {
    return { value: 0, rate: Number(den <= MAX_SAFE_DEN ? den : 1n) };
  }
  const g = gcdBig(num2, den);
  num2 /= g;
  den /= g;
  if (den > MAX_SAFE_DEN) {
    const scaled = (num2 * 1000000n + (num2 >= 0n ? den / 2n : -(den / 2n))) / den;
    return simplifyRational({ value: Number(scaled), rate: 1e6 });
  }
  return { value: Number(num2), rate: Number(den) };
}
function zeroTime(rate = 30) {
  return { value: 0, rate };
}
function frameRateFromNumber(fps, dropFrame) {
  if (!Number.isFinite(fps) || fps <= 0) {
    return { num: 30, den: 1, dropFrame: false };
  }
  if (Math.abs(fps - 24e3 / 1001) < 0.01) {
    return { num: 24e3, den: 1001, dropFrame: false };
  }
  if (Math.abs(fps - 3e4 / 1001) < 0.01) {
    return { num: 3e4, den: 1001, dropFrame: dropFrame ?? true };
  }
  if (Math.abs(fps - 6e4 / 1001) < 0.02) {
    return { num: 6e4, den: 1001, dropFrame: dropFrame ?? true };
  }
  const rounded = Math.round(fps);
  if (Math.abs(fps - rounded) < 1e-3) {
    return { num: rounded, den: 1, dropFrame: false };
  }
  const num2 = Math.round(fps * 1e3);
  const g = Number(gcdBig(BigInt(num2), 1000n));
  return { num: num2 / g, den: 1e3 / g, dropFrame: false };
}
function frameRateToNumber(fps) {
  return fps.num / fps.den;
}
function isNtscFrameRate(fps) {
  return fps.den === 1001;
}
function frameDuration(fps) {
  return simplifyRational({ value: fps.den, rate: fps.num });
}
function fromFrames(frames, fps) {
  const f = BigInt(Math.round(frames));
  const num2 = f * BigInt(fps.den);
  const den = BigInt(fps.num);
  const g = gcdBig(num2, den);
  return { value: Number(num2 / g), rate: Number(den / g) };
}
function toFrames(rt, fps) {
  const num2 = BigInt(Math.round(rt.value)) * BigInt(fps.num);
  const den = BigInt(Math.round(rt.rate)) * BigInt(fps.den);
  if (den === 0n) return 0;
  const half = den / 2n;
  const rounded = num2 >= 0n ? (num2 + half) / den : (num2 - half) / den;
  return Number(rounded);
}
function snapToFrame(rt, fps) {
  return fromFrames(toFrames(rt, fps), fps);
}
function fromMicroseconds(us) {
  return simplifyRational({ value: Math.round(us), rate: 1e6 });
}
function toMicroseconds(rt) {
  const num2 = BigInt(Math.round(rt.value)) * 1000000n;
  const den = BigInt(Math.round(rt.rate));
  const half = den / 2n;
  return Number(num2 >= 0n ? (num2 + half) / den : (num2 - half) / den);
}
function fromSeconds(seconds, fps) {
  if (!Number.isFinite(seconds)) return zeroTime(fps?.num ?? 1e3);
  if (fps) {
    const frames = Math.round(seconds * (fps.num / fps.den));
    return fromFrames(frames, fps);
  }
  return simplifyRational({ value: Math.round(seconds * 1e6), rate: 1e6 });
}
function toSeconds(rt) {
  return rt.value / rt.rate;
}
function toMilliseconds(rt) {
  return rt.value * 1e3 / rt.rate;
}
function addRational(a, b) {
  const aNum = BigInt(Math.round(a.value));
  const aDen = BigInt(Math.round(a.rate));
  const bNum = BigInt(Math.round(b.value));
  const bDen = BigInt(Math.round(b.rate));
  const g = gcdBig(aDen, bDen);
  const den = aDen / g * bDen;
  const num2 = aNum * (bDen / g) + bNum * (aDen / g);
  const g2 = gcdBig(num2, den);
  const rNum = num2 / g2;
  const rDen = den / g2;
  if (rDen > MAX_SAFE_DEN) {
    const scaled = (rNum * 1000000n + (rNum >= 0n ? rDen / 2n : -(rDen / 2n))) / rDen;
    return simplifyRational({ value: Number(scaled), rate: 1e6 });
  }
  return { value: Number(rNum), rate: Number(rDen) };
}
function subRational(a, b) {
  return addRational(a, { value: -b.value, rate: b.rate });
}
function mulRationalByRatio(rt, numFactor, denFactor) {
  const num2 = BigInt(Math.round(rt.value)) * BigInt(Math.round(numFactor));
  const den = BigInt(Math.round(rt.rate)) * BigInt(Math.round(denFactor));
  const g = gcdBig(num2, den);
  const rNum = num2 / g;
  const rDen = den / g;
  if (rDen > MAX_SAFE_DEN) {
    const scaled = (rNum * 1000000n + (rNum >= 0n ? rDen / 2n : -(rDen / 2n))) / rDen;
    return simplifyRational({ value: Number(scaled), rate: 1e6 });
  }
  return { value: Number(rNum), rate: Number(rDen) };
}
function scaleRational(rt, factor) {
  if (!Number.isFinite(factor) || factor === 1) return simplifyRational(rt);
  const scaled = Math.round(factor * 1e4);
  return mulRationalByRatio(rt, scaled, 1e4);
}
function compareRational(a, b) {
  const lhs = BigInt(Math.round(a.value)) * BigInt(Math.round(b.rate));
  const rhs = BigInt(Math.round(b.value)) * BigInt(Math.round(a.rate));
  if (lhs < rhs) return -1;
  if (lhs > rhs) return 1;
  return 0;
}
function maxRational(a, b) {
  return compareRational(a, b) >= 0 ? a : b;
}
function minRational(a, b) {
  return compareRational(a, b) <= 0 ? a : b;
}
function parseFcpxmlTime(raw) {
  if (!raw) return zeroTime(30);
  const s = raw.trim().replace(/s$/i, "");
  if (!s) return zeroTime(30);
  if (s.includes("/")) {
    const [numStr, denStr] = s.split("/");
    const num2 = Number(numStr);
    const den = Number(denStr);
    if (Number.isFinite(num2) && Number.isFinite(den) && den !== 0) {
      return simplifyRational({ value: Math.round(num2), rate: Math.round(den) });
    }
  }
  const sec = Number(s);
  if (!Number.isFinite(sec)) {
    throw new Error(`Cannot parse FCPXML time string: "${raw}"`);
  }
  if (Number.isInteger(sec)) {
    return { value: sec, rate: 1 };
  }
  return fromSeconds(sec);
}
function formatFcpxmlTime(rt, snapFps) {
  const normalized = snapFps ? snapToFrame(rt, snapFps) : simplifyRational(rt);
  if (normalized.value === 0) return "0s";
  if (normalized.rate === 1) return `${normalized.value}s`;
  return `${normalized.value}/${normalized.rate}s`;
}
function frameRateFromFcpxmlDuration(frameDurStr) {
  const dur = parseFcpxmlTime(frameDurStr);
  if (dur.value <= 0) return { num: 30, den: 1, dropFrame: false };
  const dropFrame = dur.value === 1001 && (dur.rate === 3e4 || dur.rate === 6e4);
  return { num: dur.rate, den: dur.value, dropFrame };
}
function formatFcpxmlFrameDuration(fps) {
  const fd = frameDuration(fps);
  return `${fd.value}/${fd.rate}s`;
}
function pad2(n) {
  return String(Math.floor(n)).padStart(2, "0");
}
function pad3(n) {
  return String(Math.floor(n)).padStart(3, "0");
}
function formatTimecode(rt, fps) {
  const totalFrames = Math.max(0, toFrames(rt, fps));
  const nominalFps = Math.round(fps.num / fps.den);
  const useDf = Boolean(fps.dropFrame && fps.den === 1001 && (nominalFps === 30 || nominalFps === 60));
  if (useDf) {
    const dropFrames = nominalFps === 60 ? 4 : 2;
    const framesPerMin = nominalFps * 60 - dropFrames;
    const framesPer10Min = framesPerMin * 10 + dropFrames;
    const d = Math.floor(totalFrames / framesPer10Min);
    const m = totalFrames % framesPer10Min;
    let displayFrame = totalFrames;
    if (m >= dropFrames) {
      displayFrame += dropFrames * 9 * d + dropFrames * Math.floor((m - dropFrames) / framesPerMin);
    } else {
      displayFrame += dropFrames * 9 * d;
    }
    const ff2 = displayFrame % nominalFps;
    const totalSec2 = Math.floor(displayFrame / nominalFps);
    const ss2 = totalSec2 % 60;
    const totalMin2 = Math.floor(totalSec2 / 60);
    const mm2 = totalMin2 % 60;
    const hh2 = Math.floor(totalMin2 / 60);
    return `${pad2(hh2)}:${pad2(mm2)}:${pad2(ss2)};${pad2(ff2)}`;
  }
  const ff = totalFrames % nominalFps;
  const totalSec = Math.floor(totalFrames / nominalFps);
  const ss = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const mm = totalMin % 60;
  const hh = Math.floor(totalMin / 60);
  return `${pad2(hh)}:${pad2(mm)}:${pad2(ss)}:${pad2(ff)}`;
}
function parseTimecode(tc, fps) {
  const match = tc.trim().match(/^(\d{1,2}):(\d{2}):(\d{2})([:;])(\d{2})$/);
  if (!match) {
    throw new Error(`Invalid SMPTE timecode: "${tc}"`);
  }
  const hh = Number(match[1]);
  const mm = Number(match[2]);
  const ss = Number(match[3]);
  const sep = match[4];
  const ff = Number(match[5]);
  const nominalFps = Math.round(fps.num / fps.den);
  const isDf = sep === ";" || Boolean(fps.dropFrame && fps.den === 1001 && (nominalFps === 30 || nominalFps === 60));
  let totalFrames = (hh * 3600 + mm * 60 + ss) * nominalFps + ff;
  if (isDf && (nominalFps === 30 || nominalFps === 60)) {
    const dropFrames = nominalFps === 60 ? 4 : 2;
    const totalMinutes = hh * 60 + mm;
    const dropped = dropFrames * (totalMinutes - Math.floor(totalMinutes / 10));
    totalFrames -= dropped;
  }
  return fromFrames(Math.max(0, totalFrames), fps);
}
function formatSubtitleTime(rt, separator = ",") {
  const totalMs = Math.max(0, Math.round(toMilliseconds(rt)));
  const ms = totalMs % 1e3;
  const totalSec = Math.floor(totalMs / 1e3);
  const ss = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const mm = totalMin % 60;
  const hh = Math.floor(totalMin / 60);
  return `${pad2(hh)}:${pad2(mm)}:${pad2(ss)}${separator}${pad3(ms)}`;
}
function parseSubtitleTime(raw) {
  const s = raw.trim();
  const full = s.match(/^(\d{1,2}):(\d{2}):(\d{2})[,.](\d{1,3})$/);
  if (full) {
    const ms = Number(full[4].padEnd(3, "0"));
    const totalMs = (Number(full[1]) * 3600 + Number(full[2]) * 60 + Number(full[3])) * 1e3 + ms;
    return simplifyRational({ value: totalMs, rate: 1e3 });
  }
  const short = s.match(/^(\d{1,2}):(\d{2})[,.](\d{1,3})$/);
  if (short) {
    const ms = Number(short[3].padEnd(3, "0"));
    const totalMs = (Number(short[1]) * 60 + Number(short[2])) * 1e3 + ms;
    return simplifyRational({ value: totalMs, rate: 1e3 });
  }
  throw new Error(`Invalid subtitle timestamp: "${raw}"`);
}
function formatAssTime(rt) {
  const totalCs = Math.max(0, Math.round(toMilliseconds(rt) / 10));
  const cs = totalCs % 100;
  const totalSec = Math.floor(totalCs / 100);
  const ss = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const mm = totalMin % 60;
  const hh = Math.floor(totalMin / 60);
  return `${hh}:${pad2(mm)}:${pad2(ss)}.${pad2(cs)}`;
}
function parseAssTime(raw) {
  const m = raw.trim().match(/^(\d{1,2}):(\d{2}):(\d{2})\.(\d{1,3})$/);
  if (!m) {
    throw new Error(`Invalid ASS timestamp: "${raw}"`);
  }
  const frac = m[4];
  const cs = frac.length === 3 ? Math.round(Number(frac) / 10) : Number(frac.padEnd(2, "0"));
  const totalCs = (Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3])) * 100 + cs;
  return simplifyRational({ value: totalCs, rate: 100 });
}
function parseFrameRateString(input) {
  const clean = input.trim().toLowerCase();
  if (clean === "23.98") return { ...FPS_PRESETS["23.976"] };
  const preset = FPS_PRESETS[clean];
  if (preset) return { ...preset };
  if (clean.endsWith("s") && clean.includes("/")) {
    const dur = parseFcpxmlTime(clean);
    if (dur.value > 0 && dur.rate > 0) {
      return frameRateFromFcpxmlDuration(clean);
    }
    throw new Error(`Invalid frame duration "${input}". Expected e.g. 1001/24000s, 1001/30000s, 1/24s.`);
  }
  if (clean.includes("/")) {
    const [nStr, dStr] = clean.split("/");
    const num2 = Number(nStr);
    const den = Number(dStr);
    if (Number.isFinite(num2) && Number.isFinite(den) && num2 > 0 && den > 0) {
      return {
        num: Math.round(num2),
        den: Math.round(den),
        dropFrame: den === 1001 && (num2 === 3e4 || num2 === 6e4)
      };
    }
  }
  const val = Number(clean.replace(/fps$/i, "").trim());
  if (!Number.isFinite(val) || val <= 0) {
    throw new Error(`Invalid frame rate "${input}". Expected e.g. 23.976, 24, 25, 29.97, 30, 50, 59.94, 60.`);
  }
  return frameRateFromNumber(val);
}
function gainToDb(gain) {
  if (!Number.isFinite(gain) || gain <= 0) return -96;
  const db = 20 * Math.log10(gain);
  return Math.max(-96, Math.round(db * 100) / 100);
}
function dbToGain(db) {
  if (!Number.isFinite(db) || db <= -96) return 0;
  return Math.round(Math.pow(10, db / 20) * 1e4) / 1e4;
}
var FPS_PRESETS, MAX_SAFE_DEN;
var init_rational = __esm({
  "src/core/rational.ts"() {
    "use strict";
    FPS_PRESETS = {
      "23.976": { num: 24e3, den: 1001, dropFrame: false },
      "24": { num: 24, den: 1, dropFrame: false },
      "25": { num: 25, den: 1, dropFrame: false },
      "29.97": { num: 3e4, den: 1001, dropFrame: true },
      "29.97ndf": { num: 3e4, den: 1001, dropFrame: false },
      "30": { num: 30, den: 1, dropFrame: false },
      "50": { num: 50, den: 1, dropFrame: false },
      "59.94": { num: 6e4, den: 1001, dropFrame: true },
      "59.94ndf": { num: 6e4, den: 1001, dropFrame: false },
      "60": { num: 60, den: 1, dropFrame: false }
    };
    MAX_SAFE_DEN = 10000000000n;
  }
});

// src/core/ir.ts
function computeTimelineDuration(ir) {
  let maxEnd = zeroTime(ir.fps.num);
  for (const track of ir.tracks) {
    for (const clip of track.clips) {
      if (compareRational(clip.timelineOut, maxEnd) > 0) {
        maxEnd = clip.timelineOut;
      }
    }
  }
  return maxEnd;
}
function clipTimelineDuration(clip) {
  return subRational(clip.timelineOut, clip.timelineIn);
}
function clipSourceDuration(clip) {
  return subRational(clip.sourceOut, clip.sourceIn);
}
function computeAspectRatio(width, height) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return "16:9";
  }
  const w = Math.round(width);
  const h = Math.round(height);
  const g = Number(gcdBig(BigInt(w), BigInt(h)));
  return `${w / g}:${h / g}`;
}
function dimensionsFromAspectRatio(aspectRatio) {
  const clean = aspectRatio.trim();
  if (clean === "9:16") return { width: 1080, height: 1920 };
  if (clean === "16:9") return { width: 1920, height: 1080 };
  if (clean === "1:1") return { width: 1080, height: 1080 };
  if (clean === "4:5") return { width: 1080, height: 1350 };
  if (clean === "4:3") return { width: 1440, height: 1080 };
  const m = clean.match(/^(\d+)\s*:\s*(\d+)$/);
  if (m) {
    const rw = Number(m[1]);
    const rh = Number(m[2]);
    if (rw > 0 && rh > 0) {
      return rw >= rh ? { width: 1920, height: Math.round(1920 * rh / rw) } : { width: 1080, height: Math.round(1080 * rh / rw) };
    }
  }
  return { width: 1920, height: 1080 };
}
function cloneTimelineIR(ir) {
  return structuredClone(ir);
}
function normalizeTimelineIR(ir) {
  const out = cloneTimelineIR(ir);
  for (const track of out.tracks) {
    track.clips.sort((a, b) => {
      const cmp = compareRational(a.timelineIn, b.timelineIn);
      if (cmp !== 0) return cmp;
      return compareRational(a.timelineOut, b.timelineOut);
    });
  }
  out.markers.sort((a, b) => compareRational(a.time, b.time));
  return out;
}
function isNonIdentityTransform(t) {
  if (!t) return false;
  return Math.abs(t.x) > 1e-4 || Math.abs(t.y) > 1e-4 || Math.abs(t.scaleX - 1) > 1e-4 || Math.abs(t.scaleY - 1) > 1e-4 || Math.abs(t.rotation) > 1e-4 || Boolean(t.flipH) || Boolean(t.flipV);
}
function isNonIdentityCrop(c) {
  if (!c) return false;
  return Math.abs(c.left) > 1e-4 || Math.abs(c.right) > 1e-4 || Math.abs(c.top) > 1e-4 || Math.abs(c.bottom) > 1e-4;
}
function hasClipKeyframes(kf) {
  if (!kf) return false;
  return Object.values(kf).some((arr) => Array.isArray(arr) && arr.length > 0);
}
function countClipKeyframes(kf) {
  if (!kf) return 0;
  let total = 0;
  for (const arr of Object.values(kf)) {
    if (Array.isArray(arr)) total += arr.length;
  }
  return total;
}
function hasAudioFade(fade) {
  if (!fade) return false;
  const zero = zeroTime(1);
  return Boolean(
    fade.fadeIn && compareRational(fade.fadeIn, zero) > 0 || fade.fadeOut && compareRational(fade.fadeOut, zero) > 0
  );
}
function fnv1aHash4(input) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1679616).toString(36).toUpperCase().padStart(4, "0");
}
function extractStem(pathOrName) {
  const normalized = pathOrName.replace(/\\/g, "/").trim();
  const base = normalized.split("/").pop() ?? normalized;
  const dot = base.lastIndexOf(".");
  return dot > 0 ? base.slice(0, dot) : base;
}
function synthesizeReelName(pathOrName, fallbackIndex = 1) {
  const raw = pathOrName.trim();
  if (!raw) return `REEL_${String(fallbackIndex).padStart(3, "0")}`;
  const stem = extractStem(raw);
  const clean = stem.toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  if (clean.length >= 2 && clean.length <= 20) {
    return clean;
  }
  const hash = fnv1aHash4(raw);
  if (clean.length > 20) {
    return `${clean.slice(0, 15)}_${hash}`;
  }
  return `REEL_${hash}`;
}
function synthesizeEdlReelName(pathOrName, fallbackIndex = 1) {
  const raw = pathOrName.trim();
  if (!raw) return `R${String(fallbackIndex).padStart(7, "0")}`;
  const stem = extractStem(raw);
  const alnum = stem.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (alnum.length >= 2 && alnum.length <= 8) {
    return alnum;
  }
  const hash = fnv1aHash4(raw);
  if (alnum.length > 8) {
    return `${alnum.slice(0, 4)}${hash}`;
  }
  return `RL${hash}${String(fallbackIndex % 100).padStart(2, "0")}`;
}
function ensureTimelineReelNames(ir) {
  const out = cloneTimelineIR(ir);
  const assetReelById = /* @__PURE__ */ new Map();
  for (let i = 0; i < out.assets.length; i++) {
    const a = out.assets[i];
    if (!a.reelName || !a.reelName.trim()) {
      a.reelName = synthesizeReelName(a.path || a.name, i + 1);
    }
    assetReelById.set(a.id, a.reelName);
  }
  let idx = 1;
  for (const track of out.tracks) {
    if (track.kind === "subtitle") continue;
    for (const clip of track.clips) {
      if (!clip.reelName || !clip.reelName.trim()) {
        clip.reelName = (clip.assetId ? assetReelById.get(clip.assetId) : void 0) || synthesizeReelName(clip.sourcePath || clip.name, idx);
      }
      idx++;
    }
  }
  return out;
}
function flattenTrackClips(ir) {
  const out = [];
  for (const track of ir.tracks) {
    for (const clip of track.clips) {
      out.push({ track, clip });
    }
  }
  return out;
}
function getSubtitleClips(ir) {
  const subs = [];
  for (const track of ir.tracks) {
    if (track.kind === "subtitle") {
      for (const clip of track.clips) {
        if (clip.text && clip.text.trim()) {
          subs.push(clip);
        }
      }
    }
  }
  subs.sort((a, b) => compareRational(a.timelineIn, b.timelineIn));
  return subs;
}
var init_ir = __esm({
  "src/core/ir.ts"() {
    "use strict";
    init_rational();
  }
});

// src/adapters/subtitles.ts
function assColorToHex(raw) {
  if (!raw) return void 0;
  const clean = raw.trim().replace(/^&H/i, "").replace(/&$/, "");
  if (clean.length === 8) {
    const bb = clean.slice(2, 4);
    const gg = clean.slice(4, 6);
    const rr = clean.slice(6, 8);
    return `#${rr}${gg}${bb}`.toUpperCase();
  }
  if (clean.length === 6) {
    const bb = clean.slice(0, 2);
    const gg = clean.slice(2, 4);
    const rr = clean.slice(4, 6);
    return `#${rr}${gg}${bb}`.toUpperCase();
  }
  return void 0;
}
function hexToAssColor(hex) {
  if (!hex) return "&H00FFFFFF";
  const clean = hex.trim().replace(/^#/, "");
  if (clean.length !== 6) return "&H00FFFFFF";
  const rr = clean.slice(0, 2).toUpperCase();
  const gg = clean.slice(2, 4).toUpperCase();
  const bb = clean.slice(4, 6).toUpperCase();
  return `&H00${bb}${gg}${rr}`;
}
function detectSubtitleFormat(content, filePath) {
  const lower = (filePath ?? "").toLowerCase();
  if (lower.endsWith(".ass") || lower.endsWith(".ssa")) return "ass";
  if (lower.endsWith(".vtt")) return "vtt";
  if (lower.endsWith(".srt")) return "srt";
  const head = content.replace(/^\uFEFF/, "").trimStart().slice(0, 512);
  if (/^\[Script Info\]/im.test(head) || /^Dialogue:/im.test(head)) return "ass";
  if (/^WEBVTT\b/i.test(head)) return "vtt";
  return "srt";
}
function parseSrtClips(content) {
  const normalized = content.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const blocks = normalized.split(/\n{2,}/);
  const clips = [];
  let idx = 0;
  for (const rawBlock of blocks) {
    const lines = rawBlock.split("\n").map((l) => l.trimEnd()).filter((l) => l.trim().length > 0);
    if (lines.length < 2) continue;
    let timeLineIdx = 0;
    if (/^\d+$/.test(lines[0].trim())) {
      timeLineIdx = 1;
    }
    const timeLine = lines[timeLineIdx];
    if (!timeLine || !timeLine.includes("-->")) continue;
    const match = timeLine.match(
      /(\d{1,2}:\d{2}:\d{2}[,.]\d{1,3}|\d{1,2}:\d{2}[,.]\d{1,3})\s*-->\s*(\d{1,2}:\d{2}:\d{2}[,.]\d{1,3}|\d{1,2}:\d{2}[,.]\d{1,3})/
    );
    if (!match) continue;
    const start = parseSubtitleTime(match[1]);
    const end = parseSubtitleTime(match[2]);
    if (compareRational(end, start) <= 0) continue;
    const textLines = lines.slice(timeLineIdx + 1);
    const text = textLines.join("\n").trim();
    if (!text) continue;
    idx++;
    const duration = subRational(end, start);
    clips.push({
      id: `sub-${String(idx).padStart(3, "0")}`,
      name: text.split("\n")[0].slice(0, 40),
      sourceIn: zeroTime(1e3),
      sourceOut: duration,
      timelineIn: start,
      timelineOut: end,
      speed: 1,
      volumeDb: 0,
      opacity: 1,
      enabled: true,
      text
    });
  }
  return clips;
}
function parseVttClips(content) {
  const normalized = content.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const blocks = normalized.split(/\n{2,}/);
  const clips = [];
  let idx = 0;
  for (const rawBlock of blocks) {
    const trimmed = rawBlock.trim();
    if (!trimmed) continue;
    if (/^WEBVTT\b/i.test(trimmed) || /^NOTE\b/i.test(trimmed) || /^STYLE\b/i.test(trimmed)) {
      continue;
    }
    const lines = trimmed.split("\n");
    const timeLineIdx = lines.findIndex((l) => l.includes("-->"));
    if (timeLineIdx === -1) continue;
    const timeLine = lines[timeLineIdx];
    const match = timeLine.match(
      /(\d{1,2}:\d{2}:\d{2}[.,]\d{1,3}|\d{1,2}:\d{2}[.,]\d{1,3})\s*-->\s*(\d{1,2}:\d{2}:\d{2}[.,]\d{1,3}|\d{1,2}:\d{2}[.,]\d{1,3})/
    );
    if (!match) continue;
    const start = parseSubtitleTime(match[1]);
    const end = parseSubtitleTime(match[2]);
    if (compareRational(end, start) <= 0) continue;
    const rawText = lines.slice(timeLineIdx + 1).join("\n").trim();
    if (!rawText) continue;
    let speaker;
    const voiceMatch = rawText.match(/^<v\s+([^>]+)>([\s\S]*?)(?:<\/v>)?$/i);
    let cleanText = rawText;
    if (voiceMatch) {
      speaker = voiceMatch[1].trim();
      cleanText = voiceMatch[2].trim();
    }
    cleanText = cleanText.replace(/<\/?(?:c|b|i|u|ruby|rt|lang)[^>]*>/gi, "").trim();
    if (!cleanText) continue;
    idx++;
    const duration = subRational(end, start);
    clips.push({
      id: `sub-${String(idx).padStart(3, "0")}`,
      name: cleanText.split("\n")[0].slice(0, 40),
      sourceIn: zeroTime(1e3),
      sourceOut: duration,
      timelineIn: start,
      timelineOut: end,
      speed: 1,
      volumeDb: 0,
      opacity: 1,
      enabled: true,
      text: cleanText,
      ...speaker ? { textStyle: { speaker } } : {}
    });
  }
  return clips;
}
function parseAssClips(content) {
  const lines = content.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  let section = "";
  let styleFields = [];
  let eventFields = [];
  const stylesByName = /* @__PURE__ */ new Map();
  const clips = [];
  let idx = 0;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith(";")) continue;
    const secMatch = line.match(/^\[(.+)\]$/);
    if (secMatch) {
      section = secMatch[1].trim().toLowerCase();
      continue;
    }
    if (section === "v4+ styles" || section === "v4 styles") {
      if (/^Format:/i.test(line)) {
        styleFields = line.replace(/^Format:\s*/i, "").split(",").map((s) => s.trim().toLowerCase());
      } else if (/^Style:/i.test(line)) {
        const vals = line.replace(/^Style:\s*/i, "").split(",").map((s) => s.trim());
        const get = (field) => {
          const i = styleFields.indexOf(field);
          return i >= 0 ? vals[i] : void 0;
        };
        const styleName = get("name") || "Default";
        const rawFontSize = Number(get("fontsize"));
        const color = assColorToHex(get("primarycolour"));
        const rawBold = get("bold");
        const bold = rawBold === "-1" || rawBold === "1" || rawBold?.toLowerCase() === "true";
        stylesByName.set(styleName, {
          ...Number.isFinite(rawFontSize) && rawFontSize > 0 ? { fontSize: rawFontSize } : {},
          ...color ? { color } : {},
          ...rawBold !== void 0 ? { bold } : {}
        });
      }
      continue;
    }
    if (section === "events") {
      if (/^Format:/i.test(line)) {
        eventFields = line.replace(/^Format:\s*/i, "").split(",").map((s) => s.trim().toLowerCase());
      } else if (/^Dialogue:/i.test(line)) {
        const payload = line.replace(/^Dialogue:\s*/i, "");
        const fields = eventFields.length > 0 ? eventFields : ["layer", "start", "end", "style", "name", "marginl", "marginr", "marginv", "effect", "text"];
        const parts = [];
        let cursor = 0;
        for (let f = 0; f < fields.length - 1; f++) {
          const comma = payload.indexOf(",", cursor);
          if (comma === -1) break;
          parts.push(payload.slice(cursor, comma).trim());
          cursor = comma + 1;
        }
        parts.push(payload.slice(cursor));
        const get = (field) => {
          const i = fields.indexOf(field);
          return i >= 0 && i < parts.length ? parts[i] : "";
        };
        const rawStart = get("start");
        const rawEnd = get("end");
        const styleName = get("style") || "Default";
        const speaker = get("name").trim();
        const rawText = get("text");
        if (!rawStart || !rawEnd || !rawText) continue;
        let start;
        let end;
        try {
          start = parseAssTime(rawStart);
          end = parseAssTime(rawEnd);
        } catch {
          continue;
        }
        if (compareRational(end, start) <= 0) continue;
        const inlineStyle = { ...stylesByName.get(styleName) ?? {} };
        const boldOverride = rawText.match(/\{[^}]*\\b([01])[^}]*\}/);
        if (boldOverride) inlineStyle.bold = boldOverride[1] === "1";
        const colorOverride = rawText.match(/\{[^}]*\\(?:1?c)(&H[0-9a-fA-F]{6,8}&?)[^}]*\}/);
        if (colorOverride) {
          const hex = assColorToHex(colorOverride[1]);
          if (hex) inlineStyle.color = hex;
        }
        const fsOverride = rawText.match(/\{[^}]*\\fs(\d+(?:\.\d+)?)[^}]*\}/);
        if (fsOverride) {
          const fsVal = Number(fsOverride[1]);
          if (Number.isFinite(fsVal) && fsVal > 0) inlineStyle.fontSize = fsVal;
        }
        if (speaker) inlineStyle.speaker = speaker;
        const cleanText = rawText.replace(/\{[^}]*\}/g, "").replace(/\\N/g, "\n").replace(/\\n/g, "\n").replace(/\\h/g, " ").trim();
        if (!cleanText) continue;
        idx++;
        const duration = subRational(end, start);
        clips.push({
          id: `sub-${String(idx).padStart(3, "0")}`,
          name: cleanText.split("\n")[0].slice(0, 40),
          sourceIn: zeroTime(100),
          sourceOut: duration,
          timelineIn: start,
          timelineOut: end,
          speed: 1,
          volumeDb: 0,
          opacity: 1,
          enabled: true,
          text: cleanText,
          ...Object.keys(inlineStyle).length > 0 ? { textStyle: inlineStyle } : {}
        });
      }
    }
  }
  return clips;
}
function parseSubtitles(content, format, opts) {
  const clips = format === "ass" ? parseAssClips(content) : format === "vtt" ? parseVttClips(content) : parseSrtClips(content);
  const fps = opts?.fps ?? { num: 30, den: 1, dropFrame: false };
  return {
    schemaVersion: "1.0",
    id: `subtitles-${format}`,
    name: opts?.name ?? `Subtitles (${format.toUpperCase()})`,
    sourceFormat: format,
    fps,
    width: 1920,
    height: 1080,
    assets: [],
    tracks: [
      {
        id: "t1",
        name: "Subtitles",
        kind: "subtitle",
        index: 0,
        clips
      }
    ],
    markers: []
  };
}
function serializeSrt(ir) {
  const subs = getSubtitleClips(ir);
  if (subs.length === 0) return "";
  return subs.map((clip, i) => {
    const start = formatSubtitleTime(clip.timelineIn, ",");
    const end = formatSubtitleTime(clip.timelineOut, ",");
    return `${i + 1}
${start} --> ${end}
${(clip.text ?? "").trim()}`;
  }).join("\n\n") + "\n";
}
function serializeVtt(ir) {
  const subs = getSubtitleClips(ir);
  const lines = ["WEBVTT", ""];
  for (let i = 0; i < subs.length; i++) {
    const clip = subs[i];
    const start = formatSubtitleTime(clip.timelineIn, ".");
    const end = formatSubtitleTime(clip.timelineOut, ".");
    const speaker = clip.textStyle?.speaker;
    const text = (clip.text ?? "").trim();
    const rendered = speaker ? `<v ${speaker}>${text}</v>` : text;
    lines.push(`${i + 1}`);
    lines.push(`${start} --> ${end}`);
    lines.push(rendered);
    lines.push("");
  }
  return lines.join("\n");
}
function serializeAss(ir) {
  const subs = getSubtitleClips(ir);
  const firstStyle = subs.find((c) => c.textStyle)?.textStyle;
  const defaultFontSize = firstStyle?.fontSize ? Math.round(firstStyle.fontSize < 16 ? firstStyle.fontSize * 6 : firstStyle.fontSize) : 52;
  const defaultColor = hexToAssColor(firstStyle?.color);
  const defaultBold = firstStyle?.bold === false ? 0 : -1;
  const lines = [
    "[Script Info]",
    `; Exported by CutBridge v0.3.0`,
    `Title: ${ir.name}`,
    "ScriptType: v4.00+",
    "WrapStyle: 0",
    "ScaledBorderAndShadow: yes",
    `PlayResX: ${ir.width || 1920}`,
    `PlayResY: ${ir.height || 1080}`,
    "",
    "[V4+ Styles]",
    "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
    `Style: Default,Arial,${defaultFontSize},${defaultColor},&H000000FF,&H0009090B,&H8009090B,${defaultBold},0,0,0,100,100,0,0,1,2.5,1,2,48,48,54,1`,
    "",
    "[Events]",
    "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"
  ];
  for (const clip of subs) {
    const start = formatAssTime(clip.timelineIn);
    const end = formatAssTime(clip.timelineOut);
    const speaker = (clip.textStyle?.speaker ?? "").replace(/,/g, " ");
    const overrides = [];
    if (clip.textStyle?.color && hexToAssColor(clip.textStyle.color) !== defaultColor) {
      overrides.push(`\\c${hexToAssColor(clip.textStyle.color)}&`);
    }
    if (clip.textStyle?.bold !== void 0 && (clip.textStyle.bold ? -1 : 0) !== defaultBold) {
      overrides.push(`\\b${clip.textStyle.bold ? 1 : 0}`);
    }
    const prefix = overrides.length > 0 ? `{${overrides.join("")}}` : "";
    const text = (clip.text ?? "").trim().replace(/\r?\n/g, "\\N");
    lines.push(`Dialogue: 0,${start},${end},Default,${speaker},0,0,0,,${prefix}${text}`);
  }
  return `${lines.join("\n")}
`;
}
function injectSubtitles(ir, subtitleContent, format, mode = "replace") {
  const out = cloneTimelineIR(ir);
  const resolvedFmt = format ?? detectSubtitleFormat(subtitleContent);
  const clips = resolvedFmt === "ass" ? parseAssClips(subtitleContent) : resolvedFmt === "vtt" ? parseVttClips(subtitleContent) : parseSrtClips(subtitleContent);
  if (mode === "replace") {
    out.tracks = out.tracks.filter((t) => t.kind !== "subtitle");
  }
  const existingSubCount = out.tracks.filter((t) => t.kind === "subtitle").length;
  const newTrack = {
    id: `t${existingSubCount + 1}`,
    name: existingSubCount === 0 ? "Subtitles" : `Subtitles ${existingSubCount + 1}`,
    kind: "subtitle",
    index: existingSubCount,
    clips
  };
  out.tracks.push(newTrack);
  return out;
}
var init_subtitles = __esm({
  "src/adapters/subtitles.ts"() {
    "use strict";
    init_ir();
    init_rational();
  }
});

// src/core/fidelity.ts
import { existsSync } from "fs";
function makeDowngradeMarker(id, name, note, time, color = "yellow") {
  return {
    id,
    name,
    note,
    time,
    color,
    origin: "cutbridge-downgrade"
  };
}
function auditConversionFidelity(ir, targetFormat, opts) {
  const caps = FORMAT_CAPABILITIES[targetFormat];
  const items = [];
  const generatedMarkers = [];
  const allEntries = flattenTrackClips(ir);
  const videoClips = allEntries.filter((e) => e.track.kind === "video" || e.track.kind === "overlay");
  const audioClips = allEntries.filter(
    (e) => e.track.kind === "audio" || e.track.kind === "voiceover" || e.track.kind === "bgm"
  );
  const subtitleClips = allEntries.filter((e) => e.track.kind === "subtitle");
  const isSubOnly = targetFormat === "srt" || targetFormat === "vtt" || targetFormat === "ass";
  if (videoClips.length > 0) {
    if (isSubOnly) {
      items.push({
        level: "yellow",
        category: "cuts",
        feature: "Video cuts omitted in subtitle-only export",
        count: videoClips.length,
        message: `${videoClips.length} video clip(s) skipped because ${targetFormat.toUpperCase()} only stores subtitle tracks.`
      });
    } else {
      items.push({
        level: "green",
        category: "cuts",
        feature: "Timeline cuts & rational timing",
        count: videoClips.length,
        message: `${videoClips.length} video cut(s) preserved with exact rational frame timing (${ir.fps.num}/${ir.fps.den} fps).`
      });
    }
  }
  const overlayTracks = ir.tracks.filter((t) => t.kind === "overlay" && t.clips.length > 0);
  const audioTracks = ir.tracks.filter(
    (t) => (t.kind === "audio" || t.kind === "voiceover" || t.kind === "bgm") && t.clips.length > 0
  );
  if (overlayTracks.length > 0) {
    if (caps.multiVideo) {
      items.push({
        level: "green",
        category: "tracks",
        feature: "Secondary video / B-roll overlay tracks",
        count: overlayTracks.reduce((n, t) => n + t.clips.length, 0),
        message: `${overlayTracks.length} overlay track(s) mapped to native connected lanes / tracks in ${targetFormat}.`
      });
    } else if (targetFormat === "edl") {
      const overlayClips = overlayTracks.flatMap((t) => t.clips);
      items.push({
        level: "yellow",
        category: "tracks",
        feature: "Overlay tracks flattened in CMX 3600 EDL",
        count: overlayClips.length,
        message: `CMX 3600 EDL supports 1 video track; ${overlayClips.length} overlay clip(s) noted as timeline markers.`,
        action: "Use FCPXML v1.10 or Premiere xmeml for lossless multi-track overlays.",
        clipIds: overlayClips.map((c) => c.id)
      });
      for (const clip of overlayClips) {
        generatedMarkers.push(
          makeDowngradeMarker(
            `cb-overlay-${clip.id}`,
            `[CutBridge] Overlay clip omitted in EDL: ${clip.name}`,
            `Overlay clip "${clip.name}" (${formatTimecode(clip.timelineIn, ir.fps)} - ${formatTimecode(clip.timelineOut, ir.fps)}) cannot be represented on V1 in CMX 3600 EDL.`,
            clip.timelineIn,
            "orange"
          )
        );
      }
    }
  }
  if (audioClips.length > 0 && !isSubOnly) {
    if (caps.multiAudio || audioTracks.length <= 1) {
      items.push({
        level: "green",
        category: "audio",
        feature: "Audio / Voiceover / BGM tracks",
        count: audioClips.length,
        message: `${audioTracks.length} audio track(s) (${audioClips.length} clips) preserved${caps.volume ? " with dB volume gain" : ""}.`
      });
    } else {
      items.push({
        level: "yellow",
        category: "audio",
        feature: "Additional audio tracks limited in EDL",
        count: audioTracks.length - 1,
        message: `EDL exports primary audio track; ${audioTracks.length - 1} extra audio track(s) summarized as markers.`,
        action: "Export to FCPXML or xmeml to retain all audio stems."
      });
    }
  }
  const retimedClips = allEntries.filter(({ clip }) => Math.abs(clip.speed - 1) > 1e-3);
  if (retimedClips.length > 0 && !isSubOnly) {
    if (caps.speed) {
      items.push({
        level: "green",
        category: "speed",
        feature: "Speed changes / retiming",
        count: retimedClips.length,
        message: `${retimedClips.length} retimed clip(s) (${retimedClips.map((e) => `${e.clip.speed}x`).join(", ")}) mapped natively.`
      });
    }
  }
  if (subtitleClips.length > 0) {
    if (caps.subtitles) {
      items.push({
        level: "green",
        category: "subtitles",
        feature: "Subtitle / Caption track",
        count: subtitleClips.length,
        message: `${subtitleClips.length} caption cue(s) preserved cleanly in ${targetFormat}.`
      });
    } else {
      items.push({
        level: "yellow",
        category: "subtitles",
        feature: "Subtitles require sidecar SRT in EDL",
        count: subtitleClips.length,
        message: `CMX 3600 EDL does not embed subtitle text (${subtitleClips.length} cues).`,
        action: "Run `cutbridge subtitles <input> -o captions.srt` to export sidecar SRT alongside EDL."
      });
    }
  }
  const transformedClips = videoClips.filter(
    ({ clip }) => isNonIdentityTransform(clip.transform) || isNonIdentityCrop(clip.crop) || clip.opacity < 0.999
  );
  if (transformedClips.length > 0 && !isSubOnly) {
    if (caps.transforms) {
      items.push({
        level: "green",
        category: "transforms",
        feature: "Position / Scale / Rotation / Crop / Opacity",
        count: transformedClips.length,
        message: `${transformedClips.length} clip transform(s) / crop / blend adjustments preserved.`
      });
    } else {
      items.push({
        level: "yellow",
        category: "transforms",
        feature: "Transforms downgraded to markers",
        count: transformedClips.length,
        message: `${targetFormat.toUpperCase()} cannot represent clip scale/position/crop/opacity; added markers.`
      });
      for (const { clip } of transformedClips) {
        generatedMarkers.push(
          makeDowngradeMarker(
            `cb-transform-${clip.id}`,
            `[CutBridge] Downgraded transform on ${clip.name}`,
            `Original transform scale=(${clip.transform?.scaleX ?? 1}, ${clip.transform?.scaleY ?? 1}) opacity=${clip.opacity} not supported by ${targetFormat}.`,
            clip.timelineIn,
            "yellow"
          )
        );
      }
    }
  }
  const keyframedClips = allEntries.filter(
    ({ clip }) => hasClipKeyframes(clip.keyframes) || hasAudioFade(clip.audioFade)
  );
  if (keyframedClips.length > 0 && !isSubOnly) {
    const kfTotal = keyframedClips.reduce((sum, e) => sum + countClipKeyframes(e.clip.keyframes), 0);
    const fadeCount = keyframedClips.filter((e) => hasAudioFade(e.clip.audioFade)).length;
    if (caps.transforms) {
      items.push({
        level: "green",
        category: "transforms",
        feature: "Keyframes & audio fade ramps",
        count: keyframedClips.length,
        message: `${kfTotal} animation keyframe(s) and ${fadeCount} audio fade(s) preserved natively across ${targetFormat}.`
      });
    } else {
      items.push({
        level: "yellow",
        category: "transforms",
        feature: "Keyframes & fades downgraded to markers",
        count: keyframedClips.length,
        message: `${targetFormat.toUpperCase()} does not support parameter keyframes/fades; added review markers.`
      });
    }
  }
  const proprietaryRefs = [];
  for (const { clip } of allEntries) {
    for (const eff of clip.effects ?? []) {
      proprietaryRefs.push({ clip, effect: eff });
    }
  }
  if (proprietaryRefs.length > 0) {
    if (caps.proprietaryCapCutEffects && ir.sourceFormat === "capcut") {
      items.push({
        level: "green",
        category: "effects",
        feature: "Native CapCut effects/filters",
        count: proprietaryRefs.length,
        message: `${proprietaryRefs.length} CapCut effect(s) retained natively.`
      });
    } else {
      const names = proprietaryRefs.map((r) => `${r.effect.category}: ${r.effect.name}`);
      items.push({
        level: "yellow",
        category: "effects",
        feature: "Proprietary effects auto-downgraded to NLE Markers",
        count: proprietaryRefs.length,
        message: `${proprietaryRefs.length} proprietary ${ir.sourceFormat} effect(s) (${names.join(", ")}) converted into named, timecoded markers.`,
        action: `Review yellow [CutBridge] markers in ${targetFormat.toUpperCase()} to re-apply native equivalents.`,
        clipIds: proprietaryRefs.map((r) => r.clip.id),
        timecode: formatTimecode(proprietaryRefs[0].clip.timelineIn, ir.fps)
      });
      for (const { clip, effect } of proprietaryRefs) {
        generatedMarkers.push(
          makeDowngradeMarker(
            `cb-fx-${effect.id}-${clip.id}`,
            `[CutBridge] Downgraded ${effect.sourceFormat} ${effect.category}: ${effect.name}`,
            `Clip "${clip.name}" at ${formatTimecode(clip.timelineIn, ir.fps)} (${toSeconds(clip.timelineIn).toFixed(2)}s) used proprietary ${effect.sourceFormat} ${effect.category} "${effect.name}". Re-apply native equivalent in ${targetFormat}.`,
            clip.timelineIn,
            "yellow"
          )
        );
      }
    }
  }
  const missingMediaAssets = [];
  for (const asset of ir.assets) {
    if (!asset.path) {
      missingMediaAssets.push(asset.name);
      continue;
    }
    if (opts?.checkMediaExists && !/^https?:\/\//i.test(asset.path) && !existsSync(asset.path)) {
      missingMediaAssets.push(asset.path);
    }
  }
  if (missingMediaAssets.length > 0) {
    items.push({
      level: "red",
      category: "media",
      feature: "Unlinked / Missing local media paths",
      count: missingMediaAssets.length,
      message: `${missingMediaAssets.length} media asset(s) not found on disk: ${missingMediaAssets.slice(0, 3).join(", ")}${missingMediaAssets.length > 3 ? "\u2026" : ""}`,
      action: "Run `cutbridge convert ... --relink <media-dir>` to auto-relink files by basename."
    });
  } else if (ir.assets.length > 0) {
    items.push({
      level: "green",
      category: "media",
      feature: "Media asset references",
      count: ir.assets.length,
      message: `${ir.assets.length} media asset reference(s) indexed cleanly.`
    });
  }
  if (ir.markers.length > 0 && caps.markers) {
    items.push({
      level: "green",
      category: "markers",
      feature: "Timeline markers",
      count: ir.markers.length,
      message: `${ir.markers.length} existing timeline marker(s) preserved.`
    });
  }
  const green = items.filter((i) => i.level === "green").length;
  const yellow = items.filter((i) => i.level === "yellow").length;
  const red = items.filter((i) => i.level === "red").length;
  let score = 100;
  score -= yellow * 8;
  score -= red * 22;
  score = Math.max(0, Math.min(100, score));
  const grade = red > 0 ? "red" : yellow > 0 ? "yellow" : "green";
  return {
    sourceFormat: ir.sourceFormat,
    targetFormat,
    score,
    grade,
    summary: {
      green,
      yellow,
      red,
      downgradedMarkersCount: generatedMarkers.length
    },
    items,
    generatedMarkers
  };
}
function applyDowngradeMarkers(ir, report) {
  if (report.generatedMarkers.length === 0) return ir;
  const out = cloneTimelineIR(ir);
  const existingKeys = new Set(
    out.markers.map((m) => `${m.name}@${Math.round(toSeconds(m.time) * 100)}`)
  );
  for (const marker of report.generatedMarkers) {
    const key = `${marker.name}@${Math.round(toSeconds(marker.time) * 100)}`;
    if (!existingKeys.has(key)) {
      out.markers.push(marker);
      existingKeys.add(key);
    }
  }
  return out;
}
var FORMAT_CAPABILITIES;
var init_fidelity = __esm({
  "src/core/fidelity.ts"() {
    "use strict";
    init_ir();
    init_rational();
    FORMAT_CAPABILITIES = {
      capcut: {
        multiVideo: true,
        multiAudio: true,
        speed: true,
        volume: true,
        subtitles: true,
        transforms: true,
        markers: true,
        proprietaryCapCutEffects: true
      },
      fcpxml: {
        multiVideo: true,
        multiAudio: true,
        speed: true,
        volume: true,
        subtitles: true,
        transforms: true,
        markers: true,
        proprietaryCapCutEffects: false
      },
      xmeml: {
        multiVideo: true,
        multiAudio: true,
        speed: true,
        volume: true,
        subtitles: true,
        transforms: true,
        markers: true,
        proprietaryCapCutEffects: false
      },
      otio: {
        multiVideo: true,
        multiAudio: true,
        speed: true,
        volume: true,
        subtitles: true,
        transforms: true,
        markers: true,
        proprietaryCapCutEffects: false
      },
      edl: {
        multiVideo: false,
        multiAudio: false,
        speed: true,
        volume: false,
        subtitles: false,
        transforms: false,
        markers: true,
        proprietaryCapCutEffects: false
      },
      manifest: {
        multiVideo: true,
        multiAudio: true,
        speed: true,
        volume: true,
        subtitles: true,
        transforms: true,
        markers: true,
        proprietaryCapCutEffects: false
      },
      srt: {
        multiVideo: false,
        multiAudio: false,
        speed: false,
        volume: false,
        subtitles: true,
        transforms: false,
        markers: false,
        proprietaryCapCutEffects: false
      },
      vtt: {
        multiVideo: false,
        multiAudio: false,
        speed: false,
        volume: false,
        subtitles: true,
        transforms: false,
        markers: false,
        proprietaryCapCutEffects: false
      },
      ass: {
        multiVideo: false,
        multiAudio: false,
        speed: false,
        volume: false,
        subtitles: true,
        transforms: false,
        markers: false,
        proprietaryCapCutEffects: false
      }
    };
  }
});

// src/adapters/capcut.ts
import { randomUUID } from "crypto";
import { basename as basename2 } from "path";
function isEncryptedCapCutContent(raw) {
  const text = Buffer.isBuffer(raw) ? raw.toString("utf8") : raw;
  const trimmed = text.replace(/^\uFEFF/, "").trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === "object" && parsed.encrypted === true && !parsed.tracks) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }
  const hasNullByte = text.includes("\0");
  const looksBase64 = /^[A-Za-z0-9+/=\s_-]{32,}$/.test(trimmed.slice(0, 256));
  const hasNonPrintable = /[\x00-\x08\x0E-\x1F]/.test(text.slice(0, 128));
  return hasNullByte || looksBase64 || hasNonPrintable;
}
function asRecord(v) {
  return v && typeof v === "object" && !Array.isArray(v) ? v : null;
}
function asArray(v) {
  return Array.isArray(v) ? v : [];
}
function str(v, fallback = "") {
  return typeof v === "string" ? v : fallback;
}
function num(v, fallback = 0) {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}
function extractCapCutText(contentRaw) {
  const raw = str(contentRaw);
  if (!raw) return { text: "" };
  const trimmed = raw.trim();
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed);
      const text = str(parsed.text);
      const styles = asArray(parsed.styles);
      const firstStyle = asRecord(styles[0]);
      const fontSize = firstStyle ? num(firstStyle.size, 0) || void 0 : void 0;
      const bold = firstStyle && typeof firstStyle.bold === "boolean" ? firstStyle.bold : void 0;
      let color;
      const fill = asRecord(firstStyle?.fill);
      const fillContent = asRecord(fill?.content);
      const solid = asRecord(fillContent?.solid);
      const rgb = asArray(solid?.color);
      if (rgb.length === 3 && rgb.every((c) => typeof c === "number")) {
        const hex = rgb.map((c) => Math.max(0, Math.min(255, Math.round(c * 255))).toString(16).padStart(2, "0")).join("");
        color = `#${hex.toUpperCase()}`;
      }
      return { text, fontSize, color, bold };
    } catch {
      return { text: trimmed.replace(/<[^>]+>/g, "").trim() };
    }
  }
  return { text: trimmed.replace(/<[^>]+>/g, "").trim() };
}
function inferAudioTrackKind(trackName, clips, audioIndex) {
  const lowered = trackName.toLowerCase();
  if (lowered.includes("bgm") || lowered.includes("music") || lowered.includes("\u914D\u4E50")) {
    return "bgm";
  }
  if (lowered.includes("voice") || lowered.includes("vo") || lowered.includes("narration") || lowered.includes("\u914D\u97F3") || lowered.includes("\u53E3\u64AD")) {
    return "voiceover";
  }
  const hasMusicClip = clips.some((c) => /bgm|music|track|beat|lofi|配乐/i.test(c.name));
  if (hasMusicClip) return "bgm";
  const hasVoiceClip = clips.some((c) => /voice|vo|narration|speech|配音/i.test(c.name));
  if (hasVoiceClip) return "voiceover";
  return audioIndex === 0 ? "audio" : "bgm";
}
function parseCapCutKeyframes(rawList) {
  const kfMap = {};
  for (const entry of asArray(rawList)) {
    const rec = asRecord(entry);
    if (!rec) continue;
    const propType = str(rec.property_type);
    const channel = CAPCUT_KF_TYPE_TO_CHANNEL[propType];
    if (!channel) continue;
    const points = [];
    for (const rawPt of asArray(rec.keyframe_list)) {
      const pt = asRecord(rawPt);
      if (!pt) continue;
      const offsetUs = Math.max(0, Math.round(num(pt.time_offset, 0)));
      const vals = asArray(pt.values);
      const rawVal = typeof vals[0] === "number" ? vals[0] : num(pt.value, NaN);
      if (!Number.isFinite(rawVal)) continue;
      const value = channel === "volumeDb" ? gainToDb(rawVal) : rawVal;
      const curveType = str(pt.curveType).toLowerCase();
      const interpolation = curveType.includes("bezier") ? "bezier" : curveType.includes("ease") ? "ease" : curveType.includes("hold") ? "hold" : "linear";
      points.push({ offset: fromMicroseconds(offsetUs), value, interpolation });
    }
    if (points.length > 0) {
      points.sort((a, b) => compareRational(a.offset, b.offset));
      kfMap[channel] = points;
    }
  }
  return hasClipKeyframes(kfMap) ? kfMap : void 0;
}
function serializeCapCutKeyframes(kf, newId) {
  if (!kf) return [];
  const out = [];
  for (const [channel, points] of Object.entries(kf)) {
    if (!points || points.length === 0) continue;
    const propType = CHANNEL_TO_CAPCUT_KF_TYPE[channel];
    if (!propType) continue;
    out.push({
      id: hexId(newId),
      material_id: "",
      property_type: propType,
      keyframe_list: points.map((pt) => ({
        id: hexId(newId),
        time_offset: Math.max(0, toMicroseconds(pt.offset)),
        values: [channel === "volumeDb" ? dbToGain(pt.value) : pt.value],
        curveType: pt.interpolation === "bezier" ? "Bezier" : pt.interpolation === "ease" ? "Ease" : "Line",
        graphID: "",
        left_control: { x: 0, y: 0 },
        right_control: { x: 0, y: 0 }
      }))
    });
  }
  return out;
}
function parseCapCutCrop(rawCrop) {
  const c = asRecord(rawCrop);
  if (!c) return void 0;
  const left = Math.max(0, Math.min(1, num(c.upper_left_x, 0)));
  const top = Math.max(0, Math.min(1, num(c.upper_left_y, 0)));
  const right = Math.max(0, Math.min(1, 1 - num(c.upper_right_x, 1)));
  const bottom = Math.max(0, Math.min(1, 1 - num(c.lower_left_y, 1)));
  const crop = {
    left: Math.round(left * 1e4) / 1e4,
    right: Math.round(right * 1e4) / 1e4,
    top: Math.round(top * 1e4) / 1e4,
    bottom: Math.round(bottom * 1e4) / 1e4
  };
  return isNonIdentityCrop(crop) ? crop : void 0;
}
function parseTimerange(raw) {
  const r = asRecord(raw);
  if (!r) return null;
  const startUs = Math.max(0, Math.round(num(r.start, 0)));
  const durationUs = Math.max(0, Math.round(num(r.duration, 0)));
  if (durationUs <= 0) return null;
  return { startUs, durationUs };
}
function parseCapCutDraft(rawContent, opts) {
  let root;
  if (typeof rawContent === "string") {
    if (isEncryptedCapCutContent(rawContent)) {
      throw new EncryptedCapCutDraftError(opts?.filePath);
    }
    try {
      const parsed = JSON.parse(rawContent);
      const rec = asRecord(parsed);
      if (!rec) throw new Error("CapCut draft_content.json must be a JSON object");
      root = rec;
    } catch (err) {
      if (err instanceof EncryptedCapCutDraftError) throw err;
      throw new Error(
        `Failed to parse CapCut draft_content.json: ${err instanceof Error ? err.message : String(err)}`
      );
    }
  } else {
    root = rawContent;
  }
  let meta = null;
  if (typeof opts?.metaInfo === "string") {
    try {
      meta = asRecord(JSON.parse(opts.metaInfo));
    } catch {
      meta = null;
    }
  } else if (opts?.metaInfo) {
    meta = opts.metaInfo;
  }
  const canvas = asRecord(root.canvas_config);
  const width = num(canvas?.width, 1920) || 1920;
  const height = num(canvas?.height, 1080) || 1080;
  const fpsVal = num(root.fps, 30) || 30;
  const fps = frameRateFromNumber(fpsVal);
  const draftName = opts?.name || str(meta?.draft_name) || str(root.name) || opts?.fallbackName || "CapCut Draft";
  const materials = asRecord(root.materials) ?? {};
  const videoMatMap = /* @__PURE__ */ new Map();
  const audioMatMap = /* @__PURE__ */ new Map();
  const textMatMap = /* @__PURE__ */ new Map();
  const speedMatMap = /* @__PURE__ */ new Map();
  const transitionMatMap = /* @__PURE__ */ new Map();
  const audioFadeMatMap = /* @__PURE__ */ new Map();
  const videoCropByMatId = /* @__PURE__ */ new Map();
  const proprietaryMatMap = /* @__PURE__ */ new Map();
  const assets = [];
  const assetById = /* @__PURE__ */ new Map();
  for (const item of asArray(materials.videos)) {
    const m = asRecord(item);
    if (!m) continue;
    const id = str(m.id);
    if (!id) continue;
    videoMatMap.set(id, m);
    const path = str(m.path) || str(m.media_path);
    const name = str(m.material_name) || (path ? basename2(path) : id);
    const rawType = str(m.type, "video").toLowerCase();
    const mediaType = rawType === "photo" || rawType === "image" ? "image" : "video";
    const parsedCrop = parseCapCutCrop(m.crop);
    if (parsedCrop) videoCropByMatId.set(id, parsedCrop);
    const reelName = str(m.reel_name) || synthesizeReelName(path || name, assets.length + 1);
    const asset = {
      id,
      name,
      path,
      reelName,
      mediaType,
      duration: fromMicroseconds(Math.max(1e6, num(m.duration, 0))),
      width: num(m.width, width) || width,
      height: num(m.height, height) || height,
      hasVideo: true,
      hasAudio: mediaType === "video"
    };
    assets.push(asset);
    assetById.set(id, asset);
  }
  for (const item of asArray(materials.audios)) {
    const m = asRecord(item);
    if (!m) continue;
    const id = str(m.id);
    if (!id) continue;
    audioMatMap.set(id, m);
    const path = str(m.path) || str(m.media_path);
    const name = str(m.name) || str(m.material_name) || (path ? basename2(path) : id);
    const reelName = str(m.reel_name) || synthesizeReelName(path || name, assets.length + 1);
    const asset = {
      id,
      name,
      path,
      reelName,
      mediaType: "audio",
      duration: fromMicroseconds(Math.max(1e6, num(m.duration, 0))),
      hasVideo: false,
      hasAudio: true
    };
    assets.push(asset);
    assetById.set(id, asset);
  }
  for (const item of asArray(materials.audio_fades)) {
    const m = asRecord(item);
    if (!m) continue;
    const id = str(m.id);
    if (!id) continue;
    const fadeInUs = Math.max(0, Math.round(num(m.fade_in_duration, 0)));
    const fadeOutUs = Math.max(0, Math.round(num(m.fade_out_duration, 0)));
    if (fadeInUs > 0 || fadeOutUs > 0) {
      audioFadeMatMap.set(id, {
        ...fadeInUs > 0 ? { fadeIn: fromMicroseconds(fadeInUs) } : {},
        ...fadeOutUs > 0 ? { fadeOut: fromMicroseconds(fadeOutUs) } : {}
      });
    }
  }
  for (const item of asArray(materials.texts)) {
    const m = asRecord(item);
    if (!m) continue;
    const id = str(m.id);
    if (id) textMatMap.set(id, m);
  }
  for (const item of asArray(materials.speeds)) {
    const m = asRecord(item);
    if (!m) continue;
    const id = str(m.id);
    const speed = num(m.speed, 1);
    if (id && speed > 0) speedMatMap.set(id, speed);
  }
  for (const item of asArray(materials.transitions)) {
    const m = asRecord(item);
    if (!m) continue;
    const id = str(m.id);
    if (id) {
      transitionMatMap.set(id, {
        name: str(m.name, "dissolve"),
        durationUs: num(m.duration, 5e5)
      });
    }
  }
  const proprietaryBuckets = [
    { key: "video_effects", category: "effect" },
    { key: "effects", category: "filter" },
    { key: "stickers", category: "sticker" },
    { key: "material_animations", category: "animation" },
    { key: "audio_effects", category: "audio_effect" },
    { key: "text_templates", category: "text_template" },
    { key: "hsl", category: "color" }
  ];
  for (const bucket of proprietaryBuckets) {
    for (const item of asArray(materials[bucket.key])) {
      const m = asRecord(item);
      if (!m) continue;
      const id = str(m.id);
      if (!id) continue;
      const name = str(m.name) || str(m.effect_name) || str(m.title) || str(m.category_name) || `CapCut ${bucket.category} (${id.slice(0, 6)})`;
      proprietaryMatMap.set(id, {
        id,
        name,
        category: bucket.category,
        sourceFormat: "capcut",
        ...m.value !== void 0 ? { params: { value: m.value } } : {}
      });
    }
  }
  const tracks = [];
  const markers = [];
  const rawTimeMarks = [
    ...asArray(materials.time_marks),
    ...asArray(root.time_marks)
  ];
  for (let i = 0; i < rawTimeMarks.length; i++) {
    const tm = asRecord(rawTimeMarks[i]);
    if (!tm) continue;
    const timeUs = num(tm.time, num(tm.start, -1));
    if (timeUs < 0) continue;
    const validColors = /* @__PURE__ */ new Set([
      "blue",
      "cyan",
      "green",
      "yellow",
      "orange",
      "red",
      "pink",
      "purple"
    ]);
    const colorRaw = str(tm.color, "blue").toLowerCase();
    const color = validColors.has(colorRaw) ? colorRaw : "blue";
    markers.push({
      id: str(tm.id, `m-${i + 1}`),
      name: str(tm.title) || str(tm.name, `Marker ${i + 1}`),
      note: str(tm.note) || str(tm.content, ""),
      time: fromMicroseconds(timeUs),
      color,
      origin: str(tm.origin) === "cutbridge-downgrade" ? "cutbridge-downgrade" : "user"
    });
  }
  const pendingTrackEffects = [];
  let videoIdx = 0;
  let audioIdx = 0;
  let subtitleIdx = 0;
  for (const rawTrack of asArray(root.tracks)) {
    const t = asRecord(rawTrack);
    if (!t) continue;
    const tType = str(t.type).toLowerCase();
    const tId = str(t.id, `track-${tracks.length + 1}`);
    const tName = str(t.name);
    const segments = asArray(t.segments);
    if (tType === "effect" || tType === "filter" || tType === "sticker") {
      for (const rawSeg of segments) {
        const seg = asRecord(rawSeg);
        if (!seg) continue;
        const tr = parseTimerange(seg.target_timerange);
        if (!tr) continue;
        const matId = str(seg.material_id);
        const found = proprietaryMatMap.get(matId);
        const eff = found ?? {
          id: matId || str(seg.id, `eff-${pendingTrackEffects.length + 1}`),
          name: `${tType === "sticker" ? "Sticker" : tType === "filter" ? "Filter" : "Effect"} (${(matId || "unknown").slice(0, 8)})`,
          category: tType === "sticker" ? "sticker" : tType === "filter" ? "filter" : "effect",
          sourceFormat: "capcut"
        };
        pendingTrackEffects.push({
          startUs: tr.startUs,
          endUs: tr.startUs + tr.durationUs,
          effect: eff
        });
      }
      continue;
    }
    if (tType === "video") {
      const clips = [];
      for (const rawSeg of segments) {
        const seg = asRecord(rawSeg);
        if (!seg) continue;
        const target = parseTimerange(seg.target_timerange);
        if (!target) continue;
        const source = parseTimerange(seg.source_timerange) ?? {
          startUs: 0,
          durationUs: target.durationUs
        };
        const matId = str(seg.material_id);
        const asset = assetById.get(matId);
        const extraRefs = asArray(seg.extra_material_refs).map((x) => str(x));
        let speed = num(seg.speed, 1);
        const effects = [];
        let transitionOut;
        let audioFade;
        for (const refId of extraRefs) {
          const sp = speedMatMap.get(refId);
          if (sp !== void 0 && sp > 0) speed = sp;
          const tr = transitionMatMap.get(refId);
          if (tr) {
            transitionOut = {
              type: tr.name,
              duration: fromMicroseconds(tr.durationUs)
            };
          }
          const fade = audioFadeMatMap.get(refId);
          if (fade) audioFade = fade;
          const prop = proprietaryMatMap.get(refId);
          if (prop) effects.push(prop);
        }
        const clipObj = asRecord(seg.clip);
        const scaleObj = asRecord(clipObj?.scale);
        const transObj = asRecord(clipObj?.transform);
        const flipObj = asRecord(clipObj?.flip);
        const transform = {
          x: num(transObj?.x, 0),
          y: num(transObj?.y, 0),
          scaleX: num(scaleObj?.x, 1),
          scaleY: num(scaleObj?.y, 1),
          rotation: num(clipObj?.rotation, 0),
          ...flipObj?.horizontal ? { flipH: true } : {},
          ...flipObj?.vertical ? { flipV: true } : {}
        };
        const crop = parseCapCutCrop(clipObj?.crop) ?? videoCropByMatId.get(matId);
        const keyframes = parseCapCutKeyframes(seg.common_keyframes);
        const opacity = clipObj ? Math.max(0, Math.min(1, num(clipObj.alpha, 1))) : 1;
        const volumeGain = num(seg.volume, 1);
        const volumeDb = gainToDb(volumeGain);
        const enabled = seg.visible !== false;
        clips.push({
          id: str(seg.id, `v-${videoIdx}-${clips.length + 1}`),
          name: asset?.name ?? `Video Clip ${clips.length + 1}`,
          assetId: asset?.id,
          sourcePath: asset?.path,
          reelName: asset?.reelName ?? synthesizeReelName(asset?.path || asset?.name || `v-${clips.length + 1}`),
          sourceIn: fromMicroseconds(source.startUs),
          sourceOut: fromMicroseconds(source.startUs + source.durationUs),
          timelineIn: fromMicroseconds(target.startUs),
          timelineOut: fromMicroseconds(target.startUs + target.durationUs),
          speed,
          volumeDb,
          opacity,
          enabled,
          transform,
          ...crop ? { crop } : {},
          ...keyframes ? { keyframes } : {},
          ...audioFade ? { audioFade } : {},
          ...transitionOut ? { transitionOut } : {},
          ...effects.length > 0 ? { effects } : {}
        });
      }
      const kind = videoIdx === 0 ? "video" : "overlay";
      tracks.push({
        id: tId,
        name: tName || (videoIdx === 0 ? "V1 Main" : `V${videoIdx + 1} Overlay`),
        kind,
        index: videoIdx,
        muted: Boolean(t.attribute === 1),
        clips
      });
      videoIdx++;
      continue;
    }
    if (tType === "audio") {
      const clips = [];
      for (const rawSeg of segments) {
        const seg = asRecord(rawSeg);
        if (!seg) continue;
        const target = parseTimerange(seg.target_timerange);
        if (!target) continue;
        const source = parseTimerange(seg.source_timerange) ?? {
          startUs: 0,
          durationUs: target.durationUs
        };
        const matId = str(seg.material_id);
        const asset = assetById.get(matId);
        const extraRefs = asArray(seg.extra_material_refs).map((x) => str(x));
        let speed = num(seg.speed, 1);
        let audioFade;
        const effects = [];
        for (const refId of extraRefs) {
          const sp = speedMatMap.get(refId);
          if (sp !== void 0 && sp > 0) speed = sp;
          const fade = audioFadeMatMap.get(refId);
          if (fade) audioFade = fade;
          const prop = proprietaryMatMap.get(refId);
          if (prop) effects.push(prop);
        }
        const keyframes = parseCapCutKeyframes(seg.common_keyframes);
        const volumeGain = num(seg.volume, 1);
        clips.push({
          id: str(seg.id, `a-${audioIdx}-${clips.length + 1}`),
          name: asset?.name ?? `Audio Clip ${clips.length + 1}`,
          assetId: asset?.id,
          sourcePath: asset?.path,
          reelName: asset?.reelName ?? synthesizeReelName(asset?.path || asset?.name || `a-${clips.length + 1}`),
          sourceIn: fromMicroseconds(source.startUs),
          sourceOut: fromMicroseconds(source.startUs + source.durationUs),
          timelineIn: fromMicroseconds(target.startUs),
          timelineOut: fromMicroseconds(target.startUs + target.durationUs),
          speed,
          volumeDb: gainToDb(volumeGain),
          opacity: 1,
          enabled: seg.visible !== false,
          ...keyframes ? { keyframes } : {},
          ...audioFade ? { audioFade } : {},
          ...effects.length > 0 ? { effects } : {}
        });
      }
      const kind = inferAudioTrackKind(tName, clips, audioIdx);
      tracks.push({
        id: tId,
        name: tName || (kind === "voiceover" ? "A1 Voiceover" : kind === "bgm" ? `A${audioIdx + 1} BGM` : `A${audioIdx + 1} Audio`),
        kind,
        index: audioIdx,
        muted: Boolean(t.attribute === 1),
        clips
      });
      audioIdx++;
      continue;
    }
    if (tType === "text") {
      const clips = [];
      for (const rawSeg of segments) {
        const seg = asRecord(rawSeg);
        if (!seg) continue;
        const target = parseTimerange(seg.target_timerange);
        if (!target) continue;
        const matId = str(seg.material_id);
        const textMat = textMatMap.get(matId);
        const extracted = extractCapCutText(textMat?.content);
        if (!extracted.text) continue;
        const clipObj = asRecord(seg.clip);
        const transObj = asRecord(clipObj?.transform);
        const extraRefs = asArray(seg.extra_material_refs).map((x) => str(x));
        const effects = [];
        for (const refId of extraRefs) {
          const prop = proprietaryMatMap.get(refId);
          if (prop) effects.push(prop);
        }
        clips.push({
          id: str(seg.id, `t-${subtitleIdx}-${clips.length + 1}`),
          name: extracted.text.split("\n")[0].slice(0, 40),
          sourceIn: zeroTime(1e6),
          sourceOut: fromMicroseconds(target.durationUs),
          timelineIn: fromMicroseconds(target.startUs),
          timelineOut: fromMicroseconds(target.startUs + target.durationUs),
          speed: 1,
          volumeDb: 0,
          opacity: clipObj ? Math.max(0, Math.min(1, num(clipObj.alpha, 1))) : 1,
          enabled: seg.visible !== false,
          text: extracted.text,
          textStyle: {
            ...extracted.fontSize !== void 0 ? { fontSize: extracted.fontSize } : {},
            ...extracted.color ? { color: extracted.color } : {},
            ...extracted.bold !== void 0 ? { bold: extracted.bold } : {},
            ...transObj && typeof transObj.y === "number" ? { positionY: transObj.y } : {}
          },
          ...effects.length > 0 ? { effects } : {}
        });
      }
      if (clips.length > 0) {
        tracks.push({
          id: tId,
          name: tName || (subtitleIdx === 0 ? "T1 Subtitles" : `T${subtitleIdx + 1} Text`),
          kind: "subtitle",
          index: subtitleIdx,
          clips
        });
        subtitleIdx++;
      }
    }
  }
  const primaryVideoTrack = tracks.find((t) => t.kind === "video");
  for (const item of pendingTrackEffects) {
    let attached = false;
    if (primaryVideoTrack) {
      for (const clip of primaryVideoTrack.clips) {
        const cStart = toMicroseconds(clip.timelineIn);
        const cEnd = toMicroseconds(clip.timelineOut);
        if (item.startUs < cEnd && item.endUs > cStart) {
          clip.effects = clip.effects ?? [];
          clip.effects.push(item.effect);
          attached = true;
          break;
        }
      }
    }
    if (!attached) {
      markers.push({
        id: `eff-marker-${item.effect.id}`,
        name: `[CapCut ${item.effect.category}] ${item.effect.name}`,
        note: `Track-level CapCut ${item.effect.category} from ${(item.startUs / 1e6).toFixed(2)}s to ${(item.endUs / 1e6).toFixed(2)}s`,
        time: fromMicroseconds(item.startUs),
        duration: fromMicroseconds(Math.max(0, item.endUs - item.startUs)),
        color: "yellow",
        origin: "user"
      });
    }
  }
  return {
    schemaVersion: "1.0",
    id: str(root.id, str(meta?.draft_id, randomUUID().toUpperCase())),
    name: draftName,
    sourceFormat: "capcut",
    fps,
    width,
    height,
    audioSampleRate: 48e3,
    assets,
    tracks,
    markers,
    metadata: {
      ...opts?.filePath ? { originalFilePath: opts.filePath } : {},
      capcutVersion: str(root.new_version, "110.0.0")
    }
  };
}
function hexId(idGen) {
  return idGen().replace(/-/g, "");
}
function parseHexToRgbFloat(hex) {
  if (!hex) return [1, 1, 1];
  const clean = hex.replace(/^#/, "");
  if (clean.length !== 6) return [1, 1, 1];
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  if ([r, g, b].some((v) => !Number.isFinite(v))) return [1, 1, 1];
  return [r, g, b];
}
function serializeCapCutDraft(ir, opts) {
  const newId = opts?.idGen ?? (() => randomUUID());
  const totalDurUs = toMicroseconds(computeTimelineDuration(ir));
  const fpsNum = Math.round(frameRateToNumber(ir.fps) * 1e3) / 1e3;
  const videoMaterials = [];
  const audioMaterials = [];
  const audioFadeMaterials = [];
  const textMaterials = [];
  const speedMaterials = [];
  const transitionMaterials = [];
  function registerAudioFade(fade) {
    if (!hasAudioFade(fade) || !fade) return null;
    const fadeId = hexId(newId);
    audioFadeMaterials.push({
      id: fadeId,
      type: "audio_fade",
      fade_in_duration: fade.fadeIn ? Math.max(0, toMicroseconds(fade.fadeIn)) : 0,
      fade_out_duration: fade.fadeOut ? Math.max(0, toMicroseconds(fade.fadeOut)) : 0
    });
    return fadeId;
  }
  function buildCapCutCrop(crop) {
    const l = crop?.left ?? 0;
    const r = crop?.right ?? 0;
    const t = crop?.top ?? 0;
    const b = crop?.bottom ?? 0;
    return {
      upper_left_x: l,
      upper_left_y: t,
      upper_right_x: Math.max(l, 1 - r),
      upper_right_y: t,
      lower_left_x: l,
      lower_left_y: Math.max(t, 1 - b),
      lower_right_x: Math.max(l, 1 - r),
      lower_right_y: Math.max(t, 1 - b)
    };
  }
  const assetMatIdMap = /* @__PURE__ */ new Map();
  const pathMatIdMap = /* @__PURE__ */ new Map();
  function ensureVideoMaterial(clip) {
    if (clip.assetId && assetMatIdMap.has(clip.assetId)) {
      return assetMatIdMap.get(clip.assetId);
    }
    const key = clip.sourcePath || clip.name;
    if (pathMatIdMap.has(`v:${key}`)) {
      return pathMatIdMap.get(`v:${key}`);
    }
    const asset = ir.assets.find((a) => a.id === clip.assetId);
    const matId = hexId(newId);
    const minDurUs = Math.max(
      toMicroseconds(clip.sourceOut),
      asset ? toMicroseconds(asset.duration) : 0,
      1e6
    );
    videoMaterials.push({
      audio_fade: null,
      category_id: "",
      category_name: "local",
      check_flag: 63487,
      crop: buildCapCutCrop(clip.crop),
      crop_ratio: "free",
      crop_scale: 1,
      duration: minDurUs,
      height: asset?.height ?? ir.height,
      id: matId,
      local_material_id: "",
      material_id: matId,
      material_name: asset?.name ?? clip.name,
      media_path: "",
      path: clip.sourcePath ?? asset?.path ?? "",
      reel_name: clip.reelName ?? asset?.reelName ?? synthesizeReelName(clip.sourcePath || clip.name),
      type: asset?.mediaType === "image" ? "photo" : "video",
      width: asset?.width ?? ir.width
    });
    if (clip.assetId) assetMatIdMap.set(clip.assetId, matId);
    pathMatIdMap.set(`v:${key}`, matId);
    return matId;
  }
  function ensureAudioMaterial(clip) {
    if (clip.assetId && assetMatIdMap.has(clip.assetId)) {
      return assetMatIdMap.get(clip.assetId);
    }
    const key = clip.sourcePath || clip.name;
    if (pathMatIdMap.has(`a:${key}`)) {
      return pathMatIdMap.get(`a:${key}`);
    }
    const asset = ir.assets.find((a) => a.id === clip.assetId);
    const matId = hexId(newId);
    const minDurUs = Math.max(
      toMicroseconds(clip.sourceOut),
      asset ? toMicroseconds(asset.duration) : 0,
      1e6
    );
    audioMaterials.push({
      app_id: 0,
      category_id: "",
      category_name: "local",
      check_flag: 1,
      duration: minDurUs,
      id: matId,
      local_material_id: "",
      music_id: "",
      name: asset?.name ?? clip.name,
      path: clip.sourcePath ?? asset?.path ?? "",
      type: "extract_music"
    });
    if (clip.assetId) assetMatIdMap.set(clip.assetId, matId);
    pathMatIdMap.set(`a:${key}`, matId);
    return matId;
  }
  const outTracks = [];
  let renderIndex = 0;
  for (const track of ir.tracks) {
    if (track.kind === "video" || track.kind === "overlay") {
      const segs = [];
      for (const clip of track.clips) {
        const matId = ensureVideoMaterial(clip);
        const speedId = hexId(newId);
        const speed = clip.speed > 0 ? clip.speed : 1;
        speedMaterials.push({
          curve_speed: null,
          id: speedId,
          mode: 0,
          speed,
          type: "speed"
        });
        const extraRefs = [speedId];
        if (clip.transitionOut) {
          const transId = hexId(newId);
          transitionMaterials.push({
            id: transId,
            name: clip.transitionOut.type,
            duration: Math.max(1e5, toMicroseconds(clip.transitionOut.duration)),
            type: "transition",
            is_overlap: true
          });
          extraRefs.push(transId);
        }
        const fadeId = registerAudioFade(clip.audioFade);
        if (fadeId) extraRefs.push(fadeId);
        const tStart = toMicroseconds(clip.timelineIn);
        const tDur = Math.max(1, toMicroseconds(clip.timelineOut) - tStart);
        const sStart = toMicroseconds(clip.sourceIn);
        const rawSDur = toMicroseconds(clip.sourceOut) - sStart;
        const sDur = rawSDur > 0 ? rawSDur : Math.max(1, toMicroseconds(scaleRational(fromMicroseconds(tDur), speed)));
        const vm = videoMaterials.find((v) => v.id === matId);
        if (vm && typeof vm.duration === "number" && sStart + sDur > vm.duration) {
          vm.duration = sStart + sDur;
        }
        const tr = clip.transform;
        segs.push({
          enable_adjust: true,
          enable_color_correct_adjust: false,
          enable_color_curves: true,
          enable_color_match_adjust: false,
          enable_color_wheels: true,
          enable_lut: true,
          enable_smart_color_adjust: false,
          last_nonzero_volume: dbToGain(clip.volumeDb),
          reverse: false,
          track_attribute: track.muted ? 1 : 0,
          track_render_index: renderIndex,
          visible: clip.enabled,
          id: hexId(newId),
          material_id: matId,
          target_timerange: { start: tStart, duration: tDur },
          source_timerange: { start: sStart, duration: sDur },
          common_keyframes: serializeCapCutKeyframes(clip.keyframes, newId),
          keyframe_refs: [],
          speed,
          volume: dbToGain(clip.volumeDb),
          extra_material_refs: extraRefs,
          is_tone_modify: false,
          clip: {
            alpha: clip.opacity,
            ...isNonIdentityCrop(clip.crop) ? { crop: buildCapCutCrop(clip.crop) } : {},
            flip: {
              horizontal: Boolean(tr?.flipH),
              vertical: Boolean(tr?.flipV)
            },
            rotation: tr?.rotation ?? 0,
            scale: { x: tr?.scaleX ?? 1, y: tr?.scaleY ?? 1 },
            transform: { x: tr?.x ?? 0, y: tr?.y ?? 0 }
          },
          uniform_scale: { on: true, value: tr?.scaleX ?? 1 },
          hdr_settings: { intensity: 1, mode: 1, nits: 1e3 },
          render_index: renderIndex
        });
      }
      outTracks.push({
        attribute: track.muted ? 1 : 0,
        flag: 0,
        id: hexId(newId),
        is_default_name: track.index === 0,
        name: track.name,
        segments: segs,
        type: "video"
      });
      renderIndex++;
      continue;
    }
    if (track.kind === "audio" || track.kind === "voiceover" || track.kind === "bgm") {
      const segs = [];
      for (const clip of track.clips) {
        const matId = ensureAudioMaterial(clip);
        const speedId = hexId(newId);
        const speed = clip.speed > 0 ? clip.speed : 1;
        speedMaterials.push({
          curve_speed: null,
          id: speedId,
          mode: 0,
          speed,
          type: "speed"
        });
        const tStart = toMicroseconds(clip.timelineIn);
        const tDur = Math.max(1, toMicroseconds(clip.timelineOut) - tStart);
        const sStart = toMicroseconds(clip.sourceIn);
        const rawSDur = toMicroseconds(clip.sourceOut) - sStart;
        const sDur = rawSDur > 0 ? rawSDur : tDur;
        const am = audioMaterials.find((a) => a.id === matId);
        if (am && typeof am.duration === "number" && sStart + sDur > am.duration) {
          am.duration = sStart + sDur;
        }
        const audioExtraRefs = [speedId];
        const aFadeId = registerAudioFade(clip.audioFade);
        if (aFadeId) audioExtraRefs.push(aFadeId);
        segs.push({
          id: hexId(newId),
          material_id: matId,
          target_timerange: { start: tStart, duration: tDur },
          source_timerange: { start: sStart, duration: sDur },
          speed,
          volume: dbToGain(clip.volumeDb),
          last_nonzero_volume: dbToGain(clip.volumeDb),
          visible: clip.enabled,
          extra_material_refs: audioExtraRefs,
          common_keyframes: serializeCapCutKeyframes(clip.keyframes, newId),
          keyframe_refs: [],
          render_index: 0
        });
      }
      outTracks.push({
        attribute: track.muted ? 1 : 0,
        flag: 0,
        id: hexId(newId),
        is_default_name: false,
        name: track.name,
        segments: segs,
        type: "audio"
      });
      continue;
    }
    if (track.kind === "subtitle") {
      const segs = [];
      for (const clip of track.clips) {
        const text = (clip.text ?? "").trim();
        if (!text) continue;
        const matId = hexId(newId);
        const rgb = parseHexToRgbFloat(clip.textStyle?.color);
        textMaterials.push({
          id: matId,
          type: "text",
          content: JSON.stringify({
            text,
            styles: [
              {
                range: [0, Array.from(text).length],
                size: clip.textStyle?.fontSize ?? 8,
                bold: clip.textStyle?.bold ?? true,
                italic: false,
                underline: false,
                fill: {
                  alpha: 1,
                  content: {
                    render_type: "solid",
                    solid: { alpha: 1, color: rgb }
                  }
                },
                strokes: []
              }
            ]
          }),
          typesetting: 0,
          alignment: 1,
          letter_spacing: 0,
          line_spacing: 0.02,
          line_feed: 1,
          line_max_width: 0.9,
          force_apply_line_max_width: false,
          global_alpha: clip.opacity,
          check_flag: 7
        });
        const tStart = toMicroseconds(clip.timelineIn);
        const tDur = Math.max(1, toMicroseconds(clip.timelineOut) - tStart);
        segs.push({
          id: hexId(newId),
          material_id: matId,
          target_timerange: { start: tStart, duration: tDur },
          visible: clip.enabled,
          extra_material_refs: [],
          render_index: 100 + renderIndex,
          clip: {
            alpha: clip.opacity,
            rotation: 0,
            scale: { x: 1, y: 1 },
            transform: { x: 0, y: clip.textStyle?.positionY ?? -0.68 },
            flip: { horizontal: false, vertical: false }
          }
        });
      }
      if (segs.length > 0) {
        outTracks.push({
          attribute: 0,
          flag: 0,
          id: hexId(newId),
          is_default_name: false,
          name: track.name || "Caption",
          segments: segs,
          type: "text"
        });
      }
    }
  }
  const timeMarks = ir.markers.map((m) => ({
    id: m.id,
    title: m.name,
    note: m.note,
    time: toMicroseconds(m.time),
    color: m.color,
    origin: m.origin ?? "user"
  }));
  const draftId = newId().toUpperCase();
  const draftContent = {
    canvas_config: {
      height: ir.height,
      ratio: "original",
      width: ir.width
    },
    color_space: 0,
    config: {
      adjust_max_index: 1,
      attachment_info: [],
      combination_max_index: 1,
      export_range: null,
      extract_audio_last_index: 1,
      lyrics_recognition_id: "",
      lyrics_sync: true,
      lyrics_taskinfo: [],
      maintrack_adsorb: true,
      material_save_mode: 0,
      multi_language_current: "none",
      multi_language_list: [],
      multi_language_main: "none",
      multi_language_mode: "none",
      original_sound_last_index: 1,
      record_audio_last_index: 1,
      sticker_max_index: 1,
      subtitle_keywords_config: null,
      subtitle_recognition_id: "",
      subtitle_sync: true,
      subtitle_taskinfo: [],
      system_font_list: [],
      video_mute: false,
      zoom_info_params: null
    },
    cover: null,
    create_time: 0,
    duration: totalDurUs,
    extra_info: null,
    fps: fpsNum,
    free_render_index_mode_on: false,
    group_container: null,
    id: draftId,
    keyframe_graph_list: [],
    keyframes: {
      adjusts: [],
      audios: [],
      effects: [],
      filters: [],
      handwrites: [],
      stickers: [],
      texts: [],
      videos: []
    },
    last_modified_platform: {
      app_id: 3704,
      app_source: "lv",
      app_version: "5.9.0",
      os: "mac"
    },
    platform: {
      app_id: 3704,
      app_source: "lv",
      app_version: "5.9.0",
      os: "mac"
    },
    materials: {
      ai_translates: [],
      audio_balances: [],
      audio_effects: [],
      audio_fades: audioFadeMaterials,
      audio_track_indexes: [],
      audios: audioMaterials,
      beats: [],
      canvases: [],
      chromas: [],
      color_curves: [],
      digital_humans: [],
      drafts: [],
      effects: [],
      flowers: [],
      green_screens: [],
      handwrites: [],
      hsl: [],
      images: [],
      log_color_wheels: [],
      loudnesses: [],
      manual_deformations: [],
      masks: [],
      material_animations: [],
      material_colors: [],
      multi_language_refs: [],
      placeholders: [],
      plugin_effects: [],
      primary_color_wheels: [],
      realtime_denoises: [],
      shapes: [],
      smart_crops: [],
      smart_relights: [],
      sound_channel_mappings: [],
      speeds: speedMaterials,
      stickers: [],
      tail_leaders: [],
      text_templates: [],
      texts: textMaterials,
      time_marks: timeMarks,
      transitions: transitionMaterials,
      video_effects: [],
      video_trackings: [],
      videos: videoMaterials,
      vocal_beautifys: [],
      vocal_separations: []
    },
    mutable_config: null,
    name: ir.name,
    new_version: "110.0.0",
    relationships: [],
    render_index_track_mode_on: false,
    retouch_cover: null,
    source: "default",
    static_cover_image_path: "",
    time_marks: timeMarks.length > 0 ? timeMarks : null,
    tracks: outTracks,
    update_time: 0,
    version: 36e4
  };
  const draftMetaInfo = {
    cloud_package_completed_time: "",
    draft_cloud_capcut_purchase_info: "",
    draft_cloud_last_action_download: false,
    draft_cloud_materials: [],
    draft_cloud_purchase_info: "",
    draft_cloud_template_id: "",
    draft_cloud_tutorial_info: "",
    draft_cloud_videocut_purchase_info: "",
    draft_cover: "",
    draft_deeplink_url: "",
    draft_enterprise_info: {
      draft_enterprise_extra: "",
      draft_enterprise_id: "",
      draft_enterprise_name: "",
      enterprise_material: []
    },
    draft_fold_path: "",
    draft_id: draftId,
    draft_is_ai_packaging_used: false,
    draft_is_ai_shorts: false,
    draft_is_ai_translate: false,
    draft_is_article_video_draft: false,
    draft_is_from_deeplink: "false",
    draft_is_invisible: false,
    draft_materials: [0, 1, 2, 3, 6, 7, 8].map((type) => ({ type, value: [] })),
    draft_materials_copied_info: [],
    draft_name: ir.name,
    draft_new_version: "",
    draft_removable_storage_device: "",
    draft_root_path: "",
    draft_segment_extra_info: [],
    draft_type: "",
    tm_draft_cloud_completed: "",
    tm_draft_cloud_modified: 0,
    tm_draft_removed: 0,
    tm_duration: totalDurUs
  };
  return { draftContent, draftMetaInfo };
}
var EncryptedCapCutDraftError, CAPCUT_KF_TYPE_TO_CHANNEL, CHANNEL_TO_CAPCUT_KF_TYPE;
var init_capcut = __esm({
  "src/adapters/capcut.ts"() {
    "use strict";
    init_ir();
    init_rational();
    EncryptedCapCutDraftError = class extends Error {
      code = "CAPCUT_DRAFT_ENCRYPTED";
      guidance;
      constructor(filePath) {
        const target = filePath ? ` (${filePath})` : "";
        const guidance = [
          "CapCut / Jianying 6.x+ encrypts draft_content.json on disk in newer builds.",
          "1. Check the same draft folder for plaintext fallback files: `template.json`, `draft_content.json.bak`, or `draft_info.json`.",
          "2. Or open the draft in CapCut/Jianying 5.9 (or export an SRT / copy via plaintext draft template) and pass that folder to `cutbridge convert`.",
          "3. Note: CutBridge ALWAYS writes plaintext CapCut/Jianying 5.9-compatible drafts that CapCut 6/7+ can still open directly!"
        ];
        super(
          `Encrypted CapCut/Jianying draft detected${target}: draft_content.json is not valid plaintext JSON.
${guidance.join("\n")}`
        );
        this.name = "EncryptedCapCutDraftError";
        this.guidance = guidance;
      }
    };
    CAPCUT_KF_TYPE_TO_CHANNEL = {
      KFTypePositionX: "positionX",
      KFTypePositionY: "positionY",
      KFTypeScaleX: "scaleX",
      KFTypeScaleY: "scaleY",
      KFTypeRotation: "rotation",
      KFTypeAlpha: "opacity",
      KFTypeVolume: "volumeDb"
    };
    CHANNEL_TO_CAPCUT_KF_TYPE = {
      positionX: "KFTypePositionX",
      positionY: "KFTypePositionY",
      scaleX: "KFTypeScaleX",
      scaleY: "KFTypeScaleY",
      rotation: "KFTypeRotation",
      opacity: "KFTypeAlpha",
      volumeDb: "KFTypeVolume"
    };
  }
});

// src/adapters/edl.ts
import { basename as basename3 } from "path";
function resolveColorToMarkerColor(name) {
  const c = name.toLowerCase();
  if (c.includes("yellow")) return "yellow";
  if (c.includes("red") || c.includes("rose")) return "red";
  if (c.includes("green") || c.includes("mint")) return "green";
  if (c.includes("cyan") || c.includes("sky")) return "cyan";
  if (c.includes("pink") || c.includes("fuchsia")) return "pink";
  if (c.includes("purple") || c.includes("lavender")) return "purple";
  if (c.includes("sand") || c.includes("lemon") || c.includes("orange")) return "orange";
  return "blue";
}
function markerColorToResolve(color) {
  switch (color) {
    case "yellow":
      return "ResolveColorYellow";
    case "red":
      return "ResolveColorRed";
    case "green":
      return "ResolveColorGreen";
    case "cyan":
      return "ResolveColorCyan";
    case "pink":
      return "ResolveColorPink";
    case "purple":
      return "ResolveColorPurple";
    case "orange":
      return "ResolveColorSand";
    default:
      return "ResolveColorBlue";
  }
}
function parseEdl(edlText, opts) {
  const lines = edlText.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").split("\n");
  let title = opts?.name || "EDL Timeline";
  let dropFrame = opts?.fps?.dropFrame ?? false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^TITLE:/i.test(trimmed)) {
      const t = trimmed.replace(/^TITLE:\s*/i, "").trim();
      if (t) title = t;
    } else if (/^FCM:\s*DROP\s*FRAME/i.test(trimmed)) {
      dropFrame = true;
    } else if (/^FCM:\s*NON-DROP\s*FRAME/i.test(trimmed)) {
      dropFrame = false;
    }
  }
  const fps = opts?.fps ? { ...opts.fps, dropFrame } : dropFrame ? { num: 3e4, den: 1001, dropFrame: true } : { num: 30, den: 1, dropFrame: false };
  const nominalFps = frameRateToNumber(fps);
  const videoClips = [];
  const audioClips = [];
  const markers = [];
  const assets = [];
  const assetByPath = /* @__PURE__ */ new Map();
  let lastClip = null;
  let lastTrackIsAudio = false;
  let minRecordIn = zeroTime(fps.num);
  let hasRecordIn = false;
  const eventRe = /^(\d{3})\s+(\S+)\s+(V|A\d?|AA\/V|AA|B)\s+(C|D|W\d+)\s+(?:(\d{3})\s+)?(\d{2}:\d{2}:\d{2}[:;]\d{2})\s+(\d{2}:\d{2}:\d{2}[:;]\d{2})\s+(\d{2}:\d{2}:\d{2}[:;]\d{2})\s+(\d{2}:\d{2}:\d{2}[:;]\d{2})/;
  const m2Re = /^M2\s+(\S+)\s+([0-9.]+)\s+(\d{2}:\d{2}:\d{2}[:;]\d{2})/;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || /^TITLE:/i.test(line) || /^FCM:/i.test(line)) continue;
    const ev = line.match(eventRe);
    if (ev) {
      const eventNum = ev[1];
      const reel = ev[2];
      const channel = ev[3];
      const transType = ev[4];
      const transDurFrames = ev[5] ? Number(ev[5]) : 0;
      const srcIn = parseTimecode(ev[6], fps);
      const srcOut = parseTimecode(ev[7], fps);
      const recIn = parseTimecode(ev[8], fps);
      const recOut = parseTimecode(ev[9], fps);
      if (!hasRecordIn || compareRational(recIn, minRecordIn) < 0) {
        minRecordIn = recIn;
        hasRecordIn = true;
      }
      const clip = {
        id: `edl-${eventNum}`,
        name: reel === "AX" || reel === "BL" ? `Event ${eventNum}` : reel,
        ...reel !== "AX" && reel !== "BL" ? { reelName: reel } : {},
        sourceIn: srcIn,
        sourceOut: srcOut,
        timelineIn: recIn,
        timelineOut: recOut,
        speed: 1,
        volumeDb: 0,
        opacity: 1,
        enabled: true,
        ...transType === "D" && transDurFrames > 0 ? { transitionIn: { type: "dissolve", duration: fromFrames(transDurFrames, fps) } } : {}
      };
      const isAudioOnly = /^A\d?$/i.test(channel) || channel === "AA";
      if (isAudioOnly) {
        audioClips.push(clip);
        lastTrackIsAudio = true;
      } else {
        videoClips.push(clip);
        lastTrackIsAudio = false;
      }
      lastClip = clip;
      continue;
    }
    const m2 = line.match(m2Re);
    if (m2 && lastClip) {
      const m2Fps = Number(m2[2]);
      if (Number.isFinite(m2Fps) && m2Fps > 0 && nominalFps > 0) {
        lastClip.speed = Math.round(m2Fps / nominalFps * 1e4) / 1e4;
      }
      continue;
    }
    if (/^\*\s*FROM CLIP NAME:/i.test(line) && lastClip) {
      const clipName = line.replace(/^\*\s*FROM CLIP NAME:\s*/i, "").trim();
      if (clipName) {
        lastClip.name = clipName;
      }
      continue;
    }
    if (/^\*\s*SOURCE FILE:/i.test(line) && lastClip) {
      const srcPath = line.replace(/^\*\s*SOURCE FILE:\s*/i, "").trim();
      if (srcPath) {
        lastClip.sourcePath = srcPath;
        let asset = assetByPath.get(srcPath);
        if (!asset) {
          asset = {
            id: `asset-${assets.length + 1}`,
            name: basename3(srcPath) || lastClip.name,
            path: srcPath,
            reelName: lastClip.reelName ?? synthesizeEdlReelName(srcPath, assets.length + 1),
            mediaType: lastTrackIsAudio ? "audio" : "video",
            duration: lastClip.sourceOut,
            hasVideo: !lastTrackIsAudio,
            hasAudio: true
          };
          assets.push(asset);
          assetByPath.set(srcPath, asset);
        }
        lastClip.assetId = asset.id;
      }
      continue;
    }
    if (line.includes("|C:") && line.includes("|M:")) {
      const colorMatch = line.match(/\|C:([^|]+)/);
      const nameMatch = line.match(/\|M:([^|]+)/);
      const durMatch = line.match(/\|D:(\d+)/);
      const noteMatch = line.match(/\|N:([^|]+)/);
      const tcMatch = line.match(/^(\d{2}:\d{2}:\d{2}[:;]\d{2})/);
      const mName = nameMatch ? nameMatch[1].trim() : `Marker ${markers.length + 1}`;
      const mTime = tcMatch ? parseTimecode(tcMatch[1], fps) : lastClip ? lastClip.timelineIn : zeroTime(fps.num);
      markers.push({
        id: `m-${markers.length + 1}`,
        name: mName,
        note: noteMatch ? noteMatch[1].trim() : "",
        time: mTime,
        ...durMatch ? { duration: fromFrames(Math.max(1, Number(durMatch[1])), fps) } : {},
        color: resolveColorToMarkerColor(colorMatch ? colorMatch[1].trim() : "Blue"),
        origin: mName.startsWith("[CutBridge]") ? "cutbridge-downgrade" : "user"
      });
    }
  }
  const oneHour = fromFrames(Math.round(3600 * nominalFps), fps);
  let startTimecode = fps.dropFrame ? "00:00:00;00" : "00:00:00:00";
  if (hasRecordIn && compareRational(minRecordIn, oneHour) >= 0) {
    startTimecode = formatTimecode(oneHour, fps);
    for (const c of [...videoClips, ...audioClips]) {
      c.timelineIn = subRational(c.timelineIn, oneHour);
      c.timelineOut = subRational(c.timelineOut, oneHour);
    }
    for (const m of markers) {
      if (compareRational(m.time, oneHour) >= 0) {
        m.time = subRational(m.time, oneHour);
      }
    }
  }
  const tracks = [];
  if (videoClips.length > 0) {
    tracks.push({
      id: "v1",
      name: "V1 Main",
      kind: "video",
      index: 0,
      clips: videoClips
    });
  }
  if (audioClips.length > 0) {
    tracks.push({
      id: "a1",
      name: "A1 Audio",
      kind: "audio",
      index: 0,
      clips: audioClips
    });
  }
  return {
    schemaVersion: "1.0",
    id: `edl-${Date.now()}`,
    name: title,
    sourceFormat: "edl",
    fps,
    width: 1920,
    height: 1080,
    startTimecode,
    assets,
    tracks,
    markers
  };
}
function serializeEdl(ir) {
  const fps = ir.fps;
  const nominalFps = frameRateToNumber(fps);
  const lines = [
    `TITLE: ${ir.name.replace(/[\r\n]+/g, " ")}`,
    `FCM: ${fps.dropFrame ? "DROP FRAME" : "NON-DROP FRAME"}`,
    ""
  ];
  const primaryVideo = ir.tracks.find((t) => t.kind === "video") ?? ir.tracks.find((t) => t.kind === "overlay");
  const primaryAudio = ir.tracks.find((t) => t.kind === "audio" || t.kind === "voiceover" || t.kind === "bgm");
  const events = [];
  for (const clip of primaryVideo?.clips ?? []) {
    events.push({ channel: "V", clip });
  }
  for (const clip of primaryAudio?.clips ?? []) {
    events.push({ channel: "A", clip });
  }
  let eventIdx = 1;
  const emittedMarkers = /* @__PURE__ */ new Set();
  for (const { channel, clip } of events) {
    const idx = eventIdx++;
    const numStr = String(idx).padStart(3, "0");
    const reel = synthesizeEdlReelName(clip.reelName || clip.sourcePath || clip.name, idx);
    const trans = clip.transitionIn ? "D" : "C";
    const transDur = clip.transitionIn ? String(Math.max(1, toFrames2(clip.transitionIn.duration, fps))).padStart(3, "0") : "";
    const srcIn = formatTimecode(clip.sourceIn, fps);
    const srcOut = formatTimecode(clip.sourceOut, fps);
    const recIn = formatTimecode(clip.timelineIn, fps);
    const recOut = formatTimecode(clip.timelineOut, fps);
    const transCol = trans === "D" ? `${trans}    ${transDur}` : `${trans}       `;
    lines.push(
      `${numStr}  ${reel.padEnd(8)} ${channel.padEnd(5)} ${transCol} ${srcIn} ${srcOut} ${recIn} ${recOut}`
    );
    if (clip.speed && Math.abs(clip.speed - 1) > 1e-3) {
      const m2Fps = (nominalFps * clip.speed).toFixed(1).padStart(5, "0");
      lines.push(`M2   ${reel.padEnd(8)} ${m2Fps}                ${srcIn}`);
    }
    lines.push(`* FROM CLIP NAME: ${clip.name}`);
    if (clip.sourcePath) {
      lines.push(`* SOURCE FILE: ${clip.sourcePath}`);
    }
    for (const m of ir.markers) {
      if (emittedMarkers.has(m.id)) continue;
      if (compareRational(m.time, clip.timelineIn) >= 0 && compareRational(m.time, clip.timelineOut) <= 0) {
        emittedMarkers.add(m.id);
        const durFrames = m.duration ? Math.max(1, toFrames2(m.duration, fps)) : 1;
        const cleanName = m.name.replace(/\|/g, "/");
        const cleanNote = m.note ? ` |N:${m.note.replace(/\|/g, "/")}` : "";
        lines.push(
          `${formatTimecode(m.time, fps)} |C:${markerColorToResolve(m.color)} |M:${cleanName} |D:${durFrames}${cleanNote}`
        );
      }
    }
    lines.push("");
  }
  for (const m of ir.markers) {
    if (emittedMarkers.has(m.id)) continue;
    const durFrames = m.duration ? Math.max(1, toFrames2(m.duration, fps)) : 1;
    const cleanName = m.name.replace(/\|/g, "/");
    const cleanNote = m.note ? ` |N:${m.note.replace(/\|/g, "/")}` : "";
    lines.push(
      `${formatTimecode(m.time, fps)} |C:${markerColorToResolve(m.color)} |M:${cleanName} |D:${durFrames}${cleanNote}`
    );
  }
  return `${lines.join("\n").trimEnd()}
`;
}
function toFrames2(rt, fps) {
  return Math.round(rt.value / rt.rate * frameRateToNumber(fps));
}
var init_edl = __esm({
  "src/adapters/edl.ts"() {
    "use strict";
    init_ir();
    init_rational();
  }
});

// src/core/xml.ts
function decodeXmlEntities(input) {
  return input.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (full, entity) => {
    switch (entity) {
      case "amp":
        return "&";
      case "lt":
        return "<";
      case "gt":
        return ">";
      case "quot":
        return '"';
      case "apos":
        return "'";
      default: {
        if (entity.startsWith("#x") || entity.startsWith("#X")) {
          const code = parseInt(entity.slice(2), 16);
          return Number.isFinite(code) ? String.fromCodePoint(code) : full;
        }
        if (entity.startsWith("#")) {
          const code = parseInt(entity.slice(1), 10);
          return Number.isFinite(code) ? String.fromCodePoint(code) : full;
        }
        return full;
      }
    }
  });
}
function escapeXmlAttr(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function escapeXmlText(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function parseXml(source) {
  const input = source.replace(/^\uFEFF/, "");
  const len = input.length;
  let pos = 0;
  const stack = [];
  let root = null;
  function skipWhitespace() {
    while (pos < len && /\s/.test(input[pos])) pos++;
  }
  function parseAttributes() {
    const attrs = {};
    while (pos < len) {
      skipWhitespace();
      const ch = input[pos];
      if (!ch || ch === ">" || ch === "/" || ch === "?") break;
      const nameStart = pos;
      while (pos < len && !/[\s=/>?]/.test(input[pos])) pos++;
      const name = input.slice(nameStart, pos);
      if (!name) break;
      skipWhitespace();
      let value = "";
      if (input[pos] === "=") {
        pos++;
        skipWhitespace();
        const quote = input[pos];
        if (quote === '"' || quote === "'") {
          pos++;
          const valStart = pos;
          while (pos < len && input[pos] !== quote) pos++;
          value = decodeXmlEntities(input.slice(valStart, pos));
          if (input[pos] === quote) pos++;
        } else {
          const valStart = pos;
          while (pos < len && !/[\s/>]/.test(input[pos])) pos++;
          value = decodeXmlEntities(input.slice(valStart, pos));
        }
      }
      attrs[name] = value;
    }
    return attrs;
  }
  while (pos < len) {
    const lt = input.indexOf("<", pos);
    if (lt === -1) {
      if (stack.length > 0) {
        const trailing = decodeXmlEntities(input.slice(pos));
        if (trailing.trim()) stack[stack.length - 1].text += trailing;
      }
      break;
    }
    if (lt > pos && stack.length > 0) {
      const rawText = input.slice(pos, lt);
      if (rawText.length > 0) {
        stack[stack.length - 1].text += decodeXmlEntities(rawText);
      }
    }
    pos = lt;
    if (input.startsWith("<?", pos)) {
      const end = input.indexOf("?>", pos + 2);
      if (end === -1) throw new Error("Unterminated XML processing instruction");
      pos = end + 2;
      continue;
    }
    if (input.startsWith("<!--", pos)) {
      const end = input.indexOf("-->", pos + 4);
      if (end === -1) throw new Error("Unterminated XML comment");
      pos = end + 3;
      continue;
    }
    if (input.startsWith("<![CDATA[", pos)) {
      const end = input.indexOf("]]>", pos + 9);
      if (end === -1) throw new Error("Unterminated XML CDATA section");
      if (stack.length > 0) {
        stack[stack.length - 1].text += input.slice(pos + 9, end);
      }
      pos = end + 3;
      continue;
    }
    if (input.startsWith("<!", pos)) {
      let depth = 0;
      pos += 2;
      while (pos < len) {
        const ch = input[pos];
        if (ch === "[") depth++;
        else if (ch === "]") depth = Math.max(0, depth - 1);
        else if (ch === ">" && depth === 0) {
          pos++;
          break;
        }
        pos++;
      }
      continue;
    }
    if (input.startsWith("</", pos)) {
      pos += 2;
      const gt = input.indexOf(">", pos);
      if (gt === -1) throw new Error("Unterminated XML closing tag");
      const closeTag = input.slice(pos, gt).trim();
      pos = gt + 1;
      const top = stack.pop();
      if (!top) {
        throw new Error(`Unexpected closing tag </${closeTag}>`);
      }
      if (top.tag !== closeTag) {
        throw new Error(`Mismatched XML closing tag: expected </${top.tag}>, got </${closeTag}>`);
      }
      if (top.children.length > 0 && !top.text.trim()) {
        top.text = "";
      }
      continue;
    }
    pos++;
    const tagStart = pos;
    while (pos < len && !/[\s/>]/.test(input[pos])) pos++;
    const tag = input.slice(tagStart, pos);
    if (!tag) {
      throw new Error(`Invalid XML tag at offset ${pos}`);
    }
    const attrs = parseAttributes();
    skipWhitespace();
    let selfClosing = false;
    if (input[pos] === "/") {
      selfClosing = true;
      pos++;
    }
    if (input[pos] !== ">") {
      throw new Error(`Expected '>' in XML tag <${tag}> at offset ${pos}`);
    }
    pos++;
    const elem = { tag, attrs, children: [], text: "" };
    if (stack.length > 0) {
      stack[stack.length - 1].children.push(elem);
    } else if (!root) {
      root = elem;
    }
    if (!selfClosing) {
      stack.push(elem);
    }
  }
  if (stack.length > 0) {
    throw new Error(`Unclosed XML tag <${stack[stack.length - 1].tag}>`);
  }
  if (!root) {
    throw new Error("Empty XML document");
  }
  return root;
}
function el(tag, attrs = {}, childrenOrText) {
  const cleanAttrs = {};
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== void 0) cleanAttrs[k] = String(v);
  }
  if (typeof childrenOrText === "string") {
    return { tag, attrs: cleanAttrs, children: [], text: childrenOrText };
  }
  return { tag, attrs: cleanAttrs, children: childrenOrText ?? [], text: "" };
}
function findChild(parent, tag) {
  return parent?.children.find((c) => c.tag === tag);
}
function findChildren(parent, tag) {
  return parent ? parent.children.filter((c) => c.tag === tag) : [];
}
function childText(parent, tag) {
  const child = findChild(parent, tag);
  return child ? child.text.trim() : void 0;
}
function serializeXml(root, opts) {
  const indentUnit = opts?.indent ?? "  ";
  const lines = [];
  if (opts?.declaration !== false) {
    lines.push('<?xml version="1.0" encoding="UTF-8"?>');
  }
  if (opts?.doctype) {
    lines.push(`<!DOCTYPE ${opts.doctype}>`);
  }
  function render(node, depth) {
    const pad = indentUnit.repeat(depth);
    const attrStr = Object.entries(node.attrs).map(([k, v]) => ` ${k}="${escapeXmlAttr(v)}"`).join("");
    if (node.children.length === 0 && node.text.length === 0) {
      lines.push(`${pad}<${node.tag}${attrStr}/>`);
      return;
    }
    if (node.children.length === 0) {
      lines.push(`${pad}<${node.tag}${attrStr}>${escapeXmlText(node.text)}</${node.tag}>`);
      return;
    }
    lines.push(`${pad}<${node.tag}${attrStr}>`);
    if (node.text.trim().length > 0) {
      lines.push(`${pad}${indentUnit}${escapeXmlText(node.text)}`);
    }
    for (const child of node.children) {
      render(child, depth + 1);
    }
    lines.push(`${pad}</${node.tag}>`);
  }
  render(root, 0);
  return `${lines.join("\n")}
`;
}
var init_xml = __esm({
  "src/core/xml.ts"() {
    "use strict";
  }
});

// src/adapters/fcpxml.ts
import { basename as basename4 } from "path";
function fileUrlToPath(src) {
  if (!src) return "";
  if (!src.startsWith("file://")) return src;
  try {
    const u = new URL(src);
    let p = decodeURIComponent(u.pathname);
    if (/^\/[A-Za-z]:\//.test(p)) p = p.slice(1);
    return p;
  } catch {
    return src.replace(/^file:\/\/localhost/, "").replace(/^file:\/\//, "");
  }
}
function pathToFileUrl(filePath) {
  if (!filePath) return "file:///untitled.mp4";
  if (filePath.startsWith("file://") || /^https?:\/\//i.test(filePath)) return filePath;
  const normalized = filePath.replace(/\\/g, "/");
  const prefixed = normalized.startsWith("/") ? normalized : `/${normalized}`;
  const encoded = prefixed.split("/").map((seg) => encodeURIComponent(seg)).join("/").replace(/%3A/gi, ":");
  return `file://${encoded}`;
}
function parseSpeedFromTimeMap(clipNode) {
  const timeMap = findChild(clipNode, "timeMap");
  if (!timeMap) return 1;
  const pts = findChildren(timeMap, "timept");
  if (pts.length < 2) return 1;
  const first = pts[0];
  const last = pts[pts.length - 1];
  const t0 = toSeconds(parseFcpxmlTime(first.attrs.time));
  const t1 = toSeconds(parseFcpxmlTime(last.attrs.time));
  const v0 = toSeconds(parseFcpxmlTime(first.attrs.value));
  const v1 = toSeconds(parseFcpxmlTime(last.attrs.value));
  const dt = t1 - t0;
  const dv = v1 - v0;
  if (dt > 0 && dv > 0) {
    return Math.round(dv / dt * 1e4) / 1e4;
  }
  return 1;
}
function parseTransform(clipNode) {
  const adj = findChild(clipNode, "adjust-transform");
  if (!adj) return void 0;
  const posParts = (adj.attrs.position ?? "0 0").trim().split(/\s+/).map(Number);
  const scaleParts = (adj.attrs.scale ?? "1 1").trim().split(/\s+/).map(Number);
  const rotation = Number(adj.attrs.rotation ?? "0");
  return {
    x: Number.isFinite(posParts[0]) ? posParts[0] : 0,
    y: Number.isFinite(posParts[1]) ? posParts[1] : 0,
    scaleX: Number.isFinite(scaleParts[0]) ? scaleParts[0] : 1,
    scaleY: Number.isFinite(scaleParts[1]) ? scaleParts[1] : 1,
    rotation: Number.isFinite(rotation) ? rotation : 0
  };
}
function parseVolumeDb(clipNode) {
  const vol = findChild(clipNode, "adjust-volume");
  if (!vol || !vol.attrs.amount) return 0;
  const parsed = Number(vol.attrs.amount.replace(/dB$/i, "").trim());
  return Number.isFinite(parsed) ? parsed : 0;
}
function parseOpacity(clipNode) {
  const blend = findChild(clipNode, "adjust-blend");
  if (!blend || !blend.attrs.amount) return 1;
  const parsed = Number(blend.attrs.amount.trim());
  return Number.isFinite(parsed) ? Math.max(0, Math.min(1, parsed)) : 1;
}
function parseCrop(clipNode) {
  const cropEl = findChild(clipNode, "adjust-crop");
  if (!cropEl) return void 0;
  const trim = findChild(cropEl, "trim-rect");
  if (!trim) return void 0;
  const pct = (raw) => {
    const n = Number(raw ?? "0");
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.round(Math.min(100, n) * 100) / 1e4;
  };
  const crop = {
    left: pct(trim.attrs.left),
    right: pct(trim.attrs.right),
    top: pct(trim.attrs.top),
    bottom: pct(trim.attrs.bottom)
  };
  return isNonIdentityCrop(crop) ? crop : void 0;
}
function parseAudioFade(clipNode) {
  const vol = findChild(clipNode, "adjust-volume");
  if (!vol) return void 0;
  const fi = findChild(vol, "fadeIn");
  const fo = findChild(vol, "fadeOut");
  const fadeIn = fi?.attrs.duration ? parseFcpxmlTime(fi.attrs.duration) : void 0;
  const fadeOut = fo?.attrs.duration ? parseFcpxmlTime(fo.attrs.duration) : void 0;
  const fade = {
    ...fadeIn && toSeconds(fadeIn) > 0 ? { fadeIn } : {},
    ...fadeOut && toSeconds(fadeOut) > 0 ? { fadeOut } : {}
  };
  return hasAudioFade(fade) ? fade : void 0;
}
function parseFcpxmlKeyframes(clipNode, clipStart) {
  const kf = {};
  const zero = zeroTime(30);
  const relOffset = (timeAttr) => {
    const abs = parseFcpxmlTime(timeAttr ?? "0s");
    const rel = subRational(abs, clipStart);
    return compareRational(rel, zero) < 0 ? zero : rel;
  };
  const interpOf = (curve) => {
    const c = (curve ?? "").toLowerCase();
    if (c === "smooth") return "ease";
    return "linear";
  };
  const adjTransform = findChild(clipNode, "adjust-transform");
  if (adjTransform) {
    for (const param of findChildren(adjTransform, "param")) {
      const pName = (param.attrs.name ?? "").toLowerCase();
      const anim = findChild(param, "keyframeAnimation");
      if (!anim) continue;
      for (const kEl of findChildren(anim, "keyframe")) {
        const offset = relOffset(kEl.attrs.time);
        const interp = interpOf(kEl.attrs.curve);
        const raw = (kEl.attrs.value ?? "").trim();
        if (pName === "position") {
          const [xStr, yStr] = raw.split(/\s+/);
          const x = Number(xStr);
          const y = Number(yStr);
          if (Number.isFinite(x)) (kf.positionX ??= []).push({ offset, value: x, interpolation: interp });
          if (Number.isFinite(y)) (kf.positionY ??= []).push({ offset, value: y, interpolation: interp });
        } else if (pName === "scale") {
          const [sxStr, syStr] = raw.split(/\s+/);
          const sx = Number(sxStr);
          const sy = Number(syStr ?? sxStr);
          if (Number.isFinite(sx)) (kf.scaleX ??= []).push({ offset, value: sx, interpolation: interp });
          if (Number.isFinite(sy)) (kf.scaleY ??= []).push({ offset, value: sy, interpolation: interp });
        } else if (pName === "rotation") {
          const r = Number(raw);
          if (Number.isFinite(r)) (kf.rotation ??= []).push({ offset, value: r, interpolation: interp });
        }
      }
    }
  }
  const adjBlend = findChild(clipNode, "adjust-blend");
  if (adjBlend) {
    for (const param of findChildren(adjBlend, "param")) {
      if ((param.attrs.name ?? "").toLowerCase() !== "opacity") continue;
      const anim = findChild(param, "keyframeAnimation");
      if (!anim) continue;
      for (const kEl of findChildren(anim, "keyframe")) {
        const v = Number((kEl.attrs.value ?? "").trim());
        if (Number.isFinite(v)) {
          (kf.opacity ??= []).push({
            offset: relOffset(kEl.attrs.time),
            value: Math.max(0, Math.min(1, v)),
            interpolation: interpOf(kEl.attrs.curve)
          });
        }
      }
    }
  }
  const adjVol = findChild(clipNode, "adjust-volume");
  if (adjVol) {
    for (const param of findChildren(adjVol, "param")) {
      if ((param.attrs.name ?? "").toLowerCase() !== "volume") continue;
      const anim = findChild(param, "keyframeAnimation");
      if (!anim) continue;
      for (const kEl of findChildren(anim, "keyframe")) {
        const v = Number((kEl.attrs.value ?? "").replace(/dB$/i, "").trim());
        if (Number.isFinite(v)) {
          (kf.volumeDb ??= []).push({
            offset: relOffset(kEl.attrs.time),
            value: v,
            interpolation: interpOf(kEl.attrs.curve)
          });
        }
      }
    }
  }
  return hasClipKeyframes(kf) ? kf : void 0;
}
function parseAssetReelName(assetEl) {
  const meta = findChild(assetEl, "metadata");
  if (!meta) return void 0;
  for (const md of findChildren(meta, "md")) {
    const k = (md.attrs.key ?? "").toLowerCase();
    if (k === "com.apple.proapps.studio.reel" || k === "reel" || k.endsWith(".reel")) {
      const val = (md.attrs.value ?? "").trim();
      if (val) return val;
    }
  }
  return void 0;
}
function parseMarkerColorFromNote(value, note) {
  const raw = `${value ?? ""} ${note ?? ""}`.toLowerCase();
  if (raw.includes("[cutbridge]") || raw.includes("downgraded") || raw.includes("yellow")) return "yellow";
  if (raw.includes("missing") || raw.includes("error") || raw.includes("red")) return "red";
  if (raw.includes("green") || raw.includes("approved")) return "green";
  if (raw.includes("purple")) return "purple";
  if (raw.includes("cyan")) return "cyan";
  if (raw.includes("orange")) return "orange";
  if (raw.includes("pink")) return "pink";
  return "blue";
}
function extractTitleText(titleNode) {
  const textEl = findChild(titleNode, "text");
  if (textEl) {
    const styles = findChildren(textEl, "text-style");
    if (styles.length > 0) {
      return styles.map((s) => s.text).join("").trim();
    }
    if (textEl.text.trim()) return textEl.text.trim();
  }
  return titleNode.attrs.name?.trim() ?? "";
}
function parseFcpxml(xmlSource, opts) {
  const root = parseXml(xmlSource);
  if (root.tag !== "fcpxml") {
    throw new Error(`Expected <fcpxml> root element, got <${root.tag}>`);
  }
  const resources = findChild(root, "resources");
  const formats = /* @__PURE__ */ new Map();
  const assets = [];
  const assetById = /* @__PURE__ */ new Map();
  for (const fmt of findChildren(resources, "format")) {
    const id = fmt.attrs.id ?? "r1";
    const fps = fmt.attrs.frameDuration ? frameRateFromFcpxmlDuration(fmt.attrs.frameDuration) : { num: 30, den: 1, dropFrame: false };
    const width = Number(fmt.attrs.width) || 1920;
    const height = Number(fmt.attrs.height) || 1080;
    formats.set(id, { fps, width, height });
  }
  for (const assetEl of findChildren(resources, "asset")) {
    const id = assetEl.attrs.id ?? `r${assets.length + 2}`;
    const mediaRep = findChild(assetEl, "media-rep");
    const rawSrc = mediaRep?.attrs.src ?? assetEl.attrs.src ?? "";
    const filePath = fileUrlToPath(rawSrc);
    const hasVideo = assetEl.attrs.hasVideo === "1" || assetEl.attrs.hasVideo === "true";
    const hasAudio = assetEl.attrs.hasAudio === "1" || assetEl.attrs.hasAudio === "true";
    const mediaType = hasVideo ? "video" : hasAudio ? "audio" : /\.(mp3|wav|m4a|aac|flac|ogg)$/i.test(filePath) ? "audio" : /\.(png|jpe?g|webp|tiff?)$/i.test(filePath) ? "image" : "video";
    const duration = assetEl.attrs.duration ? parseFcpxmlTime(assetEl.attrs.duration) : { value: 10, rate: 1 };
    const fmtInfo = assetEl.attrs.format ? formats.get(assetEl.attrs.format) : void 0;
    const assetName = assetEl.attrs.name || (filePath ? basename4(filePath) : id);
    const reelName = parseAssetReelName(assetEl) ?? synthesizeReelName(filePath || assetName, assets.length + 1);
    const asset = {
      id,
      name: assetName,
      path: filePath,
      reelName,
      mediaType,
      duration,
      width: fmtInfo?.width,
      height: fmtInfo?.height,
      fps: fmtInfo?.fps,
      hasVideo: hasVideo || mediaType === "video" || mediaType === "image",
      hasAudio: hasAudio || mediaType === "audio"
    };
    assets.push(asset);
    assetById.set(id, asset);
  }
  const library = findChild(root, "library");
  const event = findChild(library, "event") ?? findChild(root, "event");
  const project = findChild(event, "project") ?? findChild(root, "project");
  const sequence = findChild(project, "sequence") ?? findChild(root, "sequence");
  if (!sequence) {
    throw new Error("FCPXML document does not contain a <sequence> element");
  }
  const seqFormat = (sequence.attrs.format ? formats.get(sequence.attrs.format) : void 0) ?? formats.values().next().value ?? {
    fps: { num: 30, den: 1, dropFrame: false },
    width: 1920,
    height: 1080
  };
  const tcStart = parseFcpxmlTime(sequence.attrs.tcStart ?? "0s");
  const spine = findChild(sequence, "spine");
  if (!spine) {
    throw new Error("FCPXML <sequence> does not contain a <spine> element");
  }
  const laneBuckets = /* @__PURE__ */ new Map();
  const markers = [];
  let clipCounter = 0;
  function ensureBucket(laneKey, kind, laneNum, name) {
    let bucket = laneBuckets.get(laneKey);
    if (!bucket) {
      bucket = { kind, laneNum, name, clips: [] };
      laneBuckets.set(laneKey, bucket);
    }
    return bucket.clips;
  }
  function collectMarkers(node, parentTimelineIn, parentStart) {
    for (const child of node.children) {
      if (child.tag === "marker" || child.tag === "chapter-marker") {
        const mStart = parseFcpxmlTime(child.attrs.start ?? "0s");
        const mDur = child.attrs.duration ? parseFcpxmlTime(child.attrs.duration) : void 0;
        const rawTime = addRational(parentTimelineIn, subRational(mStart, parentStart));
        const time = compareRational(rawTime, zeroTime(seqFormat.fps.num)) < 0 ? zeroTime(seqFormat.fps.num) : rawTime;
        const mName = child.attrs.value ?? `Marker ${markers.length + 1}`;
        const mNote = child.attrs.note ?? "";
        markers.push({
          id: `m-${markers.length + 1}`,
          name: mName,
          note: mNote,
          time,
          ...mDur ? { duration: mDur } : {},
          color: parseMarkerColorFromNote(mName, mNote),
          origin: mName.startsWith("[CutBridge]") ? "cutbridge-downgrade" : "user"
        });
      }
    }
  }
  function processConnectedChildren(parentNode, parentTimelineIn, parentStart) {
    collectMarkers(parentNode, parentTimelineIn, parentStart);
    for (const child of parentNode.children) {
      if (child.tag !== "asset-clip" && child.tag !== "clip" && child.tag !== "video" && child.tag !== "audio" && child.tag !== "title") {
        continue;
      }
      const laneNum = Number(child.attrs.lane ?? "0");
      const childOffset = parseFcpxmlTime(child.attrs.offset ?? "0s");
      const childStart = parseFcpxmlTime(child.attrs.start ?? "0s");
      const childDur = parseFcpxmlTime(child.attrs.duration ?? "0s");
      if (compareRational(childDur, zeroTime(seqFormat.fps.num)) <= 0) continue;
      const relOffset = subRational(childOffset, parentStart);
      const timelineIn = addRational(parentTimelineIn, relOffset);
      const timelineOut = addRational(timelineIn, childDur);
      clipCounter++;
      if (child.tag === "title") {
        const text = extractTitleText(child);
        if (!text) continue;
        const laneKey2 = `subtitle:${laneNum}`;
        const bucket2 = ensureBucket(
          laneKey2,
          "subtitle",
          laneNum,
          laneNum >= 3 ? `T${laneNum - 2} Subtitles` : "T1 Subtitles"
        );
        bucket2.push({
          id: `sub-${clipCounter}`,
          name: text.split("\n")[0].slice(0, 40),
          sourceIn: zeroTime(seqFormat.fps.num),
          sourceOut: childDur,
          timelineIn,
          timelineOut,
          speed: 1,
          volumeDb: 0,
          opacity: parseOpacity(child),
          enabled: child.attrs.enabled !== "0",
          text
        });
        continue;
      }
      const refId = child.attrs.ref;
      const asset = refId ? assetById.get(refId) : void 0;
      const speed = parseSpeedFromTimeMap(child);
      const sourceDur = speed !== 1 ? scaleRational(childDur, speed) : childDur;
      const role = (child.attrs.audioRole ?? child.attrs.role ?? "").toLowerCase();
      const isAudio = child.tag === "audio" || laneNum < 0 || asset?.mediaType === "audio" || role.includes("dialogue") || role.includes("music") || role.includes("effects");
      let kind;
      let laneName;
      if (isAudio) {
        if (role.includes("music") || /bgm|music/i.test(child.attrs.name ?? asset?.name ?? "")) {
          kind = "bgm";
          laneName = `A${Math.abs(laneNum) || 1} BGM`;
        } else if (role.includes("dialogue") || /voice|vo|narration/i.test(child.attrs.name ?? asset?.name ?? "")) {
          kind = "voiceover";
          laneName = `A${Math.abs(laneNum) || 1} Voiceover`;
        } else {
          kind = "audio";
          laneName = `A${Math.abs(laneNum) || 1} Audio`;
        }
      } else {
        kind = "overlay";
        laneName = `V${laneNum + 1} Overlay`;
      }
      const laneKey = `${isAudio ? "audio" : "overlay"}:${laneNum}`;
      const bucket = ensureBucket(laneKey, kind, laneNum, laneName);
      const crop = parseCrop(child);
      const keyframes = parseFcpxmlKeyframes(child, childStart);
      const audioFade = parseAudioFade(child);
      bucket.push({
        id: `c-${clipCounter}`,
        name: child.attrs.name || asset?.name || `Clip ${clipCounter}`,
        assetId: asset?.id,
        sourcePath: asset?.path,
        reelName: asset?.reelName ?? synthesizeReelName(asset?.path || child.attrs.name || `c-${clipCounter}`),
        sourceIn: childStart,
        sourceOut: addRational(childStart, sourceDur),
        timelineIn,
        timelineOut,
        speed,
        volumeDb: parseVolumeDb(child),
        opacity: parseOpacity(child),
        enabled: child.attrs.enabled !== "0",
        transform: parseTransform(child),
        ...crop ? { crop } : {},
        ...keyframes ? { keyframes } : {},
        ...audioFade ? { audioFade } : {}
      });
      processConnectedChildren(child, timelineIn, childStart);
    }
  }
  const v1Clips = ensureBucket("video:0", "video", 0, "V1 Main");
  let spineCursor = zeroTime(seqFormat.fps.num);
  let pendingTransitionIn;
  for (const node of spine.children) {
    if (node.tag === "transition") {
      const dur2 = parseFcpxmlTime(node.attrs.duration ?? "1/2s");
      const transObj = { type: node.attrs.name || "Cross Dissolve", duration: dur2 };
      if (v1Clips.length > 0) {
        v1Clips[v1Clips.length - 1].transitionOut = transObj;
      }
      pendingTransitionIn = transObj;
      continue;
    }
    const dur = parseFcpxmlTime(node.attrs.duration ?? "0s");
    const nodeStart = parseFcpxmlTime(node.attrs.start ?? "0s");
    const explicitOffset = node.attrs.offset ? subRational(parseFcpxmlTime(node.attrs.offset), tcStart) : spineCursor;
    const timelineIn = compareRational(explicitOffset, zeroTime(seqFormat.fps.num)) < 0 ? spineCursor : explicitOffset;
    const timelineOut = addRational(timelineIn, dur);
    if (node.tag === "gap") {
      processConnectedChildren(node, timelineIn, nodeStart);
      spineCursor = timelineOut;
      continue;
    }
    if (node.tag === "asset-clip" || node.tag === "clip" || node.tag === "video") {
      clipCounter++;
      const refId = node.attrs.ref;
      const asset = refId ? assetById.get(refId) : void 0;
      const speed = parseSpeedFromTimeMap(node);
      const sourceDur = speed !== 1 ? scaleRational(dur, speed) : dur;
      const crop = parseCrop(node);
      const keyframes = parseFcpxmlKeyframes(node, nodeStart);
      const audioFade = parseAudioFade(node);
      v1Clips.push({
        id: `c-${clipCounter}`,
        name: node.attrs.name || asset?.name || `Clip ${clipCounter}`,
        assetId: asset?.id,
        sourcePath: asset?.path,
        reelName: asset?.reelName ?? synthesizeReelName(asset?.path || node.attrs.name || `c-${clipCounter}`),
        sourceIn: nodeStart,
        sourceOut: addRational(nodeStart, sourceDur),
        timelineIn,
        timelineOut,
        speed,
        volumeDb: parseVolumeDb(node),
        opacity: parseOpacity(node),
        enabled: node.attrs.enabled !== "0",
        transform: parseTransform(node),
        ...crop ? { crop } : {},
        ...keyframes ? { keyframes } : {},
        ...audioFade ? { audioFade } : {},
        ...pendingTransitionIn ? { transitionIn: pendingTransitionIn } : {}
      });
      pendingTransitionIn = void 0;
      processConnectedChildren(node, timelineIn, nodeStart);
      spineCursor = timelineOut;
    }
  }
  const tracks = [];
  const sortedBuckets = Array.from(laneBuckets.values()).sort((a, b) => {
    const order = (k) => k === "video" ? 0 : k === "overlay" ? 1 : k === "voiceover" || k === "audio" ? 2 : k === "bgm" ? 3 : 4;
    const d = order(a.kind) - order(b.kind);
    if (d !== 0) return d;
    return Math.abs(a.laneNum) - Math.abs(b.laneNum);
  });
  let vCount = 0;
  let aCount = 0;
  let tCount = 0;
  for (const b of sortedBuckets) {
    if (b.clips.length === 0 && b.kind !== "video") continue;
    const idx = b.kind === "video" || b.kind === "overlay" ? vCount++ : b.kind === "subtitle" ? tCount++ : aCount++;
    tracks.push({
      id: `${b.kind[0]}${idx + 1}`,
      name: b.name,
      kind: b.kind,
      index: idx,
      clips: b.clips
    });
  }
  return {
    schemaVersion: "1.0",
    id: project?.attrs.uid ?? `fcpxml-${Date.now()}`,
    name: opts?.name || project?.attrs.name || event?.attrs.name || "FCPXML Timeline",
    sourceFormat: "fcpxml",
    fps: seqFormat.fps,
    width: seqFormat.width,
    height: seqFormat.height,
    audioSampleRate: 48e3,
    assets,
    tracks,
    markers
  };
}
function serializeFcpxml(ir) {
  const fps = ir.fps;
  const totalDur = snapToFrame(computeTimelineDuration(ir), fps);
  const resourceNodes = [];
  resourceNodes.push(
    el("format", {
      id: "r1",
      name: `FFVideoFormat${ir.height}p${Math.round(fps.num / fps.den * 100) / 100}`,
      frameDuration: formatFcpxmlFrameDuration(fps),
      width: ir.width,
      height: ir.height,
      colorSpace: "1-1-1 (Rec. 709)"
    })
  );
  const assetRefByKey = /* @__PURE__ */ new Map();
  let nextResId = 2;
  function ensureAssetRef(clip, isAudioOnly) {
    const key = clip.assetId || clip.sourcePath || clip.name;
    const existing = assetRefByKey.get(key);
    if (existing) return existing;
    const asset = ir.assets.find((a) => a.id === clip.assetId);
    const refId = `r${nextResId++}`;
    assetRefByKey.set(key, refId);
    const filePath = clip.sourcePath || asset?.path || `/${clip.name.replace(/\s+/g, "_")}.${isAudioOnly ? "wav" : "mp4"}`;
    const isAudio = isAudioOnly || asset?.mediaType === "audio";
    const assetDur = asset ? snapToFrame(asset.duration, fps) : snapToFrame(clip.sourceOut, fps);
    const safeDur = compareRational(assetDur, clip.sourceOut) < 0 ? snapToFrame(clip.sourceOut, fps) : assetDur;
    const reelName = clip.reelName || asset?.reelName || synthesizeReelName(filePath || clip.name, nextResId);
    resourceNodes.push(
      el(
        "asset",
        {
          id: refId,
          name: asset?.name || clip.name,
          start: "0s",
          duration: formatFcpxmlTime(
            compareRational(safeDur, zeroTime(fps.num)) > 0 ? safeDur : fromFrames(30, fps),
            fps
          ),
          hasVideo: isAudio ? void 0 : "1",
          hasAudio: "1",
          format: isAudio ? void 0 : "r1",
          audioSources: "1",
          audioChannels: "2",
          audioRate: String(ir.audioSampleRate ?? 48e3)
        },
        [
          el("media-rep", {
            kind: "original-media",
            src: pathToFileUrl(filePath)
          }),
          el("metadata", {}, [
            el("md", {
              key: "com.apple.proapps.studio.reel",
              value: reelName
            })
          ])
        ]
      )
    );
    return refId;
  }
  const hasSubtitles = ir.tracks.some((t) => t.kind === "subtitle" && t.clips.length > 0);
  const titleEffectId = `r${nextResId++}`;
  if (hasSubtitles) {
    resourceNodes.push(
      el("effect", {
        id: titleEffectId,
        name: "Basic Title",
        uid: ".../Titles.localized/Bumper:Opener.localized/Basic Title.localized/Basic Title.moti"
      })
    );
  }
  function buildClipAdjustments(clip) {
    const children = [];
    const srcIn = snapToFrame(clip.sourceIn, fps);
    const kf = clip.keyframes;
    if (clip.speed && Math.abs(clip.speed - 1) > 1e-3) {
      const tlDur = clipTimelineDuration(clip);
      const srcDur = clipSourceDuration(clip);
      const effectiveSrc = compareRational(srcDur, zeroTime(fps.num)) > 0 ? srcDur : scaleRational(tlDur, clip.speed);
      children.push(
        el("timeMap", {}, [
          el("timept", { time: "0s", value: "0s", interp: "smooth2" }),
          el("timept", {
            time: formatFcpxmlTime(tlDur, fps),
            value: formatFcpxmlTime(effectiveSrc, fps),
            interp: "smooth2"
          })
        ])
      );
    }
    if (isNonIdentityCrop(clip.crop) && clip.crop) {
      children.push(
        el("adjust-crop", { mode: "trim" }, [
          el("trim-rect", {
            left: String(Math.round(clip.crop.left * 1e4) / 100),
            right: String(Math.round(clip.crop.right * 1e4) / 100),
            top: String(Math.round(clip.crop.top * 1e4) / 100),
            bottom: String(Math.round(clip.crop.bottom * 1e4) / 100)
          })
        ])
      );
    }
    const hasTransformKf = Boolean(
      kf?.positionX?.length || kf?.positionY?.length || kf?.scaleX?.length || kf?.scaleY?.length || kf?.rotation?.length
    );
    if (isNonIdentityTransform(clip.transform) && clip.transform || hasTransformKf) {
      const tr = clip.transform ?? { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0 };
      const transformParams = [];
      if (kf?.positionX?.length || kf?.positionY?.length) {
        const px = kf?.positionX ?? [];
        const py = kf?.positionY ?? [];
        const len = Math.max(px.length, py.length);
        const kfNodes = [];
        for (let i = 0; i < len; i++) {
          const ptX = px[i] ?? px[px.length - 1];
          const ptY = py[i] ?? py[py.length - 1];
          const off = ptX?.offset ?? ptY?.offset ?? zeroTime(fps.num);
          kfNodes.push(
            el("keyframe", {
              time: formatFcpxmlTime(addRational(srcIn, off), fps),
              value: `${ptX?.value ?? tr.x} ${ptY?.value ?? tr.y}`,
              curve: ptX?.interpolation === "ease" ? "smooth" : "linear"
            })
          );
        }
        transformParams.push(el("param", { name: "position" }, [el("keyframeAnimation", {}, kfNodes)]));
      }
      if (kf?.scaleX?.length || kf?.scaleY?.length) {
        const sx = kf?.scaleX ?? [];
        const sy = kf?.scaleY ?? [];
        const len = Math.max(sx.length, sy.length);
        const kfNodes = [];
        for (let i = 0; i < len; i++) {
          const ptX = sx[i] ?? sx[sx.length - 1];
          const ptY = sy[i] ?? sy[sy.length - 1];
          const off = ptX?.offset ?? ptY?.offset ?? zeroTime(fps.num);
          kfNodes.push(
            el("keyframe", {
              time: formatFcpxmlTime(addRational(srcIn, off), fps),
              value: `${ptX?.value ?? tr.scaleX} ${ptY?.value ?? ptX?.value ?? tr.scaleY}`,
              curve: ptX?.interpolation === "ease" ? "smooth" : "linear"
            })
          );
        }
        transformParams.push(el("param", { name: "scale" }, [el("keyframeAnimation", {}, kfNodes)]));
      }
      if (kf?.rotation?.length) {
        transformParams.push(
          el("param", { name: "rotation" }, [
            el(
              "keyframeAnimation",
              {},
              kf.rotation.map(
                (pt) => el("keyframe", {
                  time: formatFcpxmlTime(addRational(srcIn, pt.offset), fps),
                  value: String(pt.value),
                  curve: pt.interpolation === "ease" ? "smooth" : "linear"
                })
              )
            )
          ])
        );
      }
      children.push(
        el(
          "adjust-transform",
          {
            position: `${tr.x} ${tr.y}`,
            scale: `${tr.scaleX} ${tr.scaleY}`,
            rotation: `${tr.rotation}`
          },
          transformParams
        )
      );
    }
    const hasOpacityKf = Boolean(kf?.opacity?.length);
    if (clip.opacity < 0.999 || hasOpacityKf) {
      const blendChildren = hasOpacityKf ? [
        el("param", { name: "opacity" }, [
          el(
            "keyframeAnimation",
            {},
            kf.opacity.map(
              (pt) => el("keyframe", {
                time: formatFcpxmlTime(addRational(srcIn, pt.offset), fps),
                value: String(Math.round(pt.value * 1e3) / 1e3),
                curve: pt.interpolation === "ease" ? "smooth" : "linear"
              })
            )
          )
        ])
      ] : [];
      children.push(
        el("adjust-blend", { amount: String(Math.round(clip.opacity * 1e3) / 1e3) }, blendChildren)
      );
    }
    const hasVolKf = Boolean(kf?.volumeDb?.length);
    const hasFade = hasAudioFade(clip.audioFade);
    if (Math.abs(clip.volumeDb) > 0.01 || hasVolKf || hasFade) {
      const volChildren = [];
      if (clip.audioFade?.fadeIn && toSeconds(clip.audioFade.fadeIn) > 0) {
        volChildren.push(
          el("fadeIn", {
            type: "easeIn",
            duration: formatFcpxmlTime(clip.audioFade.fadeIn, fps)
          })
        );
      }
      if (clip.audioFade?.fadeOut && toSeconds(clip.audioFade.fadeOut) > 0) {
        volChildren.push(
          el("fadeOut", {
            type: "easeOut",
            duration: formatFcpxmlTime(clip.audioFade.fadeOut, fps)
          })
        );
      }
      if (hasVolKf) {
        volChildren.push(
          el("param", { name: "volume" }, [
            el(
              "keyframeAnimation",
              {},
              kf.volumeDb.map(
                (pt) => el("keyframe", {
                  time: formatFcpxmlTime(addRational(srcIn, pt.offset), fps),
                  value: `${pt.value}dB`,
                  curve: pt.interpolation === "ease" ? "smooth" : "linear"
                })
              )
            )
          ])
        );
      }
      children.push(el("adjust-volume", { amount: `${clip.volumeDb}dB` }, volChildren));
    }
    return children;
  }
  const connectedNodes = [];
  let posLane = 1;
  for (const track of ir.tracks) {
    if (track.kind === "overlay" || track.kind === "video" && track.index > 0) {
      const lane = posLane++;
      for (const clip of track.clips) {
        const refId = ensureAssetRef(clip, false);
        const tlIn = snapToFrame(clip.timelineIn, fps);
        const tlDur = snapToFrame(clipTimelineDuration(clip), fps);
        const srcIn = snapToFrame(clip.sourceIn, fps);
        connectedNodes.push(
          el(
            "asset-clip",
            {
              name: clip.name,
              ref: refId,
              lane,
              offset: formatFcpxmlTime(tlIn, fps),
              start: formatFcpxmlTime(srcIn, fps),
              duration: formatFcpxmlTime(tlDur, fps),
              enabled: clip.enabled ? void 0 : "0",
              format: "r1"
            },
            buildClipAdjustments(clip)
          )
        );
      }
    }
  }
  let negLane = -1;
  for (const track of ir.tracks) {
    if (track.kind === "audio" || track.kind === "voiceover" || track.kind === "bgm") {
      const lane = negLane--;
      const audioRole = track.kind === "bgm" ? "music" : track.kind === "voiceover" ? "dialogue" : "dialogue";
      for (const clip of track.clips) {
        const refId = ensureAssetRef(clip, true);
        const tlIn = snapToFrame(clip.timelineIn, fps);
        const tlDur = snapToFrame(clipTimelineDuration(clip), fps);
        const srcIn = snapToFrame(clip.sourceIn, fps);
        connectedNodes.push(
          el(
            "asset-clip",
            {
              name: clip.name,
              ref: refId,
              lane,
              offset: formatFcpxmlTime(tlIn, fps),
              start: formatFcpxmlTime(srcIn, fps),
              duration: formatFcpxmlTime(tlDur, fps),
              audioRole,
              enabled: clip.enabled ? void 0 : "0"
            },
            buildClipAdjustments(clip)
          )
        );
      }
    }
  }
  let subLane = Math.max(posLane, 3);
  let textStyleCounter = 1;
  for (const track of ir.tracks) {
    if (track.kind === "subtitle") {
      const lane = subLane++;
      for (const clip of track.clips) {
        const text = (clip.text ?? "").trim();
        if (!text) continue;
        const tlIn = snapToFrame(clip.timelineIn, fps);
        const tlDur = snapToFrame(clipTimelineDuration(clip), fps);
        const tsId = `ts${textStyleCounter++}`;
        connectedNodes.push(
          el(
            "title",
            {
              name: text.split("\n")[0].slice(0, 40),
              ref: titleEffectId,
              lane,
              offset: formatFcpxmlTime(tlIn, fps),
              start: "0s",
              duration: formatFcpxmlTime(tlDur, fps)
            },
            [
              el("text", {}, [el("text-style", { ref: tsId }, text)]),
              el("text-style-def", { id: tsId }, [
                el("text-style", {
                  font: "Helvetica",
                  fontSize: clip.textStyle?.fontSize ? String(Math.round(clip.textStyle.fontSize * 6)) : "48",
                  fontFace: "Bold",
                  fontColor: "1 1 1 1",
                  alignment: "center"
                })
              ])
            ]
          )
        );
      }
    }
  }
  const markerNodes = ir.markers.map(
    (m) => el("marker", {
      start: formatFcpxmlTime(snapToFrame(m.time, fps), fps),
      duration: formatFcpxmlTime(m.duration ? snapToFrame(m.duration, fps) : fromFrames(1, fps), fps),
      value: m.name,
      note: m.note || void 0
    })
  );
  const primaryTrack = ir.tracks.find((t) => t.kind === "video" && t.index === 0) ?? ir.tracks.find((t) => t.kind === "video");
  const spineNodes = [];
  let cursor = zeroTime(fps.num);
  let anchorNode = null;
  let anchorStart = zeroTime(fps.num);
  let anchorTimelineIn = zeroTime(fps.num);
  if (primaryTrack && primaryTrack.clips.length > 0) {
    const sorted = [...primaryTrack.clips].sort((a, b) => compareRational(a.timelineIn, b.timelineIn));
    for (const clip of sorted) {
      const tlIn = snapToFrame(clip.timelineIn, fps);
      const tlOut = snapToFrame(clip.timelineOut, fps);
      const tlDur = subRational(tlOut, tlIn);
      if (compareRational(tlDur, zeroTime(fps.num)) <= 0) continue;
      if (compareRational(tlIn, cursor) > 0) {
        const gapDur = subRational(tlIn, cursor);
        const gapEl = el("gap", {
          name: "Gap",
          offset: formatFcpxmlTime(cursor, fps),
          start: "0s",
          duration: formatFcpxmlTime(gapDur, fps)
        });
        spineNodes.push(gapEl);
        if (!anchorNode) {
          anchorNode = gapEl;
          anchorStart = zeroTime(fps.num);
          anchorTimelineIn = cursor;
        }
      }
      const refId = ensureAssetRef(clip, false);
      const srcIn = snapToFrame(clip.sourceIn, fps);
      const clipEl = el(
        "asset-clip",
        {
          name: clip.name,
          ref: refId,
          offset: formatFcpxmlTime(tlIn, fps),
          start: formatFcpxmlTime(srcIn, fps),
          duration: formatFcpxmlTime(tlDur, fps),
          enabled: clip.enabled ? void 0 : "0",
          format: "r1",
          tcFormat: fps.dropFrame ? "DF" : "NDF"
        },
        buildClipAdjustments(clip)
      );
      spineNodes.push(clipEl);
      if (!anchorNode) {
        anchorNode = clipEl;
        anchorStart = srcIn;
        anchorTimelineIn = tlIn;
      }
      if (clip.transitionOut && compareRational(clip.transitionOut.duration, zeroTime(fps.num)) > 0) {
        const transDurRaw = snapToFrame(clip.transitionOut.duration, fps);
        const transDur = compareRational(transDurRaw, zeroTime(fps.num)) > 0 ? transDurRaw : fromFrames(1, fps);
        const halfDur = snapToFrame(scaleRational(transDur, 0.5), fps);
        const rawOffset = subRational(tlOut, halfDur);
        const transOffset = compareRational(rawOffset, zeroTime(fps.num)) >= 0 ? rawOffset : zeroTime(fps.num);
        spineNodes.push(
          el("transition", {
            name: clip.transitionOut.type || "Cross Dissolve",
            offset: formatFcpxmlTime(transOffset, fps),
            duration: formatFcpxmlTime(transDur, fps)
          })
        );
      }
      cursor = tlOut;
    }
  } else {
    const gapEl = el("gap", {
      name: "Gap",
      offset: "0s",
      start: "0s",
      duration: formatFcpxmlTime(
        compareRational(totalDur, zeroTime(fps.num)) > 0 ? totalDur : fromFrames(30, fps),
        fps
      )
    });
    spineNodes.push(gapEl);
    anchorNode = gapEl;
    anchorStart = zeroTime(fps.num);
    anchorTimelineIn = zeroTime(fps.num);
  }
  if (anchorNode) {
    const shift = subRational(anchorStart, anchorTimelineIn);
    for (const cNode of connectedNodes) {
      const origTimelineIn = parseFcpxmlTime(cNode.attrs.offset ?? "0s");
      cNode.attrs.offset = formatFcpxmlTime(addRational(origTimelineIn, shift), fps);
      anchorNode.children.push(cNode);
    }
    for (const mNode of markerNodes) {
      const origTime = parseFcpxmlTime(mNode.attrs.start ?? "0s");
      mNode.attrs.start = formatFcpxmlTime(addRational(origTime, shift), fps);
      anchorNode.children.push(mNode);
    }
  }
  const doc = el("fcpxml", { version: "1.10" }, [
    el("resources", {}, resourceNodes),
    el("library", {}, [
      el("event", { name: ir.name }, [
        el("project", { name: ir.name }, [
          el(
            "sequence",
            {
              format: "r1",
              duration: formatFcpxmlTime(totalDur, fps),
              tcStart: "0s",
              tcFormat: fps.dropFrame ? "DF" : "NDF",
              audioLayout: "stereo",
              audioRate: `${Math.round((ir.audioSampleRate ?? 48e3) / 1e3)}k`
            },
            [el("spine", {}, spineNodes)]
          )
        ])
      ])
    ])
  ]);
  return serializeXml(doc, { declaration: true, doctype: "fcpxml" });
}
var init_fcpxml = __esm({
  "src/adapters/fcpxml.ts"() {
    "use strict";
    init_ir();
    init_rational();
    init_xml();
  }
});

// src/adapters/manifest.ts
import { basename as basename5 } from "path";
function round32(v) {
  return Math.round(v * 1e3) / 1e3;
}
function asRec(v) {
  return v && typeof v === "object" && !Array.isArray(v) ? v : null;
}
function normalizeManifestKind(raw) {
  const s = typeof raw === "string" ? raw.trim().toLowerCase() : "video";
  if (s === "video" || s === "visual") return { kind: "video" };
  if (s === "audio") return { kind: "audio" };
  if (["voiceover", "bgm", "music", "sfx", "dialogue", "narration"].includes(s)) {
    return { kind: "audio", role: s };
  }
  if (["subtitle", "subtitles", "caption", "captions", "text"].includes(s)) {
    return { kind: "subtitle" };
  }
  if (["overlay", "overlays", "graphics", "sticker"].includes(s)) {
    return { kind: "overlay" };
  }
  return { kind: "video" };
}
function parseShotManifest(rawInput, opts) {
  const obj = typeof rawInput === "string" ? asRec(JSON.parse(rawInput)) : rawInput;
  if (!obj) {
    throw new Error("shot-manifest.json must be a JSON object");
  }
  const version = String(obj.schema_version ?? "");
  if (version !== "1.0") {
    throw new Error(`Unsupported shot-manifest schema_version "${version}"; expected "1.0"`);
  }
  const fpsNum = typeof obj.fps === "number" && Number.isFinite(obj.fps) && obj.fps > 0 ? obj.fps : 30;
  const fps = frameRateFromNumber(fpsNum);
  const aspectRatio = typeof obj.aspect_ratio === "string" && obj.aspect_ratio.trim() ? obj.aspect_ratio.trim() : "16:9";
  const dims = dimensionsFromAspectRatio(aspectRatio);
  const meta = asRec(obj.metadata) ?? {};
  const cbMeta = asRec(meta.cutbridge);
  const width = typeof cbMeta?.width === "number" ? cbMeta.width : dims.width;
  const height = typeof cbMeta?.height === "number" ? cbMeta.height : dims.height;
  const assets = [];
  const assetByUri = /* @__PURE__ */ new Map();
  const tracks = [];
  function ensureAsset(uri, mediaType, durSec, nameHint) {
    if (!uri) return void 0;
    const key = `${mediaType}:${uri}`;
    const existing = assetByUri.get(key);
    if (existing) {
      const candidate = fromSeconds(durSec, fps);
      if (compareRational(candidate, existing.duration) > 0) {
        existing.duration = candidate;
      }
      return existing;
    }
    const asset = {
      id: `asset-${assets.length + 1}`,
      name: nameHint || basename5(uri) || `Asset ${assets.length + 1}`,
      path: uri,
      mediaType,
      duration: fromSeconds(Math.max(1, durSec), fps),
      ...mediaType === "video" ? { width, height } : {},
      hasVideo: mediaType !== "audio",
      hasAudio: true
    };
    assets.push(asset);
    assetByUri.set(key, asset);
    return asset;
  }
  const rawShots = Array.isArray(obj.shots) ? obj.shots : [];
  const primaryClips = [];
  const collectedSubtitles = [];
  const cbShotExtras = asRec(cbMeta?.shotExtras) ?? {};
  for (let i = 0; i < rawShots.length; i++) {
    const s = asRec(rawShots[i]);
    if (!s) continue;
    const declaredKind = s.kind ?? s.track_kind ?? s.media_kind;
    if (typeof declaredKind === "string" && declaredKind !== "video") continue;
    const id = typeof s.id === "string" && s.id.trim() ? s.id.trim() : `shot-${String(i + 1).padStart(3, "0")}`;
    const title = typeof s.title === "string" && s.title.trim() ? s.title.trim() : id;
    const sourceUri = typeof s.source_uri === "string" ? s.source_uri.trim() : "";
    const sourceInSec = Number(s.source_in_s ?? 0);
    const sourceOutSec = Number(s.source_out_s ?? 0);
    const timelineInSec = Number(s.timeline_in_s ?? 0);
    const timelineOutSec = Number(s.timeline_out_s ?? 0);
    if (!Number.isFinite(timelineInSec) || !Number.isFinite(timelineOutSec) || timelineOutSec <= timelineInSec) {
      continue;
    }
    const speed = typeof s.speed === "number" && s.speed > 0 ? s.speed : 1;
    const asset = ensureAsset(sourceUri, "video", Math.max(sourceOutSec, timelineOutSec), title);
    const extra = asRec(cbShotExtras[id]);
    const transIn = typeof s.transition_in === "string" && s.transition_in !== "cut" ? { type: s.transition_in, duration: fromSeconds(0.5, fps) } : void 0;
    const transOut = typeof s.transition_out === "string" && s.transition_out !== "cut" ? { type: s.transition_out, duration: fromSeconds(0.5, fps) } : void 0;
    primaryClips.push({
      id,
      name: title,
      assetId: asset?.id,
      sourcePath: sourceUri || void 0,
      sourceIn: fromSeconds(Math.max(0, sourceInSec), fps),
      sourceOut: fromSeconds(Math.max(sourceInSec, sourceOutSec), fps),
      timelineIn: fromSeconds(timelineInSec, fps),
      timelineOut: fromSeconds(timelineOutSec, fps),
      speed,
      volumeDb: typeof extra?.volumeDb === "number" ? extra.volumeDb : 0,
      opacity: typeof extra?.opacity === "number" ? extra.opacity : 1,
      enabled: extra?.enabled !== false,
      ...typeof extra?.reelName === "string" ? { reelName: extra.reelName } : {},
      ...asRec(extra?.transform) ? { transform: extra.transform } : {},
      ...asRec(extra?.crop) ? { crop: extra.crop } : {},
      ...asRec(extra?.keyframes) ? { keyframes: extra.keyframes } : {},
      ...asRec(extra?.audioFade) ? { audioFade: extra.audioFade } : {},
      ...Array.isArray(extra?.effects) ? { effects: extra.effects } : {},
      ...transIn ? { transitionIn: transIn } : {},
      ...transOut ? { transitionOut: transOut } : {},
      metadata: {
        ...typeof s.prompt === "string" ? { prompt: s.prompt } : {},
        ...typeof s.hook === "string" ? { hook: s.hook } : {},
        ...typeof s.score === "number" ? { score: s.score } : {}
      }
    });
    if (Array.isArray(s.subtitles)) {
      for (const rawSub of s.subtitles) {
        const sub = asRec(rawSub);
        if (!sub) continue;
        const text = typeof sub.text === "string" ? sub.text.trim() : "";
        const st = Number(sub.start_s ?? sub.start ?? timelineInSec);
        const en = Number(sub.end_s ?? sub.end ?? timelineOutSec);
        if (!text || !Number.isFinite(st) || !Number.isFinite(en) || en <= st) continue;
        const tlIn = fromSeconds(st, fps);
        const tlOut = fromSeconds(en, fps);
        collectedSubtitles.push({
          id: `sub-${collectedSubtitles.length + 1}`,
          name: text.split("\n")[0].slice(0, 40),
          sourceIn: zeroTime(fps.num),
          sourceOut: subRational(tlOut, tlIn),
          timelineIn: tlIn,
          timelineOut: tlOut,
          speed: 1,
          volumeDb: 0,
          opacity: 1,
          enabled: true,
          text,
          textStyle: {
            ...typeof sub.speaker === "string" ? { speaker: sub.speaker } : {},
            ...typeof sub.language === "string" ? { language: sub.language } : {}
          }
        });
      }
    }
  }
  tracks.push({
    id: "v1",
    name: "V1 Main",
    kind: "video",
    index: 0,
    clips: primaryClips
  });
  const restoredExtraTrackIds = /* @__PURE__ */ new Set();
  if (Array.isArray(cbMeta?.extraTracks)) {
    for (const rawT of cbMeta.extraTracks) {
      const t = asRec(rawT);
      if (!t || !Array.isArray(t.clips)) continue;
      const trackId = typeof t.id === "string" ? t.id : `extra-${tracks.length + 1}`;
      restoredExtraTrackIds.add(trackId);
      const kind = typeof t.kind === "string" ? t.kind : "audio";
      const tClips = [];
      for (const rawC of t.clips) {
        const c = asRec(rawC);
        if (!c) continue;
        const srcPath = typeof c.sourcePath === "string" ? c.sourcePath : void 0;
        const srcIn = fromSeconds(Number(c.sourceInSec ?? 0), fps);
        const srcOut = fromSeconds(Number(c.sourceOutSec ?? 0), fps);
        const tlIn = fromSeconds(Number(c.timelineInSec ?? 0), fps);
        const tlOut = fromSeconds(Number(c.timelineOutSec ?? 0), fps);
        const mediaType = kind === "audio" || kind === "voiceover" || kind === "bgm" ? "audio" : "video";
        const asset = srcPath ? ensureAsset(srcPath, mediaType, Math.max(Number(c.sourceOutSec ?? 1), 1), String(c.name ?? "")) : void 0;
        tClips.push({
          id: typeof c.id === "string" ? c.id : `c-${tClips.length + 1}`,
          name: typeof c.name === "string" ? c.name : `Clip ${tClips.length + 1}`,
          assetId: asset?.id,
          sourcePath: srcPath,
          sourceIn: srcIn,
          sourceOut: srcOut,
          timelineIn: tlIn,
          timelineOut: tlOut,
          speed: typeof c.speed === "number" && c.speed > 0 ? c.speed : 1,
          volumeDb: typeof c.volumeDb === "number" ? c.volumeDb : 0,
          opacity: typeof c.opacity === "number" ? c.opacity : 1,
          enabled: c.enabled !== false,
          ...typeof c.reelName === "string" ? { reelName: c.reelName } : {},
          ...asRec(c.transform) ? { transform: c.transform } : {},
          ...asRec(c.crop) ? { crop: c.crop } : {},
          ...asRec(c.keyframes) ? { keyframes: c.keyframes } : {},
          ...asRec(c.audioFade) ? { audioFade: c.audioFade } : {},
          ...typeof c.text === "string" ? { text: c.text } : {}
        });
      }
      tracks.push({
        id: trackId,
        name: typeof t.name === "string" ? t.name : trackId,
        kind,
        index: typeof t.index === "number" ? t.index : tracks.length,
        clips: tClips
      });
    }
  }
  const totalSec = primaryClips.reduce((acc, c) => Math.max(acc, toSeconds(c.timelineOut)), 0);
  const rawTracks = Array.isArray(obj.tracks) ? obj.tracks : [];
  let extraAudioIdx = tracks.filter((t) => t.kind === "audio" || t.kind === "voiceover" || t.kind === "bgm").length;
  for (const rawT of rawTracks) {
    const t = asRec(rawT);
    if (!t) continue;
    const tId = typeof t.id === "string" ? t.id : typeof t.track_id === "string" ? t.track_id : "";
    if (tId && restoredExtraTrackIds.has(tId)) continue;
    const { kind, role } = normalizeManifestKind(t.kind ?? t.type ?? t.track_type);
    const uri = typeof t.uri === "string" ? t.uri.trim() : "";
    if (kind === "audio" && uri && totalSec > 0) {
      const resolvedRole = (typeof t.role === "string" ? t.role : role ?? "").toLowerCase();
      const irKind = resolvedRole === "bgm" || resolvedRole === "music" ? "bgm" : resolvedRole === "voiceover" || resolvedRole === "narration" ? "voiceover" : "audio";
      const asset = ensureAsset(uri, "audio", totalSec, typeof t.name === "string" ? t.name : void 0);
      const vol = typeof t.volume === "number" ? gainToDb(t.volume) : 0;
      tracks.push({
        id: tId || `a${extraAudioIdx + 1}`,
        name: typeof t.name === "string" ? t.name : irKind === "bgm" ? "BGM" : "Voiceover",
        kind: irKind,
        index: extraAudioIdx++,
        muted: Boolean(t.muted),
        clips: [
          {
            id: `${tId || "audio"}-clip-1`,
            name: asset?.name ?? "Audio Track",
            assetId: asset?.id,
            sourcePath: uri,
            sourceIn: zeroTime(fps.num),
            sourceOut: fromSeconds(totalSec, fps),
            timelineIn: zeroTime(fps.num),
            timelineOut: fromSeconds(totalSec, fps),
            speed: 1,
            volumeDb: vol,
            opacity: 1,
            enabled: !t.muted
          }
        ]
      });
    }
  }
  const hasRestoredSubTrack = tracks.some((t) => t.kind === "subtitle");
  if (!hasRestoredSubTrack && collectedSubtitles.length > 0) {
    const seen = /* @__PURE__ */ new Set();
    const uniqueSubs = collectedSubtitles.filter((sub) => {
      const key = `${round32(toSeconds(sub.timelineIn))}:${round32(toSeconds(sub.timelineOut))}:${sub.text}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    tracks.push({
      id: "t1",
      name: "Subtitles",
      kind: "subtitle",
      index: 0,
      clips: uniqueSubs
    });
  }
  const markers = [];
  if (Array.isArray(cbMeta?.markers)) {
    for (const rawM of cbMeta.markers) {
      const m = asRec(rawM);
      if (!m) continue;
      markers.push({
        id: typeof m.id === "string" ? m.id : `m-${markers.length + 1}`,
        name: typeof m.name === "string" ? m.name : `Marker ${markers.length + 1}`,
        note: typeof m.note === "string" ? m.note : "",
        time: fromSeconds(Number(m.timeSec ?? 0), fps),
        color: typeof m.color === "string" ? m.color : "blue",
        origin: m.origin === "cutbridge-downgrade" ? "cutbridge-downgrade" : "user"
      });
    }
  }
  return {
    schemaVersion: "1.0",
    id: typeof obj.project_id === "string" ? obj.project_id : `manifest-${Date.now()}`,
    name: opts?.name || typeof obj.title === "string" && obj.title || "Shot Manifest Timeline",
    sourceFormat: "manifest",
    fps,
    width,
    height,
    audioSampleRate: 48e3,
    assets,
    tracks,
    markers,
    metadata: {
      source_tool: typeof obj.source_tool === "string" ? obj.source_tool : "hotclip",
      ...typeof obj.project_id === "string" ? { project_id: obj.project_id } : {}
    }
  };
}
function serializeShotManifest(ir, opts) {
  const fpsVal = round32(frameRateToNumber(ir.fps));
  const aspectRatio = computeAspectRatio(ir.width, ir.height);
  const incomingSourceTool = typeof ir.metadata?.source_tool === "string" ? ir.metadata.source_tool : void 0;
  const sourceTool = opts?.sourceTool ?? incomingSourceTool ?? "hotclip";
  const primaryVideo = ir.tracks.find((t) => t.kind === "video" && t.index === 0) ?? ir.tracks.find((t) => t.kind === "video") ?? ir.tracks.find((t) => t.kind === "overlay");
  const allSubs = getSubtitleClips(ir);
  const shotExtras = {};
  const shots = (primaryVideo?.clips ?? []).map((clip, idx) => {
    const tlIn = round32(toSeconds(clip.timelineIn));
    const tlOut = round32(toSeconds(clip.timelineOut));
    const srcIn = round32(toSeconds(clip.sourceIn));
    const srcOut = round32(toSeconds(clip.sourceOut));
    const id = clip.id || `shot-${String(idx + 1).padStart(3, "0")}`;
    const overlappingSubs = allSubs.filter((sub) => {
      const sIn = toSeconds(sub.timelineIn);
      const sOut = toSeconds(sub.timelineOut);
      return sOut > tlIn && sIn < tlOut;
    }).map((sub) => ({
      start_s: round32(toSeconds(sub.timelineIn)),
      end_s: round32(toSeconds(sub.timelineOut)),
      text: (sub.text ?? "").trim(),
      ...sub.textStyle?.speaker ? { speaker: sub.textStyle.speaker } : {},
      ...sub.textStyle?.language ? { language: sub.textStyle.language } : {}
    }));
    shotExtras[id] = {
      volumeDb: clip.volumeDb,
      opacity: clip.opacity,
      enabled: clip.enabled,
      ...clip.reelName ? { reelName: clip.reelName } : {},
      ...clip.transform ? { transform: clip.transform } : {},
      ...isNonIdentityCrop(clip.crop) ? { crop: clip.crop } : {},
      ...hasClipKeyframes(clip.keyframes) ? { keyframes: clip.keyframes } : {},
      ...hasAudioFade(clip.audioFade) ? { audioFade: clip.audioFade } : {},
      ...clip.effects && clip.effects.length > 0 ? { effects: clip.effects } : {}
    };
    return {
      id,
      title: clip.name,
      source_uri: clip.sourcePath ?? "",
      source_in_s: srcIn,
      source_out_s: Math.max(srcIn, srcOut),
      timeline_in_s: tlIn,
      timeline_out_s: Math.max(tlIn + 1e-3, tlOut),
      speed: clip.speed || 1,
      transition_in: clip.transitionIn?.type ?? "cut",
      transition_out: clip.transitionOut?.type ?? "cut",
      prompt: typeof clip.metadata?.prompt === "string" ? clip.metadata.prompt : null,
      hook: typeof clip.metadata?.hook === "string" ? clip.metadata.hook : null,
      score: typeof clip.metadata?.score === "number" ? clip.metadata.score : null,
      subtitles: overlappingSubs
    };
  });
  const manifestTracks = [];
  const extraTracksMeta = [];
  for (const track of ir.tracks) {
    const canonicalKind = track.kind === "voiceover" || track.kind === "bgm" || track.kind === "audio" ? "audio" : track.kind === "subtitle" ? "subtitle" : track.kind === "overlay" ? "overlay" : "video";
    const firstClipWithUri = track.clips.find((c) => Boolean(c.sourcePath));
    const role = track.kind === "voiceover" || track.kind === "bgm" ? track.kind : void 0;
    const avgVolGain = track.clips.length > 0 && canonicalKind === "audio" ? dbToGain(track.clips[0].volumeDb) : void 0;
    manifestTracks.push({
      id: track.id,
      kind: canonicalKind,
      name: track.name,
      ...role ? { role } : {},
      ...canonicalKind === "audio" && firstClipWithUri?.sourcePath ? { uri: firstClipWithUri.sourcePath } : {},
      ...avgVolGain !== void 0 ? { volume: avgVolGain } : {},
      ...track.muted ? { muted: true } : {}
    });
    if (track !== primaryVideo) {
      extraTracksMeta.push({
        id: track.id,
        name: track.name,
        kind: track.kind,
        index: track.index,
        clips: track.clips.map((c) => ({
          id: c.id,
          name: c.name,
          sourcePath: c.sourcePath,
          sourceInSec: round32(toSeconds(c.sourceIn)),
          sourceOutSec: round32(toSeconds(c.sourceOut)),
          timelineInSec: round32(toSeconds(c.timelineIn)),
          timelineOutSec: round32(toSeconds(c.timelineOut)),
          speed: c.speed,
          volumeDb: c.volumeDb,
          opacity: c.opacity,
          enabled: c.enabled,
          ...c.reelName ? { reelName: c.reelName } : {},
          ...c.transform ? { transform: c.transform } : {},
          ...isNonIdentityCrop(c.crop) ? { crop: c.crop } : {},
          ...hasClipKeyframes(c.keyframes) ? { keyframes: c.keyframes } : {},
          ...hasAudioFade(c.audioFade) ? { audioFade: c.audioFade } : {},
          ...c.text !== void 0 ? { text: c.text } : {}
        }))
      });
    }
  }
  const manifest = {
    schema_version: "1.0",
    source_tool: sourceTool,
    generated_at: (/* @__PURE__ */ new Date()).toISOString(),
    title: ir.name,
    fps: fpsVal,
    aspect_ratio: aspectRatio,
    tracks: manifestTracks,
    shots,
    metadata: {
      cutbridge: {
        width: ir.width,
        height: ir.height,
        shotExtras,
        extraTracks: extraTracksMeta,
        markers: ir.markers.map((m) => ({
          id: m.id,
          name: m.name,
          note: m.note,
          timeSec: round32(toSeconds(m.time)),
          color: m.color,
          origin: m.origin ?? "user"
        }))
      }
    }
  };
  return `${JSON.stringify(manifest, null, 2)}
`;
}
var init_manifest = __esm({
  "src/adapters/manifest.ts"() {
    "use strict";
    init_ir();
    init_rational();
  }
});

// src/adapters/otio.ts
import { basename as basename6 } from "path";
function asRec2(v) {
  return v && typeof v === "object" && !Array.isArray(v) ? v : null;
}
function asArr(v) {
  return Array.isArray(v) ? v : [];
}
function otioTimeToRational(raw, fallbackFps) {
  const r = asRec2(raw);
  if (!r) return zeroTime(fallbackFps.num);
  const val = typeof r.value === "number" && Number.isFinite(r.value) ? r.value : 0;
  const rate = typeof r.rate === "number" && Number.isFinite(r.rate) && r.rate > 0 ? r.rate : frameRateToNumber(fallbackFps);
  const fps = frameRateFromNumber(rate);
  return fromFrames(Math.round(val), fps);
}
function rationalToOtioTime(rt, fps) {
  const rate = Math.round(frameRateToNumber(fps) * 1e3) / 1e3;
  return {
    OTIO_SCHEMA: "RationalTime.1",
    rate,
    value: toFrames(rt, fps)
  };
}
function otioColorToMarkerColor(color) {
  const c = (color ?? "").toUpperCase();
  if (c === "YELLOW") return "yellow";
  if (c === "RED") return "red";
  if (c === "GREEN") return "green";
  if (c === "ORANGE") return "orange";
  if (c === "CYAN") return "cyan";
  if (c === "MAGENTA" || c === "PINK") return "pink";
  if (c === "PURPLE") return "purple";
  return "blue";
}
function markerColorToOtio(color) {
  switch (color) {
    case "yellow":
      return "YELLOW";
    case "red":
      return "RED";
    case "green":
      return "GREEN";
    case "orange":
      return "ORANGE";
    case "cyan":
      return "CYAN";
    case "pink":
      return "MAGENTA";
    case "purple":
      return "PURPLE";
    default:
      return "BLUE";
  }
}
function targetUrlToPath(url) {
  if (!url) return "";
  if (!url.startsWith("file://")) return url;
  try {
    const u = new URL(url);
    let p = decodeURIComponent(u.pathname);
    if (/^\/[A-Za-z]:\//.test(p)) p = p.slice(1);
    return p;
  } catch {
    return url.replace(/^file:\/\//, "");
  }
}
function pathToTargetUrl(filePath) {
  if (!filePath) return "";
  if (filePath.startsWith("file://") || /^https?:\/\//i.test(filePath)) return filePath;
  const normalized = filePath.replace(/\\/g, "/");
  const prefixed = normalized.startsWith("/") ? normalized : `/${normalized}`;
  return `file://${prefixed.split("/").map((s) => encodeURIComponent(s)).join("/").replace(/%3A/gi, ":")}`;
}
function parseOtio(rawInput, opts) {
  const root = typeof rawInput === "string" ? asRec2(JSON.parse(rawInput)) : rawInput;
  if (!root || typeof root.OTIO_SCHEMA !== "string" || !root.OTIO_SCHEMA.startsWith("Timeline.")) {
    throw new Error("Invalid OTIO JSON: expected OTIO_SCHEMA starting with 'Timeline.'");
  }
  const globalStart = asRec2(root.global_start_time);
  const fpsRate = globalStart && typeof globalStart.rate === "number" && globalStart.rate > 0 ? globalStart.rate : 30;
  const fps = frameRateFromNumber(fpsRate);
  const rootMeta = asRec2(root.metadata) ?? {};
  const cbMeta = asRec2(rootMeta.cutbridge) ?? {};
  const width = typeof cbMeta.width === "number" ? cbMeta.width : 1920;
  const height = typeof cbMeta.height === "number" ? cbMeta.height : 1080;
  const stack = asRec2(root.tracks);
  const rawTracks = asArr(stack?.children);
  const assets = [];
  const assetByUrl = /* @__PURE__ */ new Map();
  const tracks = [];
  const markers = [];
  for (const rawM of asArr(stack?.markers)) {
    const m = asRec2(rawM);
    if (!m) continue;
    const range = asRec2(m.marked_range);
    const mMeta = asRec2(m.metadata) ?? {};
    const name = typeof m.name === "string" ? m.name : `Marker ${markers.length + 1}`;
    markers.push({
      id: `m-${markers.length + 1}`,
      name,
      note: typeof mMeta.note === "string" ? mMeta.note : typeof m.comment === "string" ? m.comment : "",
      time: otioTimeToRational(range?.start_time, fps),
      ...range?.duration ? { duration: otioTimeToRational(range.duration, fps) } : {},
      color: otioColorToMarkerColor(typeof m.color === "string" ? m.color : void 0),
      origin: name.startsWith("[CutBridge]") ? "cutbridge-downgrade" : "user"
    });
  }
  let vIdx = 0;
  let aIdx = 0;
  let subIdx = 0;
  for (const rawT of rawTracks) {
    const t = asRec2(rawT);
    if (!t) continue;
    const tMeta = asRec2(t.metadata) ?? {};
    const tCbMeta = asRec2(tMeta.cutbridge) ?? {};
    const tName = typeof t.name === "string" ? t.name : "";
    const otioKind = typeof t.kind === "string" ? t.kind : "Video";
    let kind;
    if (typeof tCbMeta.kind === "string") {
      kind = tCbMeta.kind;
    } else if (otioKind === "Audio") {
      kind = /bgm|music/i.test(tName) ? "bgm" : /voice|vo/i.test(tName) ? "voiceover" : "audio";
    } else if (/sub|caption|text/i.test(tName)) {
      kind = "subtitle";
    } else {
      kind = vIdx === 0 ? "video" : "overlay";
    }
    const clips = [];
    let cursor = zeroTime(fps.num);
    let pendingTransitionIn;
    for (const rawItem of asArr(t.children)) {
      const item = asRec2(rawItem);
      if (!item) continue;
      const schema = typeof item.OTIO_SCHEMA === "string" ? item.OTIO_SCHEMA : "";
      if (schema.startsWith("Transition.")) {
        const inOff = otioTimeToRational(item.in_offset, fps);
        const outOff = otioTimeToRational(item.out_offset, fps);
        const dur = addRational(inOff, outOff);
        const trObj = {
          type: typeof item.transition_type === "string" ? item.transition_type : "SMPTE_Dissolve",
          duration: dur
        };
        if (clips.length > 0) clips[clips.length - 1].transitionOut = trObj;
        pendingTransitionIn = trObj;
        continue;
      }
      const srcRange = asRec2(item.source_range);
      const itemDur = otioTimeToRational(srcRange?.duration, fps);
      const itemStart = otioTimeToRational(srcRange?.start_time, fps);
      if (schema.startsWith("Gap.")) {
        cursor = addRational(cursor, itemDur);
        continue;
      }
      if (schema.startsWith("Clip.")) {
        const itemMeta = asRec2(item.metadata) ?? {};
        const itemCb = asRec2(itemMeta.cutbridge) ?? {};
        let speed = 1;
        for (const rawEff of asArr(item.effects)) {
          const eff = asRec2(rawEff);
          if (eff && typeof eff.OTIO_SCHEMA === "string" && eff.OTIO_SCHEMA.startsWith("LinearTimeWarp.")) {
            if (typeof eff.time_scalar === "number" && eff.time_scalar > 0) {
              speed = eff.time_scalar;
            }
          }
        }
        const mediaRef = asRec2(item.media_reference);
        let asset;
        let sourcePath;
        if (mediaRef && typeof mediaRef.target_url === "string" && mediaRef.target_url) {
          sourcePath = targetUrlToPath(mediaRef.target_url);
          asset = assetByUrl.get(sourcePath);
          if (!asset) {
            const avail = asRec2(mediaRef.available_range);
            const refMeta = asRec2(mediaRef.metadata) ?? {};
            const resolveMeta = asRec2(refMeta.Resolve);
            const reelName2 = typeof refMeta.reel_name === "string" && refMeta.reel_name || typeof resolveMeta?.ReelName === "string" && resolveMeta.ReelName || synthesizeReelName(sourcePath, assets.length + 1);
            const isAudio = kind === "audio" || kind === "voiceover" || kind === "bgm";
            asset = {
              id: `asset-${assets.length + 1}`,
              name: typeof mediaRef.name === "string" && mediaRef.name || basename6(sourcePath) || `Asset ${assets.length + 1}`,
              path: sourcePath,
              reelName: reelName2,
              mediaType: isAudio ? "audio" : "video",
              duration: avail?.duration ? otioTimeToRational(avail.duration, fps) : itemDur,
              width: isAudio ? void 0 : width,
              height: isAudio ? void 0 : height,
              hasVideo: !isAudio,
              hasAudio: true
            };
            assets.push(asset);
            assetByUrl.set(sourcePath, asset);
          }
        }
        const timelineIn = cursor;
        const timelineDur = speed !== 1 ? scaleRational(itemDur, 1 / speed) : itemDur;
        const timelineOut = addRational(timelineIn, timelineDur);
        for (const rawM of asArr(item.markers)) {
          const m = asRec2(rawM);
          if (!m) continue;
          const range = asRec2(m.marked_range);
          const mMeta = asRec2(m.metadata) ?? {};
          const mStart = otioTimeToRational(range?.start_time, fps);
          const relOffset = subRational(mStart, itemStart);
          const mTime = addRational(
            timelineIn,
            compareRational(relOffset, zeroTime(fps.num)) >= 0 ? relOffset : zeroTime(fps.num)
          );
          const mName = typeof m.name === "string" ? m.name : `Marker ${markers.length + 1}`;
          markers.push({
            id: `m-${markers.length + 1}`,
            name: mName,
            note: typeof mMeta.note === "string" ? mMeta.note : "",
            time: mTime,
            color: otioColorToMarkerColor(typeof m.color === "string" ? m.color : void 0),
            origin: mName.startsWith("[CutBridge]") ? "cutbridge-downgrade" : "user"
          });
        }
        const text = typeof itemCb.text === "string" ? itemCb.text : void 0;
        const clipName = typeof item.name === "string" && item.name ? item.name : text?.slice(0, 40) || asset?.name || `Clip ${clips.length + 1}`;
        const restoredCrop = asRec2(itemCb.crop) ? itemCb.crop : void 0;
        const restoredKf = asRec2(itemCb.keyframes) ? itemCb.keyframes : void 0;
        const restoredFade = asRec2(itemCb.audioFade) ? itemCb.audioFade : void 0;
        const reelName = typeof itemCb.reelName === "string" && itemCb.reelName || asset?.reelName || (sourcePath ? synthesizeReelName(sourcePath) : void 0);
        clips.push({
          id: typeof itemCb.id === "string" ? itemCb.id : `otio-c-${tracks.length + 1}-${clips.length + 1}`,
          name: clipName,
          assetId: asset?.id,
          sourcePath,
          ...reelName ? { reelName } : {},
          sourceIn: itemStart,
          sourceOut: addRational(itemStart, itemDur),
          timelineIn,
          timelineOut,
          speed,
          volumeDb: typeof itemCb.volumeDb === "number" ? itemCb.volumeDb : 0,
          opacity: typeof itemCb.opacity === "number" ? itemCb.opacity : 1,
          enabled: item.enabled !== false,
          ...asRec2(itemCb.transform) ? { transform: itemCb.transform } : {},
          ...restoredCrop && isNonIdentityCrop(restoredCrop) ? { crop: restoredCrop } : {},
          ...restoredKf && hasClipKeyframes(restoredKf) ? { keyframes: restoredKf } : {},
          ...restoredFade && hasAudioFade(restoredFade) ? { audioFade: restoredFade } : {},
          ...text ? { text } : {},
          ...pendingTransitionIn ? { transitionIn: pendingTransitionIn } : {}
        });
        pendingTransitionIn = void 0;
        cursor = timelineOut;
      }
    }
    const idx = kind === "video" || kind === "overlay" ? vIdx++ : kind === "subtitle" ? subIdx++ : aIdx++;
    tracks.push({
      id: typeof tCbMeta.id === "string" ? tCbMeta.id : `${kind[0]}${idx + 1}`,
      name: tName || `${kind.toUpperCase()} ${idx + 1}`,
      kind,
      index: idx,
      clips
    });
  }
  return {
    schemaVersion: "1.0",
    id: typeof cbMeta.id === "string" ? cbMeta.id : `otio-${Date.now()}`,
    name: opts?.name || typeof root.name === "string" && root.name || "OTIO Timeline",
    sourceFormat: "otio",
    fps,
    width,
    height,
    audioSampleRate: 48e3,
    assets,
    tracks,
    markers
  };
}
function serializeOtio(ir) {
  const fps = ir.fps;
  const trackNodes = ir.tracks.map((track) => {
    const otioKind = track.kind === "audio" || track.kind === "voiceover" || track.kind === "bgm" ? "Audio" : "Video";
    const children = [];
    let cursor = zeroTime(fps.num);
    const sorted = [...track.clips].sort((a, b) => compareRational(a.timelineIn, b.timelineIn));
    for (const clip of sorted) {
      if (compareRational(clip.timelineIn, cursor) > 0) {
        const gapDur = subRational(clip.timelineIn, cursor);
        children.push({
          OTIO_SCHEMA: "Gap.1",
          name: "",
          source_range: {
            OTIO_SCHEMA: "TimeRange.1",
            start_time: rationalToOtioTime(zeroTime(fps.num), fps),
            duration: rationalToOtioTime(gapDur, fps)
          },
          effects: [],
          markers: [],
          metadata: {}
        });
      }
      const asset = ir.assets.find((a) => a.id === clip.assetId);
      const tlDur = clipTimelineDuration(clip);
      const srcDurRaw = clipSourceDuration(clip);
      const srcDur = compareRational(srcDurRaw, zeroTime(fps.num)) > 0 ? srcDurRaw : scaleRational(tlDur, clip.speed || 1);
      const effects = [];
      if (clip.speed && Math.abs(clip.speed - 1) > 1e-3) {
        effects.push({
          OTIO_SCHEMA: "LinearTimeWarp.1",
          name: "Speed",
          effect_name: "LinearTimeWarp",
          time_scalar: clip.speed,
          metadata: {}
        });
      }
      const filePath = clip.sourcePath || asset?.path || "";
      const reelName = clip.reelName || asset?.reelName || (filePath ? synthesizeReelName(filePath) : void 0);
      const mediaRef = filePath ? {
        OTIO_SCHEMA: "ExternalReference.1",
        name: asset?.name || clip.name,
        target_url: pathToTargetUrl(filePath),
        available_range: {
          OTIO_SCHEMA: "TimeRange.1",
          start_time: rationalToOtioTime(zeroTime(fps.num), fps),
          duration: rationalToOtioTime(
            asset && compareRational(asset.duration, clip.sourceOut) >= 0 ? asset.duration : clip.sourceOut,
            fps
          )
        },
        metadata: reelName ? { reel_name: reelName, Resolve: { ReelName: reelName } } : {}
      } : {
        OTIO_SCHEMA: "MissingReference.1",
        name: clip.name,
        metadata: {}
      };
      children.push({
        OTIO_SCHEMA: "Clip.1",
        name: clip.name,
        enabled: clip.enabled,
        source_range: {
          OTIO_SCHEMA: "TimeRange.1",
          start_time: rationalToOtioTime(clip.sourceIn, fps),
          duration: rationalToOtioTime(srcDur, fps)
        },
        media_reference: mediaRef,
        effects,
        markers: [],
        metadata: {
          cutbridge: {
            id: clip.id,
            volumeDb: clip.volumeDb,
            opacity: clip.opacity,
            ...reelName ? { reelName } : {},
            ...clip.transform ? { transform: clip.transform } : {},
            ...isNonIdentityCrop(clip.crop) ? { crop: clip.crop } : {},
            ...hasClipKeyframes(clip.keyframes) ? { keyframes: clip.keyframes } : {},
            ...hasAudioFade(clip.audioFade) ? { audioFade: clip.audioFade } : {},
            ...clip.text !== void 0 ? { text: clip.text } : {}
          }
        }
      });
      if (clip.transitionOut) {
        const half = scaleRational(clip.transitionOut.duration, 0.5);
        children.push({
          OTIO_SCHEMA: "Transition.1",
          name: clip.transitionOut.type,
          transition_type: clip.transitionOut.type,
          in_offset: rationalToOtioTime(half, fps),
          out_offset: rationalToOtioTime(half, fps),
          metadata: {}
        });
      }
      cursor = clip.timelineOut;
    }
    return {
      OTIO_SCHEMA: "Track.1",
      name: track.name,
      kind: otioKind,
      enabled: !track.muted,
      children,
      effects: [],
      markers: [],
      metadata: {
        cutbridge: {
          id: track.id,
          kind: track.kind,
          index: track.index
        }
      }
    };
  });
  const stackMarkers = ir.markers.map((m) => ({
    OTIO_SCHEMA: "Marker.1",
    name: m.name,
    color: markerColorToOtio(m.color),
    marked_range: {
      OTIO_SCHEMA: "TimeRange.1",
      start_time: rationalToOtioTime(m.time, fps),
      duration: rationalToOtioTime(m.duration ?? fromFrames(1, fps), fps)
    },
    metadata: {
      note: m.note,
      origin: m.origin ?? "user"
    }
  }));
  const doc = {
    OTIO_SCHEMA: "Timeline.1",
    name: ir.name,
    global_start_time: rationalToOtioTime(zeroTime(fps.num), fps),
    tracks: {
      OTIO_SCHEMA: "Stack.1",
      name: "tracks",
      children: trackNodes,
      effects: [],
      markers: stackMarkers,
      metadata: {}
    },
    metadata: {
      cutbridge: {
        id: ir.id,
        width: ir.width,
        height: ir.height,
        fps: { num: ir.fps.num, den: ir.fps.den, dropFrame: Boolean(ir.fps.dropFrame) }
      }
    }
  };
  return `${JSON.stringify(doc, null, 2)}
`;
}
var init_otio = __esm({
  "src/adapters/otio.ts"() {
    "use strict";
    init_ir();
    init_rational();
  }
});

// src/adapters/xmeml.ts
import { basename as basename7 } from "path";
function decodePathUrl(raw) {
  if (!raw) return "";
  const cleaned = raw.trim();
  if (!cleaned.startsWith("file://")) return cleaned;
  try {
    const u = new URL(cleaned);
    let p = decodeURIComponent(u.pathname);
    if (/^\/[A-Za-z]:\//.test(p)) p = p.slice(1);
    return p;
  } catch {
    return decodeURIComponent(cleaned.replace(/^file:\/\/localhost/, "").replace(/^file:\/\//, ""));
  }
}
function encodePathUrl(filePath) {
  if (!filePath) return "file://localhost/untitled.mp4";
  if (filePath.startsWith("file://") || /^https?:\/\//i.test(filePath)) return filePath;
  const normalized = filePath.replace(/\\/g, "/");
  const prefixed = normalized.startsWith("/") ? normalized : `/${normalized}`;
  const encoded = prefixed.split("/").map((seg) => encodeURIComponent(seg)).join("/").replace(/%3A/gi, ":");
  return `file://localhost${encoded}`;
}
function parseRate(rateEl) {
  const timebase = Number(childText(rateEl, "timebase") ?? "30") || 30;
  const ntsc = (childText(rateEl, "ntsc") ?? "FALSE").toUpperCase() === "TRUE";
  if (ntsc) {
    return {
      num: timebase * 1e3,
      den: 1001,
      dropFrame: timebase === 30 || timebase === 60
    };
  }
  return { num: timebase, den: 1, dropFrame: false };
}
function buildRateEl(fps) {
  const ntsc = isNtscFrameRate(fps);
  const timebase = ntsc ? Math.round(fps.num / 1e3) : Math.round(fps.num / fps.den);
  return el("rate", {}, [
    el("timebase", {}, String(timebase)),
    el("ntsc", {}, ntsc ? "TRUE" : "FALSE")
  ]);
}
function markerColorToRgba(color) {
  switch (color) {
    case "yellow":
      return { r: 245, g: 196, b: 24 };
    case "red":
      return { r: 235, g: 77, b: 75 };
    case "green":
      return { r: 46, g: 204, b: 113 };
    case "orange":
      return { r: 243, g: 156, b: 18 };
    case "purple":
      return { r: 155, g: 89, b: 182 };
    case "cyan":
      return { r: 0, g: 206, b: 209 };
    case "pink":
      return { r: 253, g: 121, b: 168 };
    default:
      return { r: 59, g: 130, b: 246 };
  }
}
function rgbaToMarkerColor(colorEl, name) {
  if (name.startsWith("[CutBridge]")) return "yellow";
  if (!colorEl) return "blue";
  const r = Number(childText(colorEl, "red") ?? "59");
  const g = Number(childText(colorEl, "green") ?? "130");
  const b = Number(childText(colorEl, "blue") ?? "246");
  if (r > 200 && g > 170 && b < 80) return "yellow";
  if (r > 200 && g < 110 && b < 110) return "red";
  if (g > 170 && r < 110) return "green";
  if (r > 200 && g > 110 && b < 80) return "orange";
  if (r > 130 && b > 150) return "purple";
  if (g > 170 && b > 170) return "cyan";
  return "blue";
}
function parseClipEffects(item, fps, inFrames, clipDurationFrames) {
  let speed = 1;
  let opacity = 1;
  let volumeDb = 0;
  let transform;
  let crop;
  const kf = {};
  let audioFade;
  const parseScalarKfs = (paramEl, transformVal) => {
    if (!paramEl) return [];
    const pts = [];
    for (const kEl of findChildren(paramEl, "keyframe")) {
      const whenF = Number(childText(kEl, "when") ?? "0");
      const rawVal = Number(childText(kEl, "value") ?? "NaN");
      if (!Number.isFinite(whenF) || !Number.isFinite(rawVal)) continue;
      const relFrames = Math.max(0, whenF - inFrames);
      pts.push({
        offset: fromFrames(relFrames, fps),
        value: transformVal(rawVal),
        interpolation: "linear"
      });
    }
    return pts;
  };
  for (const filter of findChildren(item, "filter")) {
    const eff = findChild(filter, "effect");
    if (!eff) continue;
    const effId = (childText(eff, "effectid") ?? "").toLowerCase();
    const params = findChildren(eff, "parameter");
    if (effId === "timeremap") {
      const speedParam = params.find((p) => (childText(p, "parameterid") ?? "").toLowerCase() === "speed");
      const val = Number(childText(speedParam, "value") ?? "100");
      if (Number.isFinite(val) && val > 0) {
        speed = Math.round(val / 100 * 1e4) / 1e4;
      }
    } else if (effId === "opacity") {
      const opParam = params.find((p) => (childText(p, "parameterid") ?? "").toLowerCase() === "opacity");
      const val = Number(childText(opParam, "value") ?? "100");
      if (Number.isFinite(val)) {
        opacity = Math.max(0, Math.min(1, val / 100));
      }
      const opKfs = parseScalarKfs(opParam, (n) => Math.max(0, Math.min(1, n / 100)));
      if (opKfs.length > 0) kf.opacity = opKfs;
    } else if (effId === "audiolevels") {
      const lvlParam = params.find((p) => (childText(p, "parameterid") ?? "").toLowerCase() === "level");
      const val = Number(childText(lvlParam, "value") ?? "1");
      if (Number.isFinite(val)) {
        volumeDb = gainToDb(val);
      }
      const volKfs = parseScalarKfs(lvlParam, (n) => gainToDb(n));
      if (volKfs.length > 0) {
        kf.volumeDb = volKfs;
        const first = volKfs[0];
        const second = volKfs[1];
        const last = volKfs[volKfs.length - 1];
        const prevLast = volKfs[volKfs.length - 2];
        const detectedFade = {};
        if (second && toFrames(first.offset, fps) <= 1 && first.value <= -60 && second.value > -40) {
          detectedFade.fadeIn = second.offset;
        }
        if (prevLast && clipDurationFrames > 0 && Math.abs(toFrames(last.offset, fps) - clipDurationFrames) <= 2 && last.value <= -60 && prevLast.value > -40) {
          const fadeOutDur = subRational(last.offset, prevLast.offset);
          if (toSeconds(fadeOutDur) > 0) detectedFade.fadeOut = fadeOutDur;
        }
        if (hasAudioFade(detectedFade)) audioFade = detectedFade;
      }
    } else if (effId === "crop") {
      const getPct = (pid) => {
        const p = params.find((x) => (childText(x, "parameterid") ?? "").toLowerCase() === pid);
        const v = Number(childText(p, "value") ?? "0");
        return Number.isFinite(v) && v > 0 ? Math.round(Math.min(100, v) * 100) / 1e4 : 0;
      };
      const candidate = {
        left: getPct("left"),
        right: getPct("right"),
        top: getPct("top"),
        bottom: getPct("bottom")
      };
      if (isNonIdentityCrop(candidate)) crop = candidate;
    } else if (effId === "basic") {
      const scaleP = params.find((p) => (childText(p, "parameterid") ?? "").toLowerCase() === "scale");
      const rotP = params.find((p) => (childText(p, "parameterid") ?? "").toLowerCase() === "rotation");
      const centerP = params.find((p) => (childText(p, "parameterid") ?? "").toLowerCase() === "center");
      const centerVal = findChild(centerP, "value");
      const scaleVal = Number(childText(scaleP, "value") ?? "100") / 100;
      const rotVal = Number(childText(rotP, "value") ?? "0");
      const cx = Number(childText(centerVal, "horiz") ?? "0");
      const cy = Number(childText(centerVal, "vert") ?? "0");
      transform = {
        x: Number.isFinite(cx) ? cx : 0,
        y: Number.isFinite(cy) ? cy : 0,
        scaleX: Number.isFinite(scaleVal) ? scaleVal : 1,
        scaleY: Number.isFinite(scaleVal) ? scaleVal : 1,
        rotation: Number.isFinite(rotVal) ? rotVal : 0
      };
      const scaleKfs = parseScalarKfs(scaleP, (n) => Math.round(n / 100 * 1e4) / 1e4);
      if (scaleKfs.length > 0) {
        kf.scaleX = scaleKfs;
        kf.scaleY = scaleKfs.map((pt) => ({ ...pt }));
      }
      const rotKfs = parseScalarKfs(rotP, (n) => n);
      if (rotKfs.length > 0) kf.rotation = rotKfs;
      if (centerP) {
        const px = [];
        const py = [];
        for (const kEl of findChildren(centerP, "keyframe")) {
          const whenF = Number(childText(kEl, "when") ?? "0");
          const valEl = findChild(kEl, "value");
          const h = Number(childText(valEl, "horiz") ?? "NaN");
          const v = Number(childText(valEl, "vert") ?? "NaN");
          const off = fromFrames(Math.max(0, whenF - inFrames), fps);
          if (Number.isFinite(h)) px.push({ offset: off, value: h, interpolation: "linear" });
          if (Number.isFinite(v)) py.push({ offset: off, value: v, interpolation: "linear" });
        }
        if (px.length > 0) kf.positionX = px;
        if (py.length > 0) kf.positionY = py;
      }
    }
  }
  return {
    speed,
    opacity,
    volumeDb,
    transform,
    crop,
    keyframes: hasClipKeyframes(kf) ? kf : void 0,
    audioFade
  };
}
function parseXmeml(xmlSource, opts) {
  const root = parseXml(xmlSource);
  if (root.tag !== "xmeml") {
    throw new Error(`Expected <xmeml> root element, got <${root.tag}>`);
  }
  let sequence = findChild(root, "sequence");
  if (!sequence) {
    const project = findChild(root, "project");
    const children = findChild(project, "children");
    sequence = findChild(children, "sequence");
  }
  if (!sequence) {
    throw new Error("xmeml document does not contain a <sequence> element");
  }
  const fps = parseRate(findChild(sequence, "rate"));
  const media = findChild(sequence, "media");
  const videoEl = findChild(media, "video");
  const audioEl = findChild(media, "audio");
  const sampleChar = findChild(findChild(videoEl, "format"), "samplecharacteristics");
  const width = Number(childText(sampleChar, "width") ?? "1920") || 1920;
  const height = Number(childText(sampleChar, "height") ?? "1080") || 1080;
  const assets = [];
  const fileAssetMap = /* @__PURE__ */ new Map();
  const tracks = [];
  const markers = [];
  function registerFile(fileEl, defaultType) {
    if (!fileEl) return void 0;
    const fileId = fileEl.attrs.id ?? "";
    if (fileId && fileAssetMap.has(fileId)) {
      return fileAssetMap.get(fileId);
    }
    const pathUrl = childText(fileEl, "pathurl");
    const filePath = decodePathUrl(pathUrl);
    const name = childText(fileEl, "name") || (filePath ? basename7(filePath) : fileId || "Untitled");
    const fileRate = findChild(fileEl, "rate") ? parseRate(findChild(fileEl, "rate")) : fps;
    const durFrames = Number(childText(fileEl, "duration") ?? "300") || 300;
    const tcEl = findChild(fileEl, "timecode");
    const reelName = childText(findChild(tcEl, "reel"), "name") || synthesizeReelName(filePath || name, assets.length + 1);
    const id = fileId || `file-${assets.length + 1}`;
    const asset = {
      id,
      name,
      path: filePath,
      reelName,
      mediaType: defaultType,
      duration: fromFrames(durFrames, fileRate),
      fps: fileRate,
      width: defaultType === "video" ? width : void 0,
      height: defaultType === "video" ? height : void 0,
      hasVideo: defaultType === "video",
      hasAudio: true
    };
    assets.push(asset);
    fileAssetMap.set(id, asset);
    return asset;
  }
  const videoTracks = findChildren(videoEl, "track");
  let vIdx = 0;
  let subIdx = 0;
  for (const trackEl of videoTracks) {
    const clipItems = findChildren(trackEl, "clipitem");
    const genItems = findChildren(trackEl, "generatoritem");
    if (genItems.length > 0 && clipItems.length === 0) {
      const subClips = [];
      for (const gen of genItems) {
        const startF = Number(childText(gen, "start") ?? "0");
        const endF = Number(childText(gen, "end") ?? "0");
        if (endF <= startF) continue;
        const eff = findChild(gen, "effect");
        const params = findChildren(eff, "parameter");
        const textParam = params.find((p) => (childText(p, "parameterid") ?? "").toLowerCase() === "str");
        const text = (childText(textParam, "value") ?? childText(gen, "name") ?? "").trim();
        if (!text) continue;
        const tlIn = fromFrames(startF, fps);
        const tlOut = fromFrames(endF, fps);
        subClips.push({
          id: gen.attrs.id || `sub-${subClips.length + 1}`,
          name: text.split("\n")[0].slice(0, 40),
          sourceIn: zeroTime(fps.num),
          sourceOut: fromFrames(endF - startF, fps),
          timelineIn: tlIn,
          timelineOut: tlOut,
          speed: 1,
          volumeDb: 0,
          opacity: 1,
          enabled: (childText(gen, "enabled") ?? "TRUE").toUpperCase() !== "FALSE",
          text
        });
      }
      if (subClips.length > 0) {
        tracks.push({
          id: `t${subIdx + 1}`,
          name: subIdx === 0 ? "T1 Subtitles" : `T${subIdx + 1} Subtitles`,
          kind: "subtitle",
          index: subIdx,
          clips: subClips
        });
        subIdx++;
      }
      continue;
    }
    const clips = [];
    for (const item of clipItems) {
      const startF = Number(childText(item, "start") ?? "0");
      const endF = Number(childText(item, "end") ?? "0");
      if (endF <= startF) continue;
      const inF = Number(childText(item, "in") ?? "0");
      const outF = Number(childText(item, "out") ?? String(endF - startF));
      const asset = registerFile(findChild(item, "file"), "video");
      const fx = parseClipEffects(item, fps, Math.max(0, inF), endF - startF);
      clips.push({
        id: item.attrs.id || `v-${vIdx}-${clips.length + 1}`,
        name: childText(item, "name") || asset?.name || `Clip ${clips.length + 1}`,
        assetId: asset?.id,
        sourcePath: asset?.path,
        reelName: asset?.reelName ?? synthesizeReelName(asset?.path || childText(item, "name") || `v-${clips.length + 1}`),
        sourceIn: fromFrames(Math.max(0, inF), fps),
        sourceOut: fromFrames(Math.max(inF + 1, outF), fps),
        timelineIn: fromFrames(startF, fps),
        timelineOut: fromFrames(endF, fps),
        speed: fx.speed,
        volumeDb: fx.volumeDb,
        opacity: fx.opacity,
        enabled: (childText(item, "enabled") ?? "TRUE").toUpperCase() !== "FALSE",
        transform: fx.transform,
        ...fx.crop ? { crop: fx.crop } : {},
        ...fx.keyframes ? { keyframes: fx.keyframes } : {},
        ...fx.audioFade ? { audioFade: fx.audioFade } : {}
      });
    }
    for (const trEl of findChildren(trackEl, "transitionitem")) {
      const startF = Number(childText(trEl, "start") ?? "0");
      const endF = Number(childText(trEl, "end") ?? "0");
      if (endF <= startF) continue;
      const effEl = findChild(trEl, "effect");
      const transType = childText(effEl, "name") || childText(effEl, "effectid") || "Cross Dissolve";
      const transObj = { type: transType, duration: fromFrames(endF - startF, fps) };
      const cutFrame = Math.round((startF + endF) / 2);
      for (const c of clips) {
        if (Math.abs(toFrames(c.timelineOut, fps) - cutFrame) <= 1) {
          c.transitionOut = transObj;
        }
        if (Math.abs(toFrames(c.timelineIn, fps) - cutFrame) <= 1) {
          c.transitionIn = transObj;
        }
      }
    }
    const kind = vIdx === 0 ? "video" : "overlay";
    tracks.push({
      id: `v${vIdx + 1}`,
      name: vIdx === 0 ? "V1 Main" : `V${vIdx + 1} Overlay`,
      kind,
      index: vIdx,
      clips
    });
    vIdx++;
  }
  const audioTracks = findChildren(audioEl, "track");
  let aIdx = 0;
  for (const trackEl of audioTracks) {
    const clipItems = findChildren(trackEl, "clipitem");
    const clips = [];
    for (const item of clipItems) {
      const startF = Number(childText(item, "start") ?? "0");
      const endF = Number(childText(item, "end") ?? "0");
      if (endF <= startF) continue;
      const inF = Number(childText(item, "in") ?? "0");
      const outF = Number(childText(item, "out") ?? String(endF - startF));
      const asset = registerFile(findChild(item, "file"), "audio");
      const fx = parseClipEffects(item, fps, Math.max(0, inF), endF - startF);
      clips.push({
        id: item.attrs.id || `a-${aIdx}-${clips.length + 1}`,
        name: childText(item, "name") || asset?.name || `Audio ${clips.length + 1}`,
        assetId: asset?.id,
        sourcePath: asset?.path,
        reelName: asset?.reelName ?? synthesizeReelName(asset?.path || childText(item, "name") || `a-${clips.length + 1}`),
        sourceIn: fromFrames(Math.max(0, inF), fps),
        sourceOut: fromFrames(Math.max(inF + 1, outF), fps),
        timelineIn: fromFrames(startF, fps),
        timelineOut: fromFrames(endF, fps),
        speed: fx.speed,
        volumeDb: fx.volumeDb,
        opacity: 1,
        enabled: (childText(item, "enabled") ?? "TRUE").toUpperCase() !== "FALSE",
        ...fx.keyframes ? { keyframes: fx.keyframes } : {},
        ...fx.audioFade ? { audioFade: fx.audioFade } : {}
      });
    }
    if (clips.length > 0) {
      const hasBgm = clips.some((c) => /bgm|music|beat|配乐/i.test(c.name));
      const hasVo = clips.some((c) => /voice|vo|narration|配音/i.test(c.name));
      const kind = hasBgm ? "bgm" : hasVo ? "voiceover" : "audio";
      tracks.push({
        id: `a${aIdx + 1}`,
        name: kind === "bgm" ? `A${aIdx + 1} BGM` : kind === "voiceover" ? `A${aIdx + 1} Voiceover` : `A${aIdx + 1} Audio`,
        kind,
        index: aIdx,
        clips
      });
      aIdx++;
    }
  }
  for (const mEl of findChildren(sequence, "marker")) {
    const mName = childText(mEl, "name") || `Marker ${markers.length + 1}`;
    const mComment = childText(mEl, "comment") ?? "";
    const inF = Number(childText(mEl, "in") ?? "0");
    const outF = Number(childText(mEl, "out") ?? "-1");
    markers.push({
      id: `m-${markers.length + 1}`,
      name: mName,
      note: mComment,
      time: fromFrames(Math.max(0, inF), fps),
      ...outF > inF ? { duration: fromFrames(outF - inF, fps) } : {},
      color: rgbaToMarkerColor(findChild(mEl, "color"), mName),
      origin: mName.startsWith("[CutBridge]") ? "cutbridge-downgrade" : "user"
    });
  }
  return {
    schemaVersion: "1.0",
    id: sequence.attrs.id || `xmeml-${Date.now()}`,
    name: opts?.name || childText(sequence, "name") || "Premiere Sequence",
    sourceFormat: "xmeml",
    fps,
    width,
    height,
    audioSampleRate: 48e3,
    assets,
    tracks,
    markers
  };
}
function serializeXmeml(ir) {
  const fps = ir.fps;
  const totalFrames = toFrames(computeTimelineDuration(ir), fps);
  const declaredFiles = /* @__PURE__ */ new Set();
  const fileIdByKey = /* @__PURE__ */ new Map();
  let nextFileNum = 1;
  function buildFileEl(clip, isAudio) {
    const key = clip.assetId || clip.sourcePath || clip.name;
    let fileId = fileIdByKey.get(key);
    if (!fileId) {
      fileId = `file-${nextFileNum++}`;
      fileIdByKey.set(key, fileId);
    }
    if (declaredFiles.has(fileId)) {
      return el("file", { id: fileId });
    }
    declaredFiles.add(fileId);
    const asset = ir.assets.find((a) => a.id === clip.assetId);
    const filePath = clip.sourcePath || asset?.path || `/${clip.name.replace(/\s+/g, "_")}.${isAudio ? "wav" : "mp4"}`;
    const durFrames = Math.max(
      toFrames(clip.sourceOut, fps),
      asset ? toFrames(asset.duration, fps) : 0,
      30
    );
    const mediaChildren = [];
    if (!isAudio) {
      mediaChildren.push(
        el("video", {}, [
          el("samplecharacteristics", {}, [
            buildRateEl(fps),
            el("width", {}, String(asset?.width ?? ir.width)),
            el("height", {}, String(asset?.height ?? ir.height))
          ])
        ])
      );
    }
    mediaChildren.push(
      el("audio", {}, [
        el("samplecharacteristics", {}, [
          el("depth", {}, "16"),
          el("samplerate", {}, String(ir.audioSampleRate ?? 48e3))
        ]),
        el("channelcount", {}, "2")
      ])
    );
    const reelName = clip.reelName || asset?.reelName || synthesizeReelName(filePath || clip.name, nextFileNum);
    return el("file", { id: fileId }, [
      el("name", {}, asset?.name || clip.name),
      el("pathurl", {}, encodePathUrl(filePath)),
      buildRateEl(fps),
      el("duration", {}, String(durFrames)),
      el("timecode", {}, [
        buildRateEl(fps),
        el("string", {}, fps.dropFrame ? "00:00:00;00" : "00:00:00:00"),
        el("frame", {}, "0"),
        el("displayformat", {}, fps.dropFrame ? "DF" : "NDF"),
        el("reel", {}, [el("name", {}, reelName)])
      ]),
      el("media", {}, mediaChildren)
    ]);
  }
  function buildClipFilters(clip, isAudio, inF) {
    const filters = [];
    const kf = clip.keyframes;
    if (clip.speed && Math.abs(clip.speed - 1) > 1e-3) {
      filters.push(
        el("filter", {}, [
          el("effect", {}, [
            el("name", {}, "Time Remap"),
            el("effectid", {}, "timeremap"),
            el("effectcategory", {}, "motion"),
            el("effecttype", {}, "motion"),
            el("parameter", {}, [
              el("parameterid", {}, "speed"),
              el("name", {}, "Speed"),
              el("value", {}, String(Math.round(clip.speed * 1e4) / 100))
            ])
          ])
        ])
      );
    }
    const hasOpacityKf = Boolean(kf?.opacity?.length);
    if (!isAudio && (clip.opacity < 0.999 || hasOpacityKf)) {
      const opKfEls = (kf?.opacity ?? []).map(
        (pt) => el("keyframe", {}, [
          el("when", {}, String(inF + toFrames(pt.offset, fps))),
          el("value", {}, String(Math.round(pt.value * 1e4) / 100))
        ])
      );
      filters.push(
        el("filter", {}, [
          el("effect", {}, [
            el("name", {}, "Opacity"),
            el("effectid", {}, "opacity"),
            el("effectcategory", {}, "motion"),
            el("effecttype", {}, "motion"),
            el("parameter", {}, [
              el("parameterid", {}, "opacity"),
              el("name", {}, "opacity"),
              el("value", {}, String(Math.round(clip.opacity * 1e4) / 100)),
              ...opKfEls
            ])
          ])
        ])
      );
    }
    if (!isAudio && isNonIdentityCrop(clip.crop) && clip.crop) {
      filters.push(
        el("filter", {}, [
          el("effect", {}, [
            el("name", {}, "Crop"),
            el("effectid", {}, "crop"),
            el("effectcategory", {}, "motion"),
            el("effecttype", {}, "motion"),
            el("parameter", {}, [
              el("parameterid", {}, "left"),
              el("name", {}, "Left"),
              el("value", {}, String(Math.round(clip.crop.left * 1e4) / 100))
            ]),
            el("parameter", {}, [
              el("parameterid", {}, "right"),
              el("name", {}, "Right"),
              el("value", {}, String(Math.round(clip.crop.right * 1e4) / 100))
            ]),
            el("parameter", {}, [
              el("parameterid", {}, "top"),
              el("name", {}, "Top"),
              el("value", {}, String(Math.round(clip.crop.top * 1e4) / 100))
            ]),
            el("parameter", {}, [
              el("parameterid", {}, "bottom"),
              el("name", {}, "Bottom"),
              el("value", {}, String(Math.round(clip.crop.bottom * 1e4) / 100))
            ])
          ])
        ])
      );
    }
    const hasMotionKf = Boolean(
      kf?.positionX?.length || kf?.positionY?.length || kf?.scaleX?.length || kf?.rotation?.length
    );
    if (!isAudio && (isNonIdentityTransform(clip.transform) && clip.transform || hasMotionKf)) {
      const tr = clip.transform ?? { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0 };
      const scaleKfs = (kf?.scaleX ?? []).map(
        (pt) => el("keyframe", {}, [
          el("when", {}, String(inF + toFrames(pt.offset, fps))),
          el("value", {}, String(Math.round(pt.value * 1e4) / 100))
        ])
      );
      const rotKfs = (kf?.rotation ?? []).map(
        (pt) => el("keyframe", {}, [
          el("when", {}, String(inF + toFrames(pt.offset, fps))),
          el("value", {}, String(pt.value))
        ])
      );
      const centerKfs = [];
      if (kf?.positionX?.length || kf?.positionY?.length) {
        const px = kf?.positionX ?? [];
        const py = kf?.positionY ?? [];
        const len = Math.max(px.length, py.length);
        for (let i = 0; i < len; i++) {
          const ptX = px[i] ?? px[px.length - 1];
          const ptY = py[i] ?? py[py.length - 1];
          const off = ptX?.offset ?? ptY?.offset ?? zeroTime(fps.num);
          centerKfs.push(
            el("keyframe", {}, [
              el("when", {}, String(inF + toFrames(off, fps))),
              el("value", {}, [
                el("horiz", {}, String(ptX?.value ?? tr.x)),
                el("vert", {}, String(ptY?.value ?? tr.y))
              ])
            ])
          );
        }
      }
      filters.push(
        el("filter", {}, [
          el("effect", {}, [
            el("name", {}, "Basic Motion"),
            el("effectid", {}, "basic"),
            el("effectcategory", {}, "motion"),
            el("effecttype", {}, "motion"),
            el("parameter", {}, [
              el("parameterid", {}, "scale"),
              el("name", {}, "Scale"),
              el("value", {}, String(Math.round(tr.scaleX * 1e4) / 100)),
              ...scaleKfs
            ]),
            el("parameter", {}, [
              el("parameterid", {}, "rotation"),
              el("name", {}, "Rotation"),
              el("value", {}, String(tr.rotation)),
              ...rotKfs
            ]),
            el("parameter", {}, [
              el("parameterid", {}, "center"),
              el("name", {}, "Center"),
              el("value", {}, [
                el("horiz", {}, String(tr.x)),
                el("vert", {}, String(tr.y))
              ]),
              ...centerKfs
            ])
          ])
        ])
      );
    }
    const hasVolKf = Boolean(kf?.volumeDb?.length);
    const hasFade = hasAudioFade(clip.audioFade);
    if (Math.abs(clip.volumeDb) > 0.01 || hasVolKf || hasFade) {
      let volPoints = kf?.volumeDb ? [...kf.volumeDb] : [];
      if (volPoints.length === 0 && hasFade && clip.audioFade) {
        const clipDur = clipTimelineDuration(clip);
        const targetDb = clip.volumeDb;
        if (clip.audioFade.fadeIn && toSeconds(clip.audioFade.fadeIn) > 0) {
          volPoints.push({ offset: zeroTime(fps.num), value: -96 });
          volPoints.push({ offset: clip.audioFade.fadeIn, value: targetDb });
        }
        if (clip.audioFade.fadeOut && toSeconds(clip.audioFade.fadeOut) > 0) {
          const outStart = subRational(clipDur, clip.audioFade.fadeOut);
          if (compareRational(outStart, zeroTime(fps.num)) >= 0) {
            volPoints.push({ offset: outStart, value: targetDb });
            volPoints.push({ offset: clipDur, value: -96 });
          }
        }
      }
      const volKfEls = volPoints.map(
        (pt) => el("keyframe", {}, [
          el("when", {}, String(inF + toFrames(pt.offset, fps))),
          el("value", {}, String(dbToGain(pt.value)))
        ])
      );
      filters.push(
        el("filter", {}, [
          el("effect", {}, [
            el("name", {}, "Audio Levels"),
            el("effectid", {}, "audiolevels"),
            el("effectcategory", {}, "audiolevels"),
            el("effecttype", {}, "audiolevels"),
            el("parameter", {}, [
              el("parameterid", {}, "level"),
              el("name", {}, "Level"),
              el("value", {}, String(dbToGain(clip.volumeDb))),
              ...volKfEls
            ])
          ])
        ])
      );
    }
    return filters;
  }
  let clipIdSeq = 1;
  const videoTrackEls = [];
  const audioTrackEls = [];
  for (const track of ir.tracks) {
    if (track.kind === "video" || track.kind === "overlay") {
      const items = [];
      for (const clip of track.clips) {
        const startF = toFrames(clip.timelineIn, fps);
        const endF = toFrames(clip.timelineOut, fps);
        const inF = toFrames(clip.sourceIn, fps);
        const outF = Math.max(inF + 1, toFrames(clip.sourceOut, fps));
        items.push(
          el("clipitem", { id: `clipitem-${clipIdSeq++}` }, [
            el("name", {}, clip.name),
            el("enabled", {}, clip.enabled ? "TRUE" : "FALSE"),
            el("duration", {}, String(Math.max(1, outF - inF))),
            buildRateEl(fps),
            el("start", {}, String(startF)),
            el("end", {}, String(endF)),
            el("in", {}, String(inF)),
            el("out", {}, String(outF)),
            buildFileEl(clip, false),
            ...buildClipFilters(clip, false, inF)
          ])
        );
        if (clip.transitionOut && compareRational(clip.transitionOut.duration, zeroTime(fps.num)) > 0) {
          const durF = Math.max(1, toFrames(clip.transitionOut.duration, fps));
          const halfLeft = Math.floor(durF / 2);
          const tStart = Math.max(0, endF - halfLeft);
          const tEnd = tStart + durF;
          const trName = clip.transitionOut.type || "Cross Dissolve";
          items.push(
            el("transitionitem", {}, [
              el("start", {}, String(tStart)),
              el("end", {}, String(tEnd)),
              el("alignment", {}, "center"),
              buildRateEl(fps),
              el("effect", {}, [
                el("name", {}, trName),
                el("effectid", {}, trName),
                el("effectcategory", {}, "Dissolve"),
                el("effecttype", {}, "transition"),
                el("mediatype", {}, "video")
              ])
            ])
          );
        }
      }
      videoTrackEls.push(el("track", {}, items));
    } else if (track.kind === "subtitle") {
      const items = track.clips.filter((c) => Boolean(c.text?.trim())).map((clip) => {
        const startF = toFrames(clip.timelineIn, fps);
        const endF = toFrames(clip.timelineOut, fps);
        const durF = Math.max(1, endF - startF);
        return el("generatoritem", { id: `gen-${clipIdSeq++}` }, [
          el("name", {}, clip.name),
          el("enabled", {}, clip.enabled ? "TRUE" : "FALSE"),
          el("duration", {}, String(durF)),
          buildRateEl(fps),
          el("start", {}, String(startF)),
          el("end", {}, String(endF)),
          el("in", {}, "0"),
          el("out", {}, String(durF)),
          el("effect", {}, [
            el("name", {}, "Text"),
            el("effectid", {}, "Text"),
            el("effectcategory", {}, "Text"),
            el("effecttype", {}, "generator"),
            el("parameter", {}, [
              el("parameterid", {}, "str"),
              el("name", {}, "Text"),
              el("value", {}, clip.text ?? "")
            ])
          ])
        ]);
      });
      if (items.length > 0) {
        videoTrackEls.push(el("track", {}, items));
      }
    } else {
      const items = track.clips.map((clip) => {
        const startF = toFrames(clip.timelineIn, fps);
        const endF = toFrames(clip.timelineOut, fps);
        const inF = toFrames(clip.sourceIn, fps);
        const outF = Math.max(inF + 1, toFrames(clip.sourceOut, fps));
        return el("clipitem", { id: `clipitem-${clipIdSeq++}` }, [
          el("name", {}, clip.name),
          el("enabled", {}, clip.enabled ? "TRUE" : "FALSE"),
          el("duration", {}, String(Math.max(1, outF - inF))),
          buildRateEl(fps),
          el("start", {}, String(startF)),
          el("end", {}, String(endF)),
          el("in", {}, String(inF)),
          el("out", {}, String(outF)),
          buildFileEl(clip, true),
          el("sourcetrack", {}, [el("mediatype", {}, "audio"), el("trackindex", {}, "1")]),
          ...buildClipFilters(clip, true, inF)
        ]);
      });
      audioTrackEls.push(el("track", {}, items));
    }
  }
  const markerEls = ir.markers.map((m) => {
    const inF = toFrames(m.time, fps);
    const outF = m.duration ? inF + Math.max(1, toFrames(m.duration, fps)) : -1;
    const rgb = markerColorToRgba(m.color);
    return el("marker", {}, [
      el("name", {}, m.name),
      el("comment", {}, m.note),
      el("in", {}, String(inF)),
      el("out", {}, String(outF)),
      el("color", {}, [
        el("alpha", {}, "255"),
        el("red", {}, String(rgb.r)),
        el("green", {}, String(rgb.g)),
        el("blue", {}, String(rgb.b))
      ])
    ]);
  });
  const sequenceChildren = [
    el("name", {}, ir.name),
    el("duration", {}, String(totalFrames)),
    buildRateEl(fps),
    el("timecode", {}, [
      buildRateEl(fps),
      el("string", {}, ir.startTimecode ?? (fps.dropFrame ? "00:00:00;00" : "00:00:00:00")),
      el("frame", {}, "0"),
      el("displayformat", {}, fps.dropFrame ? "DF" : "NDF")
    ]),
    el("media", {}, [
      el("video", {}, [
        el("format", {}, [
          el("samplecharacteristics", {}, [
            buildRateEl(fps),
            el("width", {}, String(ir.width)),
            el("height", {}, String(ir.height)),
            el("pixelaspectratio", {}, "square")
          ])
        ]),
        ...videoTrackEls
      ]),
      el("audio", {}, [
        el("format", {}, [
          el("samplecharacteristics", {}, [
            el("depth", {}, "16"),
            el("samplerate", {}, String(ir.audioSampleRate ?? 48e3))
          ])
        ]),
        ...audioTrackEls
      ])
    ]),
    ...markerEls
  ];
  const doc = el("xmeml", { version: "4" }, [
    el("sequence", { id: "sequence-1" }, sequenceChildren)
  ]);
  return serializeXml(doc, { declaration: true, doctype: "xmeml" });
}
var init_xmeml = __esm({
  "src/adapters/xmeml.ts"() {
    "use strict";
    init_ir();
    init_rational();
    init_xml();
  }
});

// src/core/relink.ts
import { readdirSync, statSync } from "fs";
import { basename as basename8, extname, join, resolve } from "path";
function indexMediaFiles(rootDir, maxDepth = 6) {
  const byBasename = /* @__PURE__ */ new Map();
  const byStem = /* @__PURE__ */ new Map();
  function walk(dir, depth) {
    if (depth > maxDepth) return;
    let entries;
    try {
      entries = readdirSync(dir);
    } catch {
      return;
    }
    for (const name of entries) {
      if (name.startsWith(".") || name === "node_modules") continue;
      const full = join(dir, name);
      let st;
      try {
        st = statSync(full);
      } catch {
        continue;
      }
      if (st.isDirectory()) {
        walk(full, depth + 1);
      } else if (st.isFile()) {
        const lowerBase = name.toLowerCase();
        if (!byBasename.has(lowerBase)) {
          byBasename.set(lowerBase, resolve(full));
        }
        const stem = name.slice(0, name.length - extname(name).length).toLowerCase();
        if (stem && !byStem.has(stem)) {
          byStem.set(stem, resolve(full));
        }
      }
    }
  }
  walk(resolve(rootDir), 0);
  return { byBasename, byStem };
}
function extractBasenameCrossPlatform(filePath) {
  const normalized = filePath.replace(/\\/g, "/");
  return basename8(normalized);
}
function relinkTimelineMedia(ir, mediaDir) {
  const out = cloneTimelineIR(ir);
  const { byBasename, byStem } = indexMediaFiles(mediaDir);
  const mappings = [];
  const unresolvedPaths = [];
  const pathRemap = /* @__PURE__ */ new Map();
  function tryResolve(origPath) {
    if (!origPath) return null;
    if (pathRemap.has(origPath)) return pathRemap.get(origPath);
    const base = extractBasenameCrossPlatform(origPath);
    const exact = byBasename.get(base.toLowerCase());
    if (exact) {
      pathRemap.set(origPath, exact);
      return exact;
    }
    const stem = base.slice(0, base.length - extname(base).length).toLowerCase();
    const fuzzy = stem ? byStem.get(stem) : void 0;
    if (fuzzy) {
      pathRemap.set(origPath, fuzzy);
      return fuzzy;
    }
    return null;
  }
  for (const asset of out.assets) {
    if (!asset.path) continue;
    const matched = tryResolve(asset.path);
    if (matched) {
      if (matched !== asset.path) {
        mappings.push({ from: asset.path, to: matched });
        asset.path = matched;
      }
      asset.missing = false;
    } else {
      asset.missing = true;
      unresolvedPaths.push(asset.path);
    }
  }
  for (const track of out.tracks) {
    for (const clip of track.clips) {
      if (!clip.sourcePath) continue;
      const matched = tryResolve(clip.sourcePath);
      if (matched) {
        clip.sourcePath = matched;
      }
    }
  }
  return {
    ir: out,
    relinkedCount: mappings.length,
    unresolvedPaths: Array.from(new Set(unresolvedPaths)),
    mappings
  };
}
function applyTimecodeOffset(ir, offsetSpec, target = "source") {
  const trimmed = offsetSpec.trim();
  const sign = trimmed.startsWith("-") ? -1 : 1;
  const unsigned = trimmed.replace(/^[+-]/, "").trim();
  let delta = zeroTime(ir.fps.num);
  if (/^\d{1,2}:\d{2}:\d{2}[:;]\d{2}$/.test(unsigned)) {
    delta = parseTimecode(unsigned, ir.fps);
  } else {
    const sec = Number(unsigned.replace(/s$/i, ""));
    if (!Number.isFinite(sec)) {
      throw new Error(
        `Invalid --tc-offset value "${offsetSpec}". Expected SMPTE timecode (e.g. +01:00:00:00) or seconds (e.g. -2.5s).`
      );
    }
    delta = fromSeconds(sec, ir.fps);
  }
  if (sign < 0) {
    delta = { value: -delta.value, rate: delta.rate };
  }
  const out = cloneTimelineIR(ir);
  const zero = zeroTime(ir.fps.num);
  for (const track of out.tracks) {
    for (const clip of track.clips) {
      if (target === "source") {
        const sIn = addRational(clip.sourceIn, delta);
        const sOut = addRational(clip.sourceOut, delta);
        clip.sourceIn = compareRational(sIn, zero) < 0 ? zero : sIn;
        clip.sourceOut = compareRational(sOut, clip.sourceIn) <= 0 ? clip.sourceIn : sOut;
      } else {
        const tIn = addRational(clip.timelineIn, delta);
        const tOut = addRational(clip.timelineOut, delta);
        clip.timelineIn = compareRational(tIn, zero) < 0 ? zero : tIn;
        clip.timelineOut = compareRational(tOut, clip.timelineIn) <= 0 ? clip.timelineIn : tOut;
      }
    }
  }
  if (target === "timeline") {
    for (const m of out.markers) {
      const t = addRational(m.time, delta);
      m.time = compareRational(t, zero) < 0 ? zero : t;
    }
  }
  return out;
}
var init_relink = __esm({
  "src/core/relink.ts"() {
    "use strict";
    init_ir();
    init_rational();
  }
});

// src/core/formats.ts
var formats_exports = {};
__export(formats_exports, {
  convertTimeline: () => convertTimeline,
  detectFormat: () => detectFormat,
  inferFormatFromOutputPath: () => inferFormatFromOutputPath,
  normalizeFormat: () => normalizeFormat,
  parseTimelineString: () => parseTimelineString,
  readTimelineFile: () => readTimelineFile,
  serializeTimeline: () => serializeTimeline,
  writeSerializedOutput: () => writeSerializedOutput
});
import { existsSync as existsSync2, readFileSync, statSync as statSync2 } from "fs";
import { mkdir, writeFile } from "fs/promises";
import { basename as basename9, dirname, extname as extname2, join as join2, resolve as resolve2 } from "path";
function normalizeFormat(input) {
  const lower = input.trim().toLowerCase();
  switch (lower) {
    case "capcut":
    case "jianying":
    case "jy":
      return "capcut";
    case "fcpxml":
    case "fcp":
    case "resolve":
    case "davinci":
      return "fcpxml";
    case "xmeml":
    case "premiere":
    case "fcp7":
    case "xml":
      return "xmeml";
    case "otio":
    case "opentimelineio":
      return "otio";
    case "edl":
    case "cmx3600":
      return "edl";
    case "manifest":
    case "shot-manifest":
    case "shot_manifest":
      return "manifest";
    case "srt":
      return "srt";
    case "vtt":
    case "webvtt":
      return "vtt";
    case "ass":
    case "ssa":
      return "ass";
    default:
      throw new Error(
        `Unknown timeline format "${input}". Supported: capcut (jianying), fcpxml (resolve/fcp), xmeml (premiere/fcp7), otio, edl, manifest (shot-manifest), srt, vtt, ass.`
      );
  }
}
function inferFormatFromOutputPath(outPath) {
  if (!outPath || !outPath.trim()) return void 0;
  const lower = outPath.trim().toLowerCase();
  const base = basename9(lower);
  const ext = extname2(lower);
  if (ext === ".fcpxml") return "fcpxml";
  if (ext === ".xml") return "xmeml";
  if (ext === ".otio") return "otio";
  if (ext === ".edl") return "edl";
  if (ext === ".srt") return "srt";
  if (ext === ".vtt") return "vtt";
  if (ext === ".ass" || ext === ".ssa") return "ass";
  if (base === "draft_content.json" || base === "template.json" || base === "draft_info.json") {
    return "capcut";
  }
  if (lower.endsWith(".shot-manifest.json") || ext === ".json" && base.includes("manifest")) {
    return "manifest";
  }
  if (ext === ".json" && base.includes("draft")) {
    return "capcut";
  }
  return void 0;
}
function detectFormat(content, filePath) {
  const trimmed = content.replace(/^\uFEFF/, "").trim();
  const ext = filePath ? extname2(filePath).toLowerCase() : "";
  const base = filePath ? basename9(filePath).toLowerCase() : "";
  if (ext === ".fcpxml") return "fcpxml";
  if (ext === ".otio") return "otio";
  if (ext === ".edl") return "edl";
  if (ext === ".srt") return "srt";
  if (ext === ".vtt") return "vtt";
  if (ext === ".ass" || ext === ".ssa") return "ass";
  if (base === "draft_content.json" || base === "template.json" || base === "draft_info.json") {
    return "capcut";
  }
  if (/^\[Script Info\]/im.test(trimmed.slice(0, 512)) || /^Dialogue:\s*\d+,/im.test(trimmed.slice(0, 1024))) {
    return "ass";
  }
  if (/^WEBVTT\b/i.test(trimmed)) return "vtt";
  if (/<fcpxml\b/i.test(trimmed.slice(0, 1024))) return "fcpxml";
  if (/<xmeml\b/i.test(trimmed.slice(0, 1024))) return "xmeml";
  if (trimmed.startsWith("{")) {
    try {
      const obj = JSON.parse(trimmed);
      if (typeof obj.OTIO_SCHEMA === "string" && obj.OTIO_SCHEMA.startsWith("Timeline.")) {
        return "otio";
      }
      if (obj.schema_version === "1.0" && Array.isArray(obj.shots)) {
        return "manifest";
      }
      if (obj.materials && Array.isArray(obj.tracks)) {
        return "capcut";
      }
      if (obj.encrypted === true) {
        return "capcut";
      }
    } catch {
    }
  } else if (isEncryptedCapCutContent(trimmed) && (base.includes("draft") || ext === ".json")) {
    return "capcut";
  }
  if (/^(?:TITLE:|FCM:|001\s+)/m.test(trimmed.slice(0, 512))) return "edl";
  if (/\d{1,2}:\d{2}:\d{2},\d{3}\s*-->\s*\d{1,2}:\d{2}:\d{2},\d{3}/.test(trimmed.slice(0, 1024))) {
    return "srt";
  }
  if (/\d{1,2}:\d{2}:\d{2}\.\d{3}\s*-->\s*\d{1,2}:\d{2}:\d{2}\.\d{3}/.test(trimmed.slice(0, 1024))) {
    return "vtt";
  }
  if (ext === ".xml") return "xmeml";
  throw new Error(
    `Could not auto-detect timeline format${filePath ? ` for "${filePath}"` : ""}. Pass --from <format> explicitly.`
  );
}
function parseTimelineString(content, opts) {
  const format = opts?.format ? normalizeFormat(opts.format) : detectFormat(content, opts?.filePath);
  let ir;
  switch (format) {
    case "capcut":
      ir = parseCapCutDraft(content, {
        metaInfo: opts?.metaInfo,
        name: opts?.name,
        fallbackName: opts?.fallbackName,
        filePath: opts?.filePath
      });
      break;
    case "fcpxml":
      ir = parseFcpxml(content, { name: opts?.name });
      break;
    case "xmeml":
      ir = parseXmeml(content, { name: opts?.name });
      break;
    case "otio":
      ir = parseOtio(content, { name: opts?.name });
      break;
    case "edl":
      ir = parseEdl(content, { fps: opts?.fps, name: opts?.name });
      break;
    case "manifest":
      ir = parseShotManifest(content, { name: opts?.name });
      break;
    case "srt":
    case "vtt":
    case "ass":
      ir = parseSubtitles(content, format, { name: opts?.name, fps: opts?.fps });
      break;
  }
  return normalizeTimelineIR(ensureTimelineReelNames(ir));
}
function readTimelineFile(inputPath, opts) {
  const abs = resolve2(inputPath);
  if (!existsSync2(abs)) {
    throw new Error(`Input path does not exist: ${abs}`);
  }
  const st = statSync2(abs);
  if (st.isDirectory()) {
    const candidates = ["draft_content.json", "draft_info.json", "template.json", "draft_content.json.bak"];
    const metaPath = join2(abs, "draft_meta_info.json");
    const metaInfo2 = existsSync2(metaPath) ? readFileSync(metaPath, "utf8") : void 0;
    let encryptedPath = null;
    for (const file of candidates) {
      const full = join2(abs, file);
      if (!existsSync2(full)) continue;
      const raw2 = readFileSync(full, "utf8");
      if (isEncryptedCapCutContent(raw2)) {
        encryptedPath = encryptedPath ?? full;
        continue;
      }
      const ir2 = parseTimelineString(raw2, {
        format: "capcut",
        filePath: full,
        metaInfo: metaInfo2,
        name: opts?.name,
        fallbackName: basename9(abs),
        fps: opts?.fps
      });
      return { ir: ir2, resolvedFilePath: full };
    }
    if (encryptedPath) {
      throw new EncryptedCapCutDraftError(encryptedPath);
    }
    throw new Error(
      `Directory "${abs}" does not contain a readable CapCut/Jianying draft_content.json (or template.json).`
    );
  }
  const raw = readFileSync(abs, "utf8");
  const siblingMeta = join2(dirname(abs), "draft_meta_info.json");
  const metaInfo = basename9(abs).toLowerCase() === "draft_content.json" && existsSync2(siblingMeta) ? readFileSync(siblingMeta, "utf8") : void 0;
  const ir = parseTimelineString(raw, {
    format: opts?.format,
    filePath: abs,
    metaInfo,
    name: opts?.name,
    fps: opts?.fps
  });
  return { ir, resolvedFilePath: abs };
}
function serializeTimeline(ir, targetFormat, opts) {
  const fmt = normalizeFormat(targetFormat);
  switch (fmt) {
    case "capcut": {
      const bundle = serializeCapCutDraft(ir);
      return {
        format: "capcut",
        content: `${JSON.stringify(bundle.draftContent, null, 2)}
`,
        capcutBundle: bundle,
        defaultExtension: ".json"
      };
    }
    case "fcpxml":
      return { format: "fcpxml", content: serializeFcpxml(ir), defaultExtension: ".fcpxml" };
    case "xmeml":
      return { format: "xmeml", content: serializeXmeml(ir), defaultExtension: ".xml" };
    case "otio":
      return { format: "otio", content: serializeOtio(ir), defaultExtension: ".otio" };
    case "edl":
      return { format: "edl", content: serializeEdl(ir), defaultExtension: ".edl" };
    case "manifest":
      return {
        format: "manifest",
        content: serializeShotManifest(ir, { sourceTool: opts?.sourceTool }),
        defaultExtension: ".json"
      };
    case "srt":
      return { format: "srt", content: serializeSrt(ir), defaultExtension: ".srt" };
    case "vtt":
      return { format: "vtt", content: serializeVtt(ir), defaultExtension: ".vtt" };
    case "ass":
      return { format: "ass", content: serializeAss(ir), defaultExtension: ".ass" };
  }
}
function convertTimeline(sourceIr, opts) {
  const targetFormat = normalizeFormat(opts.to);
  let working = sourceIr;
  let relink;
  if (opts.relinkDir) {
    relink = relinkTimelineMedia(working, opts.relinkDir);
    working = relink.ir;
  }
  if (opts.tcOffset) {
    working = applyTimecodeOffset(working, opts.tcOffset, opts.tcOffsetTarget ?? "source");
  }
  const report = auditConversionFidelity(working, targetFormat, {
    checkMediaExists: opts.checkMediaExists ?? Boolean(opts.relinkDir)
  });
  if (opts.injectDowngradeMarkers !== false) {
    working = applyDowngradeMarkers(working, report);
  }
  const output = serializeTimeline(working, targetFormat, { sourceTool: opts.sourceTool });
  return { ir: working, report, output, relink };
}
async function writeSerializedOutput(output, outPath) {
  const abs = resolve2(outPath);
  if (output.format === "capcut" && output.capcutBundle) {
    const isJsonFile = extname2(abs).toLowerCase() === ".json";
    const draftDir = isJsonFile ? dirname(abs) : abs;
    const contentFile = isJsonFile ? abs : join2(draftDir, "draft_content.json");
    const metaFile = join2(draftDir, "draft_meta_info.json");
    await mkdir(draftDir, { recursive: true });
    await writeFile(contentFile, `${JSON.stringify(output.capcutBundle.draftContent, null, 2)}
`, "utf8");
    await writeFile(metaFile, `${JSON.stringify(output.capcutBundle.draftMetaInfo, null, 2)}
`, "utf8");
    return [contentFile, metaFile];
  }
  await mkdir(dirname(abs), { recursive: true });
  await writeFile(abs, output.content, "utf8");
  return [abs];
}
var init_formats = __esm({
  "src/core/formats.ts"() {
    "use strict";
    init_capcut();
    init_edl();
    init_fcpxml();
    init_manifest();
    init_otio();
    init_subtitles();
    init_xmeml();
    init_fidelity();
    init_ir();
    init_relink();
  }
});

// src/core/linter.ts
var linter_exports = {};
__export(linter_exports, {
  formatLintTerminal: () => formatLintTerminal,
  lintTimeline: () => lintTimeline
});
import { existsSync as existsSync3 } from "fs";
function round33(n) {
  return Math.round(n * 1e3) / 1e3;
}
function lintTimeline(ir, opts) {
  const maxCps = opts?.maxSubtitleCps ?? 25;
  const minSubDurSec = opts?.minSubtitleDurationSec ?? 0.6;
  const maxFlashGapFrames = opts?.maxFlashGapFrames ?? 3;
  const checkMediaExists = Boolean(opts?.checkMediaExists);
  const fpsNum = frameRateToNumber(ir.fps);
  const frameSec = 1 / Math.max(1, fpsNum);
  const issues = [];
  const assetById = new Map(ir.assets.map((a) => [a.id, a]));
  const flaggedPaths = /* @__PURE__ */ new Set();
  for (const asset of ir.assets) {
    const missingEmpty = !asset.path || !asset.path.trim();
    const missingMarked = Boolean(asset.missing);
    const missingDisk = checkMediaExists && !missingEmpty && !/^https?:\/\//i.test(asset.path) && !existsSync3(asset.path);
    if (missingEmpty || missingMarked || missingDisk) {
      const key = asset.path || asset.id;
      if (!flaggedPaths.has(key)) {
        flaggedPaths.add(key);
        issues.push({
          ruleId: "offline-media",
          severity: missingDisk || missingEmpty ? "error" : "warning",
          message: missingEmpty ? `Media asset "${asset.name}" has an empty source path.` : `Offline media path not found on disk: "${asset.path}" (${asset.name}).`,
          suggestion: "Run `cutbridge convert <input> --relink <media-dir>` to relink offline files by filename.",
          details: { assetId: asset.id, path: asset.path }
        });
      }
    }
    if (asset.fps) {
      const assetFps = frameRateToNumber(asset.fps);
      if (Math.abs(assetFps - fpsNum) > 0.05) {
        issues.push({
          ruleId: "mixed-framerate",
          severity: "warning",
          message: `Asset "${asset.name}" is ${round33(assetFps)} fps inside a ${round33(fpsNum)} fps timeline.`,
          suggestion: `Run \`cutbridge transform <input> --fps ${round33(fpsNum)}\` or conform footage before color/delivery.`,
          details: { assetId: asset.id, assetFps: round33(assetFps), timelineFps: round33(fpsNum) }
        });
      }
    }
  }
  for (const track of ir.tracks) {
    const isMasterTrack = track.kind === "video" && track.index === 0 || (track.kind === "audio" || track.kind === "voiceover") && track.index === 0;
    if (isMasterTrack && track.clips.length > 0) {
      const allDisabled = track.clips.every((c) => !c.enabled);
      if (track.muted || allDisabled) {
        issues.push({
          ruleId: "muted-master-track",
          severity: "warning",
          trackId: track.id,
          trackName: track.name,
          timeSec: 0,
          timecode: formatTimecode(track.clips[0].timelineIn, ir.fps),
          message: track.muted ? `Master track "${track.name}" is muted.` : `All ${track.clips.length} clip(s) on master track "${track.name}" are disabled.`,
          suggestion: "Unmute or re-enable master track before final export."
        });
      }
    }
    const sorted = [...track.clips].sort((a, b) => compareRational(a.timelineIn, b.timelineIn));
    for (let i = 0; i < sorted.length; i++) {
      const clip = sorted[i];
      const startSec = toSeconds(clip.timelineIn);
      const endSec = toSeconds(clip.timelineOut);
      const durSec = endSec - startSec;
      const tcIn = formatTimecode(clip.timelineIn, ir.fps);
      if (i > 0) {
        const prev = sorted[i - 1];
        const prevEndSec = toSeconds(prev.timelineOut);
        const gapSec = startSec - prevEndSec;
        if (gapSec < -1e-3) {
          const overlapMs = Math.round(Math.abs(gapSec) * 1e3);
          issues.push({
            ruleId: "clip-overlap",
            severity: "error",
            trackId: track.id,
            trackName: track.name,
            clipId: clip.id,
            clipName: clip.name,
            timeSec: round33(startSec),
            endSec: round33(prevEndSec),
            timecode: tcIn,
            message: `Clip "${clip.name}" overlaps previous clip "${prev.name}" by ${overlapMs}ms on ${track.name}.`,
            suggestion: "Trim outgoing or incoming edit point to eliminate same-track overlap.",
            details: { prevClipId: prev.id, overlapMs }
          });
        } else if (track.kind === "video" && gapSec > 5e-4) {
          const gapFramesExact = gapSec * fpsNum;
          const gapFrames = Math.max(1, Math.round(gapFramesExact));
          if (gapFrames >= 1 && gapFrames <= maxFlashGapFrames && gapFramesExact <= maxFlashGapFrames + 0.25) {
            issues.push({
              ruleId: "flash-gap",
              severity: "warning",
              trackId: track.id,
              trackName: track.name,
              clipId: clip.id,
              clipName: clip.name,
              timeSec: round33(prevEndSec),
              endSec: round33(startSec),
              timecode: formatTimecode(prev.timelineOut, ir.fps),
              message: `${gapFrames}-frame flash gap (${Math.round(gapSec * 1e3)}ms black frame) between "${prev.name}" and "${clip.name}" on ${track.name}.`,
              suggestion: "Run `cutbridge transform <input> --ripple-gaps` to close accidental flash gaps.",
              details: { gapFrames, gapMs: Math.round(gapSec * 1e3), prevClipId: prev.id }
            });
          }
        }
      }
      if (track.kind !== "subtitle") {
        const srcInSec = toSeconds(clip.sourceIn);
        const srcOutSec = toSeconds(clip.sourceOut);
        const asset = clip.assetId ? assetById.get(clip.assetId) : void 0;
        if (srcInSec < -5e-4 || srcOutSec <= srcInSec) {
          issues.push({
            ruleId: "source-out-of-bounds",
            severity: "error",
            trackId: track.id,
            trackName: track.name,
            clipId: clip.id,
            clipName: clip.name,
            timeSec: round33(startSec),
            endSec: round33(endSec),
            timecode: tcIn,
            message: `Clip "${clip.name}" has invalid source trim range (${round33(srcInSec)}s \u2192 ${round33(srcOutSec)}s).`,
            suggestion: "Ensure sourceIn >= 0 and sourceOut > sourceIn.",
            details: { sourceInSec: round33(srcInSec), sourceOutSec: round33(srcOutSec) }
          });
        } else if (asset) {
          const assetDurSec = toSeconds(asset.duration);
          if (assetDurSec > 0 && srcOutSec > assetDurSec + frameSec * 1.1) {
            issues.push({
              ruleId: "source-out-of-bounds",
              severity: "error",
              trackId: track.id,
              trackName: track.name,
              clipId: clip.id,
              clipName: clip.name,
              timeSec: round33(startSec),
              endSec: round33(endSec),
              timecode: tcIn,
              message: `Clip "${clip.name}" trims past media end (${round33(srcOutSec)}s > asset duration ${round33(assetDurSec)}s).`,
              suggestion: "Shorten clip out-point or relink full-length master media.",
              details: { sourceOutSec: round33(srcOutSec), assetDurationSec: round33(assetDurSec) }
            });
          }
        }
        if (track.kind === "video" || track.kind === "overlay") {
          const exactInFrames = startSec * fpsNum;
          const exactOutFrames = endSec * fpsNum;
          const inOff = Math.abs(exactInFrames - Math.round(exactInFrames));
          const outOff = Math.abs(exactOutFrames - Math.round(exactOutFrames));
          if (inOff > 0.15 || outOff > 0.15) {
            issues.push({
              ruleId: "mixed-framerate",
              severity: "warning",
              trackId: track.id,
              trackName: track.name,
              clipId: clip.id,
              clipName: clip.name,
              timeSec: round33(startSec),
              endSec: round33(endSec),
              timecode: tcIn,
              message: `Clip "${clip.name}" edit points fall off the ${round33(fpsNum)} fps frame grid (fractional frame drift: ${round33(Math.max(inOff, outOff))}f).`,
              suggestion: `Run \`cutbridge transform <input> --fps ${round33(fpsNum)}\` to snap edits cleanly to the frame grid.`,
              details: { frameDrift: round33(Math.max(inOff, outOff)), clipFrames: toFrames(subRational(clip.timelineOut, clip.timelineIn), ir.fps) }
            });
          }
        }
      }
      if (track.kind === "subtitle" && clip.text) {
        const cleanText = clip.text.replace(/\s+/g, " ").trim();
        if (durSec < minSubDurSec) {
          issues.push({
            ruleId: "subtitle-flash-caption",
            severity: "warning",
            trackId: track.id,
            trackName: track.name,
            clipId: clip.id,
            clipName: clip.name,
            timeSec: round33(startSec),
            endSec: round33(endSec),
            timecode: tcIn,
            message: `Flash caption (${round33(durSec)}s < ${minSubDurSec}s min): "${cleanText.slice(0, 48)}"`,
            suggestion: `Extend subtitle duration to at least ${minSubDurSec}s or merge with an adjacent cue.`,
            details: { durationSec: round33(durSec), minSubtitleDurationSec: minSubDurSec }
          });
        }
        if (durSec > 0) {
          const charCount = Array.from(cleanText).length;
          const cps = charCount / durSec;
          if (cps > maxCps) {
            issues.push({
              ruleId: "subtitle-high-cps",
              severity: "warning",
              trackId: track.id,
              trackName: track.name,
              clipId: clip.id,
              clipName: clip.name,
              timeSec: round33(startSec),
              endSec: round33(endSec),
              timecode: tcIn,
              message: `Subtitle reading speed too fast (${cps.toFixed(1)} chars/sec > ${maxCps} CPS limit): "${cleanText.slice(0, 48)}"`,
              suggestion: "Split caption into two cues, shorten wording, or extend end time.",
              details: { cps: round33(cps), charCount, durationSec: round33(durSec), maxSubtitleCps: maxCps }
            });
          }
        }
      }
    }
  }
  const sevRank = (s) => s === "error" ? 0 : s === "warning" ? 1 : 2;
  issues.sort((a, b) => {
    const d = sevRank(a.severity) - sevRank(b.severity);
    if (d !== 0) return d;
    return (a.timeSec ?? 0) - (b.timeSec ?? 0);
  });
  const errorCount = issues.filter((i) => i.severity === "error").length;
  const warningCount = issues.filter((i) => i.severity === "warning").length;
  const infoCount = issues.filter((i) => i.severity === "info").length;
  return {
    timelineName: ir.name,
    sourceFormat: ir.sourceFormat,
    fps: round33(fpsNum),
    passed: errorCount === 0,
    errorCount,
    warningCount,
    infoCount,
    issueCount: issues.length,
    issues
  };
}
function formatLintTerminal(report, useColor = true) {
  const c = (code, text) => useColor ? `\x1B[${code}m${text}\x1B[0m` : text;
  const bold = (s) => c("1", s);
  const dim = (s) => c("2", s);
  const green = (s) => c("32", s);
  const yellow = (s) => c("33", s);
  const red = (s) => c("31", s);
  const statusBadge = report.errorCount > 0 ? red(`FAIL (${report.errorCount} error, ${report.warningCount} warning)`) : report.warningCount > 0 ? yellow(`WARN (0 error, ${report.warningCount} warning)`) : green("PASS (0 issues)");
  const lines = [
    `${bold("cutbridge lint")}  ${report.timelineName} (${report.sourceFormat}, ${report.fps}fps) \u2014 ${statusBadge}`
  ];
  if (report.issues.length === 0) {
    lines.push(green("\u2713 Timeline passed all pre-delivery NLE checks."));
    return lines.join("\n");
  }
  lines.push("");
  for (const issue of report.issues) {
    const tag = issue.severity === "error" ? red("ERROR") : issue.severity === "warning" ? yellow("WARN ") : dim("INFO ");
    const loc = [issue.trackName, issue.timecode].filter(Boolean).join(" @ ");
    lines.push(`  ${tag}  ${dim(`[${issue.ruleId}]`)} ${loc ? `${dim(loc)}  ` : ""}${issue.message}`);
    if (issue.suggestion) {
      lines.push(`         ${dim(`\u21B3 ${issue.suggestion}`)}`);
    }
  }
  return lines.join("\n");
}
var init_linter = __esm({
  "src/core/linter.ts"() {
    "use strict";
    init_rational();
  }
});

// src/cli.ts
import { readFileSync as readFileSync5 } from "fs";
import { writeFile as writeFile3 } from "fs/promises";
import { basename as basename11, extname as extname4, resolve as resolve7 } from "path";

// src/adapters/markers-csv.ts
init_ir();
init_rational();
function csvEscape(value) {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
function parseCsvRows(raw) {
  const text = raw.replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      if (row.some((cell) => cell.trim().length > 0)) {
        rows.push(row);
      }
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  row.push(field);
  if (row.some((cell) => cell.trim().length > 0)) {
    rows.push(row);
  }
  return rows;
}
function markerColorToResolveCsv(color) {
  switch (color) {
    case "yellow":
      return "Yellow";
    case "red":
      return "Red";
    case "green":
      return "Green";
    case "cyan":
      return "Cyan";
    case "orange":
      return "Sand";
    case "pink":
      return "Pink";
    case "purple":
      return "Purple";
    default:
      return "Blue";
  }
}
function resolveCsvColorToMarkerColor(raw) {
  const c = raw.trim().toLowerCase();
  if (c.includes("yellow") || c.includes("lemon") || c.includes("cream")) return "yellow";
  if (c.includes("red") || c.includes("rose")) return "red";
  if (c.includes("green") || c.includes("mint")) return "green";
  if (c.includes("cyan") || c.includes("sky")) return "cyan";
  if (c.includes("orange") || c.includes("sand") || c.includes("cocoa")) return "orange";
  if (c.includes("pink") || c.includes("fuchsia")) return "pink";
  if (c.includes("purple") || c.includes("lavender")) return "purple";
  return "blue";
}
function serializeMarkersCsv(ir) {
  const fps = ir.fps;
  const oneFrame = fromFrames(1, fps);
  const header = ["#", "Record In", "Record Out", "Color", "Name", "Notes"].join(",");
  const lines = [header];
  const sorted = [...ir.markers].sort((a, b) => compareRational(a.time, b.time));
  for (let i = 0; i < sorted.length; i++) {
    const m = sorted[i];
    const recIn = formatTimecode(m.time, fps);
    const dur = m.duration && compareRational(m.duration, oneFrame) > 0 ? m.duration : oneFrame;
    const recOut = formatTimecode(addRational(m.time, dur), fps);
    const cols = [
      String(i + 1),
      recIn,
      recOut,
      markerColorToResolveCsv(m.color),
      m.name,
      m.note || ""
    ].map(csvEscape);
    lines.push(cols.join(","));
  }
  return `${lines.join("\n")}
`;
}
function parseMarkersCsv(csvContent, fps) {
  const rows = parseCsvRows(csvContent);
  if (rows.length < 2) return [];
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const col = (...candidates) => {
    for (const c of candidates) {
      const idx = header.indexOf(c);
      if (idx !== -1) return idx;
    }
    return -1;
  };
  const inIdx = col("record in", "timecode", "timecode in", "start", "in");
  const outIdx = col("record out", "timecode out", "end", "out");
  const durIdx = col("duration");
  const colorIdx = col("color", "marker color");
  const nameIdx = col("name", "marker name", "title");
  const notesIdx = col("notes", "note", "comment", "comments");
  if (inIdx === -1) {
    throw new Error(
      `Invalid Resolve Marker CSV: expected a "Record In" or "Timecode" column header (found: ${rows[0].join(", ")}).`
    );
  }
  const markers = [];
  for (let r = 1; r < rows.length; r++) {
    const cells = rows[r];
    const rawIn = (cells[inIdx] ?? "").trim();
    if (!rawIn) continue;
    let time;
    try {
      time = parseTimecode(rawIn, fps);
    } catch {
      continue;
    }
    let duration;
    const rawOut = outIdx >= 0 ? (cells[outIdx] ?? "").trim() : "";
    const rawDur = durIdx >= 0 ? (cells[durIdx] ?? "").trim() : "";
    if (rawOut) {
      try {
        const outTime = parseTimecode(rawOut, fps);
        if (compareRational(outTime, time) > 0) {
          duration = subRational(outTime, time);
        }
      } catch {
      }
    } else if (rawDur) {
      try {
        const parsedDur = parseTimecode(rawDur, fps);
        if (toSeconds(parsedDur) > 0) duration = parsedDur;
      } catch {
        const frames = Number(rawDur);
        if (Number.isFinite(frames) && frames > 0) {
          duration = fromFrames(frames, fps);
        }
      }
    }
    const colorRaw = colorIdx >= 0 ? cells[colorIdx] ?? "Blue" : "Blue";
    const name = (nameIdx >= 0 ? (cells[nameIdx] ?? "").trim() : "") || `Marker ${markers.length + 1}`;
    const note = notesIdx >= 0 ? (cells[notesIdx] ?? "").trim() : "";
    markers.push({
      id: `csv-m-${markers.length + 1}`,
      name,
      note,
      time,
      ...duration ? { duration } : {},
      color: resolveCsvColorToMarkerColor(colorRaw),
      origin: name.startsWith("[CutBridge]") ? "cutbridge-downgrade" : "user"
    });
  }
  return markers;
}
function importMarkersCsv(ir, csvContent, mode = "merge") {
  const out = cloneTimelineIR(ir);
  const imported = parseMarkersCsv(csvContent, out.fps);
  if (mode === "replace") {
    out.markers = imported;
    return out;
  }
  const existingKeys = new Set(
    out.markers.map((m) => `${m.name}@${Math.round(toSeconds(m.time) * 100)}`)
  );
  for (const m of imported) {
    const key = `${m.name}@${Math.round(toSeconds(m.time) * 100)}`;
    if (!existingKeys.has(key)) {
      out.markers.push(m);
      existingKeys.add(key);
    }
  }
  out.markers.sort((a, b) => compareRational(a.time, b.time));
  return out;
}

// src/cli.ts
init_subtitles();

// src/core/conform.ts
init_ir();
init_rational();
function round3(n) {
  return Math.round(n * 1e3) / 1e3;
}
function resolveTargetFrameRate(spec, dropFrameOverride) {
  const base = typeof spec === "string" ? parseFrameRateString(spec) : { ...spec };
  if (!Number.isFinite(base.num) || !Number.isFinite(base.den) || base.num <= 0 || base.den <= 0) {
    throw new Error(`Invalid target frame rate: ${JSON.stringify(spec)}`);
  }
  const canDrop = base.den === 1001 && (base.num === 3e4 || base.num === 6e4);
  const dropFrame = dropFrameOverride !== void 0 ? Boolean(dropFrameOverride && canDrop) : Boolean(base.dropFrame && canDrop);
  return { num: Math.round(base.num), den: Math.round(base.den), dropFrame };
}
function snapNonNegative(rt, fps) {
  const snapped = snapToFrame(rt, fps);
  const zero = zeroTime(fps.num);
  return compareRational(snapped, zero) < 0 ? zero : snapped;
}
function snapPositiveDuration(dur, fps, maxDur) {
  const oneFrame = fromFrames(1, fps);
  let snapped = snapToFrame(dur, fps);
  if (compareRational(snapped, oneFrame) < 0) {
    snapped = oneFrame;
  }
  if (maxDur && compareRational(snapped, maxDur) > 0) {
    snapped = maxRational(oneFrame, maxDur);
  }
  return snapped;
}
function conformKeyframes(kf, origClipIn, nextClipIn, nextClipDur, targetFps) {
  if (!kf) return { keyframes: void 0, count: 0 };
  const zero = zeroTime(targetFps.num);
  const out = {};
  let count = 0;
  for (const [channel, points] of Object.entries(kf)) {
    if (!Array.isArray(points) || points.length === 0) continue;
    const conformedPts = points.map((pt) => {
      const absOrig = addRational(origClipIn, pt.offset);
      const absNew = snapNonNegative(absOrig, targetFps);
      let relOffset = subRational(absNew, nextClipIn);
      if (compareRational(relOffset, zero) < 0) relOffset = zero;
      if (compareRational(relOffset, nextClipDur) > 0) relOffset = nextClipDur;
      count++;
      return {
        ...pt,
        offset: relOffset
      };
    });
    conformedPts.sort((a, b) => compareRational(a.offset, b.offset));
    out[channel] = conformedPts;
  }
  return { keyframes: count > 0 ? out : void 0, count };
}
function conformAudioFade(fade, nextClipDur, targetFps) {
  if (!fade) return void 0;
  const zero = zeroTime(targetFps.num);
  const out = {};
  if (fade.fadeIn && compareRational(fade.fadeIn, zero) > 0) {
    out.fadeIn = snapPositiveDuration(fade.fadeIn, targetFps, nextClipDur);
  }
  if (fade.fadeOut && compareRational(fade.fadeOut, zero) > 0) {
    out.fadeOut = snapPositiveDuration(fade.fadeOut, targetFps, nextClipDur);
  }
  return out.fadeIn || out.fadeOut ? out : void 0;
}
function conformClipMarkers(markers, origClipIn, nextClipIn, nextClipDur, targetFps) {
  if (!markers || markers.length === 0) return { markers: void 0, count: 0 };
  const zero = zeroTime(targetFps.num);
  const nextMarkers = markers.map((m) => {
    const absOrig = addRational(origClipIn, m.time);
    const absNew = snapNonNegative(absOrig, targetFps);
    let relTime = subRational(absNew, nextClipIn);
    if (compareRational(relTime, zero) < 0) relTime = zero;
    if (compareRational(relTime, nextClipDur) > 0) relTime = nextClipDur;
    return {
      ...m,
      time: relTime,
      ...m.duration && compareRational(m.duration, zero) > 0 ? { duration: snapPositiveDuration(m.duration, targetFps) } : {}
    };
  });
  return { markers: nextMarkers, count: nextMarkers.length };
}
function conformTimeline(sourceIr, opts) {
  const sourceFps = { ...sourceIr.fps };
  const targetFps = resolveTargetFrameRate(opts.targetFps, opts.dropFrame);
  const out = cloneTimelineIR(sourceIr);
  const zero = zeroTime(targetFps.num);
  const oneFrame = fromFrames(1, targetFps);
  const targetFpsNum = frameRateToNumber(targetFps);
  const durationBefore = computeTimelineDuration(sourceIr);
  let maxBoundaryShiftMs = 0;
  let clipsConformed = 0;
  let keyframesConformed = 0;
  let transitionsConformed = 0;
  let markersConformed = 0;
  let subtitlesConformed = 0;
  const videoEvents = [];
  const syncEvents = [];
  const maxSourceOutByAsset = /* @__PURE__ */ new Map();
  for (const track of out.tracks) {
    track.clips.sort((a, b) => {
      const cmp = compareRational(a.timelineIn, b.timelineIn);
      return cmp !== 0 ? cmp : compareRational(a.timelineOut, b.timelineOut);
    });
    const isVideoDomain = track.kind === "video" || track.kind === "overlay";
    const isSubtitle = track.kind === "subtitle";
    let prevOrigOut = null;
    let prevNewOut = null;
    for (let i = 0; i < track.clips.length; i++) {
      const clip = track.clips[i];
      const origIn = clip.timelineIn;
      const origOut = clip.timelineOut;
      const origSrcIn = clip.sourceIn;
      const origSrcOut = clip.sourceOut;
      const origTlDur = subRational(origOut, origIn);
      const origSrcDur = subRational(origSrcOut, origSrcIn);
      let nextIn = snapNonNegative(origIn, targetFps);
      let nextOut = snapNonNegative(origOut, targetFps);
      if (prevOrigOut && prevNewOut) {
        const origGapSec = toSeconds(subRational(origIn, prevOrigOut));
        if (Math.abs(origGapSec) < 5e-4) {
          nextIn = prevNewOut;
        } else if (origGapSec >= 0 && compareRational(nextIn, prevNewOut) < 0) {
          nextIn = prevNewOut;
        }
      }
      if (compareRational(nextOut, nextIn) <= 0) {
        nextOut = addRational(nextIn, oneFrame);
      }
      const nextTlDur = subRational(nextOut, nextIn);
      const inShiftMs = Math.abs(toSeconds(nextIn) - toSeconds(origIn)) * 1e3;
      const outShiftMs = Math.abs(toSeconds(nextOut) - toSeconds(origOut)) * 1e3;
      if (inShiftMs > maxBoundaryShiftMs) maxBoundaryShiftMs = inShiftMs;
      if (outShiftMs > maxBoundaryShiftMs) maxBoundaryShiftMs = outShiftMs;
      if (isVideoDomain) {
        videoEvents.push({ origSec: toSeconds(origIn), newSec: toSeconds(nextIn) });
        videoEvents.push({ origSec: toSeconds(origOut), newSec: toSeconds(nextOut) });
      } else {
        syncEvents.push({ origSec: toSeconds(origIn), newSec: toSeconds(nextIn) });
        syncEvents.push({ origSec: toSeconds(origOut), newSec: toSeconds(nextOut) });
      }
      clip.timelineIn = nextIn;
      clip.timelineOut = nextOut;
      if (isSubtitle) {
        clip.sourceIn = zero;
        clip.sourceOut = nextTlDur;
        subtitlesConformed++;
      } else {
        const nextSrcIn = snapNonNegative(origSrcIn, targetFps);
        const speed = clip.speed > 0 ? clip.speed : 1;
        const isUnitSpeedSynced = Math.abs(speed - 1) < 1e-4 && Math.abs(toSeconds(origSrcDur) - toSeconds(origTlDur)) < 2e-3;
        let nextSrcOut;
        if (isUnitSpeedSynced) {
          nextSrcOut = addRational(nextSrcIn, nextTlDur);
        } else {
          nextSrcOut = snapNonNegative(origSrcOut, targetFps);
          if (compareRational(nextSrcOut, nextSrcIn) <= 0) {
            nextSrcOut = addRational(nextSrcIn, oneFrame);
          }
        }
        clip.sourceIn = nextSrcIn;
        clip.sourceOut = nextSrcOut;
        if (clip.assetId) {
          const prevMax = maxSourceOutByAsset.get(clip.assetId);
          maxSourceOutByAsset.set(
            clip.assetId,
            prevMax ? maxRational(prevMax, nextSrcOut) : nextSrcOut
          );
        }
      }
      if (clip.keyframes) {
        const kfRes = conformKeyframes(clip.keyframes, origIn, nextIn, nextTlDur, targetFps);
        clip.keyframes = kfRes.keyframes;
        keyframesConformed += kfRes.count;
      }
      if (clip.speedPoints && clip.speedPoints.length > 0) {
        clip.speedPoints = clip.speedPoints.map((pt) => {
          const absOrig = addRational(origIn, pt.timelineOffset);
          const absNew = snapNonNegative(absOrig, targetFps);
          const relTl = minRational(
            nextTlDur,
            maxRational(zero, subRational(absNew, nextIn))
          );
          return {
            timelineOffset: relTl,
            sourceOffset: snapNonNegative(pt.sourceOffset, targetFps)
          };
        });
      }
      if (clip.transitionIn) {
        clip.transitionIn = {
          ...clip.transitionIn,
          duration: snapPositiveDuration(clip.transitionIn.duration, targetFps)
        };
        transitionsConformed++;
      }
      if (clip.transitionOut) {
        clip.transitionOut = {
          ...clip.transitionOut,
          duration: snapPositiveDuration(clip.transitionOut.duration, targetFps)
        };
        transitionsConformed++;
      }
      if (clip.audioFade) {
        clip.audioFade = conformAudioFade(clip.audioFade, nextTlDur, targetFps);
      }
      if (clip.markers && clip.markers.length > 0) {
        const cmRes = conformClipMarkers(clip.markers, origIn, nextIn, nextTlDur, targetFps);
        clip.markers = cmRes.markers;
        markersConformed += cmRes.count;
      }
      prevOrigOut = origOut;
      prevNewOut = nextOut;
      clipsConformed++;
    }
  }
  for (const m of out.markers) {
    const origTime = m.time;
    const nextTime = snapNonNegative(origTime, targetFps);
    const mShiftMs = Math.abs(toSeconds(nextTime) - toSeconds(origTime)) * 1e3;
    if (mShiftMs > maxBoundaryShiftMs) maxBoundaryShiftMs = mShiftMs;
    syncEvents.push({ origSec: toSeconds(origTime), newSec: toSeconds(nextTime) });
    m.time = nextTime;
    if (m.duration && compareRational(m.duration, zero) > 0) {
      m.duration = snapPositiveDuration(m.duration, targetFps);
    }
    markersConformed++;
  }
  for (const asset of out.assets) {
    let nextDur = snapPositiveDuration(asset.duration, targetFps);
    const required = maxSourceOutByAsset.get(asset.id);
    if (required && compareRational(required, nextDur) > 0) {
      nextDur = required;
    }
    asset.duration = nextDur;
    if (asset.fps) {
      asset.fps = { ...targetFps };
    }
  }
  if (out.startTimecode) {
    try {
      const startRt = parseTimecode(out.startTimecode, sourceFps);
      out.startTimecode = formatTimecode(snapNonNegative(startRt, targetFps), targetFps);
    } catch {
    }
  }
  out.fps = { ...targetFps };
  out.metadata = {
    ...out.metadata ?? {},
    conformedFromFps: round3(frameRateToNumber(sourceFps)),
    conformedToFps: round3(targetFpsNum)
  };
  const normalized = normalizeTimelineIR(out);
  const durationAfter = computeTimelineDuration(normalized);
  let maxAvDriftMs = 0;
  for (const ve of videoEvents) {
    for (const se of syncEvents) {
      if (Math.abs(ve.origSec - se.origSec) < 5e-4) {
        const avDeltaMs = Math.abs(ve.newSec - se.newSec) * 1e3;
        if (avDeltaMs > maxAvDriftMs) maxAvDriftMs = avDeltaMs;
      }
    }
  }
  let offGridAfter = 0;
  for (const track of normalized.tracks) {
    for (const clip of track.clips) {
      for (const bound of [clip.timelineIn, clip.timelineOut]) {
        const exactF = toSeconds(bound) * targetFpsNum;
        if (Math.abs(exactF - Math.round(exactF)) > 1e-6) {
          offGridAfter++;
        }
      }
    }
  }
  const durBeforeSec = toSeconds(durationBefore);
  const durAfterSec = toSeconds(durationAfter);
  const halfFrameBoundMs = 0.5 / targetFpsNum * 1e3;
  return {
    ir: normalized,
    sourceFps,
    targetFps,
    sourceFrameDuration: formatFcpxmlFrameDuration(sourceFps),
    targetFrameDuration: formatFcpxmlFrameDuration(targetFps),
    diagnostics: {
      durationBeforeSec: round3(durBeforeSec),
      durationAfterSec: round3(durAfterSec),
      totalDurationDriftMs: round3((durAfterSec - durBeforeSec) * 1e3),
      maxBoundaryShiftMs: round3(maxBoundaryShiftMs),
      halfFrameBoundMs: round3(halfFrameBoundMs),
      maxAvDriftMs: round3(maxAvDriftMs),
      clipsConformed,
      keyframesConformed,
      transitionsConformed,
      markersConformed,
      subtitlesConformed,
      offGridAfter
    }
  };
}
function formatConformTerminal(res, targetFormat, writtenFiles) {
  const srcDec = round3(frameRateToNumber(res.sourceFps));
  const dstDec = round3(frameRateToNumber(res.targetFps));
  const d = res.diagnostics;
  const lines = [
    `\u2713 Conformed ${srcDec} fps (${res.sourceFrameDuration}) \u2192 ${dstDec} fps (${res.targetFrameDuration}, ${res.targetFps.dropFrame ? "DF" : "NDF"}) \u2192 ${targetFormat}`,
    `  Duration:    ${d.durationBeforeSec.toFixed(3)}s \u2192 ${d.durationAfterSec.toFixed(3)}s (delta ${d.totalDurationDriftMs >= 0 ? "+" : ""}${d.totalDurationDriftMs.toFixed(2)}ms)`,
    `  Drift Audit: max boundary shift ${d.maxBoundaryShiftMs.toFixed(2)}ms (\u2264 ${d.halfFrameBoundMs.toFixed(2)}ms \xBD-frame bound) \xB7 A/V drift ${d.maxAvDriftMs.toFixed(2)}ms \xB7 off-grid ${d.offGridAfter}`,
    `  Re-timed:    ${d.clipsConformed} clip(s), ${d.keyframesConformed} keyframe(s), ${d.transitionsConformed} transition(s), ${d.markersConformed} marker(s), ${d.subtitlesConformed} subtitle(s)`,
    ...writtenFiles.map((f) => `  Output:      ${f}`)
  ];
  return lines.join("\n");
}

// src/core/diff.ts
init_ir();
init_rational();
import { basename } from "path";
function domainOf(kind) {
  if (kind === "subtitle") return "subtitle";
  if (kind === "audio" || kind === "voiceover" || kind === "bgm") return "audio";
  return "video";
}
function normalizeClipKey(clip) {
  const srcBase = clip.sourcePath ? basename(clip.sourcePath.replace(/\\/g, "/")).toLowerCase() : "";
  if (srcBase) return srcBase;
  return clip.name.trim().toLowerCase();
}
function formatMsDelta(ms) {
  const sign = ms >= 0 ? "+" : "";
  if (Math.abs(ms) >= 1e3) {
    return `${sign}${(ms / 1e3).toFixed(2)}s`;
  }
  return `${sign}${Math.round(ms)}ms`;
}
function similarityScore(a, b) {
  if (domainOf(a.kind) !== domainOf(b.kind)) return -1;
  let score = 0;
  if (a.clip.id && b.clip.id && a.clip.id === b.clip.id) {
    score += 100;
  }
  const keyA = normalizeClipKey(a.clip);
  const keyB = normalizeClipKey(b.clip);
  if (domainOf(a.kind) === "subtitle") {
    const tA = (a.clip.text ?? "").trim().toLowerCase();
    const tB = (b.clip.text ?? "").trim().toLowerCase();
    if (tA && tA === tB) {
      score += 80;
    } else if (tA && tB) {
      const wordsA = new Set(tA.split(/\s+/));
      const wordsB = new Set(tB.split(/\s+/));
      let overlap = 0;
      for (const w of wordsA) if (wordsB.has(w)) overlap++;
      const jaccard = overlap / Math.max(1, wordsA.size + wordsB.size - overlap);
      score += jaccard * 45;
    }
    const startDiff = Math.abs(toSeconds(a.clip.timelineIn) - toSeconds(b.clip.timelineIn));
    if (startDiff < 1.5) score += 35 - startDiff * 15;
    else if (startDiff < 4) score += 10;
    return score >= 25 ? score : -1;
  }
  if (keyA && keyB && keyA === keyB) {
    score += 55;
  } else if (a.clip.name.trim().toLowerCase() === b.clip.name.trim().toLowerCase()) {
    score += 45;
  } else {
    return -1;
  }
  const srcDiff = Math.abs(toSeconds(a.clip.sourceIn) - toSeconds(b.clip.sourceIn));
  const tlDiff = Math.abs(toSeconds(a.clip.timelineIn) - toSeconds(b.clip.timelineIn));
  score += Math.max(0, 25 - srcDiff * 4);
  score += Math.max(0, 20 - tlDiff * 2);
  if (a.kind === b.kind) score += 8;
  return score;
}
function diffTimelines(oldIr, newIr) {
  const oldFlat = flattenTrackClips(oldIr).map((e) => ({
    trackName: e.track.name,
    kind: e.track.kind,
    clip: e.clip
  }));
  const newFlat = flattenTrackClips(newIr).map((e) => ({
    trackName: e.track.name,
    kind: e.track.kind,
    clip: e.clip
  }));
  const candidates = [];
  for (let oi = 0; oi < oldFlat.length; oi++) {
    for (let ni = 0; ni < newFlat.length; ni++) {
      const score = similarityScore(oldFlat[oi], newFlat[ni]);
      if (score > 0) candidates.push({ oi, ni, score });
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  const matchedOld = /* @__PURE__ */ new Map();
  const matchedNew = /* @__PURE__ */ new Map();
  for (const c of candidates) {
    if (matchedOld.has(c.oi) || matchedNew.has(c.ni)) continue;
    matchedOld.set(c.oi, c.ni);
    matchedNew.set(c.ni, c.oi);
  }
  const oldStatusById = /* @__PURE__ */ new Map();
  const newStatusById = /* @__PURE__ */ new Map();
  const changes = [];
  let unchangedCount = 0;
  const TIME_TOLERANCE_MS = 45;
  for (const [oi, ni] of matchedOld.entries()) {
    const o = oldFlat[oi];
    const n = newFlat[ni];
    const deltas = [];
    const tlInDiffMs = toMilliseconds(n.clip.timelineIn) - toMilliseconds(o.clip.timelineIn);
    const tlOutDiffMs = toMilliseconds(n.clip.timelineOut) - toMilliseconds(o.clip.timelineOut);
    const srcInDiffMs = toMilliseconds(n.clip.sourceIn) - toMilliseconds(o.clip.sourceIn);
    const srcOutDiffMs = toMilliseconds(n.clip.sourceOut) - toMilliseconds(o.clip.sourceOut);
    const oldDurMs = toMilliseconds(o.clip.timelineOut) - toMilliseconds(o.clip.timelineIn);
    const newDurMs = toMilliseconds(n.clip.timelineOut) - toMilliseconds(n.clip.timelineIn);
    const durDiffMs = newDurMs - oldDurMs;
    if (Math.abs(tlInDiffMs) > TIME_TOLERANCE_MS) {
      deltas.push({
        field: "timeline_in",
        before: formatTimecode(o.clip.timelineIn, oldIr.fps),
        after: formatTimecode(n.clip.timelineIn, newIr.fps),
        deltaMs: Math.round(tlInDiffMs),
        summary: `timeline in ${formatMsDelta(tlInDiffMs)}`
      });
    }
    if (Math.abs(tlOutDiffMs) > TIME_TOLERANCE_MS) {
      deltas.push({
        field: "timeline_out",
        before: formatTimecode(o.clip.timelineOut, oldIr.fps),
        after: formatTimecode(n.clip.timelineOut, newIr.fps),
        deltaMs: Math.round(tlOutDiffMs),
        summary: `timeline out ${formatMsDelta(tlOutDiffMs)}`
      });
    }
    if (Math.abs(durDiffMs) > TIME_TOLERANCE_MS) {
      deltas.push({
        field: "duration",
        before: `${(oldDurMs / 1e3).toFixed(2)}s`,
        after: `${(newDurMs / 1e3).toFixed(2)}s`,
        deltaMs: Math.round(durDiffMs),
        summary: `duration ${formatMsDelta(durDiffMs)}`
      });
    }
    if (domainOf(o.kind) !== "subtitle" && Math.abs(srcInDiffMs) > TIME_TOLERANCE_MS) {
      deltas.push({
        field: "source_in",
        before: formatTimecode(o.clip.sourceIn, oldIr.fps),
        after: formatTimecode(n.clip.sourceIn, newIr.fps),
        deltaMs: Math.round(srcInDiffMs),
        summary: `source trim in ${formatMsDelta(srcInDiffMs)}`
      });
    }
    if (domainOf(o.kind) !== "subtitle" && Math.abs(srcOutDiffMs) > TIME_TOLERANCE_MS) {
      deltas.push({
        field: "source_out",
        before: formatTimecode(o.clip.sourceOut, oldIr.fps),
        after: formatTimecode(n.clip.sourceOut, newIr.fps),
        deltaMs: Math.round(srcOutDiffMs),
        summary: `source trim out ${formatMsDelta(srcOutDiffMs)}`
      });
    }
    if (Math.abs(o.clip.speed - n.clip.speed) > 0.01) {
      deltas.push({
        field: "speed",
        before: `${o.clip.speed}x`,
        after: `${n.clip.speed}x`,
        summary: `speed ${o.clip.speed}x \u2192 ${n.clip.speed}x`
      });
    }
    if (o.kind !== n.kind) {
      deltas.push({
        field: "track",
        before: `${o.trackName} (${o.kind})`,
        after: `${n.trackName} (${n.kind})`,
        summary: `track ${o.trackName} \u2192 ${n.trackName}`
      });
    }
    if (Math.abs(o.clip.volumeDb - n.clip.volumeDb) > 0.5) {
      deltas.push({
        field: "volume_db",
        before: `${o.clip.volumeDb}dB`,
        after: `${n.clip.volumeDb}dB`,
        summary: `volume ${o.clip.volumeDb}dB \u2192 ${n.clip.volumeDb}dB`
      });
    }
    if (Math.abs(o.clip.opacity - n.clip.opacity) > 0.02) {
      deltas.push({
        field: "opacity",
        before: `${Math.round(o.clip.opacity * 100)}%`,
        after: `${Math.round(n.clip.opacity * 100)}%`,
        summary: `opacity ${Math.round(o.clip.opacity * 100)}% \u2192 ${Math.round(n.clip.opacity * 100)}%`
      });
    }
    if (o.clip.enabled !== n.clip.enabled) {
      deltas.push({
        field: "enabled",
        before: o.clip.enabled,
        after: n.clip.enabled,
        summary: n.clip.enabled ? "re-enabled clip" : "muted/disabled clip"
      });
    }
    if (isNonIdentityCrop(o.clip.crop) || isNonIdentityCrop(n.clip.crop)) {
      const oCrop = JSON.stringify(o.clip.crop ?? { left: 0, right: 0, top: 0, bottom: 0 });
      const nCrop = JSON.stringify(n.clip.crop ?? { left: 0, right: 0, top: 0, bottom: 0 });
      if (oCrop !== nCrop) {
        deltas.push({
          field: "crop",
          before: oCrop,
          after: nCrop,
          summary: "crop adjusted"
        });
      }
    }
    const oKfCount = countClipKeyframes(o.clip.keyframes);
    const nKfCount = countClipKeyframes(n.clip.keyframes);
    if (oKfCount !== nKfCount) {
      deltas.push({
        field: "keyframes",
        before: oKfCount,
        after: nKfCount,
        summary: `keyframes ${oKfCount} \u2192 ${nKfCount}`
      });
    }
    if (hasAudioFade(o.clip.audioFade) || hasAudioFade(n.clip.audioFade)) {
      const oIn = o.clip.audioFade?.fadeIn ? toSeconds(o.clip.audioFade.fadeIn) : 0;
      const nIn = n.clip.audioFade?.fadeIn ? toSeconds(n.clip.audioFade.fadeIn) : 0;
      const oOut = o.clip.audioFade?.fadeOut ? toSeconds(o.clip.audioFade.fadeOut) : 0;
      const nOut = n.clip.audioFade?.fadeOut ? toSeconds(n.clip.audioFade.fadeOut) : 0;
      if (Math.abs(oIn - nIn) > 0.05 || Math.abs(oOut - nOut) > 0.05) {
        deltas.push({
          field: "audio_fade",
          before: `${oIn.toFixed(2)}s/${oOut.toFixed(2)}s`,
          after: `${nIn.toFixed(2)}s/${nOut.toFixed(2)}s`,
          summary: `audio fade ${oIn.toFixed(1)}s/${oOut.toFixed(1)}s \u2192 ${nIn.toFixed(1)}s/${nOut.toFixed(1)}s`
        });
      }
    }
    if (domainOf(o.kind) === "subtitle" && (o.clip.text ?? "").trim() !== (n.clip.text ?? "").trim()) {
      deltas.push({
        field: "text",
        before: (o.clip.text ?? "").trim(),
        after: (n.clip.text ?? "").trim(),
        summary: `caption edited`
      });
    }
    if (deltas.length === 0) {
      unchangedCount++;
      oldStatusById.set(o.clip.id, "unchanged");
      newStatusById.set(n.clip.id, "unchanged");
    } else {
      oldStatusById.set(o.clip.id, "modified");
      newStatusById.set(n.clip.id, "modified");
      changes.push({
        kind: "modified",
        domain: domainOf(o.kind),
        clipName: n.clip.name || o.clip.name,
        trackBefore: o.trackName,
        trackAfter: n.trackName,
        trackKindBefore: o.kind,
        trackKindAfter: n.kind,
        timelineInBeforeSec: Math.round(toSeconds(o.clip.timelineIn) * 1e3) / 1e3,
        timelineOutBeforeSec: Math.round(toSeconds(o.clip.timelineOut) * 1e3) / 1e3,
        timelineInAfterSec: Math.round(toSeconds(n.clip.timelineIn) * 1e3) / 1e3,
        timelineOutAfterSec: Math.round(toSeconds(n.clip.timelineOut) * 1e3) / 1e3,
        timecodeBefore: formatTimecode(o.clip.timelineIn, oldIr.fps),
        timecodeAfter: formatTimecode(n.clip.timelineIn, newIr.fps),
        ...o.clip.text !== void 0 ? { textBefore: o.clip.text } : {},
        ...n.clip.text !== void 0 ? { textAfter: n.clip.text } : {},
        deltas
      });
    }
  }
  for (let oi = 0; oi < oldFlat.length; oi++) {
    if (matchedOld.has(oi)) continue;
    const o = oldFlat[oi];
    oldStatusById.set(o.clip.id, "removed");
    changes.push({
      kind: "removed",
      domain: domainOf(o.kind),
      clipName: o.clip.name,
      trackBefore: o.trackName,
      trackKindBefore: o.kind,
      timelineInBeforeSec: Math.round(toSeconds(o.clip.timelineIn) * 1e3) / 1e3,
      timelineOutBeforeSec: Math.round(toSeconds(o.clip.timelineOut) * 1e3) / 1e3,
      timecodeBefore: formatTimecode(o.clip.timelineIn, oldIr.fps),
      ...o.clip.text !== void 0 ? { textBefore: o.clip.text } : {},
      deltas: []
    });
  }
  for (let ni = 0; ni < newFlat.length; ni++) {
    if (matchedNew.has(ni)) continue;
    const n = newFlat[ni];
    newStatusById.set(n.clip.id, "added");
    changes.push({
      kind: "added",
      domain: domainOf(n.kind),
      clipName: n.clip.name,
      trackAfter: n.trackName,
      trackKindAfter: n.kind,
      timelineInAfterSec: Math.round(toSeconds(n.clip.timelineIn) * 1e3) / 1e3,
      timelineOutAfterSec: Math.round(toSeconds(n.clip.timelineOut) * 1e3) / 1e3,
      timecodeAfter: formatTimecode(n.clip.timelineIn, newIr.fps),
      ...n.clip.text !== void 0 ? { textAfter: n.clip.text } : {},
      deltas: []
    });
  }
  changes.sort((a, b) => {
    const tA = a.timelineInAfterSec ?? a.timelineInBeforeSec ?? 0;
    const tB = b.timelineInAfterSec ?? b.timelineInBeforeSec ?? 0;
    return tA - tB;
  });
  const oldMarkerKeys = new Map(
    oldIr.markers.map((m) => [`${m.name}@${Math.round(toSeconds(m.time) * 10)}`, m])
  );
  const newMarkerKeys = new Map(
    newIr.markers.map((m) => [`${m.name}@${Math.round(toSeconds(m.time) * 10)}`, m])
  );
  const markerChanges = [];
  for (const [key, m] of oldMarkerKeys) {
    if (!newMarkerKeys.has(key)) {
      markerChanges.push({
        kind: "removed",
        name: m.name,
        note: m.note,
        timeSec: Math.round(toSeconds(m.time) * 1e3) / 1e3,
        timecode: formatTimecode(m.time, oldIr.fps),
        color: m.color
      });
    }
  }
  for (const [key, m] of newMarkerKeys) {
    if (!oldMarkerKeys.has(key)) {
      markerChanges.push({
        kind: "added",
        name: m.name,
        note: m.note,
        timeSec: Math.round(toSeconds(m.time) * 1e3) / 1e3,
        timecode: formatTimecode(m.time, newIr.fps),
        color: m.color
      });
    }
  }
  markerChanges.sort((a, b) => a.timeSec - b.timeSec);
  const oldDur = Math.round(toSeconds(computeTimelineDuration(oldIr)) * 1e3) / 1e3;
  const newDur = Math.round(toSeconds(computeTimelineDuration(newIr)) * 1e3) / 1e3;
  return {
    oldSummary: {
      name: oldIr.name,
      format: oldIr.sourceFormat,
      fps: Math.round(frameRateToNumber(oldIr.fps) * 1e3) / 1e3,
      resolution: `${oldIr.width}x${oldIr.height}`,
      durationSec: oldDur,
      clipCount: oldFlat.length,
      trackCount: oldIr.tracks.length
    },
    newSummary: {
      name: newIr.name,
      format: newIr.sourceFormat,
      fps: Math.round(frameRateToNumber(newIr.fps) * 1e3) / 1e3,
      resolution: `${newIr.width}x${newIr.height}`,
      durationSec: newDur,
      clipCount: newFlat.length,
      trackCount: newIr.tracks.length
    },
    durationDeltaSec: Math.round((newDur - oldDur) * 1e3) / 1e3,
    stats: {
      added: changes.filter((c) => c.kind === "added").length,
      removed: changes.filter((c) => c.kind === "removed").length,
      modified: changes.filter((c) => c.kind === "modified").length,
      unchanged: unchangedCount,
      subtitleChanges: changes.filter((c) => c.domain === "subtitle").length,
      markerChanges: markerChanges.length
    },
    changes,
    markerChanges,
    tracksBefore: oldIr.tracks.map((t) => ({
      name: t.name,
      kind: t.kind,
      clips: t.clips.map((c) => ({
        id: c.id,
        name: c.name,
        startSec: Math.round(toSeconds(c.timelineIn) * 1e3) / 1e3,
        endSec: Math.round(toSeconds(c.timelineOut) * 1e3) / 1e3,
        speed: c.speed,
        ...c.text ? { text: c.text } : {},
        status: oldStatusById.get(c.id) ?? "unchanged"
      }))
    })),
    tracksAfter: newIr.tracks.map((t) => ({
      name: t.name,
      kind: t.kind,
      clips: t.clips.map((c) => ({
        id: c.id,
        name: c.name,
        startSec: Math.round(toSeconds(c.timelineIn) * 1e3) / 1e3,
        endSec: Math.round(toSeconds(c.timelineOut) * 1e3) / 1e3,
        speed: c.speed,
        ...c.text ? { text: c.text } : {},
        status: newStatusById.get(c.id) ?? "unchanged"
      }))
    }))
  };
}
function formatDiffTerminal(diff, useColor = true) {
  const c = (code, text) => useColor ? `\x1B[${code}m${text}\x1B[0m` : text;
  const bold = (s) => c("1", s);
  const dim = (s) => c("2", s);
  const green = (s) => c("32", s);
  const red = (s) => c("31", s);
  const yellow = (s) => c("33", s);
  const cyan = (s) => c("36", s);
  const durSign = diff.durationDeltaSec >= 0 ? "+" : "";
  const lines = [
    `${bold("cutbridge diff")}  ${dim("---")} ${diff.oldSummary.name} (${diff.oldSummary.format}, ${diff.oldSummary.fps}fps, ${diff.oldSummary.durationSec.toFixed(2)}s)`,
    `                ${dim("+++")} ${diff.newSummary.name} (${diff.newSummary.format}, ${diff.newSummary.fps}fps, ${diff.newSummary.durationSec.toFixed(2)}s)`,
    `${dim("Summary:")} ${green(`+${diff.stats.added} added`)}  ${red(`-${diff.stats.removed} removed`)}  ${yellow(`~${diff.stats.modified} modified`)}  ${dim(`=${diff.stats.unchanged} unchanged`)}  ${cyan(`\u0394 ${durSign}${diff.durationDeltaSec.toFixed(2)}s`)}`,
    ""
  ];
  if (diff.changes.length === 0 && diff.markerChanges.length === 0) {
    lines.push(green("\u2713 Timelines are semantically identical."));
    return lines.join("\n");
  }
  for (const ch of diff.changes) {
    if (ch.kind === "added") {
      const span = `${(ch.timelineInAfterSec ?? 0).toFixed(2)}s\u2013${(ch.timelineOutAfterSec ?? 0).toFixed(2)}s`;
      const extra = ch.textAfter ? ` "${ch.textAfter}"` : "";
      lines.push(green(`+ [${ch.trackAfter ?? ch.domain}] ${ch.clipName}  @ ${ch.timecodeAfter} (${span})${extra}`));
    } else if (ch.kind === "removed") {
      const span = `${(ch.timelineInBeforeSec ?? 0).toFixed(2)}s\u2013${(ch.timelineOutBeforeSec ?? 0).toFixed(2)}s`;
      const extra = ch.textBefore ? ` "${ch.textBefore}"` : "";
      lines.push(red(`- [${ch.trackBefore ?? ch.domain}] ${ch.clipName}  @ ${ch.timecodeBefore} (${span})${extra}`));
    } else if (ch.kind === "modified") {
      const summaryStr = ch.deltas.map((d) => d.summary).join(" \xB7 ");
      lines.push(
        yellow(`~ [${ch.trackAfter ?? ch.domain}] ${ch.clipName}  @ ${ch.timecodeAfter}`) + `  ${dim(summaryStr)}`
      );
      for (const d of ch.deltas) {
        if (d.field === "text") {
          lines.push(`    ${red(`- "${String(d.before)}"`)}`);
          lines.push(`    ${green(`+ "${String(d.after)}"`)}`);
        }
      }
    }
  }
  if (diff.markerChanges.length > 0) {
    lines.push("");
    lines.push(bold("Markers:"));
    for (const m of diff.markerChanges) {
      const prefix = m.kind === "added" ? green("+") : red("-");
      lines.push(`${prefix} [${m.color}] ${m.name} @ ${m.timecode}${m.note ? dim(` \u2014 ${m.note}`) : ""}`);
    }
  }
  return lines.join("\n");
}
function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
var DIFF_BRAND_SVG = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <rect x="2.25" y="5.25" width="7.25" height="5" rx="1" stroke="currentColor" stroke-width="1.75"/>
  <rect x="14.5" y="5.25" width="7.25" height="5" rx="1" stroke="currentColor" stroke-width="1.75"/>
  <rect x="2.25" y="13.75" width="7.25" height="5" rx="1" stroke="currentColor" stroke-width="1.75" stroke-opacity="0.5"/>
  <rect x="14.5" y="13.75" width="7.25" height="5" rx="1" stroke="currentColor" stroke-width="1.75" stroke-opacity="0.5"/>
  <line x1="12" y1="2.5" x2="12" y2="21.5" stroke="#F97316" stroke-width="1.75" stroke-linecap="round"/>
  <circle cx="12" cy="3.25" r="1.4" fill="#F97316"/>
</svg>`;
function renderDiffHtml(diff) {
  const safeJson = JSON.stringify(diff).replace(/<\//g, "<\\/");
  const durSign = diff.durationDeltaSec >= 0 ? "+" : "";
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>CutBridge Visual Timeline Diff \u2014 ${escapeHtml(diff.oldSummary.name)} vs ${escapeHtml(diff.newSummary.name)}</title>
<style>
  :root, [data-theme="dark"] {
    --bg: #09090B;
    --well: #101013;
    --panel: #16161A;
    --panel-2: #1C1C22;
    --lane: #0B0B0E;
    --border: #232329;
    --border-soft: #1B1B21;
    --text: #FAFAFA;
    --text-2: #D4D4D8;
    --muted: #8B8B94;
    --accent: #F97316;
    --btn-bg: #FAFAFA;
    --btn-ink: #09090B;
    --green: #3A9E78;
    --green-soft: rgba(58, 158, 120, 0.14);
    --green-fill: #12211B;
    --green-border: #214537;
    --red: #D95353;
    --red-soft: rgba(217, 83, 83, 0.14);
    --red-fill: #241516;
    --red-border: #4A2426;
    --amber: #D9822B;
    --amber-soft: rgba(217, 130, 43, 0.15);
    --amber-fill: #231B13;
    --amber-border: #4A3520;
    --unchanged-fill: #18181D;
    --unchanged-border: #2B2B33;
    --unchanged-top: #52525B;
    --mono: ui-monospace, "SF Mono", SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    --sans: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
  }
  [data-theme="light"] {
    --bg: #F7F6F2;
    --well: #EFECE6;
    --panel: #FFFFFF;
    --panel-2: #F4F2EC;
    --lane: #F3F1EB;
    --border: #DDD9CE;
    --border-soft: #E9E5DB;
    --text: #141416;
    --text-2: #3F3F46;
    --muted: #6C6B66;
    --accent: #EA580C;
    --btn-bg: #141416;
    --btn-ink: #FAFAFA;
    --green: #1F7A57;
    --green-soft: rgba(31, 122, 87, 0.10);
    --green-fill: #EBF5F0;
    --green-border: #B9DEC9;
    --red: #B93838;
    --red-soft: rgba(185, 56, 56, 0.10);
    --red-fill: #FBEFEF;
    --red-border: #E8BCBC;
    --amber: #B45309;
    --amber-soft: rgba(180, 83, 9, 0.11);
    --amber-fill: #FDF4E9;
    --amber-border: #E8CCA9;
    --unchanged-fill: #F1EFEA;
    --unchanged-border: #D5D1C7;
    --unchanged-top: #8C887E;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: var(--bg);
    color: var(--text);
    font-family: var(--sans);
    -webkit-font-smoothing: antialiased;
    line-height: 1.45;
  }
  .shell {
    max-width: 1400px;
    margin: 0 auto;
    padding: 20px 26px 44px;
  }
  .topbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--border);
    margin-bottom: 18px;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 11px;
    color: var(--text);
  }
  .brand h1 {
    margin: 0;
    font-size: 16px;
    font-weight: 650;
    letter-spacing: -0.02em;
  }
  .brand .sub {
    font-size: 11px;
    color: var(--muted);
    font-family: var(--mono);
    letter-spacing: 0.02em;
  }
  .top-right {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
  }
  .stats {
    display: flex;
    gap: 1px;
    background: var(--border);
    border: 1px solid var(--border);
    border-radius: 6px;
    overflow: hidden;
  }
  .pill {
    font-family: var(--mono);
    font-variant-numeric: tabular-nums;
    font-size: 11.5px;
    font-weight: 600;
    padding: 5px 10px;
    background: var(--panel);
    color: var(--text-2);
  }
  .pill.added { color: var(--green); }
  .pill.removed { color: var(--red); }
  .pill.modified { color: var(--amber); }
  .pill.delta { color: var(--accent); }
  .theme-btn {
    background: var(--panel);
    color: var(--text);
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 5px 11px;
    font-family: var(--mono);
    font-size: 11px;
    font-weight: 550;
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .theme-btn:hover { background: var(--panel-2); }

  .compare-meta {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1px;
    background: var(--border);
    border: 1px solid var(--border);
    border-radius: 8px;
    overflow: hidden;
    margin-bottom: 18px;
  }
  .meta-card {
    background: var(--panel);
    padding: 13px 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }
  .meta-card.old { border-top: 2px solid var(--red); }
  .meta-card.new { border-top: 2px solid var(--green); }
  .meta-label {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.09em;
    color: var(--muted);
    font-family: var(--mono);
  }
  .meta-title {
    font-size: 14px;
    font-weight: 620;
    margin-top: 3px;
    letter-spacing: -0.015em;
  }
  .meta-specs {
    font-family: var(--mono);
    font-variant-numeric: tabular-nums;
    font-size: 11.5px;
    color: var(--muted);
    text-align: right;
  }
  .badge-fmt {
    display: inline-block;
    padding: 1px 6px;
    border-radius: 4px;
    background: var(--well);
    border: 1px solid var(--border);
    color: var(--text-2);
    font-family: var(--mono);
    font-weight: 600;
    font-size: 10px;
    text-transform: uppercase;
    margin-left: 7px;
    vertical-align: 1px;
  }

  .section {
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: 8px;
    margin-bottom: 18px;
    overflow: hidden;
  }
  .section-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 16px;
    background: var(--well);
    border-bottom: 1px solid var(--border);
    gap: 12px;
    flex-wrap: wrap;
  }
  .section-head h2 {
    margin: 0;
    font-family: var(--mono);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--muted);
  }
  .legend {
    display: flex;
    gap: 14px;
    font-size: 11px;
    color: var(--muted);
    font-family: var(--mono);
  }
  .legend span { display: inline-flex; align-items: center; gap: 6px; }
  .dot { width: 10px; height: 3px; border-radius: 1px; display: inline-block; }

  .timeline-stack { padding: 14px 16px 18px; background: var(--well); }
  .stack-title {
    font-family: var(--mono);
    font-variant-numeric: tabular-nums;
    font-size: 10.5px;
    letter-spacing: 0.05em;
    color: var(--muted);
    margin: 12px 0 6px;
    display: flex;
    justify-content: space-between;
  }
  .ruler {
    display: flex;
    margin-left: 148px;
    position: relative;
    height: 22px;
    border-bottom: 1px solid var(--border);
    margin-bottom: 6px;
    font-family: var(--mono);
    font-variant-numeric: tabular-nums;
    font-size: 10px;
    color: var(--muted);
  }
  .ruler-tick {
    position: absolute;
    bottom: 4px;
    transform: translateX(-50%);
    white-space: nowrap;
  }
  .ruler-tick.first { transform: translateX(0); }
  .ruler-tick.last { transform: translateX(-100%); }
  .ruler-tick::after {
    content: "";
    position: absolute;
    left: 50%;
    bottom: -4px;
    width: 1px;
    height: 4px;
    background: var(--border);
  }
  .ruler-tick.first::after { left: 1px; }
  .ruler-tick.last::after { left: auto; right: 1px; }
  .track-row {
    display: flex;
    align-items: center;
    margin-bottom: 6px;
    min-height: 34px;
  }
  .track-label {
    width: 148px;
    flex-shrink: 0;
    padding-right: 12px;
    font-size: 11px;
    font-family: var(--mono);
    color: var(--muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .track-lane {
    flex: 1;
    height: 34px;
    background: var(--lane);
    border: 1px solid var(--border-soft);
    border-radius: 4px;
    position: relative;
    overflow: hidden;
  }
  .clip-block {
    position: absolute;
    top: 2px;
    bottom: 2px;
    border-radius: 3px;
    padding: 0 7px;
    font-size: 11px;
    font-weight: 550;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 4px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    border: 1px solid transparent;
    cursor: pointer;
    transition: filter 0.1s ease;
  }
  .clip-block:hover { filter: brightness(1.12); }
  .clip-block.unchanged {
    background: var(--unchanged-fill);
    border-color: var(--unchanged-border);
    border-top: 2px solid var(--unchanged-top);
    color: var(--text-2);
  }
  .clip-block.added {
    background: var(--green-fill);
    border-color: var(--green-border);
    border-top: 2px solid var(--green);
    color: var(--text);
  }
  .clip-block.removed {
    background: var(--red-fill);
    border-color: var(--red-border);
    border-top: 2px solid var(--red);
    color: var(--text);
    text-decoration: line-through;
    opacity: 0.88;
  }
  .clip-block.modified {
    background: var(--amber-fill);
    border-color: var(--amber-border);
    border-top: 2px solid var(--amber);
    color: var(--text);
  }
  .clip-speed {
    font-family: var(--mono);
    font-variant-numeric: tabular-nums;
    font-size: 9.5px;
    padding: 1px 4px;
    border-radius: 2px;
    background: rgba(0, 0, 0, 0.28);
    color: var(--text-2);
    flex-shrink: 0;
  }

  .filters { display: flex; gap: 6px; flex-wrap: wrap; }
  .filter-btn {
    background: var(--panel);
    color: var(--muted);
    border: 1px solid var(--border);
    border-radius: 5px;
    padding: 4px 10px;
    font-size: 11px;
    cursor: pointer;
    font-family: var(--mono);
    transition: background 0.1s ease, color 0.1s ease;
  }
  .filter-btn:hover { color: var(--text); }
  .filter-btn.active {
    background: var(--btn-bg);
    color: var(--btn-ink);
    border-color: var(--btn-bg);
    font-weight: 600;
  }

  .diff-list { display: flex; flex-direction: column; }
  .diff-row {
    display: grid;
    grid-template-columns: 78px 142px 1fr auto;
    gap: 12px;
    align-items: start;
    padding: 10px 16px;
    border-bottom: 1px solid var(--border-soft);
    font-size: 12.5px;
  }
  .diff-row:last-child { border-bottom: none; }
  .tag {
    font-family: var(--mono);
    font-size: 10px;
    font-weight: 650;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 2px 6px;
    border-radius: 3px;
    text-align: center;
    border: 1px solid transparent;
  }
  .tag.added { color: var(--green); background: var(--green-soft); border-color: var(--green-border); }
  .tag.removed { color: var(--red); background: var(--red-soft); border-color: var(--red-border); }
  .tag.modified { color: var(--amber); background: var(--amber-soft); border-color: var(--amber-border); }
  .tc {
    font-family: var(--mono);
    font-variant-numeric: tabular-nums;
    font-size: 11px;
    color: var(--muted);
  }
  .deltas { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 5px; }
  .delta-chip {
    font-family: var(--mono);
    font-size: 10.5px;
    padding: 2px 6px;
    border-radius: 3px;
    background: var(--well);
    border: 1px solid var(--border);
    color: var(--text-2);
  }
  .sub-diff {
    margin-top: 6px;
    font-family: var(--mono);
    font-size: 11.5px;
    background: var(--well);
    border: 1px solid var(--border);
    border-radius: 5px;
    padding: 7px 10px;
  }
  .sub-diff .del { color: var(--red); }
  .sub-diff .ins { color: var(--green); }
  @media (max-width: 820px) {
    .compare-meta { grid-template-columns: 1fr; }
    .diff-row { grid-template-columns: 1fr; gap: 6px; }
  }
</style>
</head>
<body>
<div class="shell">
  <div class="topbar">
    <div class="brand">
      ${DIFF_BRAND_SVG}
      <div>
        <h1>CutBridge Visual Timeline Diff</h1>
        <div class="sub">CROSS-FORMAT RATIONAL DIFF \xB7 100% LOCAL</div>
      </div>
    </div>
    <div class="top-right">
      <div class="stats">
        <span class="pill added">+${diff.stats.added} added</span>
        <span class="pill removed">-${diff.stats.removed} removed</span>
        <span class="pill modified">~${diff.stats.modified} modified</span>
        <span class="pill delta">\u0394 ${durSign}${diff.durationDeltaSec.toFixed(2)}s</span>
      </div>
      <button class="theme-btn" id="theme-toggle" type="button">Light Alabaster</button>
    </div>
  </div>

  <div class="compare-meta">
    <div class="meta-card old">
      <div>
        <div class="meta-label">--- Base Timeline</div>
        <div class="meta-title">${escapeHtml(diff.oldSummary.name)}<span class="badge-fmt">${escapeHtml(diff.oldSummary.format)}</span></div>
      </div>
      <div class="meta-specs">
        <div>${diff.oldSummary.durationSec.toFixed(2)}s \xB7 ${diff.oldSummary.fps} fps</div>
        <div>${diff.oldSummary.resolution} \xB7 ${diff.oldSummary.clipCount} clips</div>
      </div>
    </div>
    <div class="meta-card new">
      <div>
        <div class="meta-label">+++ Revised Timeline</div>
        <div class="meta-title">${escapeHtml(diff.newSummary.name)}<span class="badge-fmt">${escapeHtml(diff.newSummary.format)}</span></div>
      </div>
      <div class="meta-specs">
        <div>${diff.newSummary.durationSec.toFixed(2)}s \xB7 ${diff.newSummary.fps} fps</div>
        <div>${diff.newSummary.resolution} \xB7 ${diff.newSummary.clipCount} clips</div>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="section-head">
      <h2>Synchronized Multi-Track Comparison</h2>
      <div class="legend">
        <span><i class="dot" style="background:var(--green)"></i>Added</span>
        <span><i class="dot" style="background:var(--red)"></i>Removed</span>
        <span><i class="dot" style="background:var(--amber)"></i>Trimmed / Retimed / Edited</span>
        <span><i class="dot" style="background:var(--unchanged-top)"></i>Unchanged</span>
      </div>
    </div>
    <div class="timeline-stack" id="timeline-stack"></div>
  </div>

  <div class="section">
    <div class="section-head">
      <h2>Change Log (${diff.changes.length} clip changes \xB7 ${diff.markerChanges.length} marker changes)</h2>
      <div class="filters" id="filters">
        <button class="filter-btn active" data-filter="all">All</button>
        <button class="filter-btn" data-filter="added">Added (+${diff.stats.added})</button>
        <button class="filter-btn" data-filter="removed">Removed (-${diff.stats.removed})</button>
        <button class="filter-btn" data-filter="modified">Modified (~${diff.stats.modified})</button>
        <button class="filter-btn" data-filter="subtitle">Subtitles (${diff.stats.subtitleChanges})</button>
      </div>
    </div>
    <div class="diff-list" id="diff-list"></div>
  </div>
</div>

<script>
const DIFF = ${safeJson};
const maxDur = Math.max(DIFF.oldSummary.durationSec, DIFF.newSummary.durationSec, 1);

function esc(s) {
  return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function renderRuler() {
  const ticks = 6;
  let html = '<div class="ruler">';
  for (let i = 0; i <= ticks; i++) {
    const pct = (i / ticks) * 100;
    const sec = (maxDur * i) / ticks;
    const cls = i === 0 ? "ruler-tick first" : i === ticks ? "ruler-tick last" : "ruler-tick";
    html += '<span class="' + cls + '" style="left:' + pct.toFixed(2) + '%">' + sec.toFixed(1) + 's</span>';
  }
  html += '</div>';
  return html;
}

function renderTrackGroup(title, tracks) {
  let html = '<div class="stack-title"><span>' + esc(title) + '</span><span>0.0s \u2192 ' + maxDur.toFixed(2) + 's</span></div>';
  for (const t of tracks) {
    html += '<div class="track-row"><div class="track-label" title="' + esc(t.name) + '">' + esc(t.name) + '</div><div class="track-lane">';
    for (const c of t.clips) {
      const left = (c.startSec / maxDur) * 100;
      const width = Math.max(1.2, ((c.endSec - c.startSec) / maxDur) * 100);
      const label = c.text ? c.text : c.name;
      const speedBadge = Math.abs(c.speed - 1) > 0.01 ? '<span class="clip-speed">' + c.speed + 'x</span>' : '';
      html += '<div class="clip-block ' + c.status + '" style="left:' + left.toFixed(2) + '%;width:' + width.toFixed(2) + '%" title="' + esc(label + ' (' + c.startSec + 's - ' + c.endSec + 's)') + '"><span style="overflow:hidden;text-overflow:ellipsis;">' + esc(label) + '</span>' + speedBadge + '</div>';
    }
    html += '</div></div>';
  }
  return html;
}

document.getElementById("timeline-stack").innerHTML =
  renderRuler() +
  renderTrackGroup("BEFORE \xB7 " + DIFF.oldSummary.name + " (" + DIFF.oldSummary.format.toUpperCase() + ")", DIFF.tracksBefore) +
  renderTrackGroup("AFTER \xB7 " + DIFF.newSummary.name + " (" + DIFF.newSummary.format.toUpperCase() + ")", DIFF.tracksAfter);

function renderChanges(filter) {
  const list = document.getElementById("diff-list");
  const rows = DIFF.changes.filter((ch) => {
    if (filter === "all") return true;
    if (filter === "subtitle") return ch.domain === "subtitle";
    return ch.kind === filter;
  });
  let html = "";
  for (const ch of rows) {
    const tc = ch.timecodeAfter || ch.timecodeBefore || "00:00:00:00";
    const track = ch.trackAfter || ch.trackBefore || ch.domain;
    const chips = (ch.deltas || []).filter((d) => d.field !== "text").map((d) => '<span class="delta-chip">' + esc(d.summary) + '</span>').join("");
    let subHtml = "";
    if (ch.domain === "subtitle") {
      if (ch.kind === "modified" && ch.textBefore !== ch.textAfter) {
        subHtml = '<div class="sub-diff"><div class="del">- ' + esc(ch.textBefore || "") + '</div><div class="ins">+ ' + esc(ch.textAfter || "") + '</div></div>';
      } else if (ch.kind === "added" && ch.textAfter) {
        subHtml = '<div class="sub-diff"><div class="ins">+ ' + esc(ch.textAfter) + '</div></div>';
      } else if (ch.kind === "removed" && ch.textBefore) {
        subHtml = '<div class="sub-diff"><div class="del">- ' + esc(ch.textBefore) + '</div></div>';
      }
    }
    html += '<div class="diff-row ' + ch.kind + '">'
      + '<span class="tag ' + ch.kind + '">' + ch.kind + '</span>'
      + '<span class="tc">' + esc(track) + '<br/>' + esc(tc) + '</span>'
      + '<div><strong>' + esc(ch.clipName) + '</strong>' + (chips ? '<div class="deltas">' + chips + '</div>' : '') + subHtml + '</div>'
      + '<span class="tc">' + esc(ch.domain) + '</span>'
      + '</div>';
  }
  if (filter === "all" && DIFF.markerChanges.length > 0) {
    for (const m of DIFF.markerChanges) {
      html += '<div class="diff-row ' + m.kind + '">'
        + '<span class="tag ' + m.kind + '">' + m.kind + '</span>'
        + '<span class="tc">Marker<br/>' + esc(m.timecode) + '</span>'
        + '<div><strong>' + esc(m.name) + '</strong><div class="tc">' + esc(m.note || "") + '</div></div>'
        + '<span class="tc">' + esc(m.color) + '</span>'
        + '</div>';
    }
  }
  list.innerHTML = html || '<div class="diff-row"><span></span><span></span><div class="tc">No changes in this filter.</div><span></span></div>';
}

renderChanges("all");
document.getElementById("filters").addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;
  document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  renderChanges(btn.dataset.filter);
});

const toggleBtn = document.getElementById("theme-toggle");
toggleBtn.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  toggleBtn.textContent = next === "light" ? "Graphite Dark" : "Light Alabaster";
});
</script>
</body>
</html>
`;
}

// src/cli.ts
init_fidelity();
init_formats();
init_ir();
init_linter();
init_rational();

// src/core/ripple.ts
init_ir();
init_rational();
function round34(n) {
  return Math.round(n * 1e3) / 1e3;
}
function sourceSpanForTimelineDur(tlDur, speed, fps) {
  const safeSpeed = speed > 0 ? speed : 1;
  if (Math.abs(safeSpeed - 1) < 1e-4) return tlDur;
  return snapToFrame(scaleRational(tlDur, safeSpeed), fps);
}
function sliceKeyframes(kf, windowStart, windowEnd, fps) {
  if (!kf) return void 0;
  const zero = zeroTime(fps.num);
  const out = {};
  let hasAny = false;
  for (const [channel, points] of Object.entries(kf)) {
    if (!Array.isArray(points) || points.length === 0) continue;
    const kept = [];
    for (const pt of points) {
      if (compareRational(pt.offset, windowStart) >= 0 && compareRational(pt.offset, windowEnd) <= 0) {
        const shifted = subRational(pt.offset, windowStart);
        kept.push({
          ...pt,
          offset: compareRational(shifted, zero) < 0 ? zero : shifted
        });
      }
    }
    if (kept.length > 0) {
      kept.sort((a, b) => compareRational(a.offset, b.offset));
      out[channel] = kept;
      hasAny = true;
    }
  }
  return hasAny ? out : void 0;
}
function sliceClipMarkers(markers, windowStart, windowEnd, fps) {
  if (!markers || markers.length === 0) return void 0;
  const zero = zeroTime(fps.num);
  const kept = [];
  for (const m of markers) {
    if (compareRational(m.time, windowStart) >= 0 && compareRational(m.time, windowEnd) <= 0) {
      const shifted = subRational(m.time, windowStart);
      kept.push({
        ...m,
        time: compareRational(shifted, zero) < 0 ? zero : shifted
      });
    }
  }
  return kept.length > 0 ? kept : void 0;
}
function clampFadeForLeftPiece(fade, keptDur) {
  if (!fade?.fadeIn) return void 0;
  const clamped = minRational(fade.fadeIn, keptDur);
  return compareRational(clamped, zeroTime(1)) > 0 ? { fadeIn: clamped } : void 0;
}
function clampFadeForRightPiece(fade, keptDur) {
  if (!fade?.fadeOut) return void 0;
  const clamped = minRational(fade.fadeOut, keptDur);
  return compareRational(clamped, zeroTime(1)) > 0 ? { fadeOut: clamped } : void 0;
}
function makeSubClip(clip, isSubtitle, fps, params) {
  const zero = zeroTime(fps.num);
  const oneFrame = fromFrames(1, fps);
  const newDur = subRational(params.newTimelineOut, params.newTimelineIn);
  const speed = clip.speed > 0 ? clip.speed : 1;
  let newSourceIn;
  let newSourceOut;
  if (isSubtitle) {
    newSourceIn = zero;
    newSourceOut = newDur;
  } else {
    const srcOffsetStart = sourceSpanForTimelineDur(params.relStartInOrig, speed, fps);
    const srcOffsetEnd = sourceSpanForTimelineDur(params.relEndInOrig, speed, fps);
    newSourceIn = params.keepLeftEdges ? clip.sourceIn : minRational(addRational(clip.sourceIn, srcOffsetStart), maxRational(clip.sourceIn, subRational(clip.sourceOut, oneFrame)));
    newSourceOut = params.keepRightEdges ? clip.sourceOut : minRational(clip.sourceOut, maxRational(addRational(newSourceIn, oneFrame), addRational(clip.sourceIn, srcOffsetEnd)));
    if (compareRational(newSourceOut, newSourceIn) <= 0) {
      newSourceOut = addRational(newSourceIn, oneFrame);
    }
  }
  let audioFade;
  if (params.keepLeftEdges && params.keepRightEdges) {
    audioFade = clip.audioFade ? { ...clip.audioFade } : void 0;
  } else if (params.keepLeftEdges) {
    audioFade = clampFadeForLeftPiece(clip.audioFade, newDur);
  } else if (params.keepRightEdges) {
    audioFade = clampFadeForRightPiece(clip.audioFade, newDur);
  }
  const nextKf = sliceKeyframes(clip.keyframes, params.relStartInOrig, params.relEndInOrig, fps);
  const nextClipMarkers = sliceClipMarkers(clip.markers, params.relStartInOrig, params.relEndInOrig, fps);
  return {
    ...clip,
    id: params.idSuffix ? `${clip.id}${params.idSuffix}` : clip.id,
    timelineIn: params.newTimelineIn,
    timelineOut: params.newTimelineOut,
    sourceIn: newSourceIn,
    sourceOut: newSourceOut,
    keyframes: nextKf,
    audioFade,
    transitionIn: params.keepLeftEdges ? clip.transitionIn : void 0,
    transitionOut: params.keepRightEdges ? clip.transitionOut : void 0,
    markers: nextClipMarkers
  };
}
function rippleTimeline(sourceIr, opts) {
  if (!Number.isFinite(opts.atSec) || opts.atSec < 0) {
    throw new Error(`Ripple position --at must be a finite number >= 0, got: ${opts.atSec}`);
  }
  if (!Number.isFinite(opts.deltaSec)) {
    throw new Error(`Ripple --delta must be a finite number of seconds, got: ${opts.deltaSec}`);
  }
  const spanningMode = opts.spanningMode ?? "split";
  if (spanningMode !== "split" && spanningMode !== "extend") {
    throw new Error(`Invalid spanningMode "${spanningMode}". Expected "split" or "extend".`);
  }
  const out = cloneTimelineIR(sourceIr);
  const fps = out.fps;
  const zero = zeroTime(fps.num);
  const oneFrame = fromFrames(1, fps);
  const durationBefore = computeTimelineDuration(sourceIr);
  const atTime = fromSeconds(opts.atSec, fps);
  const absDeltaRaw = fromSeconds(Math.abs(opts.deltaSec), fps);
  const absDelta = opts.deltaSec === 0 ? zero : compareRational(absDeltaRaw, zero) > 0 ? absDeltaRaw : oneFrame;
  const trackFilter = opts.tracks && opts.tracks.length > 0 ? new Set(opts.tracks) : null;
  let tracksAffected = 0;
  let clipsUntouched = 0;
  let clipsShifted = 0;
  let clipsSplit = 0;
  let clipsTrimmed = 0;
  let clipsDeleted = 0;
  let subtitlesAffected = 0;
  let markersShifted = 0;
  let markersDeleted = 0;
  if (opts.deltaSec === 0) {
    for (const t of out.tracks) {
      clipsUntouched += t.clips.length;
    }
    const durSec = round34(toSeconds(durationBefore));
    return {
      ir: normalizeTimelineIR(out),
      stats: {
        atSec: round34(toSeconds(atTime)),
        deltaSec: 0,
        operation: "noop",
        durationBeforeSec: durSec,
        durationAfterSec: durSec,
        durationDeltaSec: 0,
        tracksAffected: 0,
        clipsUntouched,
        clipsShifted: 0,
        clipsSplit: 0,
        clipsTrimmed: 0,
        clipsDeleted: 0,
        subtitlesAffected: 0,
        markersShifted: 0,
        markersDeleted: 0
      }
    };
  }
  const isInsert = opts.deltaSec > 0;
  if (isInsert) {
    for (const track of out.tracks) {
      if (trackFilter && !trackFilter.has(track.kind)) {
        clipsUntouched += track.clips.length;
        continue;
      }
      const isSubtitle = track.kind === "subtitle";
      const nextClips = [];
      let trackChanged = false;
      for (const clip of track.clips) {
        if (compareRational(clip.timelineOut, atTime) <= 0) {
          nextClips.push(clip);
          clipsUntouched++;
        } else if (compareRational(clip.timelineIn, atTime) >= 0) {
          nextClips.push({
            ...clip,
            timelineIn: addRational(clip.timelineIn, absDelta),
            timelineOut: addRational(clip.timelineOut, absDelta)
          });
          clipsShifted++;
          trackChanged = true;
          if (isSubtitle) subtitlesAffected++;
        } else {
          const origDur = subRational(clip.timelineOut, clip.timelineIn);
          const leftDur = subRational(atTime, clip.timelineIn);
          if (spanningMode === "extend") {
            const newOut = addRational(clip.timelineOut, absDelta);
            const extendedSrcOut = isSubtitle ? addRational(origDur, absDelta) : addRational(clip.sourceOut, sourceSpanForTimelineDur(absDelta, clip.speed, fps));
            let nextKf = clip.keyframes;
            if (nextKf) {
              const updated = {};
              for (const [ch, pts] of Object.entries(nextKf)) {
                if (!pts) continue;
                updated[ch] = pts.map(
                  (pt) => compareRational(pt.offset, leftDur) >= 0 ? { ...pt, offset: addRational(pt.offset, absDelta) } : pt
                );
              }
              nextKf = updated;
            }
            nextClips.push({
              ...clip,
              timelineOut: newOut,
              sourceOut: extendedSrcOut,
              keyframes: nextKf
            });
            clipsTrimmed++;
          } else {
            const leftPiece = makeSubClip(clip, isSubtitle, fps, {
              idSuffix: "-L",
              newTimelineIn: clip.timelineIn,
              newTimelineOut: atTime,
              relStartInOrig: zero,
              relEndInOrig: leftDur,
              keepLeftEdges: true,
              keepRightEdges: false
            });
            const rightPiece = makeSubClip(clip, isSubtitle, fps, {
              idSuffix: "-R",
              newTimelineIn: addRational(atTime, absDelta),
              newTimelineOut: addRational(clip.timelineOut, absDelta),
              relStartInOrig: leftDur,
              relEndInOrig: origDur,
              keepLeftEdges: false,
              keepRightEdges: true
            });
            nextClips.push(leftPiece, rightPiece);
            clipsSplit++;
          }
          trackChanged = true;
          if (isSubtitle) subtitlesAffected++;
        }
      }
      track.clips = nextClips;
      if (trackChanged) tracksAffected++;
    }
    for (const m of out.markers) {
      if (compareRational(m.time, atTime) >= 0) {
        m.time = addRational(m.time, absDelta);
        markersShifted++;
      }
    }
  } else {
    const delStart = atTime;
    const delEnd = addRational(delStart, absDelta);
    for (const track of out.tracks) {
      if (trackFilter && !trackFilter.has(track.kind)) {
        clipsUntouched += track.clips.length;
        continue;
      }
      const isSubtitle = track.kind === "subtitle";
      const nextClips = [];
      let trackChanged = false;
      for (const clip of track.clips) {
        const cIn = clip.timelineIn;
        const cOut = clip.timelineOut;
        const origDur = subRational(cOut, cIn);
        if (compareRational(cOut, delStart) <= 0) {
          nextClips.push(clip);
          clipsUntouched++;
        } else if (compareRational(cIn, delEnd) >= 0) {
          const newIn = maxRational(zero, subRational(cIn, absDelta));
          const newOut = addRational(newIn, origDur);
          nextClips.push({
            ...clip,
            timelineIn: newIn,
            timelineOut: newOut
          });
          clipsShifted++;
          trackChanged = true;
          if (isSubtitle) subtitlesAffected++;
        } else if (compareRational(cIn, delStart) >= 0 && compareRational(cOut, delEnd) <= 0) {
          clipsDeleted++;
          trackChanged = true;
          if (isSubtitle) subtitlesAffected++;
        } else if (compareRational(cIn, delStart) < 0 && compareRational(cOut, delEnd) <= 0) {
          const keptDur = subRational(delStart, cIn);
          if (compareRational(keptDur, zero) > 0) {
            nextClips.push(
              makeSubClip(clip, isSubtitle, fps, {
                newTimelineIn: cIn,
                newTimelineOut: delStart,
                relStartInOrig: zero,
                relEndInOrig: keptDur,
                keepLeftEdges: true,
                keepRightEdges: false
              })
            );
            clipsTrimmed++;
          } else {
            clipsDeleted++;
          }
          trackChanged = true;
          if (isSubtitle) subtitlesAffected++;
        } else if (compareRational(cIn, delStart) >= 0 && compareRational(cOut, delEnd) > 0) {
          const trimmedHead = subRational(delEnd, cIn);
          const keptDur = subRational(cOut, delEnd);
          if (compareRational(keptDur, zero) > 0) {
            nextClips.push(
              makeSubClip(clip, isSubtitle, fps, {
                newTimelineIn: delStart,
                newTimelineOut: addRational(delStart, keptDur),
                relStartInOrig: trimmedHead,
                relEndInOrig: origDur,
                keepLeftEdges: false,
                keepRightEdges: true
              })
            );
            clipsTrimmed++;
          } else {
            clipsDeleted++;
          }
          trackChanged = true;
          if (isSubtitle) subtitlesAffected++;
        } else {
          const leftDur = subRational(delStart, cIn);
          const rightSkip = subRational(delEnd, cIn);
          const rightDur = subRational(cOut, delEnd);
          const leftPiece = makeSubClip(clip, isSubtitle, fps, {
            idSuffix: "-L",
            newTimelineIn: cIn,
            newTimelineOut: delStart,
            relStartInOrig: zero,
            relEndInOrig: leftDur,
            keepLeftEdges: true,
            keepRightEdges: false
          });
          const rightPiece = makeSubClip(clip, isSubtitle, fps, {
            idSuffix: "-R",
            newTimelineIn: delStart,
            newTimelineOut: addRational(delStart, rightDur),
            relStartInOrig: rightSkip,
            relEndInOrig: origDur,
            keepLeftEdges: false,
            keepRightEdges: true
          });
          nextClips.push(leftPiece, rightPiece);
          clipsSplit++;
          trackChanged = true;
          if (isSubtitle) subtitlesAffected++;
        }
      }
      track.clips = nextClips;
      if (trackChanged) tracksAffected++;
    }
    const nextMarkers = [];
    for (const m of out.markers) {
      if (compareRational(m.time, delStart) < 0) {
        if (m.duration && compareRational(m.duration, zero) > 0) {
          const mEnd = addRational(m.time, m.duration);
          if (compareRational(mEnd, delStart) > 0) {
            const newEnd = compareRational(mEnd, delEnd) > 0 ? subRational(mEnd, absDelta) : delStart;
            const nextDur = subRational(newEnd, m.time);
            nextMarkers.push({
              ...m,
              duration: compareRational(nextDur, oneFrame) >= 0 ? nextDur : oneFrame
            });
          } else {
            nextMarkers.push(m);
          }
        } else {
          nextMarkers.push(m);
        }
      } else if (compareRational(m.time, delEnd) < 0) {
        markersDeleted++;
      } else {
        nextMarkers.push({
          ...m,
          time: maxRational(zero, subRational(m.time, absDelta))
        });
        markersShifted++;
      }
    }
    out.markers = nextMarkers;
  }
  const normalized = normalizeTimelineIR(out);
  const durationAfter = computeTimelineDuration(normalized);
  const durBeforeSec = toSeconds(durationBefore);
  const durAfterSec = toSeconds(durationAfter);
  const signedEffectiveDelta = isInsert ? toSeconds(absDelta) : -toSeconds(absDelta);
  return {
    ir: normalized,
    stats: {
      atSec: round34(toSeconds(atTime)),
      deltaSec: round34(signedEffectiveDelta),
      operation: isInsert ? "insert-gap" : "ripple-delete",
      durationBeforeSec: round34(durBeforeSec),
      durationAfterSec: round34(durAfterSec),
      durationDeltaSec: round34(durAfterSec - durBeforeSec),
      tracksAffected,
      clipsUntouched,
      clipsShifted,
      clipsSplit,
      clipsTrimmed,
      clipsDeleted,
      subtitlesAffected,
      markersShifted,
      markersDeleted
    }
  };
}
function formatRippleTerminal(res, targetFormat, writtenFiles) {
  const s = res.stats;
  const opLabel = s.operation === "insert-gap" ? `Inserted +${Math.abs(s.deltaSec).toFixed(3)}s gap at ${s.atSec.toFixed(3)}s` : s.operation === "ripple-delete" ? `Ripple-deleted ${Math.abs(s.deltaSec).toFixed(3)}s window [${s.atSec.toFixed(3)}s\u2013${(s.atSec + Math.abs(s.deltaSec)).toFixed(3)}s]` : `No-op ripple (delta 0s at ${s.atSec.toFixed(3)}s)`;
  const lines = [
    `\u2713 ${opLabel} \u2192 ${targetFormat}`,
    `  Duration: ${s.durationBeforeSec.toFixed(3)}s \u2192 ${s.durationAfterSec.toFixed(3)}s (${s.durationDeltaSec >= 0 ? "+" : ""}${s.durationDeltaSec.toFixed(3)}s)`,
    `  Clips:    ${s.clipsUntouched} untouched \xB7 ${s.clipsShifted} shifted \xB7 ${s.clipsSplit} split \xB7 ${s.clipsTrimmed} trimmed \xB7 ${s.clipsDeleted} deleted`,
    `  Sync:     ${s.tracksAffected} track(s) \xB7 ${s.subtitlesAffected} subtitle(s) \xB7 ${s.markersShifted} marker(s) shifted, ${s.markersDeleted} deleted`,
    ...writtenFiles.map((f) => `  Output:   ${f}`)
  ];
  return lines.join("\n");
}

// src/core/scanner.ts
init_capcut();
import { existsSync as existsSync4, readdirSync as readdirSync2, readFileSync as readFileSync2, statSync as statSync3 } from "fs";
import { homedir } from "os";
import { join as join3, resolve as resolve3 } from "path";
function getDefaultCapCutDraftRoots() {
  const home = homedir();
  const candidates = [
    // macOS CapCut
    {
      app: "CapCut",
      path: join3(home, "Movies", "CapCut", "User Data", "Projects", "com.lveditor.draft")
    },
    {
      app: "CapCut",
      path: join3(
        home,
        "Library",
        "Containers",
        "com.lemon.lvoverseas",
        "Data",
        "Movies",
        "CapCut",
        "User Data",
        "Projects",
        "com.lveditor.draft"
      )
    },
    // macOS Jianying (剪映专业版)
    {
      app: "Jianying",
      path: join3(home, "Movies", "JianyingPro", "User Data", "Projects", "com.lveditor.draft")
    },
    {
      app: "Jianying",
      path: join3(
        home,
        "Library",
        "Containers",
        "com.lemon.lvpro",
        "Data",
        "Movies",
        "JianyingPro",
        "User Data",
        "Projects",
        "com.lveditor.draft"
      )
    },
    // Windows CapCut / Jianying
    ...process.env.LOCALAPPDATA ? [
      {
        app: "CapCut",
        path: join3(process.env.LOCALAPPDATA, "CapCut", "User Data", "Projects", "com.lveditor.draft")
      },
      {
        app: "Jianying",
        path: join3(
          process.env.LOCALAPPDATA,
          "JianyingPro",
          "User Data",
          "Projects",
          "com.lveditor.draft"
        )
      }
    ] : []
  ];
  return candidates.filter((c) => existsSync4(c.path));
}
function inspectDraftFolder(folderPath, app) {
  const contentPath = join3(folderPath, "draft_content.json");
  if (!existsSync4(contentPath)) return null;
  let st;
  try {
    st = statSync3(contentPath);
  } catch {
    return null;
  }
  let draftName = folderPath.split(/[\\/]/).pop() || "Untitled Draft";
  let durationSec;
  let fps;
  let trackCount;
  const metaPath = join3(folderPath, "draft_meta_info.json");
  if (existsSync4(metaPath)) {
    try {
      const meta = JSON.parse(readFileSync2(metaPath, "utf8"));
      if (typeof meta.draft_name === "string" && meta.draft_name.trim()) {
        draftName = meta.draft_name.trim();
      }
      if (typeof meta.tm_duration === "number" && meta.tm_duration > 0) {
        durationSec = Math.round(meta.tm_duration / 1e6 * 100) / 100;
      }
    } catch {
    }
  }
  let raw = "";
  try {
    raw = readFileSync2(contentPath, "utf8");
  } catch {
    return null;
  }
  if (isEncryptedCapCutContent(raw)) {
    const fallbacks = ["template.json", "draft_content.json.bak", "draft_info.json"];
    let fallbackPath;
    for (const fb of fallbacks) {
      const p = join3(folderPath, fb);
      if (existsSync4(p)) {
        try {
          const fbRaw = readFileSync2(p, "utf8");
          if (!isEncryptedCapCutContent(fbRaw)) {
            fallbackPath = p;
            break;
          }
        } catch {
        }
      }
    }
    return {
      name: draftName,
      app,
      folderPath,
      contentPath,
      status: fallbackPath ? "encrypted_with_fallback" : "encrypted",
      ...fallbackPath ? { fallbackPath } : {},
      durationSec,
      modifiedAt: st.mtime.toISOString()
    };
  }
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed.name === "string" && parsed.name.trim()) {
      draftName = parsed.name.trim();
    }
    if (typeof parsed.duration === "number" && parsed.duration > 0) {
      durationSec = Math.round(parsed.duration / 1e6 * 100) / 100;
    }
    if (typeof parsed.fps === "number" && parsed.fps > 0) {
      fps = parsed.fps;
    }
    if (Array.isArray(parsed.tracks)) {
      trackCount = parsed.tracks.length;
    }
  } catch {
  }
  return {
    name: draftName,
    app,
    folderPath,
    contentPath,
    status: "ready",
    durationSec,
    fps,
    trackCount,
    modifiedAt: st.mtime.toISOString()
  };
}
function scanLocalDrafts(customRoot) {
  const roots = customRoot ? [{ app: "Custom", path: resolve3(customRoot) }] : getDefaultCapCutDraftRoots();
  const drafts = [];
  const searchedRoots = [];
  for (const root of roots) {
    if (!existsSync4(root.path)) continue;
    searchedRoots.push(root.path);
    const direct = inspectDraftFolder(root.path, root.app);
    if (direct) {
      drafts.push(direct);
      continue;
    }
    let entries;
    try {
      entries = readdirSync2(root.path);
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (entry.startsWith(".")) continue;
      const sub = join3(root.path, entry);
      try {
        if (!statSync3(sub).isDirectory()) continue;
      } catch {
        continue;
      }
      const found = inspectDraftFolder(sub, root.app);
      if (found) drafts.push(found);
    }
  }
  drafts.sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt));
  return { searchedRoots, drafts };
}

// src/core/transform.ts
init_ir();
import { existsSync as existsSync5, readdirSync as readdirSync3, statSync as statSync4 } from "fs";
import { basename as basename10, extname as extname3, join as join4, relative, resolve as resolve4 } from "path";
init_rational();
function round35(n) {
  return Math.round(n * 1e3) / 1e3;
}
function round4(n) {
  return Math.round(n * 1e4) / 1e4;
}
function parseDimensions(spec) {
  const clean = spec.trim().toLowerCase();
  const wh = clean.match(/^(\d+)\s*x\s*(\d+)$/);
  if (wh) {
    const w = Number(wh[1]);
    const h = Number(wh[2]);
    if (w > 0 && h > 0) return { width: w, height: h };
  }
  return dimensionsFromAspectRatio(spec);
}
function matchesTrackFilter(trackKind, filterList) {
  const normalized = filterList.map((s) => s.trim().toLowerCase()).filter(Boolean);
  for (const token of normalized) {
    if (token === trackKind) return true;
    if (token === "audio" && (trackKind === "audio" || trackKind === "voiceover" || trackKind === "bgm")) {
      return true;
    }
    if (token === "video" && trackKind === "video") return true;
    if ((token === "subtitles" || token === "captions" || token === "text") && trackKind === "subtitle") {
      return true;
    }
    if ((token === "overlays" || token === "broll") && trackKind === "overlay") {
      return true;
    }
  }
  return false;
}
function transformTimeline(sourceIr, opts) {
  const out = cloneTimelineIR(sourceIr);
  const changes = [];
  const fpsBefore = round35(frameRateToNumber(out.fps));
  const resolutionBefore = `${out.width}x${out.height}`;
  const tracksBefore = out.tracks.length;
  if (opts.onlyTracks && opts.onlyTracks.length > 0) {
    const kept = out.tracks.filter((t) => matchesTrackFilter(t.kind, opts.onlyTracks));
    if (kept.length !== out.tracks.length) {
      changes.push(
        `Isolated tracks (${opts.onlyTracks.join(", ")}): ${out.tracks.length} \u2192 ${kept.length} track(s)`
      );
      out.tracks = kept;
    }
  }
  if (opts.excludeTracks && opts.excludeTracks.length > 0) {
    const kept = out.tracks.filter((t) => !matchesTrackFilter(t.kind, opts.excludeTracks));
    if (kept.length !== out.tracks.length) {
      changes.push(
        `Excluded tracks (${opts.excludeTracks.join(", ")}): ${out.tracks.length} \u2192 ${kept.length} track(s)`
      );
      out.tracks = kept;
    }
  }
  let working = out;
  if (opts.targetFps) {
    const conformed = conformTimeline(working, { targetFps: opts.targetFps });
    working = conformed.ir;
    changes.push(
      `Conformed frame rate: ${round35(frameRateToNumber(conformed.sourceFps))} fps \u2192 ${round35(frameRateToNumber(conformed.targetFps))} fps (${conformed.targetFps.num}/${conformed.targetFps.den})`
    );
  }
  if (opts.aspectRatio) {
    const mode = opts.reframeMode ?? "fill";
    const oldW = working.width || 1920;
    const oldH = working.height || 1080;
    const { width: newW, height: newH } = parseDimensions(opts.aspectRatio);
    const oldRatio = oldW / oldH;
    const newRatio = newW / newH;
    if (newW !== oldW || newH !== oldH) {
      const fillMultiplier = Math.abs(oldRatio - newRatio) < 1e-3 ? 1 : Math.max(oldRatio / newRatio, newRatio / oldRatio);
      for (const track of working.tracks) {
        if (track.kind === "video" || track.kind === "overlay") {
          for (const clip of track.clips) {
            const base = clip.transform ?? { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0 };
            if (mode === "fill") {
              clip.transform = {
                ...base,
                scaleX: round4(base.scaleX * fillMultiplier),
                scaleY: round4(base.scaleY * fillMultiplier)
              };
            } else {
              clip.transform = { ...base };
            }
            clip.metadata = {
              ...clip.metadata ?? {},
              reframeMode: mode,
              reframedFrom: `${oldW}x${oldH}`
            };
          }
        }
      }
      working.width = newW;
      working.height = newH;
      working.metadata = {
        ...working.metadata ?? {},
        reframeMode: mode,
        reframedFrom: computeAspectRatio(oldW, oldH)
      };
      changes.push(
        `Reframed canvas (${mode}): ${oldW}x${oldH} (${computeAspectRatio(oldW, oldH)}) \u2192 ${newW}x${newH} (${computeAspectRatio(newW, newH)})`
      );
    }
  }
  let gapsRemovedCount = 0;
  let gapsRemovedSec = 0;
  if (opts.rippleGaps) {
    const zero = zeroTime(working.fps.num);
    const primaryVideo = working.tracks.find((t) => t.kind === "video" && t.index === 0) ?? working.tracks.find((t) => t.kind === "video");
    if (primaryVideo && primaryVideo.clips.length > 0) {
      primaryVideo.clips.sort((a, b) => compareRational(a.timelineIn, b.timelineIn));
      const gaps = [];
      let cursor = zero;
      for (const clip of primaryVideo.clips) {
        if (compareRational(clip.timelineIn, cursor) > 0) {
          const gapDur = subRational(clip.timelineIn, cursor);
          if (toSeconds(gapDur) > 5e-4) {
            gaps.push({ start: cursor, end: clip.timelineIn, duration: gapDur });
          }
        }
        if (compareRational(clip.timelineOut, cursor) > 0) {
          cursor = clip.timelineOut;
        }
      }
      if (gaps.length > 0) {
        const shiftTime = (t) => {
          let shift = zero;
          for (const g of gaps) {
            if (compareRational(t, g.end) >= 0) {
              shift = addRational(shift, g.duration);
            } else if (compareRational(t, g.start) > 0) {
              shift = addRational(shift, subRational(t, g.start));
            }
          }
          const shifted = subRational(t, shift);
          return compareRational(shifted, zero) < 0 ? zero : shifted;
        };
        for (const track of working.tracks) {
          for (const clip of track.clips) {
            const origDur = subRational(clip.timelineOut, clip.timelineIn);
            if (track === primaryVideo) {
              clip.timelineIn = shiftTime(clip.timelineIn);
              clip.timelineOut = addRational(clip.timelineIn, origDur);
            } else {
              const newIn = shiftTime(clip.timelineIn);
              const newOut = shiftTime(clip.timelineOut);
              clip.timelineIn = newIn;
              clip.timelineOut = compareRational(newOut, newIn) > 0 ? newOut : addRational(newIn, origDur);
            }
          }
        }
        for (const m of working.markers) {
          m.time = shiftTime(m.time);
        }
        gapsRemovedCount = gaps.length;
        gapsRemovedSec = round35(gaps.reduce((sum, g) => sum + toSeconds(g.duration), 0));
        changes.push(`Ripple-deleted ${gapsRemovedCount} gap(s) (-${gapsRemovedSec.toFixed(2)}s total)`);
      }
    } else {
      for (const track of working.tracks) {
        track.clips.sort((a, b) => compareRational(a.timelineIn, b.timelineIn));
        let cursor = zero;
        for (const clip of track.clips) {
          if (compareRational(clip.timelineIn, cursor) > 0) {
            const gapDur = subRational(clip.timelineIn, cursor);
            gapsRemovedCount++;
            gapsRemovedSec = round35(gapsRemovedSec + toSeconds(gapDur));
            const dur = subRational(clip.timelineOut, clip.timelineIn);
            clip.timelineIn = cursor;
            clip.timelineOut = addRational(cursor, dur);
          }
          if (compareRational(clip.timelineOut, cursor) > 0) {
            cursor = clip.timelineOut;
          }
        }
      }
      if (gapsRemovedCount > 0) {
        changes.push(`Closed ${gapsRemovedCount} gap(s) (-${gapsRemovedSec.toFixed(2)}s total)`);
      }
    }
  }
  const normalized = normalizeTimelineIR(working);
  return {
    ir: normalized,
    changes,
    stats: {
      fpsBefore,
      fpsAfter: round35(frameRateToNumber(normalized.fps)),
      resolutionBefore,
      resolutionAfter: `${normalized.width}x${normalized.height}`,
      gapsRemovedCount,
      gapsRemovedSec,
      tracksBefore,
      tracksAfter: normalized.tracks.length
    }
  };
}
function concatTimelines(timelines, opts) {
  if (timelines.length === 0) {
    throw new Error("concatTimelines requires at least one timeline");
  }
  const masterFps = opts?.targetFps ? typeof opts.targetFps === "string" ? parseFrameRateString(opts.targetFps) : { ...opts.targetFps } : { ...timelines[0].fps };
  const width = timelines[0].width;
  const height = timelines[0].height;
  const gapTime = opts?.gapSec && opts.gapSec > 0 ? fromSeconds(opts.gapSec, masterFps) : zeroTime(masterFps.num);
  const addMarkers = opts?.addChapterMarkers !== false;
  const mergedAssets = [];
  const mergedMarkers = [];
  const trackMap = /* @__PURE__ */ new Map();
  const segmentOffsets = [];
  let offset = zeroTime(masterFps.num);
  for (let segIdx = 0; segIdx < timelines.length; segIdx++) {
    const rawSeg = timelines[segIdx];
    const segFpsNum = frameRateToNumber(rawSeg.fps);
    const masterFpsNum = frameRateToNumber(masterFps);
    const seg = Math.abs(segFpsNum - masterFpsNum) > 0.01 ? transformTimeline(rawSeg, { targetFps: masterFps }).ir : cloneTimelineIR(rawSeg);
    const segPrefix = `s${segIdx + 1}`;
    const assetIdRemap = /* @__PURE__ */ new Map();
    for (const asset of seg.assets) {
      const newAssetId = `${segPrefix}-${asset.id}`;
      assetIdRemap.set(asset.id, newAssetId);
      mergedAssets.push({ ...asset, id: newAssetId });
    }
    const segDuration = computeTimelineDuration(seg);
    const segEnd = addRational(offset, segDuration);
    segmentOffsets.push({
      name: seg.name,
      startSec: round35(toSeconds(offset)),
      endSec: round35(toSeconds(segEnd)),
      timecode: formatTimecode(offset, masterFps)
    });
    if (addMarkers && timelines.length > 1) {
      mergedMarkers.push({
        id: `concat-chapter-${segIdx + 1}`,
        name: `[Chapter ${segIdx + 1}] ${seg.name}`,
        note: `Concatenated segment ${segIdx + 1} (${seg.sourceFormat})`,
        time: offset,
        color: "cyan",
        origin: "user"
      });
    }
    for (const track of seg.tracks) {
      const bucketKey = `${track.kind}:${track.index}`;
      let targetTrack = trackMap.get(bucketKey);
      if (!targetTrack) {
        targetTrack = {
          id: track.id,
          name: track.name,
          kind: track.kind,
          index: track.index,
          muted: track.muted,
          clips: []
        };
        trackMap.set(bucketKey, targetTrack);
      }
      for (const clip of track.clips) {
        targetTrack.clips.push({
          ...clip,
          id: `${segPrefix}-${clip.id}`,
          assetId: clip.assetId ? assetIdRemap.get(clip.assetId) ?? clip.assetId : void 0,
          timelineIn: addRational(clip.timelineIn, offset),
          timelineOut: addRational(clip.timelineOut, offset)
        });
      }
    }
    for (const m of seg.markers) {
      mergedMarkers.push({
        ...m,
        id: `${segPrefix}-${m.id}`,
        time: addRational(m.time, offset)
      });
    }
    offset = segIdx < timelines.length - 1 ? addRational(segEnd, gapTime) : segEnd;
  }
  const kindOrder = (k) => k === "video" ? 0 : k === "overlay" ? 1 : k === "voiceover" ? 2 : k === "audio" ? 3 : k === "bgm" ? 4 : 5;
  const tracks = Array.from(trackMap.values()).sort((a, b) => {
    const d = kindOrder(a.kind) - kindOrder(b.kind);
    return d !== 0 ? d : a.index - b.index;
  });
  const combinedName = opts?.name || (timelines.length === 1 ? timelines[0].name : `${timelines[0].name}_concat_${timelines.length}`);
  const merged = normalizeTimelineIR({
    schemaVersion: "1.0",
    id: `concat-${Date.now()}`,
    name: combinedName,
    sourceFormat: timelines[0].sourceFormat,
    fps: masterFps,
    width,
    height,
    audioSampleRate: timelines[0].audioSampleRate ?? 48e3,
    assets: mergedAssets,
    tracks,
    markers: mergedMarkers
  });
  return { ir: merged, segmentOffsets };
}
var BATCH_TIMELINE_EXTS = /* @__PURE__ */ new Set([".fcpxml", ".xml", ".otio", ".edl", ".srt", ".vtt", ".ass"]);
function discoverBatchInputs(rootDir, recursive = true) {
  const absRoot = resolve4(rootDir);
  if (!existsSync5(absRoot)) {
    throw new Error(`Batch input directory does not exist: ${absRoot}`);
  }
  const found = [];
  function walk(dir) {
    const entries = readdirSync3(dir);
    if (existsSync5(join4(dir, "draft_content.json")) || existsSync5(join4(dir, "template.json"))) {
      found.push(dir);
      return;
    }
    for (const name of entries.sort()) {
      if (name.startsWith(".") || name === "node_modules" || name === "dist") continue;
      const full = join4(dir, name);
      let st;
      try {
        st = statSync4(full);
      } catch {
        continue;
      }
      if (st.isDirectory()) {
        if (existsSync5(join4(full, "draft_content.json")) || existsSync5(join4(full, "template.json"))) {
          found.push(full);
        } else if (recursive) {
          walk(full);
        }
      } else if (st.isFile()) {
        const ext = extname3(name).toLowerCase();
        if (BATCH_TIMELINE_EXTS.has(ext) || name.toLowerCase().endsWith(".shot-manifest.json")) {
          found.push(full);
        }
      }
    }
  }
  walk(absRoot);
  return found;
}
async function batchConvertDirectory(inputDir, opts) {
  const { convertTimeline: convertTimeline2, normalizeFormat: normalizeFormat2, readTimelineFile: readTimelineFile2, writeSerializedOutput: writeSerializedOutput2 } = await Promise.resolve().then(() => (init_formats(), formats_exports));
  const { lintTimeline: lintTimeline2 } = await Promise.resolve().then(() => (init_linter(), linter_exports));
  const startMs = Date.now();
  const absIn = resolve4(inputDir);
  const absOut = resolve4(opts.outDir);
  const targetFmt = normalizeFormat2(opts.to);
  const inputs = discoverBatchInputs(absIn, opts.recursive !== false);
  const extMap = {
    fcpxml: ".fcpxml",
    xmeml: ".xml",
    otio: ".otio",
    edl: ".edl",
    manifest: ".shot-manifest.json",
    srt: ".srt",
    vtt: ".vtt",
    ass: ".ass"
  };
  const items = [];
  for (const inputPath of inputs) {
    const rel = relative(absIn, inputPath) || basename10(inputPath);
    try {
      const { ir: rawIr } = readTimelineFile2(inputPath);
      const ir = opts.transform && (opts.transform.targetFps || opts.transform.aspectRatio || opts.transform.rippleGaps || opts.transform.onlyTracks?.length || opts.transform.excludeTracks?.length) ? transformTimeline(rawIr, opts.transform).ir : rawIr;
      const lint = opts.runLint ? lintTimeline2(ir) : void 0;
      const converted = convertTimeline2(ir, {
        to: targetFmt,
        relinkDir: opts.relinkDir,
        tcOffset: opts.tcOffset,
        injectDowngradeMarkers: true
      });
      const stem = basename10(inputPath, extname3(inputPath)) || "timeline";
      const safeStem = stem.replace(/\.shot-manifest$/i, "");
      const relParent = relative(absIn, resolve4(inputPath, ".."));
      const subDir = relParent && !relParent.startsWith("..") ? join4(absOut, relParent) : absOut;
      const outPath = targetFmt === "capcut" ? join4(subDir, `${safeStem}-capcut-draft`) : join4(subDir, `${safeStem}${extMap[targetFmt] ?? ".out"}`);
      const writtenFiles = await writeSerializedOutput2(converted.output, outPath);
      items.push({
        inputPath,
        relativeInput: rel,
        status: "ok",
        sourceFormat: rawIr.sourceFormat,
        targetFormat: targetFmt,
        writtenFiles,
        fidelityScore: converted.report.score,
        ...lint ? { lintErrors: lint.errorCount, lintWarnings: lint.warningCount } : {}
      });
    } catch (err) {
      items.push({
        inputPath,
        relativeInput: rel,
        status: "failed",
        targetFormat: targetFmt,
        error: err instanceof Error ? err.message : String(err)
      });
    }
  }
  return {
    inputDir: absIn,
    outputDir: absOut,
    targetFormat: targetFmt,
    total: items.length,
    succeeded: items.filter((i) => i.status === "ok").length,
    failed: items.filter((i) => i.status === "failed").length,
    durationMs: Date.now() - startMs,
    items
  };
}

// src/mcp/server.ts
import { createInterface } from "readline";

// src/mcp/protocol.ts
init_subtitles();
import { readFileSync as readFileSync3 } from "fs";
import { writeFile as writeFile2 } from "fs/promises";
import { resolve as resolve5 } from "path";
init_fidelity();
init_formats();
init_ir();
init_linter();
init_rational();
var MCP_PROTOCOL_VERSION = "2024-11-05";
var MCP_SERVER_VERSION = "0.3.0";
var CUTBRIDGE_MCP_TOOLS = [
  {
    name: "inspect_timeline",
    description: "Inspect any NLE timeline file or CapCut/Jianying draft folder (CapCut, FCPXML v1.10, Premiere xmeml, OTIO, CMX3600 EDL, shot-manifest.json v1.0, SRT/VTT/ASS). Returns tracks, clips, exact rational fps, markers, Reel Names, and Conversion Fidelity Health Report.",
    inputSchema: {
      type: "object",
      properties: {
        inputPath: {
          type: "string",
          description: "Path to a timeline file or CapCut/Jianying draft directory."
        },
        content: {
          type: "string",
          description: "Optional raw timeline content string (alternative to inputPath)."
        },
        format: {
          type: "string",
          description: "Optional explicit input format (capcut, fcpxml, xmeml, otio, edl, manifest, srt, vtt, ass)."
        },
        targetFormat: {
          type: "string",
          description: "Optional target format to audit conversion fidelity against (default: fcpxml)."
        },
        checkMediaExists: {
          type: "boolean",
          description: "Whether to verify referenced local media files exist on disk."
        }
      }
    }
  },
  {
    name: "convert_timeline",
    description: "Convert a timeline bidirectionally between CapCut/Jianying, DaVinci Resolve/FCP FCPXML v1.10, Premiere Pro xmeml v4, OpenTimelineIO (.otio), CMX 3600 EDL, shot-manifest.json v1.0, and SRT/VTT/ASS. Preserves keyframes, crops, audio fades, and synthesized DaVinci Resolve Reel Names.",
    inputSchema: {
      type: "object",
      required: ["targetFormat"],
      properties: {
        inputPath: {
          type: "string",
          description: "Path to input timeline file or CapCut/Jianying draft folder."
        },
        content: {
          type: "string",
          description: "Optional raw input timeline text (alternative to inputPath)."
        },
        sourceFormat: {
          type: "string",
          description: "Optional explicit input format."
        },
        targetFormat: {
          type: "string",
          enum: ["capcut", "jianying", "fcpxml", "xmeml", "premiere", "otio", "edl", "manifest", "srt", "vtt", "ass"],
          description: "Target NLE format."
        },
        outputPath: {
          type: "string",
          description: "Optional path to write converted file (or CapCut draft folder). When omitted, returns serialized content inline."
        },
        relinkDir: {
          type: "string",
          description: "Optional local directory to scan recursively and relink broken media paths by filename."
        },
        tcOffset: {
          type: "string",
          description: "Optional timecode offset (e.g. +01:00:00:00 or -2.5s) applied to clip source ranges."
        },
        injectDowngradeMarkers: {
          type: "boolean",
          description: "Inject named timecoded [CutBridge] downgrade markers for proprietary effects (default: true)."
        }
      }
    }
  },
  {
    name: "diff_timelines",
    description: "Run a semantic git-style diff between ANY two timelines (even across different formats, e.g. CapCut draft vs edited DaVinci Resolve FCPXML, or Agent v1 vs v2 shot-manifest.json). Detects clip additions, removals, trim shifts, speed changes, keyframes, audio fades, track moves, and subtitle text edits.",
    inputSchema: {
      type: "object",
      required: ["oldPath", "newPath"],
      properties: {
        oldPath: {
          type: "string",
          description: "Path to the base/old timeline file or CapCut draft directory."
        },
        newPath: {
          type: "string",
          description: "Path to the revised/new timeline file or CapCut draft directory."
        },
        htmlOutputPath: {
          type: "string",
          description: "Optional path to save a self-contained visual HTML Timeline Diff report."
        }
      }
    }
  },
  {
    name: "extract_subtitles",
    description: "Extract subtitle/caption tracks from any timeline (CapCut draft, FCPXML, Premiere XML, OTIO, shot-manifest.json) into clean SRT, WebVTT, or ASS (with basic styles).",
    inputSchema: {
      type: "object",
      required: ["inputPath"],
      properties: {
        inputPath: {
          type: "string",
          description: "Path to input timeline file or CapCut draft folder."
        },
        format: {
          type: "string",
          enum: ["srt", "vtt", "ass"],
          description: "Subtitle output format (default: srt)."
        },
        outputPath: {
          type: "string",
          description: "Optional output file path. When omitted, returns subtitle text inline."
        }
      }
    }
  },
  {
    name: "scan_local_drafts",
    description: "Auto-discover local macOS/Windows CapCut and Jianying (\u526A\u6620) Desktop draft folders, inspect their duration/fps/tracks, and detect whether draft_content.json is plaintext or encrypted (with template.json fallback detection).",
    inputSchema: {
      type: "object",
      properties: {
        rootDir: {
          type: "string",
          description: "Optional custom directory to scan instead of default OS CapCut/Jianying draft locations."
        }
      }
    }
  },
  {
    name: "lint_timeline",
    description: "Run the deterministic NLE pre-delivery linter on any timeline: detects 1\u20133 frame flash gaps/black frames, same-track clip overlaps, out-of-bounds source trims, mixed frame-rate mismatches, muted master tracks, offline media paths, and subtitle CPS (>25 chars/sec) or flash captions (<0.6s).",
    inputSchema: {
      type: "object",
      properties: {
        inputPath: {
          type: "string",
          description: "Path to input timeline file or CapCut draft folder."
        },
        content: {
          type: "string",
          description: "Optional raw timeline content string (alternative to inputPath)."
        },
        format: {
          type: "string",
          description: "Optional explicit input format."
        },
        checkMediaExists: {
          type: "boolean",
          description: "Verify referenced local media paths exist on disk (default: false)."
        },
        maxSubtitleCps: {
          type: "number",
          description: "Maximum subtitle characters per second threshold (default: 25)."
        },
        minSubtitleDurationSec: {
          type: "number",
          description: "Minimum subtitle duration in seconds before flagging flash caption (default: 0.6)."
        },
        maxFlashGapFrames: {
          type: "number",
          description: "Maximum video gap length in frames considered a flash black frame (default: 3)."
        }
      }
    }
  },
  {
    name: "transform_timeline",
    description: "Programmatically transform any timeline: conform frame rate (e.g. 29.97 -> 30, 24 -> 30), reframe aspect ratio (e.g. 16:9 -> 9:16 fill or letterbox), auto-ripple-delete gaps, and isolate/strip tracks (onlyTracks / excludeTracks).",
    inputSchema: {
      type: "object",
      properties: {
        inputPath: {
          type: "string",
          description: "Path to input timeline file or CapCut draft folder."
        },
        content: {
          type: "string",
          description: "Optional raw timeline content string (alternative to inputPath)."
        },
        targetFps: {
          type: "string",
          description: "Target frame rate to conform to (e.g. '30', '29.97', '24', '23.976', '60')."
        },
        aspectRatio: {
          type: "string",
          description: "Target aspect ratio or WxH (e.g. '9:16', '16:9', '1:1', '4:5', '1080x1920')."
        },
        reframeMode: {
          type: "string",
          enum: ["fill", "letterbox"],
          description: "Reframe scaling mode when aspectRatio changes (default: fill)."
        },
        rippleGaps: {
          type: "boolean",
          description: "Auto-ripple-delete gaps on the primary video spine and shift downstream tracks/markers."
        },
        onlyTracks: {
          type: "array",
          items: { type: "string" },
          description: "Keep only matching track kinds (e.g. ['video', 'subtitle'])."
        },
        excludeTracks: {
          type: "array",
          items: { type: "string" },
          description: "Remove matching track kinds (e.g. ['bgm', 'overlay'])."
        },
        targetFormat: {
          type: "string",
          description: "Optional output format (defaults to input timeline's source format)."
        },
        outputPath: {
          type: "string",
          description: "Optional path to write transformed timeline. When omitted, returns serialized content inline."
        }
      }
    }
  },
  {
    name: "concat_timelines",
    description: "Merge two or more NLE timelines end-to-end with exact rational timecode recalculation, automatic frame-rate conforming, track alignment, and optional chapter markers.",
    inputSchema: {
      type: "object",
      required: ["inputPaths"],
      properties: {
        inputPaths: {
          type: "array",
          items: { type: "string" },
          description: "Ordered array of timeline file paths or CapCut draft directories to concatenate."
        },
        name: {
          type: "string",
          description: "Optional name for the concatenated timeline."
        },
        targetFps: {
          type: "string",
          description: "Optional master frame rate to conform all segments to."
        },
        gapSec: {
          type: "number",
          description: "Optional gap duration in seconds between concatenated segments (default: 0)."
        },
        addChapterMarkers: {
          type: "boolean",
          description: "Insert chapter markers at each segment boundary (default: true)."
        },
        targetFormat: {
          type: "string",
          description: "Optional output format (defaults to first input's source format)."
        },
        outputPath: {
          type: "string",
          description: "Optional output path. When omitted, returns serialized content inline."
        }
      }
    }
  },
  {
    name: "inject_subtitles",
    description: "Inject or append SRT, WebVTT, or ASS subtitles directly into any NLE timeline (CapCut/Jianying, FCPXML v1.10, Premiere xmeml, OTIO, shot-manifest.json).",
    inputSchema: {
      type: "object",
      required: ["timelinePath"],
      properties: {
        timelinePath: {
          type: "string",
          description: "Path to the base timeline file or CapCut draft folder."
        },
        subtitlePath: {
          type: "string",
          description: "Path to an .srt, .vtt, or .ass subtitle file."
        },
        subtitleContent: {
          type: "string",
          description: "Optional raw subtitle text (alternative to subtitlePath)."
        },
        subtitleFormat: {
          type: "string",
          enum: ["srt", "vtt", "ass"],
          description: "Optional explicit subtitle format (auto-detected if omitted)."
        },
        mode: {
          type: "string",
          enum: ["replace", "append"],
          description: "Whether to replace existing subtitle tracks or append a new track (default: replace)."
        },
        targetFormat: {
          type: "string",
          description: "Optional target NLE format (defaults to base timeline's source format)."
        },
        outputPath: {
          type: "string",
          description: "Optional output file/folder path. When omitted, returns serialized timeline inline."
        }
      }
    }
  },
  {
    name: "conform_timeline",
    description: "Conform any NLE timeline's frame rate (23.976, 24, 25, 29.97, 30, 50, 59.94, 60, or rational FCPXML durations like '1001/24000s', '1001/30000s', '1001/60000s') with exact frame-grid quantization across clips, keyframes, transitions, markers, subtitles, and assets \u2014 guaranteeing zero A/V drift and returning structured drift diagnostics.",
    inputSchema: {
      type: "object",
      required: ["targetFps"],
      properties: {
        inputPath: {
          type: "string",
          description: "Path to input timeline file or CapCut/Jianying draft folder."
        },
        content: {
          type: "string",
          description: "Optional raw timeline content string (alternative to inputPath)."
        },
        sourceFormat: {
          type: "string",
          description: "Optional explicit input format."
        },
        targetFps: {
          type: "string",
          description: "Target frame rate (e.g. '24', '25', '29.97', '30', '50', '60', '23.976', '59.94', '1001/24000s')."
        },
        dropFrame: {
          type: "boolean",
          description: "Optional SMPTE drop-frame override (valid for 29.97 and 59.94 fps)."
        },
        targetFormat: {
          type: "string",
          description: "Optional output format (auto-detected from outputPath extension if omitted, else source format)."
        },
        outputPath: {
          type: "string",
          description: "Optional path to write conformed timeline. When omitted, returns serialized content inline."
        }
      }
    }
  },
  {
    name: "ripple_timeline",
    description: "Perform a frame-accurate timeline ripple edit across video, overlay, audio, voiceover, BGM, subtitle, and marker tracks. Positive deltaSec inserts a gap at atSec (cleanly splitting spanning clips by default); negative deltaSec ripple-deletes [atSec, atSec + |deltaSec|] (trimming/splitting spanning clips, dropping fully-covered clips, keeping tracks contiguous and >= 0).",
    inputSchema: {
      type: "object",
      required: ["atSec", "deltaSec"],
      properties: {
        inputPath: {
          type: "string",
          description: "Path to input timeline file or CapCut/Jianying draft folder."
        },
        content: {
          type: "string",
          description: "Optional raw timeline content string (alternative to inputPath)."
        },
        sourceFormat: {
          type: "string",
          description: "Optional explicit input format."
        },
        atSec: {
          type: "number",
          minimum: 0,
          description: "Ripple edit position in seconds (>= 0)."
        },
        deltaSec: {
          type: "number",
          description: "Signed ripple delta in seconds (> 0 inserts gap; < 0 ripple-deletes [atSec, atSec + |deltaSec|])."
        },
        spanningMode: {
          type: "string",
          enum: ["split", "extend"],
          description: "How to handle clips spanning atSec when deltaSec > 0 (default: 'split')."
        },
        tracks: {
          type: "array",
          items: {
            type: "string",
            enum: ["video", "overlay", "audio", "voiceover", "bgm", "subtitle"]
          },
          description: "Optional subset of track kinds to ripple (defaults to all tracks)."
        },
        targetFormat: {
          type: "string",
          description: "Optional output format (auto-detected from outputPath extension if omitted, else source format)."
        },
        outputPath: {
          type: "string",
          description: "Optional path to write rippled timeline. When omitted, returns serialized content inline."
        }
      }
    }
  }
];
async function executeCutBridgeTool(name, args) {
  switch (name) {
    case "inspect_timeline": {
      const inputPath = typeof args.inputPath === "string" ? args.inputPath : void 0;
      const content = typeof args.content === "string" ? args.content : void 0;
      const format = typeof args.format === "string" ? args.format : void 0;
      const targetFormat = normalizeFormat(
        typeof args.targetFormat === "string" ? args.targetFormat : "fcpxml"
      );
      const checkMediaExists = Boolean(args.checkMediaExists);
      const ir = inputPath ? readTimelineFile(inputPath, { format }).ir : content ? parseTimelineString(content, { format }) : (() => {
        throw new Error("inspect_timeline requires either inputPath or content");
      })();
      const duration = computeTimelineDuration(ir);
      const report = auditConversionFidelity(ir, targetFormat, { checkMediaExists });
      return JSON.stringify(
        {
          name: ir.name,
          sourceFormat: ir.sourceFormat,
          fps: {
            num: ir.fps.num,
            den: ir.fps.den,
            decimal: Math.round(frameRateToNumber(ir.fps) * 1e3) / 1e3,
            dropFrame: Boolean(ir.fps.dropFrame)
          },
          resolution: `${ir.width}x${ir.height}`,
          durationSec: Math.round(toSeconds(duration) * 1e3) / 1e3,
          durationTimecode: formatTimecode(duration, ir.fps),
          assetCount: ir.assets.length,
          tracks: ir.tracks.map((t) => ({
            id: t.id,
            name: t.name,
            kind: t.kind,
            clipCount: t.clips.length
          })),
          subtitleCount: getSubtitleClips(ir).length,
          markerCount: ir.markers.length,
          fidelityAudit: report
        },
        null,
        2
      );
    }
    case "convert_timeline": {
      const inputPath = typeof args.inputPath === "string" ? args.inputPath : void 0;
      const content = typeof args.content === "string" ? args.content : void 0;
      const sourceFormat = typeof args.sourceFormat === "string" ? args.sourceFormat : void 0;
      const targetFormat = typeof args.targetFormat === "string" ? args.targetFormat : void 0;
      if (!targetFormat) throw new Error("convert_timeline requires targetFormat");
      const sourceIr = inputPath ? readTimelineFile(inputPath, { format: sourceFormat }).ir : content ? parseTimelineString(content, { format: sourceFormat }) : (() => {
        throw new Error("convert_timeline requires either inputPath or content");
      })();
      const result = convertTimeline(sourceIr, {
        to: targetFormat,
        relinkDir: typeof args.relinkDir === "string" ? args.relinkDir : void 0,
        tcOffset: typeof args.tcOffset === "string" ? args.tcOffset : void 0,
        injectDowngradeMarkers: typeof args.injectDowngradeMarkers === "boolean" ? args.injectDowngradeMarkers : true
      });
      let writtenFiles;
      if (typeof args.outputPath === "string" && args.outputPath.trim()) {
        writtenFiles = await writeSerializedOutput(result.output, args.outputPath);
      }
      return JSON.stringify(
        {
          sourceFormat: sourceIr.sourceFormat,
          targetFormat: result.output.format,
          writtenFiles,
          relink: result.relink ? {
            relinkedCount: result.relink.relinkedCount,
            unresolvedPaths: result.relink.unresolvedPaths
          } : void 0,
          fidelityReport: result.report,
          ...writtenFiles ? {} : { content: result.output.content }
        },
        null,
        2
      );
    }
    case "diff_timelines": {
      const oldPath = typeof args.oldPath === "string" ? args.oldPath : "";
      const newPath = typeof args.newPath === "string" ? args.newPath : "";
      if (!oldPath || !newPath) {
        throw new Error("diff_timelines requires both oldPath and newPath");
      }
      const oldIr = readTimelineFile(oldPath).ir;
      const newIr = readTimelineFile(newPath).ir;
      const diff = diffTimelines(oldIr, newIr);
      let htmlWrittenPath;
      if (typeof args.htmlOutputPath === "string" && args.htmlOutputPath.trim()) {
        htmlWrittenPath = resolve5(args.htmlOutputPath);
        await writeFile2(htmlWrittenPath, renderDiffHtml(diff), "utf8");
      }
      return JSON.stringify(
        {
          oldSummary: diff.oldSummary,
          newSummary: diff.newSummary,
          durationDeltaSec: diff.durationDeltaSec,
          stats: diff.stats,
          changes: diff.changes,
          markerChanges: diff.markerChanges,
          ...htmlWrittenPath ? { htmlOutputPath: htmlWrittenPath } : {}
        },
        null,
        2
      );
    }
    case "extract_subtitles": {
      const inputPath = typeof args.inputPath === "string" ? args.inputPath : "";
      if (!inputPath) throw new Error("extract_subtitles requires inputPath");
      const rawFmt = typeof args.format === "string" ? args.format.toLowerCase() : "srt";
      const format = rawFmt === "vtt" ? "vtt" : rawFmt === "ass" ? "ass" : "srt";
      const ir = readTimelineFile(inputPath).ir;
      const text = format === "ass" ? serializeAss(ir) : format === "vtt" ? serializeVtt(ir) : serializeSrt(ir);
      const count = getSubtitleClips(ir).length;
      let writtenPath;
      if (typeof args.outputPath === "string" && args.outputPath.trim()) {
        writtenPath = resolve5(args.outputPath);
        await writeFile2(writtenPath, text, "utf8");
      }
      return JSON.stringify(
        {
          format,
          cueCount: count,
          ...writtenPath ? { outputPath: writtenPath } : { content: text }
        },
        null,
        2
      );
    }
    case "scan_local_drafts": {
      const rootDir = typeof args.rootDir === "string" && args.rootDir.trim() ? args.rootDir : void 0;
      const scan = scanLocalDrafts(rootDir);
      return JSON.stringify(scan, null, 2);
    }
    case "lint_timeline": {
      const inputPath = typeof args.inputPath === "string" ? args.inputPath : void 0;
      const content = typeof args.content === "string" ? args.content : void 0;
      const format = typeof args.format === "string" ? args.format : void 0;
      const ir = inputPath ? readTimelineFile(inputPath, { format }).ir : content ? parseTimelineString(content, { format }) : (() => {
        throw new Error("lint_timeline requires either inputPath or content");
      })();
      const report = lintTimeline(ir, {
        checkMediaExists: Boolean(args.checkMediaExists),
        maxSubtitleCps: typeof args.maxSubtitleCps === "number" ? args.maxSubtitleCps : void 0,
        minSubtitleDurationSec: typeof args.minSubtitleDurationSec === "number" ? args.minSubtitleDurationSec : void 0,
        maxFlashGapFrames: typeof args.maxFlashGapFrames === "number" ? args.maxFlashGapFrames : void 0
      });
      return JSON.stringify(report, null, 2);
    }
    case "transform_timeline": {
      const inputPath = typeof args.inputPath === "string" ? args.inputPath : void 0;
      const content = typeof args.content === "string" ? args.content : void 0;
      const sourceIr = inputPath ? readTimelineFile(inputPath).ir : content ? parseTimelineString(content) : (() => {
        throw new Error("transform_timeline requires either inputPath or content");
      })();
      const transformed = transformTimeline(sourceIr, {
        targetFps: typeof args.targetFps === "string" ? args.targetFps : void 0,
        aspectRatio: typeof args.aspectRatio === "string" ? args.aspectRatio : void 0,
        reframeMode: args.reframeMode === "letterbox" ? "letterbox" : "fill",
        rippleGaps: Boolean(args.rippleGaps),
        onlyTracks: Array.isArray(args.onlyTracks) ? args.onlyTracks.filter((x) => typeof x === "string") : void 0,
        excludeTracks: Array.isArray(args.excludeTracks) ? args.excludeTracks.filter((x) => typeof x === "string") : void 0
      });
      const targetFormat = normalizeFormat(
        typeof args.targetFormat === "string" ? args.targetFormat : sourceIr.sourceFormat
      );
      const output = serializeTimeline(transformed.ir, targetFormat);
      let writtenFiles;
      if (typeof args.outputPath === "string" && args.outputPath.trim()) {
        writtenFiles = await writeSerializedOutput(output, args.outputPath);
      }
      return JSON.stringify(
        {
          targetFormat,
          changes: transformed.changes,
          stats: transformed.stats,
          writtenFiles,
          ...writtenFiles ? {} : { content: output.content }
        },
        null,
        2
      );
    }
    case "concat_timelines": {
      const inputPaths = Array.isArray(args.inputPaths) ? args.inputPaths.filter((x) => typeof x === "string" && x.trim().length > 0) : [];
      if (inputPaths.length < 2) {
        throw new Error("concat_timelines requires inputPaths with at least 2 timeline paths");
      }
      const timelines = inputPaths.map((p) => readTimelineFile(p).ir);
      const merged = concatTimelines(timelines, {
        name: typeof args.name === "string" ? args.name : void 0,
        targetFps: typeof args.targetFps === "string" ? args.targetFps : void 0,
        gapSec: typeof args.gapSec === "number" ? args.gapSec : 0,
        addChapterMarkers: typeof args.addChapterMarkers === "boolean" ? args.addChapterMarkers : true
      });
      const targetFormat = normalizeFormat(
        typeof args.targetFormat === "string" ? args.targetFormat : timelines[0].sourceFormat
      );
      const output = serializeTimeline(merged.ir, targetFormat);
      let writtenFiles;
      if (typeof args.outputPath === "string" && args.outputPath.trim()) {
        writtenFiles = await writeSerializedOutput(output, args.outputPath);
      }
      const dur = computeTimelineDuration(merged.ir);
      return JSON.stringify(
        {
          name: merged.ir.name,
          targetFormat,
          totalDurationSec: Math.round(toSeconds(dur) * 1e3) / 1e3,
          totalTimecode: formatTimecode(dur, merged.ir.fps),
          segmentOffsets: merged.segmentOffsets,
          writtenFiles,
          ...writtenFiles ? {} : { content: output.content }
        },
        null,
        2
      );
    }
    case "inject_subtitles": {
      const timelinePath = typeof args.timelinePath === "string" ? args.timelinePath : "";
      if (!timelinePath) throw new Error("inject_subtitles requires timelinePath");
      const subtitlePath = typeof args.subtitlePath === "string" ? args.subtitlePath : void 0;
      const subtitleContent = subtitlePath ? readFileSync3(resolve5(subtitlePath), "utf8") : typeof args.subtitleContent === "string" ? args.subtitleContent : "";
      if (!subtitleContent.trim()) {
        throw new Error("inject_subtitles requires either subtitlePath or subtitleContent");
      }
      const baseIr = readTimelineFile(timelinePath).ir;
      const subFmt = args.subtitleFormat === "ass" || args.subtitleFormat === "vtt" || args.subtitleFormat === "srt" ? args.subtitleFormat : detectSubtitleFormat(subtitleContent, subtitlePath);
      const mode = args.mode === "append" ? "append" : "replace";
      const updatedIr = injectSubtitles(baseIr, subtitleContent, subFmt, mode);
      const targetFormat = normalizeFormat(
        typeof args.targetFormat === "string" ? args.targetFormat : baseIr.sourceFormat
      );
      const output = serializeTimeline(updatedIr, targetFormat);
      let writtenFiles;
      if (typeof args.outputPath === "string" && args.outputPath.trim()) {
        writtenFiles = await writeSerializedOutput(output, args.outputPath);
      }
      return JSON.stringify(
        {
          subtitleFormat: subFmt,
          mode,
          injectedCueCount: getSubtitleClips(updatedIr).length,
          targetFormat,
          writtenFiles,
          ...writtenFiles ? {} : { content: output.content }
        },
        null,
        2
      );
    }
    case "conform_timeline": {
      const inputPath = typeof args.inputPath === "string" ? args.inputPath : void 0;
      const content = typeof args.content === "string" ? args.content : void 0;
      const sourceFormat = typeof args.sourceFormat === "string" ? args.sourceFormat : void 0;
      const rawTargetFps = typeof args.targetFps === "string" ? args.targetFps.trim() : typeof args.targetFps === "number" && Number.isFinite(args.targetFps) ? String(args.targetFps) : "";
      if (!rawTargetFps) {
        throw new Error("conform_timeline requires targetFps (e.g. '24', '25', '29.97', '30', '50', '60', '1001/24000s')");
      }
      const sourceIr = inputPath ? readTimelineFile(inputPath, { format: sourceFormat }).ir : content ? parseTimelineString(content, { format: sourceFormat }) : (() => {
        throw new Error("conform_timeline requires either inputPath or content");
      })();
      const dropFrame = typeof args.dropFrame === "boolean" ? args.dropFrame : void 0;
      const conformed = conformTimeline(sourceIr, { targetFps: rawTargetFps, dropFrame });
      const outPath = typeof args.outputPath === "string" && args.outputPath.trim() ? args.outputPath : void 0;
      const targetFormat = normalizeFormat(
        typeof args.targetFormat === "string" ? args.targetFormat : inferFormatFromOutputPath(outPath) ?? sourceIr.sourceFormat
      );
      const output = serializeTimeline(conformed.ir, targetFormat);
      let writtenFiles;
      if (outPath) {
        writtenFiles = await writeSerializedOutput(output, outPath);
      }
      return JSON.stringify(
        {
          sourceFormat: sourceIr.sourceFormat,
          targetFormat,
          sourceFps: {
            num: conformed.sourceFps.num,
            den: conformed.sourceFps.den,
            decimal: Math.round(frameRateToNumber(conformed.sourceFps) * 1e3) / 1e3,
            frameDuration: conformed.sourceFrameDuration,
            dropFrame: Boolean(conformed.sourceFps.dropFrame)
          },
          targetFps: {
            num: conformed.targetFps.num,
            den: conformed.targetFps.den,
            decimal: Math.round(frameRateToNumber(conformed.targetFps) * 1e3) / 1e3,
            frameDuration: conformed.targetFrameDuration,
            dropFrame: Boolean(conformed.targetFps.dropFrame)
          },
          diagnostics: conformed.diagnostics,
          writtenFiles,
          ...writtenFiles ? {} : { content: output.content }
        },
        null,
        2
      );
    }
    case "ripple_timeline": {
      const inputPath = typeof args.inputPath === "string" ? args.inputPath : void 0;
      const content = typeof args.content === "string" ? args.content : void 0;
      const sourceFormat = typeof args.sourceFormat === "string" ? args.sourceFormat : void 0;
      const atSec = typeof args.atSec === "number" ? args.atSec : Number.NaN;
      const deltaSec = typeof args.deltaSec === "number" ? args.deltaSec : Number.NaN;
      if (!Number.isFinite(atSec) || atSec < 0) {
        throw new Error("ripple_timeline requires finite numeric atSec >= 0");
      }
      if (!Number.isFinite(deltaSec)) {
        throw new Error("ripple_timeline requires finite numeric deltaSec");
      }
      const spanningMode = args.spanningMode === void 0 || args.spanningMode === "split" ? "split" : args.spanningMode === "extend" ? "extend" : (() => {
        throw new Error(`Invalid spanningMode "${String(args.spanningMode)}". Expected "split" or "extend".`);
      })();
      const allowedKinds = /* @__PURE__ */ new Set(["video", "overlay", "audio", "voiceover", "bgm", "subtitle"]);
      let tracks;
      if (args.tracks !== void 0) {
        if (!Array.isArray(args.tracks)) {
          throw new Error("ripple_timeline tracks must be an array of track kinds");
        }
        const parsedTracks = [];
        for (const item of args.tracks) {
          if (typeof item !== "string" || !allowedKinds.has(item)) {
            throw new Error(`Invalid track kind "${String(item)}". Expected one of: video, overlay, audio, voiceover, bgm, subtitle.`);
          }
          parsedTracks.push(item);
        }
        tracks = parsedTracks;
      }
      const sourceIr = inputPath ? readTimelineFile(inputPath, { format: sourceFormat }).ir : content ? parseTimelineString(content, { format: sourceFormat }) : (() => {
        throw new Error("ripple_timeline requires either inputPath or content");
      })();
      const rippled = rippleTimeline(sourceIr, {
        atSec,
        deltaSec,
        spanningMode,
        tracks
      });
      const outPath = typeof args.outputPath === "string" && args.outputPath.trim() ? args.outputPath : void 0;
      const targetFormat = normalizeFormat(
        typeof args.targetFormat === "string" ? args.targetFormat : inferFormatFromOutputPath(outPath) ?? sourceIr.sourceFormat
      );
      const output = serializeTimeline(rippled.ir, targetFormat);
      let writtenFiles;
      if (outPath) {
        writtenFiles = await writeSerializedOutput(output, outPath);
      }
      return JSON.stringify(
        {
          sourceFormat: sourceIr.sourceFormat,
          targetFormat,
          stats: rippled.stats,
          writtenFiles,
          ...writtenFiles ? {} : { content: output.content }
        },
        null,
        2
      );
    }
    default:
      throw new Error(`Unknown MCP tool: ${name}`);
  }
}
async function handleMcpMessage(msg, executor = executeCutBridgeTool) {
  const id = msg.id ?? null;
  const method = msg.method ?? "";
  if (method.startsWith("notifications/") && msg.id === void 0) {
    return null;
  }
  switch (method) {
    case "initialize":
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: MCP_PROTOCOL_VERSION,
          capabilities: { tools: {} },
          serverInfo: {
            name: "cutbridge",
            version: MCP_SERVER_VERSION
          }
        }
      };
    case "ping":
      return { jsonrpc: "2.0", id, result: {} };
    case "tools/list":
      return {
        jsonrpc: "2.0",
        id,
        result: { tools: CUTBRIDGE_MCP_TOOLS }
      };
    case "tools/call": {
      const params = msg.params ?? {};
      const toolName = typeof params.name === "string" ? params.name : "";
      const toolArgs = params.arguments && typeof params.arguments === "object" ? params.arguments : {};
      try {
        const text = await executor(toolName, toolArgs);
        return {
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text }],
            isError: false
          }
        };
      } catch (err) {
        return {
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: `Error: ${err instanceof Error ? err.message : String(err)}`
              }
            ],
            isError: true
          }
        };
      }
    }
    default:
      if (msg.id === void 0) return null;
      return {
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Method not found: ${method}` }
      };
  }
}

// src/mcp/server.ts
function startMcpStdioServer() {
  const rl = createInterface({
    input: process.stdin,
    crlfDelay: Infinity
  });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      process.stdout.write(
        `${JSON.stringify({
          jsonrpc: "2.0",
          id: null,
          error: { code: -32700, message: "Parse error" }
        })}
`
      );
      return;
    }
    const response = await handleMcpMessage(parsed);
    if (response) {
      process.stdout.write(`${JSON.stringify(response)}
`);
    }
  });
}

// src/ui/server.ts
import { existsSync as existsSync6, readFileSync as readFileSync4 } from "fs";
import { createServer } from "http";
import { dirname as dirname2, join as join5, resolve as resolve6 } from "path";
import { fileURLToPath } from "url";
init_fidelity();
init_formats();
init_ir();
init_linter();
init_rational();
function readJsonBody(req) {
  return new Promise((resolvePromise, reject) => {
    const chunks = [];
    let total = 0;
    const MAX_BYTES = 25 * 1024 * 1024;
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > MAX_BYTES) {
        reject(new Error("Request payload exceeds 25 MB limit"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const text = Buffer.concat(chunks).toString("utf8");
        resolvePromise(text ? JSON.parse(text) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}
function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(body);
}
function serializeIrForUi(ir, targetFormat = "fcpxml") {
  const fmt = normalizeFormat(targetFormat);
  const report = auditConversionFidelity(ir, fmt);
  const lintReport = lintTimeline(ir);
  const dur = computeTimelineDuration(ir);
  const fpsDec = Math.round(frameRateToNumber(ir.fps) * 1e3) / 1e3;
  return {
    summary: {
      name: ir.name,
      sourceFormat: ir.sourceFormat,
      fps: fpsDec,
      fpsRational: `${ir.fps.num}/${ir.fps.den}`,
      dropFrame: Boolean(ir.fps.dropFrame),
      width: ir.width,
      height: ir.height,
      durationSec: Math.round(toSeconds(dur) * 1e3) / 1e3,
      durationTimecode: formatTimecode(dur, ir.fps),
      assetCount: ir.assets.length,
      subtitleCount: getSubtitleClips(ir).length,
      markerCount: ir.markers.length
    },
    tracks: ir.tracks.map((t) => ({
      id: t.id,
      name: t.name,
      kind: t.kind,
      index: t.index,
      muted: Boolean(t.muted),
      clips: t.clips.map((c) => ({
        id: c.id,
        name: c.name,
        reelName: c.reelName ?? "",
        sourcePath: c.sourcePath ?? "",
        startSec: Math.round(toSeconds(c.timelineIn) * 1e3) / 1e3,
        endSec: Math.round(toSeconds(c.timelineOut) * 1e3) / 1e3,
        sourceInSec: Math.round(toSeconds(c.sourceIn) * 1e3) / 1e3,
        sourceOutSec: Math.round(toSeconds(c.sourceOut) * 1e3) / 1e3,
        timecodeIn: formatTimecode(c.timelineIn, ir.fps),
        timecodeOut: formatTimecode(c.timelineOut, ir.fps),
        speed: c.speed,
        volumeDb: c.volumeDb,
        opacity: c.opacity,
        enabled: c.enabled,
        transform: c.transform,
        crop: isNonIdentityCrop(c.crop) ? c.crop : void 0,
        keyframeCount: countClipKeyframes(c.keyframes),
        hasFade: hasAudioFade(c.audioFade),
        fadeInSec: c.audioFade?.fadeIn ? Math.round(toSeconds(c.audioFade.fadeIn) * 1e3) / 1e3 : 0,
        fadeOutSec: c.audioFade?.fadeOut ? Math.round(toSeconds(c.audioFade.fadeOut) * 1e3) / 1e3 : 0,
        text: c.text,
        speaker: c.textStyle?.speaker ?? "",
        effects: c.effects ?? []
      }))
    })),
    markers: [
      ...ir.markers.map((m) => ({
        id: m.id,
        name: m.name,
        note: m.note,
        timeSec: Math.round(toSeconds(m.time) * 1e3) / 1e3,
        timecode: formatTimecode(m.time, ir.fps),
        color: m.color,
        origin: m.origin ?? "user"
      })),
      ...report.generatedMarkers.map((m) => ({
        id: m.id,
        name: m.name,
        note: m.note,
        timeSec: Math.round(toSeconds(m.time) * 1e3) / 1e3,
        timecode: formatTimecode(m.time, ir.fps),
        color: m.color,
        origin: "cutbridge-downgrade"
      }))
    ],
    report,
    lintReport
  };
}
function findBundledExamplesDir() {
  const here = dirname2(fileURLToPath(import.meta.url));
  const candidates = [
    resolve6(process.cwd(), "examples"),
    resolve6(here, "..", "..", "examples"),
    resolve6(here, "..", "examples")
  ];
  for (const dir of candidates) {
    if (existsSync6(join5(dir, "sample-capcut-draft", "draft_content.json"))) {
      return dir;
    }
  }
  return null;
}
var BRAND_MARK_SVG = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <rect x="2.25" y="5.25" width="7.25" height="5" rx="1" stroke="currentColor" stroke-width="1.75"/>
  <rect x="14.5" y="5.25" width="7.25" height="5" rx="1" stroke="currentColor" stroke-width="1.75"/>
  <rect x="2.25" y="13.75" width="7.25" height="5" rx="1" stroke="currentColor" stroke-width="1.75" stroke-opacity="0.5"/>
  <rect x="14.5" y="13.75" width="7.25" height="5" rx="1" stroke="currentColor" stroke-width="1.75" stroke-opacity="0.5"/>
  <line x1="12" y1="2.5" x2="12" y2="21.5" stroke="#F97316" stroke-width="1.75" stroke-linecap="round"/>
  <circle cx="12" cy="3.25" r="1.4" fill="#F97316"/>
</svg>`;
function buildUiHtml(initialPayload) {
  const safeInit = JSON.stringify(initialPayload ?? null).replace(/<\//g, "<\\/");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>CutBridge Studio \u2014 Cinema Grading Suite Timeline Inspector</title>
<style>
  :root {
    --bg: #09090B;
    --well: #101013;
    --panel: #16161A;
    --panel-2: #1C1C22;
    --lane: #0B0B0E;
    --border: #232329;
    --border-soft: #1B1B21;
    --ink: #FAFAFA;
    --ink-2: #D4D4D8;
    --muted: #82828B;
    --accent: #F97316;
    --green: #3A9E78;
    --amber: #D9822B;
    --red: #D95353;
    --steel: #60A5FA;
    --stone: #C8B89E;
    --pine: #3A9370;
    --sub-amber: #C97A2B;
    --mono: ui-monospace, "SF Mono", SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    --sans: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: var(--bg);
    color: var(--ink);
    font-family: var(--sans);
    -webkit-font-smoothing: antialiased;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 22px;
    height: 52px;
    background: var(--well);
    border-bottom: 1px solid var(--border);
    gap: 14px;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    color: var(--ink);
  }
  .brand-title {
    font-size: 14px;
    font-weight: 650;
    letter-spacing: -0.02em;
    display: flex;
    align-items: center;
    gap: 9px;
  }
  .brand-sep { color: #32323B; }
  .brand-sub {
    font-family: var(--mono);
    font-size: 10.5px;
    color: var(--muted);
    letter-spacing: 0.04em;
  }
  .tabs {
    display: flex;
    height: 52px;
    gap: 2px;
  }
  .tab {
    background: transparent;
    color: var(--muted);
    border: none;
    border-bottom: 2px solid transparent;
    padding: 0 14px;
    font-size: 12.5px;
    font-weight: 550;
    cursor: pointer;
    letter-spacing: -0.01em;
    display: flex;
    align-items: center;
    gap: 6px;
    transition: color 0.12s ease;
  }
  .tab:hover { color: var(--ink); }
  .tab.active {
    color: var(--ink);
    border-bottom-color: var(--accent);
  }
  .tab-count {
    font-family: var(--mono);
    font-size: 10px;
    padding: 1px 5px;
    border-radius: 3px;
    background: var(--panel);
    border: 1px solid var(--border);
    color: var(--ink-2);
  }
  .actions { display: flex; gap: 8px; align-items: center; }
  .btn {
    background: transparent;
    color: var(--ink);
    border: 1px solid var(--border);
    border-radius: 5px;
    padding: 6px 11px;
    font-size: 11.5px;
    font-weight: 550;
    cursor: pointer;
    letter-spacing: -0.01em;
    transition: background 0.1s ease, border-color 0.1s ease;
  }
  .btn:hover { background: var(--panel-2); border-color: #363640; }
  .btn.primary {
    background: #FAFAFA;
    color: #09090B;
    border-color: #FAFAFA;
    font-weight: 600;
  }
  .btn.primary:hover { background: #E4E4E7; border-color: #E4E4E7; }
  .btn.sm { padding: 3px 8px; font-size: 11px; font-family: var(--mono); }
  .btn.active-toggle {
    border-color: rgba(249, 115, 22, 0.55);
    background: rgba(249, 115, 22, 0.12);
    color: #FDBA74;
  }

  main {
    flex: 1;
    padding: 16px 22px 24px;
    max-width: 1460px;
    width: 100%;
    margin: 0 auto;
  }

  /* Shared 1px hairline KPI strip */
  .kpi-strip {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 1px;
    background: var(--border);
    border: 1px solid var(--border);
    border-radius: 7px;
    overflow: hidden;
    margin-bottom: 14px;
  }
  .kpi-cell {
    background: var(--panel);
    padding: 9px 13px;
  }
  .kpi-k {
    font-family: var(--mono);
    font-size: 9.5px;
    text-transform: uppercase;
    letter-spacing: 0.09em;
    color: var(--muted);
  }
  .kpi-v {
    margin-top: 3px;
    font-family: var(--mono);
    font-variant-numeric: tabular-nums;
    font-size: 13px;
    font-weight: 600;
    color: var(--ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .kpi-v .dim { color: var(--muted); font-weight: 400; }

  .workspace-grid {
    display: grid;
    grid-template-columns: 1fr 358px;
    gap: 14px;
    align-items: start;
  }
  .col-left { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
  .col-right { display: flex; flex-direction: column; gap: 14px; }
  .sub-grid { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 14px; }

  .card {
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: 7px;
    overflow: hidden;
    position: relative;
  }
  .card-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 9px 14px;
    background: var(--well);
    border-bottom: 1px solid var(--border);
    gap: 10px;
    flex-wrap: wrap;
  }
  .card-head h2 {
    margin: 0;
    font-family: var(--mono);
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink-2);
  }

  /* Transport + Zoom + Lint Overlay Bar */
  .studio-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 7px 14px;
    background: #0D0D10;
    border-bottom: 1px solid var(--border-soft);
    flex-wrap: wrap;
  }
  .tc-readout {
    display: flex;
    align-items: center;
    gap: 9px;
    font-family: var(--mono);
    font-variant-numeric: tabular-nums;
  }
  .tc-badge {
    font-size: 13px;
    font-weight: 700;
    color: var(--accent);
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: 4px;
    padding: 3px 9px;
    letter-spacing: 0.04em;
  }
  .tc-sub {
    font-size: 11px;
    color: var(--muted);
  }
  .zoom-controls {
    display: flex;
    align-items: center;
    gap: 6px;
    font-family: var(--mono);
    font-size: 11px;
    color: var(--muted);
  }
  .zoom-slider {
    width: 96px;
    accent-color: var(--accent);
    cursor: pointer;
  }
  .zoom-val {
    min-width: 38px;
    text-align: right;
    color: var(--ink-2);
    font-variant-numeric: tabular-nums;
  }

  .drop-strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 6px 14px;
    background: #0B0B0E;
    border-bottom: 1px solid var(--border-soft);
    font-size: 11px;
    color: var(--muted);
  }
  .drop-strip strong { color: var(--ink-2); font-weight: 550; }
  .drop-strip.dragover { background: rgba(249, 115, 22, 0.12); color: var(--ink); }

  /* Zoomable Timeline Well with Sticky Track Headers & Draggable Playhead */
  .timeline-well {
    background: var(--well);
    overflow-x: auto;
    position: relative;
  }
  .timeline-canvas {
    padding: 12px 14px 14px;
    min-width: 100%;
    position: relative;
  }
  .timeline-grid-row {
    display: flex;
    align-items: center;
  }
  .track-header-col {
    width: 184px;
    flex-shrink: 0;
    padding-right: 10px;
    position: sticky;
    left: 0;
    z-index: 6;
    background: var(--well);
  }
  .timeline-lanes-col {
    flex: 1;
    position: relative;
    min-width: 0;
  }

  .ruler-wrap {
    position: relative;
    height: 30px;
    border-bottom: 1px solid var(--border);
    margin-bottom: 8px;
    cursor: ew-resize;
    user-select: none;
  }
  .tick {
    position: absolute;
    bottom: 4px;
    transform: translateX(-50%);
    font-family: var(--mono);
    font-variant-numeric: tabular-nums;
    font-size: 9.5px;
    color: var(--muted);
    pointer-events: none;
  }
  .tick.tick-first { transform: translateX(0); }
  .tick.tick-last { transform: translateX(-100%); }
  .tick::after {
    content: "";
    position: absolute;
    left: 50%;
    bottom: -4px;
    width: 1px;
    height: 4px;
    background: #32323B;
  }
  .tick.tick-first::after { left: 1px; }
  .tick.tick-last::after { left: auto; right: 1px; }
  .marker-pin {
    position: absolute;
    top: 2px;
    width: 7px;
    height: 7px;
    transform: translateX(-50%) rotate(45deg);
    border-radius: 1px;
    cursor: pointer;
    z-index: 5;
  }
  .marker-pin.yellow, .marker-pin.orange { background: var(--accent); }
  .marker-pin.cyan, .marker-pin.blue { background: var(--steel); }
  .marker-pin.green { background: var(--green); }
  .marker-pin.red { background: var(--red); }

  /* Playhead Scrubber Blade */
  .playhead-line {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 1.5px;
    background: var(--accent);
    z-index: 8;
    pointer-events: none;
  }
  .playhead-head {
    position: absolute;
    top: -1px;
    left: -5.5px;
    width: 12px;
    height: 11px;
    background: var(--accent);
    clip-path: polygon(0 0, 100% 0, 100% 58%, 50% 100%, 0 58%);
    cursor: ew-resize;
    pointer-events: auto;
  }

  .track-row {
    display: flex;
    align-items: center;
    margin-bottom: 6px;
    transition: opacity 0.12s ease;
  }
  .track-row.track-dimmed { opacity: 0.36; }
  .track-row.track-hidden .lane-clips { display: none; }

  .track-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 5px;
    font-size: 11px;
    font-family: var(--mono);
    color: var(--ink-2);
    height: 36px;
  }
  .track-name-group {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    overflow: hidden;
  }
  .track-code {
    font-size: 9px;
    font-weight: 650;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    padding: 2px 4px;
    border-radius: 3px;
    border: 1px solid var(--border);
    background: var(--panel);
    flex-shrink: 0;
  }
  .track-code.video { color: #93C5FD; border-color: #27374D; }
  .track-code.overlay { color: #D6C8B0; border-color: #3F3931; }
  .track-code.voiceover, .track-code.audio, .track-code.bgm { color: #6EC4A3; border-color: #1F3D33; }
  .track-code.subtitle { color: #E5A76B; border-color: #46311E; }

  .track-toggles {
    display: flex;
    gap: 2px;
    flex-shrink: 0;
  }
  .trk-btn {
    width: 19px;
    height: 19px;
    padding: 0;
    border: 1px solid var(--border);
    background: var(--panel);
    color: var(--muted);
    border-radius: 3px;
    font-family: var(--mono);
    font-size: 9.5px;
    font-weight: 650;
    cursor: pointer;
    display: grid;
    place-items: center;
    transition: background 0.1s ease, color 0.1s ease;
  }
  .trk-btn:hover { color: var(--ink); border-color: #3A3A44; }
  .trk-btn.m-on { background: rgba(217, 83, 83, 0.22); color: #FCA5A5; border-color: rgba(217, 83, 83, 0.55); }
  .trk-btn.s-on { background: rgba(249, 115, 22, 0.22); color: #FDBA74; border-color: rgba(249, 115, 22, 0.6); }
  .trk-btn.v-off { background: #141418; color: #52525B; border-color: #222228; }

  .lane {
    height: 36px;
    background: var(--lane);
    border: 1px solid var(--border-soft);
    border-radius: 4px;
    position: relative;
    overflow: hidden;
  }
  .lane-clips { position: absolute; inset: 0; }

  /* Desaturated cinema NLE clip blocks: dark tinted body + 1px border + crisp 2px color-coded top strip */
  .clip {
    position: absolute;
    top: 2px;
    bottom: 2px;
    border-radius: 3px;
    padding: 0 7px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 4px;
    font-size: 11px;
    font-weight: 500;
    cursor: pointer;
    overflow: hidden;
    white-space: nowrap;
    color: #F4F4F5;
    transition: filter 0.1s ease;
  }
  .clip:hover { filter: brightness(1.15); }
  .clip.selected { outline: 1.5px solid #FAFAFA; outline-offset: -1px; z-index: 4; }
  .clip.under-playhead { filter: brightness(1.1); }
  .clip.video {
    background: #161C26;
    border: 1px solid #293548;
    border-top: 2px solid var(--steel);
  }
  .clip.overlay {
    background: #1E1C19;
    border: 1px solid #39342D;
    border-top: 2px solid var(--stone);
  }
  .clip.voiceover, .clip.audio, .clip.bgm {
    background: #111E1A;
    border: 1px solid #213D33;
    border-top: 2px solid var(--pine);
  }
  .clip.subtitle {
    background: #201A13;
    border: 1px solid #3D2E1E;
    border-top: 2px solid var(--sub-amber);
  }
  .clip.has-lint-warn { box-shadow: inset 0 0 0 1px rgba(249, 115, 22, 0.75); }
  .clip.has-lint-err { box-shadow: inset 0 0 0 1px rgba(217, 83, 83, 0.9); }

  .lint-band {
    position: absolute;
    top: 0;
    bottom: 0;
    z-index: 5;
    pointer-events: auto;
    cursor: pointer;
    min-width: 4px;
  }
  .lint-band.warning {
    background: rgba(249, 115, 22, 0.28);
    border-left: 1px solid rgba(249, 115, 22, 0.85);
    border-right: 1px solid rgba(249, 115, 22, 0.85);
  }
  .lint-band.error {
    background: rgba(217, 83, 83, 0.34);
    border-left: 1px solid rgba(217, 83, 83, 0.95);
    border-right: 1px solid rgba(217, 83, 83, 0.95);
  }

  .chip {
    font-family: var(--mono);
    font-variant-numeric: tabular-nums;
    font-size: 9px;
    padding: 1px 4px;
    border-radius: 2px;
    background: rgba(9, 9, 11, 0.65);
    color: #D4D4D8;
    flex-shrink: 0;
  }
  .chip.fx {
    background: rgba(249, 115, 22, 0.2);
    border: 1px solid rgba(249, 115, 22, 0.55);
    color: #FDBA74;
    font-weight: 600;
  }
  .chip.lint-dot {
    background: rgba(217, 83, 83, 0.25);
    border: 1px solid rgba(217, 83, 83, 0.65);
    color: #FCA5A5;
    font-weight: 700;
  }

  .marker-strip {
    padding: 11px 14px 12px;
    background: var(--well);
    border-top: 1px solid var(--border);
  }
  .marker-head {
    font-family: var(--mono);
    font-size: 10px;
    letter-spacing: 0.08em;
    color: var(--muted);
    text-transform: uppercase;
    margin-bottom: 6px;
  }
  .marker-row {
    display: grid;
    grid-template-columns: 84px minmax(215px, max-content) 1fr;
    gap: 10px;
    align-items: baseline;
    padding: 5px 0;
    border-bottom: 1px solid var(--border-soft);
    font-size: 11.5px;
    cursor: pointer;
  }
  .marker-row:hover { background: rgba(255,255,255,0.02); }
  .marker-row:last-child { border-bottom: none; }
  .marker-tc {
    font-family: var(--mono);
    font-variant-numeric: tabular-nums;
    font-size: 11px;
    color: var(--accent);
  }
  .marker-title { color: var(--ink); font-weight: 550; white-space: nowrap; }
  .marker-note { color: var(--muted); font-size: 11px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

  .inspector-body { padding: 13px 14px; font-size: 12px; }
  .detail-kv {
    display: grid;
    grid-template-columns: 88px 1fr;
    gap: 6px 10px;
    font-family: var(--mono);
    font-variant-numeric: tabular-nums;
    font-size: 11px;
  }
  .detail-kv .k { color: var(--muted); }
  .detail-kv .v { color: var(--ink); word-break: break-all; }

  /* Right Sidebar Tabs: Fidelity Doctor / Pre-Delivery Lint */
  .side-tabs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1px;
    background: var(--border);
    border-bottom: 1px solid var(--border);
  }
  .side-tab {
    background: var(--well);
    color: var(--muted);
    border: none;
    padding: 9px 10px;
    font-family: var(--mono);
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    cursor: pointer;
  }
  .side-tab.active {
    background: var(--panel);
    color: var(--ink);
    box-shadow: inset 0 -2px 0 var(--accent);
  }

  .score-box {
    display: flex;
    align-items: center;
    gap: 13px;
    padding: 11px 12px;
    background: var(--well);
    border: 1px solid var(--border);
    border-radius: 6px;
    margin-bottom: 11px;
  }
  .score-svg { width: 50px; height: 50px; flex-shrink: 0; }
  .audit-list {
    border: 1px solid var(--border);
    border-radius: 6px;
    overflow: hidden;
    background: var(--well);
  }
  .audit-item {
    display: grid;
    grid-template-columns: 10px 1fr;
    gap: 9px;
    align-items: start;
    padding: 8px 11px;
    border-bottom: 1px solid var(--border-soft);
  }
  .audit-item:last-child { border-bottom: none; }
  .audit-item.clickable { cursor: pointer; }
  .audit-item.clickable:hover { background: var(--panel-2); }
  .audit-dot { width: 7px; height: 7px; border-radius: 50%; margin-top: 5px; }
  .audit-dot.green { background: var(--green); }
  .audit-dot.yellow, .audit-dot.warning { background: var(--accent); }
  .audit-dot.red, .audit-dot.error { background: var(--red); }
  .audit-ft { font-size: 11.5px; font-weight: 600; color: var(--ink); }
  .audit-msg { font-size: 11px; color: var(--muted); margin-top: 2px; line-height: 1.4; }

  .export-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1px;
    background: var(--border);
    border: 1px solid var(--border);
    border-radius: 6px;
    overflow: hidden;
    margin-top: 9px;
  }
  .export-btn {
    background: var(--well);
    border: none;
    color: var(--ink);
    padding: 8px 10px;
    font-size: 11px;
    font-weight: 550;
    cursor: pointer;
    text-align: left;
    display: flex;
    justify-content: space-between;
    align-items: center;
    transition: background 0.1s ease;
  }
  .export-btn:hover { background: var(--panel-2); }
  .export-btn span {
    font-family: var(--mono);
    font-size: 10px;
    color: var(--muted);
  }
  .export-btn:hover span { color: var(--accent); }

  /* Editable Subtitle Table View */
  .sub-table-wrap { overflow-x: auto; }
  .sub-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
  }
  .sub-table th {
    text-align: left;
    padding: 9px 12px;
    background: var(--well);
    border-bottom: 1px solid var(--border);
    font-family: var(--mono);
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--muted);
  }
  .sub-table td {
    padding: 7px 12px;
    border-bottom: 1px solid var(--border-soft);
    vertical-align: middle;
  }
  .sub-input {
    width: 100%;
    background: var(--well);
    color: var(--ink);
    border: 1px solid var(--border);
    border-radius: 4px;
    padding: 6px 9px;
    font-family: var(--sans);
    font-size: 12px;
  }
  .sub-input:focus { outline: none; border-color: var(--accent); }
  .sub-num {
    width: 76px;
    background: var(--well);
    color: var(--ink);
    border: 1px solid var(--border);
    border-radius: 4px;
    padding: 5px 7px;
    font-family: var(--mono);
    font-variant-numeric: tabular-nums;
    font-size: 11px;
  }
  .cps-pill {
    font-family: var(--mono);
    font-variant-numeric: tabular-nums;
    font-size: 10.5px;
    font-weight: 600;
    padding: 2px 6px;
    border-radius: 3px;
    border: 1px solid var(--border);
    display: inline-block;
  }
  .cps-pill.ok { color: var(--green); border-color: #214537; background: rgba(58,158,120,0.12); }
  .cps-pill.warn { color: #FDBA74; border-color: #4A3520; background: rgba(249,115,22,0.14); }
  .cps-pill.bad { color: #FCA5A5; border-color: #4A2426; background: rgba(217,83,83,0.16); }

  select {
    background: var(--panel);
    color: var(--ink);
    border: 1px solid var(--border);
    border-radius: 5px;
    padding: 4px 8px;
    font-family: var(--mono);
    font-size: 11px;
  }
  .hidden { display: none !important; }
  .diff-drop-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px; }
  .diff-slot {
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: 7px;
    padding: 12px 15px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
  }
  @media (max-width: 1080px) {
    .kpi-strip { grid-template-columns: repeat(3, 1fr); }
    .workspace-grid, .sub-grid { grid-template-columns: 1fr; }
  }
</style>
</head>
<body>
<header>
  <div class="brand">
    ${BRAND_MARK_SVG}
    <div class="brand-title">
      <span>CutBridge</span>
      <span class="brand-sep">/</span>
      <span class="brand-sub">CINEMA GRADING SUITE \xB7 v0.3.0 \xB7 100% LOCAL</span>
    </div>
  </div>
  <div class="tabs">
    <button class="tab active" data-tab="inspector">Timeline Studio</button>
    <button class="tab" data-tab="subtitles">Subtitles <span class="tab-count" id="tab-sub-count">0</span></button>
    <button class="tab" data-tab="diff">Visual Diff</button>
  </div>
  <div class="actions">
    <input type="file" id="file-input" class="hidden" accept=".json,.fcpxml,.xml,.otio,.edl,.srt,.vtt,.ass" />
    <button class="btn" id="btn-open">Open File\u2026</button>
    <button class="btn primary" id="btn-sample">Load Sample Draft</button>
  </div>
</header>

<main>
  <section id="view-inspector">
    <div class="kpi-strip" id="metrics-bar"></div>
    <div class="workspace-grid">
      <div class="col-left">
        <div class="card">
          <div class="card-head">
            <h2>Multi-Track Timeline Canvas</h2>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <button class="btn sm active-toggle" id="btn-lint-overlay" type="button">Lint Overlay: ON</button>
              <span style="font-size:10px;color:var(--muted);font-family:var(--mono);text-transform:uppercase;letter-spacing:0.06em;">Target</span>
              <select id="target-select">
                <option value="fcpxml">DaVinci Resolve / FCP (FCPXML v1.10)</option>
                <option value="xmeml">Adobe Premiere Pro (xmeml v4)</option>
                <option value="otio">OpenTimelineIO (.otio)</option>
                <option value="manifest">shot-manifest.json v1.0</option>
                <option value="edl">CMX 3600 EDL (.edl)</option>
                <option value="capcut">CapCut / Jianying Draft</option>
                <option value="srt">SubRip Subtitles (.srt)</option>
                <option value="ass">ASS Styled Captions (.ass)</option>
              </select>
            </div>
          </div>

          <div class="studio-toolbar">
            <div class="tc-readout">
              <span class="tc-badge" id="playhead-tc">00:00:05:15</span>
              <span class="tc-sub" id="playhead-meta">5.50s \xB7 F165 \xB7 Drag ruler to scrub</span>
            </div>
            <div class="zoom-controls">
              <button class="btn sm" id="btn-zoom-out" type="button">\u2212</button>
              <input type="range" class="zoom-slider" id="zoom-slider" min="25" max="400" step="25" value="100" />
              <button class="btn sm" id="btn-zoom-in" type="button">+</button>
              <span class="zoom-val" id="zoom-label">100%</span>
              <button class="btn sm" id="btn-zoom-fit" type="button">Fit</button>
            </div>
          </div>

          <div class="drop-strip" id="drop-zone">
            <span>Drop <strong>draft_content.json</strong>, <strong>.fcpxml</strong>, <strong>.xml</strong>, <strong>.otio</strong>, <strong>.edl</strong>, <strong>shot-manifest.json</strong>, or <strong>.srt/.vtt/.ass</strong></span>
            <span id="source-badge" style="font-family:var(--mono);color:var(--ink-2);"></span>
          </div>

          <div class="timeline-well" id="timeline-well">
            <div class="timeline-canvas" id="timeline-canvas"></div>
          </div>
          <div id="markers-mount"></div>
        </div>

        <div class="sub-grid">
          <div class="card">
            <div class="card-head">
              <h2>Selected Clip Inspector</h2>
              <span id="clip-id-tag" style="font-family:var(--mono);font-size:10px;color:var(--muted);">Click any clip block</span>
            </div>
            <div class="inspector-body" id="clip-inspector"></div>
          </div>

          <div class="card">
            <div class="card-head">
              <h2>1-Click Multi-Format Export</h2>
              <span style="font-family:var(--mono);font-size:10px;color:var(--muted);">Exact Rational + Reel Names</span>
            </div>
            <div class="inspector-body">
              <div style="color:var(--muted);font-size:11px;line-height:1.45;">
                Auto-synthesizes DaVinci Reel Names &amp; embeds <span style="color:var(--ink-2);font-family:var(--mono);">[CutBridge]</span> downgrade markers.
              </div>
              <div class="export-grid" id="export-grid">
                <button class="export-btn" data-fmt="fcpxml">DaVinci / FCP<span>.fcpxml</span></button>
                <button class="export-btn" data-fmt="xmeml">Premiere Pro<span>.xml</span></button>
                <button class="export-btn" data-fmt="otio">OpenTimelineIO<span>.otio</span></button>
                <button class="export-btn" data-fmt="manifest">shot-manifest v1.0<span>.json</span></button>
                <button class="export-btn" data-fmt="capcut">CapCut / Jianying<span>draft.json</span></button>
                <button class="export-btn" data-fmt="edl">CMX 3600 EDL<span>.edl</span></button>
                <button class="export-btn" data-fmt="srt">SubRip Captions<span>.srt</span></button>
                <button class="export-btn" data-fmt="vtt">WebVTT Captions<span>.vtt</span></button>
                <button class="export-btn" data-fmt="ass">ASS Styled Subs<span>.ass</span></button>
                <button class="export-btn" data-fmt="markers-csv">Resolve Markers<span>.csv</span></button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-right">
        <div class="card">
          <div class="side-tabs">
            <button class="side-tab active" data-side="fidelity">Fidelity Doctor</button>
            <button class="side-tab" data-side="lint" id="side-tab-lint">Pre-Delivery Lint</button>
          </div>
          <div class="inspector-body" id="side-fidelity">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:9px;">
              <span style="font-family:var(--mono);font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:0.06em;">Conversion Audit</span>
              <span id="grade-pill" style="font-family:var(--mono);font-size:10.5px;color:var(--ink-2);"></span>
            </div>
            <div class="score-box" id="score-box"></div>
            <div class="audit-list" id="audit-list"></div>
          </div>
          <div class="inspector-body hidden" id="side-lint">
            <div class="score-box" id="lint-summary-box"></div>
            <div class="audit-list" id="lint-issue-list"></div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section id="view-subtitles" class="hidden">
    <div class="card">
      <div class="card-head">
        <h2>Editable Subtitle Table \xB7 Live CPS &amp; Flash-Caption Guard</h2>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <button class="btn sm" id="btn-add-sub" type="button">+ Add Cue</button>
          <button class="btn sm" data-sub-export="srt" type="button">Export .srt</button>
          <button class="btn sm" data-sub-export="vtt" type="button">Export .vtt</button>
          <button class="btn sm" data-sub-export="ass" type="button">Export .ass</button>
          <button class="btn primary sm" id="btn-apply-subs" type="button">Apply to Timeline</button>
        </div>
      </div>
      <div class="sub-table-wrap">
        <table class="sub-table">
          <thead>
            <tr>
              <th style="width:44px;">#</th>
              <th style="width:104px;">In (s)</th>
              <th style="width:104px;">Out (s)</th>
              <th style="width:82px;">Dur</th>
              <th style="width:94px;">CPS</th>
              <th>Caption Text</th>
              <th style="width:66px;"></th>
            </tr>
          </thead>
          <tbody id="subtitle-table-body"></tbody>
        </table>
      </div>
    </div>
  </section>

  <section id="view-diff" class="hidden">
    <div class="diff-drop-grid">
      <div class="diff-slot">
        <div>
          <div style="font-size:10px;color:var(--muted);font-family:var(--mono);letter-spacing:0.06em;">BASE TIMELINE (---)</div>
          <div id="diff-old-name" style="font-weight:600;font-size:13px;margin-top:3px;">Not loaded</div>
        </div>
        <input type="file" id="diff-old-input" class="hidden" />
        <button class="btn" id="btn-diff-old">Choose Base</button>
      </div>
      <div class="diff-slot">
        <div>
          <div style="font-size:10px;color:var(--muted);font-family:var(--mono);letter-spacing:0.06em;">REVISED TIMELINE (+++)</div>
          <div id="diff-new-name" style="font-weight:600;font-size:13px;margin-top:3px;">Not loaded</div>
        </div>
        <input type="file" id="diff-new-input" class="hidden" />
        <div style="display:flex;gap:8px;">
          <button class="btn" id="btn-diff-new">Choose Revised</button>
          <button class="btn primary" id="btn-diff-sample">Load CapCut vs Resolve Demo</button>
        </div>
      </div>
    </div>
    <div id="diff-output-frame"></div>
  </section>
</main>

<script>
let STATE = {
  rawContent: null,
  fileName: "",
  data: ${safeInit},
  selectedClip: null,
  zoomPct: 100,
  playheadSec: 5.5,
  showLintOverlay: true,
  mutedTracks: {},
  soloTracks: {},
  hiddenTracks: {},
  editableSubs: [],
  diffOldText: null,
  diffOldName: "",
  diffNewText: null,
  diffNewName: ""
};

function esc(s) {
  return String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function formatSmpte(sec, fps, dropFrame) {
  const safeSec = Math.max(0, Number(sec) || 0);
  const nominal = Math.round(fps || 30);
  const totalFrames = Math.round(safeSec * (fps || 30));
  const ff = totalFrames % nominal;
  const totalSec = Math.floor(totalFrames / nominal);
  const ss = totalSec % 60;
  const mm = Math.floor(totalSec / 60) % 60;
  const hh = Math.floor(totalSec / 3600);
  const p = (n) => String(n).padStart(2, "0");
  return p(hh) + ":" + p(mm) + ":" + p(ss) + (dropFrame ? ";" : ":") + p(ff);
}

function renderScoreSvg(score, grade) {
  const stroke = grade === "green" ? "#3A9E78" : grade === "red" ? "#D95353" : "#F97316";
  const r = 20;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.max(0, Math.min(100, score)) / 100);
  return '<svg class="score-svg" viewBox="0 0 50 50">'
    + '<circle cx="25" cy="25" r="' + r + '" fill="none" stroke="#232329" stroke-width="3"/>'
    + '<circle cx="25" cy="25" r="' + r + '" fill="none" stroke="' + stroke + '" stroke-width="3" stroke-linecap="round" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + offset.toFixed(2) + '" transform="rotate(-90 25 25)"/>'
    + '<text x="25" y="29" text-anchor="middle" fill="#FAFAFA" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="13" font-weight="700">' + score + '</text>'
    + '</svg>';
}

function syncEditableSubsFromData() {
  const d = STATE.data;
  if (!d) { STATE.editableSubs = []; return; }
  const subs = [];
  for (const t of d.tracks) {
    if (t.kind !== "subtitle") continue;
    for (const c of t.clips) {
      subs.push({ id: c.id, startSec: c.startSec, endSec: c.endSec, text: c.text || "", speaker: c.speaker || "" });
    }
  }
  subs.sort((a, b) => a.startSec - b.startSec);
  STATE.editableSubs = subs;
  document.getElementById("tab-sub-count").textContent = String(subs.length);
}

function updatePlayheadDisplay() {
  const d = STATE.data;
  if (!d) return;
  const s = d.summary;
  const maxDur = Math.max(s.durationSec, 1);
  STATE.playheadSec = Math.max(0, Math.min(maxDur, STATE.playheadSec));
  const frameNum = Math.round(STATE.playheadSec * s.fps);
  document.getElementById("playhead-tc").textContent = formatSmpte(STATE.playheadSec, s.fps, s.dropFrame);
  document.getElementById("playhead-meta").textContent =
    STATE.playheadSec.toFixed(2) + "s \xB7 F" + frameNum + " \xB7 Drag ruler or \u2190/\u2192 keys";

  const pct = (STATE.playheadSec / maxDur) * 100;
  document.querySelectorAll(".playhead-line").forEach((el) => {
    el.style.left = pct.toFixed(3) + "%";
  });
  document.querySelectorAll(".clip[data-start]").forEach((el) => {
    const st = Number(el.dataset.start);
    const en = Number(el.dataset.end);
    el.classList.toggle("under-playhead", STATE.playheadSec >= st && STATE.playheadSec <= en);
  });
}

function renderSubtitleTable() {
  const tbody = document.getElementById("subtitle-table-body");
  if (!STATE.editableSubs.length) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:28px;">No subtitle cues in timeline. Click <strong>+ Add Cue</strong> to create captions.</td></tr>';
    return;
  }
  tbody.innerHTML = STATE.editableSubs.map((sub, idx) => {
    const dur = Math.max(0.01, (Number(sub.endSec) || 0) - (Number(sub.startSec) || 0));
    const chars = Array.from(String(sub.text || "").replace(/s+/g, " ").trim()).length;
    const cps = chars / dur;
    const cpsClass = cps > 25 || dur < 0.6 ? "bad" : cps > 20 ? "warn" : "ok";
    const durWarn = dur < 0.6 ? ' style="color:#FCA5A5;" title="Flash caption (<0.6s)"' : ' style="color:var(--ink-2);"';
    return '<tr data-sub-idx="' + idx + '">'
      + '<td style="font-family:var(--mono);color:var(--muted);">' + (idx + 1) + '</td>'
      + '<td><input class="sub-num" type="number" step="0.1" min="0" data-field="startSec" value="' + Number(sub.startSec).toFixed(2) + '" /></td>'
      + '<td><input class="sub-num" type="number" step="0.1" min="0.1" data-field="endSec" value="' + Number(sub.endSec).toFixed(2) + '" /></td>'
      + '<td style="font-family:var(--mono);font-variant-numeric:tabular-nums;"' + durWarn + '>' + dur.toFixed(2) + 's</td>'
      + '<td><span class="cps-pill ' + cpsClass + '">' + cps.toFixed(1) + ' cps</span></td>'
      + '<td><input class="sub-input" type="text" data-field="text" value="' + esc(sub.text) + '" /></td>'
      + '<td><button class="btn sm" data-del-sub="' + idx + '" type="button">Del</button></td>'
      + '</tr>';
  }).join("");
}

function renderInspector() {
  const d = STATE.data;
  if (!d) {
    document.getElementById("metrics-bar").innerHTML = "";
    document.getElementById("timeline-canvas").innerHTML = '<div style="padding:36px;text-align:center;color:var(--muted);">Click <strong>Load Sample Draft</strong> or drop any timeline file.</div>';
    return;
  }
  const s = d.summary;
  const lint = d.lintReport || { errorCount: 0, warningCount: 0, issues: [] };
  if (STATE.playheadSec > s.durationSec) STATE.playheadSec = Math.min(5.5, s.durationSec * 0.25);

  document.getElementById("source-badge").textContent = s.sourceFormat.toUpperCase() + " \xB7 " + s.name;
  document.getElementById("metrics-bar").innerHTML = [
    ["Source Format", esc(s.sourceFormat.toUpperCase())],
    ["Duration", esc(s.durationTimecode) + ' <span class="dim">(' + s.durationSec.toFixed(2) + 's)</span>'],
    ["Rational Rate", esc(s.fps + " fps") + ' <span class="dim">(' + esc(s.fpsRational) + ')</span>'],
    ["Canvas", esc(s.width + "\xD7" + s.height)],
    ["Topology", esc(d.tracks.length + " tracks") + ' <span class="dim">\xB7 ' + s.assetCount + ' assets</span>'],
    ["Pre-Delivery Lint", lint.errorCount > 0
      ? '<span style="color:#FCA5A5;">' + lint.errorCount + ' err</span> <span class="dim">\xB7 ' + lint.warningCount + ' warn</span>'
      : lint.warningCount > 0
        ? '<span style="color:#FDBA74;">0 err \xB7 ' + lint.warningCount + ' warn</span>'
        : '<span style="color:#6EC4A3;">PASS \xB7 0 issues</span>']
  ].map(([k,v]) => '<div class="kpi-cell"><div class="kpi-k">'+esc(k)+'</div><div class="kpi-v">'+v+'</div></div>').join("");

  document.getElementById("side-tab-lint").textContent =
    "Lint (" + lint.errorCount + "E / " + lint.warningCount + "W)";

  const maxDur = Math.max(s.durationSec, 1);
  const zoom = STATE.zoomPct;
  document.getElementById("zoom-label").textContent = zoom + "%";
  document.getElementById("zoom-slider").value = String(zoom);

  const canvasEl = document.getElementById("timeline-canvas");
  canvasEl.style.width = zoom > 100 ? (zoom + "%") : "100%";
  const laneScalePct = zoom < 100 ? zoom : 100;

  const tickCount = Math.max(4, Math.min(24, Math.round(6 * (zoom / 100))));
  let rulerInner = "";
  for (let i = 0; i <= tickCount; i++) {
    const pct = (i / tickCount) * 100;
    const sec = (maxDur * i) / tickCount;
    const cls = i === 0 ? "tick tick-first" : i === tickCount ? "tick tick-last" : "tick";
    rulerInner += '<span class="' + cls + '" style="left:' + pct.toFixed(2) + '%">' + sec.toFixed(1) + 's</span>';
  }
  for (const m of d.markers) {
    const left = Math.min(99.2, Math.max(0.8, (m.timeSec / maxDur) * 100));
    rulerInner += '<span class="marker-pin ' + esc(m.color) + '" data-jump-sec="' + m.timeSec + '" style="left:' + left.toFixed(2) + '%" title="' + esc(m.name + ' @ ' + m.timecode + ' \u2014 ' + m.note) + '"></span>';
  }
  const phPct = (STATE.playheadSec / maxDur) * 100;
  rulerInner += '<div class="playhead-line" style="left:' + phPct.toFixed(3) + '%"><div class="playhead-head" id="playhead-handle"></div></div>';

  const rulerRow = '<div class="timeline-grid-row">'
    + '<div class="track-header-col" style="font-family:var(--mono);font-size:9.5px;color:var(--muted);letter-spacing:0.08em;text-transform:uppercase;">Tracks (M / S / V)</div>'
    + '<div class="timeline-lanes-col"><div style="width:' + laneScalePct + '%;"><div class="ruler-wrap" id="timeline-ruler">' + rulerInner + '</div></div></div>'
    + '</div>';

  // Index lint issues by trackId / clipId for overlay
  const issuesByClip = new Map();
  const issuesByTrack = new Map();
  for (const iss of lint.issues || []) {
    if (iss.clipId) {
      if (!issuesByClip.has(iss.clipId)) issuesByClip.set(iss.clipId, []);
      issuesByClip.get(iss.clipId).push(iss);
    }
    if (iss.trackId) {
      if (!issuesByTrack.has(iss.trackId)) issuesByTrack.set(iss.trackId, []);
      issuesByTrack.get(iss.trackId).push(iss);
    }
  }

  const anySolo = Object.values(STATE.soloTracks).some(Boolean);
  const shortKind = { video: "VID", overlay: "OVR", voiceover: "VO", audio: "AUD", bgm: "BGM", subtitle: "SUB" };

  let tracksHtml = "";
  for (const t of d.tracks) {
    const isMuted = STATE.mutedTracks[t.id] !== undefined ? STATE.mutedTracks[t.id] : Boolean(t.muted);
    const isSolo = Boolean(STATE.soloTracks[t.id]);
    const isHidden = Boolean(STATE.hiddenTracks[t.id]);
    const isDimmed = isMuted || (anySolo && !isSolo);

    let clipsHtml = "";
    for (const c of t.clips) {
      const left = (c.startSec / maxDur) * 100;
      const width = Math.max(1.8, ((c.endSec - c.startSec) / maxDur) * 100);
      const label = c.text ? c.text : c.name;
      const sel = STATE.selectedClip && STATE.selectedClip.id === c.id ? " selected" : "";
      const clipIssues = STATE.showLintOverlay ? (issuesByClip.get(c.id) || []) : [];
      const hasErr = clipIssues.some((x) => x.severity === "error");
      const hasWarn = clipIssues.some((x) => x.severity === "warning");
      const lintCls = hasErr ? " has-lint-err" : hasWarn ? " has-lint-warn" : "";

      const badges = [];
      if (Math.abs(c.speed - 1) > 0.01) badges.push('<span class="chip">' + c.speed + 'x</span>');
      if (Math.abs(c.volumeDb) > 0.5) badges.push('<span class="chip">' + c.volumeDb + 'dB</span>');
      if (c.keyframeCount > 0) badges.push('<span class="chip">KF:' + c.keyframeCount + '</span>');
      if (c.effects && c.effects.length > 0) badges.push('<span class="chip fx">FX</span>');
      if (clipIssues.length > 0) badges.push('<span class="chip lint-dot">!</span>');

      clipsHtml += '<div class="clip ' + esc(t.kind) + sel + lintCls + '" data-clip-id="' + esc(c.id) + '" data-start="' + c.startSec + '" data-end="' + c.endSec + '" style="left:' + left.toFixed(2) + '%;width:' + width.toFixed(2) + '%">'
        + '<span style="overflow:hidden;text-overflow:ellipsis;">' + esc(label) + '</span>'
        + '<span style="display:flex;gap:3px;">' + badges.join("") + '</span></div>';
    }

    // Track-level lint bands (flash gaps / overlaps)
    let lintBandsHtml = "";
    if (STATE.showLintOverlay) {
      for (const iss of issuesByTrack.get(t.id) || []) {
        if (iss.timeSec !== undefined && (iss.ruleId === "flash-gap" || iss.ruleId === "clip-overlap")) {
          const left = (iss.timeSec / maxDur) * 100;
          const endS = iss.endSec !== undefined && iss.endSec > iss.timeSec ? iss.endSec : iss.timeSec + 0.15;
          const width = Math.max(0.6, ((endS - iss.timeSec) / maxDur) * 100);
          lintBandsHtml += '<div class="lint-band ' + esc(iss.severity) + '" data-jump-sec="' + iss.timeSec + '" style="left:' + left.toFixed(2) + '%;width:' + width.toFixed(2) + '%" title="' + esc('[' + iss.ruleId + '] ' + iss.message) + '"></div>';
        }
      }
    }

    tracksHtml += '<div class="track-row' + (isDimmed ? ' track-dimmed' : '') + (isHidden ? ' track-hidden' : '') + '">'
      + '<div class="track-header-col"><div class="track-meta">'
      + '<div class="track-name-group"><span class="track-code ' + esc(t.kind) + '">' + esc(shortKind[t.kind] || t.kind) + '</span>'
      + '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="' + esc(t.name) + '">' + esc(t.name) + '</span></div>'
      + '<div class="track-toggles">'
      + '<button class="trk-btn' + (isMuted ? ' m-on' : '') + '" data-trk-action="mute" data-trk-id="' + esc(t.id) + '" title="Mute track">M</button>'
      + '<button class="trk-btn' + (isSolo ? ' s-on' : '') + '" data-trk-action="solo" data-trk-id="' + esc(t.id) + '" title="Solo track">S</button>'
      + '<button class="trk-btn' + (isHidden ? ' v-off' : '') + '" data-trk-action="vis" data-trk-id="' + esc(t.id) + '" title="Toggle visibility">V</button>'
      + '</div></div></div>'
      + '<div class="timeline-lanes-col"><div style="width:' + laneScalePct + '%;"><div class="lane">'
      + '<div class="lane-clips">' + clipsHtml + lintBandsHtml + '</div>'
      + '<div class="playhead-line" style="left:' + phPct.toFixed(3) + '%"></div>'
      + '</div></div></div></div>';
  }

  canvasEl.innerHTML = rulerRow + tracksHtml;

  // Markers strip outside scroll well so marker titles never clip awkwardly
  let markersHtml = "";
  if (d.markers.length > 0) {
    markersHtml = '<div class="marker-strip"><div class="marker-head">Timeline &amp; Auto-Downgrade Markers (' + d.markers.length + ')</div>'
      + d.markers.map((m) => '<div class="marker-row" data-jump-sec="' + m.timeSec + '"><span class="marker-tc">' + esc(m.timecode) + '</span><span class="marker-title">' + esc(m.name) + '</span><span class="marker-note" title="' + esc(m.note) + '">' + esc(m.note) + '</span></div>').join("")
      + '</div>';
  }
  document.getElementById("markers-mount").innerHTML = markersHtml;

  // Bind clip selection
  document.querySelectorAll(".clip[data-clip-id]").forEach((node) => {
    node.addEventListener("click", () => {
      const cid = node.dataset.clipId;
      for (const t of d.tracks) {
        const found = t.clips.find((c) => c.id === cid);
        if (found) { STATE.selectedClip = { ...found, trackName: t.name, trackKind: t.kind }; break; }
      }
      renderInspector();
    });
  });

  // Bind track Mute/Solo/Visibility buttons
  document.querySelectorAll(".trk-btn[data-trk-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.trkId;
      const act = btn.dataset.trkAction;
      if (act === "mute") {
        const cur = STATE.mutedTracks[id] !== undefined ? STATE.mutedTracks[id] : false;
        STATE.mutedTracks[id] = !cur;
      } else if (act === "solo") {
        STATE.soloTracks[id] = !STATE.soloTracks[id];
      } else if (act === "vis") {
        STATE.hiddenTracks[id] = !STATE.hiddenTracks[id];
      }
      renderInspector();
    });
  });

  // Bind ruler scrubbing & playhead drag
  const rulerEl = document.getElementById("timeline-ruler");
  if (rulerEl) {
    const scrubFromEvent = (ev) => {
      const rect = rulerEl.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / Math.max(1, rect.width)));
      STATE.playheadSec = ratio * maxDur;
      updatePlayheadDisplay();
    };
    rulerEl.addEventListener("mousedown", (ev) => {
      scrubFromEvent(ev);
      const onMove = (e) => scrubFromEvent(e);
      const onUp = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    });
  }

  // Bind jump-to-timecode elements
  document.querySelectorAll("[data-jump-sec]").forEach((el) => {
    el.addEventListener("click", (ev) => {
      ev.stopPropagation();
      STATE.playheadSec = Number(el.dataset.jumpSec) || 0;
      updatePlayheadDisplay();
    });
  });

  updatePlayheadDisplay();

  // Selected Clip Inspector
  const activeClip = STATE.selectedClip || (d.tracks[0] && d.tracks[0].clips[0] ? { ...d.tracks[0].clips[0], trackName: d.tracks[0].name, trackKind: d.tracks[0].kind } : null);
  if (activeClip) {
    document.getElementById("clip-id-tag").textContent = activeClip.trackName + " \xB7 " + activeClip.id;
    const fxStr = (activeClip.effects && activeClip.effects.length > 0)
      ? activeClip.effects.map((e) => e.category + ": " + e.name).join(", ")
      : "None";
    const kfFadeParts = [];
    if (activeClip.keyframeCount > 0) kfFadeParts.push(activeClip.keyframeCount + " keyframes");
    if (activeClip.hasFade) kfFadeParts.push("Fade " + activeClip.fadeInSec + "s / " + activeClip.fadeOutSec + "s");
    if (activeClip.crop) kfFadeParts.push("Cropped");
    document.getElementById("clip-inspector").innerHTML = '<div class="detail-kv">'
      + '<div class="k">Clip</div><div class="v">' + esc(activeClip.name) + '</div>'
      + (activeClip.reelName ? '<div class="k">Resolve Reel</div><div class="v" style="color:#93C5FD;">' + esc(activeClip.reelName) + '</div>' : '')
      + '<div class="k">Timeline</div><div class="v">' + esc(activeClip.timecodeIn) + ' \u2192 ' + esc(activeClip.timecodeOut) + ' <span style="color:var(--muted)">(' + activeClip.startSec + 's\u2013' + activeClip.endSec + 's)</span></div>'
      + '<div class="k">Source</div><div class="v">' + activeClip.sourceInSec + 's \u2192 ' + activeClip.sourceOutSec + 's \xB7 <span style="color:var(--ink-2)">' + esc(activeClip.sourcePath || "(caption)") + '</span></div>'
      + '<div class="k">Speed / Gain</div><div class="v">' + activeClip.speed + 'x \xB7 ' + activeClip.volumeDb + ' dB \xB7 ' + Math.round(activeClip.opacity * 100) + '% opacity</div>'
      + '<div class="k">Curves / Crop</div><div class="v" style="color:var(--ink-2);">' + esc(kfFadeParts.length ? kfFadeParts.join(" \xB7 ") : "Static") + '</div>'
      + '<div class="k">Native FX</div><div class="v" style="color:' + (activeClip.effects?.length ? '#FDBA74' : 'var(--muted)') + '">' + esc(fxStr) + '</div>'
      + (activeClip.text ? '<div class="k">Caption</div><div class="v">' + esc(activeClip.text) + '</div>' : '')
      + '</div>';
  }

  // Fidelity Doctor Sidebar
  const rep = d.report;
  document.getElementById("grade-pill").textContent = rep.sourceFormat.toUpperCase() + " \u2192 " + rep.targetFormat.toUpperCase();
  document.getElementById("score-box").innerHTML =
    renderScoreSvg(rep.score, rep.grade)
    + '<div><div style="font-weight:600;font-size:13px;color:var(--ink);">Fidelity Score ' + rep.score + '/100</div>'
    + '<div style="font-family:var(--mono);font-size:10.5px;color:var(--muted);margin-top:3px;">'
    + rep.summary.green + ' preserved \xB7 ' + rep.summary.yellow + ' marked \xB7 ' + rep.summary.red + ' critical</div></div>';

  document.getElementById("audit-list").innerHTML = rep.items.map((it) =>
    '<div class="audit-item"><span class="audit-dot ' + esc(it.level) + '"></span><div><div class="audit-ft">' + esc(it.feature) + '</div><div class="audit-msg">' + esc(it.message) + '</div></div></div>'
  ).join("");

  // Pre-Delivery Lint Sidebar
  const lintGrade = lint.errorCount > 0 ? "red" : lint.warningCount > 0 ? "yellow" : "green";
  const lintScore = Math.max(0, 100 - lint.errorCount * 25 - lint.warningCount * 8);
  document.getElementById("lint-summary-box").innerHTML =
    renderScoreSvg(lintScore, lintGrade)
    + '<div><div style="font-weight:600;font-size:13px;color:var(--ink);">'
    + (lint.errorCount === 0 && lint.warningCount === 0 ? "Pre-Delivery Clean" : lint.errorCount + " Error \xB7 " + lint.warningCount + " Warning")
    + '</div><div style="font-family:var(--mono);font-size:10.5px;color:var(--muted);margin-top:3px;">8 deterministic NLE delivery checks</div></div>';

  document.getElementById("lint-issue-list").innerHTML = (lint.issues && lint.issues.length > 0)
    ? lint.issues.map((iss) =>
        '<div class="audit-item clickable" data-jump-sec="' + (iss.timeSec ?? 0) + '"><span class="audit-dot ' + esc(iss.severity) + '"></span><div>'
        + '<div class="audit-ft">[' + esc(iss.ruleId) + '] ' + (iss.timecode ? '<span style="color:var(--accent);font-family:var(--mono);font-size:10.5px;">' + esc(iss.timecode) + '</span>' : '') + '</div>'
        + '<div class="audit-msg">' + esc(iss.message) + '</div>'
        + (iss.suggestion ? '<div class="audit-msg" style="color:var(--ink-2);">\u21B3 ' + esc(iss.suggestion) + '</div>' : '')
        + '</div></div>'
      ).join("")
    : '<div class="audit-item"><span class="audit-dot green"></span><div><div class="audit-ft">Zero pre-delivery defects</div><div class="audit-msg">No flash gaps, same-track overlaps, source trim overflows, muted master tracks, or fast (>25 CPS) / flash (&lt;0.6s) captions detected.</div></div></div>';

  document.querySelectorAll("#lint-issue-list [data-jump-sec]").forEach((el) => {
    el.addEventListener("click", () => {
      STATE.playheadSec = Number(el.dataset.jumpSec) || 0;
      updatePlayheadDisplay();
    });
  });

  renderSubtitleTable();
}

async function inspectText(content, fileName) {
  STATE.rawContent = content;
  STATE.fileName = fileName || "timeline";
  const targetFormat = document.getElementById("target-select").value;
  const res = await fetch("/api/inspect", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, fileName, targetFormat })
  });
  const json = await res.json();
  if (!res.ok) { alert(json.error || "Failed to inspect timeline"); return; }
  STATE.data = json;
  STATE.selectedClip = null;
  STATE.mutedTracks = {};
  STATE.soloTracks = {};
  STATE.hiddenTracks = {};
  syncEditableSubsFromData();
  renderInspector();
}

async function loadSample() {
  const targetFormat = document.getElementById("target-select").value;
  const res = await fetch("/api/sample?targetFormat=" + encodeURIComponent(targetFormat));
  const json = await res.json();
  if (!res.ok) { alert(json.error || "Sample unavailable"); return; }
  STATE.rawContent = json.rawContent;
  STATE.fileName = "draft_content.json";
  STATE.data = json.inspected;
  STATE.selectedClip = null;
  STATE.mutedTracks = {};
  STATE.soloTracks = {};
  STATE.hiddenTracks = {};
  syncEditableSubsFromData();
  renderInspector();
}

// Toolbar & keyboard bindings
document.getElementById("zoom-slider").addEventListener("input", (e) => {
  STATE.zoomPct = Number(e.target.value) || 100;
  renderInspector();
});
document.getElementById("btn-zoom-in").addEventListener("click", () => {
  STATE.zoomPct = Math.min(400, STATE.zoomPct + 25);
  renderInspector();
});
document.getElementById("btn-zoom-out").addEventListener("click", () => {
  STATE.zoomPct = Math.max(25, STATE.zoomPct - 25);
  renderInspector();
});
document.getElementById("btn-zoom-fit").addEventListener("click", () => {
  STATE.zoomPct = 100;
  renderInspector();
});
document.getElementById("btn-lint-overlay").addEventListener("click", (e) => {
  STATE.showLintOverlay = !STATE.showLintOverlay;
  e.target.textContent = "Lint Overlay: " + (STATE.showLintOverlay ? "ON" : "OFF");
  e.target.classList.toggle("active-toggle", STATE.showLintOverlay);
  renderInspector();
});

window.addEventListener("keydown", (e) => {
  if (!STATE.data || ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
  const step = 1 / (STATE.data.summary.fps || 30);
  if (e.key === "ArrowRight") {
    e.preventDefault();
    STATE.playheadSec += e.shiftKey ? step * 10 : step;
    updatePlayheadDisplay();
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    STATE.playheadSec -= e.shiftKey ? step * 10 : step;
    updatePlayheadDisplay();
  }
});

// Right sidebar tab switching
document.querySelectorAll(".side-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".side-tab").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const isLint = btn.dataset.side === "lint";
    document.getElementById("side-fidelity").classList.toggle("hidden", isLint);
    document.getElementById("side-lint").classList.toggle("hidden", !isLint);
  });
});

// Editable subtitle table interactions
document.getElementById("subtitle-table-body").addEventListener("input", (e) => {
  const row = e.target.closest("tr[data-sub-idx]");
  if (!row) return;
  const idx = Number(row.dataset.subIdx);
  const field = e.target.dataset.field;
  if (!STATE.editableSubs[idx] || !field) return;
  STATE.editableSubs[idx][field] = field === "text" ? e.target.value : Number(e.target.value);
  if (field === "text") {
    // Update CPS pill live without losing focus
    const sub = STATE.editableSubs[idx];
    const dur = Math.max(0.01, (Number(sub.endSec) || 0) - (Number(sub.startSec) || 0));
    const chars = Array.from(String(sub.text || "").replace(/s+/g, " ").trim()).length;
    const cps = chars / dur;
    const pill = row.querySelector(".cps-pill");
    if (pill) {
      pill.textContent = cps.toFixed(1) + " cps";
      pill.className = "cps-pill " + (cps > 25 || dur < 0.6 ? "bad" : cps > 20 ? "warn" : "ok");
    }
  }
});
document.getElementById("subtitle-table-body").addEventListener("click", (e) => {
  const del = e.target.closest("[data-del-sub]");
  if (!del) return;
  STATE.editableSubs.splice(Number(del.dataset.delSub), 1);
  document.getElementById("tab-sub-count").textContent = String(STATE.editableSubs.length);
  renderSubtitleTable();
});
document.getElementById("btn-add-sub").addEventListener("click", () => {
  const last = STATE.editableSubs[STATE.editableSubs.length - 1];
  const st = last ? Number(last.endSec) + 0.2 : 0;
  STATE.editableSubs.push({ id: "sub-new-" + Date.now(), startSec: st, endSec: st + 2.5, text: "New subtitle cue" });
  document.getElementById("tab-sub-count").textContent = String(STATE.editableSubs.length);
  renderSubtitleTable();
});
document.getElementById("btn-apply-subs").addEventListener("click", async () => {
  if (!STATE.rawContent) return;
  const targetFormat = document.getElementById("target-select").value;
  const res = await fetch("/api/update-subtitles", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      content: STATE.rawContent,
      fileName: STATE.fileName,
      targetFormat,
      subtitles: STATE.editableSubs
    })
  });
  const json = await res.json();
  if (!res.ok) { alert(json.error || "Failed to update subtitles"); return; }
  STATE.rawContent = json.updatedContent;
  STATE.fileName = json.updatedFileName || STATE.fileName;
  STATE.data = json.inspected;
  syncEditableSubsFromData();
  renderInspector();
});

async function triggerExport(fmt) {
  if (!STATE.rawContent) return;
  if (fmt === "markers-csv") {
    const res = await fetch("/api/markers-csv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: STATE.rawContent, fileName: STATE.fileName })
    });
    const json = await res.json();
    if (!res.ok) { alert(json.error || "Marker export failed"); return; }
    const blob = new Blob([json.csv], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = (STATE.data?.summary?.name || "timeline").replace(/[^a-zA-Z0-9_-]+/g, "_") + "_markers.csv";
    a.click();
    return;
  }
  const res = await fetch("/api/convert", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: STATE.rawContent, fileName: STATE.fileName, to: fmt })
  });
  const json = await res.json();
  if (!res.ok) { alert(json.error || "Conversion failed"); return; }
  const blob = new Blob([json.content], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = (STATE.data?.summary?.name || "timeline").replace(/[^a-zA-Z0-9_-]+/g, "_") + json.defaultExtension;
  a.click();
}

document.querySelectorAll("[data-sub-export]").forEach((b) => {
  b.addEventListener("click", () => triggerExport(b.dataset.subExport));
});
document.getElementById("export-grid").addEventListener("click", (e) => {
  const btn = e.target.closest(".export-btn");
  if (btn) triggerExport(btn.dataset.fmt);
});

document.getElementById("target-select").addEventListener("change", () => {
  if (STATE.rawContent) inspectText(STATE.rawContent, STATE.fileName);
  else loadSample();
});
document.getElementById("btn-sample").addEventListener("click", loadSample);
document.getElementById("btn-open").addEventListener("click", () => document.getElementById("file-input").click());
document.getElementById("file-input").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  await inspectText(await file.text(), file.name);
});

const dz = document.getElementById("drop-zone");
dz.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("dragover"); });
dz.addEventListener("dragleave", () => dz.classList.remove("dragover"));
dz.addEventListener("drop", async (e) => {
  e.preventDefault();
  dz.classList.remove("dragover");
  const file = e.dataTransfer.files[0];
  if (!file) return;
  await inspectText(await file.text(), file.name);
});

document.querySelectorAll(".tab").forEach((t) => {
  t.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
    t.classList.add("active");
    const active = t.dataset.tab;
    document.getElementById("view-inspector").classList.toggle("hidden", active !== "inspector");
    document.getElementById("view-subtitles").classList.toggle("hidden", active !== "subtitles");
    document.getElementById("view-diff").classList.toggle("hidden", active !== "diff");
  });
});

async function runDiff() {
  if (!STATE.diffOldText || !STATE.diffNewText) return;
  const res = await fetch("/api/diff", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      oldContent: STATE.diffOldText,
      oldFileName: STATE.diffOldName,
      newContent: STATE.diffNewText,
      newFileName: STATE.diffNewName
    })
  });
  const json = await res.json();
  if (!res.ok) { alert(json.error || "Diff failed"); return; }
  const iframe = document.createElement("iframe");
  iframe.style.width = "100%";
  iframe.style.height = "840px";
  iframe.style.border = "1px solid var(--border)";
  iframe.style.borderRadius = "7px";
  iframe.srcdoc = json.html;
  const mount = document.getElementById("diff-output-frame");
  mount.innerHTML = "";
  mount.appendChild(iframe);
}

document.getElementById("btn-diff-old").addEventListener("click", () => document.getElementById("diff-old-input").click());
document.getElementById("btn-diff-new").addEventListener("click", () => document.getElementById("diff-new-input").click());
document.getElementById("diff-old-input").addEventListener("change", async (e) => {
  const f = e.target.files[0]; if (!f) return;
  STATE.diffOldText = await f.text(); STATE.diffOldName = f.name;
  document.getElementById("diff-old-name").textContent = f.name;
  await runDiff();
});
document.getElementById("diff-new-input").addEventListener("change", async (e) => {
  const f = e.target.files[0]; if (!f) return;
  STATE.diffNewText = await f.text(); STATE.diffNewName = f.name;
  document.getElementById("diff-new-name").textContent = f.name;
  await runDiff();
});
document.getElementById("btn-diff-sample").addEventListener("click", async () => {
  const res = await fetch("/api/sample-diff");
  const json = await res.json();
  if (!res.ok) { alert(json.error || "Sample diff unavailable"); return; }
  STATE.diffOldText = json.oldContent; STATE.diffOldName = json.oldName;
  STATE.diffNewText = json.newContent; STATE.diffNewName = json.newName;
  document.getElementById("diff-old-name").textContent = json.oldName;
  document.getElementById("diff-new-name").textContent = json.newName;
  await runDiff();
});

if (!STATE.data) {
  loadSample().catch(() => renderInspector());
} else {
  syncEditableSubsFromData();
  renderInspector();
}
</script>
</body>
</html>
`;
}
async function startUiServer(opts) {
  const host = opts?.host ?? "127.0.0.1";
  const requestedPort = opts?.port ?? 7878;
  const examplesDir = findBundledExamplesDir();
  let preloadedRaw = null;
  let preloadedData = null;
  if (opts?.preloadPath) {
    const { ir, resolvedFilePath } = readTimelineFile(opts.preloadPath);
    preloadedRaw = readFileSync4(resolvedFilePath, "utf8");
    preloadedData = serializeIrForUi(ir, "fcpxml");
  }
  const server = createServer(async (req, res) => {
    try {
      const reqUrl = new URL(req.url ?? "/", `http://${host}:${requestedPort}`);
      const pathname = reqUrl.pathname;
      if (req.method === "GET" && pathname === "/api/health") {
        sendJson(res, 200, { ok: true, service: "cutbridge-ui", version: "0.3.0" });
        return;
      }
      if (req.method === "GET" && pathname === "/") {
        const html = buildUiHtml(preloadedData);
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(html);
        return;
      }
      if (req.method === "GET" && pathname === "/api/sample") {
        const targetFormat = reqUrl.searchParams.get("targetFormat") ?? "fcpxml";
        if (preloadedRaw && preloadedData) {
          const ir2 = parseTimelineString(preloadedRaw);
          sendJson(res, 200, {
            rawContent: preloadedRaw,
            inspected: serializeIrForUi(ir2, targetFormat)
          });
          return;
        }
        if (!examplesDir) {
          sendJson(res, 404, { error: "Bundled sample CapCut draft not found." });
          return;
        }
        const samplePath = join5(examplesDir, "sample-capcut-draft", "draft_content.json");
        const rawContent = readFileSync4(samplePath, "utf8");
        const { ir } = readTimelineFile(join5(examplesDir, "sample-capcut-draft"));
        sendJson(res, 200, {
          rawContent,
          inspected: serializeIrForUi(ir, targetFormat)
        });
        return;
      }
      if (req.method === "GET" && pathname === "/api/sample-diff") {
        if (!examplesDir) {
          sendJson(res, 404, { error: "Bundled sample diff fixtures not found." });
          return;
        }
        const oldPath = join5(examplesDir, "sample-capcut-draft", "draft_content.json");
        const newPath = join5(examplesDir, "sample-edited.fcpxml");
        sendJson(res, 200, {
          oldName: "sample-capcut-draft/draft_content.json",
          oldContent: readFileSync4(oldPath, "utf8"),
          newName: "sample-edited.fcpxml",
          newContent: readFileSync4(newPath, "utf8")
        });
        return;
      }
      if (req.method === "POST" && pathname === "/api/inspect") {
        const body = await readJsonBody(req);
        const content = typeof body.content === "string" ? body.content : "";
        const fileName = typeof body.fileName === "string" ? body.fileName : void 0;
        const targetFormat = typeof body.targetFormat === "string" ? body.targetFormat : "fcpxml";
        if (!content) {
          sendJson(res, 400, { error: "Missing timeline content" });
          return;
        }
        const ir = parseTimelineString(content, { filePath: fileName });
        sendJson(res, 200, serializeIrForUi(ir, targetFormat));
        return;
      }
      if (req.method === "POST" && pathname === "/api/lint") {
        const body = await readJsonBody(req);
        const content = typeof body.content === "string" ? body.content : "";
        const fileName = typeof body.fileName === "string" ? body.fileName : void 0;
        if (!content) {
          sendJson(res, 400, { error: "Missing timeline content" });
          return;
        }
        const ir = parseTimelineString(content, { filePath: fileName });
        sendJson(res, 200, lintTimeline(ir));
        return;
      }
      if (req.method === "POST" && pathname === "/api/update-subtitles") {
        const body = await readJsonBody(req);
        const content = typeof body.content === "string" ? body.content : "";
        const fileName = typeof body.fileName === "string" ? body.fileName : void 0;
        const targetFormat = typeof body.targetFormat === "string" ? body.targetFormat : "fcpxml";
        const rawSubs = Array.isArray(body.subtitles) ? body.subtitles : [];
        if (!content) {
          sendJson(res, 400, { error: "Missing timeline content" });
          return;
        }
        const ir = cloneTimelineIR(parseTimelineString(content, { filePath: fileName }));
        const newSubClips = [];
        for (let i = 0; i < rawSubs.length; i++) {
          const item = rawSubs[i];
          const startSec = Number(item?.startSec ?? 0);
          const endSec = Number(item?.endSec ?? startSec + 1);
          const text = typeof item?.text === "string" ? item.text.trim() : "";
          if (!text || !Number.isFinite(startSec) || !Number.isFinite(endSec) || endSec <= startSec) {
            continue;
          }
          const tlIn = fromSeconds(Math.max(0, startSec), ir.fps);
          const tlOut = fromSeconds(endSec, ir.fps);
          newSubClips.push({
            id: typeof item?.id === "string" && item.id ? item.id : `sub-ed-${i + 1}`,
            name: text.split("\n")[0].slice(0, 40),
            sourceIn: zeroTime(ir.fps.num),
            sourceOut: subRational(tlOut, tlIn),
            timelineIn: tlIn,
            timelineOut: tlOut,
            speed: 1,
            volumeDb: 0,
            opacity: 1,
            enabled: true,
            text
          });
        }
        ir.tracks = ir.tracks.filter((t) => t.kind !== "subtitle");
        if (newSubClips.length > 0) {
          ir.tracks.push({
            id: "t1",
            name: "T1 Subtitles",
            kind: "subtitle",
            index: 0,
            clips: newSubClips
          });
        }
        const reserialized = serializeTimeline(ir, ir.sourceFormat);
        sendJson(res, 200, {
          updatedContent: reserialized.content,
          updatedFileName: ir.sourceFormat === "capcut" ? "draft_content.json" : `edited${reserialized.defaultExtension}`,
          inspected: serializeIrForUi(ir, targetFormat)
        });
        return;
      }
      if (req.method === "POST" && pathname === "/api/transform") {
        const body = await readJsonBody(req);
        const content = typeof body.content === "string" ? body.content : "";
        const fileName = typeof body.fileName === "string" ? body.fileName : void 0;
        const targetFormat = typeof body.targetFormat === "string" ? body.targetFormat : "fcpxml";
        if (!content) {
          sendJson(res, 400, { error: "Missing timeline content" });
          return;
        }
        const ir = parseTimelineString(content, { filePath: fileName });
        const result = transformTimeline(ir, {
          targetFps: typeof body.targetFps === "string" ? body.targetFps : void 0,
          aspectRatio: typeof body.aspectRatio === "string" ? body.aspectRatio : void 0,
          reframeMode: body.reframeMode === "letterbox" ? "letterbox" : "fill",
          rippleGaps: Boolean(body.rippleGaps)
        });
        const reserialized = serializeTimeline(result.ir, result.ir.sourceFormat);
        sendJson(res, 200, {
          changes: result.changes,
          stats: result.stats,
          updatedContent: reserialized.content,
          inspected: serializeIrForUi(result.ir, targetFormat)
        });
        return;
      }
      if (req.method === "POST" && pathname === "/api/markers-csv") {
        const body = await readJsonBody(req);
        const content = typeof body.content === "string" ? body.content : "";
        const fileName = typeof body.fileName === "string" ? body.fileName : void 0;
        if (!content) {
          sendJson(res, 400, { error: "Missing timeline content" });
          return;
        }
        const ir = parseTimelineString(content, { filePath: fileName });
        sendJson(res, 200, { csv: serializeMarkersCsv(ir), count: ir.markers.length });
        return;
      }
      if (req.method === "POST" && pathname === "/api/convert") {
        const body = await readJsonBody(req);
        const content = typeof body.content === "string" ? body.content : "";
        const fileName = typeof body.fileName === "string" ? body.fileName : void 0;
        const to = typeof body.to === "string" ? body.to : "fcpxml";
        if (!content) {
          sendJson(res, 400, { error: "Missing timeline content" });
          return;
        }
        const ir = parseTimelineString(content, { filePath: fileName });
        const result = convertTimeline(ir, { to, injectDowngradeMarkers: true });
        sendJson(res, 200, {
          format: result.output.format,
          defaultExtension: result.output.defaultExtension,
          content: result.output.content,
          report: result.report
        });
        return;
      }
      if (req.method === "POST" && pathname === "/api/diff") {
        const body = await readJsonBody(req);
        const oldContent = typeof body.oldContent === "string" ? body.oldContent : "";
        const newContent = typeof body.newContent === "string" ? body.newContent : "";
        const oldFileName = typeof body.oldFileName === "string" ? body.oldFileName : void 0;
        const newFileName = typeof body.newFileName === "string" ? body.newFileName : void 0;
        if (!oldContent || !newContent) {
          sendJson(res, 400, { error: "Both oldContent and newContent are required" });
          return;
        }
        const oldIr = parseTimelineString(oldContent, { filePath: oldFileName });
        const newIr = parseTimelineString(newContent, { filePath: newFileName });
        const diff = diffTimelines(oldIr, newIr);
        sendJson(res, 200, { diff, html: renderDiffHtml(diff) });
        return;
      }
      sendJson(res, 404, { error: "Not found" });
    } catch (err) {
      sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
    }
  });
  await new Promise((resolvePromise, reject) => {
    server.once("error", reject);
    server.listen(requestedPort, host, () => resolvePromise());
  });
  const addr = server.address();
  const actualPort = typeof addr === "object" && addr ? addr.port : requestedPort;
  return {
    url: `http://${host}:${actualPort}`,
    port: actualPort,
    close: () => new Promise((resolvePromise, reject) => {
      server.close((err) => err ? reject(err) : resolvePromise());
    })
  };
}

// src/cli.ts
var VERSION = "0.3.0";
var HELP_TEXT = `
cutbridge v${VERSION} \u2014 Pandoc + git diff + Conform/Ripple + Pre-Delivery Linter for Video Timelines

Usage:
  cutbridge inspect <input> [options]                    Inspect tracks, clips, Reel Names & Fidelity Doctor
  cutbridge convert <input> --to <fmt> -o <out>          Convert bidirectionally between NLE timeline formats
  cutbridge conform <input> --fps <rate> -o <out>        Exact rational frame-rate conform (zero A/V drift)
  cutbridge ripple <input> --at <s> --delta <\xB1s> -o <o>  Frame-accurate ripple gap insert (+s) or delete (-s)
  cutbridge diff <old> <new> [options]                   Visual & terminal git diff across ANY two timelines
  cutbridge lint <input> [options]                       Pre-delivery NLE linter (flash gaps, overlaps, CPS, offline media)
  cutbridge transform <input> [options]                  Conform FPS, reframe aspect (fill/letterbox), ripple gaps, filter tracks
  cutbridge concat <a..> -o <out> [options]              Merge multiple timelines end-to-end with exact timecode math
  cutbridge batch <dir> --to <fmt> --out-dir <d>         Batch-convert a directory of drafts/timelines with report
  cutbridge subtitles <input> [--format srt|vtt|ass] [-o <out>]
  cutbridge inject-subs <timeline> <subs> [-o <out>] [--to <fmt>] [--mode replace|append]
  cutbridge markers export|import|list <input> [csv] [-o <out>] [--mode merge|replace]
  cutbridge scan [dir] [--json]                          Auto-detect local CapCut / Jianying Desktop drafts
  cutbridge ui [--port 7878] [--load <file>]             Launch local Cinema Grading Suite Timeline Studio
  cutbridge mcp                                          Start built-in stdio MCP server (11 agent tools)

Supported Formats (--from / --to):
  capcut (jianying)   CapCut / Jianying Desktop draft folder (draft_content.json + draft_meta_info.json)
  fcpxml (resolve)    DaVinci Resolve & Final Cut Pro FCPXML v1.10 (.fcpxml)
  xmeml  (premiere)   Adobe Premiere Pro & DaVinci Resolve FCP7 XML (.xml)
  otio                OpenTimelineIO JSON (.otio)
  edl                 CMX 3600 EDL (.edl)
  manifest            Cross-repo shot-manifest.json v1.0 (ClipForge / HotClip / Dramake)
  srt / vtt / ass     SubRip, WebVTT & Advanced SubStation Alpha subtitle tracks

Examples:
  cutbridge convert ./my-capcut-draft --to fcpxml -o ./resolve.fcpxml
  cutbridge conform ./resolve.fcpxml --fps 24 -o ./resolve-24p.fcpxml --json
  cutbridge ripple ./resolve.fcpxml --at 5.0 --delta -2.5 -o ./trimmed.fcpxml
  cutbridge lint ./resolve.fcpxml --check-media --strict
  cutbridge transform ./resolve.fcpxml --fps 30 --aspect 9:16 --reframe fill --ripple-gaps -o ./vertical.fcpxml
  cutbridge concat ./part1.fcpxml ./part2.fcpxml -o ./merged.fcpxml
  cutbridge inject-subs ./resolve.fcpxml ./captions.ass -o ./subtitled.fcpxml
  cutbridge markers export ./resolve.fcpxml -o ./markers.csv
  cutbridge ui
`;
function parseArgv(argv) {
  const positional = [];
  const flags = {};
  const booleanFlags = /* @__PURE__ */ new Set([
    "json",
    "help",
    "h",
    "version",
    "v",
    "no-markers",
    "no-chapters",
    "no-color",
    "check-media",
    "strict",
    "ripple-gaps",
    "lint",
    "no-recursive",
    "drop-frame",
    "ndf"
  ]);
  const isNegativeNumericValue = (tok) => Boolean(tok && /^-(?:\d|\.\d)/.test(tok));
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const eq = token.indexOf("=");
      if (eq !== -1) {
        flags[token.slice(2, eq)] = token.slice(eq + 1);
      } else {
        const key = token.slice(2);
        if (booleanFlags.has(key)) {
          flags[key] = true;
        } else {
          const next = argv[i + 1];
          if (next && (!next.startsWith("-") || isNegativeNumericValue(next))) {
            flags[key] = next;
            i++;
          } else {
            flags[key] = true;
          }
        }
      }
    } else if (token.startsWith("-") && token.length === 2) {
      const short = token.slice(1);
      const map = {
        o: "out",
        t: "to",
        f: "from",
        p: "port",
        h: "help",
        v: "version"
      };
      const key = map[short] ?? short;
      if (booleanFlags.has(key)) {
        flags[key] = true;
      } else {
        const next = argv[i + 1];
        if (next && (!next.startsWith("-") || isNegativeNumericValue(next))) {
          flags[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
      }
    } else {
      positional.push(token);
    }
  }
  return { positional, flags };
}
function formatFidelityTerminal(report, useColor) {
  const c = (code, s) => useColor ? `\x1B[${code}m${s}\x1B[0m` : s;
  const badge = (lvl) => lvl === "green" ? c("32", "GREEN") : lvl === "yellow" ? c("33", "YELLOW") : c("31", "RED");
  const lines = [
    `Fidelity Doctor (${report.sourceFormat} \u2192 ${report.targetFormat}): ${badge(report.grade)} ${report.score}/100`
  ];
  for (const item of report.items) {
    const icon = item.level === "green" ? c("32", "\u25CF") : item.level === "yellow" ? c("33", "\u25B2") : c("31", "\u2716");
    lines.push(`  ${icon} ${item.feature}: ${item.message}`);
    if (item.action) {
      lines.push(`      \u21B3 ${c("2", item.action)}`);
    }
  }
  return lines.join("\n");
}
function inferDefaultOutputPath(inputPath, targetFormat, suffix = "") {
  const fmt = normalizeFormat(targetFormat);
  const base = basename11(inputPath, extname4(inputPath)) || "timeline";
  if (fmt === "capcut") return resolve7(`${base}${suffix}-capcut-draft`);
  const extMap = {
    fcpxml: ".fcpxml",
    xmeml: ".xml",
    otio: ".otio",
    edl: ".edl",
    manifest: ".shot-manifest.json",
    srt: ".srt",
    vtt: ".vtt",
    ass: ".ass"
  };
  return resolve7(`${base}${suffix}${extMap[fmt] ?? ".out"}`);
}
function splitCsvFlag(val) {
  if (typeof val !== "string" || !val.trim()) return void 0;
  return val.split(",").map((s) => s.trim()).filter(Boolean);
}
function parseSecondsFlag(raw, flagName) {
  if (typeof raw !== "string" || !raw.trim()) {
    throw new Error(`Missing required numeric flag --${flagName}`);
  }
  const cleaned = raw.trim().replace(/s$/i, "");
  const val = Number(cleaned);
  if (!Number.isFinite(val)) {
    throw new Error(`Invalid numeric value for --${flagName}: "${raw}"`);
  }
  return val;
}
function expandRippleTrackFilter(tokens) {
  if (!tokens || tokens.length === 0) return void 0;
  const out = /* @__PURE__ */ new Set();
  for (const raw of tokens) {
    const t = raw.trim().toLowerCase();
    if (t === "video") out.add("video");
    else if (t === "overlay" || t === "overlays") out.add("overlay");
    else if (t === "audio") {
      out.add("audio");
      out.add("voiceover");
      out.add("bgm");
    } else if (t === "voiceover" || t === "vo") out.add("voiceover");
    else if (t === "bgm" || t === "music") out.add("bgm");
    else if (t === "subtitle" || t === "subtitles" || t === "captions") out.add("subtitle");
    else {
      throw new Error(
        `Unknown track kind "${raw}". Supported: video, overlay, audio, voiceover, bgm, subtitle.`
      );
    }
  }
  return Array.from(out);
}
async function runCli(argv) {
  const { positional, flags } = parseArgv(argv);
  const cmd = positional[0];
  const useColor = !flags["no-color"] && process.stdout.isTTY !== false;
  if (flags.version || cmd === "version") {
    process.stdout.write(`${VERSION}
`);
    return 0;
  }
  if (!cmd || flags.help || cmd === "help") {
    process.stdout.write(`${HELP_TEXT.trimStart()}
`);
    return 0;
  }
  try {
    switch (cmd) {
      case "inspect": {
        const input = positional[1];
        if (!input) throw new Error("Usage: cutbridge inspect <input> [--to <fmt>] [--json]");
        const { ir, resolvedFilePath } = readTimelineFile(input, {
          format: typeof flags.from === "string" ? flags.from : void 0
        });
        const targetFmt = normalizeFormat(typeof flags.to === "string" ? flags.to : "fcpxml");
        const report = auditConversionFidelity(ir, targetFmt, {
          checkMediaExists: Boolean(flags["check-media"])
        });
        const lintReport = lintTimeline(ir, {
          checkMediaExists: Boolean(flags["check-media"])
        });
        const duration = computeTimelineDuration(ir);
        if (flags.json) {
          process.stdout.write(
            `${JSON.stringify(
              {
                file: resolvedFilePath,
                name: ir.name,
                sourceFormat: ir.sourceFormat,
                fps: {
                  num: ir.fps.num,
                  den: ir.fps.den,
                  decimal: Math.round(frameRateToNumber(ir.fps) * 1e3) / 1e3,
                  dropFrame: Boolean(ir.fps.dropFrame)
                },
                resolution: `${ir.width}x${ir.height}`,
                durationSec: Math.round(toSeconds(duration) * 1e3) / 1e3,
                durationTimecode: formatTimecode(duration, ir.fps),
                tracks: ir.tracks.map((t) => ({
                  id: t.id,
                  name: t.name,
                  kind: t.kind,
                  clips: t.clips.length
                })),
                markers: ir.markers.length,
                fidelityReport: report,
                lintReport
              },
              null,
              2
            )}
`
          );
          return 0;
        }
        const lines = [
          `Timeline: ${ir.name} (${ir.sourceFormat})`,
          `Source:   ${resolvedFilePath}`,
          `Specs:    ${ir.width}x${ir.height} \xB7 ${Math.round(frameRateToNumber(ir.fps) * 1e3) / 1e3} fps (${ir.fps.num}/${ir.fps.den}) \xB7 Duration ${formatTimecode(duration, ir.fps)} (${toSeconds(duration).toFixed(2)}s)`,
          `Tracks:   ${ir.tracks.map((t) => `${t.name}[${t.kind}:${t.clips.length}]`).join(", ")}`,
          `Assets:   ${ir.assets.length} \xB7 Markers: ${ir.markers.length} \xB7 Subtitles: ${getSubtitleClips(ir).length} \xB7 Lint: ${lintReport.errorCount} err / ${lintReport.warningCount} warn`,
          "",
          formatFidelityTerminal(report, useColor)
        ];
        process.stdout.write(`${lines.join("\n")}
`);
        return 0;
      }
      case "convert": {
        const input = positional[1];
        const toFlag = typeof flags.to === "string" ? flags.to : void 0;
        if (!input || !toFlag) {
          throw new Error(
            "Usage: cutbridge convert <input> --to <capcut|fcpxml|xmeml|otio|edl|manifest|srt|vtt|ass> [-o <output>]"
          );
        }
        const { ir: sourceIr } = readTimelineFile(input, {
          format: typeof flags.from === "string" ? flags.from : void 0
        });
        const result = convertTimeline(sourceIr, {
          to: toFlag,
          injectDowngradeMarkers: !flags["no-markers"],
          relinkDir: typeof flags.relink === "string" ? flags.relink : void 0,
          tcOffset: typeof flags["tc-offset"] === "string" ? flags["tc-offset"] : void 0,
          checkMediaExists: Boolean(flags["check-media"] || flags.relink),
          sourceTool: typeof flags["source-tool"] === "string" ? flags["source-tool"] : void 0
        });
        const outPath = typeof flags.out === "string" ? flags.out : inferDefaultOutputPath(input, toFlag);
        const written = await writeSerializedOutput(result.output, outPath);
        if (flags.json) {
          process.stdout.write(
            `${JSON.stringify(
              {
                sourceFormat: sourceIr.sourceFormat,
                targetFormat: result.output.format,
                writtenFiles: written,
                relink: result.relink ? {
                  relinkedCount: result.relink.relinkedCount,
                  unresolvedPaths: result.relink.unresolvedPaths
                } : void 0,
                fidelityReport: result.report
              },
              null,
              2
            )}
`
          );
          return 0;
        }
        process.stdout.write(
          [
            `\u2713 Converted ${sourceIr.sourceFormat} \u2192 ${result.output.format}`,
            ...written.map((f) => `  Output: ${f}`),
            ...result.relink ? [
              `  Relink: ${result.relink.relinkedCount} relinked, ${result.relink.unresolvedPaths.length} unresolved`
            ] : [],
            "",
            formatFidelityTerminal(result.report, useColor)
          ].join("\n") + "\n"
        );
        return 0;
      }
      case "conform": {
        const input = positional[1];
        const fpsFlag = typeof flags.fps === "string" ? flags.fps : void 0;
        if (!input || !fpsFlag) {
          throw new Error(
            "Usage: cutbridge conform <input> --fps <24|25|29.97|30|50|60|23.976|59.94|1001/24000s> [-o <out>] [--to <fmt>] [--drop-frame|--ndf] [--json]"
          );
        }
        const { ir: sourceIr } = readTimelineFile(input, {
          format: typeof flags.from === "string" ? flags.from : void 0
        });
        const dropFrameOverride = flags["drop-frame"] ? true : flags.ndf ? false : void 0;
        const conformed = conformTimeline(sourceIr, {
          targetFps: fpsFlag,
          dropFrame: dropFrameOverride
        });
        const outFlag = typeof flags.out === "string" ? flags.out : void 0;
        const targetFmt = normalizeFormat(
          typeof flags.to === "string" ? flags.to : inferFormatFromOutputPath(outFlag) ?? sourceIr.sourceFormat
        );
        const output = serializeTimeline(conformed.ir, targetFmt);
        const fpsSlug = fpsFlag.replace(/[^0-9a-zA-Z.]+/g, "-");
        const outPath = outFlag ?? inferDefaultOutputPath(input, targetFmt, `-${fpsSlug}fps`);
        const written = await writeSerializedOutput(output, outPath);
        if (flags.json) {
          process.stdout.write(
            `${JSON.stringify(
              {
                sourceFormat: sourceIr.sourceFormat,
                targetFormat: targetFmt,
                sourceFps: {
                  num: conformed.sourceFps.num,
                  den: conformed.sourceFps.den,
                  decimal: Math.round(frameRateToNumber(conformed.sourceFps) * 1e3) / 1e3,
                  frameDuration: conformed.sourceFrameDuration,
                  dropFrame: Boolean(conformed.sourceFps.dropFrame)
                },
                targetFps: {
                  num: conformed.targetFps.num,
                  den: conformed.targetFps.den,
                  decimal: Math.round(frameRateToNumber(conformed.targetFps) * 1e3) / 1e3,
                  frameDuration: conformed.targetFrameDuration,
                  dropFrame: Boolean(conformed.targetFps.dropFrame)
                },
                diagnostics: conformed.diagnostics,
                writtenFiles: written
              },
              null,
              2
            )}
`
          );
          return 0;
        }
        process.stdout.write(`${formatConformTerminal(conformed, targetFmt, written)}
`);
        return 0;
      }
      case "ripple": {
        const input = positional[1];
        if (!input || flags.at === void 0 || flags.delta === void 0) {
          throw new Error(
            "Usage: cutbridge ripple <input> --at <sec> --delta <+sec|-sec> [-o <out>] [--to <fmt>] [--spanning split|extend] [--tracks video,audio,subtitle] [--json]"
          );
        }
        const atSec = parseSecondsFlag(flags.at, "at");
        const deltaSec = parseSecondsFlag(flags.delta, "delta");
        const spanningMode = flags.spanning === "extend" ? "extend" : flags.spanning === void 0 || flags.spanning === "split" ? "split" : (() => {
          throw new Error(`Invalid --spanning value "${String(flags.spanning)}". Expected "split" or "extend".`);
        })();
        const tracks = expandRippleTrackFilter(splitCsvFlag(flags.tracks));
        const { ir: sourceIr } = readTimelineFile(input, {
          format: typeof flags.from === "string" ? flags.from : void 0
        });
        const rippled = rippleTimeline(sourceIr, {
          atSec,
          deltaSec,
          spanningMode,
          tracks
        });
        const outFlag = typeof flags.out === "string" ? flags.out : void 0;
        const targetFmt = normalizeFormat(
          typeof flags.to === "string" ? flags.to : inferFormatFromOutputPath(outFlag) ?? sourceIr.sourceFormat
        );
        const output = serializeTimeline(rippled.ir, targetFmt);
        const outPath = outFlag ?? inferDefaultOutputPath(input, targetFmt, "-rippled");
        const written = await writeSerializedOutput(output, outPath);
        if (flags.json) {
          process.stdout.write(
            `${JSON.stringify(
              {
                sourceFormat: sourceIr.sourceFormat,
                targetFormat: targetFmt,
                stats: rippled.stats,
                writtenFiles: written
              },
              null,
              2
            )}
`
          );
          return 0;
        }
        process.stdout.write(`${formatRippleTerminal(rippled, targetFmt, written)}
`);
        return 0;
      }
      case "diff": {
        const oldPath = positional[1];
        const newPath = positional[2];
        if (!oldPath || !newPath) {
          throw new Error("Usage: cutbridge diff <old-timeline> <new-timeline> [--html <diff.html>] [--json]");
        }
        const oldIr = readTimelineFile(oldPath).ir;
        const newIr = readTimelineFile(newPath).ir;
        const diff = diffTimelines(oldIr, newIr);
        if (typeof flags.html === "string") {
          const htmlOut = resolve7(flags.html);
          await writeFile3(htmlOut, renderDiffHtml(diff), "utf8");
          if (!flags.json) {
            process.stdout.write(`\u2713 Wrote visual HTML diff: ${htmlOut}

`);
          }
        }
        if (flags.json) {
          process.stdout.write(`${JSON.stringify(diff, null, 2)}
`);
        } else {
          process.stdout.write(`${formatDiffTerminal(diff, useColor)}
`);
        }
        return 0;
      }
      case "lint": {
        const input = positional[1];
        if (!input) {
          throw new Error(
            "Usage: cutbridge lint <input> [--check-media] [--max-cps 25] [--min-sub-dur 0.6] [--strict] [--json]"
          );
        }
        const { ir } = readTimelineFile(input, {
          format: typeof flags.from === "string" ? flags.from : void 0
        });
        const report = lintTimeline(ir, {
          checkMediaExists: Boolean(flags["check-media"]),
          maxSubtitleCps: typeof flags["max-cps"] === "string" ? Number(flags["max-cps"]) : void 0,
          minSubtitleDurationSec: typeof flags["min-sub-dur"] === "string" ? Number(flags["min-sub-dur"]) : void 0,
          maxFlashGapFrames: typeof flags["max-flash-gap"] === "string" ? Number(flags["max-flash-gap"]) : void 0
        });
        if (flags.json) {
          process.stdout.write(`${JSON.stringify(report, null, 2)}
`);
        } else {
          process.stdout.write(`${formatLintTerminal(report, useColor)}
`);
        }
        const failed = report.errorCount > 0 || Boolean(flags.strict) && report.warningCount > 0;
        return failed ? 1 : 0;
      }
      case "transform": {
        const input = positional[1];
        if (!input) {
          throw new Error(
            "Usage: cutbridge transform <input> [--fps 30] [--aspect 9:16] [--reframe fill|letterbox] [--ripple-gaps] [--only video,subtitle] [--exclude bgm] [--to <fmt>] -o <out>"
          );
        }
        const { ir: sourceIr } = readTimelineFile(input, {
          format: typeof flags.from === "string" ? flags.from : void 0
        });
        const res = transformTimeline(sourceIr, {
          targetFps: typeof flags.fps === "string" ? flags.fps : void 0,
          aspectRatio: typeof flags.aspect === "string" ? flags.aspect : void 0,
          reframeMode: flags.reframe === "letterbox" ? "letterbox" : "fill",
          rippleGaps: Boolean(flags["ripple-gaps"]),
          onlyTracks: splitCsvFlag(flags.only),
          excludeTracks: splitCsvFlag(flags.exclude)
        });
        const targetFmt = normalizeFormat(
          typeof flags.to === "string" ? flags.to : sourceIr.sourceFormat
        );
        const output = serializeTimeline(res.ir, targetFmt);
        const outPath = typeof flags.out === "string" ? flags.out : inferDefaultOutputPath(input, targetFmt, "-transformed");
        const written = await writeSerializedOutput(output, outPath);
        if (flags.json) {
          process.stdout.write(
            `${JSON.stringify(
              {
                targetFormat: targetFmt,
                writtenFiles: written,
                changes: res.changes,
                stats: res.stats
              },
              null,
              2
            )}
`
          );
          return 0;
        }
        process.stdout.write(
          [
            `\u2713 Transformed timeline \u2192 ${targetFmt}`,
            ...written.map((f) => `  Output: ${f}`),
            ...res.changes.length > 0 ? res.changes.map((c) => `  \u2022 ${c}`) : ["  \u2022 No changes required"]
          ].join("\n") + "\n"
        );
        return 0;
      }
      case "concat": {
        const inputs = positional.slice(1);
        if (inputs.length < 2) {
          throw new Error(
            "Usage: cutbridge concat <timeline1> <timeline2> [...] [--gap 0] [--fps 30] [--no-chapters] [--to <fmt>] -o <out>"
          );
        }
        const timelines = inputs.map((p) => readTimelineFile(p).ir);
        const merged = concatTimelines(timelines, {
          name: typeof flags.name === "string" ? flags.name : void 0,
          targetFps: typeof flags.fps === "string" ? flags.fps : void 0,
          gapSec: typeof flags.gap === "string" ? Number(flags.gap) || 0 : 0,
          addChapterMarkers: !flags["no-chapters"]
        });
        const targetFmt = normalizeFormat(
          typeof flags.to === "string" ? flags.to : timelines[0].sourceFormat
        );
        const output = serializeTimeline(merged.ir, targetFmt);
        const outPath = typeof flags.out === "string" ? flags.out : inferDefaultOutputPath(inputs[0], targetFmt, "-concat");
        const written = await writeSerializedOutput(output, outPath);
        const dur = computeTimelineDuration(merged.ir);
        if (flags.json) {
          process.stdout.write(
            `${JSON.stringify(
              {
                name: merged.ir.name,
                targetFormat: targetFmt,
                totalDurationSec: Math.round(toSeconds(dur) * 1e3) / 1e3,
                totalTimecode: formatTimecode(dur, merged.ir.fps),
                segmentOffsets: merged.segmentOffsets,
                writtenFiles: written
              },
              null,
              2
            )}
`
          );
          return 0;
        }
        process.stdout.write(
          [
            `\u2713 Concatenated ${timelines.length} timelines (${formatTimecode(dur, merged.ir.fps)} \xB7 ${toSeconds(dur).toFixed(2)}s)`,
            ...merged.segmentOffsets.map((s, i) => `  ${i + 1}. ${s.timecode}  ${s.name} (${s.startSec.toFixed(2)}s\u2013${s.endSec.toFixed(2)}s)`),
            ...written.map((f) => `  Output: ${f}`)
          ].join("\n") + "\n"
        );
        return 0;
      }
      case "batch": {
        const inputDir = positional[1];
        const toFlag = typeof flags.to === "string" ? flags.to : void 0;
        const outDir = typeof flags["out-dir"] === "string" ? flags["out-dir"] : typeof flags.out === "string" ? flags.out : void 0;
        if (!inputDir || !toFlag || !outDir) {
          throw new Error(
            "Usage: cutbridge batch <inputDir> --to <fmt> --out-dir <outputDir> [--relink <dir>] [--fps 30] [--aspect 9:16] [--ripple-gaps] [--lint] [--json]"
          );
        }
        const report = await batchConvertDirectory(inputDir, {
          to: toFlag,
          outDir,
          recursive: !flags["no-recursive"],
          relinkDir: typeof flags.relink === "string" ? flags.relink : void 0,
          tcOffset: typeof flags["tc-offset"] === "string" ? flags["tc-offset"] : void 0,
          runLint: Boolean(flags.lint),
          transform: {
            targetFps: typeof flags.fps === "string" ? flags.fps : void 0,
            aspectRatio: typeof flags.aspect === "string" ? flags.aspect : void 0,
            reframeMode: flags.reframe === "letterbox" ? "letterbox" : "fill",
            rippleGaps: Boolean(flags["ripple-gaps"]),
            onlyTracks: splitCsvFlag(flags.only),
            excludeTracks: splitCsvFlag(flags.exclude)
          }
        });
        if (flags.json) {
          process.stdout.write(`${JSON.stringify(report, null, 2)}
`);
          return report.failed > 0 ? 1 : 0;
        }
        const lines = [
          `Batch Convert (${report.targetFormat}): ${report.succeeded}/${report.total} succeeded, ${report.failed} failed (${report.durationMs}ms)`
        ];
        for (const item of report.items) {
          if (item.status === "ok") {
            const lintPart = item.lintErrors !== void 0 ? ` \xB7 lint ${item.lintErrors}e/${item.lintWarnings}w` : "";
            lines.push(
              `  \u2713 ${item.relativeInput} (${item.sourceFormat} \u2192 ${item.targetFormat}, score ${item.fidelityScore}/100${lintPart})`
            );
          } else {
            lines.push(`  \u2716 ${item.relativeInput}: ${item.error}`);
          }
        }
        process.stdout.write(`${lines.join("\n")}
`);
        return report.failed > 0 ? 1 : 0;
      }
      case "subtitles": {
        const input = positional[1];
        if (!input) {
          throw new Error("Usage: cutbridge subtitles <input> [--format srt|vtt|ass] [-o <output>]");
        }
        const { ir } = readTimelineFile(input);
        const flagFmt = typeof flags.format === "string" ? flags.format.toLowerCase() : "";
        const outLower = typeof flags.out === "string" ? flags.out.toLowerCase() : "";
        const fmt = flagFmt === "ass" || outLower.endsWith(".ass") ? "ass" : flagFmt === "vtt" || outLower.endsWith(".vtt") ? "vtt" : "srt";
        const content = fmt === "ass" ? serializeAss(ir) : fmt === "vtt" ? serializeVtt(ir) : serializeSrt(ir);
        if (typeof flags.out === "string") {
          const outAbs = resolve7(flags.out);
          await writeFile3(outAbs, content, "utf8");
          process.stdout.write(
            `\u2713 Extracted ${getSubtitleClips(ir).length} ${fmt.toUpperCase()} cue(s) \u2192 ${outAbs}
`
          );
        } else {
          process.stdout.write(content);
        }
        return 0;
      }
      case "inject-subs": {
        const timelineInput = positional[1];
        const subsInput = positional[2];
        if (!timelineInput || !subsInput) {
          throw new Error(
            "Usage: cutbridge inject-subs <timeline> <subs.srt|vtt|ass> [--mode replace|append] [--to <fmt>] [-o <output>]"
          );
        }
        const { ir: baseIr } = readTimelineFile(timelineInput);
        const subsAbs = resolve7(subsInput);
        const subsText = readFileSync5(subsAbs, "utf8");
        const subFmt = typeof flags.format === "string" && ["srt", "vtt", "ass"].includes(flags.format.toLowerCase()) ? flags.format.toLowerCase() : detectSubtitleFormat(subsText, subsAbs);
        const mode = flags.mode === "append" ? "append" : "replace";
        const updatedIr = injectSubtitles(baseIr, subsText, subFmt, mode);
        const targetFmt = normalizeFormat(
          typeof flags.to === "string" ? flags.to : baseIr.sourceFormat
        );
        const output = serializeTimeline(updatedIr, targetFmt);
        const outPath = typeof flags.out === "string" ? flags.out : inferDefaultOutputPath(timelineInput, targetFmt, "-subtitled");
        const written = await writeSerializedOutput(output, outPath);
        if (flags.json) {
          process.stdout.write(
            `${JSON.stringify(
              {
                subtitleFormat: subFmt,
                mode,
                cueCount: getSubtitleClips(updatedIr).length,
                targetFormat: targetFmt,
                writtenFiles: written
              },
              null,
              2
            )}
`
          );
          return 0;
        }
        process.stdout.write(
          [
            `\u2713 Injected ${getSubtitleClips(updatedIr).length} ${subFmt.toUpperCase()} cue(s) (${mode}) \u2192 ${targetFmt}`,
            ...written.map((f) => `  Output: ${f}`)
          ].join("\n") + "\n"
        );
        return 0;
      }
      case "markers": {
        const subCmd = positional[1];
        if (!subCmd) {
          throw new Error(
            "Usage:\n  cutbridge markers export <timeline> [-o <markers.csv>]\n  cutbridge markers import <timeline> <markers.csv> [--mode merge|replace] [--to <fmt>] [-o <out>]\n  cutbridge markers list <timeline> [--json]"
          );
        }
        if (subCmd === "export") {
          const input = positional[2];
          if (!input) throw new Error("Usage: cutbridge markers export <timeline> [-o <markers.csv>]");
          const { ir: ir2 } = readTimelineFile(input);
          const csv2 = serializeMarkersCsv(ir2);
          if (typeof flags.out === "string") {
            const outAbs = resolve7(flags.out);
            await writeFile3(outAbs, csv2, "utf8");
            process.stdout.write(`\u2713 Exported ${ir2.markers.length} marker(s) \u2192 ${outAbs}
`);
          } else {
            process.stdout.write(csv2);
          }
          return 0;
        }
        if (subCmd === "import") {
          const timelineInput = positional[2];
          const csvInput = positional[3];
          if (!timelineInput || !csvInput) {
            throw new Error(
              "Usage: cutbridge markers import <timeline> <markers.csv> [--mode merge|replace] [--to <fmt>] [-o <out>]"
            );
          }
          const { ir: baseIr } = readTimelineFile(timelineInput);
          const csvText = readFileSync5(resolve7(csvInput), "utf8");
          const mode = flags.mode === "replace" ? "replace" : "merge";
          const updatedIr = importMarkersCsv(baseIr, csvText, mode);
          const targetFmt = normalizeFormat(
            typeof flags.to === "string" ? flags.to : baseIr.sourceFormat
          );
          const output = serializeTimeline(updatedIr, targetFmt);
          const outPath = typeof flags.out === "string" ? flags.out : inferDefaultOutputPath(timelineInput, targetFmt, "-markers");
          const written = await writeSerializedOutput(output, outPath);
          if (flags.json) {
            process.stdout.write(
              `${JSON.stringify(
                {
                  mode,
                  markerCount: updatedIr.markers.length,
                  targetFormat: targetFmt,
                  writtenFiles: written
                },
                null,
                2
              )}
`
            );
            return 0;
          }
          process.stdout.write(
            [
              `\u2713 Imported Resolve Marker CSV (${mode}, ${updatedIr.markers.length} total markers) \u2192 ${targetFmt}`,
              ...written.map((f) => `  Output: ${f}`)
            ].join("\n") + "\n"
          );
          return 0;
        }
        if (subCmd === "list") {
          const input = positional[2];
          if (!input) throw new Error("Usage: cutbridge markers list <timeline> [--json]");
          const { ir: ir2 } = readTimelineFile(input);
          if (flags.json) {
            process.stdout.write(
              `${JSON.stringify(
                ir2.markers.map((m) => ({
                  id: m.id,
                  timecode: formatTimecode(m.time, ir2.fps),
                  timeSec: Math.round(toSeconds(m.time) * 1e3) / 1e3,
                  color: m.color,
                  name: m.name,
                  note: m.note
                })),
                null,
                2
              )}
`
            );
            return 0;
          }
          if (ir2.markers.length === 0) {
            process.stdout.write("No markers found.\n");
            return 0;
          }
          for (const m of ir2.markers) {
            process.stdout.write(
              `  ${formatTimecode(m.time, ir2.fps)}  [${m.color}]  ${m.name}${m.note ? ` \u2014 ${m.note}` : ""}
`
            );
          }
          return 0;
        }
        const { ir } = readTimelineFile(subCmd);
        const csv = serializeMarkersCsv(ir);
        if (typeof flags.out === "string") {
          const outAbs = resolve7(flags.out);
          await writeFile3(outAbs, csv, "utf8");
          process.stdout.write(`\u2713 Exported ${ir.markers.length} marker(s) \u2192 ${outAbs}
`);
        } else {
          process.stdout.write(csv);
        }
        return 0;
      }
      case "scan": {
        const rootDir = positional[1];
        const result = scanLocalDrafts(rootDir);
        if (flags.json) {
          process.stdout.write(`${JSON.stringify(result, null, 2)}
`);
          return 0;
        }
        if (result.drafts.length === 0) {
          process.stdout.write(
            `No CapCut / Jianying drafts found${rootDir ? ` in ${resolve7(rootDir)}` : " in default OS locations"}.
`
          );
          return 0;
        }
        process.stdout.write(`Found ${result.drafts.length} draft(s):
`);
        for (const d of result.drafts) {
          const badge = d.status === "ready" ? "READY" : d.status === "encrypted_with_fallback" ? "ENCRYPTED (template.json fallback)" : "ENCRYPTED";
          const meta = [
            d.app,
            d.durationSec !== void 0 ? `${d.durationSec}s` : void 0,
            d.fps !== void 0 ? `${d.fps}fps` : void 0,
            d.trackCount !== void 0 ? `${d.trackCount} tracks` : void 0
          ].filter(Boolean).join(" \xB7 ");
          process.stdout.write(`  [${badge}] ${d.name} (${meta})
    ${d.folderPath}
`);
        }
        return 0;
      }
      case "ui": {
        const port = typeof flags.port === "string" ? Number(flags.port) || 7878 : 7878;
        const host = typeof flags.host === "string" ? flags.host : "127.0.0.1";
        const preloadPath = typeof flags.load === "string" ? flags.load : void 0;
        const server = await startUiServer({ port, host, preloadPath });
        process.stdout.write(
          `CutBridge Visual Timeline Studio running at ${server.url}
Press Ctrl+C to stop.
`
        );
        await new Promise((resolvePromise) => {
          const shutdown = () => {
            server.close().then(() => resolvePromise());
          };
          process.on("SIGINT", shutdown);
          process.on("SIGTERM", shutdown);
        });
        return 0;
      }
      case "mcp": {
        startMcpStdioServer();
        await new Promise(() => {
        });
        return 0;
      }
      default:
        throw new Error(`Unknown command "${cmd}". Run \`cutbridge --help\` for usage.`);
    }
  } catch (err) {
    process.stderr.write(`Error: ${err instanceof Error ? err.message : String(err)}
`);
    return 1;
  }
}
var isMain = process.argv[1] && (process.argv[1].endsWith("cli.js") || process.argv[1].endsWith("cli.ts") || process.argv[1].endsWith("cutbridge"));
if (isMain) {
  runCli(process.argv.slice(2)).then((code) => {
    if (code !== 0) process.exit(code);
  });
}
export {
  runCli
};
//# sourceMappingURL=cli.js.map