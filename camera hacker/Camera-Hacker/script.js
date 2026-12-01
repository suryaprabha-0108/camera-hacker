/* =========================================
   G0331 Camera Hacker - Phase 3 Script
   Manages navigation, HUD controls, and the
   2D security room canvas environment.
   Gameplay mechanics come in later phases.
   ========================================= */

// 1. Grab references to HTML elements
const canvas = document.getElementById("game-canvas");
const canvasFrame = document.getElementById("canvas-frame");
const ctx = canvas.getContext("2d");

const screens = {
  "title-screen": document.getElementById("title-screen"),
  "level-select-screen": document.getElementById("level-select-screen"),
  "how-to-play-screen": document.getElementById("how-to-play-screen"),
  "game-screen": document.getElementById("game-screen"),
  "exit-screen": document.getElementById("exit-screen"),
};

const startBtn = document.getElementById("start-btn");
const howToPlayBtn = document.getElementById("how-to-play-btn");
const exitBtn = document.getElementById("exit-btn");
const confirmExitBtn = document.getElementById("confirm-exit-btn");
const backToMenuBtn = document.getElementById("back-to-menu-btn");
const exitTitle = document.getElementById("exit-title");
const exitMessage = document.getElementById("exit-message");
const backButtons = document.querySelectorAll('[data-action="back"]');
const levelCards = document.querySelectorAll(".level-card");

// Keep track of visited screens so Back always returns to the previous menu
const navigationHistory = ["title-screen"];

/**
 * Calculate responsive security room dimensions inside the canvas.
 */
function getRoomBounds(width, height) {
  const padding = Math.max(16, Math.min(width, height) * 0.05);
  const wallThickness = Math.max(10, Math.min(width, height) * 0.02);

  return {
    x: padding,
    y: padding,
    width: Math.max(100, width - padding * 2),
    height: Math.max(100, height - padding * 2),
    wallThickness,
  };
}

/**
 * Draw the dark floor and tactical neon grid inside the security room.
 */
function drawFloorGrid(room) {
  const { x, y, width, height, wallThickness } = room;
  const innerX = x + wallThickness;
  const innerY = y + wallThickness;
  const innerW = width - wallThickness * 2;
  const innerH = height - wallThickness * 2;

  // Room floor fill
  ctx.fillStyle = "#070d18";
  ctx.fillRect(innerX, innerY, innerW, innerH);

  // Clip grid lines cleanly inside the room walls
  ctx.save();
  ctx.beginPath();
  ctx.rect(innerX, innerY, innerW, innerH);
  ctx.clip();

  const minorGrid = 40;
  const majorGrid = 80;

  // Minor neon blue grid lines
  ctx.strokeStyle = "rgba(0, 240, 255, 0.09)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let gx = innerX; gx <= innerX + innerW; gx += minorGrid) {
    ctx.moveTo(gx, innerY);
    ctx.lineTo(gx, innerY + innerH);
  }
  for (let gy = innerY; gy <= innerY + innerH; gy += minorGrid) {
    ctx.moveTo(innerX, gy);
    ctx.lineTo(innerX + innerW, gy);
  }
  ctx.stroke();

  // Major tactical grid lines
  ctx.strokeStyle = "rgba(0, 240, 255, 0.18)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let gx = innerX; gx <= innerX + innerW; gx += majorGrid) {
    ctx.moveTo(gx, innerY);
    ctx.lineTo(gx, innerY + innerH);
  }
  for (let gy = innerY; gy <= innerY + innerH; gy += majorGrid) {
    ctx.moveTo(innerX, gy);
    ctx.lineTo(innerX + innerW, gy);
  }
  ctx.stroke();

  // Subtle neon green dots at grid intersections
  ctx.fillStyle = "rgba(0, 255, 157, 0.25)";
  for (let gx = innerX + minorGrid; gx < innerX + innerW; gx += minorGrid) {
    for (let gy = innerY + minorGrid; gy < innerY + innerH; gy += minorGrid) {
      ctx.fillRect(gx - 1.5, gy - 1.5, 3, 3);
    }
  }

  // Subtle floor sector watermark
  ctx.fillStyle = "rgba(0, 240, 255, 0.16)";
  ctx.font = `700 ${Math.max(12, Math.min(22, innerW * 0.024))}px "Segoe UI", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("SECTOR 01 // TRAINING ROOM", innerX + innerW / 2, innerY + innerH / 2);

  ctx.restore();
}

/**
 * Draw one structural wall block with a neon border.
 */
function drawWallBlock(wx, wy, ww, wh, borderColor) {
  ctx.fillStyle = "#102238";
  ctx.fillRect(wx, wy, ww, wh);

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1.75;
  ctx.strokeRect(wx, wy, ww, wh);
}

/**
 * Draw static entry and exit airlock markers on the room boundary walls.
 */
function drawRoomMarkers(room) {
  const { x, y, width, height, wallThickness } = room;
  const gateHeight = Math.max(36, height * 0.14);
  const gateY = y + height / 2 - gateHeight / 2;

  ctx.save();
  ctx.font = '700 10px "Segoe UI", sans-serif';
  ctx.textBaseline = "middle";

  // Left entry bay marker
  ctx.fillStyle = "#00ff9d";
  ctx.fillRect(x, gateY, wallThickness, gateHeight);
  ctx.textAlign = "left";
  ctx.fillText("ENTRY", x + wallThickness + 8, y + height / 2);

  // Right exit bay marker
  ctx.fillStyle = "#00f0ff";
  ctx.fillRect(x + width - wallThickness, gateY, wallThickness, gateHeight);
  ctx.textAlign = "right";
  ctx.fillText("EXIT", x + width - wallThickness - 8, y + height / 2);

  ctx.restore();
}

/**
 * Draw the outer security room walls, neon corners, and simple interior dividers.
 */
function drawRoomWalls(room) {
  const { x, y, width, height, wallThickness } = room;

  ctx.save();
  ctx.shadowColor = "rgba(0, 240, 255, 0.5)";
  ctx.shadowBlur = 12;

  // Outer perimeter walls (Top, Bottom, Left, Right)
  drawWallBlock(x, y, width, wallThickness, "#00f0ff");
  drawWallBlock(x, y + height - wallThickness, width, wallThickness, "#00f0ff");
  drawWallBlock(x, y, wallThickness, height, "#00f0ff");
  drawWallBlock(x + width - wallThickness, y, wallThickness, height, "#00f0ff");

  // Simple interior training room partition walls (responsive percentages)
  const innerX = x + wallThickness;
  const innerY = y + wallThickness;
  const innerW = width - wallThickness * 2;
  const innerH = height - wallThickness * 2;

  ctx.shadowColor = "rgba(0, 255, 157, 0.4)";
  drawWallBlock(innerX + innerW * 0.25, innerY + innerH * 0.2, wallThickness * 1.15, innerH * 0.35, "#00ff9d");
  drawWallBlock(innerX + innerW * 0.68, innerY + innerH * 0.45, wallThickness * 1.15, innerH * 0.35, "#00ff9d");
  drawWallBlock(innerX + innerW * 0.38, innerY + innerH * 0.7, innerW * 0.24, wallThickness * 1.15, "#00ff9d");

  // Neon green corner nodes on the room frame
  const cornerSize = wallThickness + 4;
  ctx.fillStyle = "#00ff9d";
  ctx.fillRect(x - 2, y - 2, cornerSize, cornerSize);
  ctx.fillRect(x + width - cornerSize + 2, y - 2, cornerSize, cornerSize);
  ctx.fillRect(x - 2, y + height - cornerSize + 2, cornerSize, cornerSize);
  ctx.fillRect(x + width - cornerSize + 2, y + height - cornerSize + 2, cornerSize, cornerSize);

  ctx.restore();

  drawRoomMarkers(room);
}

/**
 * Resize the canvas internal drawing buffer to match its
 * container size and device pixel ratio for sharp graphics.
 */
function resizeCanvas() {
  const target = canvasFrame || canvas;
  const rect = target.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) {
    return;
  }

  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(rect.width * dpr);
  canvas.height = Math.floor(rect.height * dpr);

  // Scale drawing operations so coordinates stay in CSS pixels
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  renderCanvas(rect.width, rect.height);
}

/**
 * Render the 2D dark futuristic security room on the HTML5 Canvas.
 */
function renderCanvas(width, height) {
  if (width <= 0 || height <= 0) {
    return;
  }

  ctx.clearRect(0, 0, width, height);

  // Outer void backdrop
  ctx.fillStyle = "#03060c";
  ctx.fillRect(0, 0, width, height);

  const room = getRoomBounds(width, height);
  drawFloorGrid(room);
  drawRoomWalls(room);
}

/**
 * Reset the Exit confirmation screen back to its initial prompt.
 */
function resetExitScreen() {
  exitTitle.textContent = "Exit Game?";
  exitMessage.textContent =
    "Are you sure you want to exit Camera Hacker? Browsers cannot close tabs automatically, so you can confirm below or return to the menu.";
  confirmExitBtn.classList.remove("hidden");
}

/**
 * Display one screen by ID and hide all other screens.
 */
function showScreen(screenId) {
  Object.entries(screens).forEach(([id, element]) => {
    if (id === screenId) {
      element.classList.remove("hidden");
    } else {
      element.classList.add("hidden");
    }
  });

  if (screenId === "exit-screen") {
    resetExitScreen();
  }

  // Measure and draw the canvas once the game screen is visible
  if (screenId === "game-screen") {
    resizeCanvas();
    window.requestAnimationFrame(resizeCanvas);
  }
}

/**
 * Navigate forward to a new screen and record it in history.
 */
function navigateTo(screenId) {
  const currentScreen = navigationHistory[navigationHistory.length - 1];
  if (currentScreen !== screenId) {
    navigationHistory.push(screenId);
  }
  showScreen(screenId);
}

/**
 * Return to the previous screen in navigation history.
 */
function navigateBack() {
  if (navigationHistory.length > 1) {
    navigationHistory.pop();
    const previousScreen = navigationHistory[navigationHistory.length - 1];
    showScreen(previousScreen);
  }
}

/**
 * Return directly to the Main Menu and reset navigation history.
 */
function navigateToMainMenu() {
  navigationHistory.length = 0;
  navigationHistory.push("title-screen");
  showScreen("title-screen");
}

/**
 * Handle clicking a level card on the Level Selection screen.
 */
function handleLevelSelect(event) {
  const card = event.currentTarget;

  // Prevent locked levels from being selected
  if (card.disabled || card.classList.contains("locked")) {
    return;
  }

  if (card.dataset.level === "1") {
    navigateTo("game-screen");
  }
}

/**
 * Show a clean confirmation message when Confirm Exit is clicked.
 */
function handleConfirmExit() {
  exitTitle.textContent = "Session Disconnected";
  exitMessage.textContent =
    "You have safely exited NODE // G0331. You may now close this browser tab or click Back to return to the Main Menu.";
  confirmExitBtn.classList.add("hidden");
}

/**
 * Support pressing Escape to go back to the previous menu.
 */
function handleKeyDown(event) {
  if (event.key === "Escape") {
    navigateBack();
  }
}

// 2. Wire up event listeners
startBtn.addEventListener("click", () => navigateTo("level-select-screen"));
howToPlayBtn.addEventListener("click", () => navigateTo("how-to-play-screen"));
exitBtn.addEventListener("click", () => navigateTo("exit-screen"));
confirmExitBtn.addEventListener("click", handleConfirmExit);
backToMenuBtn.addEventListener("click", navigateToMainMenu);

backButtons.forEach((button) => {
  button.addEventListener("click", navigateBack);
});

levelCards.forEach((card) => {
  card.addEventListener("click", handleLevelSelect);
});

window.addEventListener("resize", resizeCanvas);
window.addEventListener("keydown", handleKeyDown);

if (typeof ResizeObserver !== "undefined" && canvasFrame) {
  const frameObserver = new ResizeObserver(resizeCanvas);
  frameObserver.observe(canvasFrame);
}

// 3. Initialize the view on the Main Menu when the page loads
showScreen("title-screen");
