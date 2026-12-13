// sfx.js — WebAudio bleeps and splashes, created only after the first user gesture.
let audioContext = null;
let muted = false;
export function unlockAudio() {
  if (audioContext) { if (audioContext.state === "suspended") audioContext.resume(); return; }
  try { audioContext = new (window.AudioContext || window.webkitAudioContext)(); } catch (err) { audioContext = null; }
}
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, duration, type, gainValue, slideTo) {
  if (!audioContext || muted) return;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime;
  osc.type = type; osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  gain.gain.setValueAtTime(gainValue, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain).connect(audioContext.destination);
  osc.start(now); osc.stop(now + duration);
}
function splashNoise(duration, gainValue) {
  if (!audioContext || muted) return;
  const length = Math.floor(audioContext.sampleRate * duration);
  const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  const filter = audioContext.createBiquadFilter();
  filter.type = "lowpass"; filter.frequency.value = 900;
  const gain = audioContext.createGain();
  gain.gain.value = gainValue;
  source.connect(filter).connect(gain).connect(audioContext.destination);
  source.start();
}
export const sfx = {
  select() { tone(660, 0.07, "sine", 0.08); },
  step() { splashNoise(0.12, 0.10); },
  flood() { splashNoise(0.3, 0.16); tone(220, 0.25, "sine", 0.05, 110); },
  hit() { tone(180, 0.14, "square", 0.10, 90); splashNoise(0.1, 0.08); },
  crit() { tone(880, 0.18, "sawtooth", 0.10, 1760); },
  miss() { tone(520, 0.16, "sine", 0.07, 300); },
  ability() { tone(440, 0.3, "triangle", 0.10, 880); splashNoise(0.35, 0.12); },
  death() { tone(320, 0.45, "triangle", 0.12, 60); },
  turn() { tone(523, 0.1, "sine", 0.06); setTimeout(() => tone(784, 0.12, "sine", 0.06), 90); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, "triangle", 0.12), i * 140)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.35, "triangle", 0.12), i * 160)); },
};
