const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

let pulseTime = 0;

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

function update(dt) {
  pulseTime += dt;
}

function render() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawBackground();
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
