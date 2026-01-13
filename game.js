// Game variables
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size to full screen
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
const scoreElement = document.getElementById('score');
const healthElement = document.getElementById('health');
const stageElement = document.getElementById('stage');
const playerElement = document.getElementById('player');

// Player
let player = {
    x: 50,
    y: canvas.height - 80,
    width: 40,
    height: 40,
    speed: 5
};

// Bullets
let bullets = [];
let bulletSpeed = 7;

// Enemies
let enemies = [];
let enemySpeed = 2;
let enemySpawnRate = 0.02;
let bossSpawned = false;
let boss = null;

// Game state
let score = 0;
let health = 100;
let stage = 1;
let keys = {};

// Event listeners
document.addEventListener('keydown', (e) => {
    keys[e.code] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

canvas.addEventListener('click', (e) => {
    shoot();
});

// Game loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function update() {
    // Player movement
    if (keys['KeyA'] && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys['KeyD'] && player.x < canvas.width - player.width) {
        player.x += player.speed;
    }
    if (keys['KeyW'] && player.y > 0) {
        player.y -= player.speed;
    }
    if (keys['KeyS'] && player.y < canvas.height - player.height) {
        player.y += player.speed;
    }

    // Update player position on screen
    updatePlayerPosition();

    // Shooting is now handled by mouse click

    // Update bullets
    bullets = bullets.filter(bullet => {
        bullet.x += bulletSpeed;
        return bullet.x < canvas.width;
    });

    // Spawn enemies in a straight line in the middle
    if (Math.random() < enemySpawnRate) {
        enemies.push({
            x: canvas.width,
            y: canvas.height / 2 - 15,
            width: 30,
            height: 30
        });
    }

    // Update enemies
    enemies = enemies.filter(enemy => {
        enemy.x -= enemySpeed;
        return enemy.x > -30;
    });

    // Check collisions
    bullets.forEach((bullet, bulletIndex) => {
        enemies.forEach((enemy, enemyIndex) => {
            if (bullet.x < enemy.x + enemy.width &&
                bullet.x + bullet.width > enemy.x &&
                bullet.y < enemy.y + enemy.height &&
                bullet.y + bullet.height > enemy.y) {
                // Collision detected
                bullets.splice(bulletIndex, 1);
                enemies.splice(enemyIndex, 1);
                score += 10;
                scoreElement.textContent = 'Skor: ' + score;
                stage = Math.floor(score / 100) + 1;
                stageElement.textContent = 'Stage: ' + stage;
            }
        });
    });

    // Check player-enemy collisions
    enemies.forEach((enemy, enemyIndex) => {
        if (player.x < enemy.x + enemy.width &&
            player.x + player.width > enemy.x &&
            player.y < enemy.y + enemy.height &&
            player.y + player.height > enemy.y) {
            // Player hit
            enemies.splice(enemyIndex, 1);
            health -= 20;
            healthElement.textContent = 'Health: ' + health;
            if (health <= 0) {
                alert('Game Over! Skor akhir: ' + score);
                resetGame();
            }
        }
    });

    // Check game over
    enemies.forEach(enemy => {
        if (enemy.x + enemy.width <= 0) {
            health -= 10;
            healthElement.textContent = 'Health: ' + health;
            if (health <= 0) {
                alert('Game Over! Skor akhir: ' + score);
                resetGame();
            }
        }
    });
}

function draw() {
    // Clear canvas with snowy gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(1, '#e0f7ff');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw snowflakes
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 100; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
    }

    // Draw bullets with glow
    ctx.shadowColor = '#ffff00';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#ffff00';
    bullets.forEach(bullet => {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });
    ctx.shadowBlur = 0;

    // Draw enemies as soldiers
    enemies.forEach(enemy => {
        // Body (green uniform)
        ctx.fillStyle = '#228B22';
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);

        // Head (flesh color with black helmet)
        ctx.fillStyle = '#F5DEB3';
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 2, enemy.y - 10, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Arms
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(enemy.x - 7, enemy.y + 10);
        ctx.lineTo(enemy.x + enemy.width + 7, enemy.y + 10);
        ctx.stroke();

        // Legs
        ctx.beginPath();
        ctx.moveTo(enemy.x + 5, enemy.y + enemy.height);
        ctx.lineTo(enemy.x + 5, enemy.y + enemy.height + 10);
        ctx.moveTo(enemy.x + enemy.width - 5, enemy.y + enemy.height);
        ctx.lineTo(enemy.x + enemy.width - 5, enemy.y + enemy.height + 10);
        ctx.stroke();

        // Gun
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(enemy.x + enemy.width, enemy.y + 10);
        ctx.lineTo(enemy.x + enemy.width + 15, enemy.y + 10);
        ctx.stroke();
    });
}

function updatePlayerPosition() {
    playerElement.style.left = player.x + 'px';
    playerElement.style.top = player.y + 'px';
}

function shoot() {
    bullets.push({
        x: player.x + player.width,
        y: player.y + player.height / 2 - 5,
        width: 10,
        height: 4
    });
}

function resetGame() {
    player.x = 50;
    player.y = canvas.height - 80;
    bullets = [];
    enemies = [];
    score = 0;
    health = 100;
    stage = 1;
    scoreElement.textContent = 'Skor: 0';
    healthElement.textContent = 'Health: ' + health;
    stageElement.textContent = 'Stage: ' + stage;
}

// Start game
gameLoop();