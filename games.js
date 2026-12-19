function toggleMenu() {
  const menu = document.getElementById('dropdown');
  menu.style.display = (menu.style.display === 'block') ? 'none' : 'block';
}

window.addEventListener('click', e => {
  if (!e.target.matches('.dots-btn')) document.getElementById('dropdown').style.display = 'none';
});

const canvas = document.getElementById('gameCanvas'), ctx = canvas.getContext('2d');
let currentGame = null, gameRunning = false, gameOver = false, score = 0, frame = 0;
let dino = { x: 50, y: 240, width: 30, height: 30, dy: 0, jumpPower: -11, gravity: 0.6, grounded: true }, obstacles = [], gameSpeed = 5;
let bird = { x: 100, y: 150, radius: 13, dy: 0, flapPower: -6.5, gravity: 0.35 }, pipes = [];
let snake = [], snakeDir = { x: 20, y: 0 }, nextDir = { x: 20, y: 0 }, food = { x: 200, y: 140 }, touchStartX = 0, touchStartY = 0;

function openGame(type) {
  currentGame = type;
  document.getElementById('game-box').style.display = 'flex';
  const titles = { dino: '🦖 Dino Runner', flappy: '🐦 Flappy Bird', snake: '🐍 Snake' };
  const hints = {
    dino: 'Drücke <b>Leertaste</b> oder <b>tippe</b> zum Springen!',
    flappy: 'Drücke <b>Leertaste</b> oder <b>tippe</b> zum Fliegen!',
    snake: 'Steuere mit <b>Pfeiltasten / WASD</b> oder <b>Wischen</b>!'
  };
  document.getElementById('game-title').innerText = titles[type];
  document.getElementById('game-hint').innerHTML = hints[type];
  resetGame();
  gameRunning = true;
  loop();
}

function closeGame() { document.getElementById('game-box').style.display = 'none'; gameRunning = false; }

function resetGame() {
  score = 0; frame = 0; gameOver = false;
  if (currentGame === 'dino') { dino.y = 240; dino.dy = 0; dino.grounded = true; obstacles = []; gameSpeed = 5; }
  else if (currentGame === 'flappy') { bird.y = 150; bird.dy = 0; pipes = []; }
  else if (currentGame === 'snake') {
    snake = [{ x: 140, y: 140 }, { x: 120, y: 140 }, { x: 100, y: 140 }];
    snakeDir = { x: 20, y: 0 }; nextDir = { x: 20, y: 0 }; spawnFood();
  }
}

function spawnFood() {
  food = { x: Math.floor(Math.random() * 30) * 20, y: Math.floor(Math.random() * 15) * 20 };
}

function action() {
  if (!gameRunning) return;
  if (gameOver) { resetGame(); loop(); return; }
  if (currentGame === 'dino' && dino.grounded) { dino.dy = dino.jumpPower; dino.grounded = false; }
  else if (currentGame === 'flappy') { bird.dy = bird.flapPower; }
}

window.addEventListener('keydown', e => {
  if (!gameRunning) return;
  if (e.code === 'Space') { e.preventDefault(); action(); }
  if (currentGame === 'snake') {
    if ((e.key === 'ArrowUp' || e.key === 'w') && snakeDir.y === 0) nextDir = { x: 0, y: -20 };
    if ((e.key === 'ArrowDown' || e.key === 's') && snakeDir.y === 0) nextDir = { x: 0, y: 20 };
    if ((e.key === 'ArrowLeft' || e.key === 'a') && snakeDir.x === 0) nextDir = { x: -20, y: 0 };
    if ((e.key === 'ArrowRight' || e.key === 'd') && snakeDir.x === 0) nextDir = { x: 20, y: 0 };
  }
});

canvas.addEventListener('touchstart', e => {
  e.preventDefault();
  if (currentGame === 'snake' && !gameOver) { touchStartX = e.touches[0].clientX; touchStartY = e.touches[0].clientY; }
  else action();
});

canvas.addEventListener('touchend', e => {
  if (currentGame !== 'snake' || gameOver) return;
  let dx = e.changedTouches[0].clientX - touchStartX, dy = e.changedTouches[0].clientY - touchStartY;
  if (Math.abs(dx) > Math.abs(dy)) {
    if (dx > 20 && snakeDir.x === 0) nextDir = { x: 20, y: 0 };
    else if (dx < -20 && snakeDir.x === 0) nextDir = { x: -20, y: 0 };
  } else {
    if (dy > 20 && snakeDir.y === 0) nextDir = { x: 0, y: 20 };
    else if (dy < -20 && snakeDir.y === 0) nextDir = { x: 0, y: -20 };
  }
});

canvas.addEventListener('mousedown', action);

function drawGameOver() {
  ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'white'; ctx.font = 'bold 26px Arial'; ctx.textAlign = 'center';
  ctx.fillText('GAME OVER!', canvas.width / 2, 135);
  ctx.font = '15px Arial'; ctx.fillText('Drücke Leertaste oder tippe zum Neustarten', canvas.width / 2, 165);
  ctx.textAlign = 'left';
}

function updateDino() {
  ctx.strokeStyle = '#4b5563'; ctx.beginPath(); ctx.moveTo(0, 270); ctx.lineTo(canvas.width, 270); ctx.stroke();
  dino.dy += dino.gravity; dino.y += dino.dy;
  if (dino.y >= 240) { dino.y = 240; dino.dy = 0; dino.grounded = true; }
  ctx.fillStyle = '#38bdf8'; ctx.fillRect(dino.x, dino.y, dino.width, dino.height);
  frame++;
  if (frame % Math.floor(Math.random() * 55 + 65) === 0) obstacles.push({ x: canvas.width, y: 245, width: 18, height: 25 });
  ctx.fillStyle = '#ef4444';
  for (let obs of obstacles) {
    obs.x -= gameSpeed; ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
    if (dino.x < obs.x + obs.width && dino.x + dino.width > obs.x && dino.y < obs.y + obs.height && dino.y + dino.height > obs.y) gameOver = true;
  }
  obstacles = obstacles.filter(obs => obs.x + obs.width > 0);
  score++; if (score % 300 === 0) gameSpeed += 0.5;
  ctx.fillStyle = 'white'; ctx.font = '16px Arial'; ctx.fillText('Punkte: ' + Math.floor(score / 5), 15, 28);
}

function updateFlappy() {
  bird.dy += bird.gravity; bird.y += bird.dy;
  ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(bird.x, bird.y, bird.radius, 0, Math.PI * 2); ctx.fill();
  if (bird.y + bird.radius > canvas.height || bird.y - bird.radius < 0) gameOver = true;
  frame++;
  if (frame % 105 === 0) {
    let gap = 95, topHeight = Math.floor(Math.random() * (canvas.height - gap - 80)) + 40;
    pipes.push({ x: canvas.width, top: topHeight, bottom: topHeight + gap, width: 45, passed: false });
  }
  ctx.fillStyle = '#22c55e';
  for (let p of pipes) {
    p.x -= 3; ctx.fillRect(p.x, 0, p.width, p.top); ctx.fillRect(p.x, p.bottom, p.width, canvas.height - p.bottom);
    if (bird.x + bird.radius > p.x && bird.x - bird.radius < p.x + p.width && (bird.y - bird.radius < p.top || bird.y + bird.radius > p.bottom)) gameOver = true;
    if (!p.passed && p.x + p.width < bird.x) { score++; p.passed = true; }
  }
  pipes = pipes.filter(p => p.x + p.width > 0);
  ctx.fillStyle = 'white'; ctx.font = 'bold 18px Arial'; ctx.fillText('Punkte: ' + score, 15, 30);
}

function updateSnake() {
  frame++;
  if (frame % 7 === 0) {
    snakeDir = nextDir;
    let head = { x: snake[0].x + snakeDir.x, y: snake[0].y + snakeDir.y };
    if (head.x < 0 || head.x >= canvas.width || head.y < 0 || head.y >= canvas.height || snake.some(s => s.x === head.x && s.y === head.y)) {
      gameOver = true;
    } else {
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) { score++; spawnFood(); }
      else snake.pop();
    }
  }
  ctx.fillStyle = '#ef4444'; ctx.fillRect(food.x + 2, food.y + 2, 16, 16);
  snake.forEach((s, i) => { ctx.fillStyle = i === 0 ? '#4ade80' : '#22c55e'; ctx.fillRect(s.x + 1, s.y + 1, 18, 18); });
  ctx.fillStyle = 'white'; ctx.font = 'bold 18px Arial'; ctx.fillText('Punkte: ' + score, 15, 30);
}

function loop() {
  if (!gameRunning) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (currentGame === 'dino') updateDino();
  else if (currentGame === 'flappy') updateFlappy();
  else updateSnake();
  if (gameOver) { drawGameOver(); return; }
  requestAnimationFrame(loop);
}
