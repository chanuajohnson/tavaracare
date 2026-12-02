// Gentle, synthesised background sound for guide reels (no external files, no licensing).
// Caregiving content suits calm, warm sound: soft piano-like pads, slow tempo, light
// chimes on transitions. Avoid alarms, hospital beeps, heartbeat monitors or upbeat
// "ad" music, which read as clinical or salesy for families and caregivers.
export type GuideSound = "none" | "warm_pad" | "soft_chimes" | "gentle_pulse";
export const GUIDE_SOUNDS: { id: GuideSound; label: string; hint: string }[] = [
  { id: "none", label: "No sound", hint: "Silent. Add music in Instagram or TikTok instead." },
  { id: "warm_pad", label: "Warm pad", hint: "Soft, steady chords. Calm and reassuring." },
  { id: "soft_chimes", label: "Soft chimes", hint: "Warm chords with a light chime on each new slide." },
  { id: "gentle_pulse", label: "Gentle pulse", hint: "Slow, hopeful piano-like notes. Good for step-by-step guides." },
];

// C major family: Cmaj7, Am7, Fmaj7, G6 (Hz)
const CHORDS = [[261.6, 329.6, 392, 493.9], [220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 329.6]];
const BELLS = [523.3, 587.3, 659.3, 784, 880];

function tone(ac: BaseAudioContext, out: AudioNode, f: number, t0: number, dur: number, peak: number, type: OscillatorType, attack: number) {
  const o = ac.createOscillator(); const g = ac.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(out); o.start(t0); o.stop(t0 + dur + 0.05);
  return o;
}

/**
 * Schedule sound from reel time `from` to `total`. Returns a stop() function.
 * `starts` holds each slide start time, so transitions follow slide timing.
 */
export function playGuideSound(ac: AudioContext, dest: AudioNode, kind: GuideSound, from: number, total: number, starts: number[]): () => void {
  if (kind === "none") return () => {};
  const master = ac.createGain(); master.gain.value = 0.9;
  const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1800;
  master.connect(lp).connect(dest);
  const now = ac.currentTime + 0.05;
  const oscs: OscillatorNode[] = [];
  for (let i = 0; i < starts.length - 1; i++) {
    const s0 = starts[i], s1 = Math.min(total, starts[i + 1]);
    if (s1 <= from) continue;
    const slideSeconds = s1 - s0;
    const start = Math.max(0, s0 - from);
    const t0 = now + start; const dur = Math.min(slideSeconds, s1 - Math.max(from, s0)) + 0.6;
    const chord = CHORDS[i % CHORDS.length];
    if (kind === "warm_pad" || kind === "soft_chimes") {
      chord.forEach((f) => oscs.push(tone(ac, master, f / 2, t0, dur, 0.05, "sine", 0.8)));
      chord.slice(0, 2).forEach((f) => oscs.push(tone(ac, master, f, t0, dur, 0.02, "triangle", 1)));
    }
    if (kind === "soft_chimes" && start >= 0 && s0 >= from) {
      oscs.push(tone(ac, master, BELLS[i % BELLS.length] * 2, t0, 1.8, 0.05, "sine", 0.01));
    }
    if (kind === "gentle_pulse") {
      chord.forEach((f, j) => oscs.push(tone(ac, master, f, t0 + j * (slideSeconds / 4), 1.6, 0.07, "triangle", 0.02)));
      oscs.push(tone(ac, master, chord[0] / 2, t0, dur, 0.04, "sine", 0.6));
    }
  }
  const endAt = now + (total - from);
  master.gain.setValueAtTime(0.9, Math.max(now, endAt - 1));
  master.gain.linearRampToValueAtTime(0.0001, endAt);
  return () => { oscs.forEach((o) => { try { o.stop(); } catch { /* already stopped */ } }); master.disconnect(); };
}
