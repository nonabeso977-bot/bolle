let audioContext;
let masterGain;
let musicPlaying = false;
let musicTimer;

function startMusic() {
  if (musicPlaying) return;

  audioContext = new (window.AudioContext || window.webkitAudioContext)();

  masterGain = audioContext.createGain();
  masterGain.gain.value = 0.04;
  masterGain.connect(audioContext.destination);

  musicPlaying = true;
  playAmbient();
}

function playAmbient() {
  if (!musicPlaying) return;

  const notes = [261.63, 329.63, 392.00, 523.25];
  const note = notes[Math.floor(Math.random() * notes.length)];

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = note;

  gain.gain.setValueAtTime(0, audioContext.currentTime);
  gain.gain.linearRampToValueAtTime(0.04, audioContext.currentTime + 2);
  gain.gain.linearRampToValueAtTime(0, audioContext.currentTime + 6);

  oscillator.connect(gain);
  gain.connect(masterGain);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + 6);

  musicTimer = setTimeout(playAmbient, 3000);
}

function stopMusic() {
  musicPlaying = false;

  clearTimeout(musicTimer);

  if (audioContext) {
    audioContext.close();
    audioContext = null;
  }
}
