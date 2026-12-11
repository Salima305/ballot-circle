// Sounds for the voting kiosk, made with the Web Audio API (no audio files).
// Browsers only allow sound after the user has clicked something, so the
// audio context is created on the first click (selecting a candidate).

let audioContext = null;

const getAudioContext = () => {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!audioContext) {
    audioContext = new AudioContextClass();
  }
  if (audioContext.state === "suspended") {
    audioContext.resume();
  }
  return audioContext;
};

const playTone = ({ frequency, duration, volume }) => {
  try {
    const context = getAudioContext();
    if (!context) return;

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;

    oscillator.type = "square";
    oscillator.frequency.value = frequency;

    // Short fade in and out so the sound starts and stops without a click.
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.setValueAtTime(volume, now + duration - 0.03);
    gain.gain.linearRampToValueAtTime(0, now + duration);

    oscillator.connect(gain).connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  } catch {
    // Sound is a nice extra; voting must never fail because of it.
  }
};

// A soft tick when a candidate button is pressed.
export const playSelectTick = () =>
  playTone({ frequency: 1200, duration: 0.05, volume: 0.05 });

// The long beep once the ballot is recorded, like a voting machine.
export const playVoteRecordedBeep = () =>
  playTone({ frequency: 1000, duration: 1.2, volume: 0.08 });
