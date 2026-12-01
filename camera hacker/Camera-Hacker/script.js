/* =========================================
   G0331 Camera Hacker - Phase 2 Script
   Manages the HTML5 Canvas and screen navigation.
   Gameplay will be added in future phases.
   ========================================= */

// 1. Grab references to HTML elements
const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const screens = {
  "title-screen": document.getElementById("title-screen"),
  "level-select-screen": document.getElementById("level-select-screen"),
  "how-to-play-screen": document.getElementById("how-to-play-screen"),
  "level-placeholder-screen": document.getElementById("level-placeholder-screen"),
  "exit-screen": document.getElementById("exit-screen"),
};

const startBtn = document.getElementById("start-btn");
const howToPlayBtn = document.getElementById("how-to-play-btn");
const exitBtn = document.getElementById("exit-btn");
const confirmExitBtn = document.getElementById("confirm-exit-btn");
const exitTitle = document.getElementById("exit-title");
const exitMessage = document.getElementById("exit-message");
const backButtons = document.querySelectorAll('[data-action="back"]');
const levelCards = document.querySelectorAll(".level-card");

// Keep track of visited screens so Back always returns to the previous menu
const navigationHistory = ["title-screen"];

/**
 * Resize the canvas internal drawing buffer to match its
 * displayed CSS size and device pixel ratio for sharp graphics.
 */
function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  canvas.width = Math.floor(rect.width * dpr);
  canvas.height = Math.floor(rect.height * dpr);

  // Scale drawing operations so coordinates stay in CSS pixels
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  renderCanvas(rect.width, rect.height);
}

/**
 * Draw the prepared canvas background grid for future 2D gameplay.
 */
function renderCanvas(width, height) {
  ctx.clearRect(0, 0, width, height);

  // Dark canvas backdrop
  ctx.fillStyle = "#05080f";
  ctx.fillRect(0, 0, width, height);

  // Subtle reference grid ready for 2D level rendering later
  const gridSize = 40;
  ctx.strokeStyle = "rgba(0, 240, 255, 0.06)";
  ctx.lineWidth = 1;

  ctx.beginPath();
  for (let x = 0; x <= width; x += gridSize) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = 0; y <= height; y += gridSize) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();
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
 * Handle clicking a level card on the Level Selection screen.
 */
function handleLevelSelect(event) {
  const card = event.currentTarget;

  // Prevent locked levels from being selected
  if (card.disabled || card.classList.contains("locked")) {
    return;
  }

  if (card.dataset.level === "1") {
    navigateTo("level-placeholder-screen");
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

backButtons.forEach((button) => {
  button.addEventListener("click", navigateBack);
});

levelCards.forEach((card) => {
  card.addEventListener("click", handleLevelSelect);
});

window.addEventListener("resize", resizeCanvas);
window.addEventListener("keydown", handleKeyDown);

// 3. Initialize the canvas and show the main menu when the page loads
resizeCanvas();
showScreen("title-screen");
