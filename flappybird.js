//board
let board;
let boardWidth = 360;
let boardHeight = 640;
let context;

//music
let bgMusic = new Audio("./bg.mp3");
bgMusic.loop = true;
bgMusic.volume = 0.4;

//bird
let birdWidth = 50;
let birdHeight = 30;
let birdX = boardWidth / 8;
let birdY = boardHeight / 2;
let birdImg;

let bird = {
    x: birdX,
    y: birdY,
    width: birdWidth,
    height: birdHeight
};

//pipes
let pipeArray = [];
let pipeWidth = 52;
let pipeHeight = 512;
let pipeX = boardWidth;
let pipeY = 0;

let topPipeImg;
let bottomPipeImg;

//physics
let velocityX = -2;
let velocityY = 0;
let gravity = 0.25;

let gameOver = false;
let score = 0;

let gameStarted = false;

//----------------------------------------------
// PLAY BUTTON LOGIC
//----------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("playBtn").addEventListener("click", startGame);
});

function startGame() {
    document.getElementById("playBtn").style.display = "none";
    document.getElementById("board").style.display = "block";

    bgMusic.currentTime = 0;
    bgMusic.play();

    gameStarted = true;
    window.onload();
}

//----------------------------------------------
// GAME LOAD
//----------------------------------------------
window.onload = function () {
    if (!gameStarted) return;  // prevents auto-start

    board = document.getElementById("board");
    board.height = boardHeight;
    board.width = boardWidth;
    context = board.getContext("2d");

    birdImg = new Image();
    birdImg.src = "./modi1.png";
    birdImg.onload = function () {
        context.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height);
    };

    topPipeImg = new Image();
    topPipeImg.src = "./tp1.png";

    bottomPipeImg = new Image();
    bottomPipeImg.src = "./tp2.png";

    requestAnimationFrame(update);
    setInterval(placePipes, 1500);
    document.addEventListener("keydown", moveBird);
};

//----------------------------------------------
// GAME LOOP
//----------------------------------------------
function update() {
    if (!gameStarted) return;

    requestAnimationFrame(update);
    if (gameOver) return;

    context.clearRect(0, 0, board.width, board.height);

    //bird movement
    velocityY += gravity;
    bird.y = Math.max(bird.y + velocityY, 0);
    context.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height);

    if (bird.y > board.height) {
        gameOver = true;
    }

    //pipes movement
    for (let i = 0; i < pipeArray.length; i++) {
        let pipe = pipeArray[i];
        pipe.x += velocityX;
        context.drawImage(pipe.img, pipe.x, pipe.y, pipe.width, pipe.height);

        if (!pipe.passed && bird.x > pipe.x + pipe.width) {
            score += 0.5;
            pipe.passed = true;
        }

        if (detectCollision(bird, pipe)) {
            gameOver = true;
        }
    }

    //remove off-screen pipes
    while (pipeArray.length > 0 && pipeArray[0].x < -pipeWidth) {
        pipeArray.shift();
    }

    //score display
    context.fillStyle = "black";
    context.font = "45px sans-serif";
    context.fillText(score, 5, 45);

    if (gameOver) {
        bgMusic.pause();
        bgMusic.currentTime = 0;
        context.fillText("GAME OVER", 5, 90);
    }
}

//----------------------------------------------
// PIPE SPAWNING
//----------------------------------------------
function placePipes() {
    if (!gameStarted || gameOver) return;

    let randomPipeY = pipeY - pipeHeight / 4 - Math.random() * (pipeHeight / 2);
    let openingSpace = board.height / 4;

    let topPipe = {
        img: topPipeImg,
        x: pipeX,
        y: randomPipeY,
        width: pipeWidth,
        height: pipeHeight,
        passed: false
    };
    pipeArray.push(topPipe);

    let bottomPipe = {
        img: bottomPipeImg,
        x: pipeX,
        y: randomPipeY + pipeHeight + openingSpace,
        width: pipeWidth,
        height: pipeHeight,
        passed: false
    };
    pipeArray.push(bottomPipe);
}

//----------------------------------------------
// BIRD JUMP + RESTART
//----------------------------------------------
function moveBird(e) {
    if (!gameStarted) return;

    if (e.code == "Space" || e.code == "ArrowUp" || e.code == "KeyX") {

        velocityY = -6;

        if (gameOver) {
            bird.y = birdY;
            pipeArray = [];
            score = 0;
            gameOver = false;

            bgMusic.currentTime = 0;
            bgMusic.play();
        }
    }
}

//----------------------------------------------
// COLLISION DETECTION
//----------------------------------------------
function detectCollision(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
}
