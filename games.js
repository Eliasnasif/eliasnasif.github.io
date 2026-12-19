function toggleMenu() {
  const m = document.getElementById('dropdown');
  m.style.display = m.style.display === 'block' ? 'none' : 'block';
}
window.addEventListener('click', e => { if (!e.target.matches('.dots-btn')) document.getElementById('dropdown').style.display = 'none'; });

const canvas = document.getElementById('gameCanvas'), ctx = canvas.getContext('2d');
const memBoard = document.getElementById('memoryBoard'), rpsBoard = document.getElementById('rpsBoard');
let currentGame = null, gameRunning = false, gameOver = false, score = 0, frame = 0;
let dino = { x: 50, y: 240, w: 30, h: 30, dy: 0, jump: -11, grav: 0.6, ground: true }, obs = [], speed = 5;
let bird = { x: 100, y: 150, r: 13, dy: 0, flap: -6.5, grav: 0.35 }, pipes = [];
let snake = [], dir = { x: 20, y: 0 }, nextDir = { x: 20, y: 0 }, food = { x: 200, y: 140 }, tx = 0, ty = 0;
let flipped = [], matched = 0, moves = 0, lockMem = false, punkteDu = 0, punktePc = 0;

function openGame(type) {
  currentGame = type; gameRunning = false;
  document.getElementById('game-box').style.display = 'flex';
  const titles = { dino: '🦖 Dino Runner', flappy: '🐦 Flappy Bird', snake: '🐍 Snake', memory: '🃏 Memory', rps: '✌️ Schere, Stein, Papier', ttt: '❌ Tic Tac Toe', color: '🎨 Farben erraten' };
  const hints = { dino: '<b>Leertaste</b> oder <b>Tippen</b>!', flappy: '<b>Leertaste</b> oder <b>Tippen</b>!', snake: '<b>Pfeiltasten / WASD</b> oder <b>Wischen</b>!', memory: 'Finde alle 8 Paare! Züge: 0', rps: 'Tritt gegen den Computer an!', ttt: 'Bringe 3 Symbole in eine Reihe!', color: 'Mische die Farbe links nach!' };
  document.getElementById('game-title').innerText = titles[type];
  document.getElementById('game-hint').innerHTML = hints[type];

  canvas.style.display = 'none'; memBoard.style.display = 'none'; rpsBoard.style.display = 'none';
  if (document.getElementById('tttBoard')) document.getElementById('tttBoard').style.display = 'none';
  if (document.getElementById('colorBoard')) document.getElementById('colorBoard').style.display = 'none';

  if (type === 'memory') { memBoard.style.display = 'grid'; initMemory(); }
  else if (type === 'rps') { rpsBoard.style.display = 'flex'; }
  else if (type === 'ttt') { document.getElementById('tttBoard').style.display = 'flex'; initTTT(); }
  else if (type === 'color') { document.getElementById('colorBoard').style.display = 'flex'; initColorGame(); }
  else { canvas.style.display = 'block'; resetGame(); gameRunning = true; loop(); }
}
function closeGame() { document.getElementById('game-box').style.display = 'none'; gameRunning = false; }

function spielenRPS(wahl) {
  const pcWahl = ['Schere', 'Stein', 'Papier'][Math.floor(Math.random() * 3)];
  let text = `Computer wählt ${pcWahl}. `;
  if (wahl === pcWahl) text += 'Unentschieden!';
  else if ((wahl === 'Schere' && pcWahl === 'Papier') || (wahl === 'Stein' && pcWahl === 'Schere') || (wahl === 'Papier' && pcWahl === 'Stein')) { text += 'Du gewinnst! 🎉'; punkteDu++; }
  else { text += 'Computer gewinnt! 🤖'; punktePc++; }
  document.getElementById('rps-ergebnis').innerText = text;
  document.getElementById('rps-du').innerText = punkteDu; document.getElementById('rps-pc').innerText = punktePc;
}

function initMemory() {
  memBoard.innerHTML = ''; flipped = []; matched = 0; moves = 0; lockMem = false;
  ['🦖','🐦','🐍','🚀','🔥','⚡','🎮','💎','🦖','🐦','🐍','🚀','🔥','⚡','🎮','💎'].sort(() => Math.random() - 0.5).forEach(sym => {
    const c = document.createElement('div'); c.className = 'mem-card'; c.dataset.sym = sym; c.innerText = '?';
    c.onclick = () => {
      if (lockMem || c.classList.contains('open') || c.classList.contains('matched')) return;
      c.classList.add('open'); c.innerText = c.dataset.sym; flipped.push(c);
      if (flipped.length === 2) {
        moves++; document.getElementById('game-hint').innerText = 'Finde alle 8 Paare! Züge: ' + moves;
        if (flipped[0].dataset.sym === flipped[1].dataset.sym) { flipped.forEach(x => { x.classList.remove('open'); x.classList.add('matched'); }); flipped = []; matched++; if (matched === 8) document.getElementById('game-hint').innerHTML = `🎉 <b>Gewonnen in ${moves} Zügen!</b>`; }
        else { lockMem = true; setTimeout(() => { flipped.forEach(x => { x.classList.remove('open'); x.innerText = '?'; }); flipped = []; lockMem = false; }, 700); }
      }
    };
    memBoard.appendChild(c);
  });
}

function resetGame() {
  score = 0; frame = 0; gameOver = false;
  if (currentGame === 'dino') { dino.y = 240; dino.dy = 0; dino.ground = true; obs = []; speed = 5; }
  else if (currentGame === 'flappy') { bird.y = 150; bird.dy = 0; pipes = []; }
  else if (currentGame === 'snake') { snake = [{ x: 140, y: 140 }, { x: 120, y: 140 }, { x: 100, y: 140 }]; dir = nextDir = { x: 20, y: 0 }; spawnFood(); }
}
function spawnFood() { food = { x: Math.floor(Math.random() * 30) * 20, y: Math.floor(Math.random() * 15) * 20 }; }
function action() {
  if (!gameRunning) return;
  if (gameOver) { resetGame(); loop(); return; }
  if (currentGame === 'dino' && dino.ground) { dino.dy = dino.jump; dino.ground = false; }
  else if (currentGame === 'flappy') bird.dy = bird.flap;
}
window.addEventListener('keydown', e => {
  if (!gameRunning) return;
  if (e.code === 'Space') { e.preventDefault(); action(); }
  if (currentGame === 'snake') {
    if ((e.key === 'ArrowUp' || e.key === 'w') && dir.y === 0) nextDir = { x: 0, y: -20 };
    if ((e.key === 'ArrowDown' || e.key === 's') && dir.y === 0) nextDir = { x: 0, y: 20 };
    if ((e.key === 'ArrowLeft' || e.key === 'a') && dir.x === 0) nextDir = { x: -20, y: 0 };
    if ((e.key === 'ArrowRight' || e.key === 'd') && dir.x === 0) nextDir = { x: 20, y: 0 };
  }
});
canvas.addEventListener('touchstart', e => { e.preventDefault(); if (currentGame === 'snake' && !gameOver) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; } else action(); });
canvas.addEventListener('touchend', e => {
  if (currentGame !== 'snake' || gameOver) return;
  let dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  if (Math.abs(dx) > Math.abs(dy)) { if (dx > 20 && dir.x === 0) nextDir = { x: 20, y: 0 }; else if (dx < -20 && dir.x === 0) nextDir = { x: -20, y: 0 }; }
  else { if (dy > 20 && dir.y === 0) nextDir = { x: 0, y: 20 }; else if (dy < -20 && dir.y === 0) nextDir = { x: 0, y: -20 }; }
});
canvas.addEventListener('mousedown', action);

function loop() {
  if (!gameRunning) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height); frame++;
  if (currentGame === 'dino') {
    ctx.strokeStyle = '#4b5563'; ctx.beginPath(); ctx.moveTo(0, 270); ctx.lineTo(canvas.width, 270); ctx.stroke();
    dino.dy += dino.grav; dino.y += dino.dy; if (dino.y >= 240) { dino.y = 240; dino.dy = 0; dino.ground = true; }
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(dino.x, dino.y, dino.w, dino.h);
    if (frame % Math.floor(Math.random() * 55 + 65) === 0) obs.push({ x: canvas.width, y: 245, w: 18, h: 25 });
    ctx.fillStyle = '#ef4444';
    obs.forEach(o => { o.x -= speed; ctx.fillRect(o.x, o.y, o.w, o.h); if (dino.x < o.x + o.w && dino.x + dino.w > o.x && dino.y < o.y + o.h && dino.y + dino.h > o.y) gameOver = true; });
    obs = obs.filter(o => o.x + o.w > 0); score++; if (score % 300 === 0) speed += 0.5;
    ctx.fillStyle = 'white'; ctx.font = '16px Arial'; ctx.fillText('Punkte: ' + Math.floor(score / 5), 15, 28);
  } else if (currentGame === 'flappy') {
    bird.dy += bird.grav; bird.y += bird.dy;
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(bird.x, bird.y, bird.r, 0, Math.PI * 2); ctx.fill();
    if (bird.y + bird.r > canvas.height || bird.y - bird.r < 0) gameOver = true;
    if (frame % 105 === 0) { let g = 95, t = Math.floor(Math.random() * (canvas.height - g - 80)) + 40; pipes.push({ x: canvas.width, t: t, b: t + g, w: 45, p: false }); }
    ctx.fillStyle = '#22c55e';
    pipes.forEach(p => { p.x -= 3; ctx.fillRect(p.x, 0, p.w, p.t); ctx.fillRect(p.x, p.b, p.w, canvas.height - p.b); if (bird.x + bird.r > p.x && bird.x - bird.r < p.x + p.w && (bird.y - bird.r < p.t || bird.y + bird.r > p.b)) gameOver = true; if (!p.p && p.x + p.w < bird.x) { score++; p.p = true; } });
    pipes = pipes.filter(p => p.x + p.w > 0);
    ctx.fillStyle = 'white'; ctx.font = 'bold 18px Arial'; ctx.fillText('Punkte: ' + score, 15, 30);
  } else if (currentGame === 'snake') {
    if (frame % 7 === 0) {
      dir = nextDir; let h = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (h.x < 0 || h.x >= canvas.width || h.y < 0 || h.y >= canvas.height || snake.some(s => s.x === h.x && s.y === h.y)) gameOver = true;
      else { snake.unshift(h); if (h.x === food.x && h.y === food.y) { score++; spawnFood(); } else snake.pop(); }
    }
    ctx.fillStyle = '#ef4444'; ctx.fillRect(food.x + 2, food.y + 2, 16, 16);
    snake.forEach((s, i) => { ctx.fillStyle = i === 0 ? '#4ade80' : '#22c55e'; ctx.fillRect(s.x + 1, s.y + 1, 18, 18); });
    ctx.fillStyle = 'white'; ctx.font = 'bold 18px Arial'; ctx.fillText('Punkte: ' + score, 15, 30);
  }
  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white'; ctx.font = 'bold 26px Arial'; ctx.textAlign = 'center'; ctx.fillText('GAME OVER!', canvas.width / 2, 135);
    ctx.font = '15px Arial'; ctx.fillText('Leertaste oder Tippen zum Neustarten', canvas.width / 2, 165); ctx.textAlign = 'left'; return;
  }
  requestAnimationFrame(loop);
}
