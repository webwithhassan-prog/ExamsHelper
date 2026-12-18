// Web Audio API Synthesizer and Confetti Helpers
import confetti from 'canvas-confetti';

let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(freq, type = 'sine', duration = 0.2, gainValue = 0.15) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(gainValue, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    // AudioContext blocked or not supported
  }
}

export function playLevelUpChime() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        playTone(freq, 'triangle', 0.35, 0.2);
      }, idx * 75);
    });
  } catch (e) {}
}

export function playSuccessChime() {
  try {
    const notes = [659.25, 880.0]; // E5, A5
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        playTone(freq, 'sine', 0.25, 0.18);
      }, idx * 70);
    });
  } catch (e) {}
}

export function playWrongThud() {
  try {
    playTone(180, 'sawtooth', 0.2, 0.12);
  } catch (e) {}
}

export function playCardFlipSound() {
  try {
    playTone(400, 'sine', 0.08, 0.08);
  } catch (e) {}
}

export function triggerConfettiBurst() {
  try {
    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#6366F1', '#10B981', '#F59E0B', '#3B82F6', '#EC4899'],
      disableForReducedMotion: true,
    });
  } catch (e) {}
}

export function triggerDualCannons() {
  try {
    const end = Date.now() + 1.2 * 1000;
    const colors = ['#6366F1', '#10B981', '#F59E0B', '#06B6D4'];

    (function frame() {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.75 },
        colors: colors,
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.75 },
        colors: colors,
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    })();
  } catch (e) {}
}

// SoundSynth object compatible with ExamBlitzPage
export const soundSynth = {
  init: () => getAudioContext(),
  playSuccess: () => playSuccessChime(),
  playError: () => playWrongThud(),
  playCombo: () => {
    playTone(880, 'triangle', 0.15, 0.2);
    setTimeout(() => playTone(1174.66, 'triangle', 0.25, 0.22), 80);
  },
  playLevelUp: () => playLevelUpChime(),
  playTick: () => playTone(600, 'sine', 0.04, 0.06),
  playClick: () => playTone(1200, 'sine', 0.04, 0.08),
  startAmbient: (type = 'gamma', volume = 0.5) => {
    if (!focusIsPlaying) toggleFocusSynth();
  },
  stopAmbient: () => {
    if (focusIsPlaying) toggleFocusSynth();
  },
  setAmbientVolume: (vol) => {
    try {
      const ctx = getAudioContext();
      if (focusGain && ctx) {
        focusGain.gain.setValueAtTime(Math.max(0.0001, vol * 0.1), ctx.currentTime);
      }
    } catch (e) {}
  },
};

// -------------------------------------------------------------
// 40Hz Binaural Gamma Focus Synth & Hostel Noise Blocker (Phase 42)
// -------------------------------------------------------------
let focusGain = null;
let oscCarrierLeft = null;
let oscCarrierRight = null;
let focusIsPlaying = false;

export function toggleFocusSynth() {
  const ctx = getAudioContext();
  if (!ctx) return false;

  if (focusIsPlaying) {
    try {
      if (focusGain) {
        focusGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
      }
      setTimeout(() => {
        if (oscCarrierLeft) { oscCarrierLeft.stop(); oscCarrierLeft.disconnect(); oscCarrierLeft = null; }
        if (oscCarrierRight) { oscCarrierRight.stop(); oscCarrierRight.disconnect(); oscCarrierRight = null; }
        if (focusGain) { focusGain.disconnect(); focusGain = null; }
      }, 350);
    } catch (e) {}
    focusIsPlaying = false;
    return false;
  } else {
    try {
      focusGain = ctx.createGain();
      focusGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      focusGain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.5);

      const merger = ctx.createChannelMerger(2);

      // Left: 200 Hz, Right: 240 Hz => 40 Hz Gamma binaural beat
      oscCarrierLeft = ctx.createOscillator();
      oscCarrierLeft.type = 'sine';
      oscCarrierLeft.frequency.setValueAtTime(200, ctx.currentTime);

      oscCarrierRight = ctx.createOscillator();
      oscCarrierRight.type = 'sine';
      oscCarrierRight.frequency.setValueAtTime(240, ctx.currentTime);

      oscCarrierLeft.connect(merger, 0, 0);
      oscCarrierRight.connect(merger, 0, 1);
      merger.connect(focusGain);
      focusGain.connect(ctx.destination);

      oscCarrierLeft.start();
      oscCarrierRight.start();
      focusIsPlaying = true;
      return true;
    } catch (e) {
      return false;
    }
  }
}

export function isFocusSynthActive() {
  return focusIsPlaying;
}
