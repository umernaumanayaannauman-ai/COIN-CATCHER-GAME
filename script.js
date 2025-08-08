const player = document.getElementById("player");
const game = document.getElementById("game");
const scoreDisplay = document.getElementById("score");
const livesDisplay = document.getElementById("lives");
const restartBtn = document.getElementById("restartBtn");

let score, lives, isGameOver, spawnDelay, spawnLoop;

// --- DRAGGABLE SLAB ---
let isDragging = false;

player.addEventListener("mousedown", startDrag);
player.addEventListener("touchstart", startDrag);

document.addEventListener("mousemove", dragMove);
document.addEventListener("touchmove", dragMove, { passive: false });

document.addEventListener("mouseup", () => isDragging = false);
document.addEventListener("touchend", () => isDragging = false);

function startDrag(e) {
  isDragging = true;
  e.preventDefault();
}

function dragMove(e) {
  if (!isDragging || isGameOver) return;
  e.preventDefault();

  let clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const gameRect = game.getBoundingClientRect();
  let x = clientX - gameRect.left - player.offsetWidth / 2;

  // Clamp position inside the game area
  x = Math.max(0, Math.min(game.offsetWidth - player.offsetWidth, x));
  player.style.left = x + "px";
}
// ------------------------

// Coin spawn
function createCoin() {
  const coin = document.createElement("div");
  coin.classList.add("coin");
  coin.style.left = Math.floor(Math.random() * (game.offsetWidth - 20)) + "px";
  game.appendChild(coin);

  let fall = setInterval(() => {
    if (isGameOver) {
      clearInterval(fall);
      coin.remove();
      return;
    }

    let top = parseInt(window.getComputedStyle(coin).top);
    if (top >= game.offsetHeight - 20) {
      clearInterval(fall);
      coin.remove();
      lives--;
      livesDisplay.textContent = lives;
      if (lives <= 0) {
        gameOver();
      }
    } else {
      coin.style.top = (top + 2) + "px";
      checkCatch(coin, fall);
    }
  }, 20);
}

function checkCatch(coin, fall) {
  let coinTop = parseInt(coin.style.top);
  let coinLeft = parseInt(coin.style.left);
  let playerLeft = parseInt(player.style.left);

  if (coinTop >= game.offsetHeight - 40 && coinTop <= game.offsetHeight - 20) {
    if (coinLeft + 20 >= playerLeft && coinLeft <= playerLeft + 100) {
      clearInterval(fall);
      coin.remove();
      score++;
      scoreDisplay.textContent = score;
    }
  }
}

function spawnCoinsIncreasing() {
  if (isGameOver) return;
  createCoin();

  if (spawnDelay > 400) spawnDelay -= 50;

  spawnLoop = setTimeout(spawnCoinsIncreasing, spawnDelay);
}

function gameOver() {
  isGameOver = true;
  clearTimeout(spawnLoop);
  restartBtn.style.display = "block";
}

function restartGame() {
  document.querySelectorAll(".coin").forEach(c => c.remove());
  score = 0;
  lives = 5;
  isGameOver = false;
  spawnDelay = 1500;
  scoreDisplay.textContent = score;
  livesDisplay.textContent = lives;
  restartBtn.style.display = "none";
  spawnCoinsIncreasing();
}

restartBtn.addEventListener("click", restartGame);

// Start game on load
restartGame();