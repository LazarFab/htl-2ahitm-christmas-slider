const game = document.getElementById("game");
const player = document.getElementById("player");

let playerX = window.innerWidth / 2;

let score = 0;
let lives = 3;
let isPlaying = false;
let spawnInterval;
let difficultyInterval;
let activeIntervals = [];

let difficultyLevel = 1;
let fallSpeed = 5;

const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");

const scoreDisplay = document.getElementById("score");
const livesDisplay = document.getElementById("lives");
const finalScore = document.getElementById("finalScore");
const levelDisplay = document.getElementById("level");

const backgroundMusic = document.getElementById("backgroundMusic");
const musicButton = document.getElementById("musicButton");

let musicEnabled = true;

backgroundMusic.volume = 0.3;

game.addEventListener("touchmove", (event) => {
    // Position of the finger
    playerX = event.touches[0].clientX;

    // Center positioning
    const maxX = game.offsetWidth - player.offsetWidth;
    let x = playerX - player.offsetWidth / 2;

    // Boundary check
    if (x < 0) x = 0;
    if (x > maxX) x = maxX;

    // Update player position
    player.style.left = x + "px";
});

function startGame() {
    clearInterval(spawnInterval);
    clearInterval(difficultyInterval);

    activeIntervals.forEach(interval => clearInterval(interval));
    activeIntervals = [];

    const oldItems = document.querySelectorAll(".item");
    oldItems.forEach(item => item.remove());

    score = 0;
    lives = 3;
    difficultyLevel = 1;
    fallSpeed = 5;
    isPlaying = true;

    scoreDisplay.innerText = "Score: " + score;
    livesDisplay.innerText = "Lives: " + lives;
    levelDisplay.innerText = "Difficulty: " + difficultyLevel;

    startScreen.style.display = "none";
    gameOverScreen.style.display = "none";
    game.style.display = "block";

    if (musicEnabled) {
        backgroundMusic.play();
        musicButton.innerText = "Music: On";
    }

    spawnInterval = setInterval(spawnItem, 1000);

    difficultyInterval = setInterval(increaseDifficulty, 15000);
}

function spawnItem() {
    if (!isPlaying) return;

    const item = document.createElement("div");
    item.classList.add("item");

    const random = Math.random();

    if (random < 0.7) {
        item.classList.add("normal-gift");
    } else if (random < 0.9) {
        item.classList.add("golden-gift");
    } else {
        item.classList.add("coal");
    }

    item.style.left = Math.random() * (game.offsetWidth - 50) + "px";
    item.style.top = "-50px";

    game.appendChild(item);

    moveItem(item);
}

function moveItem(item) {
    let y = -50;

    const interval = setInterval(() => {

        if (!isPlaying) {
            clearInterval(interval);
            return;
        }

        y += fallSpeed;
        item.style.top = y + "px";

        const itemRect = item.getBoundingClientRect();
        const playerRect = player.getBoundingClientRect();

        if (
            itemRect.left < playerRect.right &&
            itemRect.right > playerRect.left &&
            itemRect.top < playerRect.bottom &&
            itemRect.bottom > playerRect.top
        ) {
            item.remove();
            clearInterval(interval);

            activeIntervals = activeIntervals.filter(i => i !== interval);

            if (item.classList.contains("coal")) {
                lives--;
                livesDisplay.innerText = "Lives: " + lives;

                showCatchEffect(item, "💥");
            }

            else if (item.classList.contains("golden-gift")) {
                score += 3;
                scoreDisplay.innerText = "Score: " + score;

                showCatchEffect(item, "❄");
            }

            else {
                score++;
                scoreDisplay.innerText = "Score: " + score;

                showCatchEffect(item, "❄");
            }

            if (lives <= 0) {
                endGame();
            }
        }

        else if (y > game.offsetHeight) {
            item.remove();
            clearInterval(interval);

            activeIntervals = activeIntervals.filter(i => i !== interval);

            if (!item.classList.contains("coal")) {
                lives--;
                livesDisplay.innerText = "Lives: " + lives;
            }

            if (lives <= 0) {
                endGame();
            }
        }
    }, 20);

    activeIntervals.push(interval);
}

function showCatchEffect(item, symbol) {
    const effect = document.createElement("div");

    effect.classList.add("catch-effect");
    effect.innerText = symbol;

    effect.style.left = (player.offsetLeft + player.offsetWidth / 2 - 20) + "px";
    effect.style.top = (player.offsetTop - 40) + "px";

    game.appendChild(effect);

    effect.addEventListener("animationend", () => {
        effect.remove();
    });
}

function increaseDifficulty() {
    if (!isPlaying) return;

    difficultyLevel++;

    fallSpeed = Math.min(fallSpeed + 1, 10);

    clearInterval(spawnInterval);

    let spawnSpeed = Math.max(500, 1000 - (difficultyLevel - 1) * 100);

    spawnInterval = setInterval(spawnItem, spawnSpeed);

    levelDisplay.innerText = "Difficulty: " + difficultyLevel;
}

function endGame() {
    isPlaying = false;

    clearInterval(spawnInterval);
    clearInterval(difficultyInterval);

    activeIntervals.forEach(interval => clearInterval(interval));
    activeIntervals = [];

    const items = document.querySelectorAll(".item");
    items.forEach(item => item.remove());

    backgroundMusic.pause();
    backgroundMusic.currentTime = 0;

    game.style.display = "none";
    gameOverScreen.style.display = "flex";

    finalScore.innerText = score;
}

musicButton.addEventListener("click", () => {
    musicEnabled = !musicEnabled;

    if (musicEnabled) {
        musicButton.innerText = "Music: On";

        if (isPlaying) {
            backgroundMusic.play();
        }
    } else {
        musicButton.innerText = "Music: Off";
        backgroundMusic.pause();
    }
});

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", startGame);