// Moonpetal Garden: tiny WebAudio blips, no sound files, so the game stays offline.
let ctx = null;
function audio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
function blip(freq, dur, type, vol) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(gain); gain.connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + dur);
}
export const sfx = {
  plant() { blip(320, 0.12, 'triangle', 0.12); blip(480, 0.1, 'sine', 0.08); },
  water() { blip(900, 0.18, 'sine', 0.07); setTimeout(() => blip(700, 0.15, 'sine', 0.06), 70); },
  harvest() { blip(523, 0.1, 'triangle', 0.12); setTimeout(() => blip(659, 0.1, 'triangle', 0.12), 80); setTimeout(() => blip(784, 0.16, 'triangle', 0.12), 160); },
  coin() { blip(1046, 0.12, 'square', 0.05); },
  error() { blip(160, 0.15, 'sawtooth', 0.05); },
  day() { blip(392, 0.12, 'sine', 0.08); setTimeout(() => blip(523, 0.18, 'sine', 0.08), 110); },
};
