const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const restartBtn = document.getElementById("restartBtn");
const menuBtn = document.getElementById("menuBtn");
const menuOverlay = document.getElementById("menuOverlay");
const mainMenuView = document.getElementById("mainMenuView");
const levelsView = document.getElementById("levelsView");
const settingsView = document.getElementById("settingsView");
const playBtn = document.getElementById("playBtn");
const levelsBtn = document.getElementById("levelsBtn");
const settingsBtn = document.getElementById("settingsBtn");
const settingGrid = document.getElementById("settingGrid");
const settingGlow = document.getElementById("settingGlow");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

let pulseTime = 0;

const level = {
  current: 1,
  duration: 60,
  timeLeft: 60,
  score: 0,
  lives: 3,
  status: "menu", // "menu" | "playing" | "won" | "lost"
  lossReason: "",
};

const settings = {
  showGrid: true,
  showGlow: true,
};

const activePowerUps = {
  speed: 0,
  shield: 0,
};

let particles = [];

const levels = {
  1: {
    bpm: 30,
    barLength: 4,
    platforms: [
      { x: 0, y: HEIGHT - 36, width: WIDTH, height: 36, alwaysActive: true },
      { x: 90, y: 400, width: 180, height: 18, activeBeats: [0, 2] },
      { x: 340, y: 330, width: 200, height: 18, activeBeats: [1, 3] },
      { x: 630, y: 260, width: 210, height: 18, activeBeats: [0, 2] },
      { x: 160, y: 210, width: 170, height: 18, activeBeats: [1, 3] },
      { x: 450, y: 150, width: 180, height: 18, activeBeats: [0, 1], color: "#a855f7", highlight: "#e9d5ff" },
      { x: 700, y: 150, width: 140, height: 18, activeBeats: [2, 3], color: "#10b981", highlight: "#a7f3d0" },
    ],
    orbs: [
      { x: 180, y: 372, radius: 10, type: "coin", points: 50 },
      { x: 440, y: 302, radius: 10, type: "coin", points: 50 },
      { x: 735, y: 232, radius: 10, type: "coin", points: 50 },
      { x: 245, y: 182, radius: 12, type: "reward", points: 150 },
      { x: 540, y: 122, radius: 12, type: "reward", points: 150 },
      { x: 770, y: 122, radius: 10, type: "coin", points: 50 },
    ],
    obstacles: [
      { x: 360, y: 294, width: 28, height: 28, pattern: "horizontal", baseX: 360, range: 120, speed: 1.0 },
    ],
  },
  2: {
    bpm: 35,
    barLength: 8,
    platforms: [
      { x: 0, y: HEIGHT - 36, width: WIDTH, height: 36, alwaysActive: true },
      { x: 40, y: 420, width: 115, height: 18, activeBeats: [0, 2, 4, 6] },
      { x: 265, y: 350, width: 110, height: 18, activeBeats: [1, 3, 5, 7] },
      { x: 505, y: 295, width: 110, height: 18, activeBeats: [0, 1, 4, 5] },
      { x: 765, y: 245, width: 115, height: 18, activeBeats: [2, 3, 6, 7] },
      { x: 550, y: 175, width: 105, height: 18, activeBeats: [0, 3, 4, 7], color: "#a855f7", highlight: "#e9d5ff" },
      { x: 295, y: 140, width: 110, height: 18, activeBeats: [1, 2, 5, 6], color: "#a855f7", highlight: "#e9d5ff" },
      { x: 65, y: 110, width: 105, height: 18, activeBeats: [0, 2, 5, 7], color: "#10b981", highlight: "#a7f3d0" },
      { x: 430, y: 80, width: 120, height: 18, activeBeats: [1, 3, 4, 6], color: "#10b981", highlight: "#a7f3d0" },
      { x: 710, y: 115, width: 115, height: 18, activeBeats: [0, 1, 2, 3], color: "#f59e0b", highlight: "#fde68a" },
    ],
    orbs: [
      { x: 97, y: 392, radius: 10, type: "coin", points: 50 },
      { x: 320, y: 322, radius: 10, type: "coin", points: 50 },
      { x: 560, y: 267, radius: 10, type: "coin", points: 50 },
      { x: 822, y: 217, radius: 12, type: "reward", points: 150 },
      { x: 602, y: 147, radius: 10, type: "coin", points: 50 },
      { x: 117, y: 82, radius: 12, type: "reward", points: 150 },
      { x: 490, y: 52, radius: 12, type: "reward", points: 150 },
      { x: 767, y: 87, radius: 10, type: "coin", points: 50 },
    ],
    obstacles: [
      { x: 260, y: 334, width: 28, height: 28, pattern: "horizontal", baseX: 260, range: 140, speed: 1.15 },
      { x: 680, y: 220, width: 28, height: 28, pattern: "vertical", baseY: 220, range: 90, speed: 1.1 },
      { x: 420, y: 190, width: 26, height: 26, pattern: "circular", cx: 420, cy: 190, radius: 65, speed: 0.95 },
    ],
  },
  3: {
    bpm: 40,
    barLength: 8,
    platforms: [
      { x: 0, y: HEIGHT - 36, width: WIDTH, height: 36, alwaysActive: true },
      { x: 60, y: 425, width: 100, height: 18, activeBeats: [0, 3, 6] },
      { x: 245, y: 365, width: 95, height: 18, activeBeats: [1, 4, 7], color: "#a855f7", highlight: "#e9d5ff" },
      { x: 440, y: 315, width: 95, height: 18, activeBeats: [0, 2, 5], color: "#10b981", highlight: "#a7f3d0" },
      { x: 645, y: 265, width: 95, height: 18, activeBeats: [1, 3, 6] },
      { x: 820, y: 215, width: 95, height: 18, activeBeats: [2, 4, 7], color: "#f59e0b", highlight: "#fde68a" },
      { x: 615, y: 155, width: 95, height: 18, activeBeats: [0, 3, 5], color: "#a855f7", highlight: "#e9d5ff" },
      { x: 390, y: 120, width: 100, height: 18, activeBeats: [1, 4, 6], color: "#10b981", highlight: "#a7f3d0" },
      { x: 165, y: 155, width: 95, height: 18, activeBeats: [2, 5, 7] },
      { x: 45, y: 95, width: 95, height: 18, activeBeats: [0, 3, 6], color: "#f59e0b", highlight: "#fde68a" },
      { x: 430, y: 65, width: 110, height: 18, activeBeats: [1, 4, 7], color: "#a855f7", highlight: "#e9d5ff" },
    ],
    orbs: [
      { x: 110, y: 397, radius: 10, type: "coin", points: 50 },
      { x: 292, y: 337, radius: 10, type: "coin", points: 50 },
      { x: 487, y: 287, radius: 10, type: "coin", points: 50 },
      { x: 692, y: 237, radius: 12, type: "reward", points: 150 },
      { x: 867, y: 187, radius: 12, type: "reward", points: 150 },
      { x: 662, y: 127, radius: 10, type: "coin", points: 50 },
      { x: 212, y: 127, radius: 10, type: "coin", points: 50 },
      { x: 92, y: 67, radius: 12, type: "reward", points: 150 },
      { x: 485, y: 37, radius: 12, type: "reward", points: 150 },
    ],
    obstacles: [
      { x: 340, y: 395, width: 28, height: 28, pattern: "horizontal", baseX: 340, range: 180, speed: 1.3 },
      { x: 560, y: 210, width: 28, height: 28, pattern: "vertical", baseY: 210, range: 105, speed: 1.2 },
      { x: 290, y: 180, width: 26, height: 26, pattern: "circular", cx: 290, cy: 180, radius: 75, speed: 1.1 },
      { x: 755, y: 140, width: 26, height: 26, pattern: "vertical", baseY: 140, range: 85, speed: 1.25 },
      { x: 480, y: 245, width: 26, height: 26, pattern: "diagonal", baseX: 480, baseY: 245, rangeX: 110, rangeY: 70, speed: 1.15 },
      { x: 150, y: 280, width: 26, height: 26, pattern: "horizontal", baseX: 150, range: 130, speed: 1.35 },
    ],
  },
};

let platforms = levels[1].platforms;
let orbs = levels[1].orbs.map((o) => ({ ...o, collected: false }));
let obstacles = levels[1].obstacles.map((ob) => ({ ...ob }));

const beat = {
  bpm: 30,
  interval: 60 / 30,
  barLength: 4,
  timer: 0,
  count: 0,
  pulse: 0,
};

const keys = {};

window.addEventListener("keydown", (e) => {
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
    e.preventDefault();
  }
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
  currentPlatform: null,
  facing: 1,
  runCycle: 0,
};



function drawBackground() {
  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#0b1021");
  sky.addColorStop(0.65, "#151d3b");
  sky.addColorStop(1, "#1e2749");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Subtle background grid
  if (settings.showGrid) {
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
    player.facing = moveX;
  } else {
    const drop = player.friction * dt;
    if (Math.abs(player.vx) <= drop) player.vx = 0;
    else player.vx -= Math.sign(player.vx) * drop;
  }

  // Clamp horizontal speed (boosted if speed power-up is active)
  const maxSpeed = activePowerUps.speed > 0 ? player.speed * 1.4 : player.speed;
  if (Math.abs(player.vx) > maxSpeed) {
    player.vx = Math.sign(player.vx) * maxSpeed;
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
  player.currentPlatform = null;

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
        player.currentPlatform = plat;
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

  // Advance running animation cycle when moving on ground
  if (player.onGround && Math.abs(player.vx) > 15) {
    player.runCycle += (Math.abs(player.vx) / player.speed) * dt * 12;
  } else {
    player.runCycle = 0;
  }
}

function isPlatformActive(plat) {
  if (plat.alwaysActive || plat === player.currentPlatform) return true;
  const currentStep = beat.count % beat.barLength;
  return plat.activeBeats.includes(currentStep);
}

function drawPlatforms() {
  ctx.save();
  for (const plat of platforms) {
    if (!isPlatformActive(plat)) continue;

    const color = plat.color || "#00f5ff";
    const highlight = plat.highlight || "#a5f3fc";

    // Outer neon glow synchronized with beat pulse
    ctx.shadowColor = color;
    ctx.shadowBlur = settings.showGlow ? 10 + beat.pulse * 12 : 0;
    ctx.fillStyle = "rgba(8, 35, 58, 0.9)";
    ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

    // Neon border
    ctx.shadowBlur = 8;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.strokeRect(plat.x, plat.y, plat.width, plat.height);

    // Bright top edge highlight
    ctx.shadowBlur = 0;
    ctx.fillStyle = highlight;
    ctx.fillRect(plat.x + 2, plat.y + 1, plat.width - 4, 3);
  }
  ctx.restore();
}

function drawPlayer() {
  ctx.save();
  const cx = player.x + player.width / 2;
  const bottom = player.y + player.height;
  const isRunning = player.onGround && Math.abs(player.vx) > 15;
  const swing = isRunning ? Math.sin(player.runCycle) : 0;

  ctx.shadowColor = "#38bdf8";
  ctx.shadowBlur = 10;
  ctx.lineCap = "round";

  // Legs
  ctx.strokeStyle = "#0284c7";
  ctx.lineWidth = 4.5;
  if (!player.onGround) {
    ctx.beginPath();
    ctx.moveTo(cx - 3, bottom - 12);
    ctx.lineTo(cx - 8, bottom - 2);
    ctx.moveTo(cx + 3, bottom - 12);
    ctx.lineTo(cx + 8, bottom - 4);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx - 3, bottom - 12);
    ctx.lineTo(cx - 3 + swing * 7, bottom);
    ctx.moveTo(cx + 3, bottom - 12);
    ctx.lineTo(cx + 3 - swing * 7, bottom);
    ctx.stroke();
  }

  // Torso / Body
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(cx - 6, bottom - 24, 12, 13);

  // Arms
  ctx.strokeStyle = "#7dd3fc";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(cx - 5, bottom - 22);
  ctx.lineTo(cx - 7 - swing * 6, bottom - 12);
  ctx.moveTo(cx + 5, bottom - 22);
  ctx.lineTo(cx + 7 + swing * 6, bottom - 12);
  ctx.stroke();

  // Head
  ctx.beginPath();
  ctx.arc(cx, bottom - 30, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = "#e0f2fe";
  ctx.fill();

  // Eye facing movement direction
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(cx + player.facing * 2.5, bottom - 30.5, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Side-by-side blink lines when moving horizontally
  if (Math.abs(player.vx) > 10) {
    const dir = Math.sign(player.vx);
    const lineAlpha = 0.45 + Math.sin(pulseTime * 6) * 0.25;
    ctx.strokeStyle = `rgba(0, 245, 255, ${lineAlpha})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const ly = player.y + 8 + i * 9;
      const lx = cx - dir * (16 + i * 3);
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx - dir * 10, ly);
    }
    ctx.stroke();
  }

  // Shield aura when shield power-up is active
  if (activePowerUps.shield > 0) {
    ctx.beginPath();
    ctx.arc(
      cx,
      player.y + player.height / 2,
      player.width * 0.78,
      0,
      Math.PI * 2
    );
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 2.5;
    ctx.shadowColor = "#10b981";
    ctx.shadowBlur = 12;
    ctx.stroke();
  }
  ctx.restore();
}

function updateBeat(dt) {
  beat.timer += dt;
  while (beat.timer >= beat.interval) {
    beat.timer -= beat.interval;
    beat.count += 1;
    beat.pulse = 1;
  }

  // Smoothly decay visual pulse
  if (beat.pulse > 0) {
    beat.pulse = Math.max(0, beat.pulse - dt * 2);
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

  // BPM & beat status + bar dots
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "700 13px system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText(`${beat.bpm} BPM`, x + 22, y - 6);

  ctx.fillStyle = "#38bdf8";
  ctx.font = "600 11px system-ui, sans-serif";
  const stepNum = (beat.count % beat.barLength) + 1;
  ctx.fillText(`BEAT ${stepNum}/${beat.barLength}`, x + 22, y + 10);

  const activeStep = beat.count % beat.barLength;
  for (let i = 0; i < beat.barLength; i++) {
    const dotX = x - 18 + i * 12;
    const dotY = y + 24;
    ctx.beginPath();
    ctx.arc(dotX, dotY, i === activeStep ? 4 : 3, 0, Math.PI * 2);
    ctx.fillStyle = i === activeStep ? "#00f5ff" : "rgba(148, 163, 184, 0.35)";
    ctx.fill();
  }

  ctx.restore();
}

function loadLevel(num, keepScore = false) {
  const data = levels[num];
  level.current = num;
  platforms = data.platforms;
  orbs = data.orbs.map((o) => ({ ...o, collected: false }));
  obstacles = data.obstacles.map((ob) => ({ ...ob }));

  player.x = WIDTH / 2 - 18;
  player.y = HEIGHT - 36 - 36;
  player.vx = 0;
  player.vy = 0;
  player.onGround = false;

  beat.bpm = data.bpm;
  beat.interval = 60 / data.bpm;
  beat.barLength = data.barLength;
  beat.timer = 0;
  beat.count = 0;
  beat.pulse = 0;

  level.timeLeft = level.duration;
  if (!keepScore) {
    level.score = 0;
    level.lives = 3;
  }
  level.status = "playing";
  level.lossReason = "";
  activePowerUps.speed = 0;
  activePowerUps.shield = 0;
  particles = [];
}

function resetGame() {
  loadLevel(level.current, false);
}

function showMenuView(view) {
  mainMenuView.classList.add("hidden");
  levelsView.classList.add("hidden");
  settingsView.classList.add("hidden");
  view.classList.remove("hidden");
}

function openMenu() {
  level.status = "menu";
  showMenuView(mainMenuView);
  menuOverlay.classList.remove("hidden");
}

function startLevel(num) {
  menuOverlay.classList.add("hidden");
  loadLevel(num, false);
}

playBtn.addEventListener("click", () => startLevel(1));
levelsBtn.addEventListener("click", () => showMenuView(levelsView));
settingsBtn.addEventListener("click", () => showMenuView(settingsView));
menuBtn.addEventListener("click", openMenu);

document.querySelectorAll(".back-btn").forEach((btn) => {
  btn.addEventListener("click", () => showMenuView(mainMenuView));
});

document.querySelectorAll(".level-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const num = Number(btn.dataset.level);
    startLevel(num);
  });
});

settingGrid.addEventListener("change", () => {
  settings.showGrid = settingGrid.checked;
});

settingGlow.addEventListener("change", () => {
  settings.showGlow = settingGlow.checked;
});

restartBtn.addEventListener("click", resetGame);

window.addEventListener("keydown", (e) => {
  if (e.code === "Enter" && level.status === "won" && levels[level.current + 1]) {
    loadLevel(level.current + 1, true);
  } else if (e.code === "KeyR") {
    resetGame();
  }
});

function updateObstacles() {
  for (const ob of obstacles) {
    if (ob.pattern === "horizontal") {
      ob.x = ob.baseX + Math.sin(pulseTime * ob.speed) * ob.range;
    } else if (ob.pattern === "vertical") {
      ob.y = ob.baseY + Math.sin(pulseTime * ob.speed) * ob.range;
    } else if (ob.pattern === "circular") {
      ob.x = ob.cx + Math.cos(pulseTime * ob.speed) * ob.radius - ob.width / 2;
      ob.y = ob.cy + Math.sin(pulseTime * ob.speed) * ob.radius - ob.height / 2;
    } else if (ob.pattern === "diagonal") {
      ob.x = ob.baseX + Math.sin(pulseTime * ob.speed) * ob.rangeX;
      ob.y = ob.baseY + Math.cos(pulseTime * ob.speed) * ob.rangeY;
    }

    // AABB collision with player
    const hit =
      player.x < ob.x + ob.width &&
      player.x + player.width > ob.x &&
      player.y < ob.y + ob.height &&
      player.y + player.height > ob.y;

    if (hit && activePowerUps.shield <= 0) {
      level.lives -= 1;
      if (level.lives <= 0) {
        level.status = "lost";
        level.lossReason = "OUT OF LIVES!";
      } else {
        player.x = WIDTH / 2 - 18;
        player.y = HEIGHT - 36 - 36;
        player.vx = 0;
        player.vy = 0;
        player.onGround = false;
        player.currentPlatform = null;
        activePowerUps.shield = 2;
      }
      return;
    }
  }
}

function drawObstacles() {
  ctx.save();
  for (const ob of obstacles) {
    ctx.shadowColor = "#ff2a6d";
    ctx.shadowBlur = 14;
    ctx.fillStyle = "#ff2a6d";
    ctx.fillRect(ob.x, ob.y, ob.width, ob.height);

    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#ffc2d4";
    ctx.lineWidth = 2;
    ctx.strokeRect(ob.x + 3, ob.y + 3, ob.width - 6, ob.height - 6);
  }
  ctx.restore();
}

function spawnCollectionParticles(x, y, color) {
  for (let i = 0; i < 12; i++) {
    const angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
    const speed = 70 + Math.random() * 110;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.45,
      maxLife: 0.45,
      color,
    });
  }
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

function drawParticles() {
  ctx.save();
  for (const p of particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.5 * alpha + 1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function updateOrbs() {
  const px = player.x + player.width / 2;
  const py = player.y + player.height / 2;

  let remaining = 0;
  for (const orb of orbs) {
    if (orb.collected) continue;

    const dist = Math.hypot(px - orb.x, py - orb.y);
    if (dist < orb.radius + player.width * 0.45) {
      orb.collected = true;
      level.score += orb.points || 100;
      const burstColor = orb.type === "reward" ? "#f472b6" : "#facc15";
      spawnCollectionParticles(orb.x, orb.y, burstColor);
      if (orb.type === "reward") {
        // Grant temporary shield or speed power-up on bonus reward
        if (level.current % 2 === 1) activePowerUps.speed = 5;
        else activePowerUps.shield = 5;
      }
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
    const isReward = orb.type === "reward";
    const mainColor = isReward ? "#f472b6" : "#facc15";
    const coreColor = isReward ? "#fce7f3" : "#fef9c3";

    ctx.beginPath();
    ctx.arc(orb.x, orb.y + bob, orb.radius, 0, Math.PI * 2);
    ctx.fillStyle = mainColor;
    ctx.shadowColor = mainColor;
    ctx.shadowBlur = isReward ? 18 : 14;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(orb.x, orb.y + bob, orb.radius * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = coreColor;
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

  ctx.fillText(`LEVEL: ${level.current}`, 20, 20);
  ctx.fillText(`SCORE: ${level.score}`, 20, 44);
  ctx.fillStyle = "#f472b6";
  ctx.fillText(`LIVES: ${"❤".repeat(Math.max(0, level.lives))}`, 130, 20);

  const timeColor = level.timeLeft <= 10 ? "#f87171" : "#e2e8f0";
  ctx.fillStyle = timeColor;
  ctx.fillText(`TIME: ${Math.ceil(level.timeLeft)}s`, 20, 68);

  // 60s timer progress bar
  const barWidth = 130;
  const barHeight = 5;
  const ratio = Math.max(0, level.timeLeft / level.duration);
  ctx.fillStyle = "rgba(148, 163, 184, 0.25)";
  ctx.fillRect(20, 90, barWidth, barHeight);
  ctx.fillStyle = level.timeLeft <= 10 ? "#f87171" : "#00f5ff";
  ctx.fillRect(20, 90, barWidth * ratio, barHeight);

  let hudY = 104;
  if (activePowerUps.speed > 0) {
    ctx.fillStyle = "#38bdf8";
    ctx.font = "600 13px system-ui, sans-serif";
    ctx.fillText(`SPEED BOOST: ${activePowerUps.speed.toFixed(1)}s`, 20, hudY);
    hudY += 20;
  }
  if (activePowerUps.shield > 0) {
    ctx.fillStyle = "#10b981";
    ctx.font = "600 13px system-ui, sans-serif";
    ctx.fillText(`SHIELD: ${activePowerUps.shield.toFixed(1)}s`, 20, hudY);
  }
  ctx.restore();
}

function drawEndOverlay() {
  if (level.status === "playing" || level.status === "menu") return;

  ctx.save();
  ctx.fillStyle = "rgba(8, 12, 24, 0.78)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Center card panel
  const cardW = 460;
  const cardH = 210;
  const cardX = (WIDTH - cardW) / 2;
  const cardY = (HEIGHT - cardH) / 2;
  const accent = level.status === "won" ? "#00f5ff" : "#f87171";

  ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 18;
  ctx.fillRect(cardX, cardY, cardW, cardH);
  ctx.strokeRect(cardX, cardY, cardW, cardH);
  ctx.shadowBlur = 0;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (level.status === "won") {
    ctx.fillStyle = "#00f5ff";
    ctx.font = "800 32px system-ui, sans-serif";
    const winTitle = levels[level.current + 1]
      ? `LEVEL ${level.current} COMPLETE!`
      : "YOU WIN! ALL LEVELS COMPLETE!";
    ctx.fillText(winTitle, WIDTH / 2, cardY + 52);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 17px system-ui, sans-serif";
    ctx.fillText(
      `Score: ${level.score}   |   Time Left: ${Math.ceil(level.timeLeft)}s`,
      WIDTH / 2,
      cardY + 104
    );

    ctx.fillStyle = "#a5f3fc";
    ctx.font = "600 15px system-ui, sans-serif";
    if (levels[level.current + 1]) {
      ctx.fillText("Press Enter for Next Level  •  R to Restart", WIDTH / 2, cardY + 154);
    } else {
      ctx.fillText("Press R or Click Restart to Play Again", WIDTH / 2, cardY + 154);
    }
  } else {
    ctx.fillStyle = "#f87171";
    ctx.font = "800 34px system-ui, sans-serif";
    ctx.fillText(level.lossReason || "TIME'S UP!", WIDTH / 2, cardY + 52);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 17px system-ui, sans-serif";
    ctx.fillText(
      `Level ${level.current}   |   Final Score: ${level.score}`,
      WIDTH / 2,
      cardY + 104
    );

    ctx.fillStyle = "#fca5a5";
    ctx.font = "600 15px system-ui, sans-serif";
    ctx.fillText("Press R or Click Restart to Try Again", WIDTH / 2, cardY + 154);
  }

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

  if (activePowerUps.speed > 0) activePowerUps.speed = Math.max(0, activePowerUps.speed - dt);
  if (activePowerUps.shield > 0) activePowerUps.shield = Math.max(0, activePowerUps.shield - dt);

  // Freeze blinking lines/beat while player is standing on a platform
  if (!(player.onGround && player.currentPlatform)) {
    updateBeat(dt);
  }
  updatePlayer(dt);
  updateObstacles();
  updateOrbs();
  updateParticles(dt);
}

function render() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawBackground();
  drawPlatforms();
  drawOrbs();
  drawObstacles();
  drawPlayer();
  drawParticles();
  drawBeatIndicator();
  drawHUD();
  drawEndOverlay();
}

let lastTime = 0;

function gameLoop(timestamp) {
  const rawDt = (timestamp - lastTime) / 1000 || 0;
  const dt = Math.min(rawDt, 0.05);
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
