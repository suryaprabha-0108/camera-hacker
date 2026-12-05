/* =========================================
   G0331 Camera Hacker - Phase 30 Script
   Final Release: Levels 1-5, Result Screens,
   Polish, Performance Cache, Timer, Score & Audio.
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
  "victory-screen": document.getElementById("victory-screen"),
  "game-over-screen": document.getElementById("game-over-screen"),
  "exit-screen": document.getElementById("exit-screen"),
};

const startBtn = document.getElementById("start-btn");
const howToPlayBtn = document.getElementById("how-to-play-btn");
const exitBtn = document.getElementById("exit-btn");
const confirmExitBtn = document.getElementById("confirm-exit-btn");
const backToMenuBtn = document.getElementById("back-to-menu-btn");
const pauseBtn = document.getElementById("pause-btn");
const resumeBtn = document.getElementById("resume-btn");
const pauseOverlay = document.getElementById("pause-overlay");
const hudLevel = document.getElementById("hud-level");
const hudTimerStat = document.getElementById("hud-stat-timer");
const hudTimer = document.getElementById("hud-timer");
const hudScore = document.getElementById("hud-score");
const levelSelectTotalScore = document.getElementById("level-select-total-score");
const levelSelectLevelsCompleted = document.getElementById("level-select-levels-completed");
const hudStatus = document.getElementById("hud-status");
const hudStatActive = document.getElementById("hud-stat-active");
const hudStatHacked = document.getElementById("hud-stat-hacked");
const hudStatSequence = document.getElementById("hud-stat-sequence");
const hudStatBlockers = document.getElementById("hud-stat-blockers");
const hudStatLasers = document.getElementById("hud-stat-lasers");
const hudActiveCameras = document.getElementById("hud-active-cameras");
const hudHackedCameras = document.getElementById("hud-hacked-cameras");
const hudSequence = document.getElementById("hud-sequence");
const hudLasers = document.getElementById("hud-lasers");
const hudEscapeStat = document.getElementById("hud-stat-escape");
const hudEscapeTimer = document.getElementById("hud-escape-timer");
const hudLivesStat = document.getElementById("hud-stat-lives");
const hudLives = document.getElementById("hud-lives");
const hudObjectives = document.getElementById("hud-objectives");
const clueLabel = document.getElementById("clue-label");
const clueSequenceContainer = document.getElementById("clue-sequence-steps");
const level2MissionInfo = document.getElementById("level2-mission-info");
const level3MissionInfo = document.getElementById("level3-mission-info");
const level4MissionInfo = document.getElementById("level4-mission-info");
const level5MissionInfo = document.getElementById("level5-mission-info");
const alertBanner = document.getElementById("alert-banner");
const alertBannerText = document.getElementById("alert-banner-text");
const sequenceErrorBanner = document.getElementById("sequence-error-banner");
const sequenceErrorText = document.getElementById("sequence-error-text");
const hackSuccessBanner = document.getElementById("hack-success-banner");
const hackSuccessText = document.getElementById("hack-success-text");
const timeWarningBanner = document.getElementById("time-warning-banner");
const timeWarningText = document.getElementById("time-warning-text");
const hackPrompt = document.getElementById("hack-prompt");
const hackProgressPanel = document.getElementById("hack-progress-panel");
const hackTargetLabel = document.getElementById("hack-target-label");
const hackPercentLabel = document.getElementById("hack-percent-label");
const hackProgressFill = document.getElementById("hack-progress-fill");
const victoryCard = document.getElementById("victory-card");
const victoryTag = document.getElementById("victory-tag");
const victoryLevelName = document.getElementById("victory-level-name");
const victoryTitle = document.getElementById("victory-title");
const victoryMessage = document.getElementById("victory-message");
const victoryTime = document.getElementById("victory-time");
const victoryScore = document.getElementById("victory-score");
const victoryLives = document.getElementById("victory-lives");
const victoryThirdLabel = document.getElementById("victory-third-label");
const victoryCameras = document.getElementById("victory-cameras");
const victoryHackBonus = document.getElementById("victory-hack-bonus");
const victoryTimeBonus = document.getElementById("victory-time-bonus");
const victoryLivesBonus = document.getElementById("victory-lives-bonus");
const victoryTotalScore = document.getElementById("victory-total-score");
const victoryLevelsCompleted = document.getElementById("victory-levels-completed");
const replayLevelBtn = document.getElementById("replay-level-btn");
const nextLevelBtn = document.getElementById("next-level-btn");
const playAgainBtn = document.getElementById("play-again-btn");
const victoryMenuBtn = document.getElementById("victory-menu-btn");
const gameOverTag = document.getElementById("game-over-tag");
const gameOverLevelName = document.getElementById("game-over-level-name");
const gameOverTitle = document.getElementById("game-over-title");
const gameOverReason = document.getElementById("game-over-reason");
const gameOverMessage = document.getElementById("game-over-message");
const gameOverScore = document.getElementById("game-over-score");
const gameOverTime = document.getElementById("game-over-time");
const retryLevelBtn = document.getElementById("retry-level-btn");
const gameOverMenuBtn = document.getElementById("game-over-menu-btn");
const exitTitle = document.getElementById("exit-title");
const exitMessage = document.getElementById("exit-message");
const backButtons = document.querySelectorAll('[data-action="back"]');
const levelCards = document.querySelectorAll(".level-card");
const soundToggleBtns = document.querySelectorAll(".audio-sound-toggle");
const musicToggleBtns = document.querySelectorAll(".audio-music-toggle");

// Keep track of visited screens so Back always returns to the previous menu
const navigationHistory = ["title-screen"];

// Player character state (position stored relative to room floor for responsive scaling)
const player = {
  relX: 0.11,
  relY: 0.5,
  x: 0,
  y: 0,
  width: 28,
  height: 36,
  speed: 220, // pixels per second
  facing: 1, // 1 = facing right, -1 = facing left
  isMoving: false,
  walkPhase: 0,
};

// Track currently pressed movement keys
const keysPressed = new Set();

// Animation loop and active level state
let animationFrameId = null;
let lastFrameTime = 0;
let isGameScreenActive = false;
let isPlayerDetected = false;
let currentLevel = 1;

// Hacking settings and state (Phase 8 & Phase 9)
const HACK_DURATION_SECONDS = 3;
const HACK_MIN_INTERACTION_RADIUS = 85;
const HACK_MAX_INTERACTION_RADIUS = 125;
const HACK_SUCCESS_DISPLAY_SECONDS = 2.5;
const SEQUENCE_ERROR_DISPLAY_SECONDS = 2.8;
const DETECTION_ESCAPE_SECONDS = 3;
const ESCAPE_BANNER_SECONDS = 2.0;
const CAUGHT_BANNER_SECONDS = 2.2;
const MAX_LIVES = 3;
const LIFE_HIT_COOLDOWN_SECONDS = 0.8;
const LEVEL_TIME_LIMITS = {
  1: 120,
  2: 150,
  3: 180,
  4: 210,
  5: 240,
};
const LEVEL_DISPLAY_NAMES = {
  1: "Level 01: Training Room",
  2: "Level 02: Moving Blockers",
  3: "Level 03: Multiple Cameras",
  4: "Level 04: Laser Security",
  5: "Level 05: Final Mission",
};

function getLevelDisplayName(levelNumber = currentLevel) {
  return LEVEL_DISPLAY_NAMES[levelNumber] || `Level ${String(levelNumber).padStart(2, "0")}`;
}

function isNextLevelUnlockedFor(levelNumber) {
  if (levelNumber === 1) return missionStats.level2Unlocked;
  if (levelNumber === 2) return missionStats.level3Unlocked;
  if (levelNumber === 3) return missionStats.level4Unlocked;
  if (levelNumber === 4) return missionStats.level5Unlocked;
  return false;
}
const TIME_WARNING_30_SECONDS = 30;
const TIME_WARNING_10_SECONDS = 10;
const TIME_WARNING_BANNER_SECONDS = 2.6;
const CAMERA_HACK_POINTS = 200;
const TIME_BONUS_PER_SECOND = 3;
const LIFE_BONUS_POINTS = 150;
const CAMERA_CAUGHT_PENALTY = 75;
const LASER_HIT_PENALTY = 75;
const CORRECT_CAMERA_SEQUENCE = ["CAM-01", "CAM-03", "CAM-02"];
const LEVEL3_CAMERA_SEQUENCE = ["CAM-02", "CAM-01", "CAM-04", "CAM-03", "CAM-05"];
const LEVEL5_CAMERA_SEQUENCE = ["CAM-03", "CAM-01", "CAM-05", "CAM-02", "CAM-06", "CAM-04"];

const detectionState = {
  isDetected: false,
  escapeRemaining: DETECTION_ESCAPE_SECONDS,
  escapedMessageTimer: 0,
  caughtMessageTimer: 0,
};

const playerHealth = {
  lives: MAX_LIVES,
  hitCooldownTimer: 0,
  isGameOver: false,
};

const AUDIO_STORAGE_KEY = "g0331_camera_hacker_audio";
const SFX_MASTER_VOLUME = 0.62;
const MUSIC_MASTER_VOLUME = 0.16;

const audioSettings = {
  soundEnabled: true,
  musicEnabled: true,
};

const audioEngine = {
  ctx: null,
  sfxGain: null,
  musicGain: null,
  hasUserInteracted: false,
  sfxCooldowns: {},
  musicTimerId: null,
  musicStep: 0,
  musicMode: null,
  sfxHistory: [],
};

const visualEffects = {
  time: 0,
  hitFlashTimer: 0,
  hitOriginX: 0,
  hitOriginY: 0,
  screenShakeTimer: 0,
  hackErrorFlashTimer: 0,
  hackBursts: [],
  playerTrail: [],
  trailTimer: 0,
};

const hackingState = {
  isHacking: false,
  targetCamera: null,
  progress: 0, // 0 to 1
  nearbyCamera: null,
  interactionRadius: 95,
  successTimer: 0,
  effectPhase: 0,
};

const sequenceState = {
  currentIndex: 0,
  isCompleted: false,
  errorTimer: 0,
};

// Mission timer, score, and persistent unlock state (Phase 10 & Phase 12)
const PROGRESS_STORAGE_KEY = "g0331_camera_hacker_progress";

const missionStats = {
  elapsedSeconds: 0,
  timeRemaining: LEVEL_TIME_LIMITS[1],
  warn30Shown: false,
  warn10Shown: false,
  timeWarningTimer: 0,
  isPaused: false,
  isTimeUp: false,
  mistakes: 0,
  score: 0,
  hackPointsEarned: 0,
  levelScores: {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  },
  level2Unlocked: false,
  level3Unlocked: false,
  level4Unlocked: false,
  level5Unlocked: false,
  level1Completed: false,
  level2CompletedSaved: false,
  level2Completed: false,
  level3Completed: false,
  level4Completed: false,
  level5Completed: false,
  level4ActiveRunCompleted: false,
  level5ActiveRunCompleted: false,
  blockerWarningTimer: 0,
  laserWarningTimer: 0,
};

// Security cameras placed inside the Training Room (Level 1: beginner-friendly spacing & range)
const securityCameras = [
  {
    id: "CAM-01",
    relX: 0.14,
    relY: 0.06,
    angle: Math.PI * 0.25, // Facing down-right
    fov: Math.PI / 3.8, // ~47 degree vision cone
    rangeRatio: 0.3,
    x: 0,
    y: 0,
    range: 130,
    isDetecting: false,
    isHacked: false,
  },
  {
    id: "CAM-02",
    relX: 0.94,
    relY: 0.07,
    angle: Math.PI * 0.76, // Facing down-left
    fov: Math.PI / 3.8,
    rangeRatio: 0.32,
    x: 0,
    y: 0,
    range: 138,
    isDetecting: false,
    isHacked: false,
  },
  {
    id: "CAM-03",
    relX: 0.93,
    relY: 0.92,
    angle: -Math.PI * 0.76, // Facing up-left
    fov: Math.PI / 3.8,
    rangeRatio: 0.32,
    x: 0,
    y: 0,
    range: 138,
    isDetecting: false,
    isHacked: false,
  },
];

// Level 3 security cameras (5 balanced cameras with overlapping cones & safe approach lanes)
const level3Cameras = [
  {
    id: "CAM-01",
    relX: 0.15,
    relY: 0.06,
    angle: Math.PI * 0.28, // Down-right (overlaps CAM-02 & CAM-03)
    fov: Math.PI / 3.3,
    rangeRatio: 0.4,
    x: 0,
    y: 0,
    range: 180,
    isDetecting: false,
    isHacked: false,
  },
  {
    id: "CAM-02",
    relX: 0.16,
    relY: 0.93,
    angle: -Math.PI * 0.28, // Up-right (overlaps CAM-01)
    fov: Math.PI / 3.3,
    rangeRatio: 0.4,
    x: 0,
    y: 0,
    range: 180,
    isDetecting: false,
    isHacked: false,
  },
  {
    id: "CAM-03",
    relX: 0.54,
    relY: 0.06,
    angle: Math.PI * 0.52, // Downward into central hub (overlaps CAM-01 & CAM-04)
    fov: Math.PI / 3.3,
    rangeRatio: 0.4,
    x: 0,
    y: 0,
    range: 180,
    isDetecting: false,
    isHacked: false,
  },
  {
    id: "CAM-04",
    relX: 0.93,
    relY: 0.08,
    angle: Math.PI * 0.68, // Down-left (overlaps CAM-03 & CAM-05)
    fov: Math.PI / 3.3,
    rangeRatio: 0.42,
    x: 0,
    y: 0,
    range: 190,
    isDetecting: false,
    isHacked: false,
  },
  {
    id: "CAM-05",
    relX: 0.93,
    relY: 0.92,
    angle: -Math.PI * 0.68, // Up-left (overlaps CAM-04)
    fov: Math.PI / 3.3,
    rangeRatio: 0.42,
    x: 0,
    y: 0,
    range: 190,
    isDetecting: false,
    isHacked: false,
  },
];

// Level 5 security cameras (6 challenging cameras with overlapping cones & hackable blind spots)
const level5Cameras = [
  {
    id: "CAM-01",
    relX: 0.14,
    relY: 0.07,
    angle: Math.PI * 0.26, // Down-right into upper-left corridor (overlaps CAM-02 & CAM-03)
    fov: Math.PI / 3.2,
    rangeRatio: 0.42,
    x: 0,
    y: 0,
    range: 188,
    isDetecting: false,
    isHacked: false,
  },
  {
    id: "CAM-02",
    relX: 0.15,
    relY: 0.92,
    angle: -Math.PI * 0.22, // Up-right into lower-left hall (overlaps CAM-01)
    fov: Math.PI / 3.2,
    rangeRatio: 0.42,
    x: 0,
    y: 0,
    range: 188,
    isDetecting: false,
    isHacked: false,
  },
  {
    id: "CAM-03",
    relX: 0.47,
    relY: 0.06,
    angle: Math.PI * 0.54, // Down-left across central vault (overlaps CAM-01 & CAM-05)
    fov: Math.PI / 3.2,
    rangeRatio: 0.43,
    x: 0,
    y: 0,
    range: 192,
    isDetecting: false,
    isHacked: false,
  },
  {
    id: "CAM-04",
    relX: 0.5,
    relY: 0.93,
    angle: -Math.PI * 0.45, // Up-right into lower core (overlaps CAM-06)
    fov: Math.PI / 3.2,
    rangeRatio: 0.42,
    x: 0,
    y: 0,
    range: 188,
    isDetecting: false,
    isHacked: false,
  },
  {
    id: "CAM-05",
    relX: 0.93,
    relY: 0.08,
    angle: Math.PI * 0.74, // Down-left toward right wing (overlaps CAM-03 & CAM-06)
    fov: Math.PI / 3.2,
    rangeRatio: 0.44,
    x: 0,
    y: 0,
    range: 196,
    isDetecting: false,
    isHacked: false,
  },
  {
    id: "CAM-06",
    relX: 0.93,
    relY: 0.92,
    angle: -Math.PI * 0.74, // Up-left toward final exit approach (overlaps CAM-04 & CAM-05)
    fov: Math.PI / 3.2,
    rangeRatio: 0.44,
    x: 0,
    y: 0,
    range: 196,
    isDetecting: false,
    isHacked: false,
  },
];

/**
 * Return the camera list for the currently active level.
 */
function getActiveCameras() {
  if (currentLevel === 5) {
    return level5Cameras;
  }
  return currentLevel === 3 ? level3Cameras : securityCameras;
}

/**
 * Return the target camera hacking sequence for the active level.
 */
function getActiveSequence() {
  if (currentLevel === 5) {
    return LEVEL5_CAMERA_SEQUENCE;
  }
  return currentLevel === 3 ? LEVEL3_CAMERA_SEQUENCE : CORRECT_CAMERA_SEQUENCE;
}

// Level 2 moving security blockers (balanced patrol speeds with clear timing windows)
const movingBlockers = [
  {
    id: "BLK-01",
    startRelX: 0.36,
    startRelY: 0.18,
    endRelX: 0.36,
    endRelY: 0.62,
    progress: 0.1,
    direction: 1,
    speed: 0.38, // path cycles per second
    x: 0,
    y: 0,
    width: 34,
    height: 34,
    pulsePhase: 0,
  },
  {
    id: "BLK-02",
    startRelX: 0.44,
    startRelY: 0.2,
    endRelX: 0.7,
    endRelY: 0.2,
    progress: 0.5,
    direction: -1,
    speed: 0.46,
    x: 0,
    y: 0,
    width: 34,
    height: 34,
    pulsePhase: 1.5,
  },
  {
    id: "BLK-03",
    startRelX: 0.85,
    startRelY: 0.22,
    endRelX: 0.85,
    endRelY: 0.82,
    progress: 0.85,
    direction: -1,
    speed: 0.34,
    x: 0,
    y: 0,
    width: 34,
    height: 34,
    pulsePhase: 3.0,
  },
];

// Level 4 laser beams (balanced static & timed beams with generous crossing windows)
const level4Lasers = [
  {
    id: "LSR-01",
    mode: "timed",
    orientation: "vertical",
    startRelX: 0.22,
    startRelY: 0.015,
    endRelX: 0.22,
    endRelY: 0.24,
    onDuration: 2.0,
    offDuration: 2.3,
    warningDuration: 0.75,
    phaseOffset: 0.0,
    timer: 0.0,
    state: "active", // "active" | "inactive" | "warning"
    isActive: true,
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
  },
  {
    id: "LSR-02",
    mode: "static",
    orientation: "horizontal",
    startRelX: 0.015,
    startRelY: 0.72,
    endRelX: 0.24,
    endRelY: 0.72,
    onDuration: 0,
    offDuration: 0,
    warningDuration: 0,
    phaseOffset: 0,
    timer: 0,
    state: "active",
    isActive: true,
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
  },
  {
    id: "LSR-03",
    mode: "timed",
    orientation: "vertical",
    startRelX: 0.505,
    startRelY: 0.015,
    endRelX: 0.505,
    endRelY: 0.32,
    onDuration: 2.1,
    offDuration: 2.4,
    warningDuration: 0.75,
    phaseOffset: 1.1,
    timer: 1.1,
    state: "active",
    isActive: true,
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
  },
  {
    id: "LSR-04",
    mode: "static",
    orientation: "horizontal",
    startRelX: 0.515,
    startRelY: 0.5,
    endRelX: 0.76,
    endRelY: 0.5,
    onDuration: 0,
    offDuration: 0,
    warningDuration: 0,
    phaseOffset: 0,
    timer: 0,
    state: "active",
    isActive: true,
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
  },
  {
    id: "LSR-05",
    mode: "timed",
    orientation: "vertical",
    startRelX: 0.505,
    startRelY: 0.68,
    endRelX: 0.505,
    endRelY: 0.985,
    onDuration: 2.0,
    offDuration: 2.4,
    warningDuration: 0.75,
    phaseOffset: 2.3,
    timer: 2.3,
    state: "inactive",
    isActive: false,
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
  },
  {
    id: "LSR-06",
    mode: "timed",
    orientation: "horizontal",
    startRelX: 0.76,
    startRelY: 0.32,
    endRelX: 0.985,
    endRelY: 0.32,
    onDuration: 1.9,
    offDuration: 2.4,
    warningDuration: 0.75,
    phaseOffset: 0.6,
    timer: 0.6,
    state: "active",
    isActive: true,
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
  },
];

// Level 5 Final Mission laser beams (challenging but cleanly traversable timed & static grid)
const level5Lasers = [
  {
    id: "LSR-01",
    mode: "timed",
    orientation: "vertical",
    startRelX: 0.205,
    startRelY: 0.42,
    endRelX: 0.205,
    endRelY: 0.72,
    onDuration: 2.0,
    offDuration: 2.3,
    warningDuration: 0.75,
    phaseOffset: 0.2,
    timer: 0.2,
    state: "active",
    isActive: true,
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
  },
  {
    id: "LSR-02",
    mode: "static",
    orientation: "horizontal",
    startRelX: 0.21,
    startRelY: 0.18,
    endRelX: 0.38,
    endRelY: 0.18,
    onDuration: 0,
    offDuration: 0,
    warningDuration: 0,
    phaseOffset: 0,
    timer: 0,
    state: "active",
    isActive: true,
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
  },
  {
    id: "LSR-03",
    mode: "timed",
    orientation: "vertical",
    startRelX: 0.545,
    startRelY: 0.015,
    endRelX: 0.545,
    endRelY: 0.36,
    onDuration: 2.0,
    offDuration: 2.4,
    warningDuration: 0.75,
    phaseOffset: 1.4,
    timer: 1.4,
    state: "active",
    isActive: true,
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
  },
  {
    id: "LSR-04",
    mode: "static",
    orientation: "horizontal",
    startRelX: 0.545,
    startRelY: 0.68,
    endRelX: 0.7,
    endRelY: 0.68,
    onDuration: 0,
    offDuration: 0,
    warningDuration: 0,
    phaseOffset: 0,
    timer: 0,
    state: "active",
    isActive: true,
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
  },
  {
    id: "LSR-05",
    mode: "timed",
    orientation: "vertical",
    startRelX: 0.725,
    startRelY: 0.44,
    endRelX: 0.725,
    endRelY: 0.68,
    onDuration: 1.9,
    offDuration: 2.4,
    warningDuration: 0.75,
    phaseOffset: 2.5,
    timer: 2.5,
    state: "inactive",
    isActive: false,
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
  },
  {
    id: "LSR-06",
    mode: "timed",
    orientation: "horizontal",
    startRelX: 0.725,
    startRelY: 0.28,
    endRelX: 0.985,
    endRelY: 0.28,
    onDuration: 1.9,
    offDuration: 2.4,
    warningDuration: 0.75,
    phaseOffset: 0.8,
    timer: 0.8,
    state: "active",
    isActive: true,
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
  },
];

/**
 * Return the laser array for the currently active laser level (Level 4 or Level 5).
 */
function getActiveLasers() {
  return currentLevel === 5 ? level5Lasers : level4Lasers;
}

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

const floorGridCache = {
  canvas: null,
  key: "",
};

/**
 * Draw the dark floor and tactical neon grid inside the security room (cached offscreen for 60 FPS performance).
 */
function drawFloorGrid(room) {
  const { x, y, width, height, wallThickness } = room;
  const innerX = x + wallThickness;
  const innerY = y + wallThickness;
  const innerW = width - wallThickness * 2;
  const innerH = height - wallThickness * 2;
  const cacheW = Math.max(1, Math.ceil(x + width + 2));
  const cacheH = Math.max(1, Math.ceil(y + height + 2));
  const cacheKey = `${cacheW}x${cacheH}x${currentLevel}`;

  if (!floorGridCache.canvas) {
    floorGridCache.canvas = document.createElement("canvas");
  }

  if (floorGridCache.key !== cacheKey) {
    floorGridCache.key = cacheKey;
    floorGridCache.canvas.width = cacheW;
    floorGridCache.canvas.height = cacheH;
    const gctx = floorGridCache.canvas.getContext("2d");

    if (gctx) {
      // Room floor fill
      gctx.fillStyle = "#070d18";
      gctx.fillRect(innerX, innerY, innerW, innerH);

      gctx.save();
      gctx.beginPath();
      gctx.rect(innerX, innerY, innerW, innerH);
      gctx.clip();

      const minorGrid = 40;
      const majorGrid = 80;

      // Minor neon blue grid lines
      gctx.strokeStyle = "rgba(0, 240, 255, 0.09)";
      gctx.lineWidth = 1;
      gctx.beginPath();
      for (let gx = innerX; gx <= innerX + innerW; gx += minorGrid) {
        gctx.moveTo(gx, innerY);
        gctx.lineTo(gx, innerY + innerH);
      }
      for (let gy = innerY; gy <= innerY + innerH; gy += minorGrid) {
        gctx.moveTo(innerX, gy);
        gctx.lineTo(innerX + innerW, gy);
      }
      gctx.stroke();

      // Major tactical grid lines
      gctx.strokeStyle = "rgba(0, 240, 255, 0.18)";
      gctx.lineWidth = 1;
      gctx.beginPath();
      for (let gx = innerX; gx <= innerX + innerW; gx += majorGrid) {
        gctx.moveTo(gx, innerY);
        gctx.lineTo(gx, innerY + innerH);
      }
      for (let gy = innerY; gy <= innerY + innerH; gy += majorGrid) {
        gctx.moveTo(innerX, gy);
        gctx.lineTo(innerX + innerW, gy);
      }
      gctx.stroke();

      // Subtle neon green dots at grid intersections
      gctx.fillStyle = "rgba(0, 255, 157, 0.25)";
      for (let gx = innerX + minorGrid; gx < innerX + innerW; gx += minorGrid) {
        for (let gy = innerY + minorGrid; gy < innerY + innerH; gy += minorGrid) {
          gctx.fillRect(gx - 1.5, gy - 1.5, 3, 3);
        }
      }

      // Subtle floor sector watermark
      gctx.fillStyle =
        currentLevel === 2
          ? "rgba(255, 140, 66, 0.16)"
          : currentLevel === 3
            ? "rgba(180, 110, 255, 0.18)"
            : currentLevel === 4
              ? "rgba(255, 77, 109, 0.18)"
              : currentLevel === 5
                ? "rgba(255, 209, 102, 0.18)"
                : "rgba(0, 240, 255, 0.16)";
      gctx.font = `700 ${Math.max(12, Math.min(22, innerW * 0.024))}px "Segoe UI", sans-serif`;
      gctx.textAlign = "center";
      gctx.textBaseline = "middle";
      const sectorText =
        currentLevel === 2
          ? "SECTOR 02 // MOVING BLOCKERS"
          : currentLevel === 3
            ? "SECTOR 03 // MULTIPLE CAMERAS"
            : currentLevel === 4
              ? "SECTOR 04 // LASER SECURITY"
              : currentLevel === 5
                ? "SECTOR 05 // FINAL MISSION"
                : "SECTOR 01 // TRAINING ROOM";
      gctx.fillText(sectorText, innerX + innerW / 2, innerY + innerH / 2);

      gctx.restore();
    }
  }

  ctx.drawImage(floorGridCache.canvas, 0, 0);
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
  ctx.fillText("ENTRY", x + wallThickness + 6, gateY - 8);

  // Right exit bay marker
  ctx.fillStyle = "#00f0ff";
  ctx.fillRect(x + width - wallThickness, gateY, wallThickness, gateHeight);
  ctx.textAlign = "right";
  ctx.fillText("EXIT", x + width - wallThickness - 6, gateY - 8);

  ctx.restore();
}

/**
 * Return the interior partition walls for the active level.
 * Shared by both rendering and collision detection.
 */
function getInteriorWalls(room) {
  const innerX = room.x + room.wallThickness;
  const innerY = room.y + room.wallThickness;
  const innerW = room.width - room.wallThickness * 2;
  const innerH = room.height - room.wallThickness * 2;
  const thick = room.wallThickness * 1.15;

  if (currentLevel === 2) {
    return [
      { x: innerX + innerW * 0.22, y: innerY + innerH * 0.14, width: thick, height: innerH * 0.32 },
      { x: innerX + innerW * 0.22, y: innerY + innerH * 0.72, width: innerW * 0.24, height: thick },
      { x: innerX + innerW * 0.54, y: innerY + innerH * 0.3, width: thick, height: innerH * 0.42 },
      { x: innerX + innerW * 0.76, y: innerY + innerH * 0.16, width: thick, height: innerH * 0.24 },
    ];
  }

  if (currentLevel === 3) {
    return [
      { x: innerX + innerW * 0.3, y: innerY + innerH * 0.16, width: thick, height: innerH * 0.28 },
      { x: innerX + innerW * 0.28, y: innerY + innerH * 0.68, width: innerW * 0.22, height: thick },
      { x: innerX + innerW * 0.54, y: innerY + innerH * 0.34, width: thick, height: innerH * 0.3 },
      { x: innerX + innerW * 0.74, y: innerY + innerH * 0.22, width: thick, height: innerH * 0.26 },
      { x: innerX + innerW * 0.68, y: innerY + innerH * 0.72, width: innerW * 0.16, height: thick },
    ];
  }

  if (currentLevel === 4) {
    return [
      { x: innerX + innerW * 0.18, y: innerY + innerH * 0.24, width: innerW * 0.22, height: thick },
      { x: innerX + innerW * 0.24, y: innerY + innerH * 0.56, width: thick, height: innerH * 0.3 },
      { x: innerX + innerW * 0.5, y: innerY + innerH * 0.32, width: thick, height: innerH * 0.36 },
      { x: innerX + innerW * 0.64, y: innerY + innerH * 0.18, width: innerW * 0.18, height: thick },
      { x: innerX + innerW * 0.76, y: innerY + innerH * 0.48, width: thick, height: innerH * 0.34 },
    ];
  }

  if (currentLevel === 5) {
    return [
      { x: innerX + innerW * 0.2, y: innerY + innerH * 0.14, width: thick, height: innerH * 0.28 },
      { x: innerX + innerW * 0.18, y: innerY + innerH * 0.72, width: innerW * 0.2, height: thick },
      { x: innerX + innerW * 0.4, y: innerY + innerH * 0.34, width: innerW * 0.14, height: thick },
      { x: innerX + innerW * 0.54, y: innerY + innerH * 0.36, width: thick, height: innerH * 0.3 },
      { x: innerX + innerW * 0.72, y: innerY + innerH * 0.16, width: thick, height: innerH * 0.28 },
      { x: innerX + innerW * 0.7, y: innerY + innerH * 0.68, width: innerW * 0.16, height: thick },
    ];
  }

  return [
    { x: innerX + innerW * 0.25, y: innerY + innerH * 0.2, width: thick, height: innerH * 0.35 },
    { x: innerX + innerW * 0.68, y: innerY + innerH * 0.45, width: thick, height: innerH * 0.35 },
    { x: innerX + innerW * 0.38, y: innerY + innerH * 0.7, width: innerW * 0.24, height: thick },
  ];
}

/**
 * Draw the outer security room walls, neon corners, and interior dividers.
 */
function drawRoomWalls(room) {
  const { x, y, width, height, wallThickness } = room;
  const outerBorder =
    currentLevel === 2
      ? "#00d9ff"
      : currentLevel === 3
        ? "#38bdf8"
        : currentLevel === 4
          ? "#00d9ff"
          : currentLevel === 5
            ? "#ffd166"
            : "#00f0ff";
  const innerBorder =
    currentLevel === 2
      ? "#ff8c42"
      : currentLevel === 3
        ? "#c084fc"
        : currentLevel === 4
          ? "#ff4d6d"
          : currentLevel === 5
            ? "#38bdf8"
            : "#00ff9d";

  ctx.save();
  ctx.shadowColor =
    currentLevel === 2
      ? "rgba(0, 217, 255, 0.48)"
      : currentLevel === 3
        ? "rgba(56, 189, 248, 0.52)"
        : currentLevel === 4
          ? "rgba(0, 217, 255, 0.5)"
          : currentLevel === 5
            ? "rgba(255, 209, 102, 0.5)"
            : "rgba(0, 240, 255, 0.5)";
  ctx.shadowBlur = 12;

  // Outer perimeter walls (Top, Bottom, Left, Right)
  drawWallBlock(x, y, width, wallThickness, outerBorder);
  drawWallBlock(x, y + height - wallThickness, width, wallThickness, outerBorder);
  drawWallBlock(x, y, wallThickness, height, outerBorder);
  drawWallBlock(x + width - wallThickness, y, wallThickness, height, outerBorder);

  // Interior partition walls
  ctx.shadowColor =
    currentLevel === 2
      ? "rgba(255, 140, 66, 0.38)"
      : currentLevel === 3
        ? "rgba(192, 132, 252, 0.42)"
        : currentLevel === 4
          ? "rgba(255, 77, 109, 0.45)"
          : currentLevel === 5
            ? "rgba(56, 189, 248, 0.42)"
            : "rgba(0, 255, 157, 0.4)";
  const interiorWalls = getInteriorWalls(room);
  interiorWalls.forEach((wall) => {
    drawWallBlock(wall.x, wall.y, wall.width, wall.height, innerBorder);
  });

  // Neon corner nodes on the room frame
  const cornerSize = wallThickness + 4;
  ctx.fillStyle =
    currentLevel === 2
      ? "#ff8c42"
      : currentLevel === 3
        ? "#c084fc"
        : currentLevel === 4
          ? "#ff4d6d"
          : currentLevel === 5
            ? "#ffd166"
            : "#00ff9d";
  ctx.fillRect(x - 2, y - 2, cornerSize, cornerSize);
  ctx.fillRect(x + width - cornerSize + 2, y - 2, cornerSize, cornerSize);
  ctx.fillRect(x - 2, y + height - cornerSize + 2, cornerSize, cornerSize);
  ctx.fillRect(x + width - cornerSize + 2, y + height - cornerSize + 2, cornerSize, cornerSize);

  ctx.restore();

  drawRoomMarkers(room);
}

/**
 * Sync player pixel size and clamped position from relative room coordinates.
 */
function syncPlayerToRoom(room) {
  const innerX = room.x + room.wallThickness;
  const innerY = room.y + room.wallThickness;
  const innerW = room.width - room.wallThickness * 2;
  const innerH = room.height - room.wallThickness * 2;

  const baseScale = Math.max(24, Math.min(40, Math.min(innerW, innerH) * 0.085));
  player.width = baseScale * 0.82;
  player.height = baseScale * 1.1;

  const halfW = player.width * 0.62;
  const halfH = player.height * 0.62;
  const margin = 4;

  const targetX = innerX + innerW * player.relX;
  const targetY = innerY + innerH * player.relY;

  // Keep the player safely inside the Training Room boundaries
  player.x = Math.max(innerX + halfW + margin, Math.min(innerX + innerW - halfW - margin, targetX));
  player.y = Math.max(innerY + halfH + margin, Math.min(innerY + innerH - halfH - margin, targetY));
}

/**
 * Check whether two axis-aligned rectangles overlap.
 */
function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

/**
 * Update player position smoothly based on pressed keyboard controls
 * while preventing movement through outer or interior room walls.
 */
function updatePlayer(deltaTime, width, height) {
  if (deltaTime <= 0 || width <= 0 || height <= 0 || hackingState.isHacking) {
    player.isMoving = false;
    return;
  }

  let moveX = 0;
  let moveY = 0;

  if (keysPressed.has("w") || keysPressed.has("keyw") || keysPressed.has("arrowup")) {
    moveY -= 1;
  }
  if (keysPressed.has("s") || keysPressed.has("keys") || keysPressed.has("arrowdown")) {
    moveY += 1;
  }
  if (keysPressed.has("a") || keysPressed.has("keya") || keysPressed.has("arrowleft")) {
    moveX -= 1;
  }
  if (keysPressed.has("d") || keysPressed.has("keyd") || keysPressed.has("arrowright")) {
    moveX += 1;
  }

  if (moveX === 0 && moveY === 0) {
    player.isMoving = false;
    return;
  }

  player.isMoving = true;
  player.walkPhase = (player.walkPhase + deltaTime * 13) % (Math.PI * 2);

  // Normalize diagonal input so diagonal speed matches straight movement
  if (moveX !== 0 && moveY !== 0) {
    const length = Math.hypot(moveX, moveY);
    moveX /= length;
    moveY /= length;
  }

  if (moveX > 0) {
    player.facing = 1;
  } else if (moveX < 0) {
    player.facing = -1;
  }

  const room = getRoomBounds(width, height);
  syncPlayerToRoom(room);

  const innerX = room.x + room.wallThickness;
  const innerY = room.y + room.wallThickness;
  const innerW = room.width - room.wallThickness * 2;
  const innerH = room.height - room.wallThickness * 2;

  const halfW = player.width * 0.62;
  const halfH = player.height * 0.62;
  const margin = 4;

  const minX = innerX + halfW + margin;
  const maxX = innerX + innerW - halfW - margin;
  const minY = innerY + halfH + margin;
  const maxY = innerY + innerH - halfH - margin;

  const stepDistance = player.speed * deltaTime;
  const interiorWalls = getInteriorWalls(room);

  // Move horizontally first and resolve collisions
  let nextX = Math.max(minX, Math.min(maxX, player.x + moveX * stepDistance));
  const boxX = {
    x: nextX - halfW,
    y: player.y - halfH,
    width: halfW * 2,
    height: halfH * 2,
  };
  for (const wall of interiorWalls) {
    if (rectsOverlap(boxX, wall)) {
      nextX = player.x;
      break;
    }
  }

  // Move vertically next and resolve collisions
  let nextY = Math.max(minY, Math.min(maxY, player.y + moveY * stepDistance));
  const boxY = {
    x: nextX - halfW,
    y: nextY - halfH,
    width: halfW * 2,
    height: halfH * 2,
  };
  for (const wall of interiorWalls) {
    if (rectsOverlap(boxY, wall)) {
      nextY = player.y;
      break;
    }
  }

  player.x = nextX;
  player.y = nextY;

  // Store updated normalized coordinates for responsive window resizing
  player.relX = (player.x - innerX) / innerW;
  player.relY = (player.y - innerY) / innerH;
}

/**
 * Draw a rounded rectangle path compatible with all browsers.
 */
function traceRoundedRect(rx, ry, rw, rh, radius) {
  const r = Math.min(radius, rw / 2, rh / 2);
  ctx.beginPath();
  ctx.moveTo(rx + r, ry);
  ctx.lineTo(rx + rw - r, ry);
  ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + r);
  ctx.lineTo(rx + rw, ry + rh - r);
  ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - r, ry + rh);
  ctx.lineTo(rx + r, ry + rh);
  ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - r);
  ctx.lineTo(rx, ry + r);
  ctx.quadraticCurveTo(rx, ry, rx + r, ry);
  ctx.closePath();
}

/**
 * Trigger life-loss flash, damage ring, and lightweight screen shake.
 */
function triggerLifeLostEffect() {
  visualEffects.hitFlashTimer = 0.65;
  visualEffects.hitOriginX = player.x;
  visualEffects.hitOriginY = player.y;
  visualEffects.screenShakeTimer = 0.3;
  if (canvasFrame) {
    canvasFrame.classList.remove("screen-shake");
    void canvasFrame.offsetWidth;
    canvasFrame.classList.add("screen-shake");
  }
}

/**
 * Spawn an expanding cyber burst ring around a camera on hack completion or error.
 */
function spawnHackBurst(cam, isSuccess = true) {
  if (!cam) {
    return;
  }
  if (visualEffects.hackBursts.length >= 8) {
    visualEffects.hackBursts.shift();
  }
  visualEffects.hackBursts.push({
    x: cam.x,
    y: cam.y,
    age: 0,
    duration: isSuccess ? 0.65 : 0.48,
    color: isSuccess ? "#00ff9d" : "#ff4d6d",
    isSuccess,
  });
}

/**
 * Advance lightweight visual animation timers without affecting physics or hitboxes.
 */
function updateVisualEffects(deltaTime) {
  if (deltaTime <= 0) {
    return;
  }
  visualEffects.time = (visualEffects.time + deltaTime) % 10000;
  if (visualEffects.hitFlashTimer > 0) {
    visualEffects.hitFlashTimer = Math.max(0, visualEffects.hitFlashTimer - deltaTime);
  }
  if (visualEffects.screenShakeTimer > 0) {
    visualEffects.screenShakeTimer = Math.max(0, visualEffects.screenShakeTimer - deltaTime);
    if (visualEffects.screenShakeTimer === 0 && canvasFrame) {
      canvasFrame.classList.remove("screen-shake");
    }
  }
  if (visualEffects.hackErrorFlashTimer > 0) {
    visualEffects.hackErrorFlashTimer = Math.max(0, visualEffects.hackErrorFlashTimer - deltaTime);
  }

  for (let i = visualEffects.hackBursts.length - 1; i >= 0; i -= 1) {
    visualEffects.hackBursts[i].age += deltaTime;
    if (visualEffects.hackBursts[i].age >= visualEffects.hackBursts[i].duration) {
      visualEffects.hackBursts.splice(i, 1);
    }
  }

  // Smooth player movement trail ghosts
  if (player.isMoving && player.x > 0 && player.y > 0) {
    visualEffects.trailTimer += deltaTime;
    if (visualEffects.trailTimer >= 0.045) {
      visualEffects.trailTimer = 0;
      if (visualEffects.playerTrail.length >= 5) {
        visualEffects.playerTrail.shift();
      }
      visualEffects.playerTrail.push({ x: player.x, y: player.y, age: 0 });
    }
  } else {
    visualEffects.trailTimer = 0;
  }
  for (let i = visualEffects.playerTrail.length - 1; i >= 0; i -= 1) {
    visualEffects.playerTrail[i].age += deltaTime;
    if (visualEffects.playerTrail[i].age >= 0.22) {
      visualEffects.playerTrail.splice(i, 1);
    }
  }

  // Smooth visual camera head sweeping & player lock-on (without shifting collision cones)
  if (levelHasCameras()) {
    getActiveCameras().forEach((cam) => {
      if (typeof cam.displayAngle !== "number") {
        cam.displayAngle = cam.angle;
      }
      let targetAngle = cam.angle;
      if (cam.isHacked) {
        targetAngle = cam.angle + 0.16;
      } else if (cam.isDetecting) {
        targetAngle = Math.atan2(player.y - cam.y, player.x - cam.x);
      } else {
        targetAngle = cam.angle + Math.sin(visualEffects.time * 2.1 + cam.relX * 5) * (cam.fov * 0.34);
      }
      const diff = normalizeAngle(targetAngle - cam.displayAngle);
      const turnRate = cam.isDetecting ? 12 : 6;
      cam.displayAngle = normalizeAngle(cam.displayAngle + diff * Math.min(1, deltaTime * turnRate));
    });
  }
}

/**
 * Draw the 2D futuristic hacker / security-agent character with idle, walk, and hit animations.
 */
function drawPlayer(room) {
  syncPlayerToRoom(room);

  const { x, y, width, height, facing, isMoving, walkPhase } = player;
  const stride = isMoving ? Math.sin(walkPhase) : 0;
  const bobY = isMoving ? -Math.abs(stride) * 2.2 : Math.sin(visualEffects.time * 3.2) * 1.15;
  const hitAlpha = visualEffects.hitFlashTimer > 0 ? Math.min(1, visualEffects.hitFlashTimer / 0.65) : 0;

  const headRadius = width * 0.34;
  const bodyWidth = width;
  const bodyHeight = height * 0.56;
  const bodyX = x - bodyWidth / 2;
  const bodyY = y - height * 0.1 + bobY;
  const headCenterX = x;
  const headCenterY = bodyY - headRadius * 0.65;

  ctx.save();

  // 0a. Subtle stealth motion afterglow behind moving agent
  visualEffects.playerTrail.forEach((pt) => {
    const tAlpha = Math.max(0, 1 - pt.age / 0.22) * 0.22;
    ctx.fillStyle = `rgba(0, 240, 255, ${tAlpha})`;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, width * 0.32, 0, Math.PI * 2);
    ctx.fill();
  });

  // 0. Expanding life-lost impact ring when hit recently
  if (hitAlpha > 0) {
    const ringRadius = 18 + (1 - hitAlpha) * 32;
    ctx.strokeStyle = `rgba(255, 77, 109, ${hitAlpha * 0.85})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, ringRadius, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 1. Subtle animated neon tactical ground ring under the agent
  const ringPulse = isMoving ? 0.52 : 0.34 + 0.12 * Math.sin(visualEffects.time * 4);
  ctx.strokeStyle = hitAlpha > 0.2 ? `rgba(255, 77, 109, ${0.5 + hitAlpha * 0.4})` : `rgba(0, 240, 255, ${ringPulse})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(x, y - height * 0.1 + bodyHeight * 0.9, width * (0.58 + (isMoving ? Math.abs(stride) * 0.08 : 0)), width * 0.24, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 1b. Animated cyber boots showing walking stride
  const bootY = y - height * 0.1 + bodyHeight * 0.86;
  const bootOffset = stride * 4.2;
  ctx.fillStyle = hitAlpha > 0.3 ? "#ff8fa3" : "#00f0ff";
  ctx.fillRect(x - 6 + bootOffset, bootY - (isMoving ? Math.max(0, stride) * 2 : 0), 4, 4);
  ctx.fillRect(x + 2 - bootOffset, bootY - (isMoving ? Math.max(0, -stride) * 2 : 0), 4, 4);

  // 2. Dark stealth outfit body / tactical jacket with neon glow (or hit tint)
  const accentColor = hitAlpha > 0.35 ? "#ff4d6d" : "#00f0ff";
  ctx.shadowColor = hitAlpha > 0.35 ? "rgba(255, 77, 109, 0.75)" : "rgba(0, 240, 255, 0.5)";
  ctx.shadowBlur = 10;
  ctx.fillStyle = hitAlpha > 0.45 ? "#2e1220" : "#111a2b";
  traceRoundedRect(bodyX, bodyY, bodyWidth, bodyHeight, 6);
  ctx.fill();

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // 3. Neon blue chest seam & hacking wrist node details
  ctx.shadowBlur = 0;
  ctx.strokeStyle = hitAlpha > 0.35 ? "rgba(255, 143, 163, 0.8)" : "rgba(0, 240, 255, 0.75)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, bodyY + 3);
  ctx.lineTo(x, bodyY + bodyHeight - 4);
  ctx.stroke();

  // Glowing cyber wrist / chest indicator (pulses green during hacking)
  const wristX = facing >= 0 ? bodyX + bodyWidth * 0.76 : bodyX + bodyWidth * 0.24;
  const wristY = bodyY + bodyHeight * 0.45 + (isMoving ? stride * 1.4 : 0);
  ctx.fillStyle = hackingState.isHacking ? "#00ff9d" : accentColor;
  ctx.beginPath();
  ctx.arc(wristX, wristY, Math.max(2, width * (hackingState.isHacking ? 0.1 : 0.08)), 0, Math.PI * 2);
  ctx.fill();

  // 4. Clearly visible hooded head
  ctx.shadowColor = hitAlpha > 0.35 ? "rgba(255, 77, 109, 0.7)" : "rgba(0, 240, 255, 0.55)";
  ctx.shadowBlur = 8;
  ctx.fillStyle = hitAlpha > 0.45 ? "#381828" : "#162236";
  ctx.beginPath();
  ctx.arc(headCenterX, headCenterY, headRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // 5. Futuristic neon blue cyber visor facing movement direction
  ctx.shadowBlur = 6;
  ctx.fillStyle = accentColor;
  const visorW = headRadius * 1.15;
  const visorH = Math.max(4, headRadius * 0.46);
  const visorX = facing >= 0 ? headCenterX - visorW * 0.2 : headCenterX - visorW * 0.8;
  traceRoundedRect(visorX, headCenterY - visorH / 2, visorW, visorH, 2);
  ctx.fill();

  // Bright visor core highlight
  ctx.shadowBlur = 0;
  ctx.fillStyle = hitAlpha > 0.35 ? "#ffd6de" : "#c8fbff";
  const coreX = facing >= 0 ? headCenterX : headCenterX - visorW * 0.55;
  ctx.fillRect(coreX, headCenterY - visorH * 0.18, visorW * 0.55, visorH * 0.36);

  // 6. Detection escape urgency arc & alert diamond directly on the agent
  if (levelHasCameras() && detectionState.isDetected && isPlayerDetected) {
    const escapeRatio = Math.max(0, Math.min(1, detectionState.escapeRemaining / DETECTION_ESCAPE_SECONDS));
    const urgencyPulse = 0.65 + 0.35 * Math.sin(visualEffects.time * 18);
    ctx.strokeStyle = `rgba(255, 46, 76, ${urgencyPulse})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(x, y, width * 0.82, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * escapeRatio);
    ctx.stroke();

    const alertY = headCenterY - headRadius - 10 - Math.abs(Math.sin(visualEffects.time * 10)) * 2.5;
    ctx.fillStyle = "#ff2e4c";
    ctx.font = '900 12px "Segoe UI", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("!", x, alertY);
  }

  ctx.restore();
}

/**
 * Compute pixel coordinates and cone range for all security cameras
 * while keeping every camera strictly inside the Training Room walls.
 */
function syncCamerasToRoom(room) {
  const innerX = room.x + room.wallThickness;
  const innerY = room.y + room.wallThickness;
  const innerW = room.width - room.wallThickness * 2;
  const innerH = room.height - room.wallThickness * 2;
  const camMargin = 16;
  const roomScale = Math.min(innerW, innerH);
  hackingState.interactionRadius = Math.max(
    HACK_MIN_INTERACTION_RADIUS,
    Math.min(HACK_MAX_INTERACTION_RADIUS, roomScale * 0.22)
  );

  getActiveCameras().forEach((cam) => {
    const targetX = innerX + innerW * cam.relX;
    const targetY = innerY + innerH * cam.relY;

    cam.x = Math.max(innerX + camMargin, Math.min(innerX + innerW - camMargin, targetX));
    cam.y = Math.max(innerY + camMargin, Math.min(innerY + innerH - camMargin, targetY));
    cam.range = Math.max(95, Math.min(240, roomScale * cam.rangeRatio * 1.45));
  });
}

/**
 * Wrap any angle difference cleanly into [-PI, PI].
 */
function normalizeAngle(angle) {
  while (angle > Math.PI) {
    angle -= Math.PI * 2;
  }
  while (angle < -Math.PI) {
    angle += Math.PI * 2;
  }
  return angle;
}

/**
 * Check whether the player is within a camera's range and vision cone angle.
 * Disabled (hacked) cameras never detect the player.
 */
function isPlayerInCameraCone(cam, px, py) {
  if (cam.isHacked) {
    return false;
  }

  const dx = px - cam.x;
  const dy = py - cam.y;
  const distanceSq = dx * dx + dy * dy;

  // 1. Check distance from camera
  if (distanceSq > cam.range * cam.range) {
    return false;
  }

  // 2. Check viewing angle relative to camera direction
  const angleToPlayer = Math.atan2(dy, dx);
  const angleDiff = Math.abs(normalizeAngle(angleToPlayer - cam.angle));

  return angleDiff <= cam.fov / 2;
}

/**
 * Update HUD counters for active and hacked security cameras.
 */
function updateCameraCountsHUD() {
  const cameras = getActiveCameras();
  const hackedCount = cameras.filter((cam) => cam.isHacked).length;
  const activeCount = cameras.length - hackedCount;

  hudActiveCameras.textContent = String(activeCount);
  hudHackedCameras.textContent = String(hackedCount);
}

/**
 * Update HUD sequence progress counter, objectives, and mission clue highlights.
 */
function updateSequenceHUD() {
  const sequence = getActiveSequence();
  const total = sequence.length;
  hudSequence.textContent = `${sequenceState.currentIndex} / ${total}`;
  if (currentLevel === 5 && sequenceState.isCompleted) {
    hudObjectives.textContent = "Reach EXIT";
  } else {
    hudObjectives.textContent = sequenceState.isCompleted
      ? `${total} / ${total} Done`
      : `${sequenceState.currentIndex} / ${total} Cams`;
  }

  if (clueSequenceContainer) {
    clueSequenceContainer.innerHTML = "";
    sequence.forEach((camId, index) => {
      if (index > 0) {
        const arrowEl = document.createElement("span");
        arrowEl.className = "clue-arrow";
        arrowEl.setAttribute("aria-hidden", "true");
        arrowEl.textContent = "→";
        clueSequenceContainer.appendChild(arrowEl);
      }

      const stepEl = document.createElement("span");
      stepEl.className = "clue-step";
      stepEl.dataset.step = String(index);
      stepEl.textContent = `${index + 1}. ${camId}`;

      if (index < sequenceState.currentIndex) {
        stepEl.classList.add("completed");
      } else if (!sequenceState.isCompleted && index === sequenceState.currentIndex) {
        stepEl.classList.add("active");
      }

      clueSequenceContainer.appendChild(stepEl);
    });
  }
}

/**
 * Return the countdown time limit in seconds for the given level.
 */
function getLevelTimeLimit(levelNumber) {
  return LEVEL_TIME_LIMITS[levelNumber] || LEVEL_TIME_LIMITS[1];
}

/**
 * Format seconds as MM:SS and update the HUD countdown timer & warning states.
 */
function formatTime(totalSeconds) {
  const wholeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(wholeSeconds / 60);
  const seconds = wholeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function updateTimerHUD() {
  const remainingDisplay = Math.ceil(Math.max(0, missionStats.timeRemaining));
  hudTimer.textContent = formatTime(remainingDisplay);

  if (hudTimerStat) {
    hudTimerStat.classList.remove("timer-warning", "timer-critical");
    if (remainingDisplay <= TIME_WARNING_10_SECONDS) {
      hudTimerStat.classList.add("timer-critical");
    } else if (remainingDisplay <= TIME_WARNING_30_SECONDS) {
      hudTimerStat.classList.add("timer-warning");
    }
  }
}

/**
 * Show a brief non-repeating time warning banner at 30s or 10s remaining.
 */
function showTimeWarningBanner(message, isCritical) {
  if (!timeWarningBanner || !timeWarningText) {
    return;
  }
  missionStats.timeWarningTimer = TIME_WARNING_BANNER_SECONDS;
  timeWarningText.textContent = message;
  timeWarningBanner.classList.toggle("critical", Boolean(isCritical));
  timeWarningBanner.classList.remove("hidden");
}

/**
 * Pause or resume the active level cleanly without jumping timer deltaTime.
 */
function setGamePaused(paused) {
  if (!isGameScreenActive || playerHealth.isGameOver || missionStats.isTimeUp) {
    return;
  }
  missionStats.isPaused = Boolean(paused);
  keysPressed.clear();
  lastFrameTime = 0;

  if (pauseOverlay) {
    pauseOverlay.classList.toggle("hidden", !missionStats.isPaused);
  }
  if (pauseBtn) {
    pauseBtn.textContent = missionStats.isPaused ? "Resume" : "Pause";
  }
  syncBackgroundMusic();
}

function togglePause() {
  setGamePaused(!missionStats.isPaused);
}

/**
 * End the current attempt when the countdown reaches zero without losing saved progress.
 */
function triggerTimeUp() {
  if (missionStats.isTimeUp) {
    return;
  }

  missionStats.isTimeUp = true;
  missionStats.timeRemaining = 0;
  updateTimerHUD();
  syncBackgroundMusic();
  playGameOverSound();

  showGameOverScreen({
    tag: "TIMER EXPIRED // MISSION ABORTED",
    title: "TIME UP!",
    reasonLabel: "Reason: Time expired",
    message:
      "Time ran out before you completed the mission. Retry the current level or return to the Main Menu.",
  });
}

/**
 * Count down level timer, trigger 30s and 10s warnings once each, and handle Time Up.
 * Returns true if Time Up ended the attempt.
 */
function updateLevelTimer(deltaTime) {
  if (missionStats.timeWarningTimer > 0 && deltaTime > 0) {
    missionStats.timeWarningTimer = Math.max(0, missionStats.timeWarningTimer - deltaTime);
    if (missionStats.timeWarningTimer === 0 && timeWarningBanner) {
      timeWarningBanner.classList.add("hidden");
    }
  }

  if (deltaTime <= 0 || missionStats.isPaused || missionStats.isTimeUp) {
    return false;
  }

  missionStats.elapsedSeconds += deltaTime;
  missionStats.timeRemaining = Math.max(0, missionStats.timeRemaining - deltaTime);
  updateTimerHUD();

  if (missionStats.timeRemaining <= 0) {
    triggerTimeUp();
    return true;
  }

  if (!missionStats.warn10Shown && missionStats.timeRemaining <= TIME_WARNING_10_SECONDS) {
    missionStats.warn10Shown = true;
    missionStats.warn30Shown = true;
    showTimeWarningBanner("HURRY! ONLY 10 SECONDS REMAINING!", true);
  } else if (!missionStats.warn30Shown && missionStats.timeRemaining <= TIME_WARNING_30_SECONDS) {
    missionStats.warn30Shown = true;
    showTimeWarningBanner("WARNING: 30 SECONDS REMAINING!", false);
  }

  return false;
}

/**
 * Update the live HUD score readout.
 */
function updateScoreHUD() {
  if (hudScore) {
    hudScore.textContent = String(missionStats.score);
  }
}

/**
 * Adjust the current level attempt score without ever dropping below zero.
 */
function adjustScore(delta) {
  missionStats.score = Math.max(0, Math.round(missionStats.score + delta));
  updateScoreHUD();
}

/**
 * Compute the sum of saved scores across all 5 levels.
 */
function getTotalScore() {
  let total = 0;
  for (let level = 1; level <= 5; level += 1) {
    total += missionStats.levelScores[level] || 0;
  }
  return total;
}

/**
 * Count how many of the 5 security levels have been completed.
 */
function getCompletedLevelsCount() {
  const completedFlags = [
    missionStats.level1Completed || missionStats.level2Unlocked || (missionStats.levelScores[1] || 0) > 0,
    missionStats.level2CompletedSaved || missionStats.level3Unlocked || (missionStats.levelScores[2] || 0) > 0,
    missionStats.level3Completed || missionStats.level4Unlocked || (missionStats.levelScores[3] || 0) > 0,
    missionStats.level4Completed || missionStats.level5Unlocked || (missionStats.levelScores[4] || 0) > 0,
    missionStats.level5Completed || (missionStats.levelScores[5] || 0) > 0,
  ];
  return completedFlags.filter(Boolean).length;
}

/**
 * Update Total Score and Total Levels Completed displays on Level Selection and Victory screens.
 */
function updateTotalScoreUI() {
  const totalScore = getTotalScore();
  const completedCount = getCompletedLevelsCount();
  if (levelSelectTotalScore) {
    levelSelectTotalScore.textContent = String(totalScore);
  }
  if (levelSelectLevelsCompleted) {
    levelSelectLevelsCompleted.textContent = `${completedCount} / 5 Completed`;
  }
  if (victoryTotalScore) {
    victoryTotalScore.textContent = String(totalScore);
  }
  if (victoryLevelsCompleted) {
    victoryLevelsCompleted.textContent = `${completedCount} / 5`;
  }
}

/**
 * Finalize level completion score with camera hacking, remaining time, and lives bonuses.
 */
function finalizeLevelScore() {
  const hackBonus = Math.max(0, Math.round(missionStats.hackPointsEarned));
  const timeBonus = Math.max(0, Math.round(missionStats.timeRemaining) * TIME_BONUS_PER_SECOND);
  const livesBonus = Math.max(0, playerHealth.lives * LIFE_BONUS_POINTS);
  const finalScore = Math.max(0, missionStats.score + timeBonus + livesBonus);

  missionStats.score = finalScore;
  const previousBest = missionStats.levelScores[currentLevel] || 0;
  missionStats.levelScores[currentLevel] = Math.max(previousBest, finalScore);

  updateScoreHUD();
  updateTotalScoreUI();
  updateLevelSelectionUI();

  return {
    hackBonus,
    timeBonus,
    livesBonus,
    finalScore,
    totalScore: getTotalScore(),
  };
}

/**
 * Update a single level card's locked or unlocked UI state.
 */
function setLevelCardUnlocked(levelNumber, isUnlocked) {
  const card = document.querySelector(`.level-card[data-level="${levelNumber}"]`);
  if (!card) {
    return;
  }

  const statusEl = card.querySelector(".level-status");

  if (isUnlocked) {
    card.classList.remove("locked");
    card.classList.add("unlocked");
    card.disabled = false;
    card.setAttribute("aria-disabled", "false");
    if (statusEl) {
      statusEl.className = "level-status unlocked-badge";
      statusEl.textContent = "Unlocked";
    }
  } else {
    card.classList.remove("unlocked");
    card.classList.add("locked");
    card.disabled = true;
    card.setAttribute("aria-disabled", "true");
  }
}

/**
 * Show or update a level card's saved best score badge when > 0.
 */
function setLevelCardScore(levelNumber) {
  const card = document.querySelector(`.level-card[data-level="${levelNumber}"]`);
  if (!card) {
    return;
  }

  const savedScore = missionStats.levelScores[levelNumber] || 0;
  let scoreEl = card.querySelector(".level-best-score");

  if (savedScore > 0) {
    if (!scoreEl) {
      scoreEl = document.createElement("span");
      scoreEl.className = "level-best-score";
      const statusEl = card.querySelector(".level-status");
      if (statusEl) {
        card.insertBefore(scoreEl, statusEl);
      } else {
        card.appendChild(scoreEl);
      }
    }
    scoreEl.textContent = `Best: ${savedScore}`;
  } else if (scoreEl) {
    scoreEl.remove();
  }
}

/**
 * Apply unlocked states and saved scores to Levels 1-5 from saved progression.
 */
function updateLevelSelectionUI() {
  setLevelCardUnlocked(2, missionStats.level2Unlocked);
  setLevelCardUnlocked(3, missionStats.level3Unlocked);
  setLevelCardUnlocked(4, missionStats.level4Unlocked);
  setLevelCardUnlocked(5, missionStats.level5Unlocked);
  for (let level = 1; level <= 5; level += 1) {
    setLevelCardScore(level);
  }
  updateTotalScoreUI();
}

/**
 * Save level unlock, completion, and per-level score progress to localStorage.
 */
function saveProgress() {
  try {
    window.localStorage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        level2Unlocked: missionStats.level2Unlocked,
        level3Unlocked: missionStats.level3Unlocked,
        level4Unlocked: missionStats.level4Unlocked,
        level5Unlocked: missionStats.level5Unlocked,
        level3Completed: missionStats.level3Completed,
        level4Completed: missionStats.level4Completed,
        level5Completed: missionStats.level5Completed,
        level1Completed: missionStats.level1Completed,
        level2CompletedSaved: missionStats.level2CompletedSaved,
        levelScores: {
          1: missionStats.levelScores[1] || 0,
          2: missionStats.levelScores[2] || 0,
          3: missionStats.levelScores[3] || 0,
          4: missionStats.levelScores[4] || 0,
          5: missionStats.levelScores[5] || 0,
        },
      })
    );
  } catch (error) {
    // Ignore storage errors if blocked by browser privacy settings
  }
}

/**
 * Load saved level unlock and score progress from localStorage.
 */
function loadProgress() {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      missionStats.level2Unlocked = Boolean(parsed && parsed.level2Unlocked);
      missionStats.level3Unlocked = Boolean(parsed && parsed.level3Unlocked);
      missionStats.level4Unlocked = Boolean(parsed && parsed.level4Unlocked);
      missionStats.level5Unlocked = Boolean(parsed && parsed.level5Unlocked);
      missionStats.level3Completed = Boolean(parsed && parsed.level3Completed);
      missionStats.level4Completed = Boolean(parsed && parsed.level4Completed);
      missionStats.level5Completed = Boolean(parsed && parsed.level5Completed);
      missionStats.level1Completed = Boolean(parsed && parsed.level1Completed);
      missionStats.level2CompletedSaved = Boolean(parsed && parsed.level2CompletedSaved);
      const savedScores = parsed && parsed.levelScores ? parsed.levelScores : {};
      for (let level = 1; level <= 5; level += 1) {
        const rawScore = Number(savedScores[level]);
        missionStats.levelScores[level] = Number.isFinite(rawScore) ? Math.max(0, Math.floor(rawScore)) : 0;
      }
    }
  } catch (error) {
    missionStats.level2Unlocked = false;
    missionStats.level3Unlocked = false;
    missionStats.level4Unlocked = false;
    missionStats.level5Unlocked = false;
    missionStats.level1Completed = false;
    missionStats.level2CompletedSaved = false;
    missionStats.level3Completed = false;
    missionStats.level4Completed = false;
    missionStats.level5Completed = false;
    missionStats.levelScores = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  }

  updateLevelSelectionUI();
}

/**
 * Unlock Level 2 and persist progress in localStorage.
 */
function unlockLevelTwo() {
  missionStats.level2Unlocked = true;
  saveProgress();
  updateLevelSelectionUI();
}

/**
 * Unlock Level 3 and persist progress in localStorage.
 */
function unlockLevelThree() {
  missionStats.level3Unlocked = true;
  saveProgress();
  updateLevelSelectionUI();
}

/**
 * Unlock Level 4 after Level 3 completion and persist progress in localStorage.
 */
function unlockLevelFour() {
  missionStats.level4Unlocked = true;
  saveProgress();
  updateLevelSelectionUI();
}

/**
 * Unlock Level 5 after Level 4 completion and persist progress in localStorage.
 */
function unlockLevelFive() {
  missionStats.level5Unlocked = true;
  saveProgress();
  updateLevelSelectionUI();
}

/**
 * Populate and open the Victory / Mission Accomplished screen with stats, breakdown, and action buttons.
 */
function showVictoryScreen({
  levelNumber = currentLevel,
  tag,
  levelName,
  title,
  message,
  thirdLabel,
  thirdValue,
  replayLabel,
  nextLabel,
  isFinalVictory = false,
  breakdown,
}) {
  if (victoryCard) {
    victoryCard.classList.toggle("final-victory", Boolean(isFinalVictory));
  }
  if (victoryLevelName) {
    victoryLevelName.textContent = levelName || getLevelDisplayName(levelNumber);
  }
  victoryTag.textContent = tag;
  victoryTitle.textContent = title;
  victoryMessage.textContent = message;
  victoryTime.textContent = formatTime(missionStats.elapsedSeconds);
  victoryScore.textContent = String(missionStats.score);
  if (victoryLives) {
    victoryLives.textContent = `${playerHealth.lives} / ${MAX_LIVES}`;
  }
  victoryThirdLabel.textContent = thirdLabel;
  victoryCameras.textContent = thirdValue;
  if (victoryHackBonus) {
    victoryHackBonus.textContent = `+${breakdown ? breakdown.hackBonus : 0}`;
  }
  if (victoryTimeBonus) {
    victoryTimeBonus.textContent = `+${breakdown ? breakdown.timeBonus : 0}`;
  }
  if (victoryLivesBonus) {
    victoryLivesBonus.textContent = `+${breakdown ? breakdown.livesBonus : 0}`;
  }
  if (victoryTotalScore) {
    victoryTotalScore.textContent = String(breakdown ? breakdown.totalScore : getTotalScore());
  }
  if (victoryLevelsCompleted) {
    victoryLevelsCompleted.textContent = `${getCompletedLevelsCount()} / 5`;
  }

  const canAdvance = !isFinalVictory && levelNumber < 5 && isNextLevelUnlockedFor(levelNumber);
  if (isFinalVictory) {
    nextLevelBtn.classList.add("hidden");
    replayLevelBtn.classList.add("hidden");
    if (playAgainBtn) {
      playAgainBtn.classList.remove("hidden");
    }
  } else {
    nextLevelBtn.classList.toggle("hidden", !canAdvance);
    nextLevelBtn.textContent = nextLabel || "Next Level";
    replayLevelBtn.classList.remove("hidden");
    replayLevelBtn.textContent = replayLabel || "Replay Level";
    if (playAgainBtn) {
      playAgainBtn.classList.add("hidden");
    }
  }
  victoryMenuBtn.textContent = "Main Menu";

  navigateTo("victory-screen");
}

/**
 * Complete Level 1 once all 3 cameras are hacked in the correct order.
 */
function completeLevelOne(completeSoundDelay = 0) {
  const allCamerasHacked = securityCameras.every((cam) => cam.isHacked);
  if (!sequenceState.isCompleted || !allCamerasHacked) {
    return;
  }

  missionStats.level1Completed = true;
  const breakdown = finalizeLevelScore();
  updateTimerHUD();
  updateCameraCountsHUD();
  updateSequenceHUD();
  updateAlertUI(false);

  unlockLevelTwo();
  saveProgress();
  playLevelCompleteSound(completeSoundDelay);
  showVictoryScreen({
    levelNumber: 1,
    tag: "TRAINING ROOM // MISSION COMPLETE",
    levelName: getLevelDisplayName(1),
    title: "LEVEL 1 COMPLETED!",
    message:
      "All 3 security cameras were hacked in the exact required sequence. Level 2: Moving Blockers is now unlocked.",
    thirdLabel: "Cameras Hacked",
    thirdValue: `${securityCameras.length} / ${securityCameras.length}`,
    replayLabel: "Replay Level",
    nextLabel: "Next Level",
    isFinalVictory: false,
    breakdown,
  });
}

/**
 * Complete Level 2 when the player avoids all blockers and reaches the exit safely.
 */
function completeLevelTwo() {
  if (missionStats.level2Completed) {
    return;
  }

  missionStats.level2Completed = true;
  missionStats.level2CompletedSaved = true;
  const breakdown = finalizeLevelScore();
  updateTimerHUD();

  hudObjectives.textContent = "Exit Reached";
  hudStatus.textContent = "COMPLETED";
  hudStatus.classList.remove("status-detected", "status-standby");
  hudStatus.classList.add("status-safe");
  sequenceErrorBanner.classList.add("hidden");
  canvasFrame.classList.remove("detected");

  unlockLevelThree();
  saveProgress();
  playLevelCompleteSound();
  showVictoryScreen({
    levelNumber: 2,
    tag: "MOVING BLOCKERS // MISSION COMPLETE",
    levelName: getLevelDisplayName(2),
    title: "LEVEL 2 COMPLETED!",
    message:
      "You avoided all 3 moving security blockers and reached the exit safely. Level 3: Multiple Cameras is now unlocked.",
    thirdLabel: "Blockers Avoided",
    thirdValue: `${movingBlockers.length} / ${movingBlockers.length}`,
    replayLabel: "Replay Level",
    nextLabel: "Next Level",
    isFinalVictory: false,
    breakdown,
  });
}

/**
 * Complete Level 3 once all 5 cameras are hacked in the exact required order.
 */
function completeLevelThree(completeSoundDelay = 0) {
  const allCamerasHacked = level3Cameras.every((cam) => cam.isHacked);
  if (!sequenceState.isCompleted || !allCamerasHacked) {
    return;
  }

  missionStats.level3Completed = true;
  const breakdown = finalizeLevelScore();
  updateTimerHUD();
  updateCameraCountsHUD();
  updateSequenceHUD();
  updateAlertUI(false);

  unlockLevelFour();
  saveProgress();
  playLevelCompleteSound(completeSoundDelay);
  showVictoryScreen({
    levelNumber: 3,
    tag: "MULTIPLE CAMERAS // MISSION COMPLETE",
    levelName: getLevelDisplayName(3),
    title: "LEVEL 3 COMPLETED!",
    message:
      "All 5 security cameras were hacked in the exact required sequence. Level 4: Laser Security is now unlocked.",
    thirdLabel: "Cameras Hacked",
    thirdValue: `${level3Cameras.length} / ${level3Cameras.length}`,
    replayLabel: "Replay Level",
    nextLabel: "Next Level",
    isFinalVictory: false,
    breakdown,
  });
}

/**
 * Complete Level 4 once the player navigates past the lasers and reaches the exit.
 */
function completeLevelFour() {
  if (missionStats.level4ActiveRunCompleted) {
    return;
  }

  missionStats.level4ActiveRunCompleted = true;
  missionStats.level4Completed = true;
  const breakdown = finalizeLevelScore();
  updateTimerHUD();

  hudObjectives.textContent = "Exit Reached";
  hudStatus.textContent = "COMPLETED";
  hudStatus.classList.remove("status-detected", "status-standby");
  hudStatus.classList.add("status-safe");
  sequenceErrorBanner.classList.add("hidden");
  canvasFrame.classList.remove("detected");

  unlockLevelFive();
  saveProgress();
  playLevelCompleteSound();
  showVictoryScreen({
    levelNumber: 4,
    tag: "LASER SECURITY // MISSION COMPLETE",
    levelName: getLevelDisplayName(4),
    title: "LEVEL 4 COMPLETED!",
    message:
      "You safely navigated the laser security room and reached the exit. Level 5: Final Mission is now unlocked.",
    thirdLabel: "Lasers Cleared",
    thirdValue: `${level4Lasers.length} / ${level4Lasers.length}`,
    replayLabel: "Replay Level",
    nextLabel: "Next Level",
    isFinalVictory: false,
    breakdown,
  });
}

/**
 * Complete Level 5 once all 6 cameras are hacked in sequence and the final exit is reached.
 */
function completeLevelFive() {
  const allCamerasHacked = level5Cameras.every((cam) => cam.isHacked);
  if (missionStats.level5ActiveRunCompleted || !sequenceState.isCompleted || !allCamerasHacked) {
    return;
  }

  missionStats.level5ActiveRunCompleted = true;
  missionStats.level5Completed = true;
  const breakdown = finalizeLevelScore();
  updateTimerHUD();

  hudObjectives.textContent = "Mission Done";
  hudStatus.textContent = "COMPLETED";
  hudStatus.classList.remove("status-detected", "status-standby");
  hudStatus.classList.add("status-safe");
  hackPrompt.classList.add("hidden");
  hackSuccessBanner.classList.add("hidden");
  sequenceErrorBanner.classList.add("hidden");
  canvasFrame.classList.remove("detected");

  saveProgress();
  playFinalMissionCompleteSound();
  showVictoryScreen({
    levelNumber: 5,
    tag: "FINAL MISSION // SYSTEM BREACHED",
    levelName: getLevelDisplayName(5),
    title: "MISSION ACCOMPLISHED!",
    message:
      "You hacked all 6 security cameras in sequence, navigated the laser grid, and reached the final exit. All security nodes infiltrated!",
    thirdLabel: "Security Cleared",
    thirdValue: `${level5Cameras.length} Cams / ${level5Lasers.length} Lasers`,
    isFinalVictory: true,
    breakdown,
  });
}

/**
 * Find the closest unhacked camera within interaction range of the player.
 */
function getNearbyHackableCamera() {
  let closestCam = null;
  let closestDist = hackingState.interactionRadius;

  getActiveCameras().forEach((cam) => {
    if (cam.isHacked) {
      return;
    }

    const dist = Math.hypot(player.x - cam.x, player.y - cam.y);
    if (dist <= closestDist) {
      closestDist = dist;
      closestCam = cam;
    }
  });

  return closestCam;
}

/**
 * Sync the "PRESS E TO HACK" prompt with the nearest active camera.
 */
function updateNearbyHackPrompt() {
  if (hackingState.isHacking) {
    hackPrompt.classList.add("hidden");
    return;
  }

  hackingState.nearbyCamera = getNearbyHackableCamera();
  if (hackingState.nearbyCamera) {
    hackPrompt.classList.remove("hidden");
  } else {
    hackPrompt.classList.add("hidden");
  }
}

/**
 * Begin hacking the specified camera for ~3 seconds.
 */
function startHacking(cam) {
  if (!cam || cam.isHacked || hackingState.isHacking || sequenceState.isCompleted) {
    return;
  }

  // Clear any previous sequence error or escape banner when starting a fresh hack
  sequenceState.errorTimer = 0;
  detectionState.escapedMessageTimer = 0;
  sequenceErrorBanner.classList.add("hidden");

  hackingState.isHacking = true;
  hackingState.targetCamera = cam;
  hackingState.progress = 0;
  keysPressed.clear();

  hackPrompt.classList.add("hidden");
  hackTargetLabel.textContent = `HACKING ${cam.id}...`;
  hackPercentLabel.textContent = "0%";
  hackProgressFill.style.width = "0%";
  hackProgressPanel.classList.remove("hidden");
}

/**
 * Cancel any active hacking attempt and hide the progress bar.
 */
function cancelHacking() {
  hackingState.isHacking = false;
  hackingState.targetCamera = null;
  hackingState.progress = 0;

  hackProgressPanel.classList.add("hidden");
  hackProgressFill.style.width = "0%";
  hackPercentLabel.textContent = "0%";
}

/**
 * Validate the hacked camera against the expected sequence, update HUD,
 * and either advance progress or reset safely on wrong sequence.
 */
function completeHacking() {
  const target = hackingState.targetCamera;
  cancelHacking();

  if (!target) {
    return;
  }

  const activeSequence = getActiveSequence();
  const activeCameras = getActiveCameras();
  const expectedCameraId = activeSequence[sequenceState.currentIndex];

  if (target.id === expectedCameraId) {
    // Correct camera hacked: award points, disable it, and advance the sequence
    target.isHacked = true;
    target.isDetecting = false;
    sequenceState.currentIndex += 1;
    missionStats.hackPointsEarned += CAMERA_HACK_POINTS;
    adjustScore(CAMERA_HACK_POINTS);

    if (sequenceState.currentIndex >= activeSequence.length && activeCameras.every((cam) => cam.isHacked)) {
      sequenceState.isCompleted = true;
      hackingState.successTimer = 0;
      hackSuccessText.textContent =
        currentLevel === 5
          ? "ALL 6 CAMERAS HACKED! FINAL EXIT UNLOCKED!"
          : "SEQUENCE COMPLETED!";
      hackSuccessBanner.classList.remove("hidden");

      updateCameraCountsHUD();
      updateSequenceHUD();
      updateCameraDetection();
      updateNearbyHackPrompt();
      spawnHackBurst(target, true);
      if (currentLevel === 3) {
        playHackSuccessSound();
        completeLevelThree(0.22);
      } else if (currentLevel === 1) {
        playHackSuccessSound();
        completeLevelOne(0.22);
      } else if (currentLevel === 5) {
        playHackSuccessSound();
      }
      return;
    } else {
      spawnHackBurst(target, true);
      detectionState.escapedMessageTimer = 0;
      hackingState.successTimer = HACK_SUCCESS_DISPLAY_SECONDS;
      hackSuccessText.textContent = "CAMERA HACKED SUCCESSFULLY";
      hackSuccessBanner.classList.remove("hidden");
      playHackSuccessSound();
    }
  } else {
    // Wrong camera hacked: remove earned sequence hack points and reset sequence for retry
    visualEffects.hackErrorFlashTimer = 0.55;
    spawnHackBurst(target, false);
    missionStats.mistakes += 1;
    if (missionStats.hackPointsEarned > 0) {
      adjustScore(-missionStats.hackPointsEarned);
      missionStats.hackPointsEarned = 0;
    }
    sequenceState.currentIndex = 0;
    sequenceState.isCompleted = false;
    activeCameras.forEach((cam) => {
      cam.isHacked = false;
      cam.isDetecting = false;
    });

    hackingState.successTimer = 0;
    hackSuccessBanner.classList.add("hidden");
    sequenceState.errorTimer = SEQUENCE_ERROR_DISPLAY_SECONDS;
    sequenceErrorText.textContent = "WRONG SEQUENCE! TRY AGAIN";
    sequenceErrorBanner.classList.remove("hidden");
    playHackErrorSound();
  }

  updateCameraCountsHUD();
  updateSequenceHUD();
  updateCameraDetection();
  updateNearbyHackPrompt();
}

/**
 * Update hacking progress, nearby prompt visibility, and message timers.
 */
function updateHacking(deltaTime) {
  if (!sequenceState.isCompleted && hackingState.successTimer > 0) {
    hackingState.successTimer = Math.max(0, hackingState.successTimer - deltaTime);
    if (hackingState.successTimer === 0 && detectionState.escapedMessageTimer <= 0) {
      hackSuccessBanner.classList.add("hidden");
    }
  }

  if (sequenceState.errorTimer > 0) {
    sequenceState.errorTimer = Math.max(0, sequenceState.errorTimer - deltaTime);
    if (
      sequenceState.errorTimer === 0 &&
      detectionState.caughtMessageTimer <= 0 &&
      missionStats.laserWarningTimer <= 0 &&
      missionStats.blockerWarningTimer <= 0
    ) {
      sequenceErrorBanner.classList.add("hidden");
    }
  }

  if (hackingState.isHacking) {
    hackingState.effectPhase += deltaTime * 8;
    hackingState.progress = Math.min(1, hackingState.progress + deltaTime / HACK_DURATION_SECONDS);

    const percent = Math.round(hackingState.progress * 100);
    hackPercentLabel.textContent = `${percent}%`;
    hackProgressFill.style.width = `${(hackingState.progress * 100).toFixed(1)}%`;

    if (hackingState.progress >= 1) {
      completeHacking();
    }
    return;
  }

  updateNearbyHackPrompt();
}

/**
 * Lazily create/resume Web Audio API context after user interaction and sync master gains.
 */
function ensureAudioContext() {
  if (!audioEngine.hasUserInteracted) {
    return null;
  }

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }

    if (!audioEngine.ctx) {
      audioEngine.ctx = new AudioCtx();
      audioEngine.sfxGain = audioEngine.ctx.createGain();
      audioEngine.musicGain = audioEngine.ctx.createGain();
      audioEngine.sfxGain.connect(audioEngine.ctx.destination);
      audioEngine.musicGain.connect(audioEngine.ctx.destination);
    }

    if (audioEngine.ctx.state === "suspended") {
      audioEngine.ctx.resume().catch(() => {});
    }

    updateMasterVolumes();
    return audioEngine.ctx;
  } catch (error) {
    return null;
  }
}

/**
 * Apply current Sound/Music ON-OFF master gain values cleanly.
 */
function updateMasterVolumes() {
  if (!audioEngine.ctx) {
    return;
  }
  const now = audioEngine.ctx.currentTime;
  if (audioEngine.sfxGain) {
    const sfxVol = audioSettings.soundEnabled ? SFX_MASTER_VOLUME : 0;
    audioEngine.sfxGain.gain.cancelScheduledValues(now);
    audioEngine.sfxGain.gain.setValueAtTime(sfxVol, now);
    audioEngine.sfxGain.gain.value = sfxVol;
  }
  if (audioEngine.musicGain) {
    const musicVol = audioSettings.musicEnabled ? MUSIC_MASTER_VOLUME : 0;
    audioEngine.musicGain.gain.cancelScheduledValues(now);
    audioEngine.musicGain.gain.setValueAtTime(musicVol, now);
    audioEngine.musicGain.gain.value = musicVol;
  }
}

/**
 * Mark that the player interacted with the page so browser audio can unlock safely.
 */
function unlockAudioFromGesture() {
  audioEngine.hasUserInteracted = true;
  ensureAudioContext();
  syncBackgroundMusic();
}

/**
 * Update Sound and Music button labels and styling across Title Screen and HUD.
 */
function updateAudioControlsUI() {
  soundToggleBtns.forEach((btn) => {
    btn.textContent = audioSettings.soundEnabled ? "Sound: ON" : "Sound: OFF";
    btn.classList.toggle("is-muted", !audioSettings.soundEnabled);
    btn.setAttribute("aria-pressed", String(audioSettings.soundEnabled));
  });

  musicToggleBtns.forEach((btn) => {
    btn.textContent = audioSettings.musicEnabled ? "Music: ON" : "Music: OFF";
    btn.classList.toggle("is-muted", !audioSettings.musicEnabled);
    btn.setAttribute("aria-pressed", String(audioSettings.musicEnabled));
  });
}

/**
 * Persist Sound and Music ON/OFF preferences to localStorage.
 */
function saveAudioSettings() {
  try {
    window.localStorage.setItem(
      AUDIO_STORAGE_KEY,
      JSON.stringify({
        soundEnabled: audioSettings.soundEnabled,
        musicEnabled: audioSettings.musicEnabled,
      })
    );
  } catch (error) {
    // Ignore storage errors if blocked by browser privacy settings
  }
}

/**
 * Restore saved Sound and Music preferences from localStorage on startup.
 */
function loadAudioSettings() {
  try {
    const raw = window.localStorage.getItem(AUDIO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      audioSettings.soundEnabled = parsed.soundEnabled !== false;
      audioSettings.musicEnabled = parsed.musicEnabled !== false;
    }
  } catch (error) {
    audioSettings.soundEnabled = true;
    audioSettings.musicEnabled = true;
  }

  updateAudioControlsUI();
  updateMasterVolumes();
}

/**
 * Toggle Sound Effects ON/OFF independently and persist preference.
 */
function toggleSoundEnabled() {
  audioEngine.hasUserInteracted = true;
  audioSettings.soundEnabled = !audioSettings.soundEnabled;
  ensureAudioContext();
  updateMasterVolumes();
  updateAudioControlsUI();
  saveAudioSettings();
  if (audioSettings.soundEnabled) {
    playButtonClickSound();
  }
}

/**
 * Toggle Background Music ON/OFF independently and persist preference.
 */
function toggleMusicEnabled() {
  audioEngine.hasUserInteracted = true;
  audioSettings.musicEnabled = !audioSettings.musicEnabled;
  ensureAudioContext();
  updateMasterVolumes();
  updateAudioControlsUI();
  saveAudioSettings();
  syncBackgroundMusic();
  playButtonClickSound();
}

/**
 * Gate sound effects by mute state, user interaction, and per-SFX anti-overlap cooldown.
 */
function beginSfxPlayback(sfxKey, minCooldownMs = 90) {
  if (!audioSettings.soundEnabled) {
    return null;
  }

  const nowMs = typeof performance !== "undefined" ? performance.now() : Date.now();
  const lastAt = audioEngine.sfxCooldowns[sfxKey] || -Infinity;
  if (nowMs - lastAt < minCooldownMs) {
    return null;
  }

  audioEngine.sfxCooldowns[sfxKey] = nowMs;
  audioEngine.sfxHistory.push({ key: sfxKey, at: nowMs });
  if (audioEngine.sfxHistory.length > 40) {
    audioEngine.sfxHistory.shift();
  }

  return ensureAudioContext();
}

/**
 * Play a synthesized multi-note tone sequence routed through the SFX master gain.
 * Awaits AudioContext.resume() when suspended so short SFX are never dropped.
 */
function playSfxNotes(notes, baseDelaySeconds = 0) {
  const ctxAudio = ensureAudioContext();
  if (!ctxAudio || !audioEngine.sfxGain || !audioSettings.soundEnabled) {
    return;
  }

  const scheduleNotes = () => {
    if (!audioSettings.soundEnabled || !audioEngine.ctx || !audioEngine.sfxGain) {
      return;
    }
    try {
      const baseTime = audioEngine.ctx.currentTime + Math.max(0, baseDelaySeconds);
      notes.forEach((note) => {
        const start = baseTime + (note.offset || 0);
        const duration = Math.max(0.05, note.duration || 0.14);
        const osc = audioEngine.ctx.createOscillator();
        const gain = audioEngine.ctx.createGain();
        osc.type = note.type || "triangle";
        osc.frequency.setValueAtTime(note.freq, start);
        if (note.endFreq) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(40, note.endFreq), start + duration);
        }

        const peak = Math.min(0.8, Math.max(0.02, note.volume || 0.42));
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(peak, start + Math.min(0.012, duration * 0.22));
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

        osc.connect(gain);
        gain.connect(audioEngine.sfxGain);
        osc.start(start);
        osc.stop(start + duration + 0.015);
      });
    } catch (error) {
      // Ignore audio scheduling failures
    }
  };

  if (ctxAudio.state === "suspended") {
    ctxAudio.resume().then(scheduleNotes).catch(() => {});
  } else {
    scheduleNotes();
  }
}

function playButtonClickSound() {
  if (!beginSfxPlayback("buttonClick", 55)) return;
  playSfxNotes([{ freq: 740, endFreq: 1020, duration: 0.068, type: "triangle", volume: 0.38 }]);
}

function playCameraDetectedSound() {
  if (!beginSfxPlayback("cameraDetected", 450)) return;
  playSfxNotes([
    { freq: 620, endFreq: 940, duration: 0.15, type: "triangle", volume: 0.45, offset: 0 },
  ]);
}

function playSecurityAlarmSound() {
  if (!beginSfxPlayback("securityAlarm", 480)) return;
  playSfxNotes([
    { freq: 880, duration: 0.14, type: "square", volume: 0.26, offset: 0.03 },
    { freq: 660, duration: 0.16, type: "square", volume: 0.26, offset: 0.19 },
  ]);
}

/**
 * Play camera detection + security alarm tones once when entering a camera vision cone.
 */
function playDetectionAlarmSound() {
  playCameraDetectedSound();
  playSecurityAlarmSound();
}

function playHackSuccessSound() {
  if (!beginSfxPlayback("hackSuccess", 140)) return;
  playSfxNotes([
    { freq: 523.25, duration: 0.095, type: "triangle", volume: 0.45, offset: 0 },
    { freq: 659.25, duration: 0.095, type: "triangle", volume: 0.45, offset: 0.075 },
    { freq: 783.99, duration: 0.16, type: "sine", volume: 0.5, offset: 0.15 },
  ]);
}

function playHackErrorSound() {
  if (!beginSfxPlayback("hackError", 240)) return;
  playSfxNotes([
    { freq: 245, endFreq: 185, duration: 0.14, type: "sawtooth", volume: 0.34, offset: 0 },
    { freq: 180, endFreq: 130, duration: 0.18, type: "triangle", volume: 0.42, offset: 0.13 },
  ]);
}

function playLaserCollisionSound() {
  if (!beginSfxPlayback("laserCollision", 320)) return;
  playSfxNotes([
    { freq: 980, endFreq: 200, duration: 0.2, type: "sawtooth", volume: 0.36, offset: 0 },
  ]);
}

function playLifeLostSound(delaySeconds = 0) {
  if (!beginSfxPlayback("lifeLost", 320)) return;
  playSfxNotes(
    [
      { freq: 420, endFreq: 260, duration: 0.12, type: "triangle", volume: 0.46, offset: 0 },
      { freq: 250, endFreq: 150, duration: 0.16, type: "triangle", volume: 0.44, offset: 0.11 },
    ],
    delaySeconds
  );
}

function playLevelCompleteSound(delaySeconds = 0.06) {
  if (!beginSfxPlayback("levelComplete", 450)) return;
  playSfxNotes(
    [
      { freq: 523.25, duration: 0.11, type: "triangle", volume: 0.45, offset: 0 },
      { freq: 659.25, duration: 0.11, type: "triangle", volume: 0.45, offset: 0.09 },
      { freq: 783.99, duration: 0.12, type: "triangle", volume: 0.48, offset: 0.18 },
      { freq: 1046.5, duration: 0.28, type: "sine", volume: 0.52, offset: 0.28 },
    ],
    delaySeconds
  );
}

function playGameOverSound(delaySeconds = 0) {
  if (!beginSfxPlayback("gameOver", 450)) return;
  playSfxNotes(
    [
      { freq: 392.0, duration: 0.15, type: "triangle", volume: 0.46, offset: 0 },
      { freq: 311.13, duration: 0.15, type: "triangle", volume: 0.44, offset: 0.14 },
      { freq: 261.63, duration: 0.17, type: "triangle", volume: 0.42, offset: 0.28 },
      { freq: 164.81, duration: 0.36, type: "sine", volume: 0.48, offset: 0.44 },
    ],
    delaySeconds
  );
}

function playFinalMissionCompleteSound() {
  if (!beginSfxPlayback("finalMissionComplete", 500)) return;
  playSfxNotes(
    [
      { freq: 523.25, duration: 0.12, type: "triangle", volume: 0.46, offset: 0 },
      { freq: 659.25, duration: 0.12, type: "triangle", volume: 0.46, offset: 0.1 },
      { freq: 783.99, duration: 0.12, type: "triangle", volume: 0.48, offset: 0.2 },
      { freq: 987.77, duration: 0.13, type: "triangle", volume: 0.5, offset: 0.3 },
      { freq: 1046.5, duration: 0.18, type: "sine", volume: 0.52, offset: 0.41 },
      { freq: 1318.51, duration: 0.38, type: "sine", volume: 0.56, offset: 0.56 },
    ],
    0.06
  );
}

/**
 * Play one rhythmic step of calm electronic stealth music (standard vs Final Mission intensity).
 */
function playMusicStep() {
  if (!audioSettings.musicEnabled || !audioEngine.ctx || !audioEngine.musicGain) {
    return;
  }

  const ctxAudio = audioEngine.ctx;
  if (ctxAudio.state === "suspended") {
    return;
  }

  const isFinal = audioEngine.musicMode === "final";
  const step = audioEngine.musicStep % 16;
  audioEngine.musicStep = (audioEngine.musicStep + 1) % 16;

  // Standard (Levels 1-4): calm Am stealth pulse; Final Mission (Level 5): tense Em pulse
  const bassPattern = isFinal
    ? [82.41, 82.41, 0, 98.0, 82.41, 0, 123.47, 110.0, 82.41, 82.41, 0, 130.81, 110.0, 0, 98.0, 73.42]
    : [110.0, 0, 110.0, 0, 82.41, 0, 110.0, 0, 130.81, 0, 110.0, 0, 98.0, 0, 82.41, 0];

  const arpPattern = isFinal
    ? [329.63, 0, 392.0, 493.88, 0, 392.0, 440.0, 0, 329.63, 493.88, 0, 523.25, 493.88, 0, 392.0, 369.99]
    : [329.63, 0, 0, 440.0, 0, 0, 392.0, 0, 523.25, 0, 0, 440.0, 0, 392.0, 0, 0];

  const now = ctxAudio.currentTime;
  const bassFreq = bassPattern[step];
  const arpFreq = arpPattern[step];

  try {
    if (bassFreq > 0) {
      const bassOsc = ctxAudio.createOscillator();
      const filter = ctxAudio.createBiquadFilter();
      const gain = ctxAudio.createGain();
      bassOsc.type = isFinal ? "sawtooth" : "triangle";
      bassOsc.frequency.setValueAtTime(bassFreq, now);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(isFinal ? 360 : 240, now);

      const dur = isFinal ? 0.21 : 0.28;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(isFinal ? 0.24 : 0.19, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      bassOsc.connect(filter);
      filter.connect(gain);
      gain.connect(audioEngine.musicGain);
      bassOsc.start(now);
      bassOsc.stop(now + dur + 0.02);
    }

    if (arpFreq > 0) {
      const arpOsc = ctxAudio.createOscillator();
      const gain = ctxAudio.createGain();
      arpOsc.type = "sine";
      arpOsc.frequency.setValueAtTime(arpFreq, now);

      const dur = isFinal ? 0.19 : 0.25;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(isFinal ? 0.13 : 0.1, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      arpOsc.connect(gain);
      gain.connect(audioEngine.musicGain);
      arpOsc.start(now);
      arpOsc.stop(now + dur + 0.02);
    }
  } catch (error) {
    // Ignore music step errors
  }
}

/**
 * Stop the background music sequencer cleanly without losing step state unnecessarily.
 */
function stopBackgroundMusic() {
  if (audioEngine.musicTimerId !== null) {
    window.clearInterval(audioEngine.musicTimerId);
    audioEngine.musicTimerId = null;
  }
  audioEngine.musicMode = null;
}

/**
 * Start or switch background music only when gameplay state or intensity changes.
 */
function syncBackgroundMusic() {
  const shouldPlay =
    audioSettings.musicEnabled &&
    audioEngine.hasUserInteracted &&
    isGameScreenActive &&
    !missionStats.isPaused &&
    !playerHealth.isGameOver &&
    !missionStats.isTimeUp &&
    !document.hidden;

  if (!shouldPlay) {
    stopBackgroundMusic();
    return;
  }

  const targetMode = currentLevel === 5 ? "final" : "standard";
  if (audioEngine.musicTimerId !== null && audioEngine.musicMode === targetMode) {
    // Already playing in the active intensity mode: do not restart unnecessarily
    return;
  }

  stopBackgroundMusic();
  const ctxAudio = ensureAudioContext();
  if (!ctxAudio) {
    return;
  }

  audioEngine.musicMode = targetMode;
  audioEngine.musicStep = 0;
  const stepMs = targetMode === "final" ? 245 : 320;
  playMusicStep();
  audioEngine.musicTimerId = window.setInterval(playMusicStep, stepMs);
}

/**
 * Render remaining player hearts in the HUD and flash briefly when losing a life.
 */
function updateLivesHUD(animateLoss = false) {
  if (hudLives) {
    let heartsHtml = '<span class="life-hearts" aria-hidden="true">';
    for (let i = 0; i < MAX_LIVES; i += 1) {
      heartsHtml +=
        i < playerHealth.lives
          ? '<span class="life-heart-active">♥</span>'
          : '<span class="life-heart-lost">♥</span>';
    }
    heartsHtml += `</span><span id="hud-lives-count" class="lives-count">${playerHealth.lives}</span>`;
    hudLives.innerHTML = heartsHtml;
    hudLives.setAttribute("aria-label", `${playerHealth.lives} of ${MAX_LIVES} lives`);
  }

  if (animateLoss && hudLivesStat) {
    hudLivesStat.classList.remove("life-lost");
    void hudLivesStat.offsetWidth;
    hudLivesStat.classList.add("life-lost");
  }
}

/**
 * Populate and open the Game Over screen with level name, failure reason, score, and actions.
 */
function showGameOverScreen({ tag, title, reasonLabel, message }) {
  if (gameOverTag) {
    gameOverTag.textContent = tag;
  }
  if (gameOverLevelName) {
    gameOverLevelName.textContent = getLevelDisplayName(currentLevel);
  }
  if (gameOverTitle) {
    gameOverTitle.textContent = title;
  }
  if (gameOverReason) {
    gameOverReason.textContent = reasonLabel;
  }
  if (gameOverMessage) {
    gameOverMessage.textContent = message;
  }
  if (gameOverScore) {
    gameOverScore.textContent = String(missionStats.score);
  }
  if (gameOverTime) {
    gameOverTime.textContent = formatTime(missionStats.elapsedSeconds);
  }
  navigateTo("game-over-screen");
}

/**
 * Show the Game Over screen when all lives are lost without deleting saved progress.
 */
function triggerGameOver(reasonText, soundDelaySeconds = 0.24) {
  playerHealth.isGameOver = true;
  syncBackgroundMusic();
  playGameOverSound(soundDelaySeconds);
  showGameOverScreen({
    tag: "SECURITY ALERT // CONNECTION TERMINATED",
    title: "GAME OVER",
    reasonLabel: "Reason: All 3 lives lost",
    message: `${reasonText} Retry the current level or return to the Main Menu.`,
  });
}

/**
 * Remove 1 life cleanly (protected by hit cooldown so one collision never takes multiple lives).
 * Returns true if Game Over was triggered.
 */
/**
 * Remove 1 life and deduct an optional score penalty, clamped safely per collision cooldown.
 */
function losePlayerLife(reasonText, scorePenalty = 0, soundDelaySeconds = 0) {
  if (playerHealth.isGameOver || playerHealth.hitCooldownTimer > 0) {
    return false;
  }

  playerHealth.lives = Math.max(0, playerHealth.lives - 1);
  playerHealth.hitCooldownTimer = LIFE_HIT_COOLDOWN_SECONDS;
  if (scorePenalty > 0) {
    adjustScore(-scorePenalty);
  }
  playLifeLostSound(soundDelaySeconds);
  triggerLifeLostEffect();
  updateLivesHUD(true);

  if (playerHealth.lives <= 0) {
    triggerGameOver(reasonText, soundDelaySeconds + 0.24);
    return true;
  }

  return false;
}

/**
 * Return true when the active level contains security cameras.
 */
function levelHasCameras() {
  return currentLevel === 1 || currentLevel === 3 || currentLevel === 5;
}

/**
 * Manage the 3-second escape countdown, ESCAPED! confirmation, and
 * SECURITY CAUGHT YOU! penalty without erasing hacked cameras or saved progress.
 */
function updateCameraEscapeSystem(deltaTime, room) {
  if (detectionState.escapedMessageTimer > 0 && deltaTime > 0) {
    detectionState.escapedMessageTimer = Math.max(0, detectionState.escapedMessageTimer - deltaTime);
    if (
      detectionState.escapedMessageTimer === 0 &&
      !sequenceState.isCompleted &&
      hackingState.successTimer <= 0
    ) {
      hackSuccessBanner.classList.add("hidden");
    }
  }

  if (detectionState.caughtMessageTimer > 0 && deltaTime > 0) {
    detectionState.caughtMessageTimer = Math.max(0, detectionState.caughtMessageTimer - deltaTime);
    if (
      detectionState.caughtMessageTimer === 0 &&
      sequenceState.errorTimer <= 0 &&
      missionStats.laserWarningTimer <= 0 &&
      missionStats.blockerWarningTimer <= 0
    ) {
      sequenceErrorBanner.classList.add("hidden");
    }
  }

  const levelDone = currentLevel === 5 ? missionStats.level5ActiveRunCompleted : sequenceState.isCompleted;
  if (!levelHasCameras() || levelDone) {
    detectionState.isDetected = false;
    detectionState.escapeRemaining = DETECTION_ESCAPE_SECONDS;
    return;
  }

  const detectedNow = getActiveCameras().some((cam) => isPlayerInCameraCone(cam, player.x, player.y));

  if (detectedNow) {
    if (!detectionState.isDetected) {
      // Fresh detection: start 3-second escape countdown and trigger alarm once
      detectionState.isDetected = true;
      detectionState.escapeRemaining = DETECTION_ESCAPE_SECONDS;
      detectionState.escapedMessageTimer = 0;
      detectionState.caughtMessageTimer = 0;
      playDetectionAlarmSound();
    }

    if (deltaTime > 0) {
      detectionState.escapeRemaining = Math.max(0, detectionState.escapeRemaining - deltaTime);
    }

    if (detectionState.escapeRemaining <= 0) {
      // Countdown expired: penalize & reset player to start, preserving hacked cameras
      missionStats.mistakes += 1;
      cancelHacking();
      keysPressed.clear();

      player.relX = currentLevel === 5 ? 0.08 : 0.11;
      player.relY = 0.5;
      player.facing = 1;
      syncPlayerToRoom(room);

      detectionState.isDetected = false;
      detectionState.escapeRemaining = DETECTION_ESCAPE_SECONDS;
      isPlayerDetected = false;
      getActiveCameras().forEach((cam) => {
        cam.isDetecting = false;
      });

      hackSuccessBanner.classList.add("hidden");
      detectionState.caughtMessageTimer = CAUGHT_BANNER_SECONDS;
      sequenceErrorText.textContent = "SECURITY CAUGHT YOU!";
      sequenceErrorBanner.classList.remove("hidden");
      updateAlertUI(false);
      playSecurityAlarmSound();

      losePlayerLife("Security cameras caught you and drained your last life.", CAMERA_CAUGHT_PENALTY, 0.18);
    }
  } else if (detectionState.isDetected) {
    // Player escaped all active vision cones before countdown expired
    detectionState.isDetected = false;
    detectionState.escapeRemaining = DETECTION_ESCAPE_SECONDS;
    detectionState.escapedMessageTimer = ESCAPE_BANNER_SECONDS;
    hackSuccessText.textContent = "ESCAPED!";
    hackSuccessBanner.classList.remove("hidden");
  }
}

/**
 * Update HUD Mission Status and alert banner based on detection or completion state.
 */
function updateAlertUI(detected) {
  if (currentLevel === 4) {
    if (hudEscapeStat) {
      hudEscapeStat.classList.add("hidden");
    }
    if (missionStats.level4ActiveRunCompleted) {
      hudStatus.textContent = "COMPLETED";
      hudStatus.classList.remove("status-detected", "status-standby");
      hudStatus.classList.add("status-safe");
      alertBanner.classList.add("hidden");
      canvasFrame.classList.remove("detected");
      return;
    }

    alertBanner.classList.add("hidden");
    if (missionStats.laserWarningTimer <= 0) {
      hudStatus.textContent = "SAFE";
      hudStatus.classList.remove("status-detected", "status-standby");
      hudStatus.classList.add("status-safe");
      canvasFrame.classList.remove("detected");
    }
    return;
  }

  if (currentLevel === 2) {
    if (hudEscapeStat) {
      hudEscapeStat.classList.add("hidden");
    }
    if (missionStats.level2Completed) {
      hudStatus.textContent = "COMPLETED";
      hudStatus.classList.remove("status-detected", "status-standby");
      hudStatus.classList.add("status-safe");
      alertBanner.classList.add("hidden");
      canvasFrame.classList.remove("detected");
      return;
    }

    alertBanner.classList.add("hidden");
    if (missionStats.blockerWarningTimer <= 0) {
      hudStatus.textContent = "SAFE";
      hudStatus.classList.remove("status-detected", "status-standby");
      hudStatus.classList.add("status-safe");
      canvasFrame.classList.remove("detected");
    }
    return;
  }

  if (currentLevel === 5 && missionStats.level5ActiveRunCompleted) {
    if (hudEscapeStat) {
      hudEscapeStat.classList.add("hidden");
    }
    hudStatus.textContent = "COMPLETED";
    hudStatus.classList.remove("status-detected", "status-standby");
    hudStatus.classList.add("status-safe");
    alertBanner.classList.add("hidden");
    canvasFrame.classList.remove("detected");
    return;
  }

  if (currentLevel === 5 && missionStats.laserWarningTimer > 0 && !detected) {
    if (hudEscapeStat) {
      hudEscapeStat.classList.add("hidden");
    }
    alertBanner.classList.add("hidden");
    hudStatus.textContent = "DETECTED";
    hudStatus.classList.remove("status-safe", "status-standby");
    hudStatus.classList.add("status-detected");
    canvasFrame.classList.add("detected");
    return;
  }

  if (sequenceState.isCompleted) {
    if (hudEscapeStat) {
      hudEscapeStat.classList.add("hidden");
    }
    hudStatus.textContent = currentLevel === 5 ? "SAFE" : "COMPLETED";
    hudStatus.classList.remove("status-detected", "status-standby");
    hudStatus.classList.add("status-safe");
    alertBanner.classList.add("hidden");
    canvasFrame.classList.remove("detected");
    return;
  }

  if (detected) {
    const countdownValue = Math.max(0, detectionState.escapeRemaining).toFixed(1);
    if (alertBannerText) {
      alertBannerText.textContent = `DETECTED! ESCAPE IN ${countdownValue}s`;
    }
    if (hudEscapeTimer) {
      hudEscapeTimer.textContent = `${countdownValue}s`;
    }
    if (hudEscapeStat) {
      hudEscapeStat.classList.remove("hidden");
    }

    hudStatus.textContent = "DETECTED";
    hudStatus.classList.remove("status-safe", "status-standby");
    hudStatus.classList.add("status-detected");
    alertBanner.classList.remove("hidden");
    canvasFrame.classList.add("detected");
  } else {
    if (hudEscapeStat) {
      hudEscapeStat.classList.add("hidden");
    }
    hudStatus.textContent = "SAFE";
    hudStatus.classList.remove("status-detected", "status-standby");
    hudStatus.classList.add("status-safe");
    alertBanner.classList.add("hidden");
    canvasFrame.classList.remove("detected");
  }
}

/**
 * Check all 3 cameras against the player's current position and update alert UI.
 */
function updateCameraDetection() {
  let detectedByAny = false;

  getActiveCameras().forEach((cam) => {
    cam.isDetecting = isPlayerInCameraCone(cam, player.x, player.y);
    if (cam.isDetecting) {
      detectedByAny = true;
    }
  });

  isPlayerDetected = detectedByAny;
  updateAlertUI(isPlayerDetected);
}

/**
 * Draw subtle red transparent vision cones clipped inside the room floor.
 * Brightens the cone if that camera currently detects the player.
 */
function drawCameraVisionCones(room) {
  const innerX = room.x + room.wallThickness;
  const innerY = room.y + room.wallThickness;
  const innerW = room.width - room.wallThickness * 2;
  const innerH = room.height - room.wallThickness * 2;

  ctx.save();
  ctx.beginPath();
  ctx.rect(innerX, innerY, innerW, innerH);
  ctx.clip();

  getActiveCameras().forEach((cam) => {
    if (cam.isHacked) {
      return;
    }

    const startAngle = cam.angle - cam.fov / 2;
    const endAngle = cam.angle + cam.fov / 2;

    // Brighter red glow when this camera detects the player, plus subtle radar scan sweep
    const detectPulse = cam.isDetecting ? 0.52 + 0.16 * Math.sin(visualEffects.time * 18) : 0.34;
    const innerAlpha = detectPulse;
    const midAlpha = cam.isDetecting ? 0.32 : 0.16;
    const outerAlpha = cam.isDetecting ? 0.11 : 0.03;

    const coneGradient = ctx.createRadialGradient(cam.x, cam.y, 6, cam.x, cam.y, cam.range);
    coneGradient.addColorStop(0, `rgba(255, 46, 76, ${innerAlpha})`);
    coneGradient.addColorStop(0.65, `rgba(255, 46, 76, ${midAlpha})`);
    coneGradient.addColorStop(1, `rgba(255, 46, 76, ${outerAlpha})`);

    ctx.fillStyle = coneGradient;
    ctx.beginPath();
    ctx.moveTo(cam.x, cam.y);
    ctx.arc(cam.x, cam.y, cam.range, startAngle, endAngle);
    ctx.closePath();
    ctx.fill();

    // Sweeping radar scanline ray and pulse arc inside the active camera vision cone
    const sweepAngle = cam.angle + Math.sin(visualEffects.time * 2.1 + cam.relX * 5) * (cam.fov * 0.44);
    ctx.strokeStyle = cam.isDetecting ? "rgba(255, 214, 222, 0.72)" : "rgba(255, 130, 152, 0.42)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cam.x, cam.y);
    ctx.lineTo(cam.x + Math.cos(sweepAngle) * cam.range, cam.y + Math.sin(sweepAngle) * cam.range);
    ctx.stroke();

    const scanRadius = 12 + ((visualEffects.time * 0.5 + cam.relY) % 1) * Math.max(18, cam.range - 14);
    ctx.strokeStyle = cam.isDetecting ? "rgba(255, 143, 163, 0.5)" : "rgba(255, 77, 109, 0.24)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cam.x, cam.y, scanRadius, startAngle, endAngle);
    ctx.stroke();

    // Thin edge lines to make the viewing direction clearly readable
    ctx.strokeStyle = cam.isDetecting
      ? `rgba(255, 110, 134, ${0.72 + 0.28 * Math.sin(visualEffects.time * 18)})`
      : "rgba(255, 77, 109, 0.38)";
    ctx.lineWidth = cam.isDetecting ? 2.1 : 1.25;
    ctx.beginPath();
    ctx.moveTo(cam.x, cam.y);
    ctx.lineTo(cam.x + Math.cos(startAngle) * cam.range, cam.y + Math.sin(startAngle) * cam.range);
    ctx.moveTo(cam.x, cam.y);
    ctx.lineTo(cam.x + Math.cos(endAngle) * cam.range, cam.y + Math.sin(endAngle) * cam.range);
    ctx.stroke();
  });

  ctx.restore();
}

/**
 * Draw a single futuristic dark-grey CCTV camera rotated toward its view angle.
 */
function drawCameraUnit(cam) {
  const drawAngle = typeof cam.displayAngle === "number" ? cam.displayAngle : cam.angle;
  ctx.save();
  ctx.translate(cam.x, cam.y);
  ctx.rotate(drawAngle);

  // Mounting joint / base plate behind the camera
  ctx.fillStyle = "#1b232e";
  ctx.strokeStyle = "#526277";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(-6, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Dark grey futuristic CCTV housing body (or emerald-tinted when hacked)
  ctx.shadowColor = cam.isHacked ? "rgba(0, 255, 157, 0.25)" : "rgba(0, 0, 0, 0.55)";
  ctx.shadowBlur = 6;
  ctx.fillStyle = cam.isHacked ? "#122923" : "#2b3544";
  traceRoundedRect(-8, -6.5, 19, 13, 3);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = cam.isHacked ? "#00ff9d" : cam.isDetecting ? "#ff4d6d" : "#6c7c93";
  ctx.lineWidth = cam.isDetecting ? 1.8 : 1.3;
  ctx.stroke();

  // Top metallic accent plate
  ctx.fillStyle = cam.isHacked ? "#1b3d33" : "#3c4a5e";
  ctx.fillRect(-5, -4, 10, 3);

  // Front lens barrel
  ctx.fillStyle = "#18202a";
  ctx.fillRect(10, -4.5, 5, 9);
  ctx.strokeStyle = cam.isHacked ? "#00ff9d" : "#5d6e84";
  ctx.lineWidth = 1;
  ctx.strokeRect(10, -4.5, 5, 9);

  // Camera lens: green/offline when hacked, glowing & blinking red when active
  if (cam.isHacked) {
    ctx.shadowColor = "rgba(0, 255, 157, 0.65)";
    ctx.shadowBlur = 7;
    ctx.fillStyle = "#0e3b2c";
    ctx.beginPath();
    ctx.arc(15, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#00ff9d";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Small steady green indicator light on top of the camera body
    ctx.shadowBlur = 7;
    ctx.fillStyle = "#00ff9d";
    ctx.beginPath();
    ctx.arc(-2, -3.5, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const lensPulse = cam.isDetecting
      ? 0.72 + 0.28 * Math.sin(visualEffects.time * 20)
      : 0.65 + 0.35 * Math.sin(visualEffects.time * 5 + cam.relX * 4);
    const ledOn = cam.isDetecting
      ? Math.sin(visualEffects.time * 20) > -0.2
      : Math.sin(visualEffects.time * 4.5 + cam.relY * 5) > -0.25;

    // Detection alert halo ring around camera when actively detecting player
    if (cam.isDetecting) {
      const alertRingR = 13 + ((visualEffects.time * 22) % 9);
      ctx.strokeStyle = `rgba(255, 77, 109, ${0.85 - ((alertRingR - 13) / 9) * 0.75})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(2, 0, alertRingR, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Glowing red camera lens
    ctx.shadowColor = `rgba(255, 46, 76, ${lensPulse})`;
    ctx.shadowBlur = cam.isDetecting ? 13 : 8 + 3 * lensPulse;
    ctx.fillStyle = cam.isDetecting ? "#ff4d6d" : "#ff2e4c";
    ctx.beginPath();
    ctx.arc(15, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Blinking red indicator LED on top of the camera body
    ctx.shadowBlur = ledOn ? 6 : 0;
    ctx.fillStyle = ledOn ? "#ff5c77" : "#4a1b24";
    ctx.beginPath();
    ctx.arc(-2, -3.5, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draw hacking link beam and target rings on the canvas.
 */
function drawHackingEffects() {
  if (hackingState.isHacking && hackingState.targetCamera) {
    const cam = hackingState.targetCamera;

    ctx.save();
    // Animated data-link beam between agent and target camera
    ctx.strokeStyle = "#00f0ff";
    ctx.lineWidth = 2.2;
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -hackingState.effectPhase * 12;
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(cam.x, cam.y);
    ctx.stroke();

    // Flowing data packet dot along the hacking beam
    const packetT = (visualEffects.time * 2.4) % 1;
    const packetX = player.x + (cam.x - player.x) * packetT;
    const packetY = player.y + (cam.y - player.y) * packetT;
    ctx.setLineDash([]);
    ctx.fillStyle = "#00ff9d";
    ctx.shadowColor = "rgba(0, 255, 157, 0.85)";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(packetX, packetY, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Rotating dashed target lock ring around camera
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(0, 240, 255, 0.55)";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(cam.x, cam.y, 25, hackingState.effectPhase * 0.4, hackingState.effectPhase * 0.4 + Math.PI * 2);
    ctx.stroke();

    // Circular progress arc around the camera being hacked
    ctx.setLineDash([]);
    ctx.strokeStyle = "#00ff9d";
    ctx.lineWidth = 2.8;
    ctx.shadowColor = "rgba(0, 255, 157, 0.75)";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(
      cam.x,
      cam.y,
      20,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * hackingState.progress
    );
    ctx.stroke();
    ctx.restore();
  } else if (hackingState.nearbyCamera) {
    const cam = hackingState.nearbyCamera;
    const pulseR = 18 + Math.sin(visualEffects.time * 5) * 1.6;

    ctx.save();
    ctx.strokeStyle = "rgba(0, 240, 255, 0.65)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.lineDashOffset = -visualEffects.time * 12;
    ctx.beginPath();
    ctx.arc(cam.x, cam.y, pulseR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Draw expanding hack completion / wrong-sequence burst rings
  visualEffects.hackBursts.forEach((burst) => {
    const progress = Math.min(1, burst.age / burst.duration);
    const alpha = Math.max(0, 1 - progress);
    const radius = 14 + progress * (burst.isSuccess ? 34 : 26);

    ctx.save();
    ctx.strokeStyle = burst.isSuccess
      ? `rgba(0, 255, 157, ${alpha * 0.9})`
      : `rgba(255, 77, 109, ${alpha * 0.95})`;
    ctx.lineWidth = burst.isSuccess ? 2.6 : 3;
    ctx.beginPath();
    ctx.arc(burst.x, burst.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });
}

/**
 * Draw each camera's unique ID label cleanly inside the room floor.
 */
function drawCameraLabel(cam) {
  const offsetX = cam.relX > 0.5 ? -18 : 18;
  const offsetY = cam.relY < 0.5 ? 20 : -20;

  ctx.save();
  ctx.font = '700 10px "Segoe UI", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = cam.isHacked ? "#00ff9d" : "#00f0ff";
  ctx.fillText(cam.id, cam.x + offsetX, cam.y + offsetY);
  ctx.restore();
}

/**
 * Render all security cameras and their ID labels inside the Training Room.
 */
function drawSecurityCameras() {
  getActiveCameras().forEach((cam) => {
    drawCameraUnit(cam);
    drawCameraLabel(cam);
  });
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
  const targetW = Math.floor(rect.width * dpr);
  const targetH = Math.floor(rect.height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  // Scale drawing operations so coordinates stay in CSS pixels
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  renderCanvas(rect.width, rect.height);
}

/**
 * Sync moving blockers' pixel positions and sizes to the Level 2 room.
 */
function syncBlockersToRoom(room) {
  const innerX = room.x + room.wallThickness;
  const innerY = room.y + room.wallThickness;
  const innerW = room.width - room.wallThickness * 2;
  const innerH = room.height - room.wallThickness * 2;
  const blockerSize = Math.max(24, Math.min(38, Math.min(innerW, innerH) * 0.08));

  movingBlockers.forEach((blocker) => {
    const startX = innerX + innerW * blocker.startRelX;
    const startY = innerY + innerH * blocker.startRelY;
    const endX = innerX + innerW * blocker.endRelX;
    const endY = innerY + innerH * blocker.endRelY;

    blocker.width = blockerSize;
    blocker.height = blockerSize;
    blocker.x = startX + (endX - startX) * blocker.progress;
    blocker.y = startY + (endY - startY) * blocker.progress;
  });
}

/**
 * Animate the 3 moving security blockers smoothly along their patrol paths
 * and manage collision warning banner timing.
 */
function updateMovingBlockers(deltaTime) {
  if (deltaTime <= 0) {
    return;
  }

  if (missionStats.blockerWarningTimer > 0) {
    missionStats.blockerWarningTimer = Math.max(0, missionStats.blockerWarningTimer - deltaTime);
    if (missionStats.blockerWarningTimer === 0 && !missionStats.level2Completed) {
      sequenceErrorBanner.classList.add("hidden");
      canvasFrame.classList.remove("detected");
      hudStatus.textContent = "SAFE";
      hudStatus.classList.remove("status-detected", "status-standby");
      hudStatus.classList.add("status-safe");
    }
  }

  movingBlockers.forEach((blocker) => {
    blocker.pulsePhase += deltaTime * 5;
    blocker.progress += blocker.direction * blocker.speed * deltaTime;

    if (blocker.progress >= 1) {
      blocker.progress = 1;
      blocker.direction = -1;
    } else if (blocker.progress <= 0) {
      blocker.progress = 0;
      blocker.direction = 1;
    }
  });
}

/**
 * Return the Level 2 EXIT goal zone inside the right wall bay.
 */
function getLevel2ExitZone(room) {
  const innerX = room.x + room.wallThickness;
  const innerY = room.y + room.wallThickness;
  const innerW = room.width - room.wallThickness * 2;
  const innerH = room.height - room.wallThickness * 2;
  const exitW = Math.max(28, innerW * 0.055);
  const exitH = Math.max(52, innerH * 0.22);

  return {
    x: innerX + innerW - exitW - 4,
    y: innerY + innerH / 2 - exitH / 2,
    width: exitW,
    height: exitH,
  };
}

/**
 * Draw the glowing Level 2 EXIT goal pad so the destination is unmistakable.
 */
function drawLevel2ExitZone(room) {
  const exit = getLevel2ExitZone(room);
  const pulse = 0.72 + 0.28 * Math.sin(visualEffects.time * 4.2);
  const arrowOffset = Math.sin(visualEffects.time * 5.5) * 2.2;

  ctx.save();
  ctx.shadowColor = `rgba(0, 255, 157, ${0.65 * pulse})`;
  ctx.shadowBlur = 12 + 6 * pulse;
  ctx.fillStyle = `rgba(0, 255, 157, ${0.12 + 0.08 * pulse})`;
  traceRoundedRect(exit.x, exit.y, exit.width, exit.height, 6);
  ctx.fill();

  ctx.strokeStyle = "#00ff9d";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#00ff9d";
  ctx.font = '800 10px "Segoe UI", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("GOAL", exit.x + exit.width / 2, exit.y + exit.height / 2 - 7);
  ctx.fillText(">>>", exit.x + exit.width / 2 + arrowOffset, exit.y + exit.height / 2 + 7);
  ctx.restore();
}

/**
 * Detect player collisions with Level 2 moving blockers and check EXIT goal reach.
 */
function checkLevel2Gameplay(room) {
  if (missionStats.level2Completed) {
    return;
  }

  const playerBox = {
    x: player.x - player.width * 0.5,
    y: player.y - player.height * 0.5,
    width: player.width,
    height: player.height,
  };

  // 1. Check collision against all 3 moving blockers
  for (const blocker of movingBlockers) {
    const blockerBox = {
      x: blocker.x - blocker.width / 2,
      y: blocker.y - blocker.height / 2,
      width: blocker.width,
      height: blocker.height,
    };

    if (rectsOverlap(playerBox, blockerBox)) {
      missionStats.mistakes += 1;
      keysPressed.clear();

      // Reset player safely to the entrance zone so they never get stuck
      player.relX = 0.11;
      player.relY = 0.5;
      player.facing = 1;
      syncPlayerToRoom(room);

      missionStats.blockerWarningTimer = 2.0;
      sequenceErrorText.textContent = "WARNING! BLOCKER HIT! RESET TO START";
      sequenceErrorBanner.classList.remove("hidden");
      canvasFrame.classList.add("detected");
      hudStatus.textContent = "COLLISION";
      hudStatus.classList.remove("status-safe", "status-standby");
      hudStatus.classList.add("status-detected");
      return;
    }
  }

  // 2. Check if the player reached the Level 2 EXIT zone safely
  const exitZone = getLevel2ExitZone(room);
  if (rectsOverlap(playerBox, exitZone)) {
    completeLevelTwo();
  }
}

/**
 * Draw visible movement paths and anchor nodes for Level 2 blockers.
 */
function drawBlockerPaths(room) {
  const innerX = room.x + room.wallThickness;
  const innerY = room.y + room.wallThickness;
  const innerW = room.width - room.wallThickness * 2;
  const innerH = room.height - room.wallThickness * 2;

  ctx.save();
  movingBlockers.forEach((blocker) => {
    const startX = innerX + innerW * blocker.startRelX;
    const startY = innerY + innerH * blocker.startRelY;
    const endX = innerX + innerW * blocker.endRelX;
    const endY = innerY + innerH * blocker.endRelY;

    // Visible dashed patrol track
    ctx.strokeStyle = "rgba(255, 123, 0, 0.45)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Glowing endpoint nodes
    ctx.setLineDash([]);
    ctx.fillStyle = "#ff8c42";
    ctx.beginPath();
    ctx.arc(startX, startY, 4, 0, Math.PI * 2);
    ctx.arc(endX, endY, 4, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

/**
 * Draw the 3 glowing red/orange security blockers in Level 2.
 */
function drawMovingBlockers() {
  movingBlockers.forEach((blocker) => {
    const { x, y, width, height, pulsePhase, id } = blocker;
    const halfW = width / 2;
    const halfH = height / 2;
    const glowIntensity = 10 + Math.sin(pulsePhase) * 4;

    ctx.save();
    ctx.shadowColor = "rgba(255, 77, 46, 0.85)";
    ctx.shadowBlur = glowIntensity;

    // Dark armored blocker body with glowing orange-red border
    ctx.fillStyle = "#261015";
    traceRoundedRect(x - halfW, y - halfH, width, height, 6);
    ctx.fill();

    ctx.strokeStyle = "#ff5a2f";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Inner glowing energy core
    ctx.shadowBlur = 6;
    ctx.fillStyle = "#ff8c42";
    const coreSize = width * 0.36;
    traceRoundedRect(x - coreSize / 2, y - coreSize / 2, coreSize, coreSize, 3);
    ctx.fill();

    // Center red core dot & ID tag
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ff2e4c";
    ctx.beginPath();
    ctx.arc(x, y, Math.max(2.5, width * 0.1), 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffb067";
    ctx.font = '700 9px "Segoe UI", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(id, x, y - halfH - 4);

    ctx.restore();
  });
}

/**
 * Sync Level 4 laser beam endpoints cleanly to the inner room boundaries.
 */
function syncLasersToRoom(room) {
  const innerX = room.x + room.wallThickness;
  const innerY = room.y + room.wallThickness;
  const innerW = room.width - room.wallThickness * 2;
  const innerH = room.height - room.wallThickness * 2;

  getActiveLasers().forEach((laser) => {
    laser.x1 = innerX + innerW * laser.startRelX;
    laser.y1 = innerY + innerH * laser.startRelY;
    laser.x2 = innerX + innerW * laser.endRelX;
    laser.y2 = innerY + innerH * laser.endRelY;
  });
}

/**
 * Draw start pad, exit pad, security consoles, and futuristic hazard details
 * for Level 4 and Level 5.
 */
function drawLevel4SecurityEnvironment(room) {
  const innerX = room.x + room.wallThickness;
  const innerY = room.y + room.wallThickness;
  const innerW = room.width - room.wallThickness * 2;
  const innerH = room.height - room.wallThickness * 2;
  const isFinalMission = currentLevel === 5;

  ctx.save();

  // 1. Visible starting pad near player spawn (left bay)
  const startPadW = Math.max(38, innerW * 0.068);
  const startPadH = Math.max(54, innerH * 0.22);
  const startPadX = innerX + 6;
  const startPadY = innerY + innerH / 2 - startPadH / 2;

  ctx.fillStyle = "rgba(0, 255, 157, 0.12)";
  ctx.strokeStyle = "#00ff9d";
  ctx.lineWidth = 1.8;
  traceRoundedRect(startPadX, startPadY, startPadW, startPadH, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#00ff9d";
  ctx.font = '800 9px "Segoe UI", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("START", startPadX + startPadW / 2, startPadY + startPadH - 12);

  // 2. Visible EXIT / FINAL goal pad on right side
  const exit = getLevel2ExitZone(room);
  const isFinalUnlocked = !isFinalMission || (sequenceState.isCompleted && level5Cameras.every((cam) => cam.isHacked));
  const exitColor = isFinalMission ? (isFinalUnlocked ? "#ffd166" : "#ff4d6d") : "#00f0ff";
  ctx.shadowColor = isFinalMission
    ? isFinalUnlocked
      ? "rgba(255, 209, 102, 0.75)"
      : "rgba(255, 77, 109, 0.5)"
    : "rgba(0, 240, 255, 0.65)";
  ctx.shadowBlur = 12;
  ctx.fillStyle = isFinalMission
    ? isFinalUnlocked
      ? "rgba(255, 209, 102, 0.2)"
      : "rgba(255, 77, 109, 0.14)"
    : "rgba(0, 240, 255, 0.16)";
  traceRoundedRect(exit.x, exit.y, exit.width, exit.height, 6);
  ctx.fill();

  ctx.strokeStyle = exitColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.fillStyle = exitColor;
  ctx.font = '800 9px "Segoe UI", sans-serif';
  if (isFinalMission) {
    ctx.fillText(isFinalUnlocked ? "FINAL" : "LOCKED", exit.x + exit.width / 2, exit.y + exit.height / 2 - 7);
    ctx.fillText("EXIT", exit.x + exit.width / 2, exit.y + exit.height / 2 + 7);
  } else {
    ctx.fillText("EXIT", exit.x + exit.width / 2, exit.y + exit.height / 2 - 7);
    ctx.fillText(">>>", exit.x + exit.width / 2, exit.y + exit.height / 2 + 7);
  }

  // 3. Futuristic wall-mounted security control panels
  const panels = isFinalMission
    ? [
        { x: innerX + innerW * 0.25, y: innerY + 6, w: 60, h: 14, label: "VAULT-A" },
        { x: innerX + innerW * 0.36, y: innerY + innerH - 20, w: 66, h: 14, label: "CORE-CTL" },
        { x: innerX + innerW * 0.62, y: innerY + innerH - 20, w: 60, h: 14, label: "VAULT-B" },
      ]
    : [
        { x: innerX + innerW * 0.06, y: innerY + 6, w: 54, h: 14, label: "SEC-A" },
        { x: innerX + innerW * 0.34, y: innerY + innerH - 20, w: 62, h: 14, label: "GRID-CTL" },
        { x: innerX + innerW * 0.84, y: innerY + innerH - 20, w: 54, h: 14, label: "SEC-B" },
      ];

  panels.forEach((panel) => {
    ctx.fillStyle = "#0d1b2e";
    ctx.strokeStyle = isFinalMission ? "#ffd166" : "#38bdf8";
    ctx.lineWidth = 1.25;
    traceRoundedRect(panel.x, panel.y, panel.w, panel.h, 3);
    ctx.fill();
    ctx.stroke();

    // Small status LEDs on each control panel
    ctx.fillStyle = "#ff4d6d";
    ctx.fillRect(panel.x + 5, panel.y + 4, 4, 4);
    ctx.fillStyle = "#00ff9d";
    ctx.fillRect(panel.x + 12, panel.y + 4, 4, 4);

    ctx.fillStyle = isFinalMission ? "#fde68a" : "#93c5fd";
    ctx.font = '700 8px "Segoe UI", sans-serif';
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(panel.label, panel.x + 20, panel.y + panel.h / 2 + 0.5);
  });

  // 4. Subtle hazard stripe strip along floor center corridor
  ctx.fillStyle = isFinalMission ? "rgba(255, 209, 102, 0.16)" : "rgba(255, 77, 109, 0.14)";
  const stripeW = 14;
  for (let sx = innerX + innerW * 0.36; sx < innerX + innerW * 0.48; sx += stripeW * 1.8) {
    ctx.fillRect(sx, innerY + innerH * 0.49, stripeW, 4);
  }

  ctx.restore();
}

/**
 * Advance timed laser ON/OFF/warning states and clear expired contact warnings.
 */
function updateLevel4Lasers(deltaTime) {
  if ((currentLevel === 4 || currentLevel === 5) && missionStats.laserWarningTimer > 0 && deltaTime > 0) {
    missionStats.laserWarningTimer = Math.max(0, missionStats.laserWarningTimer - deltaTime);
    const runDone =
      currentLevel === 4 ? missionStats.level4ActiveRunCompleted : missionStats.level5ActiveRunCompleted;
    if (missionStats.laserWarningTimer === 0 && !runDone) {
      sequenceErrorBanner.classList.add("hidden");
      if (currentLevel === 4 || !isPlayerDetected) {
        canvasFrame.classList.remove("detected");
        hudStatus.textContent = "SAFE";
        hudStatus.classList.remove("status-detected", "status-standby");
        hudStatus.classList.add("status-safe");
      }
      if (currentLevel === 5 && sequenceState.isCompleted) {
        hackSuccessText.textContent = "ALL 6 CAMERAS HACKED! FINAL EXIT UNLOCKED!";
        hackSuccessBanner.classList.remove("hidden");
      }
    }
  }

  getActiveLasers().forEach((laser) => {
    if (laser.mode !== "timed") {
      laser.state = "active";
      laser.isActive = true;
      laser.transitionFactor = 1;
      laser.offFade = 0;
      return;
    }

    const totalCycle = laser.onDuration + laser.offDuration;
    if (deltaTime > 0) {
      laser.timer = (laser.timer + deltaTime) % totalCycle;
    }

    const cyclePos = ((laser.timer % totalCycle) + totalCycle) % totalCycle;
    if (cyclePos < laser.onDuration) {
      laser.state = "active";
      laser.isActive = true;
      laser.transitionFactor = Math.min(1, 0.45 + (cyclePos / 0.16) * 0.55);
      laser.offFade = 0;
    } else if (cyclePos >= totalCycle - laser.warningDuration) {
      laser.state = "warning";
      laser.isActive = false;
      laser.transitionFactor = 0;
      laser.offFade = 0;
    } else {
      laser.state = "inactive";
      laser.isActive = false;
      laser.transitionFactor = 0;
      const elapsedOff = cyclePos - laser.onDuration;
      laser.offFade = elapsedOff < 0.2 ? Math.max(0, 1 - elapsedOff / 0.2) : 0;
    }
  });
}

/**
 * Shared active laser collision helper for Level 4 and Level 5.
 * Resets player to start without restarting the level or erasing hacked cameras.
 */
function checkActiveLaserHit(room, playerBox, resetRelX, resetRelY) {
  if (playerHealth.isGameOver || playerHealth.hitCooldownTimer > 0) {
    return false;
  }

  const beamHalfWidth = 3;
  for (const laser of getActiveLasers()) {
    if (!laser.isActive) {
      continue;
    }

    const laserBox = {
      x: Math.min(laser.x1, laser.x2) - beamHalfWidth,
      y: Math.min(laser.y1, laser.y2) - beamHalfWidth,
      width: Math.abs(laser.x2 - laser.x1) + beamHalfWidth * 2,
      height: Math.abs(laser.y2 - laser.y1) + beamHalfWidth * 2,
    };

    if (rectsOverlap(playerBox, laserBox)) {
      missionStats.mistakes += 1;
      keysPressed.clear();
      cancelHacking();

      player.relX = resetRelX;
      player.relY = resetRelY;
      player.facing = 1;
      syncPlayerToRoom(room);

      missionStats.laserWarningTimer = 2.0;
      hackSuccessBanner.classList.add("hidden");
      sequenceErrorText.textContent = "LASER DETECTED!";
      sequenceErrorBanner.classList.remove("hidden");
      canvasFrame.classList.add("detected");
      hudStatus.textContent = "DETECTED";
      hudStatus.classList.remove("status-safe", "status-standby");
      hudStatus.classList.add("status-detected");
      playLaserCollisionSound();

      losePlayerLife("You hit an active security laser and ran out of lives.", LASER_HIT_PENALTY, 0.14);
      return true;
    }
  }

  return false;
}

/**
 * Detect collisions with active Level 4 lasers and check EXIT goal reach.
 */
function checkLevel4Gameplay(room) {
  if (missionStats.level4ActiveRunCompleted) {
    return;
  }

  const playerBox = {
    x: player.x - player.width * 0.5,
    y: player.y - player.height * 0.5,
    width: player.width,
    height: player.height,
  };

  if (checkActiveLaserHit(room, playerBox, 0.11, 0.5)) {
    return;
  }

  const exitZone = getLevel2ExitZone(room);
  if (rectsOverlap(playerBox, exitZone)) {
    completeLevelFour();
  }
}

/**
 * Detect collisions with active Level 5 lasers and enforce Final Exit unlock gate.
 */
function checkLevel5Gameplay(room) {
  if (missionStats.level5ActiveRunCompleted) {
    return;
  }

  const playerBox = {
    x: player.x - player.width * 0.5,
    y: player.y - player.height * 0.5,
    width: player.width,
    height: player.height,
  };

  if (checkActiveLaserHit(room, playerBox, 0.08, 0.5)) {
    return;
  }

  const exitZone = getLevel2ExitZone(room);
  if (rectsOverlap(playerBox, exitZone)) {
    const allCamerasHacked = sequenceState.isCompleted && level5Cameras.every((cam) => cam.isHacked);
    if (allCamerasHacked) {
      completeLevelFive();
    } else if (missionStats.laserWarningTimer <= 0) {
      sequenceState.errorTimer = 1.6;
      sequenceErrorText.textContent = "FINAL EXIT LOCKED! HACK ALL 6 CAMERAS";
      sequenceErrorBanner.classList.remove("hidden");
    }
  }
}

/**
 * Draw active, warning, and inactive Level 4 laser beams with distinct visuals.
 */
function drawLevel4Lasers() {
  getActiveLasers().forEach((laser) => {
    const { x1, y1, x2, y2, id, orientation, state, timer } = laser;
    const isActive = state === "active";
    const isWarning = state === "warning";
    const ramp = typeof laser.transitionFactor === "number" ? laser.transitionFactor : 1;
    const offFade = laser.offFade || 0;

    ctx.save();
    ctx.lineCap = "round";

    if (isActive) {
      // Active laser: pulsing energetic red glow + bright beam + hot core
      const energyPulse = 0.86 + 0.14 * Math.sin(visualEffects.time * 16 + (laser.phaseOffset || 0));
      ctx.shadowColor = `rgba(255, 46, 76, ${0.88 * energyPulse})`;
      ctx.shadowBlur = 14 * energyPulse * ramp;
      ctx.strokeStyle = `rgba(255, 46, 76, ${0.4 * energyPulse * ramp})`;
      ctx.lineWidth = (7 + 2 * energyPulse) * ramp;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.shadowBlur = 8;
      ctx.strokeStyle = "#ff2e4c";
      ctx.lineWidth = 3.2 * ramp;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#ffd6de";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Traveling plasma spark glint along active laser beam
      const sparkT = (visualEffects.time * 1.9 + (laser.phaseOffset || 0)) % 1;
      const sparkX = x1 + (x2 - x1) * sparkT;
      const sparkY = y1 + (y2 - y1) * sparkT;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(sparkX, sparkY, 2.1 * ramp, 0, Math.PI * 2);
      ctx.fill();
    } else if (isWarning) {
      // Warning state before firing: bright flashing amber dashed sightline + emitter flare
      const pulseAlpha = 0.55 + Math.sin(timer * 24) * 0.4;
      ctx.shadowColor = `rgba(255, 184, 0, ${pulseAlpha})`;
      ctx.shadowBlur = 11;
      ctx.strokeStyle = `rgba(255, 196, 46, ${pulseAlpha})`;
      ctx.lineWidth = 2.8;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -visualEffects.time * 24;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.shadowBlur = 0;
    } else {
      // Smooth dissipate glow right after turning OFF while laser is safe/inactive
      if (offFade > 0) {
        ctx.strokeStyle = `rgba(255, 77, 109, ${offFade * 0.42})`;
        ctx.lineWidth = 3.2 * offFade;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      // Inactive laser: faint grey dashed emitter guide line
      ctx.strokeStyle = "rgba(148, 163, 184, 0.24)";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Laser emitters at both ends reflect active / warning / inactive state
    const emitterColor = isActive ? "#ff2e4c" : isWarning ? "#ffb800" : "#475569";
    [
      { ex: x1, ey: y1 },
      { ex: x2, ey: y2 },
    ].forEach(({ ex, ey }) => {
      ctx.fillStyle = "#1b232e";
      ctx.strokeStyle = isWarning ? "#ffb800" : "#6c7c93";
      ctx.lineWidth = 1.3;
      traceRoundedRect(ex - 6, ey - 6, 12, 12, 3);
      ctx.fill();
      ctx.stroke();

      if (isActive || isWarning) {
        ctx.shadowColor = emitterColor;
        ctx.shadowBlur = 7;
      }
      ctx.fillStyle = emitterColor;
      ctx.beginPath();
      ctx.arc(ex, ey, 3, 0, Math.PI * 2);
      ctx.fill();
      if (isWarning) {
        const warnHaloR = 6 + ((visualEffects.time * 16) % 5);
        ctx.shadowBlur = 0;
        ctx.strokeStyle = `rgba(255, 184, 0, ${0.75 - ((warnHaloR - 6) / 5) * 0.65})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(ex, ey, warnHaloR, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    });

    // Small laser ID + state label near the beam midpoint
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;
    const labelText = isWarning ? `${id} WARN` : isActive ? id : `${id} OFF`;
    ctx.fillStyle = isActive ? "#ff8fa3" : isWarning ? "#ffd166" : "#94a3b8";
    ctx.font = '700 8px "Segoe UI", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (orientation === "vertical") {
      ctx.fillText(labelText, midX + 24, midY);
    } else {
      ctx.fillText(labelText, midX, midY - 11);
    }

    ctx.restore();
  });
}

/**
 * Configure the HUD and mission clue bar for the active level (1 to 4).
 */
function configureLevelHUD() {
  if (currentLevel === 2) {
    hudLevel.textContent = "Level 02: Moving Blockers";
    hudStatActive.classList.add("hidden");
    hudStatHacked.classList.add("hidden");
    hudStatSequence.classList.add("hidden");
    hudStatBlockers.classList.remove("hidden");
    if (hudStatLasers) {
      hudStatLasers.classList.add("hidden");
    }

    clueLabel.classList.add("hidden");
    clueSequenceContainer.classList.add("hidden");
    level2MissionInfo.classList.remove("hidden");
    if (level3MissionInfo) {
      level3MissionInfo.classList.add("hidden");
    }
    if (level4MissionInfo) {
      level4MissionInfo.classList.add("hidden");
    }
    if (level5MissionInfo) {
      level5MissionInfo.classList.add("hidden");
    }

    hudObjectives.textContent = missionStats.level2Completed ? "Exit Reached" : "Reach EXIT";
    hudStatus.textContent = missionStats.level2Completed ? "COMPLETED" : "SAFE";
    hudStatus.classList.remove("status-detected", "status-standby");
    hudStatus.classList.add("status-safe");
  } else if (currentLevel === 3) {
    hudLevel.textContent = "Level 03: Multiple Cameras";
    hudStatActive.classList.remove("hidden");
    hudStatHacked.classList.remove("hidden");
    hudStatSequence.classList.remove("hidden");
    hudStatBlockers.classList.add("hidden");
    if (hudStatLasers) {
      hudStatLasers.classList.add("hidden");
    }

    clueLabel.classList.remove("hidden");
    clueSequenceContainer.classList.remove("hidden");
    level2MissionInfo.classList.add("hidden");
    if (level3MissionInfo) {
      level3MissionInfo.classList.remove("hidden");
    }
    if (level4MissionInfo) {
      level4MissionInfo.classList.add("hidden");
    }
    if (level5MissionInfo) {
      level5MissionInfo.classList.add("hidden");
    }
  } else if (currentLevel === 4) {
    hudLevel.textContent = "Level 04: Laser Security";
    hudStatActive.classList.add("hidden");
    hudStatHacked.classList.add("hidden");
    hudStatSequence.classList.add("hidden");
    hudStatBlockers.classList.add("hidden");
    if (hudStatLasers) {
      hudStatLasers.classList.remove("hidden");
    }
    if (hudLasers) {
      hudLasers.textContent = String(level4Lasers.length);
    }

    clueLabel.classList.add("hidden");
    clueSequenceContainer.classList.add("hidden");
    level2MissionInfo.classList.add("hidden");
    if (level3MissionInfo) {
      level3MissionInfo.classList.add("hidden");
    }
    if (level4MissionInfo) {
      level4MissionInfo.classList.remove("hidden");
    }
    if (level5MissionInfo) {
      level5MissionInfo.classList.add("hidden");
    }

    hudObjectives.textContent = "Navigate Safely";
    hudStatus.textContent = "SAFE";
    hudStatus.classList.remove("status-detected", "status-standby");
    hudStatus.classList.add("status-safe");
  } else if (currentLevel === 5) {
    hudLevel.textContent = "Level 05: Final Mission";
    hudStatActive.classList.remove("hidden");
    hudStatHacked.classList.remove("hidden");
    hudStatSequence.classList.remove("hidden");
    hudStatBlockers.classList.add("hidden");
    if (hudStatLasers) {
      hudStatLasers.classList.remove("hidden");
    }
    if (hudLasers) {
      hudLasers.textContent = String(level5Lasers.length);
    }

    clueLabel.classList.remove("hidden");
    clueSequenceContainer.classList.remove("hidden");
    level2MissionInfo.classList.add("hidden");
    if (level3MissionInfo) {
      level3MissionInfo.classList.add("hidden");
    }
    if (level4MissionInfo) {
      level4MissionInfo.classList.add("hidden");
    }
    if (level5MissionInfo) {
      level5MissionInfo.classList.remove("hidden");
    }

    hudStatus.textContent = "SAFE";
    hudStatus.classList.remove("status-detected", "status-standby");
    hudStatus.classList.add("status-safe");
  } else {
    hudLevel.textContent = "Level 01: Training Room";
    hudStatActive.classList.remove("hidden");
    hudStatHacked.classList.remove("hidden");
    hudStatSequence.classList.remove("hidden");
    hudStatBlockers.classList.add("hidden");
    if (hudStatLasers) {
      hudStatLasers.classList.add("hidden");
    }

    clueLabel.classList.remove("hidden");
    clueSequenceContainer.classList.remove("hidden");
    level2MissionInfo.classList.add("hidden");
    if (level3MissionInfo) {
      level3MissionInfo.classList.add("hidden");
    }
    if (level4MissionInfo) {
      level4MissionInfo.classList.add("hidden");
    }
    if (level5MissionInfo) {
      level5MissionInfo.classList.add("hidden");
    }
  }
}

/**
 * Draw a soft pulsing crimson room vignette whenever cameras actively detect the player.
 */
function drawDetectionOverlay(room) {
  if (!levelHasCameras() || !detectionState.isDetected || !isPlayerDetected) {
    return;
  }
  const urgency = 1 - Math.max(0, Math.min(1, detectionState.escapeRemaining / DETECTION_ESCAPE_SECONDS));
  const pulse = 0.55 + 0.45 * Math.sin(visualEffects.time * (10 + urgency * 12));
  const edgeAlpha = (0.1 + urgency * 0.14) * pulse;

  ctx.save();
  ctx.strokeStyle = `rgba(255, 46, 76, ${edgeAlpha * 2.2})`;
  ctx.lineWidth = 10;
  ctx.strokeRect(
    room.x + room.wallThickness + 5,
    room.y + room.wallThickness + 5,
    room.width - room.wallThickness * 2 - 10,
    room.height - room.wallThickness * 2 - 10
  );
  ctx.restore();
}

/**
 * Render the active 2D security room (Levels 1-5) on the HTML5 Canvas.
 */
function renderCanvas(width, height) {
  if (width <= 0 || height <= 0) {
    return;
  }

  ctx.clearRect(0, 0, width, height);

  // Outer void backdrop
  ctx.fillStyle = "#03060c";
  ctx.fillRect(0, 0, width, height);

  // Apply lightweight visual-only camera shake when losing a life
  const shakeActive = visualEffects.screenShakeTimer > 0;
  ctx.save();
  if (shakeActive) {
    const shakeMag = (visualEffects.screenShakeTimer / 0.3) * 4.5;
    const shakeX = Math.sin(visualEffects.time * 95) * shakeMag;
    const shakeY = Math.cos(visualEffects.time * 80) * shakeMag * 0.7;
    ctx.translate(shakeX, shakeY);
  }

  const room = getRoomBounds(width, height);
  drawFloorGrid(room);

  if (currentLevel === 2) {
    syncBlockersToRoom(room);
    syncPlayerToRoom(room);
    drawBlockerPaths(room);
    drawLevel2ExitZone(room);
    drawRoomWalls(room);
    drawPlayer(room);
    drawMovingBlockers();
    ctx.restore();
    return;
  }

  if (currentLevel === 4) {
    syncLasersToRoom(room);
    syncPlayerToRoom(room);
    hackPrompt.classList.add("hidden");
    drawLevel4SecurityEnvironment(room);
    drawRoomWalls(room);
    drawLevel4Lasers();
    drawPlayer(room);
    ctx.restore();
    return;
  }

  if (currentLevel === 5) {
    syncCamerasToRoom(room);
    syncLasersToRoom(room);
    syncPlayerToRoom(room);
    updateNearbyHackPrompt();
    updateCameraDetection();

    drawLevel4SecurityEnvironment(room);
    drawCameraVisionCones(room);
    drawRoomWalls(room);
    drawLevel4Lasers();
    drawPlayer(room);
    drawSecurityCameras();
    drawHackingEffects();
    drawDetectionOverlay(room);
    ctx.restore();
    return;
  }

  syncCamerasToRoom(room);
  syncPlayerToRoom(room);
  if (currentLevel === 1 || currentLevel === 3) {
    updateNearbyHackPrompt();
  } else {
    hackPrompt.classList.add("hidden");
  }
  updateCameraDetection();

  drawCameraVisionCones(room);
  drawRoomWalls(room);
  drawPlayer(room);
  drawSecurityCameras();
  if (currentLevel === 1 || currentLevel === 3) {
    drawHackingEffects();
  }
  drawDetectionOverlay(room);
  ctx.restore();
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
 * Main game loop powered by requestAnimationFrame.
 */
function gameLoop(timestamp) {
  if (!isGameScreenActive) {
    animationFrameId = null;
    return;
  }

  const deltaTime = lastFrameTime ? Math.min((timestamp - lastFrameTime) / 1000, 0.05) : 0;
  lastFrameTime = timestamp;

  const target = canvasFrame || canvas;
  const rect = target.getBoundingClientRect();

  if (rect.width > 0 && rect.height > 0) {
    const levelDone =
      playerHealth.isGameOver ||
      missionStats.isTimeUp ||
      (currentLevel === 1 || currentLevel === 3
        ? sequenceState.isCompleted
        : currentLevel === 2
          ? missionStats.level2Completed
          : currentLevel === 4
            ? missionStats.level4ActiveRunCompleted
            : currentLevel === 5
              ? missionStats.level5ActiveRunCompleted
              : false);

    if (!levelDone && !missionStats.isPaused) {
      if (updateLevelTimer(deltaTime)) {
        animationFrameId = window.requestAnimationFrame(gameLoop);
        return;
      }
      if (playerHealth.hitCooldownTimer > 0 && deltaTime > 0) {
        playerHealth.hitCooldownTimer = Math.max(0, playerHealth.hitCooldownTimer - deltaTime);
      }
      updateVisualEffects(deltaTime);
      updatePlayer(deltaTime, rect.width, rect.height);
      const room = getRoomBounds(rect.width, rect.height);
      if (currentLevel === 2) {
        updateMovingBlockers(deltaTime);
        syncBlockersToRoom(room);
        syncPlayerToRoom(room);
        checkLevel2Gameplay(room);
      } else if (currentLevel === 4) {
        updateLevel4Lasers(deltaTime);
        syncLasersToRoom(room);
        syncPlayerToRoom(room);
        checkLevel4Gameplay(room);
      } else if (currentLevel === 5) {
        updateLevel4Lasers(deltaTime);
        updateHacking(deltaTime);
        syncCamerasToRoom(room);
        syncLasersToRoom(room);
        syncPlayerToRoom(room);
        updateCameraEscapeSystem(deltaTime, room);
        checkLevel5Gameplay(room);
      } else if (currentLevel === 1 || currentLevel === 3) {
        updateHacking(deltaTime);
        syncCamerasToRoom(room);
        syncPlayerToRoom(room);
        updateCameraEscapeSystem(deltaTime, room);
      }
      if (currentLevel === 2 || currentLevel === 4) {
        updateCameraEscapeSystem(deltaTime, room);
      }
    }
    renderCanvas(rect.width, rect.height);
  }

  animationFrameId = window.requestAnimationFrame(gameLoop);
}

/**
 * Start the requestAnimationFrame game loop when entering the game area.
 */
function startGameLoop() {
  isGameScreenActive = true;
  if (animationFrameId === null) {
    lastFrameTime = 0;
    animationFrameId = window.requestAnimationFrame(gameLoop);
  }
}

/**
 * Stop the game loop and clear held keys when leaving the game area.
 */
function stopGameLoop() {
  isGameScreenActive = false;
  keysPressed.clear();
  cancelHacking();
  hackingState.nearbyCamera = null;
  hackingState.successTimer = 0;
  sequenceState.errorTimer = 0;
  detectionState.isDetected = false;
  detectionState.escapeRemaining = DETECTION_ESCAPE_SECONDS;
  detectionState.escapedMessageTimer = 0;
  detectionState.caughtMessageTimer = 0;
  playerHealth.hitCooldownTimer = 0;
  missionStats.blockerWarningTimer = 0;
  missionStats.laserWarningTimer = 0;
  missionStats.timeWarningTimer = 0;
  missionStats.isPaused = false;
  if (pauseOverlay) {
    pauseOverlay.classList.add("hidden");
  }
  if (pauseBtn) {
    pauseBtn.textContent = "Pause";
  }
  if (timeWarningBanner) {
    timeWarningBanner.classList.add("hidden");
    timeWarningBanner.classList.remove("critical");
  }
  if (hudEscapeStat) {
    hudEscapeStat.classList.add("hidden");
  }
  if (hudLivesStat) {
    hudLivesStat.classList.remove("life-lost");
  }
  hackPrompt.classList.add("hidden");
  hackSuccessBanner.classList.add("hidden");
  sequenceErrorBanner.classList.add("hidden");
  isPlayerDetected = false;
  visualEffects.hitFlashTimer = 0;
  visualEffects.screenShakeTimer = 0;
  visualEffects.hackErrorFlashTimer = 0;
  visualEffects.hackBursts.length = 0;
  visualEffects.playerTrail.length = 0;
  if (canvasFrame) {
    canvasFrame.classList.remove("screen-shake");
  }
  [...securityCameras, ...level3Cameras, ...level5Cameras].forEach((cam) => {
    cam.isDetecting = false;
    cam.displayAngle = cam.angle;
  });
  updateAlertUI(false);
  if (animationFrameId !== null) {
    window.cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  lastFrameTime = 0;
}

/**
 * Reset the player, cameras, blockers, and HUD state for the selected level.
 */
function resetLevelState(levelNumber = 1) {
  currentLevel = levelNumber;
  player.relX = levelNumber === 5 ? 0.08 : 0.11;
  player.relY = 0.5;
  player.facing = 1;
  player.isMoving = false;
  player.walkPhase = 0;
  visualEffects.hitFlashTimer = 0;
  visualEffects.screenShakeTimer = 0;
  visualEffects.hackErrorFlashTimer = 0;
  visualEffects.hackBursts.length = 0;
  visualEffects.playerTrail.length = 0;
  visualEffects.trailTimer = 0;
  if (canvasFrame) {
    canvasFrame.classList.remove("screen-shake");
  }
  isPlayerDetected = false;
  cancelHacking();
  hackingState.nearbyCamera = null;
  hackingState.successTimer = 0;
  sequenceState.currentIndex = 0;
  sequenceState.isCompleted = false;
  sequenceState.errorTimer = 0;
  missionStats.elapsedSeconds = 0;
  missionStats.timeRemaining = getLevelTimeLimit(levelNumber);
  missionStats.warn30Shown = false;
  missionStats.warn10Shown = false;
  missionStats.timeWarningTimer = 0;
  missionStats.isPaused = false;
  missionStats.isTimeUp = false;
  missionStats.mistakes = 0;
  missionStats.score = 0;
  missionStats.hackPointsEarned = 0;
  if (pauseOverlay) {
    pauseOverlay.classList.add("hidden");
  }
  if (pauseBtn) {
    pauseBtn.textContent = "Pause";
  }
  if (timeWarningBanner) {
    timeWarningBanner.classList.add("hidden");
    timeWarningBanner.classList.remove("critical");
  }
  missionStats.level2Completed = false;
  missionStats.level4ActiveRunCompleted = false;
  missionStats.level5ActiveRunCompleted = false;
  missionStats.blockerWarningTimer = 0;
  missionStats.laserWarningTimer = 0;
  detectionState.isDetected = false;
  detectionState.escapeRemaining = DETECTION_ESCAPE_SECONDS;
  detectionState.escapedMessageTimer = 0;
  detectionState.caughtMessageTimer = 0;
  playerHealth.lives = MAX_LIVES;
  playerHealth.hitCooldownTimer = 0;
  playerHealth.isGameOver = false;
  if (hudEscapeStat) {
    hudEscapeStat.classList.add("hidden");
  }
  if (hudLivesStat) {
    hudLivesStat.classList.remove("life-lost");
  }
  hackPrompt.classList.add("hidden");
  hackSuccessBanner.classList.add("hidden");
  hackSuccessText.textContent = "CAMERA HACKED SUCCESSFULLY";
  sequenceErrorText.textContent = "WRONG SEQUENCE! TRY AGAIN";
  sequenceErrorBanner.classList.add("hidden");
  [...securityCameras, ...level3Cameras, ...level5Cameras].forEach((cam) => {
    cam.isDetecting = false;
    cam.isHacked = false;
    cam.displayAngle = cam.angle;
  });

  // Reset Level 2 blocker positions cleanly
  movingBlockers[0].progress = 0.1;
  movingBlockers[0].direction = 1;
  movingBlockers[1].progress = 0.5;
  movingBlockers[1].direction = -1;
  movingBlockers[2].progress = 0.85;
  movingBlockers[2].direction = -1;

  // Reset Level 4 & Level 5 timed lasers cleanly
  [...level4Lasers, ...level5Lasers].forEach((laser) => {
    laser.timer = laser.phaseOffset || 0;
  });
  updateLevel4Lasers(0);

  updateLivesHUD(false);
  updateTimerHUD();
  updateScoreHUD();
  updateCameraCountsHUD();
  updateSequenceHUD();
  updateAlertUI(false);
  configureLevelHUD();
}

/**
 * Start Level 1 or Level 2 and display the Canvas game screen.
 */
function startLevel(levelNumber) {
  resetLevelState(levelNumber);
  navigationHistory.length = 0;
  navigationHistory.push("title-screen", "level-select-screen", "game-screen");
  showScreen("game-screen");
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

  if (screenId === "level-select-screen") {
    updateLevelSelectionUI();
  } else if (screenId === "exit-screen") {
    resetExitScreen();
  }

  // Start or stop the game loop and background music depending on whether the game area is visible
  if (screenId === "game-screen") {
    resizeCanvas();
    window.requestAnimationFrame(resizeCanvas);
    startGameLoop();
    syncBackgroundMusic();
    canvas.focus({ preventScroll: true });
  } else {
    stopGameLoop();
    syncBackgroundMusic();
  }
}

/**
 * Navigate forward to a new screen and record it in history.
 */
function navigateTo(screenId) {
  if (
    (screenId === "victory-screen" || screenId === "game-over-screen") &&
    navigationHistory[navigationHistory.length - 1] === "game-screen"
  ) {
    navigationHistory.pop();
  }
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
    startLevel(1);
  } else if (card.dataset.level === "2" && missionStats.level2Unlocked) {
    startLevel(2);
  } else if (card.dataset.level === "3" && missionStats.level3Unlocked) {
    startLevel(3);
  } else if (card.dataset.level === "4" && missionStats.level4Unlocked) {
    startLevel(4);
  } else if (card.dataset.level === "5" && missionStats.level5Unlocked) {
    startLevel(5);
  }
}

/**
 * Replay the currently finished level cleanly from the Victory screen.
 */
function handleReplayCurrentLevel() {
  startLevel(currentLevel);
}

/**
 * Advance to the next unlocked level from the Victory screen.
 */
function handleNextLevel() {
  if (currentLevel === 1 && missionStats.level2Unlocked) {
    startLevel(2);
  } else if (currentLevel === 2 && missionStats.level3Unlocked) {
    startLevel(3);
  } else if (currentLevel === 3 && missionStats.level4Unlocked) {
    startLevel(4);
  } else if (currentLevel === 4 && missionStats.level5Unlocked) {
    startLevel(5);
  }
}

/**
 * Restart the full mission run from Level 1 after completing Level 5 without erasing saved scores.
 */
function handlePlayAgain() {
  startLevel(1);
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
 * Track keyboard controls for movement, E-key camera hacking, and ESC cancel/back.
 */
function handleKeyDown(event) {
  if (!audioEngine.hasUserInteracted || (audioEngine.ctx && audioEngine.ctx.state === "suspended")) {
    unlockAudioFromGesture();
  }
  const key = (event.key || "").toLowerCase();
  const code = (event.code || "").toLowerCase();

  if (key === "escape" || code === "escape") {
    if (isGameScreenActive && hackingState.isHacking) {
      event.preventDefault();
      cancelHacking();
      return;
    }
    if (isGameScreenActive && missionStats.isPaused) {
      event.preventDefault();
      if (!event.repeat) {
        setGamePaused(false);
      }
      return;
    }
    if (!event.repeat) {
      navigateBack();
    }
    return;
  }

  if (isGameScreenActive && (key === "p" || code === "keyp")) {
    event.preventDefault();
    if (!event.repeat) {
      togglePause();
    }
    return;
  }

  if (missionStats.isPaused) {
    return;
  }

  if (
    isGameScreenActive &&
    (currentLevel === 1 || currentLevel === 3 || currentLevel === 5) &&
    (key === "e" || code === "keye")
  ) {
    event.preventDefault();
    if (event.repeat || hackingState.isHacking) {
      return;
    }

    const nearbyCam = getNearbyHackableCamera();
    if (nearbyCam) {
      startHacking(nearbyCam);
    }
    return;
  }

  const movementTokens = [
    "w",
    "a",
    "s",
    "d",
    "keyw",
    "keya",
    "keys",
    "keyd",
    "arrowup",
    "arrowdown",
    "arrowleft",
    "arrowright",
  ];

  if (isGameScreenActive && (movementTokens.includes(key) || movementTokens.includes(code))) {
    event.preventDefault();
    if (key) {
      keysPressed.add(key);
    }
    if (code) {
      keysPressed.add(code);
    }
  }
}

/**
 * Release movement keys when the user lets go of a key.
 */
function handleKeyUp(event) {
  if (event.key) {
    keysPressed.delete(event.key.toLowerCase());
  }
  if (event.code) {
    keysPressed.delete(event.code.toLowerCase());
  }
}

/**
 * Clear held keys if the browser tab loses focus.
 */
function handleWindowBlur() {
  keysPressed.clear();
}

// 2. Wire up event listeners
startBtn.addEventListener("click", () => navigateTo("level-select-screen"));
howToPlayBtn.addEventListener("click", () => navigateTo("how-to-play-screen"));
exitBtn.addEventListener("click", () => navigateTo("exit-screen"));
confirmExitBtn.addEventListener("click", handleConfirmExit);
backToMenuBtn.addEventListener("click", navigateToMainMenu);
if (pauseBtn) {
  pauseBtn.addEventListener("click", togglePause);
}
if (resumeBtn) {
  resumeBtn.addEventListener("click", () => setGamePaused(false));
}
replayLevelBtn.addEventListener("click", handleReplayCurrentLevel);
nextLevelBtn.addEventListener("click", handleNextLevel);
if (playAgainBtn) {
  playAgainBtn.addEventListener("click", handlePlayAgain);
}
victoryMenuBtn.addEventListener("click", navigateToMainMenu);
retryLevelBtn.addEventListener("click", handleReplayCurrentLevel);
gameOverMenuBtn.addEventListener("click", navigateToMainMenu);

backButtons.forEach((button) => {
  button.addEventListener("click", navigateBack);
});

levelCards.forEach((card) => {
  card.addEventListener("click", handleLevelSelect);
});

soundToggleBtns.forEach((btn) => {
  btn.addEventListener("click", toggleSoundEnabled);
});

musicToggleBtns.forEach((btn) => {
  btn.addEventListener("click", toggleMusicEnabled);
});

document.addEventListener("click", (event) => {
  const clickedBtn = event.target && event.target.closest ? event.target.closest("button") : null;
  if (!clickedBtn || clickedBtn.disabled || clickedBtn.classList.contains("audio-sound-toggle") || clickedBtn.classList.contains("audio-music-toggle")) {
    return;
  }
  unlockAudioFromGesture();
  playButtonClickSound();
});

function handleGestureAudioRecovery() {
  if (!audioEngine.hasUserInteracted || (audioEngine.ctx && audioEngine.ctx.state === "suspended")) {
    unlockAudioFromGesture();
  }
}

window.addEventListener("pointerdown", handleGestureAudioRecovery);
window.addEventListener("keydown", handleGestureAudioRecovery);
document.addEventListener("visibilitychange", syncBackgroundMusic);

window.addEventListener("resize", resizeCanvas);
window.addEventListener("keydown", handleKeyDown, { capture: true });
window.addEventListener("keyup", handleKeyUp, { capture: true });
window.addEventListener("blur", handleWindowBlur);

canvas.addEventListener("pointerdown", () => {
  if (isGameScreenActive) {
    canvas.focus({ preventScroll: true });
  }
});

if (typeof ResizeObserver !== "undefined" && canvasFrame) {
  const frameObserver = new ResizeObserver(resizeCanvas);
  frameObserver.observe(canvasFrame);
}

// 3. Load saved progress and audio preferences, then show the Main Menu when the page loads
loadAudioSettings();
loadProgress();
showScreen("title-screen");
