const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const restartBtn = document.getElementById("restartBtn");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

let pulseTime = 0;

const level = {
  duration: 60,
  timeLeft: 60,
  score: 0,
  status: "playing", // "playing" | "won" | "lost"
};

const orbs = [
  { x: 180, y: 372, radius: 10, collected: false },
  { x: 440, y: 302, radius: 10, collected: false },
  { x: 735, y: 232, radius: 10, collected: false },
  { x: 245, y: 182, radius: 10, collected: false },
  { x: 540, y: 122, radius: 10, collected: false },
];

const beat = {
  bpm: 120,
  interval: 60 / 120,
  timer: 0,
  count: 0,
  pulse: 0,
};

const keys = {};

window.addEventListener("keydown", (e) => {
  keys[e.code] = true;
});

window.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

const player = {
  x: WIDTH / 2 - 18,
  y: HEIGHT - 36 - 36,
  width: 36,
  height: 36,
  vx: 0,
  vy: 0,
  speed: 320,
  accel: 1800,
  friction: 1400,
  gravity: 1350,
  jumpForce: -560,
  onGround: false,
};

const platforms = [
  // Ground platform (always active)
  { x: 0, y: HEIGHT - 36, width: WIDTH, height: 36, alwaysActive: true },
  // Training layout platforms (active on specific 4-beat steps)
  { x: 90, y: 400, width: 180, height: 18, activeBeats: [0, 2] },
  { x: 340, y: 330, width: 200, height: 18, activeBeats: [1, 3] },
  { x: 630, y: 260, width: 210, height: 18, activeBeats: [0, 2] },
  { x: 160, y: 210, width: 170, height: 18, activeBeats: [1, 3] },
  { x: 450, y: 150, width: 180, height: 18, activeBeats: [0, 1] },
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

  if (keys["ArrowLeft"] || keys["KeyA"]) moveX -= 1;
  if (keys["ArrowRight"] || keys["KeyD"]) moveX += 1;

  // Horizontal acceleration and friction
  if (moveX !== 0) {
    player.vx += moveX * player.accel * dt;
  } else {
    const drop = player.friction * dt;
    if (Math.abs(player.vx) <= drop) player.vx = 0;
    else player.vx -= Math.sign(player.vx) * drop;
  }

  // Clamp horizontal speed
  if (Math.abs(player.vx) > player.speed) {
    player.vx = Math.sign(player.vx) * player.speed;
  }

  // Jump when grounded
  const jumpPressed = keys["Space"] || keys["ArrowUp"] || keys["KeyW"];
  if (jumpPressed && player.onGround) {
    player.vy = player.jumpForce;
    player.onGround = false;
  }

  // Apply gravity
  player.vy += player.gravity * dt;

  const prevBottom = player.y + player.height;
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  player.onGround = false;

  // Keep player inside horizontal boundaries
  if (player.x < 0) {
    player.x = 0;
    player.vx = 0;
  } else if (player.x + player.width > WIDTH) {
    player.x = WIDTH - player.width;
    player.vx = 0;
  }

  // Platform collision (only active platforms)
  if (player.vy >= 0) {
    const currBottom = player.y + player.height;
    for (const plat of platforms) {
      if (!isPlatformActive(plat)) continue;

      const withinX =
        player.x + player.width > plat.x && player.x < plat.x + plat.width;
      const crossedTop = prevBottom <= plat.y + 4 && currBottom >= plat.y;

      if (withinX && crossedTop) {
        player.y = plat.y - player.height;
        player.vy = 0;
        player.onGround = true;
        break;
      }
    }
  }

  // Keep player inside vertical boundaries
  if (player.y < 0) {
    player.y = 0;
    player.vy = 0;
  } else if (player.y + player.height > HEIGHT) {
    player.y = HEIGHT - player.height;
    player.vy = 0;
    player.onGround = true;
  }
}

function isPlatformActive(plat) {
  if (plat.alwaysActive) return true;
  const currentStep = beat.count % 4;
  return plat.activeBeats.includes(currentStep);
}

function drawPlatforms() {
  ctx.save();
  for (const plat of platforms) {
    if (!isPlatformActive(plat)) continue;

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

function updateBeat(dt) {
  beat.timer += dt;
  if (beat.timer >= beat.interval) {
    beat.timer -= beat.interval;
    beat.count += 1;
    beat.pulse = 1;
  }

  // Smoothly decay visual pulse
  if (beat.pulse > 0) {
    beat.pulse = Math.max(0, beat.pulse - dt * 4);
  }
}

function drawBeatIndicator() {
  const x = WIDTH - 140;
  const y = 34;

  ctx.save();

  // Pulsing beat ring
  const radius = 10 + beat.pulse * 6;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(0, 245, 255, ${0.25 + beat.pulse * 0.65})`;
  ctx.shadowColor = "#00f5ff";
  ctx.shadowBlur = 10 + beat.pulse * 12;
  ctx.fill();

  // Inner core dot
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#e0f2fe";
  ctx.shadowBlur = 0;
  ctx.fill();

  // BPM & 4-beat bar dots
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "600 13px system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText(`${beat.bpm} BPM`, x + 22, y);

  const activeStep = beat.count % 4;
  for (let i = 0; i < 4; i++) {
    const dotX = x - 18 + i * 12;
    const dotY = y + 24;
    ctx.beginPath();
    ctx.arc(dotX, dotY, i === activeStep ? 4 : 3, 0, Math.PI * 2);
    ctx.fillStyle = i === activeStep ? "#00f5ff" : "rgba(148, 163, 184, 0.35)";
    ctx.fill();
  }

  ctx.restore();
}

function resetGame() {
  player.x = WIDTH / 2 - 18;
  player.y = HEIGHT - 36 - 36;
  player.vx = 0;
  player.vy = 0;
  player.onGround = false;

  beat.timer = 0;
  beat.count = 0;
  beat.pulse = 0;

  level.timeLeft = level.duration;
  level.score = 0;
  level.status = "playing";

  for (const orb of orbs) {
    orb.collected = false;
  }
}

restartBtn.addEventListener("click", resetGame);

function updateOrbs() {
  const px = player.x + player.width / 2;
  const py = player.y + player.height / 2;

  let remaining = 0;
  for (const orb of orbs) {
    if (orb.collected) continue;

    const dist = Math.hypot(px - orb.x, py - orb.y);
    if (dist < orb.radius + player.width * 0.45) {
      orb.collected = true;
      level.score += 100;
    } else {
      remaining += 1;
    }
  }

  if (remaining === 0) {
    level.status = "won";
  }
}

function drawOrbs() {
  ctx.save();
  for (const orb of orbs) {
    if (orb.collected) continue;

    const bob = Math.sin(pulseTime * 4 + orb.x) * 3;
    ctx.beginPath();
    ctx.arc(orb.x, orb.y + bob, orb.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#facc15";
    ctx.shadowColor = "#facc15";
    ctx.shadowBlur = 14;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(orb.x, orb.y + bob, orb.radius * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = "#fef9c3";
    ctx.shadowBlur = 0;
    ctx.fill();
  }
  ctx.restore();
}

function drawHUD() {
  ctx.save();
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "700 16px system-ui, sans-serif";
  ctx.textBaseline = "top";

  ctx.fillText(`SCORE: ${level.score}`, 20, 20);

  const timeColor = level.timeLeft <= 10 ? "#f87171" : "#e2e8f0";
  ctx.fillStyle = timeColor;
  ctx.fillText(`TIME: ${Math.ceil(level.timeLeft)}s`, 20, 44);
  ctx.restore();
}

function drawEndOverlay() {
  if (level.status === "playing") return;

  ctx.save();
  ctx.fillStyle = "rgba(8, 12, 24, 0.72)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (level.status === "won") {
    ctx.fillStyle = "#00f5ff";
    ctx.font = "800 42px system-ui, sans-serif";
    ctx.fillText("LEVEL 1 COMPLETE!", WIDTH / 2, HEIGHT / 2 - 24);
  } else {
    ctx.fillStyle = "#f87171";
    ctx.font = "800 42px system-ui, sans-serif";
    ctx.fillText("TIME'S UP!", WIDTH / 2, HEIGHT / 2 - 24);
  }

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "600 18px system-ui, sans-serif";
  ctx.fillText(`Final Score: ${level.score}`, WIDTH / 2, HEIGHT / 2 + 20);
  ctx.restore();
}

function update(dt) {
  pulseTime += dt;
  if (level.status !== "playing") return;

  level.timeLeft = Math.max(0, level.timeLeft - dt);
  if (level.timeLeft <= 0) {
    level.status = "lost";
    return;
  }

  updateBeat(dt);
  updatePlayer(dt);
  updateOrbs();
}

function render() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawBackground();
  drawPlatforms();
  drawOrbs();
  drawPlayer();
  drawBeatIndicator();
  drawHUD();
  drawEndOverlay();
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
