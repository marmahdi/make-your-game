const element = document.getElementById('player');
const container = document.querySelector('.player');
const gameContainer = document.querySelector('.game');
const livesContainer = document.querySelector('.lives');
const scoreContainer = document.querySelector('.score');
const timerContainer = document.querySelector('.time');

// Player name ---------------------------------------------------------------

let isName = false;
function nameF() {
  const nameField = document.getElementById('name');
  nameField.style.display = 'block';
  isName = true;
}

nameF();
let playerName = "";

document.getElementById('nameForm').addEventListener('submit', async function (e) {
  e.preventDefault();

  playerName = document.getElementById('playerName').value.trim();
  const error = document.getElementById('name-error');
  const error2 = document.getElementById('length-error');

  if (playerName == "") {
    document.getElementById('name').style.display = 'block';
    error.style.display = 'block';
    return;
  }
  if (playerName.length > 20) {
    document.getElementById('name').style.display = 'block';
    error2.style.display = 'block';
    return;
  }


  document.getElementById('name').style.display = 'none';
  error.style.display = 'none';
  error2.style.display = 'none';
  isName = false;
  startTimer();
});


document.querySelector('.menu-button').addEventListener('click', () => {
  if (!isGameOver && !isVictory && !isName) pauseGame();
});

document.getElementById('continue-btn').addEventListener('click', () => {
  resumeGame();
});

document.getElementById('restart-btn').addEventListener('click', () => {
  resetGame();
});

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("score-controls").style.display = "none";
});

let score = 0;
let lives = 3;
let x = container.clientWidth / 2;
const movementAmount = 10;
let isPaused = false;

let lastShotTime = 0;
let lastFrameTime = 0;
const FIRE_RATE = 250;

let bullets = [];
let enemies = [];

let lastSpawn = performance.now();
const spawnInterval = 1500;

let fpsCounter = document.querySelector('.fps-counter');

let frameCount = 0;
let fpsTimeAccumulator = 0;
let currentFPS = 0;

function updateLives() {
  livesContainer.innerHTML = ' ';

  for (let i = 0; i < lives; i++) {
    const heart = document.createElement('img');
    heart.src = '/frontend/images/heart.png';
    heart.classList.add('pixel-heart');
    livesContainer.appendChild(heart);
  }

  const lostLives = 3 - lives;
  for (let i = 0; i < lostLives; i++) {
    const broken = document.createElement('img');
    broken.src = '/frontend/images/broken_heart.png';
    broken.classList.add('pixel-heart');
    livesContainer.appendChild(broken);
  }
}

updateLives();

// TIMER ---------------------------------------------------------------

let timerInterval;
let totalSeconds = 0;
timerContainer.innerHTML = `<span class="Tvalue">00:00</span>`;

function startTimer() {
  if (totalSeconds === 0) {
    timerContainer.innerHTML = `<span class="Tvalue">00:00</span>`;
  }

  timerInterval = setInterval(() => {
    if (lives <= 0) {
      clearInterval(timerInterval);
      return;
    }

    totalSeconds++;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    timerContainer.innerHTML =
      `<span class="Tvalue">${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}</span>`;
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}

// PLAYER INPUT --------------------------------------------------------

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (isGameOver || isVictory) return;
    isPaused ? resumeGame() : pauseGame();
    return;
  }

  if (isVictory || isPaused || isGameOver || isName) return;
  const containerWidth = container.clientWidth;

  switch (event.key) {
    case 'ArrowLeft':
      x = Math.max(40, x - movementAmount);
      break;
    case 'ArrowRight':
      x = Math.min(containerWidth - 40, x + movementAmount);
      break;
    case ' ':
      shoot();
      break;
  }
  element.style.left = `${x}px`;
});

// BULLETS --------------------------------------------------------------

function shoot() {
  const bullet = document.createElement('div');
  bullet.classList.add('bullet');

  const playerRect = player.getBoundingClientRect();
  const gameRect = gameContainer.getBoundingClientRect();

  const bulletX = playerRect.left - gameRect.left + playerRect.width / 2 - 2;
  const bulletY = playerRect.top - gameRect.top - 10;

  bullet.style.left = `${bulletX}px`;
  bullet.style.top = `${bulletY}px`;

  gameContainer.appendChild(bullet);

  bullets.push(bullet);
}

// ENEMIES -------------------------------------------------------------

const enemyImages = [
  "/frontend/images/threat1.png",
  "/frontend/images/threat2.png",
  "/frontend/images/threat3.png",
  "/frontend/images/threat4.png",
  "/frontend/images/patch1.png",
  "/frontend/images/patch2.png"
];

function createEnemy() {
  const enemy = document.createElement('img');
  const randomImage = enemyImages[Math.floor(Math.random() * enemyImages.length)];

  enemy.src = randomImage;
  enemy.classList.add('enemy');
  enemy.dataset.type = randomImage.includes('patch') ? 'patch' : 'threat';

  const gameWidth = container.clientWidth;
  const randomX = Math.random() * (gameWidth - 60);

  enemy.style.left = `${randomX}px`;
  enemy.style.top = `0px`;

  container.appendChild(enemy);
  enemies.push(enemy);
}

if (score == 0) {
  scoreContainer.innerHTML = `<span class=Tvalue>0</span>`
}

function moveEnemy(enemy) {
  const fallSpeed = 2 + Math.random();
  let lastTime = performance.now();

  enemy.fallInterval = { active: true };

  function update(now) {
    if (!enemy.fallInterval.active) return;
    if (isVictory || isPaused || isGameOver || isName) {
      requestAnimationFrame(update);
      return;
    }

    const dt = now - lastTime;
    lastTime = now;

    let top = parseInt(enemy.style.top);
    enemy.style.top = `${top + fallSpeed}px`;

    if (checkCollision(enemy, element)) {
      if (enemy.dataset.type === 'threat') {
        lives--;
        updateLives();
        stopTimer();
        if (lives === 0) gameOver();
      } else {
        score += 5;
        castleBlocks++;
        updateCastle();
        scoreContainer.innerHTML = `<span class="Tvalue">${score}</span>`;
      }

      enemy.fallInterval.active = false;
      enemy.remove();
      return;
    }

    const gameHeight = container.clientHeight;
    if (top > gameHeight - 100) {
      if (enemy.dataset.type === 'threat') {
        lives--;
        updateLives();
        stopTimer();
        if (lives === 0) gameOver();
      }

      enemy.fallInterval.active = false;
      enemy.remove();
      return;
    }

    requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// COLLISION ------------------------------------------------------------

function checkCollision(el1, el2) {
  const rect1 = el1.getBoundingClientRect();
  const rect2 = el2.getBoundingClientRect();

  return !(
    rect1.right < rect2.left ||
    rect1.left > rect2.right ||
    rect1.bottom < rect2.top ||
    rect1.top > rect2.bottom
  );
}

// CASTLE ---------------------------------------------------------------

const castleContainer = document.querySelector('.castle-container');
const rows = 5;
const cols = 5;
let castleBlocks = 0;

const totalBlocks = rows * cols;
for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    const block = document.createElement('div');
    block.classList.add('castle-block');
    block.style.backgroundPosition = `${(c / (cols - 1)) * 100}% ${(r / (rows - 1)) * 100}%`;
    castleContainer.appendChild(block);
  }
}
const blocks = document.querySelectorAll('.castle-block');

function updateCastle() {
  if (castleBlocks > totalBlocks) castleBlocks = totalBlocks;

  blocks.forEach((block, index) => {
    block.style.opacity = index < castleBlocks ? 1 : 0;
  });

  if (castleBlocks === totalBlocks) {
    victory();
    stopTimer();
  }
}

// WIN / LOSE -----------------------------------------------------------
let gameResult = null;
let playerId = null;

let isVictory = false;
async function victory() {

  const res = await fetch("/api", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `playerName=${encodeURIComponent(playerName)}&score=${score}&time=${timerContainer.textContent}`
  });

  const data = await res.json();
  playerId = data.id;
  fetchPlayers(1);
  gameResult = "win";
  const victoryScreen = document.getElementById('won');
  const finalScore = document.getElementById('final');
  victoryScreen.style.display = 'block';
  finalScore.textContent = score;
  isVictory = true;
}

let isGameOver = false;
async function gameOver() {

  const res = await fetch("/api", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `playerName=${encodeURIComponent(playerName)}&score=${score}&time=${timerContainer.textContent}`
  });

  const data = await res.json();
  playerId = data.id;
  fetchPlayers(1);

  gameResult = "lose";
  const gameOverScreen = document.getElementById('game-over');
  const finalScoreEl = document.getElementById('final-score');
  gameOverScreen.style.display = 'block';
  finalScoreEl.textContent = score;
  isGameOver = true;
}

// PAUSE ---------------------------------------------------------------

function pauseGame() {
  if (isPaused) return;
  isPaused = true;

  stopTimer();
  document.getElementById('pause-menu').style.display = 'block';
}

function resumeGame() {
  if (!isPaused) return;
  isPaused = false;

  startTimer();
  document.getElementById('pause-menu').style.display = 'none';
}

function resetGame() {

  stopTimer();
  isPaused = false;
  isGameOver = false;
  isVictory = false;
  gameResult = null;

  score = 0;
  lives = 3;
  castleBlocks = 0;
  totalSeconds = 0;

  bullets.forEach(b => b.remove());
  enemies.forEach(e => e.remove());

  bullets = [];
  enemies = [];

  lastSpawn = performance.now();
  lastFrameTime = 0;
  nextFrameTime = 0;

  frameCount = 0;
  fpsTimeAccumulator = 0;
  currentFPS = 0;

  x = container.clientWidth / 2;
  element.style.left = `${x}px`;

  document.getElementById('won').style.display = 'none';
  document.getElementById('game-over').style.display = 'none';
  document.getElementById('pause-menu').style.display = 'none';
  document.getElementById('score-controls').style.display = 'none';

  scoreContainer.innerHTML = `<span class="Tvalue">0</span>`;
  timerContainer.innerHTML = `<span class="Tvalue">00:00</span>`;

  updateLives();
  updateCastle();

  isName = false;

  startTimer();

  requestAnimationFrame(gameLoop);
}

const TARGET_FPS = 60;
const FRAME_DURATION = 1000 / TARGET_FPS;
let nextFrameTime = 0;

function gameLoop(now) {

  if (!lastFrameTime) lastFrameTime = now;
  if (!nextFrameTime) nextFrameTime = now;

  if (now < nextFrameTime) {
    requestAnimationFrame(gameLoop);
    return;
  }

  nextFrameTime += FRAME_DURATION;

  if (nextFrameTime < now) {
    nextFrameTime = now + FRAME_DURATION;
  }

  const delta = now - lastFrameTime;
  lastFrameTime = now;

  frameCount++;
  fpsTimeAccumulator += delta;

  if (fpsTimeAccumulator >= 1000) {
    currentFPS = Math.min(frameCount, 60);
    fpsCounter.textContent = `FPS: ${currentFPS}`;
    frameCount = 0;
    fpsTimeAccumulator = 0;
  }

  if (isGameOver || isVictory) return;

  if (!isPaused && !isName) {
    const bulletSpeed = 0.5 * delta;
    const enemySpeed = 0.1 * delta;

    let bulletsToRemove = new Set();
    let enemiesToRemove = new Set();

    bullets.forEach(bullet => {
      let top = parseFloat(bullet.style.top);
      bullet.style.top = `${top - bulletSpeed}px`;

      if (top < 0) {
        bulletsToRemove.add(bullet);
        return;
      }

      enemies.forEach(enemy => {
        const enemyTop = parseFloat(enemy.style.top);
        if (Math.abs(enemyTop - top) < 50) {
          if (checkCollision(bullet, enemy)) {
            if (enemy.dataset.type === 'threat') {
              score += 10;
              castleBlocks++;
            } else {
              if (score > 5) score -= 5;
              if (castleBlocks > 0) castleBlocks--;
            }

            updateCastle();
            scoreContainer.innerHTML = `<span class="Tvalue">${score}</span>`;

            bulletsToRemove.add(bullet);
            enemiesToRemove.add(enemy);
          }
        }
      });
    });

    enemies.forEach(enemy => {
      let top = parseFloat(enemy.style.top);
      enemy.style.top = `${top + enemySpeed}px`;

      if (checkCollision(enemy, element)) {
        if (enemy.dataset.type === 'threat') {
          lives--;
          updateLives();
          if (lives === 0) gameOver();
        } else {
          score += 5;
          castleBlocks++;
          updateCastle();
          scoreContainer.innerHTML = `<span class="Tvalue">${score}</span>`;
        }

        enemiesToRemove.add(enemy);
        return;
      }

      if (top > container.clientHeight) {
        if (enemy.dataset.type === 'threat') {
          lives--;
          updateLives();
          if (lives === 0) gameOver();
        }
        enemiesToRemove.add(enemy);
      }
    });

    bullets.forEach(b => {
      if (bulletsToRemove.has(b)) {
        b.remove();
      }
    });
    enemies.forEach(e => {
      if (enemiesToRemove.has(e)) {
        e.remove();
      }
    });
    bullets = bullets.filter(b => !bulletsToRemove.has(b));
    enemies = enemies.filter(e => !enemiesToRemove.has(e));

    if (now - lastSpawn >= spawnInterval) {
      lastSpawn = now;
      createEnemy();
    }
  }

  requestAnimationFrame(gameLoop);
}

if (score == 0) {
  scoreContainer.innerHTML = `<span class=Tvalue>0</span>`
}
// -------------------------------------------------

requestAnimationFrame(gameLoop);

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (!isPaused && !isVictory && !isGameOver && !isName) {
      pauseGame();
    }
  }
});

// SCOREBOARD ---------------------------------------------------------------

let currentPage = 1;
const perPage = 5;
let perc = null;

async function fetchPlayers(page) {
  console.log("Fetching with playerId:", playerId);
  try {
    const res = await fetch(`/api/players?page=${page}&playerId=${playerId || ""}`);
    const data = await res.json();
    renderPlayers(data.players, data.page, data.totalPages, data.currentPlayer);
    
  } catch (err) {
    console.error("Error fetching players:", err);
  }
}

function ordinal(n) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

function renderPlayers(players, page, totalPages, currentPlayer) {
  const table = document.getElementById("scoreboard");
  table.innerHTML = "";

  table.innerHTML += `<tr>
        <th>Rank</th>
        <th>Name</th>
        <th>Score</th>
        <th>Time</th>
    </tr>`;

  players.forEach(p => {
    table.innerHTML += `<tr>
            <td>${ordinal(p.Rank)}</td>
            <td>${p.name}</td>
            <td>${p.Score}</td>
            <td>${p.time}</td>
        </tr>`;
  });

  // const currentPlayer = players.find(p => p.id === playerId);
  // const percPlayer = players.find(p => p.id === playerId)?.percentile;

  document.getElementById("page-info").textContent = `Page ${page} / ${totalPages}`;

  const percEl = document.getElementById("perc");
  if (currentPlayer) {
    percEl.textContent =
      `Congrats ${playerName}, you are in the top ${currentPlayer.percentile}%, at ${ordinal(currentPlayer.Rank)} position.`;
  }  else {
  percEl.textContent = "Loading..."; // or "Loading..." if you prefer
}
}

document.getElementById("prev-page").addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    fetchPlayers(currentPage);
  }
});

document.getElementById("next-page").addEventListener("click", async () => {
  const res = await fetch(`/api/players?page=${currentPage}&playerId=${playerId}`);
  const data = await res.json();
  if (currentPage < data.totalPages) {
    currentPage++;
    fetchPlayers(currentPage);
  }
});

document.querySelectorAll(".scoreboard-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.getElementById("won").style.display = "none";
    document.getElementById("game-over").style.display = "none";
    document.getElementById("score-controls").style.display = "block";

    currentPage = 1;
    fetchPlayers(currentPage);
  });
});

document.getElementById("close-scoreboard").addEventListener("click", () => {
  if (gameResult === "win") {
    document.getElementById("won").style.display = "block";
  } else if (gameResult === "lose") {
    document.getElementById("game-over").style.display = "block";
  }

  document.getElementById("score-controls").style.display = "none";
});
