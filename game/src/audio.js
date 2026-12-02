// Petal Patch — sound: small synthesised effects and a gentle plucked
// music loop, all from WebAudio oscillators. Nothing is loaded from a
// file. The context starts on the first user gesture, as browsers require.

export function createAudio() {
  let ctx = null;
  let muted = false;
  let musicTimer = null;

  const ensure = () => {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  };

  const tone = (freq, at, dur, type = 'sine', vol = 0.16, slide = 0) => {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  };

  const sounds = {
    plant() { tone(300, 0, 0.1, 'triangle', 0.2, 160); tone(520, 0.05, 0.12, 'triangle', 0.14); },
    water() { for (let i = 0; i < 5; i++) tone(700 + i * 130, i * 0.045, 0.1, 'sine', 0.07, -260); },
    harvest() { tone(660, 0, 0.12, 'triangle', 0.18); tone(880, 0.08, 0.14, 'triangle', 0.18); tone(1180, 0.16, 0.2, 'triangle', 0.15); },
    clear() { tone(160, 0, 0.14, 'square', 0.1, -70); },
    coin() { tone(990, 0, 0.09, 'square', 0.07); tone(1320, 0.07, 0.16, 'square', 0.07); },
    order() { tone(523, 0, 0.12, 'triangle', 0.16); tone(659, 0.09, 0.12, 'triangle', 0.16); tone(784, 0.18, 0.22, 'triangle', 0.16); },
    error() { tone(190, 0, 0.16, 'sawtooth', 0.06, -40); },
    day() { tone(440, 0, 0.16, 'sine', 0.1); tone(587, 0.12, 0.24, 'sine', 0.1); },
    click() { tone(840, 0, 0.05, 'sine', 0.06); },
  };

  // A slow I–V–vi–IV pluck pattern in C major, one bar every 2.4 s.
  const CHORDS = [[261.6, 329.6, 392.0], [196.0, 246.9, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 349.2]];
  let bar = 0;
  const playBar = () => {
    if (!ctx || muted) return;
    const chord = CHORDS[bar % CHORDS.length];
    bar += 1;
    chord.forEach((f, i) => tone(f, i * 0.3, 0.9, 'triangle', 0.045));
    tone(chord[0] / 2, 0, 1.6, 'sine', 0.05);
  };

  return {
    unlock() {
      if (!ensure()) return;
      if (!musicTimer) {
        playBar();
        musicTimer = setInterval(playBar, 2400);
      }
    },
    play(name) {
      if (!ensure()) return;
      if (sounds[name]) sounds[name]();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() { return muted; },
  };
}
