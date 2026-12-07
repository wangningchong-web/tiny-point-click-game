// Lanternlight — sound: tiny synthesized cues on WebAudio, no audio files.
// A soft blip for a click, a chime for a pickup, a crackle for the spark, and a
// warm chord when the lamp catches. Nothing plays before the first gesture.

let context = null;

function ac() {
  if (!context) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    context = new AC();
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

function tone(freq, dur, type, gain, when = 0) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + when;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playClick() {
  tone(620, 0.08, 'sine', 0.05);
}

export function playPickup() {
  tone(523, 0.14, 'sine', 0.07);
  tone(784, 0.2, 'sine', 0.06, 0.09);
}

export function playSpark() {
  tone(1800, 0.05, 'square', 0.03);
  tone(2400, 0.06, 'square', 0.025, 0.05);
  tone(392, 0.3, 'sine', 0.06, 0.1);
}

export function playIgnite() {
  tone(262, 0.7, 'sine', 0.07);
  tone(330, 0.7, 'sine', 0.06, 0.08);
  tone(392, 0.9, 'sine', 0.06, 0.16);
  tone(523, 1.1, 'sine', 0.05, 0.24);
}
