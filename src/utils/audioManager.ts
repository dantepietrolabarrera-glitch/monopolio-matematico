// Ambient audio system using Web Audio API - generates math-themed classical music
let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let ambientNodes: OscillatorNode[] = [];
let isMuted = false;

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.12;
    masterGain.connect(audioCtx.destination);
  }
  return audioCtx;
}

// Fibonacci-based pentatonic scale frequencies (mathematically harmonic)
const PENTATONIC = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
const CHORD_PROGRESSIONS = [
  [0, 2, 4], // I
  [1, 3, 5], // II
  [2, 4, 6], // III
  [0, 2, 4], // I
];

function createPad(freq: number, gain = 0.04, duration = 8): OscillatorNode {
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = 'sine';
  osc.frequency.value = freq;

  filter.type = 'lowpass';
  filter.frequency.value = 800;
  filter.Q.value = 0.5;

  gainNode.gain.setValueAtTime(0, ctx.currentTime);
  gainNode.gain.linearRampToValueAtTime(gain, ctx.currentTime + 2);
  gainNode.gain.linearRampToValueAtTime(gain * 0.7, ctx.currentTime + duration - 2);
  gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + duration);

  osc.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(masterGain!);

  osc.start();
  osc.stop(ctx.currentTime + duration);
  return osc;
}

let chordIdx = 0;
let ambientInterval: ReturnType<typeof setInterval> | null = null;

export function startAmbientMusic() {
  if (isMuted) return;
  const ctx = getCtx();
  if (ctx.state === 'suspended') ctx.resume();

  if (ambientInterval) return;

  const playChord = () => {
    if (isMuted) return;
    const chord = CHORD_PROGRESSIONS[chordIdx % CHORD_PROGRESSIONS.length];
    chord.forEach((noteIdx, i) => {
      const baseFreq = PENTATONIC[noteIdx % PENTATONIC.length];
      const freq = i === 0 ? baseFreq / 2 : baseFreq;
      const osc = createPad(freq, 0.03 + i * 0.01, 7);
      ambientNodes.push(osc);
    });
    chordIdx++;
    // Clean up: keep array small
    if (ambientNodes.length > 20) ambientNodes = ambientNodes.slice(-20);
  };

  playChord();
  ambientInterval = setInterval(playChord, 6000);
}

export function stopAmbientMusic() {
  if (ambientInterval) {
    clearInterval(ambientInterval);
    ambientInterval = null;
  }
  ambientNodes.forEach(n => { try { n.stop(); } catch {} });
  ambientNodes = [];
}

export function setMuted(mute: boolean) {
  isMuted = mute;
  if (masterGain) {
    masterGain.gain.linearRampToValueAtTime(mute ? 0 : 0.12, getCtx().currentTime + 0.5);
  }
  if (mute) {
    stopAmbientMusic();
  } else {
    startAmbientMusic();
  }
}

// Sound effects
function playTone(freq: number, duration: number, type: OscillatorType = 'sine', gain = 0.15) {
  if (isMuted) return;
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gainNode.gain.setValueAtTime(gain, ctx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gainNode);
  gainNode.connect(masterGain!);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

export const sfx = {
  diceRoll: () => {
    [200, 300, 250, 350].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.08, 'square', 0.1), i * 60);
    });
  },
  correct: () => {
    [523.25, 659.25, 783.99].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.3, 'sine', 0.15), i * 120);
    });
  },
  wrong: () => {
    [200, 180, 160].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.2, 'sawtooth', 0.08), i * 100);
    });
  },
  coinCollect: () => {
    [880, 1046.50].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.15, 'sine', 0.12), i * 80);
    });
  },
  cardFlip: () => {
    playTone(600, 0.1, 'triangle', 0.1);
  },
  purchase: () => {
    [392, 523.25, 659.25, 783.99].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.25, 'sine', 0.12), i * 100);
    });
  },
  jail: () => {
    [150, 130, 110].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.4, 'sawtooth', 0.1), i * 150);
    });
  },
};
