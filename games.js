function toggleMenu() {
  const menu = document.getElementById('dropdown');
  menu.style.display = (menu.style.display === 'block') ? 'none' : 'block';
}

window.addEventListener('click', function(e) {
  if (!e.target.matches('.dots-btn')) {
    document.getElementById('dropdown').style.display = 'none';
  }
});

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
let currentGame = null, gameRunning = false, gameOver = false, score = 0, frame = 0;
let dino = { x: 50, y: 240, width: 30, height: 30, dy: 0, jumpPower: -11, gravity: 0.6, grounded: true };
let obstacles = [], gameSpeed = 5;
let bird = { x: 100, y: 150, radius: 13, dy: 0, flapPower: -6.5, gravity: 0.35 };
let pipes = [];

function openGame(type) {
  currentGame = type;
  document.getElementById('game-box').style.display = 'flex';
  document.getElementById('game-title').innerText = type === 'dino' ? '🦖 Dino Runner' : '🐦 Flappy Bird';
  document.getElementById('game-hint').innerHTML = type === 'dino' ? 'Drücke <b>Leertaste</b> oder <b>tippe</b> zum Springen!' : 'Drücke <b>Leertaste</b> oder <b>tippe</b> zum Fliegen!';
  resetGame();
  gameRunning = true;
  loop();
}

function closeGame() {
  document.getElementById('game-box').style.display = 'none';
  gameRunning = false;
}

function resetGame() {
  score = 0; frame = 0; gameOver = false;
  if (currentGame === 'dino') {
    dino.y = 240; dino.dy = 0; dino.grounded = true; obstacles = []; gameSpeed = 5;
  } else {
    bird.y = 150; bird.dy = 0; pipes = [];
  }
}

function action() {
  if (!gameRunning) return;
  if (gameOver) { resetGame(); loop(); return; }
  if (currentGame === 'dino' && dino.grounded) { dino.dy = dino.jumpPower; dino.grounded = false; }
  else if (currentGame === 'flappy') { bird.dy = bird.flapPower; }
}

window.addEventListener('keydown', e => { if (e.code === 'Space' && gameRunning) { e.preventDefault(); action(); } });
canvas.addEventListener('touchstart', e => { e.preventDefault(); action(); });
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

function loop() {
  if (!gameRunning) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  currentGame === 'dino' ? updateDino() : updateFlappy();
  if (gameOver) { drawGameOver(); return; }
  requestAnimationFrame(loop);
}
