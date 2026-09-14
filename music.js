let audioContext = null;
let masterGain = null;
let musicPlaying = false;
let musicTimer = null;

function startMusic() {
  if (musicPlaying) return;

  audioContext = new (window.AudioContext || window.webkitAudioContext)();

  masterGain = audioContext.createGain();

  // مستوى الموسيقى
  masterGain.gain.value = 0.18;

  masterGain.connect(audioContext.destination);

  musicPlaying = true;

  playAmbient();
}

function playAmbient() {
  if (!musicPlaying || !audioContext) return;

  const notes = [
    261.63,
    293.66,
    329.63,
    392.00,
    440.00,
    523.25
  ];

  const note =
    notes[Math.floor(Math.random() * notes.length)];

  const oscillator =
    audioContext.createOscillator();

  const gain =
    audioContext.createGain();

  oscillator.type = "sine";

  oscillator.frequency.value = note;

  const now =
    audioContext.currentTime;

  // دخول النغمة بهدوء
  gain.gain.setValueAtTime(0, now);

  gain.gain.linearRampToValueAtTime(
    0.12,
    now + 2
  );

  // خروج النغمة بهدوء
  gain.gain.linearRampToValueAtTime(
    0,
    now + 6
  );

  oscillator.connect(gain);

  gain.connect(masterGain);

  oscillator.start(now);

  oscillator.stop(now + 6);

  musicTimer =
    setTimeout(playAmbient, 3000);
}

function stopMusic() {
  musicPlaying = false;

  clearTimeout(musicTimer);

  musicTimer = null;

  if (audioContext) {
    audioContext.close();

    audioContext = null;
  }
}