import { Block, Paddle, Ball } from "./models.js";

const stats = document.getElementById("stats");
const scoreText = document.getElementById("score");
const livesText = document.getElementById("lives");
const canvas = document.querySelector("canvas");
const context = canvas.getContext("2d");

const gap = 10;

function resizeCanvas(){
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight - stats.getBoundingClientRect().bottom;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

let ball = new Ball(canvas.width / 2, canvas.getBoundingClientRect().bottom - canvas.height * 0.35);
let paddle = new Paddle(canvas.width / 2 - 200, canvas.height - 70);
let blocks = [];

let level = 0;
let lives = 0;
let score = 0;
let maxScore = 0;

function downloadStats(){
    lives = parseInt(sessionStorage.getItem("lives"));
    score = parseInt(sessionStorage.getItem("score"));
}

function uploadStats(){
    sessionStorage.setItem("lives", lives);
    sessionStorage.setItem("score", score);
}

function setDefaultValues(){
    sessionStorage.setItem("lives", 4);
    sessionStorage.setItem("score", 0);
}

function defineLevel(){
    switch(window.location.pathname){
        case "/level1.html":
            return 1;
        case "/level2.html":
            return 2;
        case "/level3.html":
            return 3;
        case "/level4.html":
            return 4;
        default:
            return -1;
    }
}
level = defineLevel();
if (level == 1) setDefaultValues();
downloadStats();

function gameOver(){
    alert(`Game Over!\nYour score: ${score}\nLevel: ${level}\nLives: ${lives}`);
    window.location.href = "/level1.html";
}

function youWon(){
    alert(`You won!\nYour score: ${score}\nLevel: ${level}\nLives: ${lives}`);
    window.location.href = "/level1.html";
}

function updateLives(){
    livesText.textContent = "Lives: " + lives;
    if (lives <= 0){
        gameOver();
    }
}

function checkMaxScore(){
    if (score >= maxScore && level != 4){
        uploadStats();
        level++;
        window.location.href = `/level${level}.html`;
    }
    else if (score >= maxScore && level == 4){
        uploadStats();
        youWon();
    }
}

function updateScore(){
    scoreText.textContent = "Score: " + score;
    checkMaxScore();
}

function generateBlocks(){
    const minX = 50;
    const maxX = canvas.width - 50;
    const minY = 0;
    let cols = 0;
    let rows = 0;
    if (level === 1){
        alert("Get ready to start playing!");
        cols = 6;
        rows = 1;
    }
    else if (level === 2){
        cols = 6;
        rows = 2;
    }
    else if (level === 3){
        cols = 10;
        rows = 2;
    }
    else if (level === 4){
        cols = 12;
        rows = 4;
    }
    else {
        alert("Level not found");
        return;
    }
    maxScore = score + cols * rows;
    console.log(`Level ${level}, score: ${score}, maxScore: ${maxScore}`);
    const blockWidth = (maxX - minX - gap * (cols - 1)) / cols;
    for (let i = 0; i < cols; i++){
        for (let j = 0; j < rows; j++) {
            blocks.push(new Block(minX + (blockWidth + gap) * i, minY + (gap + 40) * j + gap, blockWidth));
        }
    }
}
generateBlocks();
updateLives();
updateScore();

function drawBall(ball){
    context.fillStyle = ball.color;
    context.beginPath();
    context.arc(ball.posX, ball.posY, ball.radius, 0, 2 * Math.PI);
    context.fill();
}

function drawRectangle(rectangle){
    context.fillStyle = rectangle.color;
    context.fillRect(rectangle.posX, rectangle.posY, rectangle.width, rectangle.height);
}

function updateCanvas(){
    context.clearRect(0, 0, canvas.width, canvas.height);
    drawBall(ball);
    drawRectangle(paddle);
    for (const block of blocks){
        if (!block.destroyed){
            drawRectangle(block);
        }
    }
}
updateCanvas();

function launchBallRandomly(){
    const horizontalVelocityModulus = Math.floor(Math.random() * 3) + 1;
    const horizontalVelocityDirection = Math.floor(Math.random() * 2) == 0 ? 1 : -1;
    ball.velocityX = horizontalVelocityModulus * horizontalVelocityDirection;
}
launchBallRandomly();

function respawnBall(){
    ball.posX = canvas.width / 2;
    ball.posY = canvas.getBoundingClientRect().bottom - canvas.height * 0.35;
    ball.velocityX = 0;
    ball.velocityY = -5;
    launchBallRandomly();
}

function checkBallAndCanvasBorderCollision(){
    if (ball.posX - ball.radius <= 0 || ball.posX + ball.radius >= canvas.width){
        ball.velocityX *= -1;
    }
    if (ball.posY - ball.radius <= 0){
        ball.velocityY *= -1;
    }
}

function checkBallLeftCanvas(){
    if (ball.posY - ball.radius >= canvas.height){
        lives--;
        updateLives();
        respawnBall();
    }
}

function checkBallAndPaddleCollision(){
    if (
        ball.posX - ball.radius >= paddle.posX &&
        ball.posX + ball.radius <= paddle.posX + paddle.width &&
        ball.posY + ball.radius >= paddle.posY
    ){
        ball.velocityY *= -1;
    }
}

function checkBallAndBlockColission(block){
    const overlapping = 
        ball.posX + ball.radius >= block.posX &&
        ball.posX - ball.radius <= block.posX + block.width &&
        ball.posY + ball.radius >= block.posY &&
        ball.posY - ball.radius <= block.posY + block.height;
    if (!overlapping) return;
    
    const overlapLeft = ball.posX + ball.radius - block.posX;
    const overlapRight = block.posX + block.width - (ball.posX - ball.radius);
    const overlapTop = ball.posY + ball.radius - block.posY;
    const overlapBottom = block.posY + block.height - (ball.posY - ball.radius);
    const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

    if ((minOverlap === overlapLeft && ball.velocityX > 0) || (minOverlap === overlapRight && ball.velocityX < 0)){
        ball.velocityX *= -1;
    }
    else if ((minOverlap === overlapTop && ball.velocityY > 0) || (minOverlap === overlapBottom && ball.velocityY < 0)){
        ball.velocityY *= -1;
    }

    block.destroyed = true;
    score++;
    updateScore();
}

function checkPaddleAndCanvasBorderColission(){
    if (paddle.posX < 0){
        paddle.posX = 0;
    }
    if (paddle.posX + paddle.width > canvas.width){
        paddle.posX = canvas.width - paddle.width;
    }
}

function updateBall(){
    checkBallAndCanvasBorderCollision();
    checkBallLeftCanvas();
    checkBallAndPaddleCollision();
    for (const block of blocks) {
        if (!block.destroyed){
            checkBallAndBlockColission(block);
        }
    }
    ball.posX += ball.velocityX;
    ball.posY += ball.velocityY;
}

function updatePaddle(){
    checkPaddleAndCanvasBorderColission();
    paddle.posX += paddle.velocityX;
}

function gameLoop(){
    updateBall();
    updatePaddle();
    updateCanvas();
    requestAnimationFrame(gameLoop);
}
gameLoop();

window.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "a" || event.key === "ф"){
        paddle.velocityX = -5;
    }
    else if (event.key === "ArrowRight" || event.key === "d" || event.key === "в"){
        paddle.velocityX = 5;
    }
})