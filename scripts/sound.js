/* ============================================================
   Sound + haptics
   Short synthesized ticks (Web Audio, no audio files) and
   phone vibration where the browser supports it.
   ============================================================ */

let audioContext = null;

/* Browsers only allow audio after a tap, so call this from the spin handler */
export function unlockAudio() {
  try {
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    audioContext.resume();
  } catch (error) {
    audioContext = null;
  }
}

export function playTick({ enabled, pitch = 1700, length = 0.025, volume = 0.06 } = {}) {
  if (!enabled || !audioContext) return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "square";
  oscillator.frequency.value = pitch;
  gain.gain.setValueAtTime(volume, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + length);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + length);
}

export function buzz(pattern) {
  try {
    if (navigator.vibrate) navigator.vibrate(pattern);
  } catch (error) {
    // Vibration isn't available (iPhone, desktop); nothing to do
  }
}
