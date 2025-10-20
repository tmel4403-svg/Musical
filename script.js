const container = document.getElementById("game-container");
const music = document.getElementById("music");
const playerInput = document.getElementById("playerName");
const friendInput = document.getElementById("friendName");
const challengeInput = document.getElementById("challengeCode");

let playerName = "";
let friendName = "";
let challengeCode = "";
let score = 0;
let gameInterval;
let gameOver = false;

// Playlist setup
const playlist = [
  "Speechless.mp3",
  "Romeo What Have You Done to Me_20250626_1101.mp3",
  "This Is Why I Love You_20250626_1015.mp3"
];
let currentTrack = 0;

// Temporary in-memory challenge store
const challengeScores = {};

// Create score display
const scoreDisplay = document.createElement("div");
scoreDisplay.id = "score";
scoreDisplay.textContent = "Score: 0";
scoreDisplay.style.marginTop = "10px";
scoreDisplay.style.fontSize = "20px";
scoreDisplay.style.color = "white";
document.body.insertBefore(scoreDisplay, container.nextSibling);

// Create restart button
const restartButton = document.createElement("button");
restartButton.textContent = "Restart Game";
restartButton.style.display = "none";
restartButton.onclick = restartGame;
document.body.appendChild(restartButton);

// Generate a random challenge code
function createChallenge() {
  challengeCode = "MUSIC-" + Math.floor(1000 + Math.random() * 9000);
  challengeInput.value = challengeCode;
  alert(`Challenge created! Share this code with your friend: ${challengeCode}`);
}

// Join an existing challenge
function joinChallenge() {
  challengeCode = challengeInput.value.trim();
  if (!challengeCode) {
    alert("Please enter a valid challenge code.");
    return;
  }
  alert(`Joined challenge: ${challengeCode}`);
}

function startGame() {
  if (gameOver) return;

  playerName = playerInput.value || "You";
  friendName = friendInput.value || "Friend";
  challengeCode = challengeInput.value.trim();

  if (!challengeCode) {
    alert("Please enter or create a challenge code first.");
    return;
  }

  score = 0;
  scoreDisplay.textContent = "Score: 0";
  currentTrack = 0;
  playNextSong();

  gameInterval = setInterval(spawnTile, 1000);
}

function playNextSong() {
  if (currentTrack < playlist.length) {
    music.src = playlist[currentTrack];
    music.play().catch(() => {
      alert("Click anywhere to enable music playback.");
    });
    currentTrack++;

    music.onended = () => {
      playNextSong();
    };
  }
}

function spawnTile() {
  if (gameOver) return;

  const tile = document.createElement("div");
  tile.classList.add("tile");
  tile.style.setProperty("--lane", Math.floor(Math.random() * 3));
  tile.style.setProperty("--fall-speed", score >= 100 ? "1.5s" : "3s");

  let clicked = false;

  tile.onclick = () => {
    clicked = true;
    score++;
    scoreDisplay.textContent = "Score: " + score;
    tile.style.background = "#0f0";
    tile.remove();
  };

  setTimeout(() => {
    if (!clicked) {
      endGame();
    } else {
      tile.remove();
    }
  }, score >= 100 ? 1500 : 3000);

  container.appendChild(tile);
}

function endGame() {
  gameOver = true;
  clearInterval(gameInterval);
  music.pause();

  // Save score to challenge
  if (!challengeScores[challengeCode]) {
    challengeScores[challengeCode] = {};
  }
  challengeScores[challengeCode][playerName] = score;

  // Show "GAME OVER" message
  const gameOverMessage = document.createElement("div");
  gameOverMessage.textContent = "GAME OVER";
  gameOverMessage.style.position = "fixed";
  gameOverMessage.style.top = "40%";
  gameOverMessage.style.left = "50%";
  gameOverMessage.style.transform = "translate(-50%, -50%)";
  gameOverMessage.style.fontSize = "48px";
  gameOverMessage.style.fontWeight = "bold";
  gameOverMessage.style.color = "#ff0000";
  gameOverMessage.style.textShadow = "2px 2px 5px black";
  gameOverMessage.style.zIndex = "999";
  gameOverMessage.id = "game-over-message";
  document.body.appendChild(gameOverMessage);

  // Check if both players have played
  const scores = challengeScores[challengeCode];
  if (scores[playerName] !== undefined && scores[friendName] !== undefined) {
    const playerScore = scores[playerName];
    const friendScore = scores[friendName];

    const resultMessage = document.createElement("div");
    resultMessage.textContent =
      `${playerName}: ${playerScore} vs ${friendName}: ${friendScore} → ` +
      (playerScore > friendScore ? `${playerName} wins! 🎉` :
       playerScore < friendScore ? `${friendName} wins! 🏆` :
       "It's a tie! 🤝");
    resultMessage.style.position = "fixed";
    resultMessage.style.top = "55%";
    resultMessage.style.left = "50%";
    resultMessage.style.transform = "translate(-50%, -50%)";
    resultMessage.style.fontSize = "24px";
    resultMessage.style.color = "#ffffff";
    resultMessage.style.textShadow = "1px 1px 3px black";
    resultMessage.style.zIndex = "999";
    resultMessage.id = "result-message";
    document.body.appendChild(resultMessage);
  }

  restartButton.style.display = "inline-block";
}

function restartGame() {
  gameOver = false;
  score = 0;
  scoreDisplay.textContent = "Score: 0";
  restartButton.style.display = "none";
  container.innerHTML = "";

  const gameOverMessage = document.getElementById("game-over-message");
  if (gameOverMessage) gameOverMessage.remove();

  const resultMessage = document.getElementById("result-message");
  if (resultMessage) resultMessage.remove();

  startGame();
}