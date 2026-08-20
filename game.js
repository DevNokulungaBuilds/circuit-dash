"use strict";

// ============================================
// CIRCUIT DASH
// A neon endless runner built on HTML5 Canvas
// ============================================

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const GROUND_Y = 320;
const GRAVITY = 0.75;
const JUMP_FORCE = -14;

const State = { START: 'start', PLAYING: 'playing', OVER: 'over' };
let state = State.START;

let score = 0;
let highScore = Number(localStorage.getItem('circuitDashHighScore')) || 0;
document.getElementById('highscore').textContent = `BEST: ${highScore}`;

let speed = 6;
let frame = 0;
let spawnTimer = 0;
let nextSpawnGap = 70;

// ---- Player ----
const player = {
  x: 100,
  y: GROUND_Y,
  width: 28,
  height: 28,
  vy: 0,
  jumping: false,
  sliding: false,
  slideTimer: 0,
};

// ---- Obstacles & track particles ----
let obstacles = [];
let traceDashOffset = 0;

function resetGame() {
  score = 0;
  speed = 6;
  frame = 0;
  spawnTimer = 0;
  obstacles = [];
  player.y = GROUND_Y;
  player.vy = 0;
  player.jumping = false;
  player.sliding = false;
}

// ---- Obstacle types: resistor (jump), capacitor (jump), low-bar (slide) ----
function spawnObstacle() {
  const types = ['resistor', 'capacitor', 'lowbar'];
  const type = types[Math.floor(Math.random() * types.length)];
  let h = 30, w = 20, y = GROUND_Y - 2;

  if (type === 'resistor') { w = 34; h = 26; y = GROUND_Y + 2; }
  if (type === 'capacitor') { w = 22; h = 40; y = GROUND_Y - 12; }
  if (type === 'lowbar') { w = 60; h = 14; y = GROUND_Y - 46; } // must slide under

  obstacles.push({ x: canvas.width + 20, y, width: w, height: h, type });
}

function update() {
  frame++;

  // difficulty ramps up slowly
  if (frame % 300 === 0 && speed < 15) speed += 0.6;

  // player physics
  player.vy += GRAVITY;
  player.y += player.vy;
  if (player.y > GROUND_Y) {
    player.y = GROUND_Y;
    player.vy = 0;
    player.jumping = false;
  }

  if (player.sliding) {
    player.slideTimer--;
    if (player.slideTimer <= 0) player.sliding = false;
  }

  // spawn obstacles with randomized gaps
  spawnTimer++;
  if (spawnTimer > nextSpawnGap) {
    spawnObstacle();
    spawnTimer = 0;
    nextSpawnGap = 55 + Math.random() * 50 - Math.min(speed * 2, 30);
  }

  // move + collide
  for (let i = obstacles.length - 1; i >= 0; i--) {
    const o = obstacles[i];
    o.x -= speed;

    const playerH = player.sliding ? player.height / 2 : player.height;
    const playerY = player.sliding ? player.y + player.height / 2 : player.y;

    const hit =
      player.x < o.x + o.width &&
      player.x + player.width > o.x &&
      playerY < o.y + o.height &&
      playerY + playerH > o.y;

    if (hit) {
      endGame();
    }

    if (o.x + o.width < 0) obstacles.splice(i, 1);
  }

  score += Math.floor(speed / 3);
  document.getElementById('score').textContent = `SCORE: ${score}`;

  traceDashOffset -= speed;
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // background grid
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.06)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < canvas.width; gx += 40) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, canvas.height);
    ctx.stroke();
  }

  // circuit trace (ground line)
  ctx.strokeStyle = '#00e5ff';
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 10]);
  ctx.lineDashOffset = traceDashOffset;
  ctx.shadowColor = '#00e5ff';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y + player.height + 2);
  ctx.lineTo(canvas.width, GROUND_Y + player.height + 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.shadowBlur = 0;

  // obstacles
  obstacles.forEach(o => drawObstacle(o));

  // player node
  drawPlayer();
}

function drawObstacle(o) {
  ctx.save();
  ctx.shadowBlur = 14;

  if (o.type === 'resistor') {
    ctx.strokeStyle = '#ff2ec4';
    ctx.shadowColor = '#ff2ec4';
    ctx.lineWidth = 3;
    ctx.strokeRect(o.x, o.y - o.height, o.width, o.height);
    ctx.beginPath();
    ctx.moveTo(o.x - 10, o.y - o.height / 2);
    ctx.lineTo(o.x, o.y - o.height / 2);
    ctx.moveTo(o.x + o.width, o.y - o.height / 2);
    ctx.lineTo(o.x + o.width + 10, o.y - o.height / 2);
    ctx.stroke();
  } else if (o.type === 'capacitor') {
    ctx.strokeStyle = '#ffd23f';
    ctx.shadowColor = '#ffd23f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y);
    ctx.lineTo(o.x, o.y + o.height);
    ctx.moveTo(o.x + o.width, o.y);
    ctx.lineTo(o.x + o.width, o.y + o.height);
    ctx.stroke();
  } else { // lowbar
    ctx.strokeStyle = '#9b6bff';
    ctx.shadowColor = '#9b6bff';
    ctx.lineWidth = 4;
    ctx.strokeRect(o.x, o.y, o.width, o.height);
  }

  ctx.restore();
}

function drawPlayer() {
  const h = player.sliding ? player.height / 2 : player.height;
  const y = player.sliding ? player.y + player.height / 2 : player.y;

  ctx.save();
  ctx.shadowColor = '#39ff88';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#39ff88';
  ctx.beginPath();
  ctx.roundRect(player.x, y - h, player.width, h, 6);
  ctx.fill();
  ctx.restore();
}

function loop() {
  if (state === State.PLAYING) {
    update();
    draw();
  }
  requestAnimationFrame(loop);
}

function jump() {
  if (state !== State.PLAYING) return;
  if (!player.jumping && !player.sliding) {
    player.vy = JUMP_FORCE;
    player.jumping = true;
  }
}

function slide(active) {
  if (state !== State.PLAYING) return;
  if (!player.jumping) {
    player.sliding = active;
    if (active) player.slideTimer = 30;
  }
}

function endGame() {
  state = State.OVER;
  if (score > highScore) {
    highScore = score;
    localStorage.setItem('circuitDashHighScore', highScore);
    document.getElementById('new-best').classList.remove('hidden');
  } else {
    document.getElementById('new-best').classList.add('hidden');
  }
  document.getElementById('highscore').textContent = `BEST: ${highScore}`;
  document.getElementById('final-score').textContent = `Score: ${score}`;
  document.getElementById('gameover-screen').classList.remove('hidden');
}

function startGame() {
  resetGame();
  state = State.PLAYING;
  document.getElementById('start-screen').classList.add('hidden');
  document.getElementById('gameover-screen').classList.add('hidden');
}

// ---- Input ----
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); jump(); }
  if (e.code === 'ArrowDown') slide(true);
});
document.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowDown') slide(false);
});
canvas.addEventListener('touchstart', (e) => { e.preventDefault(); jump(); });

document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('retry-btn').addEventListener('click', startGame);

requestAnimationFrame(loop);
