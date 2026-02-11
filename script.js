const surpriseBtn = document.getElementById('surpriseBtn');
const surprise = document.getElementById('surprise');
const audioHint = document.getElementById('audioHint');

const canvas = document.getElementById('confetti');
const ctx = canvas.getContext('2d');
const particles = [];
const MAX_PARTICLES = 320;

let audioCtx;
let masterGain;
let alreadyOpened = false;
let isPlaying = false;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function trimParticles() {
  if (particles.length > MAX_PARTICLES) {
    particles.splice(0, particles.length - MAX_PARTICLES);
  }
}

function spawnConfetti(count = 90, burst = false) {
  for (let i = 0; i < count; i += 1) {
    const startX = burst ? canvas.width / 2 + (Math.random() * 160 - 80) : Math.random() * canvas.width;
    const startY = burst ? canvas.height * 0.35 + (Math.random() * 120 - 60) : -20 - Math.random() * canvas.height;

    particles.push({
      x: startX,
      y: startY,
      size: 5 + Math.random() * 7,
      speedY: burst ? -3 + Math.random() * 5 : 1 + Math.random() * 3,
      speedX: burst ? -4 + Math.random() * 8 : -1 + Math.random() * 2,
      gravity: burst ? 0.06 + Math.random() * 0.08 : 0.02,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: -0.15 + Math.random() * 0.3,
      color: ['#ff7eb3', '#ffd166', '#8ec5fc', '#c3f584', '#ffffff'][Math.floor(Math.random() * 5)],
    });
  }

  trimParticles();
}

function drawConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles.forEach((p) => {
    p.x += p.speedX;
    p.speedY += p.gravity;
    p.y += p.speedY;
    p.rotation += p.rotationSpeed;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
    ctx.restore();

    if (p.y > canvas.height + 25) {
      p.y = -10;
      p.x = Math.random() * canvas.width;
      p.speedY = 1 + Math.random() * 3;
      p.speedX = -1 + Math.random() * 2;
      p.gravity = 0.02;
    }
  });

  requestAnimationFrame(drawConfetti);
}

function getHappyBirthdayMelody() {
  return [
    ['G4', 0.36], ['G4', 0.22], ['A4', 0.55], ['G4', 0.55], ['C5', 0.55], ['B4', 1.0],
    ['G4', 0.36], ['G4', 0.22], ['A4', 0.55], ['G4', 0.55], ['D5', 0.55], ['C5', 1.0],
    ['G4', 0.36], ['G4', 0.22], ['G5', 0.55], ['E5', 0.55], ['C5', 0.55], ['B4', 0.55], ['A4', 1.0],
    ['F5', 0.36], ['F5', 0.22], ['E5', 0.55], ['C5', 0.55], ['D5', 0.55], ['C5', 1.1],
  ];
}

function frequency(note) {
  const notes = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
  };
  return notes[note] || 440;
}

async function playHappyBirthdayInstrumental() {
  if (!audioCtx) {
    audioCtx = new window.AudioContext();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.7;
    masterGain.connect(audioCtx.destination);
  }

  if (audioCtx.state === 'suspended') {
    await audioCtx.resume();
  }

  const melody = getHappyBirthdayMelody();
  let time = audioCtx.currentTime + 0.08;

  melody.forEach(([note, duration], index) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'triangle';
    osc.frequency.value = frequency(note);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.16, time + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(gain);
    gain.connect(masterGain);

    osc.start(time);
    osc.stop(time + duration + 0.05);

    if (index % 6 === 0) {
      setTimeout(() => spawnConfetti(45, true), Math.max(0, (time - audioCtx.currentTime) * 1000));
    }

    time += duration;
  });

  return Math.max(0, Math.ceil((time - audioCtx.currentTime) * 1000));
}

surpriseBtn.addEventListener('click', async () => {
  if (isPlaying) {
    return;
  }

  if (!alreadyOpened) {
    surprise.classList.remove('hidden');
    surpriseBtn.textContent = 'Mainkan Lagi 🎶';
    alreadyOpened = true;
  }

  isPlaying = true;
  surpriseBtn.disabled = true;
  audioHint.textContent = '🎵 Instrumental Happy Birthday lagi diputar...';
  spawnConfetti(150, true);

  const durationMs = await playHappyBirthdayInstrumental();

  setTimeout(() => {
    isPlaying = false;
    surpriseBtn.disabled = false;
    audioHint.textContent = 'Klik lagi kalau mau putar musik & confetti sekali lagi ✨';
  }, durationMs + 120);
});

window.addEventListener('resize', resizeCanvas);

resizeCanvas();
spawnConfetti(70);
drawConfetti();
