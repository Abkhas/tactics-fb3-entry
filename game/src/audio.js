// Sound: small synthesised tones, no files. A warm chime for the sun moving, a short thud for a
// landed hit, a thin miss, and a low bell when a unit falls. All optional: the game is silent if
// the browser blocks audio until the first click.

let ctx = null;

function audio() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  const ac = audio();
  if (!ac || ac.state === 'suspended') return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ac.currentTime + dur);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(g).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const SFX = {
  hit: () => tone(180, 0.12, 'triangle', 0.09, -80),
  miss: () => tone(420, 0.08, 'sine', 0.04, 180),
  kill: () => {
    tone(140, 0.18, 'triangle', 0.09, -60);
    setTimeout(() => tone(90, 0.3, 'sine', 0.06, -30), 90);
  },
  sun: () => {
    tone(523, 0.16, 'sine', 0.05);
    setTimeout(() => tone(659, 0.2, 'sine', 0.045), 90);
  },
  select: () => tone(660, 0.05, 'sine', 0.03),
  draft: () => {
    tone(392, 0.1, 'sine', 0.05);
    setTimeout(() => tone(587, 0.14, 'sine', 0.05), 70);
    setTimeout(() => tone(784, 0.18, 'sine', 0.05), 140);
  },
  lose: () => tone(160, 0.6, 'sine', 0.07, -80),
};
