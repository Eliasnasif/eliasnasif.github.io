let tttCells = [], tttActive = true, targetRGB =;

function initTTT() {
  tttCells = Array(9).fill('');
  tttActive = true;
  document.getElementById('tttStatus').innerText = 'Du bist ❌ – wähle ein Feld!';
  renderTTT();
}

function renderTTT() {
  const grid = document.getElementById('tttGrid');
  grid.innerHTML = '';
  tttCells.forEach((val, i) => {
    const btn = document.createElement('button');
    btn.className = 'ttt-cell';
    btn.innerText = val;
    btn.style.color = val === '❌' ? '#38bdf8' : '#f87171';
    btn.onclick = () => playTTT(i);
    grid.appendChild(btn);
  });
}

function checkWinTTT(p) {
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  return wins.some(w => w.every(idx => tttCells[idx] === p));
}

function playTTT(i) {
  if (!tttActive || tttCells[i] !== '') return;
  tttCells[i] = '❌';
  renderTTT();
  if (checkWinTTT('❌')) {
    document.getElementById('tttStatus').innerText = 'Du gewinnst! 🎉';
    tttActive = false;
    return;
  }
  if (!tttCells.includes('')) {
    document.getElementById('tttStatus').innerText = 'Unentschieden!';
    tttActive = false;
    return;
  }
  const free = tttCells.map((v, idx) => v === '' ? idx : null).filter(v => v !== null);
  tttCells[free[Math.floor(Math.random() * free.length)]] = '⭕';
  renderTTT();
  if (checkWinTTT('⭕')) {
    document.getElementById('tttStatus').innerText = 'Computer gewinnt! 🤖';
    tttActive = false;
  }
}

function initColorGame() {
  targetRGB = [
    Math.floor(Math.random() * 256),
    Math.floor(Math.random() * 256),
    Math.floor(Math.random() * 256)
  ];
  document.getElementById('targetColorBox').style.background = `rgb(${targetRGB.join(',')})`;
  document.getElementById('rRange').value = 128;
  document.getElementById('gRange').value = 128;
  document.getElementById('bRange').value = 128;
  document.getElementById('colorResult').innerText = 'Mische die Farbe links nach!';
  updateGuessColor();
}

function updateGuessColor() {
  const r = document.getElementById('rRange').value;
  const g = document.getElementById('gRange').value;
  const b = document.getElementById('bRange').value;
  document.getElementById('rVal').innerText = r;
  document.getElementById('gVal').innerText = g;
  document.getElementById('bVal').innerText = b;
  document.getElementById('guessColorBox').style.background = `rgb(${r},${g},${b})`;
}

function checkColorGuess() {
  const r = +document.getElementById('rRange').value;
  const g = +document.getElementById('gRange').value;
  const b = +document.getElementById('bRange').value;
  const diff = Math.abs(targetRGB[0] - r) + Math.abs(targetRGB[1] - g) + Math.abs(targetRGB[2] - b);
  const acc = Math.max(0, Math.round(100 - (diff / 765) * 100));
  document.getElementById('colorResult').innerHTML = `Genauigkeit: <span style="color:#38bdf8;">${acc}%</span> (Ziel: ${targetRGB.join(', ')})`;
}
