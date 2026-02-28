// Get the element you want to move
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

  // document.querySelector('#start').addEventListener('click', () => {
  //   isName = false;
  //   document.getElementById('name').style.display = 'none';
  //   // start only once
  //   startTimer();
  //   // optionally hide the name input, etc.
  // });
}

nameF();
let playerName = "";
// if (isName === false) startTimer();

document.getElementById('nameForm').addEventListener('submit', async function (e) {
    e.preventDefault(); 

    playerName = document.getElementById('playerName').value.trim();
    const error = document.getElementById('name-error');
    const error2 = document.getElementById('length-error');

    // Send to Go backend
    // await fetch("/api", {
    //     method: "POST",
    //     headers: { "Content-Type": "application/x-www-form-urlencoded" },
    //     body: `playerName=${encodeURIComponent(playerName)}&score=${score}`
    // });

    // Hide popup + start game
    if (playerName == "" ){
      document.getElementById('name').style.display = 'block';
      error.style.display = 'block';
      return;
    }
    if (playerName.length > 20){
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
  location.reload(); // quick and easy restart
});

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("score-controls").style.display = "none";
});

let score = 0;
let lives = 3;
let x = container.clientWidth / 2;
const movementAmount = 10;
let isPaused = false;

function updateLives() {
  livesContainer.innerHTML = ' ';
  // heart.src = 'images/broken_heart.png';
  
  for (let i = 0; i < lives; i++) {
    const heart = document.createElement('img');
    heart.src = '/frontend/images/heart.png';
    heart.classList.add('pixel-heart');
    livesContainer.appendChild(heart);
  }

  // Draw lost lives → broken heart
  const lostLives = 3 - lives;  // assuming max lives = 3
  for (let i = 0; i < lostLives; i++) {
    const broken = document.createElement('img');
    broken.src = '/frontend/images/broken_heart.png';
    broken.classList.add('pixel-heart');
    livesContainer.appendChild(broken);
  }
}

updateLives();

// TIMER ---------------------------------------------------------------

// let timerInterval;
// let totalSeconds = 0;
// // nameF();


let lastTimerTime = null;
let totalSeconds = 0;
let timerRunning = false;

if (totalSeconds === 0) {
  timerContainer.innerHTML = `<span class="Tvalue">00:00</span>`;
}

function timerLoop(timestamp) {
  if (!timerRunning || isPaused || isVictory || isGameOver || isName) {
    lastTimerTime = timestamp;
    requestAnimationFrame(timerLoop);
    return;
  }

  if (lastTimerTime == null) lastTimerTime = timestamp;

  const delta = timestamp - lastTimerTime;

  if (delta >= 1000) {
    totalSeconds++;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    timerContainer.innerHTML =
      `<span class="Tvalue">${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}</span>`;
    
    lastTimerTime = timestamp;
  }

  requestAnimationFrame(timerLoop);
}
requestAnimationFrame(timerLoop);


function startTimer() {
  timerRunning = true;
}

function stopTimer() {
  timerRunning = false;
}


// function startTimer() {
//   if (timerInterval) return;   // ⬅️ Prevent multiple intervals

//   timerInterval = setInterval(() => {
//     if (lives <= 0) {
//       clearInterval(timerInterval);
//       timerInterval = null;
//       return;
//     }

//     totalSeconds++;
//     const minutes = Math.floor(totalSeconds / 60);
//     const seconds = totalSeconds % 60;
//     timerContainer.innerHTML =
//       `<span class="Tvalue">${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}</span>`;
//   }, 1000);
// }

// function stopTimer() {
//   clearInterval(timerInterval);
//   timerInterval = null;  // ⬅️ Important!
// }

// PLAYER INPUT --------------------------------------------------------

document.addEventListener('keydown', (event) => {
  if (isVictory || isPaused || isGameOver || isName) return;
  const containerWidth = container.clientWidth;

  switch (event.key) {
    case 'ArrowLeft':
      x = Math.max(40, x - movementAmount);
      break;
    case 'ArrowRight':
      x = Math.min(containerWidth - 40, x + movementAmount);
      break;
    case ' ': // SPACEBAR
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

  moveBullet(bullet);
}

function moveBullet(bullet) {
  const speed = 8; 
  let lastTime = performance.now();

  function update(now) {
    const dt = now - lastTime;
    lastTime = now;

    let top = parseInt(bullet.style.top);
    bullet.style.top = `${top - speed}px`;

    // collision
    const enemies = document.querySelectorAll('.enemy');
    for (let enemy of enemies) {
      if (checkCollision(bullet, enemy)) {
        if (enemy.dataset.type === 'threat') {
          bullet.remove();
          if (enemy.fallInterval) enemy.fallInterval.active = false;
          enemy.remove();
          score += 10;
          castleBlocks++;
          updateCastle();
        } else {
          bullet.remove();
          enemy.remove();
          if (score > 5) score -= 5;
          if (castleBlocks > 0) castleBlocks--;
          updateCastle();
        }
        scoreContainer.innerHTML = `<span class="Tvalue">${score}</span>`;
        return;
      }
    }

    if (top < 0) {
      bullet.remove();
      return;
    }

    requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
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

let lastSpawn = performance.now();
const spawnInterval = 1500;

function spawnEnemiesRAF(now) {
  if (!isVictory && !isPaused && !isGameOver && !isName) {
    if (now - lastSpawn >= spawnInterval) {
      lastSpawn = now;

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
      moveEnemy(enemy);
    }
  }
  requestAnimationFrame(spawnEnemiesRAF);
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

    // collision with player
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

// START ENEMY LOOP & TIMER
requestAnimationFrame(spawnEnemiesRAF);
// startTimer();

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
    block.style.backgroundPosition = `-${c * 90}px -${r * 60}px`;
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

// Pause game automatically when tab is hidden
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
    try {
        const res = await fetch(`/api/players?page=${page}`);
        const data = await res.json();
        renderPlayers(data.players, data.page, data.totalPages);
    } catch (err) {
        console.error("Error fetching players:", err);
    }
}

function ordinal(n) {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

function renderPlayers(players, page, totalPages) {
    const table = document.getElementById("scoreboard");
    table.innerHTML = ""; // clear previous data

    // Table header
    table.innerHTML += `<tr>
        <th>Rank</th>
        <th>Name</th>
        <th>Score</th>
        <th>Time</th>
    </tr>`;

    // Player rows
    players.forEach(p => {
        table.innerHTML += `<tr>
            <td>${ordinal(p.Rank)}</td>
            <td>${p.name}</td>
            <td>${p.Score}</td>
            <td>${p.time}</td>
        </tr>`;
    });

    const currentPlayer = players.find(p => p.id === playerId);
    const percPlayer = players.find(p => p.id === playerId)?.percentile;

    // Update page info
    document.getElementById("page-info").textContent = `Page ${page} / ${totalPages}`;

    if (currentPlayer) {
        document.getElementById("perc").textContent =
            `Congrats ${playerName}, you are in the top ${percPlayer}%, at ${ordinal(currentPlayer.Rank)} position.`;
    }

 }

document.getElementById("prev-page").addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        fetchPlayers(currentPage);
    }
});

document.getElementById("next-page").addEventListener("click", async () => {
    const res = await fetch(`/api/players?page=${currentPage}`);
    const data = await res.json();
    if (currentPage < data.totalPages) {
        currentPage++;
        fetchPlayers(currentPage);
    }
});

document.querySelectorAll(".scoreboard-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        // Hide end screens
        document.getElementById("won").style.display = "none";
        document.getElementById("game-over").style.display = "none";

        // Show scoreboard UI
        document.getElementById("score-controls").style.display = "block";

        // currentPage = 1;
        fetchPlayers(currentPage);
    });
});

document.getElementById("close-scoreboard").addEventListener("click", () => {
    // Restore correct end screen
    if (gameResult === "win") {
        document.getElementById("won").style.display = "block";
    } else if (gameResult === "lose") {
        document.getElementById("game-over").style.display = "block";
    }

    document.getElementById("score-controls").style.display = "none";
});
