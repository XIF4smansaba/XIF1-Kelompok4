/* ============================================================================
   BAGIAN 4: AUDIO SINTESIS TRADISIONAL MADURA (WEB AUDIO API)
   ============================================================================ */
let audioCtx = null;
let bgmInterval = null;
let stepCooldown = 0;

function initAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  startMaduraBgm();
}

function startMaduraBgm() {
  if (bgmInterval) return;
  const scale = [293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
  const melodyPattern = [0, 2, 3, 4, 3, 2, 0, 1, 2, 4, 5, 4, 3, 2, 1, 0];
  let noteIdx = 0;

  bgmInterval = setInterval(() => {
    if (GameState.audioMuted || GameState.bgmVolume <= 0 || !audioCtx) return;
    const freq = scale[melodyPattern[noteIdx % melodyPattern.length]];
    noteIdx++;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = (noteIdx % 4 === 0) ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const vol = 0.045 * GameState.bgmVolume;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.7);
  }, 680);
}

function playSfx(type) {
  if (GameState.audioMuted || GameState.sfxVolume <= 0) return;
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();

  const now = audioCtx.currentTime;
  const vol = 0.16 * GameState.sfxVolume;

  if (type === 'step') {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(95 + Math.random() * 25, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.08);
    gain.gain.setValueAtTime(vol * 0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === 'chime' || type === 'unlock') {
    [523.25, 659.25, 783.99].forEach((f, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.08);
      gain.gain.setValueAtTime(vol, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.4);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.42);
    });
  } else if (type === 'correct' || type === 'artifact') {
    [440, 554.37, 659.25, 880].forEach((f, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.09);
      gain.gain.setValueAtTime(vol * 1.1, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.5);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.52);
    });
  } else if (type === 'wrong') {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.linearRampToValueAtTime(140, now + 0.25);
    gain.gain.setValueAtTime(vol * 0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  } else if (type === 'saronen') {
    [587.33, 659.25, 783.99, 659.25, 587.33].forEach((f, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now + idx * 0.14);
      gain.gain.setValueAtTime(vol * 0.55, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.18);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.2);
    });
  } else if (type === 'fanfare') {
    [523.25, 659.25, 783.99, 1046.50, 783.99, 1046.50].forEach((f, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.12);
      gain.gain.setValueAtTime(vol * 1.2, now + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.6);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.62);
    });
  }
}

function toggleAudioMute() {
  initAudio();
  GameState.audioMuted = !GameState.audioMuted;
  const icon = GameState.audioMuted ? '🔇' : '🔊';
  const label = GameState.audioMuted ? 'Audio Nonaktif' : 'Audio Aktif';
  document.getElementById('menu-audio-icon').textContent = icon;
  document.getElementById('menu-audio-label').textContent = label;
}

function updateAudioVolumes() {
  initAudio();
  const bgm = document.getElementById('slider-bgm').value;
  const sfx = document.getElementById('slider-sfx').value;
  GameState.bgmVolume = bgm / 100;
  GameState.sfxVolume = sfx / 100;
  document.getElementById('label-bgm-vol').textContent = `${bgm}%`;
  document.getElementById('label-sfx-vol').textContent = `${sfx}%`;
}