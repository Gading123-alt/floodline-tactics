// FLOODLINE procedural audio: rain, bells and splashes from WebAudio
// oscillators and filtered noise. No audio files, nothing to download.
let ctx = null;
export function ensureAudio() {
  if (ctx) return ctx;
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.05, slide = 0) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ctx.currentTime + dur);
  g.gain.setValueAtTime(gain, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
}
export const sfx = {
  splash: () => tone(320, 0.18, 'sine', 0.04, -180),
  hit: () => tone(140, 0.16, 'square', 0.035, -60),
  bell: () => { tone(660, 0.9, 'sine', 0.05); tone(990, 0.7, 'sine', 0.025); },
  cast: () => tone(520, 0.35, 'triangle', 0.045, 260),
  victory: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.05), i * 130)),
};
