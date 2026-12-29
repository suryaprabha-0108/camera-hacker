(() => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const levelEl = document.getElementById("level-value");
  const nodesEl = document.getElementById("nodes-value");
  const camerasEl = document.getElementById("cameras-value");
  const alertEl = document.getElementById("alert-value");

  const overlay = document.getElementById("overlay");
  const overlayBadge = document.getElementById("overlay-badge");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayMessage = document.getElementById("overlay-message");
  const overlayBtn = document.getElementById("overlay-btn");

  const mainMenuActions = document.getElementById("main-menu-actions");
  const levelSelectPanel = document.getElementById("level-select-panel");
  const settingsPanel = document.getElementById("settings-panel");
  const missionActions = document.getElementById("mission-actions");

  const btnPlay = document.getElementById("btn-play");
  const btnLevelSelect = document.getElementById("btn-level-select");
  const btnSettings = document.getElementById("btn-settings");
  const btnExit = document.getElementById("btn-exit");
  const btnLevelBack = document.getElementById("btn-level-back");
  const btnSettingsBack = document.getElementById("btn-settings-back");
  const btnReturnMenu = document.getElementById("btn-return-menu");
  const settingSpeed = document.getElementById("setting-speed");
  const settingGrid = document.getElementById("setting-grid");
  const settingVolume = document.getElementById("setting-volume");
  const settingMute = document.getElementById("setting-mute");

  const keys = new Set();
  const GAME_STATE = {
    MENU: "menu",
    PLAYING: "playing",
    CAUGHT: "caught",
    VICTORY: "victory"
  };

  let state = GAME_STATE.MENU;
  let level = 1;
  let unlockedLevel = Math.max(5, Number(localStorage.getItem("cameraHackerUnlockedLevel")) || 1);
  let lastTime = 0;
  let rafId = null;
  let showGrid = true;
  let alertFlash = 0;
  let detectionLevel = 0; // 0.0 -> 1.0 fair warning meter
  let missionTime = 0;
  let deaths = 0;
  let victoryPulse = 0;
  let audioCtx = null;
  let masterGain = null;
  let masterVolume = 0.7;
  let isMuted = false;
  let stepTimer = 0;
  let bgmTimer = null;
  let bgmStep = 0;
  let activeHack = null; // { cam, progress, duration }
  let hackFeedback = null; // { text, color, timer }

  function getAudioContext() {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        audioCtx = new AudioCtx();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = isMuted ? 0 : masterVolume;
        masterGain.connect(audioCtx.destination);
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function updateAudioGain() {
    if (masterGain && audioCtx) {
      masterGain.gain.setValueAtTime(isMuted ? 0 : masterVolume, audioCtx.currentTime);
    }
  }

  function playTone(freq, duration, type = "sawtooth", gainVal = 0.08, delay = 0) {
    const ctxAudio = getAudioContext();
    if (!ctxAudio || !masterGain || isMuted) return;
    const now = ctxAudio.currentTime + delay;
    const osc = ctxAudio.createOscillator();
    const gain = ctxAudio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + duration);
  }

  function startBackgroundMusic() {
    if (bgmTimer !== null) return;
    const notes = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83];
    bgmTimer = setInterval(() => {
      if (state === GAME_STATE.PLAYING && !isMuted) {
        const freq = notes[bgmStep % notes.length];
        playTone(freq, 0.22, "triangle", 0.035, 0);
        bgmStep += 1;
      }
    }, 420);
  }

  function playVictorySound() {
    playTone(523.25, 0.12, "triangle", 0.08, 0);
    playTone(659.25, 0.12, "triangle", 0.08, 0.1);
    playTone(783.99, 0.22, "triangle", 0.09, 0.2);
  }

  function playAlertSound() {
    playTone(720, 0.14, "sawtooth", 0.09, 0);
    playTone(480, 0.18, "sawtooth", 0.09, 0.14);
    playTone(720, 0.18, "sawtooth", 0.09, 0.32);
  }

  function playHackSound() {
    playTone(520, 0.08, "triangle", 0.07, 0);
    playTone(880, 0.12, "triangle", 0.07, 0.07);
  }

  function playNodeSound() {
    playTone(660, 0.08, "sine", 0.07, 0);
    playTone(990, 0.14, "sine", 0.07, 0.07);
  }

  const player = {
    x: 60,
    y: 280,
    radius: 13,
    speed: 175,
    facing: 0,
    state: "idle", // "idle" | "moving" | "hacking" | "detected"
    animTime: 0,
    hackTimer: 0,
    hackTarget: null
  };

  let walls = [];
  let doors = [];
  let terminals = [];
  let cameras = [];
  let guards = [];
  let nodes = [];
  let safeZones = [];
  let checkpoints = [];
  let activeCheckpoint = null;
  let exitZone = { x: 820, y: 240, w: 54, h: 80 };

  function normalizeAngle(angle) {
    while (angle > Math.PI) angle -= Math.PI * 2;
    while (angle < -Math.PI) angle += Math.PI * 2;
    return angle;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function circleRectCollide(cx, cy, cr, rect) {
    const closestX = clamp(cx, rect.x, rect.x + rect.w);
    const closestY = clamp(cy, rect.y, rect.y + rect.h);
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < cr * cr;
  }

  function resolveCircleRectCollisions(entity, rects) {
    for (const rect of rects) {
      const closestX = clamp(entity.x, rect.x, rect.x + rect.w);
      const closestY = clamp(entity.y, rect.y, rect.y + rect.h);
      const dx = entity.x - closestX;
      const dy = entity.y - closestY;
      const distSq = dx * dx + dy * dy;

      if (distSq < entity.radius * entity.radius) {
        const dist = Math.sqrt(distSq);
        if (dist > 1e-6) {
          const overlap = entity.radius - dist;
          entity.x += (dx / dist) * overlap;
          entity.y += (dy / dist) * overlap;
        } else {
          // Fallback if center is inside rect: push out along nearest edge
          const leftPen = entity.x - rect.x;
          const rightPen = rect.x + rect.w - entity.x;
          const topPen = entity.y - rect.y;
          const bottomPen = rect.y + rect.h - entity.y;
          const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
          if (minPen === leftPen) entity.x = rect.x - entity.radius;
          else if (minPen === rightPen) entity.x = rect.x + rect.w + entity.radius;
          else if (minPen === topPen) entity.y = rect.y - entity.radius;
          else entity.y = rect.y + rect.h + entity.radius;
        }
      }
    }
  }

  function segmentIntersectsRect(x1, y1, x2, y2, rect) {
    let t0 = 0;
    let t1 = 1;
    const dx = x2 - x1;
    const dy = y2 - y1;

    const checks = [
      [-dx, x1 - rect.x],
      [dx, rect.x + rect.w - x1],
      [-dy, y1 - rect.y],
      [dy, rect.y + rect.h - y1]
    ];

    for (const [p, q] of checks) {
      if (Math.abs(p) < 1e-8) {
        if (q < 0) return false;
      } else {
        const r = q / p;
        if (p < 0) {
          if (r > t1) return false;
          if (r > t0) t0 = r;
        } else {
          if (r < t0) return false;
          if (r < t1) t1 = r;
        }
      }
    }
    return t0 <= t1;
  }

  function getSolidObstacles() {
    return walls.concat(doors.filter((d) => !d.open));
  }

  function hasLineOfSight(x1, y1, x2, y2) {
    return !getSolidObstacles().some((w) => segmentIntersectsRect(x1, y1, x2, y2, w));
  }

  function castVisionRay(cx, cy, angle, maxRange) {
    const step = 4;
    const solids = getSolidObstacles();
    for (let dist = step; dist <= maxRange; dist += step) {
      const rx = cx + Math.cos(angle) * dist;
      const ry = cy + Math.sin(angle) * dist;
      if (solids.some((w) => rx >= w.x && rx <= w.x + w.w && ry >= w.y && ry <= w.y + w.h)) {
        return { x: rx, y: ry };
      }
    }
    return {
      x: cx + Math.cos(angle) * maxRange,
      y: cy + Math.sin(angle) * maxRange
    };
  }

  function buildLevel(sector) {
    player.x = 60;
    player.y = canvas.height / 2;

    const baseSpeed = 0.52 + (sector - 1) * 0.16;

    if (sector === 1) {
      safeZones = [];
      checkpoints = [];
      guards = [];
      doors = [];
      terminals = [];
      exitZone = { x: 824, y: 240, w: 52, h: 80 };

      // Sector 01: Beginner-friendly vertical corridor layout
      walls = [
        { x: 180, y: 40, w: 26, h: 175 },
        { x: 180, y: 345, w: 26, h: 175 },
        { x: 430, y: 140, w: 26, h: 280 },
        { x: 690, y: 40, w: 26, h: 175 },
        { x: 690, y: 345, w: 26, h: 175 }
      ];

      cameras = [
        {
          x: 540,
          y: 120,
          angle: Math.PI * 0.55,
          sweepMin: Math.PI * 0.25,
          sweepMax: Math.PI * 0.85,
          dir: 1,
          speed: baseSpeed,
          range: 175,
          fov: 0.48,
          hacked: false
        },
        {
          x: 310,
          y: 440,
          angle: -Math.PI * 0.5,
          sweepMin: -Math.PI * 0.82,
          sweepMax: -Math.PI * 0.18,
          dir: 1,
          speed: baseSpeed * 0.95,
          range: 170,
          fov: 0.48,
          hacked: false
        }
      ];

      nodes = [
        { x: 300, y: 110, radius: 10, collected: false },
        { x: 560, y: 440, radius: 10, collected: false }
      ];
    } else if (sector === 2) {
      safeZones = [];
      checkpoints = [{ x: 410, y: 280, reached: false }];
      doors = [];
      terminals = [];
      // Sector 02: Multi-corridor security facility with obstacles
      player.x = 55;
      player.y = 485;
      exitZone = { x: 824, y: 50, w: 52, h: 80 };

      walls = [
        // Lower-left entry corridor
        { x: 130, y: 360, w: 24, h: 160 },
        { x: 130, y: 210, w: 210, h: 24 },
        // Central server-room obstacles
        { x: 340, y: 90, w: 24, h: 144 },
        { x: 340, y: 330, w: 24, h: 150 },
        { x: 470, y: 220, w: 120, h: 24 },
        { x: 470, y: 340, w: 120, h: 24 },
        // Upper-right security wing
        { x: 660, y: 40, w: 24, h: 210 },
        { x: 660, y: 330, w: 24, h: 190 }
      ];

      cameras = [
        {
          x: 220,
          y: 310,
          angle: Math.PI * 0.15,
          sweepMin: -Math.PI * 0.2,
          sweepMax: Math.PI * 0.5,
          dir: 1,
          speed: baseSpeed * 1.0,
          range: 180,
          fov: 0.48,
          hacked: false
        },
        {
          x: 415,
          y: 460,
          angle: -Math.PI * 0.5,
          sweepMin: -Math.PI * 0.85,
          sweepMax: -Math.PI * 0.15,
          dir: 1,
          speed: baseSpeed * 1.05,
          range: 185,
          fov: 0.5,
          hacked: false
        },
        {
          x: 760,
          y: 400,
          angle: -Math.PI * 0.55,
          sweepMin: -Math.PI * 0.9,
          sweepMax: -Math.PI * 0.2,
          dir: 1,
          speed: baseSpeed * 1.2,
          range: 195,
          fov: 0.5,
          hacked: false
        }
      ];

      nodes = [
        { x: 240, y: 460, radius: 10, collected: false },
        { x: 530, y: 280, radius: 10, collected: false },
        { x: 770, y: 260, radius: 10, collected: false }
      ];

      guards = [
        {
          x: 410,
          y: 280,
          facing: 0,
          speed: 75,
          range: 145,
          fov: 0.55,
          animTime: 0,
          wpIndex: 1,
          waypoints: [
            { x: 410, y: 280 },
            { x: 615, y: 280 }
          ]
        }
      ];
    } else if (sector === 3) {
      checkpoints = [{ x: 438, y: 280, reached: false }];
      doors = [];
      terminals = [];
      // Sector 03: Advanced facility with multiple routes, safe zone, and 4 cameras
      player.x = 52;
      player.y = 280;
      exitZone = { x: 826, y: 240, w: 52, h: 80 };
      safeZones = [{ x: 400, y: 240, w: 76, h: 80 }];

      walls = [
        // Entry split (top, middle, bottom routes)
        { x: 140, y: 120, w: 22, h: 110 },
        { x: 140, y: 330, w: 22, h: 110 },
        // Upper route obstacles
        { x: 270, y: 40, w: 22, h: 120 },
        { x: 520, y: 80, w: 120, h: 22 },
        // Central server-rack cover around safe zone
        { x: 350, y: 190, w: 22, h: 180 },
        { x: 500, y: 190, w: 22, h: 180 },
        // Lower route obstacles
        { x: 270, y: 400, w: 22, h: 120 },
        { x: 520, y: 458, w: 120, h: 22 },
        // Final approach choke points
        { x: 710, y: 40, w: 22, h: 165 },
        { x: 710, y: 355, w: 22, h: 165 }
      ];

      cameras = [
        {
          x: 200,
          y: 160,
          angle: Math.PI * 0.25,
          sweepMin: -Math.PI * 0.1,
          sweepMax: Math.PI * 0.55,
          dir: 1,
          speed: baseSpeed * 1.05,
          range: 175,
          fov: 0.48,
          hacked: false,
          patrol: { x1: 185, y: 120, x2: 185, y: 210, speed: 45, t: 0.3, dir: 1 }
        },
        {
          x: 200,
          y: 400,
          angle: -Math.PI * 0.25,
          sweepMin: -Math.PI * 0.55,
          sweepMax: Math.PI * 0.1,
          dir: -1,
          speed: baseSpeed * 1.05,
          range: 175,
          fov: 0.48,
          hacked: false,
          patrol: { x1: 185, y: 350, x2: 185, y: 440, speed: 45, t: 0.7, dir: -1 }
        },
        {
          x: 610,
          y: 180,
          angle: Math.PI * 0.65,
          sweepMin: Math.PI * 0.3,
          sweepMax: Math.PI * 0.95,
          dir: 1,
          speed: baseSpeed * 1.15,
          range: 185,
          fov: 0.5,
          hacked: false,
          patrol: { x1: 560, y: 180, x2: 650, y: 180, speed: 60, t: 0.4, dir: 1 }
        },
        {
          x: 610,
          y: 380,
          angle: -Math.PI * 0.65,
          sweepMin: -Math.PI * 0.95,
          sweepMax: -Math.PI * 0.3,
          dir: -1,
          speed: baseSpeed * 1.15,
          range: 185,
          fov: 0.5,
          hacked: false,
          patrol: { x1: 560, y: 380, x2: 650, y: 380, speed: 60, t: 0.6, dir: -1 }
        }
      ];

      nodes = [
        { x: 220, y: 280, radius: 10, collected: false },
        { x: 580, y: 40, radius: 10, collected: false },
        { x: 580, y: 520, radius: 10, collected: false },
        { x: 770, y: 280, radius: 10, collected: false }
      ];

      guards = [
        {
          x: 310,
          y: 160,
          facing: Math.PI * 0.5,
          speed: 85,
          range: 150,
          fov: 0.55,
          animTime: 0,
          wpIndex: 1,
          waypoints: [
            { x: 310, y: 160 },
            { x: 310, y: 400 }
          ]
        },
        {
          x: 685,
          y: 140,
          facing: Math.PI * 0.5,
          speed: 90,
          range: 155,
          fov: 0.55,
          animTime: 0,
          wpIndex: 1,
          waypoints: [
            { x: 685, y: 140 },
            { x: 685, y: 420 }
          ]
        }
      ];
    } else if (sector === 4) {
      // Sector 04: Multi-room security facility with camera network, 3 guards, and alternative paths
      player.x = 50;
      player.y = 85;
      exitZone = { x: 826, y: 430, w: 52, h: 80 };
      safeZones = [{ x: 425, y: 245, w: 72, h: 70 }];

      walls = [
        // West Vault & North/South room dividers
        { x: 145, y: 40, w: 22, h: 170 },
        { x: 145, y: 290, w: 22, h: 230 },
        // Horizontal room partitions
        { x: 167, y: 188, w: 170, h: 22 },
        { x: 167, y: 350, w: 170, h: 22 },
        // Central hub obstacles
        { x: 390, y: 130, w: 140, h: 22 },
        { x: 390, y: 408, w: 140, h: 22 },
        // East Extraction Room dividers
        { x: 630, y: 40, w: 22, h: 160 },
        { x: 630, y: 270, w: 22, h: 130 },
        { x: 740, y: 160, w: 22, h: 220 }
      ];

      cameras = [
        {
          x: 250,
          y: 110,
          angle: Math.PI * 0.4,
          sweepMin: Math.PI * 0.05,
          sweepMax: Math.PI * 0.75,
          dir: 1,
          speed: baseSpeed * 1.1,
          range: 175,
          fov: 0.48,
          hacked: false,
          patrol: { x1: 210, y: 110, x2: 300, y: 110, speed: 50, t: 0.4, dir: 1 }
        },
        {
          x: 250,
          y: 450,
          angle: -Math.PI * 0.4,
          sweepMin: -Math.PI * 0.75,
          sweepMax: -Math.PI * 0.05,
          dir: -1,
          speed: baseSpeed * 1.1,
          range: 175,
          fov: 0.48,
          hacked: false,
          patrol: { x1: 210, y: 450, x2: 300, y: 450, speed: 50, t: 0.6, dir: -1 }
        },
        {
          x: 575,
          y: 120,
          angle: Math.PI * 0.65,
          sweepMin: Math.PI * 0.3,
          sweepMax: Math.PI * 0.95,
          dir: 1,
          speed: baseSpeed * 1.2,
          range: 185,
          fov: 0.5,
          hacked: false
        },
        {
          x: 690,
          y: 450,
          angle: -Math.PI * 0.55,
          sweepMin: -Math.PI * 0.9,
          sweepMax: -Math.PI * 0.2,
          dir: -1,
          speed: baseSpeed * 1.2,
          range: 185,
          fov: 0.5,
          hacked: false
        }
      ];

      guards = [
        {
          x: 360,
          y: 220,
          facing: Math.PI * 0.5,
          speed: 85,
          range: 145,
          fov: 0.52,
          animTime: 0,
          wpIndex: 1,
          waypoints: [
            { x: 360, y: 200 },
            { x: 360, y: 360 }
          ]
        },
        {
          x: 560,
          y: 220,
          facing: Math.PI * 0.5,
          speed: 90,
          range: 150,
          fov: 0.54,
          animTime: 0,
          wpIndex: 1,
          waypoints: [
            { x: 560, y: 190 },
            { x: 560, y: 370 }
          ]
        },
        {
          x: 790,
          y: 120,
          facing: Math.PI * 0.5,
          speed: 95,
          range: 150,
          fov: 0.52,
          animTime: 0,
          wpIndex: 1,
          waypoints: [
            { x: 790, y: 100 },
            { x: 790, y: 350 }
          ]
        }
      ];

      nodes = [
        { x: 250, y: 270, radius: 10, collected: false },
        { x: 460, y: 80, radius: 10, collected: false },
        { x: 460, y: 480, radius: 10, collected: false },
        { x: 690, y: 110, radius: 10, collected: false }
      ];

      doors = [
        { x: 740, y: 380, w: 22, h: 140, open: false, label: "GATE A" }
      ];

      terminals = [
        {
          x: 460,
          y: 110,
          label: "DOOR CTRL",
          activated: false,
          action: "door",
          targetIndex: 0
        },
        {
          x: 460,
          y: 450,
          label: "CAM OVERRIDE",
          activated: false,
          action: "camera",
          targetIndex: 3
        }
      ];
      checkpoints = [{ x: 460, y: 280, reached: false }];
    } else {
      // Sector 05: Final Crimson Core Facility
      player.x = 50;
      player.y = 280;
      exitZone = { x: 826, y: 240, w: 52, h: 80 };
      safeZones = [{ x: 420, y: 245, w: 72, h: 70 }];
      checkpoints = [
        { x: 250, y: 280, reached: false },
        { x: 640, y: 280, reached: false }
      ];

      walls = [
        { x: 130, y: 40, w: 22, h: 170 },
        { x: 130, y: 350, w: 22, h: 170 },
        { x: 290, y: 120, w: 22, h: 120 },
        { x: 290, y: 320, w: 22, h: 120 },
        { x: 370, y: 160, w: 170, h: 22 },
        { x: 370, y: 378, w: 170, h: 22 },
        { x: 590, y: 40, w: 22, h: 180 },
        { x: 590, y: 340, w: 22, h: 180 },
        { x: 730, y: 130, w: 22, h: 110 },
        { x: 730, y: 320, w: 22, h: 110 }
      ];

      doors = [
        { x: 590, y: 220, w: 22, h: 120, open: false, label: "CORE GATE" },
        { x: 730, y: 240, w: 22, h: 80, open: false, label: "FINAL GATE" }
      ];

      terminals = [
        { x: 210, y: 90, label: "CORE CTRL", activated: false, action: "door", targetIndex: 0 },
        { x: 455, y: 450, label: "FINAL CTRL", activated: false, action: "door", targetIndex: 1 },
        { x: 455, y: 280, label: "MAINFRAME", activated: false, action: "none", targetIndex: -1 }
      ];

      cameras = [
        {
          x: 210,
          y: 450,
          angle: -Math.PI * 0.4,
          sweepMin: -Math.PI * 0.8,
          sweepMax: -Math.PI * 0.05,
          dir: 1,
          speed: baseSpeed * 1.15,
          range: 180,
          fov: 0.48,
          hacked: false,
          patrol: { x1: 175, y: 450, x2: 260, y: 450, speed: 55, t: 0.5, dir: 1 }
        },
        {
          x: 455,
          y: 95,
          angle: Math.PI * 0.5,
          sweepMin: Math.PI * 0.15,
          sweepMax: Math.PI * 0.85,
          dir: 1,
          speed: baseSpeed * 1.2,
          range: 175,
          fov: 0.5,
          hacked: false,
          patrol: { x1: 380, y: 95, x2: 530, y: 95, speed: 65, t: 0.4, dir: 1 }
        },
        {
          x: 660,
          y: 120,
          angle: Math.PI * 0.55,
          sweepMin: Math.PI * 0.2,
          sweepMax: Math.PI * 0.9,
          dir: -1,
          speed: baseSpeed * 1.25,
          range: 185,
          fov: 0.5,
          hacked: false
        },
        {
          x: 660,
          y: 440,
          angle: -Math.PI * 0.55,
          sweepMin: -Math.PI * 0.9,
          sweepMax: -Math.PI * 0.2,
          dir: 1,
          speed: baseSpeed * 1.25,
          range: 185,
          fov: 0.5,
          hacked: false
        }
      ];

      guards = [
        {
          x: 335,
          y: 190,
          facing: Math.PI * 0.5,
          speed: 92,
          range: 150,
          fov: 0.54,
          animTime: 0,
          wpIndex: 1,
          waypoints: [
            { x: 335, y: 180 },
            { x: 335, y: 380 }
          ]
        },
        {
          x: 545,
          y: 380,
          facing: -Math.PI * 0.5,
          speed: 95,
          range: 150,
          fov: 0.54,
          animTime: 0,
          wpIndex: 1,
          waypoints: [
            { x: 545, y: 380 },
            { x: 545, y: 180 }
          ]
        },
        {
          x: 785,
          y: 120,
          facing: Math.PI * 0.5,
          speed: 100,
          range: 155,
          fov: 0.55,
          animTime: 0,
          wpIndex: 1,
          waypoints: [
            { x: 785, y: 100 },
            { x: 785, y: 460 }
          ]
        }
      ];

      nodes = [
        { x: 210, y: 145, radius: 10, collected: false },
        { x: 455, y: 495, radius: 10, collected: false },
        { x: 660, y: 280, radius: 10, collected: false },
        { x: 785, y: 65, radius: 10, collected: false }
      ];
    }

    updateHud();
  }

  function updateHud() {
    levelEl.textContent = String(level).padStart(2, "0");
    const collectedCount = nodes.filter((n) => n.collected).length;
    nodesEl.textContent = `${collectedCount}/${nodes.length}`;
    const activeCameras = cameras.filter((c) => !c.hacked).length;
    camerasEl.textContent = String(activeCameras);

    if (state === GAME_STATE.CAUGHT) {
      alertEl.textContent = "DETECTED";
      alertEl.className = "stat-value danger";
    } else if (detectionLevel > 0.05) {
      alertEl.textContent = `WARN ${Math.round(detectionLevel * 100)}%`;
      alertEl.className = "stat-value danger";
    } else {
      alertEl.textContent = "CLEAR";
      alertEl.className = "stat-value safe";
    }
  }

  function isMissionComplete() {
    return (
      nodes.every((n) => n.collected) &&
      cameras.every((c) => c.hacked) &&
      terminals.every((t) => t.activated)
    );
  }

  function hideAllMenuPanels() {
    mainMenuActions.classList.add("hidden");
    levelSelectPanel.classList.add("hidden");
    settingsPanel.classList.add("hidden");
    missionActions.classList.add("hidden");
  }

  function showMainMenu() {
    state = GAME_STATE.MENU;
    hideAllMenuPanels();
    overlayBadge.textContent = "TERMINAL_ACCESS";
    overlayTitle.textContent = "CAMERA HACKER";
    overlayMessage.textContent =
      "Mission: Collect all green data nodes, hack all security cameras with E, then reach the EXIT.";
    mainMenuActions.classList.remove("hidden");
    overlay.classList.remove("hidden");
  }

  function showOverlay(title, message, buttonText) {
    hideAllMenuPanels();
    overlayBadge.textContent = state === GAME_STATE.CAUGHT ? "SECURITY_ALERT" : "SECTOR_COMPLETE";
    overlayTitle.textContent = title;
    overlayMessage.textContent = message;
    overlayBtn.textContent = buttonText;
    missionActions.classList.remove("hidden");
    overlay.classList.remove("hidden");
  }

  function hideOverlay() {
    overlay.classList.add("hidden");
  }

  function startGame(fromCheckpoint = false) {
    state = GAME_STATE.PLAYING;
    alertFlash = 0;
    detectionLevel = 0;
    activeHack = null;
    player.state = "idle";
    player.hackTimer = 0;
    player.hackTarget = null;
    if (fromCheckpoint && activeCheckpoint) {
      player.x = activeCheckpoint.x;
      player.y = activeCheckpoint.y;
      updateHud();
    } else {
      activeCheckpoint = null;
      missionTime = 0;
      deaths = 0;
      victoryPulse = 0;
      buildLevel(level);
    }
    startBackgroundMusic();
    hideOverlay();
  }

  function startCameraHack() {
    if (state !== GAME_STATE.PLAYING || activeHack) return;

    // Check nearby interactive terminals/switches first
    for (const term of terminals) {
      if (term.activated) continue;
      if (Math.hypot(term.x - player.x, term.y - player.y) <= 55) {
        term.activated = true;
        if (term.action === "door" && doors[term.targetIndex]) {
          doors[term.targetIndex].open = true;
        } else if (term.action === "camera" && cameras[term.targetIndex]) {
          cameras[term.targetIndex].hacked = true;
        }
        playHackSound();
        updateHud();
        return;
      }
    }

    for (const cam of cameras) {
      if (cam.hacked) continue;
      const dx = cam.x - player.x;
      const dy = cam.y - player.y;
      if (Math.hypot(dx, dy) <= 65) {
        player.facing = Math.atan2(dy, dx);
        player.state = "hacking";
        player.hackTarget = { x: cam.x, y: cam.y };
        activeHack = { cam, progress: 0, duration: 1.1 };
        break;
      }
    }
  }

  function cancelCameraHack(reason = "HACK CANCELLED") {
    if (!activeHack) return;
    activeHack = null;
    player.hackTarget = null;
    player.hackTimer = 0;
    player.state = "idle";
    hackFeedback = { text: reason, color: "#ffb020", timer: 1.1 };
    playTone(320, 0.08, "sine", 0.05, 0);
  }

  function processInput() {
    let moveX = 0;
    let moveY = 0;
    if (keys.has("KeyW") || keys.has("ArrowUp")) moveY -= 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) moveY += 1;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) moveX -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) moveX += 1;
    return { moveX, moveY };
  }

  function update(dt) {
    if (state === GAME_STATE.VICTORY && victoryPulse > 0) {
      victoryPulse = Math.max(0, victoryPulse - dt * 0.9);
    }
    if (state !== GAME_STATE.PLAYING) return;

    missionTime += dt;
    player.animTime += dt;
    if (hackFeedback) {
      hackFeedback.timer -= dt;
      if (hackFeedback.timer <= 0) hackFeedback = null;
    }

    if (activeHack) {
      const distToTarget = Math.hypot(activeHack.cam.x - player.x, activeHack.cam.y - player.y);
      if (distToTarget > 75) {
        cancelCameraHack("OUT OF RANGE");
      } else {
        player.state = "hacking";
        activeHack.progress += dt / activeHack.duration;
        if (activeHack.progress >= 1) {
          activeHack.cam.hacked = true;
          activeHack = null;
          player.hackTarget = null;
          player.state = "idle";
          hackFeedback = { text: "HACK COMPLETE", color: "#00ff88", timer: 1.2 };
          playHackSound();
          updateHud();
        }
      }
    }

    let { moveX, moveY } = processInput();

    if (moveX !== 0 || moveY !== 0) {
      const len = Math.hypot(moveX, moveY);
      moveX /= len;
      moveY /= len;

      const targetAngle = Math.atan2(moveY, moveX);
      const angleDiff = normalizeAngle(targetAngle - player.facing);
      player.facing = normalizeAngle(player.facing + angleDiff * Math.min(1, dt * 14));
      if (player.hackTimer === 0) {
        player.state = "moving";
      }
      stepTimer += dt;
      if (stepTimer >= 0.28) {
        stepTimer = 0;
        playTone(140, 0.04, "sine", 0.025, 0);
      }

      const nextX = clamp(
        player.x + moveX * player.speed * dt,
        player.radius + 8,
        canvas.width - player.radius - 8
      );
      const nextY = clamp(
        player.y + moveY * player.speed * dt,
        player.radius + 8,
        canvas.height - player.radius - 8
      );

      const solids = getSolidObstacles();
      if (!solids.some((w) => circleRectCollide(nextX, player.y, player.radius, w))) {
        player.x = nextX;
      }
      if (!solids.some((w) => circleRectCollide(player.x, nextY, player.radius, w))) {
        player.y = nextY;
      }
      resolveCircleRectCollisions(player, solids);
    } else if (player.hackTimer === 0) {
      player.state = "idle";
    }

    for (const cp of checkpoints) {
      if (!cp.reached && Math.hypot(player.x - cp.x, player.y - cp.y) <= 22) {
        cp.reached = true;
        activeCheckpoint = { x: cp.x, y: cp.y };
        hackFeedback = { text: "CHECKPOINT SAVED", color: "#00f0ff", timer: 1.2 };
        playNodeSound();
      }
    }

    for (const node of nodes) {
      if (!node.collected) {
        const dist = Math.hypot(player.x - node.x, player.y - node.y);
        if (dist <= player.radius + node.radius + 4) {
          node.collected = true;
          playNodeSound();
          updateHud();
        }
      }
    }

    if (isMissionComplete() && circleRectCollide(player.x, player.y, player.radius, exitZone)) {
      state = GAME_STATE.VICTORY;
      victoryPulse = 1;
      playVictorySound();
      const finalScore = Math.max(
        100,
        1000 + nodes.length * 150 + cameras.length * 200 - Math.floor(missionTime * 5) - deaths * 150
      );
      unlockedLevel = Math.max(unlockedLevel, Math.min(5, level + 1));
      localStorage.setItem("cameraHackerUnlockedLevel", String(unlockedLevel));
      if (level >= 5) {
        showOverlay(
          "MISSION COMPLETED",
          `Crimson Core breached! Final Score: ${finalScore} pts (Time: ${Math.floor(missionTime)}s).`,
          "REPLAY"
        );
      } else {
        showOverlay(
          "SECTOR CLEARED",
          `Sector ${String(level).padStart(2, "0")} breached! Final Score: ${finalScore} pts. Sector ${String(level + 1).padStart(2, "0")} unlocked!`,
          "NEXT SECTOR"
        );
      }
      return;
    }

    let spottedThisFrame = false;

    for (const cam of cameras) {
      if (cam.hacked) continue;

      if (cam.patrol) {
        const p = cam.patrol;
        const trackLen = Math.hypot(p.x2 - p.x1, p.y2 - p.y1) || 1;
        p.t += (p.dir * p.speed * dt) / trackLen;
        if (p.t >= 1) {
          p.t = 1;
          p.dir = -1;
        } else if (p.t <= 0) {
          p.t = 0;
          p.dir = 1;
        }
        cam.x = p.x1 + (p.x2 - p.x1) * p.t;
        cam.y = p.y1 + (p.y2 - p.y1) * p.t;
      }

      cam.angle += cam.dir * cam.speed * dt;
      if (cam.angle >= cam.sweepMax) {
        cam.angle = cam.sweepMax;
        cam.dir = -1;
      } else if (cam.angle <= cam.sweepMin) {
        cam.angle = cam.sweepMin;
        cam.dir = 1;
      }

      const dx = player.x - cam.x;
      const dy = player.y - cam.y;
      const dist = Math.hypot(dx, dy);
      const playerInSafeZone = safeZones.some((sz) =>
        circleRectCollide(player.x, player.y, player.radius, sz)
      );

      if (!playerInSafeZone && dist <= cam.range) {
        const angleToPlayer = Math.atan2(dy, dx);
        const diff = Math.abs(normalizeAngle(angleToPlayer - cam.angle));
        if (diff <= cam.fov / 2 && hasLineOfSight(cam.x, cam.y, player.x, player.y)) {
          spottedThisFrame = true;
        }
      }
    }

    // Patrolling security guards
    for (const guard of guards) {
      guard.animTime += dt;
      const target = guard.waypoints[guard.wpIndex];
      const gdx = target.x - guard.x;
      const gdy = target.y - guard.y;
      const gDist = Math.hypot(gdx, gdy);

      if (gDist < 4) {
        guard.wpIndex = (guard.wpIndex + 1) % guard.waypoints.length;
      } else {
        const targetAngle = Math.atan2(gdy, gdx);
        const angleDiff = normalizeAngle(targetAngle - guard.facing);
        guard.facing = normalizeAngle(guard.facing + angleDiff * Math.min(1, dt * 8));
        guard.x += (gdx / gDist) * guard.speed * dt;
        guard.y += (gdy / gDist) * guard.speed * dt;
      }

      const playerInSafeZone = safeZones.some((sz) =>
        circleRectCollide(player.x, player.y, player.radius, sz)
      );
      if (!playerInSafeZone) {
        const pdx = player.x - guard.x;
        const pdy = player.y - guard.y;
        const pDist = Math.hypot(pdx, pdy);
        if (pDist <= guard.range) {
          const angleToPlayer = Math.atan2(pdy, pdx);
          const diff = Math.abs(normalizeAngle(angleToPlayer - guard.facing));
          if (diff <= guard.fov / 2 && hasLineOfSight(guard.x, guard.y, player.x, player.y)) {
            spottedThisFrame = true;
          }
        }
      }
    }

    if (spottedThisFrame) {
      detectionLevel = Math.min(1, detectionLevel + dt * 1.8);
      updateHud();
      if (detectionLevel >= 1) {
        state = GAME_STATE.CAUGHT;
        deaths += 1;
        player.state = "detected";
        alertFlash = 1;
        playAlertSound();
        updateHud();
        showOverlay(
          "ALERT TRIGGERED",
          "Security spotted you! Click RETRY SECTOR or press R to restart.",
          "RETRY SECTOR"
        );
        return;
      }
    } else if (detectionLevel > 0) {
      detectionLevel = Math.max(0, detectionLevel - dt * 1.2);
      updateHud();
    }
  }

  function drawGrid() {
    ctx.strokeStyle = level === 5 ? "rgba(255, 51, 102, 0.22)" : "rgba(31, 51, 77, 0.35)";
    ctx.lineWidth = 1;
    const step = 40;
    for (let x = 0; x <= canvas.width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (showGrid) {
      drawGrid();
    }

    // Walls
    ctx.fillStyle = level === 5 ? "#26121d" : "#18283e";
    ctx.strokeStyle = level === 5 ? "#ff3366" : "#2b466b";
    ctx.lineWidth = 2;
    for (const w of walls) {
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.strokeRect(w.x, w.y, w.w, w.h);
    }

    // Security doors
    for (const door of doors) {
      ctx.save();
      ctx.fillStyle = door.open ? "rgba(0, 255, 136, 0.12)" : "rgba(255, 176, 32, 0.28)";
      ctx.strokeStyle = door.open ? "#00ff88" : "#ffb020";
      ctx.lineWidth = 2;
      ctx.fillRect(door.x, door.y, door.w, door.h);
      ctx.strokeRect(door.x, door.y, door.w, door.h);
      ctx.restore();
    }

    // Interactive terminals & switches
    for (const term of terminals) {
      ctx.save();
      ctx.fillStyle = term.activated ? "#0f2922" : "#122238";
      ctx.strokeStyle = term.activated ? "#00ff88" : "#00f0ff";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(term.x - 10, term.y - 10, 20, 20, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = term.activated ? "#00ff88" : "#00f0ff";
      ctx.font = "bold 8px 'Share Tech Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(term.activated ? "ACTIVE" : term.label, term.x, term.y - 15);

      if (!term.activated && state === GAME_STATE.PLAYING) {
        if (Math.hypot(term.x - player.x, term.y - player.y) <= 55) {
          ctx.fillStyle = "#00ff88";
          ctx.fillText("USE [E]", term.x, term.y + 22);
        }
      }
      ctx.restore();
    }

    // Checkpoints
    for (const cp of checkpoints) {
      ctx.save();
      ctx.strokeStyle = cp.reached ? "#00ff88" : "#00f0ff";
      ctx.fillStyle = cp.reached ? "rgba(0, 255, 136, 0.16)" : "rgba(0, 240, 255, 0.1)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = cp.reached ? "#00ff88" : "#00f0ff";
      ctx.font = "bold 8px 'Share Tech Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(cp.reached ? "CP OK" : "CHECKPOINT", cp.x, cp.y - 18);
      ctx.restore();
    }

    // Safe zones
    for (const sz of safeZones) {
      ctx.save();
      ctx.fillStyle = "rgba(0, 240, 255, 0.1)";
      ctx.strokeStyle = "rgba(0, 240, 255, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.fillRect(sz.x, sz.y, sz.w, sz.h);
      ctx.strokeRect(sz.x, sz.y, sz.w, sz.h);
      ctx.setLineDash([]);
      ctx.fillStyle = "#00f0ff";
      ctx.font = "bold 9px 'Share Tech Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText("SAFE ZONE", sz.x + sz.w / 2, sz.y + sz.h / 2 + 3);
      ctx.restore();
    }

    // Exit zone
    const exitUnlocked = isMissionComplete();
    ctx.save();
    ctx.fillStyle = exitUnlocked ? "rgba(0, 255, 136, 0.18)" : "rgba(120, 147, 176, 0.1)";
    ctx.strokeStyle = exitUnlocked ? "#00ff88" : "#4b5d75";
    ctx.lineWidth = 2;
    ctx.fillRect(exitZone.x, exitZone.y, exitZone.w, exitZone.h);
    ctx.strokeRect(exitZone.x, exitZone.y, exitZone.w, exitZone.h);

    ctx.fillStyle = exitUnlocked ? "#00ff88" : "#7893b0";
    ctx.font = "bold 12px Orbitron, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("EXIT", exitZone.x + exitZone.w / 2, exitZone.y + exitZone.h / 2 - 7);
    ctx.font = "bold 9px 'Share Tech Mono', monospace";
    ctx.fillText(exitUnlocked ? "OPEN" : "LOCKED", exitZone.x + exitZone.w / 2, exitZone.y + exitZone.h / 2 + 9);
    ctx.restore();

    // Data nodes
    for (const cp of checkpoints) {
      if (!cp.reached && Math.hypot(player.x - cp.x, player.y - cp.y) <= 22) {
        cp.reached = true;
        activeCheckpoint = { x: cp.x, y: cp.y };
        hackFeedback = { text: "CHECKPOINT SAVED", color: "#00f0ff", timer: 1.2 };
        playNodeSound();
      }
    }

    for (const node of nodes) {
      if (node.collected) continue;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fillStyle = "#22ff88";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#b8ffe0";
      ctx.stroke();
    }

    // Cameras & vision cones
    let spottedThisFrame = false;

    for (const cam of cameras) {
      if (cam.patrol) {
        ctx.save();
        ctx.strokeStyle = "rgba(0, 240, 255, 0.25)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(cam.patrol.x1, cam.patrol.y1);
        ctx.lineTo(cam.patrol.x2, cam.patrol.y2);
        ctx.stroke();
        ctx.restore();
      }

      if (!cam.hacked) {
        const rayCount = 24;
        const startAngle = cam.angle - cam.fov / 2;
        ctx.beginPath();
        ctx.moveTo(cam.x, cam.y);
        for (let i = 0; i <= rayCount; i++) {
          const rayAngle = startAngle + (cam.fov * i) / rayCount;
          const hit = castVisionRay(cam.x, cam.y, rayAngle, cam.range);
          ctx.lineTo(hit.x, hit.y);
        }
        ctx.closePath();
        ctx.fillStyle = "rgba(255, 59, 92, 0.22)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 59, 92, 0.65)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Improved Security Camera Visual
      ctx.save();
      ctx.translate(cam.x, cam.y);

      // Mounting base
      ctx.fillStyle = "#1c2f4a";
      ctx.strokeStyle = cam.hacked ? "#4b5d75" : "#00f0ff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rotating camera housing
      ctx.rotate(cam.angle);
      ctx.fillStyle = "#29466e";
      ctx.strokeStyle = cam.hacked ? "#4b5d75" : "#ffffff";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-7, -7, 19, 14, 3);
      ctx.fill();
      ctx.stroke();

      // Camera lens
      const isBeingHacked = activeHack && activeHack.cam === cam;
      ctx.fillStyle = cam.hacked ? "#3a4a60" : isBeingHacked ? "#00ff88" : "#ff3b5c";
      ctx.beginPath();
      ctx.arc(10, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Status LED
      ctx.fillStyle = cam.hacked ? "#4b5d75" : isBeingHacked ? "#00ff88" : "#ffb020";
      ctx.beginPath();
      ctx.arc(-2, 0, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (cam.hacked) {
        ctx.fillStyle = "#7893b0";
        ctx.font = "bold 9px 'Share Tech Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("DISABLED", cam.x, cam.y - 17);
      } else if (state === GAME_STATE.PLAYING) {
        const isBeingHacked = activeHack && activeHack.cam === cam;
        if (isBeingHacked) {
          const barW = 54;
          const barH = 6;
          const bx = cam.x - barW / 2;
          const by = cam.y - 26;
          ctx.fillStyle = "rgba(3, 6, 12, 0.85)";
          ctx.fillRect(bx, by, barW, barH);
          ctx.fillStyle = "#00ff88";
          ctx.fillRect(bx, by, barW * Math.min(1, activeHack.progress), barH);
          ctx.strokeStyle = "#00f0ff";
          ctx.lineWidth = 1;
          ctx.strokeRect(bx, by, barW, barH);

          ctx.fillStyle = "#00ff88";
          ctx.font = "bold 9px 'Share Tech Mono', monospace";
          ctx.textAlign = "center";
          ctx.fillText("HACKING [ESC]", cam.x, by - 5);
        } else {
          const distToCam = Math.hypot(cam.x - player.x, cam.y - player.y);
          if (distToCam <= 65) {
            ctx.fillStyle = "#00ff88";
            ctx.font = "bold 10px 'Share Tech Mono', monospace";
            ctx.textAlign = "center";
            ctx.fillText("HACK [E]", cam.x, cam.y - 17);
          }
        }
      }
    }

    // Security guards & detection cones
    for (const guard of guards) {
      const rayCount = 20;
      const startAngle = guard.facing - guard.fov / 2;
      ctx.beginPath();
      ctx.moveTo(guard.x, guard.y);
      for (let i = 0; i <= rayCount; i++) {
        const rayAngle = startAngle + (guard.fov * i) / rayCount;
        const hit = castVisionRay(guard.x, guard.y, rayAngle, guard.range);
        ctx.lineTo(hit.x, hit.y);
      }
      ctx.closePath();
      ctx.fillStyle = "rgba(255, 176, 32, 0.2)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 176, 32, 0.65)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Guard character
      ctx.save();
      ctx.translate(guard.x, guard.y);
      ctx.rotate(guard.facing);
      const gait = Math.sin(guard.animTime * 9);

      ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
      ctx.beginPath();
      ctx.ellipse(0, 2, 12, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#2b1d14";
      ctx.lineWidth = 3.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-2, -5);
      ctx.lineTo(gait * 6, -6);
      ctx.moveTo(-2, 5);
      ctx.lineTo(-gait * 6, 6);
      ctx.stroke();

      ctx.fillStyle = "#3a2228";
      ctx.strokeStyle = "#ffb020";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 7.5, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#181a24";
      ctx.beginPath();
      ctx.arc(1, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffb020";
      ctx.beginPath();
      ctx.roundRect(4, -4, 3.5, 8, 1.5);
      ctx.fill();
      ctx.restore();
    }

    // Hacker Character
    drawHackerCharacter();

    // Detection warning bar above player
    if (state === GAME_STATE.PLAYING && detectionLevel > 0.05) {
      const barW = 42;
      const barH = 5;
      const bx = player.x - barW / 2;
      const by = player.y - 26;
      ctx.save();
      ctx.fillStyle = "rgba(3, 6, 12, 0.85)";
      ctx.fillRect(bx, by, barW, barH);
      ctx.fillStyle = detectionLevel > 0.65 ? "#ff3366" : "#ffb020";
      ctx.fillRect(bx, by, barW * detectionLevel, barH);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, barW, barH);
      ctx.restore();
    }

    // Hack success / failure feedback toast
    if (hackFeedback) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, hackFeedback.timer * 1.5);
      ctx.fillStyle = hackFeedback.color;
      ctx.font = "bold 12px Orbitron, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(hackFeedback.text, player.x, player.y - 34);
      ctx.restore();
    }

    // Victory animation pulse
    if (state === GAME_STATE.VICTORY && victoryPulse > 0) {
      const radius = (1 - victoryPulse) * 260;
      ctx.save();
      ctx.strokeStyle = `rgba(0, 255, 136, ${victoryPulse})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(exitZone.x + exitZone.w / 2, exitZone.y + exitZone.h / 2, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Detection warning & red alert vignette
    if (state === GAME_STATE.CAUGHT) {
      ctx.save();
      ctx.fillStyle = "rgba(255, 51, 102, 0.16)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "#ff3366";
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, canvas.width - 6, canvas.height - 6);

      // Warning indicator above player
      ctx.fillStyle = "#ff3366";
      ctx.font = "bold 18px Orbitron, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("!", player.x, player.y - 22);
      ctx.restore();
    }
  }

  function drawHackerCharacter() {
    // Hacking data-link beam
    if (player.state === "hacking" && player.hackTarget) {
      const progress = activeHack ? activeHack.progress : 0.5;
      ctx.save();
      ctx.strokeStyle = "#00ff88";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(player.x, player.y);
      ctx.lineTo(player.hackTarget.x, player.hackTarget.y);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(player.hackTarget.x, player.hackTarget.y, 12 + progress * 16, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0, 255, 136, ${1 - progress * 0.6})`;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.facing);

    const isMoving = player.state === "moving";
    const isHacking = player.state === "hacking";
    const isDetected = player.state === "detected";

    const gait = isMoving ? Math.sin(player.animTime * 11) : 0;
    const bob = isMoving ? Math.abs(Math.cos(player.animTime * 11)) * 1.1 : Math.sin(player.animTime * 2.8) * 0.5;
    const torsoTwist = isMoving ? gait * 0.08 : 0;

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.beginPath();
    ctx.ellipse(0, 2, 13, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Articulated human legs & boots (alternating natural gait)
    ctx.lineCap = "round";
    ctx.strokeStyle = "#1a2940";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-2, -5);
    ctx.lineTo(gait * 7, -6);
    ctx.moveTo(-2, 5);
    ctx.lineTo(-gait * 7, 6);
    ctx.stroke();

    ctx.fillStyle = "#0e1828";
    ctx.strokeStyle = "#2c4669";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(gait * 7.5, -6, 4.2, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(-gait * 7.5, 6, 4.2, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.rotate(torsoTwist);

    // Cyber-deck backpack rig
    ctx.fillStyle = "#0e1726";
    ctx.strokeStyle = isDetected ? "#ff3366" : "#00f0ff";
    ctx.lineWidth = 1.2;
    ctx.fillRect(-12, -5.5, 5, 11);
    ctx.strokeRect(-12, -5.5, 5, 11);

    // Rig status LED
    ctx.fillStyle = isDetected ? "#ff3366" : isHacking ? "#00ff88" : "#00f0ff";
    ctx.beginPath();
    ctx.arc(-9.5, 0, 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Tactical jacket shoulders & torso
    ctx.fillStyle = "#16253b";
    ctx.strokeStyle = isDetected ? "#ff3366" : "#2e4f75";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(-1, 0, 7.5 + bob * 0.25, 10.5 + bob * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Articulated human arms & hands (opposite to leg stride, extended when hacking)
    const leftHandX = isHacking ? 12 : 4 - gait * 5.5;
    const rightHandX = isHacking ? 12 : 4 + gait * 5.5;
    ctx.strokeStyle = "#1b2e47";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(leftHandX, -8.5);
    ctx.moveTo(0, 8);
    ctx.lineTo(rightHandX, 8.5);
    ctx.stroke();

    ctx.fillStyle = "#d8b49a";
    ctx.beginPath();
    ctx.arc(leftHandX, -8.5, 2.4, 0, Math.PI * 2);
    ctx.arc(rightHandX, 8.5, 2.4, 0, Math.PI * 2);
    ctx.fill();

    // Hacker hood & head
    ctx.fillStyle = "#0b1320";
    ctx.strokeStyle = isDetected ? "#ff3366" : "#00f0ff";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(1 + bob * 0.2, 0, 7.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing AR Visor
    ctx.fillStyle = isDetected ? "#ff3366" : isHacking ? "#00ff88" : "#00f0ff";
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.roundRect(4.5 + bob * 0.2, -4.5, 3.8, 9, 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.restore();
  }

  function loop(timestamp) {
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;
    update(dt);
    draw();
    rafId = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (rafId !== null) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
    }
    keys.add(e.code);

    if (e.code === "KeyE") {
      startCameraHack();
    } else if (e.code === "Escape") {
      cancelCameraHack();
    } else if (e.code === "KeyR") {
      startGame();
    }
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
  });

  window.addEventListener("blur", () => {
    keys.clear();
  });

  overlayBtn.addEventListener("click", () => {
    if (state === GAME_STATE.VICTORY) {
      if (level < 5) level += 1;
      startGame(false);
    } else if (state === GAME_STATE.CAUGHT && activeCheckpoint) {
      startGame(true);
    } else {
      startGame(false);
    }
  });

  btnPlay.addEventListener("click", () => {
    level = 1;
    startGame();
  });

  function refreshLevelButtons() {
    document.querySelectorAll(".level-btn").forEach((btn) => {
      const btnLevel = Number(btn.dataset.level) || 1;
      const isLocked = btnLevel > unlockedLevel;
      btn.disabled = isLocked;
      btn.textContent = isLocked
        ? `SECTOR ${String(btnLevel).padStart(2, "0")} (LOCKED)`
        : `SECTOR ${String(btnLevel).padStart(2, "0")}`;
    });
  }

  btnLevelSelect.addEventListener("click", () => {
    hideAllMenuPanels();
    refreshLevelButtons();
    overlayBadge.textContent = "SECTOR_SELECTION";
    overlayTitle.textContent = "SELECT SECTOR";
    overlayMessage.textContent = "Choose an unlocked security sector to infiltrate.";
    levelSelectPanel.classList.remove("hidden");
  });

  document.querySelectorAll(".level-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      level = Number(btn.dataset.level) || 1;
      startGame();
    });
  });

  btnLevelBack.addEventListener("click", showMainMenu);

  btnSettings.addEventListener("click", () => {
    hideAllMenuPanels();
    overlayBadge.textContent = "SYSTEM_CONFIG";
    overlayTitle.textContent = "SETTINGS";
    overlayMessage.textContent = "Configure agent speed and tactical display.";
    settingsPanel.classList.remove("hidden");
  });

  settingSpeed.addEventListener("change", () => {
    player.speed = Number(settingSpeed.value) || 210;
  });

  settingGrid.addEventListener("change", () => {
    showGrid = settingGrid.checked;
  });

  settingVolume.addEventListener("input", () => {
    masterVolume = Number(settingVolume.value) / 100;
    updateAudioGain();
  });

  settingMute.addEventListener("change", () => {
    isMuted = settingMute.checked;
    updateAudioGain();
  });

  btnSettingsBack.addEventListener("click", showMainMenu);

  btnExit.addEventListener("click", () => {
    window.close();
    hideAllMenuPanels();
    overlayBadge.textContent = "DISCONNECTED";
    overlayTitle.textContent = "SESSION TERMINATED";
    overlayMessage.textContent = "You have exited the Camera Hacker terminal. You may close this tab or return to the menu.";
    missionActions.classList.remove("hidden");
    overlayBtn.textContent = "RECONNECT";
    state = GAME_STATE.MENU;
  });

  btnReturnMenu.addEventListener("click", showMainMenu);

  buildLevel(level);
  showMainMenu();
  startLoop();
})();
