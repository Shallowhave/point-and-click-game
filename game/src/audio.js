// Tiny procedural sounds for The Last Light of Gull Rock, made with WebAudio alone:
// no audio files, no network. One job only: blips and chimes.

export function makeSounds() {
  let ctx = null;
  let unlocked = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    return ctx;
  }

  function tone(freq, dur, type, gain, when) {
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ac.currentTime + (when || 0));
    g.gain.exponentialRampToValueAtTime(gain || 0.08, ac.currentTime + (when || 0) + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + (when || 0) + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(ac.currentTime + (when || 0));
    osc.stop(ac.currentTime + (when || 0) + dur + 0.05);
  }

  return {
    unlock() {
      const ac = ensure();
      if (ac && ac.state === 'suspended') ac.resume();
      unlocked = true;
    },
    click() {
      if (unlocked) tone(660, 0.08, 'triangle', 0.05);
    },
    step() {
      if (unlocked) tone(330, 0.06, 'sine', 0.04);
    },
    thud() {
      if (unlocked) tone(140, 0.15, 'sine', 0.09);
    },
    chime() {
      if (!unlocked) return;
      tone(523, 0.25, 'sine', 0.07);
      tone(784, 0.35, 'sine', 0.06, 0.09);
    },
    fanfare() {
      if (!unlocked) return;
      tone(523, 0.3, 'triangle', 0.08);
      tone(659, 0.3, 'triangle', 0.08, 0.12);
      tone(784, 0.5, 'triangle', 0.09, 0.24);
      tone(1047, 0.7, 'sine', 0.07, 0.36);
    },
  };
}
