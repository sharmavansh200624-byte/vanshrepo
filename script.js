const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const statusText = document.getElementById('gameStatus');
const birdImageInput = document.getElementById('birdImageInput');
const pillarImageInput = document.getElementById('pillarImageInput');
const startSoundInput = document.getElementById('startSoundInput');
const gameOverSoundInput = document.getElementById('gameOverSoundInput');
const bgColorInput = document.getElementById('bgColorInput');

const CANVAS_WIDTH = canvas.width;
const CANVAS_HEIGHT = canvas.height;

let animationId = null;
let gameState = 'ready';
let velocity = 0;
let birdY = CANVAS_HEIGHT / 2;
let score = 0;
let pillarTimer = 0;
let pillars = [];
let pillarGap = 180;
let pillarWidth = 80;
let pillarSpeed = 2.7;
let bgColor = '#6ec6ff';

const bird = {
  x: 110,
  y: birdY,
  width: 48,
  height: 40,
  image: new Image(),
  ready: false,
};

const pillar = {
  image: new Image(),
  ready: false,
};

const sounds = {
  start: new Audio(),
  gameOver: new Audio(),
};

bird.image.src = '';
pillar.image.src = '';

function loadDefaultAssets() {
  const birdSvg = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`
    <svg width="80" height="80" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" r="24" fill="#ffcc4d" />
      <circle cx="33" cy="34" r="5" fill="#333" />
      <path d="M53 46c-6 0-9 6-5 10 6 6 20 3 22-8 1-8-4-11-10-10-3 0-5 1-7 3Z" fill="#ff8c00" />
    </svg>`)} `;
  bird.image.src = birdSvg;
  bird.ready = true;

  const pipeSvg = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`
    <svg width="120" height="400" viewBox="0 0 120 400" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="120" height="400" rx="24" fill="#2e7d32" />
      <rect x="0" y="0" width="120" height="64" rx="24" fill="#1b5e20" />
      <rect x="0" y="336" width="120" height="64" rx="24" fill="#1b5e20" />
    </svg>`)} `;
  pillar.image.src = pipeSvg;
  pillar.ready = true;

  sounds.start.src = '';
  sounds.gameOver.src = '';
}

function resetGame() {
  cancelAnimationFrame(animationId);
  gameState = 'ready';
  velocity = 0;
  birdY = CANVAS_HEIGHT / 2;
  bird.y = birdY;
  score = 0;
  pillarTimer = 0;
  pillars = [];
  statusText.textContent = 'Press Start to play';
  draw();
}

function playSound(sound) {
  if (!sound.src) return;
  sound.currentTime = 0;
  sound.play().catch(() => undefined);
}

function spawnPillar() {
  const topHeight = 100 + Math.random() * 220;
  const bottomHeight = CANVAS_HEIGHT - topHeight - pillarGap;
  pillars.push({ x: CANVAS_WIDTH, topHeight, bottomHeight, passed: false });
}

function update() {
  if (gameState !== 'playing') return;

  velocity += 0.55;
  birdY += velocity;
  bird.y = birdY;

  pillarTimer += 1;
  if (pillarTimer > 100) {
    spawnPillar();
    pillarTimer = 0;
  }

  pillars.forEach((pipe) => {
    pipe.x -= pillarSpeed;
    if (!pipe.passed && pipe.x + pillarWidth < bird.x) {
      score += 1;
      pipe.passed = true;
    }
  });
  pillars = pillars.filter((pipe) => pipe.x + pillarWidth > -20);

  if (birdY + bird.height > CANVAS_HEIGHT || birdY < -20) {
    return endGame();
  }

  for (const pipe of pillars) {
    const collidedTop = bird.x < pipe.x + pillarWidth && bird.x + bird.width > pipe.x && birdY < pipe.topHeight;
    const collidedBottom = bird.x < pipe.x + pillarWidth && bird.x + bird.width > pipe.x && birdY + bird.height > CANVAS_HEIGHT - pipe.bottomHeight;
    if (collidedTop || collidedBottom) {
      return endGame();
    }
  }
}

function endGame() {
  gameState = 'over';
  statusText.textContent = `Game over — Score: ${score}`;
  playSound(sounds.gameOver);
}

function drawBackground() {
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#b3ecff';
  ctx.fillRect(0, CANVAS_HEIGHT - 90, CANVAS_WIDTH, 90);
}

function draw() {
  drawBackground();

  pillars.forEach((pipe) => {
    if (pillar.ready) {
      ctx.drawImage(pillar.image, pipe.x, 0, pillarWidth, pipe.topHeight);
      ctx.drawImage(pillar.image, pipe.x, CANVAS_HEIGHT - pipe.bottomHeight, pillarWidth, pipe.bottomHeight);
    } else {
      ctx.fillStyle = '#2e7d32';
      ctx.fillRect(pipe.x, 0, pillarWidth, pipe.topHeight);
      ctx.fillRect(pipe.x, CANVAS_HEIGHT - pipe.bottomHeight, pillarWidth, pipe.bottomHeight);
    }
  });

  ctx.save();
  ctx.translate(bird.x + bird.width / 2, bird.y + bird.height / 2);
  ctx.rotate(Math.min(0.5, velocity / 16));
  if (bird.ready) {
    ctx.drawImage(bird.image, -bird.width / 2, -bird.height / 2, bird.width, bird.height);
  } else {
    ctx.fillStyle = '#ffcc4d';
    ctx.beginPath();
    ctx.arc(0, 0, bird.width / 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = '#fff';
  ctx.font = '700 42px Inter, sans-serif';
  ctx.fillText(score, 24, 54);

  if (gameState !== 'over') {
    animationId = requestAnimationFrame(gameLoop);
  }
}

function gameLoop() {
  update();
  draw();
}

function startGame() {
  if (gameState === 'playing') return;
  gameState = 'playing';
  statusText.textContent = 'Playing...';
  playSound(sounds.start);
  if (pillars.length === 0) spawnPillar();
  animationId = requestAnimationFrame(gameLoop);
}

function flap() {
  if (gameState === 'ready') {
    startGame();
  }
  if (gameState !== 'over') {
    velocity = -9;
  }
}

function handleImageFile(file, target) {
  const reader = new FileReader();
  reader.onload = () => {
    target.src = reader.result;
    target.ready = false;
    target.onload = () => {
      target.ready = true;
      draw();
    };
  };
  reader.readAsDataURL(file);
}

function handleSoundFile(file, target) {
  const reader = new FileReader();
  reader.onload = () => {
    target.src = reader.result;
  };
  reader.readAsDataURL(file);
}

startBtn.addEventListener('click', () => startGame());
resetBtn.addEventListener('click', () => resetGame());

document.addEventListener('keydown', (event) => {
  if (event.code === 'Space' || event.code === 'ArrowUp') {
    event.preventDefault();
    flap();
  }
});

canvas.addEventListener('mousedown', () => flap());
canvas.addEventListener('touchstart', (event) => {
  event.preventDefault();
  flap();
});

birdImageInput.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (file) handleImageFile(file, bird.image);
});

pillarImageInput.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (file) handleImageFile(file, pillar.image);
});

startSoundInput.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (file) handleSoundFile(file, sounds.start);
});

gameOverSoundInput.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (file) handleSoundFile(file, sounds.gameOver);
});

bgColorInput.addEventListener('input', (event) => {
  bgColor = event.target.value;
  draw();
});

loadDefaultAssets();
resetGame();
