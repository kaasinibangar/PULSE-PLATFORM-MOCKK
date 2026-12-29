const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

let pulseTime = 0;

const keys = {};

window.addEventListener("keydown", (e) => {
  keys[e.code] = true;
});

window.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

const player = {
  x: WIDTH / 2 - 18,
  y: HEIGHT / 2 - 18,
  width: 36,
  height: 36,
  vx: 0,
  vy: 0,
  speed: 320,
  accel: 1800,
  friction: 1400,
};

const platforms = [
  // Ground platform
  { x: 0, y: HEIGHT - 36, width: WIDTH, height: 36 },
  // Training layout platforms
  { x: 90, y: 400, width: 180, height: 18 },
  { x: 340, y: 330, width: 200, height: 18 },
  { x: 630, y: 260, width: 210, height: 18 },
  { x: 160, y: 210, width: 170, height: 18 },
  { x: 450, y: 150, width: 180, height: 18 },
];

function drawBackground() {
  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#0b1021");
  sky.addColorStop(0.65, "#151d3b");
  sky.addColorStop(1, "#1e2749");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Subtle background grid
  ctx.strokeStyle = "rgba(80, 130, 255, 0.07)";
  ctx.lineWidth = 1;
  const gridSize = 48;

  for (let x = 0; x <= WIDTH; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, HEIGHT);
    ctx.stroke();
  }

  for (let y = 0; y <= HEIGHT; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WIDTH, y);
    ctx.stroke();
  }

  // Soft horizon glow
  const glowAlpha = 0.12 + Math.sin(pulseTime * 2) * 0.04;
  const glow = ctx.createRadialGradient(
    WIDTH / 2,
    HEIGHT * 0.78,
    20,
    WIDTH / 2,
    HEIGHT * 0.78,
    380
  );
  glow.addColorStop(0, `rgba(64, 200, 255, ${glowAlpha})`);
  glow.addColorStop(1, "rgba(64, 200, 255, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

function updatePlayer(dt) {
  let moveX = 0;
  let moveY = 0;

  if (keys["ArrowLeft"] || keys["KeyA"]) moveX -= 1;
  if (keys["ArrowRight"] || keys["KeyD"]) moveX += 1;
  if (keys["ArrowUp"] || keys["KeyW"]) moveY -= 1;
  if (keys["ArrowDown"] || keys["KeyS"]) moveY += 1;

  // Normalize diagonal movement
  if (moveX !== 0 && moveY !== 0) {
    const len = Math.hypot(moveX, moveY);
    moveX /= len;
    moveY /= len;
  }

  // Smooth acceleration and friction
  if (moveX !== 0) {
    player.vx += moveX * player.accel * dt;
  } else {
    const drop = player.friction * dt;
    if (Math.abs(player.vx) <= drop) player.vx = 0;
    else player.vx -= Math.sign(player.vx) * drop;
  }

  if (moveY !== 0) {
    player.vy += moveY * player.accel * dt;
  } else {
    const drop = player.friction * dt;
    if (Math.abs(player.vy) <= drop) player.vy = 0;
    else player.vy -= Math.sign(player.vy) * drop;
  }

  // Clamp max speed
  const currentSpeed = Math.hypot(player.vx, player.vy);
  if (currentSpeed > player.speed) {
    player.vx = (player.vx / currentSpeed) * player.speed;
    player.vy = (player.vy / currentSpeed) * player.speed;
  }

  player.x += player.vx * dt;
  player.y += player.vy * dt;

  // Keep player inside game boundaries
  if (player.x < 0) {
    player.x = 0;
    player.vx = 0;
  } else if (player.x + player.width > WIDTH) {
    player.x = WIDTH - player.width;
    player.vx = 0;
  }

  if (player.y < 0) {
    player.y = 0;
    player.vy = 0;
  } else if (player.y + player.height > HEIGHT) {
    player.y = HEIGHT - player.height;
    player.vy = 0;
  }
}

function drawPlatforms() {
  ctx.save();
  for (const plat of platforms) {
    // Outer neon cyan glow
    ctx.shadowColor = "#00f5ff";
    ctx.shadowBlur = 14;
    ctx.fillStyle = "rgba(8, 35, 58, 0.9)";
    ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

    // Neon cyan border
    ctx.shadowBlur = 8;
    ctx.strokeStyle = "#00f5ff";
    ctx.lineWidth = 2;
    ctx.strokeRect(plat.x, plat.y, plat.width, plat.height);

    // Bright top edge highlight
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#a5f3fc";
    ctx.fillRect(plat.x + 2, plat.y + 1, plat.width - 4, 3);
  }
  ctx.restore();
}

function drawPlayer() {
  ctx.save();
  ctx.shadowColor = "#38bdf8";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(player.x, player.y, player.width, player.height);

  // Inner core highlight
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#e0f2fe";
  ctx.fillRect(player.x + 8, player.y + 8, player.width - 16, player.height - 16);
  ctx.restore();
}

function update(dt) {
  pulseTime += dt;
  updatePlayer(dt);
}

function render() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawBackground();
  drawPlatforms();
  drawPlayer();
}

let lastTime = 0;

function gameLoop(timestamp) {
  const dt = (timestamp - lastTime) / 1000 || 0;
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
