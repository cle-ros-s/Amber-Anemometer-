(() => {
  "use strict";

  // -------------------------------------------------------------------------
  // DOM References
  // -------------------------------------------------------------------------
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const hud = document.getElementById("hud");
  const hudLevelValue = document.getElementById("hudLevelValue");
  const timerValue = document.getElementById("timerValue");
  const windValue = document.getElementById("windValue");
  const windGaugeArc = document.getElementById("windGaugeArc");
  const windGaugeNeedle = document.getElementById("windGaugeNeedle");
  const scoreValue = document.getElementById("scoreValue");
  const bestValue = document.getElementById("bestValue");
  const cupDotsEl = document.getElementById("cupDots");
  const waterHud = document.getElementById("waterHud");
  const waterFill = document.getElementById("waterFill");
  const waterValue = document.getElementById("waterValue");
  const waterWarning = document.getElementById("waterWarning");
  const resinWarning = document.getElementById("resinWarning");
  const tutorialBanner = document.getElementById("tutorialBanner");
  const levelCompleteOverlay = document.getElementById("levelCompleteOverlay");
  const completeLevelLabel = document.getElementById("completeLevelLabel");
  const completeTime = document.getElementById("completeTime");
  const completeScore = document.getElementById("completeScore");
  const nextLevelBtn = document.getElementById("nextLevelBtn");
  const completeReplayBtn = document.getElementById("completeReplayBtn");
  const completeHomeBtn = document.getElementById("completeHomeBtn");
  const windTargetLabel = document.getElementById("windTargetLabel");
  const gaugeRack = document.getElementById("gaugeRack");
  const towerEls = [
    document.getElementById("towerGauge0"),
    document.getElementById("towerGauge1"),
    document.getElementById("towerGauge2"),
    document.getElementById("towerGauge3"),
    document.getElementById("towerGauge4"),
    document.getElementById("towerGauge5"),
    document.getElementById("towerGauge6"),
  ];
  const gNeedles = [
    document.getElementById("gNeedle0"),
    document.getElementById("gNeedle1"),
    document.getElementById("gNeedle2"),
    document.getElementById("gNeedle3"),
    document.getElementById("gNeedle4"),
    document.getElementById("gNeedle5"),
    document.getElementById("gNeedle6"),
  ];
  const gTargets = [
    document.getElementById("gTarget0"),
    document.getElementById("gTarget1"),
    document.getElementById("gTarget2"),
    document.getElementById("gTarget3"),
    document.getElementById("gTarget4"),
    document.getElementById("gTarget5"),
    document.getElementById("gTarget6"),
  ];
  const gReads = [
    document.getElementById("gRead0"),
    document.getElementById("gRead1"),
    document.getElementById("gRead2"),
    document.getElementById("gRead3"),
    document.getElementById("gRead4"),
    document.getElementById("gRead5"),
    document.getElementById("gRead6"),
  ];
  const rotorSelector = document.getElementById("rotorSelector");
  const rotorBtns = document.querySelectorAll(".rotor-btn");
  const burstWrap = document.getElementById("burstWrap");
  const burstFill = document.getElementById("burstFill");
  const comboValue = document.getElementById("comboValue");

  const titleOverlay = document.getElementById("titleOverlay");
  const mainMenuPanel = document.getElementById("mainMenuPanel");
  const levelMenuPanel = document.getElementById("levelMenuPanel");
  const howToMenuPanel = document.getElementById("howToMenuPanel");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const pauseLevelLabel = document.getElementById("pauseLevelLabel");
  const pauseTime = document.getElementById("pauseTime");
  const pauseScore = document.getElementById("pauseScore");
  const gameOverOverlay = document.getElementById("gameOverOverlay");

  const startBtn = document.getElementById("startBtn");
  const levelSelectBtn = document.getElementById("levelSelectBtn");
  const howToPlayBtn = document.getElementById("howToPlayBtn");
  const levelBackBtn = document.getElementById("levelBackBtn");
  const howBackBtn = document.getElementById("howBackBtn");
  const launchLevelBtn = document.getElementById("launchLevelBtn");
  const howStartBtn = document.getElementById("howStartBtn");
  const selectedLevelText = document.getElementById("selectedLevelText");
  const levelCards = document.querySelectorAll(".level-card");

  const pauseBtn = document.getElementById("pauseBtn");
  const pauseIconBars = document.getElementById("pauseIconBars");
  const pauseIconPlay = document.getElementById("pauseIconPlay");
  const resumeBtn = document.getElementById("resumeBtn");
  const pauseRestartBtn = document.getElementById("pauseRestartBtn");
  const pauseHomeBtn = document.getElementById("pauseHomeBtn");
  const hudRestartBtn = document.getElementById("hudRestartBtn");
  const hudHomeBtn = document.getElementById("hudHomeBtn");
  const restartBtn = document.getElementById("restartBtn");
  const overMenuBtn = document.getElementById("overMenuBtn");

  const finalScore = document.getElementById("finalScore");
  const finalBest = document.getElementById("finalBest");
  const finalPeak = document.getElementById("finalPeak");
  const finalCaught = document.getElementById("finalCaught");

  const muteBtn = document.getElementById("muteBtn");
  const soundWave1 = document.getElementById("soundWave1");
  const soundWave2 = document.getElementById("soundWave2");
  const soundMuteX = document.getElementById("soundMuteX");
  const menuMuteBtn = document.getElementById("menuMuteBtn");
  const menuSoundWave1 = document.getElementById("menuSoundWave1");
  const menuSoundWave2 = document.getElementById("menuSoundWave2");
  const menuSoundMuteX = document.getElementById("menuSoundMuteX");
  const menuSoundLabel = document.getElementById("menuSoundLabel");
  const menuSoundPill = document.getElementById("menuSoundPill");

  // -------------------------------------------------------------------------
  // Constants & Helpers
  // -------------------------------------------------------------------------
  const TWO_PI = Math.PI * 2;
  const BEST_STORAGE_KEY = "amber_anemometer_best_v1";
  const PROGRESS_STORAGE_KEY = "amber_anemometer_progress_v1";

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (min, max) => min + Math.random() * (max - min);

  function normalizeAngle(a) {
    while (a > Math.PI) a -= TWO_PI;
    while (a < -Math.PI) a += TWO_PI;
    return a;
  }

  function angleDiff(a, b) {
    return normalizeAngle(a - b);
  }

  function seededRandom(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function loadBestScore() {
    try {
      const saved = parseInt(localStorage.getItem(BEST_STORAGE_KEY) || "0", 10);
      return Number.isFinite(saved) && saved > 0 ? saved : 0;
    } catch {
      return 0;
    }
  }

  function saveBestScore(score) {
    try {
      localStorage.setItem(BEST_STORAGE_KEY, String(score));
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (!raw) return { unlocked: 1, stars: {} };
      const parsed = JSON.parse(raw);
      return {
        unlocked: clamp(Number(parsed.unlocked) || 1, 1, 10),
        stars: parsed.stars && typeof parsed.stars === "object" ? parsed.stars : {},
      };
    } catch {
      return { unlocked: 1, stars: {} };
    }
  }

  function saveProgress(prog) {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(prog));
    } catch {
      // Ignore storage errors
    }
  }

  const progress = loadProgress();

  // -------------------------------------------------------------------------
  // Procedural Web Audio (No external assets)
  // -------------------------------------------------------------------------
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.windGain = null;
      this.windFilter = null;
    }

    unlock() {
      if (this.muted) return;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this._setupWindBed();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    _setupWindBed() {
      if (!this.ctx) return;
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        // Soft brown-ish cavern wind noise
        lastOut = (lastOut + 0.04 * white) / 1.04;
        data[i] = lastOut * 2.4;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 180;
      filter.Q.value = 1.4;

      const gain = this.ctx.createGain();
      gain.gain.value = 0.0;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start();

      this.windFilter = filter;
      this.windGain = gain;
    }

    updateWind(speedRatio, isPlaying) {
      if (!this.ctx || !this.windGain || !this.windFilter) return;
      const now = this.ctx.currentTime;
      const targetVol = this.muted ? 0 : (isPlaying ? 0.025 + speedRatio * 0.075 : 0.015);
      const targetFreq = 160 + speedRatio * 480;
      this.windGain.gain.setTargetAtTime(targetVol, now, 0.12);
      this.windFilter.frequency.setTargetAtTime(targetFreq, now, 0.12);
    }

    playCatch(combo) {
      if (this.muted || !this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const baseFreq = 392 * Math.pow(1.06, Math.min(combo - 1, 14));
      osc.type = "triangle";
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.38, now + 0.12);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.23);
    }

    playDeflect() {
      if (this.muted || !this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(620 + Math.random() * 140, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.11);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    }

    playTick() {
      if (this.muted || !this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.045);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    }

    playClick() {
      if (this.muted || !this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.04);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.052);
    }

    playRotorTurn() {
      if (this.muted || !this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(190 + Math.random() * 60, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.05);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.03, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    }

    playWaterRise() {
      if (this.muted || !this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      [180, 240, 310].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.07);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.45, now + i * 0.07 + 0.16);
        gain.gain.setValueAtTime(0.001, now + i * 0.07);
        gain.gain.linearRampToValueAtTime(0.05, now + i * 0.07 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.2);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.22);
      });
    }

    playResinFall() {
      if (this.muted || !this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.18);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    }

    playLevelComplete() {
      if (this.muted || !this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      [392.0, 493.88, 587.33, 783.99].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.09);
        gain.gain.setValueAtTime(0.001, now + i * 0.09);
        gain.gain.linearRampToValueAtTime(0.08, now + i * 0.09 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.45);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 0.48);
      });
    }

    playHit() {
      if (this.muted || !this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.28);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.31);
    }

    playBurst() {
      if (this.muted || !this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const notes = [261.63, 329.63, 392.0, 523.25];
      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.03);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.12, now + 0.55);
        gain.gain.setValueAtTime(0.001, now + i * 0.03);
        gain.gain.linearRampToValueAtTime(0.06, now + i * 0.03 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.03);
        osc.stop(now + 0.66);
      });
    }

    toggleMute() {
      this.muted = !this.muted;
      soundWave1.style.display = this.muted ? "none" : "";
      soundWave2.style.display = this.muted ? "none" : "";
      soundMuteX.style.display = this.muted ? "" : "none";

      menuSoundWave1.style.display = this.muted ? "none" : "";
      menuSoundWave2.style.display = this.muted ? "none" : "";
      menuSoundMuteX.style.display = this.muted ? "" : "none";
      menuSoundLabel.textContent = this.muted ? "Sound: Off" : "Sound: On";
      menuSoundPill.textContent = this.muted ? "OFF" : "ON";
      menuMuteBtn.classList.toggle("is-muted", this.muted);
      menuMuteBtn.setAttribute("aria-pressed", String(!this.muted));

      if (!this.muted) {
        this.unlock();
      } else if (this.windGain && this.ctx) {
        this.windGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.06);
      }
    }
  }

  const audio = new SoundEngine();

  // -------------------------------------------------------------------------
  // Viewport & Offscreen Amber Cavern Background Cache
  // -------------------------------------------------------------------------
  const bgCanvas = document.createElement("canvas");
  const bgCtx = bgCanvas.getContext("2d");

  const view = {
    width: 1,
    height: 1,
    dpr: 1,
    cx: 0.5,
    cy: 0.5,
    scale: 1,
    ringRadius: 110,
    rotorRadius: 56,
    outerRadius: 158,
  };

  let crystalPositions = [];

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    view.width = Math.max(1, Math.floor(rect.width));
    view.height = Math.max(1, Math.floor(rect.height));
    view.dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(view.width * view.dpr);
    canvas.height = Math.round(view.height * view.dpr);
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);

    bgCanvas.width = canvas.width;
    bgCanvas.height = canvas.height;
    bgCtx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);

    const minDim = Math.min(view.width, view.height);
    view.scale = clamp(minDim / 720, 0.52, 1.35);
    view.cx = view.width * 0.5;
    view.cy = view.height * 0.5;
    view.rotorRadius = clamp(minDim * 0.11, 38, 76);
    view.ringRadius = view.rotorRadius * 1.92;
    view.outerRadius = view.rotorRadius * 2.75;

    renderAmberCavernBackground();
    seedAmbientMotes();
  }

  function drawCrystalCluster(g, x, y, baseAngle, size, rng) {
    const shardCount = 3 + Math.floor(rng() * 3);
    for (let i = 0; i < shardCount; i++) {
      const spread = (i - (shardCount - 1) / 2) * 0.34 + (rng() - 0.5) * 0.14;
      const angle = baseAngle + spread;
      const len = size * (0.55 + rng() * 0.72) * (1 - Math.abs(spread) * 0.35);
      const halfW = len * (0.18 + rng() * 0.08);

      g.save();
      g.translate(x, y);
      g.rotate(angle);

      // Soft warm glow behind crystal
      const glow = g.createRadialGradient(0, -len * 0.45, 2, 0, -len * 0.45, len * 0.95);
      glow.addColorStop(0, "rgba(255, 192, 72, 0.34)");
      glow.addColorStop(0.6, "rgba(217, 108, 18, 0.12)");
      glow.addColorStop(1, "rgba(217, 108, 18, 0)");
      g.fillStyle = glow;
      g.beginPath();
      g.arc(0, -len * 0.45, len * 0.95, 0, TWO_PI);
      g.fill();

      // Crystal body polygon
      const grad = g.createLinearGradient(-halfW, -len, halfW, 0);
      grad.addColorStop(0, "#fff0ba");
      grad.addColorStop(0.32, "#f3a830");
      grad.addColorStop(0.75, "#b3540d");
      grad.addColorStop(1, "#5e2505");

      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(0, -len);
      g.lineTo(halfW, -len * 0.3);
      g.lineTo(halfW * 0.65, 2);
      g.lineTo(-halfW * 0.65, 2);
      g.lineTo(-halfW, -len * 0.34);
      g.closePath();
      g.fill();

      // Inner translucent facet highlight
      g.fillStyle = "rgba(255, 244, 198, 0.36)";
      g.beginPath();
      g.moveTo(0, -len);
      g.lineTo(halfW * 0.28, -len * 0.28);
      g.lineTo(-halfW * 0.45, -len * 0.34);
      g.closePath();
      g.fill();

      g.strokeStyle = "rgba(255, 224, 140, 0.42)";
      g.lineWidth = 1;
      g.stroke();

      g.restore();
    }
  }

  function renderAmberCavernBackground() {
    const w = view.width;
    const h = view.height;
    const rng = seededRandom(20261229);
    crystalPositions = [];

    // 1. Deep amber cavern atmospheric base
    const baseGrad = bgCtx.createRadialGradient(
      w * 0.5,
      h * 0.44,
      Math.min(w, h) * 0.06,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.78
    );
    baseGrad.addColorStop(0, "#6d330c");
    baseGrad.addColorStop(0.28, "#471e07");
    baseGrad.addColorStop(0.62, "#240e04");
    baseGrad.addColorStop(1, "#0d0401");
    bgCtx.fillStyle = baseGrad;
    bgCtx.fillRect(0, 0, w, h);

    // 2. Subtle distant cavern strata ridges
    for (let layer = 0; layer < 3; layer++) {
      const alpha = 0.28 - layer * 0.06;
      const bandY = h * (0.24 + layer * 0.2);
      bgCtx.fillStyle = `rgba(${28 - layer * 5}, ${11 - layer * 2}, 4, ${alpha})`;
      bgCtx.beginPath();
      bgCtx.moveTo(0, h);
      const steps = 16;
      for (let i = 0; i <= steps; i++) {
        const px = (i / steps) * w;
        const py =
          bandY +
          Math.sin(i * 0.9 + layer * 1.7) * h * 0.06 +
          (rng() - 0.5) * h * 0.05;
        bgCtx.lineTo(px, py);
      }
      bgCtx.lineTo(w, h);
      bgCtx.closePath();
      bgCtx.fill();
    }

    // 3. Soft diagonal volumetric light shafts pouring through amber fissures
    bgCtx.save();
    const shaftSpecs = [
      { x: 0.22, width: 0.12, tilt: 0.18, alpha: 0.075 },
      { x: 0.52, width: 0.18, tilt: 0.06, alpha: 0.095 },
      { x: 0.78, width: 0.11, tilt: -0.14, alpha: 0.065 },
    ];
    for (const s of shaftSpecs) {
      const topX = w * s.x;
      const topW = w * s.width;
      const botX = topX + h * s.tilt;
      const botW = topW * 1.9;
      const sg = bgCtx.createLinearGradient(topX, 0, botX, h);
      sg.addColorStop(0, `rgba(255, 210, 112, ${s.alpha * 1.4})`);
      sg.addColorStop(0.55, `rgba(235, 138, 32, ${s.alpha * 0.75})`);
      sg.addColorStop(1, "rgba(235, 138, 32, 0)");
      bgCtx.fillStyle = sg;
      bgCtx.beginPath();
      bgCtx.moveTo(topX - topW * 0.5, 0);
      bgCtx.lineTo(topX + topW * 0.5, 0);
      bgCtx.lineTo(botX + botW * 0.5, h);
      bgCtx.lineTo(botX - botW * 0.5, h);
      bgCtx.closePath();
      bgCtx.fill();
    }
    bgCtx.restore();

    // 4. Distant glowing amber veins on cavern walls
    bgCtx.save();
    bgCtx.strokeStyle = "rgba(247, 174, 58, 0.16)";
    bgCtx.lineWidth = 2;
    for (let v = 0; v < 6; v++) {
      const startX = v < 3 ? rng() * w * 0.35 : w * 0.65 + rng() * w * 0.35;
      const startY = h * (0.12 + rng() * 0.72);
      bgCtx.beginPath();
      bgCtx.moveTo(startX, startY);
      let vx = startX;
      let vy = startY;
      for (let seg = 0; seg < 4; seg++) {
        vx += (v < 3 ? 1 : -1) * (18 + rng() * 34) * view.scale;
        vy += (rng() - 0.5) * 46 * view.scale;
        bgCtx.lineTo(vx, vy);
      }
      bgCtx.stroke();
    }
    bgCtx.restore();

    // 5. Recessed stalactite arch (far silhouette)
    drawCavernRing(bgCtx, w, h, 0.085, "#2b1206", 0.58, rng);

    // 6. Glowing amber crystal clusters tucked along walls & floor
    const clusterAnchors = [
      { x: 0.07, y: 0.24, angle: Math.PI * 0.62, size: 52 },
      { x: 0.11, y: 0.76, angle: Math.PI * 0.2, size: 60 },
      { x: 0.24, y: 0.94, angle: -0.1, size: 48 },
      { x: 0.77, y: 0.93, angle: 0.14, size: 50 },
      { x: 0.91, y: 0.72, angle: -Math.PI * 0.22, size: 58 },
      { x: 0.92, y: 0.25, angle: -Math.PI * 0.65, size: 46 },
      { x: 0.29, y: 0.06, angle: Math.PI * 0.95, size: 38 },
      { x: 0.73, y: 0.05, angle: -Math.PI * 0.92, size: 42 },
    ];
    for (const c of clusterAnchors) {
      const cx = w * c.x;
      const cy = h * c.y;
      drawCrystalCluster(bgCtx, cx, cy, c.angle, c.size * view.scale, rng);
      crystalPositions.push({ x: cx, y: cy, r: c.size * view.scale * 1.15, phase: rng() * TWO_PI });
    }

    // 7. Foreground cavern frame: stalactites, stalagmites & jagged side walls
    drawCavernRing(bgCtx, w, h, 0.055, "#110502", 1.0, rng);

    // 8. Soft rim highlight along the inner top/bottom cave rock edges
    const vignette = bgCtx.createRadialGradient(
      w * 0.5,
      h * 0.5,
      Math.min(w, h) * 0.34,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.76
    );
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(8, 2, 0, 0.62)");
    bgCtx.fillStyle = vignette;
    bgCtx.fillRect(0, 0, w, h);
  }

  function drawCavernRing(g, w, h, edgeRatio, color, opacity, rng) {
    g.save();
    g.globalAlpha = opacity;
    g.fillStyle = color;

    // Ceiling & stalactites
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(w, 0);
    const topCount = 26;
    for (let i = topCount; i >= 0; i--) {
      const t = i / topCount;
      const x = t * w;
      const edgeDist = Math.abs(t - 0.5) * 2;
      const arch = Math.pow(edgeDist, 1.7) * h * 0.14;
      const spike = i % 2 === 0 ? rng() * h * edgeRatio * 1.35 : rng() * h * edgeRatio * 0.45;
      g.lineTo(x, arch + spike + h * 0.012);
    }
    g.closePath();
    g.fill();

    // Floor & stalagmites
    g.beginPath();
    g.moveTo(0, h);
    g.lineTo(w, h);
    const botCount = 24;
    for (let i = botCount; i >= 0; i--) {
      const t = i / botCount;
      const x = t * w;
      const edgeDist = Math.abs(t - 0.5) * 2;
      const rise = Math.pow(edgeDist, 1.8) * h * 0.12;
      const spike = i % 2 === 0 ? rng() * h * edgeRatio * 1.1 : rng() * h * edgeRatio * 0.36;
      g.lineTo(x, h - (rise + spike + h * 0.01));
    }
    g.closePath();
    g.fill();

    // Left rocky cavern wall
    g.beginPath();
    g.moveTo(0, 0);
    const sideCount = 14;
    for (let i = 0; i <= sideCount; i++) {
      const t = i / sideCount;
      const y = t * h;
      const edgeDist = Math.abs(t - 0.5) * 2;
      const jut = Math.pow(edgeDist, 1.5) * w * 0.095 + rng() * w * edgeRatio * 0.72;
      g.lineTo(jut + w * 0.008, y);
    }
    g.lineTo(0, h);
    g.closePath();
    g.fill();

    // Right rocky cavern wall
    g.beginPath();
    g.moveTo(w, 0);
    for (let i = 0; i <= sideCount; i++) {
      const t = i / sideCount;
      const y = t * h;
      const edgeDist = Math.abs(t - 0.5) * 2;
      const jut = Math.pow(edgeDist, 1.5) * w * 0.095 + rng() * w * edgeRatio * 0.72;
      g.lineTo(w - (jut + w * 0.008), y);
    }
    g.lineTo(w, h);
    g.closePath();
    g.fill();

    g.restore();
  }

  // -------------------------------------------------------------------------
  // Ambient Cavern Motes & Swirling Wind Ribbons
  // -------------------------------------------------------------------------
  const motes = [];
  const windRibbons = [];

  function seedAmbientMotes() {
    motes.length = 0;
    const count = Math.round(clamp((view.width * view.height) / 22000, 26, 65));
    for (let i = 0; i < count; i++) {
      motes.push({
        x: Math.random() * view.width,
        y: Math.random() * view.height,
        r: rand(1.1, 3.2) * view.scale,
        vx: rand(8, 28),
        vy: rand(-10, 10),
        phase: rand(0, TWO_PI),
        alpha: rand(0.25, 0.78),
      });
    }

    windRibbons.length = 0;
    for (let i = 0; i < 6; i++) {
      windRibbons.push({
        y: rand(view.height * 0.14, view.height * 0.86),
        x: rand(-view.width * 0.4, view.width),
        len: rand(140, 290) * view.scale,
        speed: rand(75, 165) * view.scale,
        amp: rand(8, 22) * view.scale,
        phase: rand(0, TWO_PI),
        alpha: rand(0.06, 0.14),
      });
    }
  }

  // -------------------------------------------------------------------------
  // Game State
  // -------------------------------------------------------------------------
  const FUNNEL_HALF_ARC = 0.62; // ~71 deg golden wind-intake arc
  const GUARD_HALF_ARC = 0.62;  // ~71 deg bronze shard-guard arc on opposite side
  const MAX_CUPS = 3;

  const WIND_ARC_LEN = 144.51; // Semicircle arc length for r = 46

  const LEVELS = [
    {
      id: 0,
      name: "First Breeze",
      short: "1 · Breeze",
      isTutorial: true,
      speedMult: 0.9,
      gustRateMult: 1.0,
      shardRateMult: 99,
      scoreMult: 1.0,
      waterRiseRate: 0,
      idleSpin: 2.0,
    },
    {
      id: 1,
      name: "Wind Connection",
      short: "2 · Connect",
      isLevel2: true,
      speedMult: 1.15,
      gustRateMult: 0.88,
      shardRateMult: 0.95,
      scoreMult: 1.4,
      waterRiseRate: 2.0,
      idleSpin: 2.7,
    },
    {
      id: 2,
      name: "Rising Waters",
      short: "3 · Waters",
      isLevel3: true,
      speedMult: 1.32,
      gustRateMult: 0.8,
      shardRateMult: 0.72,
      scoreMult: 2.0,
      waterRiseRate: 2.8,
      idleSpin: 3.4,
    },
    {
      id: 3,
      name: "Resin Drops",
      short: "4 · Resin",
      isLevel4: true,
      speedMult: 1.4,
      gustRateMult: 0.76,
      shardRateMult: 0.7,
      scoreMult: 2.5,
      waterRiseRate: 2.6,
      idleSpin: 3.8,
    },
    {
      id: 4,
      name: "Rotor Challenge",
      short: "5 · Challenge",
      isLevel5: true,
      speedMult: 1.5,
      gustRateMult: 0.72,
      shardRateMult: 0.65,
      scoreMult: 3.0,
      waterRiseRate: 3.2,
      idleSpin: 4.1,
    },
    {
      id: 5,
      name: "Flooded Controls",
      short: "6 · Flooded",
      isLevel6: true,
      speedMult: 1.55,
      gustRateMult: 0.7,
      shardRateMult: 0.62,
      scoreMult: 3.5,
      waterRiseRate: 3.5,
      idleSpin: 4.3,
    },
    {
      id: 6,
      name: "Resin Storms",
      short: "7 · Storms",
      isLevel7: true,
      speedMult: 1.6,
      gustRateMult: 0.68,
      shardRateMult: 0.6,
      scoreMult: 4.0,
      waterRiseRate: 3.0,
      idleSpin: 4.5,
    },
    {
      id: 7,
      name: "Wind Network",
      short: "8 · Network",
      isLevel8: true,
      speedMult: 1.65,
      gustRateMult: 0.65,
      shardRateMult: 0.58,
      scoreMult: 5.0,
      waterRiseRate: 3.4,
      idleSpin: 4.7,
    },
    {
      id: 8,
      name: "Ancient Mechanism",
      short: "9 · Ancient",
      isLevel9: true,
      speedMult: 1.78,
      gustRateMult: 0.6,
      shardRateMult: 0.52,
      scoreMult: 6.0,
      waterRiseRate: 3.8,
      idleSpin: 5.0,
    },
    {
      id: 9,
      name: "Amber Master",
      short: "10 · Master",
      isLevel10: true,
      speedMult: 1.9,
      gustRateMult: 0.56,
      shardRateMult: 0.48,
      scoreMult: 10.0,
      waterRiseRate: 4.0,
      idleSpin: 5.3,
    },
  ];

  const state = {
    mode: "title", // 'title' | 'playing' | 'paused' | 'gameover'
    menuPanel: "main", // 'main' | 'levels' | 'howto'
    levelIndex: 0,
    time: 0,
    score: 0,
    best: loadBestScore(),
    cups: MAX_CUPS,
    combo: 1,
    comboTimer: 0,
    caught: 0,
    resonance: 0, // 0..100
    waterLevel: 22, // 0..100 cavern water level
    waterRiseTimer: 10, // rises every 10 seconds

    // Anemometer physics
    rotorAngle: 0,
    spinSpeed: 2.2, // rad/s
    peakKnots: 0,
    windKnots: 0,
    cupFlash: 0,
    hitFlash: 0,
    shake: 0,

    // Player ring aim & selectable rotor mechanisms
    // 0: Cup Rotor, 1: Vane Ring (Funnel/Guard), 2: Outer Louver Ring
    selectedRotor: 1,
    rotorSelectPulse: 0,
    ringAngle: -Math.PI / 2,
    targetAngle: -Math.PI / 2,
    ringVel: 0,
    outerAngle: 0,
    outerVel: 0,
    pointerActive: false,

    // Tower wind speed gauges (Current vs Target kt for Cups, Vane, Louver)
    towerCurrent: [12, 12, 12, 12, 12, 12, 12],
    towerTargets: [28, 32, 24, 30, 34, 32, 36],
    equalizeCooldown: 0,
    allEqualized: false,
    items: [],
    resinDrops: [],
    resinTimer: 4.5,
    resinLock: [0, 0, 0], // seconds remaining for each rotor (0=Cups, 1=Vane, 2=Louver)
    particles: [],
    waves: [],
    floatingTexts: [],

    // Spawning
    gustTimer: 0.7,
    shardTimer: 1.9,
    elapsed: 0,
  };

  bestValue.textContent = String(state.best);

  const keys = {
    left: false,
    right: false,
  };

  // -------------------------------------------------------------------------
  // UI Sync Helpers
  // -------------------------------------------------------------------------
  function updateCupDots() {
    const dots = cupDotsEl.querySelectorAll(".cup-dot");
    dots.forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx < state.cups);
      dot.classList.toggle("is-lost", idx >= state.cups);
    });
  }

  function formatTime(totalSeconds) {
    const secs = Math.max(0, Math.floor(totalSeconds));
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function syncPauseButton() {
    const isPaused = state.mode === "paused";
    pauseIconBars.style.display = isPaused ? "none" : "";
    pauseIconPlay.style.display = isPaused ? "" : "none";
    pauseBtn.setAttribute("aria-pressed", String(isPaused));
    pauseBtn.setAttribute("aria-label", isPaused ? "Resume game" : "Pause game");
  }

  function updateHUD() {
    const knots = Math.round(state.windKnots);
    const windRatio = clamp(state.windKnots / 90, 0, 1);
    windValue.textContent = `${knots} kt`;
    const avgTarget = Math.round((state.towerTargets[0] + state.towerTargets[1] + state.towerTargets[2]) / 3);
    windTargetLabel.textContent = `Target ${avgTarget} kt`;
    windGaugeArc.style.strokeDashoffset = String(WIND_ARC_LEN * (1 - windRatio));
    windGaugeNeedle.setAttribute("transform", `rotate(${-90 + windRatio * 180} 58 56)`);

    // Update Tower Wind Gauges (2 in Level 1, 3 in Levels 2-3, 4 in Level 4)
    const curLvl = getCurrentLevel();
    const isTut = !!curLvl.isTutorial;
    const totalTowers = isTut ? 2 : curLvl.isLevel10 ? 7 : curLvl.isLevel8 || curLvl.isLevel9 ? 6 : curLvl.isLevel6 || curLvl.isLevel7 ? 5 : curLvl.isLevel4 || curLvl.isLevel5 ? 4 : 3;
    let syncedCount = 0;
    for (let i = 0; i < totalTowers; i++) {
      const cur = clamp(state.towerCurrent[i], 0, 60);
      const tgt = clamp(state.towerTargets[i], 0, 60);
      const curAngle = -90 + (cur / 60) * 180;
      const tgtAngle = -90 + (tgt / 60) * 180;
      gNeedles[i].setAttribute("transform", `rotate(${curAngle} 32 32)`);
      gTargets[i].setAttribute("transform", `rotate(${tgtAngle} 32 32)`);
      gReads[i].textContent = `${Math.round(cur)}/${Math.round(tgt)}`;
      const isEq = Math.abs(cur - tgt) <= 4.5;
      towerEls[i].classList.toggle("is-equalized", isEq);
      if (isEq) syncedCount++;
    }
    state.allEqualized = syncedCount === totalTowers;
    gaugeRack.classList.toggle("is-all-synced", state.allEqualized);

    timerValue.textContent = formatTime(state.elapsed);
    scoreValue.textContent = String(Math.floor(state.score));
    bestValue.textContent = String(state.best);
    comboValue.textContent = `x${state.combo}`;
    burstFill.style.width = `${clamp(state.resonance, 0, 100)}%`;
    burstWrap.classList.toggle("is-ready", state.resonance >= 100);

    const wPct = clamp(state.waterLevel, 0, 100);
    waterFill.style.height = `${wPct}%`;
    waterValue.textContent = `${Math.round(wPct)}%`;
    waterHud.classList.toggle("is-danger", wPct >= 75);

    // Submerge & disable lower controls when blue water rises high enough
    const isTut = !!getCurrentLevel().isTutorial;
    const burstSubmerged = !isTut && wPct >= 55;
    const rotorSubmerged = !isTut && wPct >= 72;
    burstWrap.classList.toggle("is-submerged", burstSubmerged);
    rotorSelector.classList.toggle("is-submerged", rotorSubmerged);
    rotorBtns.forEach((btn, idx) => {
      const resined = state.resinLock[idx] > 0;
      btn.classList.toggle("is-resined", resined);
      btn.disabled = rotorSubmerged || resined;
    });

    // Display water warning banner at high/critical tide
    const showWarn = !isTut && state.mode === "playing" && wPct >= 60;
    waterWarning.classList.toggle("is-visible", showWarn);
    if (showWarn) {
      waterWarning.textContent = rotorSubmerged
        ? "⚠ CRITICAL TIDE — Lower levers submerged!"
        : "⚠ WATER RISING — Lower levers flooding!";
    }

    // Display resin storm warning indicator when drops are warning/falling
    const hasWarnDrop = state.resinDrops.some((d) => d.phase === "warn");
    const anyLocked = state.resinLock.some((t) => t > 0);
    const showResinWarn = !isTut && state.mode === "playing" && (hasWarnDrop || anyLocked);
    resinWarning.classList.toggle("is-visible", showResinWarn);
    if (showResinWarn) {
      resinWarning.textContent = anyLocked
        ? "⚠ ROTOR BLOCKED — Resin hardening!"
        : "⚠ RESIN STORM — Incoming drops!";
    }
  }

  function selectRotor(index, playSound = true) {
    const idx = clamp(index, 0, 2);
    if (state.selectedRotor !== idx || playSound) {
      state.selectedRotor = idx;
      state.rotorSelectPulse = 1.0;
      if (playSound) audio.playTick();
    }
    rotorBtns.forEach((btn, i) => {
      const active = i === idx;
      btn.classList.toggle("is-selected", active);
      btn.setAttribute("aria-selected", String(active));
    });
  }

  function setHudVisible(visible) {
    const lvl = getCurrentLevel();
    const isTut = !!lvl.isTutorial;
    const isLvl2 = !!lvl.isLevel2;
    const isLvl3 = !!lvl.isLevel3;
    const isLvl4 = !!lvl.isLevel4;
    const isLvl5 = !!lvl.isLevel5;
    const isLvl6 = !!lvl.isLevel6;
    const isLvl7 = !!lvl.isLevel7;
    const isLvl8 = !!lvl.isLevel8;
    const isLvl9 = !!lvl.isLevel9;
    const isLvl10 = !!lvl.isLevel10;
    hud.classList.toggle("is-visible", visible);
    waterHud.classList.toggle("is-visible", visible && !isTut);
    gaugeRack.classList.toggle("is-visible", visible);
    towerEls[2].style.display = isTut ? "none" : "";
    towerEls[3].style.display = isLvl4 || isLvl5 || isLvl6 || isLvl7 || isLvl8 || isLvl9 || isLvl10 ? "" : "none";
    towerEls[4].style.display = isLvl6 || isLvl7 || isLvl8 || isLvl9 || isLvl10 ? "" : "none";
    towerEls[5].style.display = isLvl8 || isLvl9 || isLvl10 ? "" : "none";
    towerEls[6].style.display = isLvl10 ? "" : "none";
    rotorBtns[1].style.display = isTut ? "none" : "";
    rotorBtns[2].style.display = isTut || isLvl2 ? "none" : "";
    rotorSelector.classList.toggle("is-visible", visible);
    tutorialBanner.classList.toggle("is-visible", visible && (isTut || isLvl2 || isLvl3 || isLvl4 || isLvl5 || isLvl6 || isLvl7 || isLvl8 || isLvl9 || isLvl10));
    if (isTut) {
      tutorialBanner.innerHTML =
        '<strong>First Breeze:</strong> Drag the <em>Cup Rotor</em> (or press <em>A / D</em>) until both tower gauges match!';
    } else if (isLvl2) {
      tutorialBanner.innerHTML =
        '<strong>Wind Connection:</strong> Adjust <em>Cups (1)</em> &amp; <em>Vane (2)</em> to equalize all 3 tower gauges!';
    } else if (isLvl3) {
      tutorialBanner.innerHTML =
        '<strong>Rising Waters:</strong> Adjust all <em>3 rotors</em> before the tide submerges lower levers!';
    } else if (isLvl4) {
      tutorialBanner.innerHTML =
        '<strong>Resin Drops:</strong> Dodge falling resin &amp; equalize all <em>4 tower gauges</em> to win!';
    } else if (isLvl5) {
      tutorialBanner.innerHTML =
        '<strong>Rotor Challenge:</strong> Fast water cycle — balance all <em>3 rotors</em> to sync all <em>4 towers</em>!';
    } else if (isLvl6) {
      tutorialBanner.innerHTML =
        '<strong>Flooded Controls:</strong> High tide! Use upper wind paths to equalize all <em>5 tower gauges</em>!';
    } else if (isLvl7) {
      tutorialBanner.innerHTML =
        '<strong>Resin Storms:</strong> Watch warning lines &amp; balance all <em>5 towers</em> between resin volleys!';
    } else if (isLvl8) {
      tutorialBanner.innerHTML =
        '<strong>Wind Network:</strong> Master rising water &amp; resin storms to sync all <em>6 tower gauges</em>!';
    } else if (isLvl9) {
      tutorialBanner.innerHTML =
        '<strong>Ancient Mechanism:</strong> Rapid hazards — tune all <em>3 interconnected rotors</em> to high target speeds!';
    } else if (isLvl10) {
      tutorialBanner.innerHTML =
        '<strong>Amber Master:</strong> Final challenge — equalize all <em>7 tower gauges</em> amidst water &amp; resin storms!';
    }
    if (!visible) {
      waterWarning.classList.remove("is-visible");
      resinWarning.classList.remove("is-visible");
    }
    burstWrap.classList.toggle("is-visible", visible && !isTut);
  }

  function completeLevel() {
    if (state.mode !== "playing") return;
    const lvl = getCurrentLevel();
    state.mode = "gameover";
    if (Math.floor(state.score) > state.best) {
      state.best = Math.floor(state.score);
      saveBestScore(state.best);
    }
    // Save progressive unlock + 1-3 stars based on remaining cups
    const earnedStars = clamp(state.cups, 1, 3);
    progress.stars[state.levelIndex] = Math.max(progress.stars[state.levelIndex] || 0, earnedStars);
    progress.unlocked = Math.max(progress.unlocked, Math.min(LEVELS.length, state.levelIndex + 2));
    saveProgress(progress);
    syncLevelCards();

    completeLevelLabel.textContent = `Level ${state.levelIndex + 1} · ${lvl.name}`;
    completeTime.textContent = formatTime(state.elapsed);
    completeScore.textContent = String(Math.floor(state.score));
    nextLevelBtn.style.display = state.levelIndex < LEVELS.length - 1 ? "" : "none";

    audio.playLevelComplete();
    state.waves.push({ r: view.rotorRadius * 0.5, maxR: Math.max(view.width, view.height) * 0.72, alpha: 0.95 });
    spawnParticles(view.cx, view.cy, 36, "#ffe28a", 80, 260, 2.2, 5.2, 0.38, 0.9);
    spawnParticles(view.cx, view.cy, 28, "#72d6ce", 70, 240, 2.2, 5, 0.35, 0.8);
    syncPauseButton();
    setHudVisible(false);
    levelCompleteOverlay.classList.add("is-visible");
  }

  function togglePause() {
    if (state.mode === "playing") {
      const lvl = getCurrentLevel();
      state.mode = "paused";
      keys.left = false;
      keys.right = false;
      pauseLevelLabel.textContent = `Level ${state.levelIndex + 1} · ${lvl.name}`;
      pauseTime.textContent = formatTime(state.elapsed);
      pauseScore.textContent = String(Math.floor(state.score));
      syncPauseButton();
      pauseOverlay.classList.add("is-visible");
    } else if (state.mode === "paused") {
      state.mode = "playing";
      lastTime = performance.now();
      syncPauseButton();
      pauseOverlay.classList.remove("is-visible");
    }
  }

  function getCurrentLevel() {
    return LEVELS[state.levelIndex] || LEVELS[0];
  }

  function showMenuPanel(panelName) {
    state.menuPanel = panelName;
    mainMenuPanel.classList.toggle("is-active", panelName === "main");
    levelMenuPanel.classList.toggle("is-active", panelName === "levels");
    howToMenuPanel.classList.toggle("is-active", panelName === "howto");
  }

  function syncLevelCards() {
    levelCards.forEach((card, idx) => {
      const isLocked = idx + 1 > progress.unlocked;
      const isSelected = idx === state.levelIndex;
      const stars = clamp(Number(progress.stars[idx] || 0), 0, 3);
      card.classList.toggle("is-locked", isLocked);
      card.classList.toggle("is-selected", isSelected && !isLocked);
      card.disabled = isLocked;
      card.setAttribute("aria-checked", String(isSelected));
      card.setAttribute("aria-disabled", String(isLocked));

      let statusEl = card.querySelector(".level-stars, .level-lock-icon");
      if (!statusEl) {
        statusEl = document.createElement("span");
        const head = card.querySelector(".level-card-head");
        const mult = card.querySelector(".level-mult");
        if (head && mult) head.insertBefore(statusEl, mult);
      }
      if (isLocked) {
        statusEl.className = "level-lock-icon";
        statusEl.textContent = "🔒";
        statusEl.title = "Complete previous level to unlock";
      } else {
        statusEl.className = "level-stars";
        statusEl.title = `${stars} of 3 stars`;
        statusEl.innerHTML = [1, 2, 3]
          .map((n) => `<span class="${n <= stars ? "is-earned" : ""}">★</span>`)
          .join("");
      }
    });
  }

  function selectLevel(index) {
    const safeIdx = clamp(index, 0, Math.min(progress.unlocked - 1, LEVELS.length - 1));
    state.levelIndex = safeIdx;
    const lvl = LEVELS[safeIdx];
    selectedLevelText.textContent = `Level ${safeIdx + 1} · ${lvl.name}`;
    hudLevelValue.textContent = lvl.short;
    syncLevelCards();
  }

  function returnToMenu() {
    state.mode = "title";
    state.items.length = 0;
    state.resinDrops.length = 0;
    state.resinTimer = lvl.isLevel7 ? 2.0 : lvl.isLevel3 ? 3.4 : 4.8;
    state.resinLock = [0, 0, 0];
    state.particles.length = 0;
    state.waves.length = 0;
    state.floatingTexts.length = 0;
    state.combo = 1;
    state.comboTimer = 0;
    state.waterLevel = 22;
    state.hitFlash = 0;
    state.cupFlash = 0;
    state.shake = 0;
    keys.left = false;
    keys.right = false;

    syncPauseButton();
    setHudVisible(false);
    pauseOverlay.classList.remove("is-visible");
    levelCompleteOverlay.classList.remove("is-visible");
    gameOverOverlay.classList.remove("is-visible");
    showMenuPanel("main");
    titleOverlay.classList.add("is-visible");
  }

  function startGame() {
    const lvl = getCurrentLevel();
    audio.unlock();
    state.mode = "playing";
    state.score = 0;
    state.cups = MAX_CUPS;
    state.combo = 1;
    state.comboTimer = 0;
    state.caught = 0;
    state.resonance = 0;
    state.waterLevel = lvl.isTutorial ? 0 : lvl.isLevel10 ? 44 : lvl.isLevel9 ? 40 : lvl.isLevel8 ? 36 : lvl.isLevel6 ? 46 : lvl.isLevel3 ? 32 : 22;
    state.waterRiseTimer = lvl.isLevel9 || lvl.isLevel10 ? 6 : lvl.isLevel5 || lvl.isLevel6 || lvl.isLevel8 ? 7 : 10;
    state.towerTargets = lvl.isTutorial
      ? [24, 24, 24, 24, 24, 24, 24]
      : lvl.isLevel2
      ? [26, 34, 20, 30, 34, 32, 36]
      : lvl.isLevel4
      ? [24, 30, 22, 28, 34, 32, 36]
      : lvl.isLevel5
      ? [28, 36, 24, 30, 34, 32, 36]
      : lvl.isLevel6
      ? [32, 38, 22, 30, 34, 32, 36]
      : lvl.isLevel8
      ? [30, 36, 26, 32, 34, 28, 36]
      : lvl.isLevel9
      ? [34, 42, 28, 36, 38, 32, 36]
      : lvl.isLevel10
      ? [36, 44, 30, 38, 40, 34, 36]
      : [28, 32, 24, 30, 34, 32, 36];
    state.towerCurrent = [8, 8, 8, 8, 8, 8, 8];
    state.equalizeCooldown = 0;
    state.allEqualized = false;
    state.spinSpeed = lvl.idleSpin;
    selectRotor(lvl.isTutorial ? 0 : 1, false);
    state.peakKnots = 0;
    state.windKnots = 0;
    state.cupFlash = 0;
    state.hitFlash = 0;
    state.shake = 0;
    state.elapsed = 0;
    state.gustTimer = 0.45 * lvl.gustRateMult;
    state.shardTimer = 1.65 * lvl.shardRateMult;
    state.items.length = 0;
    state.resinDrops.length = 0;
    state.resinTimer = lvl.isLevel7 ? 2.0 : lvl.isLevel3 ? 3.4 : 4.8;
    state.resinLock = [0, 0, 0];
    state.particles.length = 0;
    state.waves.length = 0;
    state.floatingTexts.length = 0;
    keys.left = false;
    keys.right = false;

    hudLevelValue.textContent = lvl.short;
    syncPauseButton();
    updateCupDots();
    updateHUD();

    titleOverlay.classList.remove("is-visible");
    pauseOverlay.classList.remove("is-visible");
    levelCompleteOverlay.classList.remove("is-visible");
    gameOverOverlay.classList.remove("is-visible");
    setHudVisible(true);
  }

  function endGame() {
    state.mode = "gameover";
    if (Math.floor(state.score) > state.best) {
      state.best = Math.floor(state.score);
      saveBestScore(state.best);
    }

    finalScore.textContent = String(Math.floor(state.score));
    finalBest.textContent = String(state.best);
    finalPeak.textContent = `${Math.round(state.peakKnots)} kt`;
    finalCaught.textContent = String(state.caught);

    syncPauseButton();
    setHudVisible(false);
    pauseOverlay.classList.remove("is-visible");
    gameOverOverlay.classList.add("is-visible");
  }

  // -------------------------------------------------------------------------
  // Spawning & Effects
  // -------------------------------------------------------------------------
  function spawnEntity(kind) {
    const angle = rand(0, TWO_PI);
    const spawnDist = Math.hypot(view.width, view.height) * 0.56 + 34;
    const x = view.cx + Math.cos(angle) * spawnDist;
    const y = view.cy + Math.sin(angle) * spawnDist;

    const lvl = getCurrentLevel();
    const difficulty = clamp(state.elapsed / 70, 0, 1);
    const baseSpeed = (kind === "gust"
      ? lerp(155, 290, difficulty) * rand(0.92, 1.15)
      : lerp(135, 255, difficulty) * rand(0.9, 1.12)) * lvl.speedMult * view.scale;

    // Slight tangential swirl for gusts so the cavern feels windy
    const dirX = (view.cx - x) / spawnDist;
    const dirY = (view.cy - y) / spawnDist;

    state.items.push({
      kind, // 'gust' | 'shard'
      x,
      y,
      vx: dirX * baseSpeed,
      vy: dirY * baseSpeed,
      r: (kind === "gust" ? 13 : 12) * view.scale,
      angle: Math.atan2(dirY, dirX),
      spin: rand(-4.5, 4.5),
      rot: rand(0, TWO_PI),
      trail: [],
    });
  }

  function spawnParticles(x, y, count, color, speedMin, speedMax, sizeMin, sizeMax, lifeMin, lifeMax) {
    for (let i = 0; i < count; i++) {
      const a = rand(0, TWO_PI);
      const sp = rand(speedMin, speedMax) * view.scale;
      const life = rand(lifeMin, lifeMax);
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: rand(sizeMin, sizeMax) * view.scale,
        color,
        life,
        maxLife: life,
      });
    }
  }

  function spawnFloatingText(x, y, text, color) {
    state.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 0.78,
      maxLife: 0.78,
    });
  }

  function triggerResonanceBurst() {
    if (state.mode !== "playing" || state.resonance < 100) return;

    state.resonance = 0;
    state.waterLevel = Math.max(8, state.waterLevel - 24);
    state.spinSpeed = Math.max(state.spinSpeed + 10, 18);
    state.cupFlash = 1.0;
    state.shake = Math.max(state.shake, 11);
    audio.playBurst();

    const maxWaveR = Math.max(view.width, view.height) * 0.65;
    state.waves.push({ r: view.rotorRadius * 0.7, maxR: maxWaveR, alpha: 0.95 });

    let bonus = 0;
    for (let i = state.items.length - 1; i >= 0; i--) {
      const it = state.items[i];
      if (it.kind === "shard") {
        spawnParticles(it.x, it.y, 12, "#ffd166", 70, 210, 2, 4.2, 0.25, 0.65);
        bonus += 25;
        state.items.splice(i, 1);
      } else {
        spawnParticles(it.x, it.y, 10, "#fff2be", 50, 150, 2, 4, 0.25, 0.55);
        bonus += 15;
        state.items.splice(i, 1);
      }
    }

    const totalBonus = 100 + bonus;
    state.score += totalBonus;
    spawnFloatingText(view.cx, view.cy - view.rotorRadius * 1.35, `RESONANCE +${totalBonus}`, "#fff3bd");
    updateHUD();
  }

  // Dedicated wind-flow particles traveling between connected rotors
  const windParticles = [];

  function spawnWindStreamParticle() {
    const startAngle = state.outerAngle + (Math.floor(Math.random() * 4) * Math.PI) / 2 + Math.PI / 4 + rand(-0.28, 0.28);
    windParticles.push({
      angle: startAngle,
      r: view.outerRadius * rand(0.96, 1.06),
      speed: rand(70, 130) * view.scale,
      swirl: rand(-1.2, 1.2),
      alpha: rand(0.35, 0.85),
      size: rand(1.4, 2.8) * view.scale,
      life: 1.0,
    });
  }

  function computeWindAlignment() {
    // Measures how well the Outer Louver gaps align with the Vane Ring funnel
    let bestGap = Math.PI;
    for (let i = 0; i < 4; i++) {
      const gapAngle = state.outerAngle + (i * Math.PI) / 2 + Math.PI / 4;
      const d = Math.abs(angleDiff(gapAngle, state.ringAngle));
      if (d < bestGap) bestGap = d;
    }
    return clamp(1 - bestGap / (Math.PI / 4), 0, 1);
  }

  // -------------------------------------------------------------------------
  // Update Loop
  // -------------------------------------------------------------------------
  function update(dt) {
    if (state.mode === "paused") {
      audio.updateWind(0.08, false);
      return;
    }

    state.time += dt;

    // Animate ambient dust motes & wind ribbons steered by rotor direction
    const spinDir = state.spinSpeed >= 0 ? 1 : -1;
    const windBoost = 1 + clamp(Math.abs(state.spinSpeed) / 16, 0, 2.2);
    const windBiasY = Math.sin(state.ringAngle) * 0.45 + Math.sin(state.outerAngle) * 0.25;
    for (const m of motes) {
      m.x += m.vx * spinDir * windBoost * dt;
      m.y += (m.vy + windBiasY * 42 + Math.sin(state.time * 1.4 + m.phase) * 14) * dt;
      if (m.x > view.width + 12) m.x = -12;
      if (m.x < -12) m.x = view.width + 12;
      if (m.y < -12) m.y = view.height + 12;
      if (m.y > view.height + 12) m.y = -12;
    }

    for (const wr of windRibbons) {
      wr.x += wr.speed * spinDir * windBoost * dt;
      if (spinDir > 0 && wr.x - wr.len > view.width + 40) {
        wr.x = -wr.len * 0.4;
        wr.y = rand(view.height * 0.14, view.height * 0.86);
      } else if (spinDir < 0 && wr.x + wr.len < -40) {
        wr.x = view.width + wr.len * 0.4;
        wr.y = rand(view.height * 0.14, view.height * 0.86);
      }
    }

    // Rotor mechanism rotation controls (supports selected rotor + inertia)
    state.rotorSelectPulse = Math.max(0, state.rotorSelectPulse - dt * 2.4);

    if (state.mode === "playing") {
      const turnRate = 4.6;
      const keyDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      if (keyDir !== 0) {
        state.pointerActive = false;
        if (state.selectedRotor === 0) {
          state.spinSpeed = clamp(state.spinSpeed + keyDir * 12 * dt, -26, 28);
        } else if (state.selectedRotor === 1) {
          state.targetAngle = normalizeAngle(state.targetAngle + keyDir * turnRate * dt);
        } else {
          state.outerVel = clamp(state.outerVel + keyDir * 9 * dt, -7.5, 7.5);
        }
      }

      if (!drag.active) {
        const diff = angleDiff(state.targetAngle, state.ringAngle);
        state.ringAngle = normalizeAngle(state.ringAngle + diff * Math.min(1, dt * 16));
      }

      // Smooth angular velocity inertia on ring & outer louver ring
      state.ringAngle = normalizeAngle(state.ringAngle + state.ringVel * dt);
      state.ringVel *= Math.pow(0.08, dt);

      state.outerAngle = normalizeAngle(state.outerAngle + state.outerVel * dt);
      state.outerVel *= Math.pow(0.14, dt);
    } else {
      // Gentle showcase rotation on title / gameover
      state.ringAngle = normalizeAngle(state.ringAngle + 0.35 * dt);
      state.outerAngle = normalizeAngle(state.outerAngle - 0.14 * dt);
    }

    // Connected-rotor wind alignment & dynamic wind speed modulation
    const windAlign = computeWindAlignment();
    const idleSpin = (state.mode === "playing" ? 1.8 : 2.1) + windAlign * 2.2;
    if (!drag.active || state.selectedRotor !== 0) {
      state.spinSpeed = lerp(state.spinSpeed, idleSpin, dt * 0.42);
    }
    state.rotorAngle = (state.rotorAngle + state.spinSpeed * dt) % TWO_PI;

    // Update simulated wind particles flowing Outer Louver -> Vane -> Cup Rotor
    const targetCount = Math.round(18 + windAlign * 26);
    if (windParticles.length < targetCount && Math.random() < 0.65) {
      spawnWindStreamParticle();
    }
    const flowDir = state.spinSpeed >= 0 ? 1 : -1;
    const flowMult = 0.75 + windAlign * 1.15 + clamp(Math.abs(state.spinSpeed) / 14, 0, 1.2);
    for (let i = windParticles.length - 1; i >= 0; i--) {
      const wp = windParticles[i];
      wp.r -= wp.speed * flowMult * dt;
      // Curve gently toward the Vane Ring funnel angle as wind travels inward
      const pull = angleDiff(state.ringAngle, wp.angle);
      wp.angle = normalizeAngle(wp.angle + (pull * 1.8 + wp.swirl * flowDir * 0.65) * dt);
      wp.life = clamp((wp.r - view.rotorRadius * 0.5) / (view.outerRadius - view.rotorRadius * 0.5), 0, 1);
      if (wp.r <= view.rotorRadius * 0.55) {
        windParticles.splice(i, 1);
      }
    }

    // Update tower gauge currents from connected rotor mechanics
    const curLvl = getCurrentLevel();
    if (curLvl.isTutorial) {
      const cupSpeed = clamp(Math.abs(state.spinSpeed) * 2.4, 0, 60);
      state.towerCurrent[0] = lerp(state.towerCurrent[0], cupSpeed, Math.min(1, dt * 4));
      state.towerCurrent[1] = lerp(state.towerCurrent[1], cupSpeed, Math.min(1, dt * 4));
      if (state.mode === "playing" && state.allEqualized && state.elapsed > 0.6) {
        state.score += 200;
        completeLevel();
        return;
      }
    } else {
      const t0Target = clamp(Math.abs(state.spinSpeed) * 2.4 + windAlign * 10, 0, 60);
      const t1Target = clamp(state.windKnots * 0.65 + (1 - Math.abs(Math.sin(state.ringAngle))) * 14, 0, 60);
      const t2Target = clamp(windAlign * 34 + Math.abs(state.outerVel) * 3.5 + 8, 0, 60);
      state.towerCurrent[0] = lerp(state.towerCurrent[0], t0Target, Math.min(1, dt * 4));
      state.towerCurrent[1] = lerp(state.towerCurrent[1], t1Target, Math.min(1, dt * 4));
      state.towerCurrent[2] = lerp(state.towerCurrent[2], t2Target, Math.min(1, dt * 4));
      const t3Target = clamp((t0Target + t1Target + t2Target) / 3, 0, 60);
      state.towerCurrent[3] = lerp(state.towerCurrent[3], t3Target, Math.min(1, dt * 4));
      const t4Target = clamp(t3Target * 0.85 + windAlign * 12, 0, 60);
      state.towerCurrent[4] = lerp(state.towerCurrent[4], t4Target, Math.min(1, dt * 4));
      const t5Target = clamp((t0Target + t2Target + t4Target) / 3, 0, 60);
      state.towerCurrent[5] = lerp(state.towerCurrent[5], t5Target, Math.min(1, dt * 4));
      const t6Target = clamp((t1Target + t3Target + t5Target) / 3 + windAlign * 6, 0, 60);
      state.towerCurrent[6] = lerp(state.towerCurrent[6], t6Target, Math.min(1, dt * 4));

      if (state.equalizeCooldown > 0) {
        state.equalizeCooldown -= dt;
      } else if (state.mode === "playing" && state.allEqualized) {
        if ((curLvl.isLevel2 || curLvl.isLevel4 || curLvl.isLevel5 || curLvl.isLevel6 || curLvl.isLevel7 || curLvl.isLevel8 || curLvl.isLevel9 || curLvl.isLevel10) && state.elapsed > 0.8) {
          state.score += curLvl.isLevel10 ? 1200 : curLvl.isLevel9 ? 900 : curLvl.isLevel8 ? 800 : curLvl.isLevel7 ? 700 : curLvl.isLevel6 ? 600 : curLvl.isLevel5 ? 500 : curLvl.isLevel4 ? 400 : 300;
          completeLevel();
          return;
        }
        state.equalizeCooldown = 4.5;
        state.score += 250;
        state.waterLevel = Math.max(6, state.waterLevel - 20);
        audio.playBurst();
        spawnParticles(view.cx, view.cy, 22, "#72d6ce", 70, 220, 2, 4.5, 0.3, 0.7);
        spawnFloatingText(view.cx, view.cy - view.rotorRadius * 1.4, "GAUGES EQUALIZED +250", "#b7fff8");
        // Shift to a fresh set of target wind speeds
        state.towerTargets = [
          Math.round(rand(16, 40)),
          Math.round(rand(16, 40)),
          Math.round(rand(14, 38)),
        ];
      }
    }

    state.windKnots = clamp((Math.abs(state.spinSpeed) - 0.8) * 3.8 + windAlign * 14, 0, 120);
    if (state.mode === "playing" && state.windKnots > state.peakKnots) {
      state.peakKnots = state.windKnots;
    }

    audio.updateWind(clamp(state.spinSpeed / 22, 0, 1), state.mode === "playing");

    // Decay screen flashes & shake
    state.cupFlash = Math.max(0, state.cupFlash - dt * 2.8);
    state.hitFlash = Math.max(0, state.hitFlash - dt * 2.6);
    state.shake = Math.max(0, state.shake - dt * 28);

    // Waves
    for (let i = state.waves.length - 1; i >= 0; i--) {
      const wv = state.waves[i];
      wv.r += Math.max(view.width, view.height) * 1.15 * dt;
      wv.alpha = clamp(1 - wv.r / wv.maxR, 0, 1);
      if (wv.alpha <= 0.01) state.waves.splice(i, 1);
    }

    // Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
    }

    // Floating texts
    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.life -= dt;
      ft.y -= 38 * dt;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }

    if (state.mode !== "playing") return;

    // Combo decay & passive wind-score trickle
    state.elapsed += dt;
    state.score += state.windKnots * 0.09 * dt;

    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) {
        state.combo = 1;
      }
    }

    // Water rises every 10 seconds on non-tutorial levels
    const lvl = getCurrentLevel();
    if (!lvl.isTutorial && state.mode === "playing") {
      state.waterRiseTimer -= dt;
      if (state.waterRiseTimer <= 0) {
        state.waterRiseTimer = lvl.isLevel9 ? 6 : lvl.isLevel5 || lvl.isLevel6 || lvl.isLevel8 ? 7 : 10;
        const surge = lvl.isLevel9 ? 16 : lvl.isLevel5 ? 14 : lvl.isLevel2 ? 10 : 12;
        state.waterLevel = clamp(state.waterLevel + surge, 0, 100);
        audio.playWaterRise();
        spawnFloatingText(view.cx, view.height * 0.72, `WATER RISING +${surge}%`, "#7fd0ff");
      }
    }
    const windCalmFactor = 1.25 - clamp(state.windKnots / 70, 0, 0.75);
    state.waterLevel = clamp(state.waterLevel + lvl.waterRiseRate * windCalmFactor * dt * 0.35, 0, 100);
    if (state.waterLevel >= 100) {
      state.waterLevel = 62;
      state.cups -= 1;
      state.combo = 1;
      state.comboTimer = 0;
      state.hitFlash = 0.9;
      state.shake = 10;
      audio.playHit();
      spawnFloatingText(view.cx, view.cy - view.rotorRadius * 1.15, "FLOOD SURGE", "#72d6ce");
      updateCupDots();
      if (state.cups <= 0) {
        updateHUD();
        endGame();
        return;
      }
    }

    // Decay hardened resin lock timers on each rotor
    for (let r = 0; r < 3; r++) {
      if (state.resinLock[r] > 0) {
        state.resinLock[r] = Math.max(0, state.resinLock[r] - dt);
      }
    }

    // Spawn & update falling amber resin drops (non-tutorial levels)
    if (!lvl.isTutorial && state.mode === "playing") {
      state.resinTimer -= dt;
      if (state.resinTimer <= 0) {
        state.resinTimer = (lvl.isLevel10 ? 1.5 : lvl.isLevel9 ? 1.7 : lvl.isLevel7 || lvl.isLevel8 ? 2.1 : lvl.isLevel4 ? 2.3 : lvl.isLevel3 ? 3.6 : 5.2) * rand(0.75, 1.2);
        const volleyCount = lvl.isLevel9 || lvl.isLevel10 ? 3 : lvl.isLevel7 || lvl.isLevel8 ? 2 + (Math.random() < 0.45 ? 1 : 0) : 1;
        for (let v = 0; v < volleyCount; v++) {
          const dropX = view.cx + rand(-view.outerRadius * 1.15, view.outerRadius * 1.15);
          const patterns = ["sway", "diagonal", "fast"];
          const pattern = lvl.isLevel7 || lvl.isLevel8 || lvl.isLevel9 || lvl.isLevel10 ? patterns[Math.floor(Math.random() * patterns.length)] : "sway";
          state.resinDrops.push({
            x: dropX,
            y: view.height * 0.06,
            vy: 0,
            vx: pattern === "diagonal" ? rand(-75, 75) * view.scale : 0,
            r: rand(7.5, 11.5) * view.scale,
            warnTimer: rand(0.9, 1.3),
            phase: "warn", // 'warn' | 'fall'
            pattern,
            swayAmp: pattern === "sway" ? rand(14, 38) * view.scale : 0,
            swayFreq: rand(2.2, 4.2),
            swayPhase: rand(0, TWO_PI),
            baseX: dropX,
          });
        }
      }
    }

    for (let i = state.resinDrops.length - 1; i >= 0; i--) {
      const rd = state.resinDrops[i];
      if (rd.phase === "warn") {
        rd.warnTimer -= dt;
        if (rd.warnTimer <= 0) {
          rd.phase = "fall";
          rd.vy = (rd.pattern === "fast" ? 190 : 90) * view.scale;
          audio.playResinFall();
        }
        continue;
      }

      rd.vy += (rd.pattern === "fast" ? 640 : 420) * view.scale * dt;
      rd.y += rd.vy * dt;
      if (rd.pattern === "diagonal") {
        rd.x += rd.vx * dt;
      } else {
        rd.x = rd.baseX + Math.sin(state.time * rd.swayFreq + rd.swayPhase) * rd.swayAmp;
      }

      const dist = Math.hypot(rd.x - view.cx, rd.y - view.cy);
      if (dist <= view.rotorRadius * 1.12) {
        state.resinLock[0] = 3.0;
        state.spinSpeed *= 0.45;
        spawnParticles(rd.x, rd.y, 12, "#f7a828", 40, 140, 2, 4.2, 0.25, 0.6);
        spawnFloatingText(rd.x, rd.y - 12, "CUPS RESINED!", "#ffd278");
        audio.playHit();
        state.resinDrops.splice(i, 1);
      } else if (Math.abs(dist - view.ringRadius) <= 14 * view.scale) {
        state.resinLock[1] = 2.8;
        spawnParticles(rd.x, rd.y, 10, "#f7a828", 40, 130, 1.8, 3.8, 0.22, 0.55);
        spawnFloatingText(rd.x, rd.y - 12, "VANE RESINED!", "#ffd278");
        audio.playDeflect();
        state.resinDrops.splice(i, 1);
      } else if (Math.abs(dist - view.outerRadius) <= 12 * view.scale && !lvl.isLevel2) {
        state.resinLock[2] = 2.6;
        spawnParticles(rd.x, rd.y, 10, "#f7a828", 40, 120, 1.8, 3.6, 0.2, 0.5);
        spawnFloatingText(rd.x, rd.y - 12, "LOUVER RESINED!", "#ffd278");
        audio.playDeflect();
        state.resinDrops.splice(i, 1);
      } else if (rd.y >= view.height - 16) {
        spawnParticles(rd.x, rd.y, 8, "#f0a22e", 30, 100, 1.6, 3.2, 0.2, 0.45);
        state.resinDrops.splice(i, 1);
      }
    }

    const difficulty = clamp(state.elapsed / 75, 0, 1);
    state.gustTimer -= dt;
    if (state.gustTimer <= 0) {
      spawnEntity("gust");
      state.gustTimer = lerp(1.12, 0.56, difficulty) * lvl.gustRateMult * rand(0.82, 1.18);
    }

    state.shardTimer -= dt;
    if (state.shardTimer <= 0) {
      spawnEntity("shard");
      state.shardTimer = lerp(2.1, 0.92, difficulty) * lvl.shardRateMult * rand(0.8, 1.2);
    }

    // Update items & handle ring/rotor collisions
    const guardAngle = normalizeAngle(state.ringAngle + Math.PI);

    for (let i = state.items.length - 1; i >= 0; i--) {
      const it = state.items[i];
      it.trail.push({ x: it.x, y: it.y });
      if (it.trail.length > 9) it.trail.shift();

      it.x += it.vx * dt;
      it.y += it.vy * dt;
      it.rot += it.spin * dt;

      const dx = it.x - view.cx;
      const dy = it.y - view.cy;
      const dist = Math.hypot(dx, dy);
      const itemAngle = Math.atan2(dy, dx);

      // Check collision with the Outer Brass Louver Baffle Fins (Mechanism 2)
      const outerBand = 12 * view.scale;
      if (it.kind === "shard" && dist <= view.outerRadius + outerBand && dist >= view.outerRadius - outerBand) {
        let hitFin = false;
        for (let f = 0; f < 4; f++) {
          const finAngle = state.outerAngle + (f * Math.PI) / 2;
          if (Math.abs(angleDiff(itemAngle, finAngle)) <= 0.24) {
            hitFin = true;
            break;
          }
        }
        if (hitFin) {
          state.score += 10;
          state.resonance = Math.min(100, state.resonance + 4);
          state.waterLevel = Math.max(6, state.waterLevel - 2);
          state.shake = Math.max(state.shake, 3.2);
          audio.playDeflect();
          spawnParticles(it.x, it.y, 12, "#ffd166", 70, 210, 1.6, 3.4, 0.16, 0.42);
          spawnFloatingText(it.x, it.y, "DEFLECTED", "#ffd97d");
          state.items.splice(i, 1);
          continue;
        }
      }

      // Check collision with the player's orbiting ring
      const ringBand = 16 * view.scale;
      if (dist <= view.ringRadius + ringBand && dist >= view.ringRadius - ringBand) {
        const diffFunnel = Math.abs(angleDiff(itemAngle, state.ringAngle));
        const diffGuard = Math.abs(angleDiff(itemAngle, guardAngle));

        if (it.kind === "gust" && diffFunnel <= FUNNEL_HALF_ARC) {
          // Funnel caught an amber gust!
          state.caught += 1;
          state.combo = Math.min(state.combo + 1, 12);
          state.comboTimer = 4.2;
          const pts = Math.round(20 * state.combo * lvl.scoreMult);
          state.score += pts;
          state.spinSpeed = Math.min(state.spinSpeed + 2.8, 28);
          state.resonance = Math.min(100, state.resonance + 12);
          state.waterLevel = Math.max(6, state.waterLevel - 6);
          state.cupFlash = 0.85;
          audio.playCatch(state.combo);
          spawnParticles(it.x, it.y, 16, "#ffdb78", 65, 220, 2, 4.5, 0.22, 0.55);
          spawnFloatingText(it.x, it.y, `+${pts}`, "#ffe89e");
          state.items.splice(i, 1);
          continue;
        }

        if (it.kind === "shard" && diffGuard <= GUARD_HALF_ARC) {
          // Bronze guard deflected an obsidian shard!
          state.score += 15;
          state.resonance = Math.min(100, state.resonance + 6);
          state.waterLevel = Math.max(6, state.waterLevel - 2);
          state.shake = Math.max(state.shake, 4.5);
          audio.playDeflect();
          spawnParticles(it.x, it.y, 14, "#f4a842", 80, 240, 1.8, 3.8, 0.18, 0.45);
          spawnFloatingText(it.x, it.y, "BLOCKED", "#f6c166");
          state.items.splice(i, 1);
          continue;
        }
      }

      // Check arrival at the central anemometer rotor
      if (dist <= view.rotorRadius + it.r * 0.55) {
        if (it.kind === "gust") {
          // Smaller passive spin when a gust hits cups directly
          state.caught += 1;
          const pts = 10;
          state.score += pts;
          state.spinSpeed = Math.min(state.spinSpeed + 1.4, 28);
          state.resonance = Math.min(100, state.resonance + 5);
          state.waterLevel = Math.max(6, state.waterLevel - 3);
          state.cupFlash = 0.45;
          audio.playCatch(1);
          spawnParticles(it.x, it.y, 10, "#ffd470", 40, 140, 1.8, 3.6, 0.2, 0.45);
        } else {
          // Obsidian shard cracked an amber cup!
          state.cups -= 1;
          state.combo = 1;
          state.comboTimer = 0;
          state.waterLevel = clamp(state.waterLevel + 10, 0, 100);
          state.spinSpeed = Math.max(1.4, state.spinSpeed * 0.55);
          state.hitFlash = 1.0;
          state.shake = 13;
          audio.playHit();
          spawnParticles(it.x, it.y, 24, "#e25d3b", 75, 270, 2.2, 5.2, 0.28, 0.72);
          spawnFloatingText(view.cx, view.cy - view.rotorRadius * 1.1, "CUP CRACKED", "#ff8e70");
          updateCupDots();
          if (state.cups <= 0) {
            state.items.splice(i, 1);
            updateHUD();
            endGame();
            return;
          }
        }
        state.items.splice(i, 1);
      }
    }

    updateHUD();
  }

  // -------------------------------------------------------------------------
  // Rendering
  // -------------------------------------------------------------------------
  function drawAmbientEffects() {
    // Subtle breathing glow & tiny shimmer around background amber crystals
    for (const c of crystalPositions) {
      const pulse = 0.08 + Math.sin(state.time * 1.9 + c.phase) * 0.055;
      const g = ctx.createRadialGradient(c.x, c.y, 2, c.x, c.y, c.r * 1.25);
      g.addColorStop(0, `rgba(255, 214, 102, ${pulse * 1.4})`);
      g.addColorStop(0.55, `rgba(240, 150, 32, ${pulse * 0.6})`);
      g.addColorStop(1, "rgba(255, 160, 40, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r * 1.25, 0, TWO_PI);
      ctx.fill();
    }

    // Soft glowing cavern atmosphere pulse
    const ambPulse = 0.04 + Math.sin(state.time * 0.9) * 0.025;
    const ambGrad = ctx.createRadialGradient(view.cx, view.cy * 0.85, 20, view.cx, view.cy * 0.85, Math.max(view.width, view.height) * 0.52);
    ambGrad.addColorStop(0, `rgba(255, 198, 84, ${ambPulse})`);
    ambGrad.addColorStop(1, "rgba(255, 140, 20, 0)");
    ctx.fillStyle = ambGrad;
    ctx.fillRect(0, 0, view.width, view.height);

    // Translucent wind stream ribbons drifting across the cavern
    ctx.save();
    for (const wr of windRibbons) {
      const grad = ctx.createLinearGradient(wr.x - wr.len, wr.y, wr.x, wr.y);
      grad.addColorStop(0, "rgba(255, 214, 128, 0)");
      grad.addColorStop(0.5, `rgba(255, 208, 118, ${wr.alpha})`);
      grad.addColorStop(1, "rgba(255, 214, 128, 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.2 * view.scale;
      ctx.beginPath();
      const segs = 12;
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const px = wr.x - wr.len + t * wr.len;
        const py = wr.y + Math.sin(t * Math.PI * 2 + state.time * 1.5 + wr.phase) * wr.amp;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Glowing floating amber pollen / dust motes
    for (const m of motes) {
      const twinkle = 0.72 + Math.sin(state.time * 2.5 + m.phase) * 0.28;
      ctx.fillStyle = `rgba(255, 224, 138, ${m.alpha * twinkle})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, TWO_PI);
      ctx.fill();
    }
  }

  function drawAnemometer() {
    const cx = view.cx;
    const cy = view.cy;
    const rR = view.rotorRadius;
    const ringR = view.ringRadius;
    const speedRatio = clamp(state.spinSpeed / 22, 0, 1);

    // Pedestal rising from the cavern floor up to the anemometer hub
    ctx.save();
    const pedW = rR * 0.34;
    const pedGrad = ctx.createLinearGradient(cx - pedW, cy, cx + pedW, cy);
    pedGrad.addColorStop(0, "#1d0c04");
    pedGrad.addColorStop(0.45, "#6b3812");
    pedGrad.addColorStop(0.55, "#8f4e1a");
    pedGrad.addColorStop(1, "#190a03");
    ctx.fillStyle = pedGrad;
    ctx.beginPath();
    ctx.moveTo(cx - pedW * 0.45, cy);
    ctx.lineTo(cx + pedW * 0.45, cy);
    ctx.lineTo(cx + pedW * 0.95, view.height + 4);
    ctx.lineTo(cx - pedW * 0.95, view.height + 4);
    ctx.closePath();
    ctx.fill();

    // Faint ornate brass ring collar on the pedestal
    ctx.fillStyle = "#b57428";
    ctx.fillRect(cx - pedW * 0.62, cy + rR * 0.9, pedW * 1.24, rR * 0.14);
    ctx.restore();

    // Warm radiant aura behind the anemometer that intensifies with RPM
    const auraR = rR * (2.35 + speedRatio * 0.95 + state.cupFlash * 0.45);
    const aura = ctx.createRadialGradient(cx, cy, rR * 0.15, cx, cy, auraR);
    aura.addColorStop(0, `rgba(255, 206, 98, ${0.26 + speedRatio * 0.25 + state.cupFlash * 0.28})`);
    aura.addColorStop(0.5, `rgba(220, 118, 22, ${0.12 + speedRatio * 0.12})`);
    aura.addColorStop(1, "rgba(220, 118, 22, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, auraR, 0, TWO_PI);
    ctx.fill();

    // Outer Brass Louver Ring (Selectable Mechanism 2)
    const outerR = view.outerRadius;
    const isOuterSelected = state.mode === "playing" && state.selectedRotor === 2;
    ctx.save();
    ctx.strokeStyle = isOuterSelected
      ? `rgba(255, 224, 126, ${0.42 + Math.sin(state.time * 5) * 0.14})`
      : "rgba(247, 193, 90, 0.12)";
    ctx.lineWidth = (isOuterSelected ? 3.5 : 1.5) * view.scale;
    ctx.setLineDash([10 * view.scale, 10 * view.scale]);
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, state.outerAngle, state.outerAngle + TWO_PI);
    ctx.stroke();
    ctx.setLineDash([]);

    if (isOuterSelected && state.rotorSelectPulse > 0.02) {
      ctx.strokeStyle = `rgba(255, 238, 178, ${state.rotorSelectPulse * 0.6})`;
      ctx.lineWidth = 6 * view.scale * state.rotorSelectPulse;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR + (1 - state.rotorSelectPulse) * 14, 0, TWO_PI);
      ctx.stroke();
    }

    // 4 carved amber louver baffle fins + mechanical pivot bearing nodes
    for (let i = 0; i < 4; i++) {
      const a = state.outerAngle + (i * Math.PI) / 2;
      ctx.strokeStyle = isOuterSelected ? "#ffd97d" : "rgba(217, 148, 56, 0.56)";
      ctx.lineWidth = (isOuterSelected ? 7.5 : 5.5) * view.scale;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, a - 0.22, a + 0.22);
      ctx.stroke();

      // Mechanical brass bearing connection node at each fin center
      const nx = cx + Math.cos(a) * outerR;
      const ny = cy + Math.sin(a) * outerR;
      ctx.fillStyle = "#2b1206";
      ctx.strokeStyle = isOuterSelected ? "#fff2bf" : "#d79844";
      ctx.lineWidth = 1.8 * view.scale;
      ctx.beginPath();
      ctx.arc(nx, ny, 4.5 * view.scale, 0, TWO_PI);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f2c179";
      ctx.beginPath();
      ctx.arc(nx, ny, 1.6 * view.scale, 0, TWO_PI);
      ctx.fill();
    }
    ctx.restore();

    // Subtle orbit guide ring (Selectable Mechanism 1: Vane Ring)
    const isVaneSelected = state.mode === "playing" && state.selectedRotor === 1;
    ctx.save();
    ctx.strokeStyle = isVaneSelected
      ? `rgba(255, 224, 128, ${0.46 + Math.sin(state.time * 5) * 0.15})`
      : "rgba(247, 193, 90, 0.18)";
    ctx.lineWidth = (isVaneSelected ? 3 : 1.5) * view.scale;
    ctx.setLineDash([6 * view.scale, 8 * view.scale]);
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, 0, TWO_PI);
    ctx.stroke();
    ctx.setLineDash([]);

    if (isVaneSelected && state.rotorSelectPulse > 0.02) {
      ctx.strokeStyle = `rgba(255, 238, 178, ${state.rotorSelectPulse * 0.65})`;
      ctx.lineWidth = 6 * view.scale * state.rotorSelectPulse;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR + (1 - state.rotorSelectPulse) * 14, 0, TWO_PI);
      ctx.stroke();
    }

    // Player Golden Wind-Funnel Arc
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(255, 212, 92, 0.26)";
    ctx.lineWidth = 19 * view.scale;
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, state.ringAngle - FUNNEL_HALF_ARC, state.ringAngle + FUNNEL_HALF_ARC);
    ctx.stroke();

    const fGrad = ctx.createRadialGradient(cx, cy, ringR - 10, cx, cy, ringR + 10);
    fGrad.addColorStop(0, "#d97a16");
    fGrad.addColorStop(0.5, "#ffe494");
    fGrad.addColorStop(1, "#fff6d4");
    ctx.strokeStyle = fGrad;
    ctx.lineWidth = 9 * view.scale;
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, state.ringAngle - FUNNEL_HALF_ARC, state.ringAngle + FUNNEL_HALF_ARC);
    ctx.stroke();

    // Intake chevron arrow indicator pointing inward
    const tipR = ringR - 18 * view.scale;
    const tx = cx + Math.cos(state.ringAngle) * tipR;
    const ty = cy + Math.sin(state.ringAngle) * tipR;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(state.ringAngle + Math.PI);
    ctx.fillStyle = "#fff1bc";
    ctx.beginPath();
    ctx.moveTo(9 * view.scale, 0);
    ctx.lineTo(-5 * view.scale, -6 * view.scale);
    ctx.lineTo(-2 * view.scale, 0);
    ctx.lineTo(-5 * view.scale, 6 * view.scale);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Opposite Armored Bronze Guard Arc
    const guardAngle = normalizeAngle(state.ringAngle + Math.PI);
    ctx.strokeStyle = "rgba(26, 12, 5, 0.85)";
    ctx.lineWidth = 16 * view.scale;
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, guardAngle - GUARD_HALF_ARC, guardAngle + GUARD_HALF_ARC);
    ctx.stroke();

    ctx.strokeStyle = "#b87439";
    ctx.lineWidth = 7 * view.scale;
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, guardAngle - GUARD_HALF_ARC, guardAngle + GUARD_HALF_ARC);
    ctx.stroke();

    ctx.strokeStyle = "#f2c179";
    ctx.lineWidth = 1.8 * view.scale;
    ctx.beginPath();
    ctx.arc(cx, cy, ringR + 3.5 * view.scale, guardAngle - GUARD_HALF_ARC * 0.92, guardAngle + GUARD_HALF_ARC * 0.92);
    ctx.stroke();
    ctx.restore();

    // Selected highlight ring around Central Cup Rotor (Mechanism 0)
    const isCupSelected = state.mode === "playing" && state.selectedRotor === 0;
    if (isCupSelected) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 228, 136, ${0.52 + Math.sin(state.time * 5.2) * 0.18})`;
      ctx.lineWidth = 3.2 * view.scale;
      ctx.setLineDash([5 * view.scale, 5 * view.scale]);
      ctx.beginPath();
      ctx.arc(cx, cy, rR * 1.18, state.rotorAngle, state.rotorAngle + TWO_PI);
      ctx.stroke();
      ctx.setLineDash([]);

      if (state.rotorSelectPulse > 0.02) {
        ctx.strokeStyle = `rgba(255, 240, 184, ${state.rotorSelectPulse * 0.7})`;
        ctx.lineWidth = 6 * view.scale * state.rotorSelectPulse;
        ctx.beginPath();
        ctx.arc(cx, cy, rR * 1.18 + (1 - state.rotorSelectPulse) * 12, 0, TWO_PI);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Motion-blur halo around the spinning cups at high wind speeds
    if (speedRatio > 0.25) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 208, 98, ${(speedRatio - 0.25) * 0.36})`;
      ctx.lineWidth = 10 * view.scale * speedRatio;
      ctx.beginPath();
      ctx.arc(cx, cy, rR * 0.88, 0, TWO_PI);
      ctx.stroke();
      ctx.restore();
    }

    // Spinning 3-Cup Amber Anemometer Rotor
    const jitter = speedRatio > 0.7 ? (Math.random() - 0.5) * 1.8 * speedRatio : 0;
    ctx.save();
    ctx.translate(cx + jitter, cy + jitter);
    ctx.rotate(state.rotorAngle);

    for (let i = 0; i < 3; i++) {
      const a = (i * TWO_PI) / 3;
      const cupAlive = i < state.cups || state.mode !== "playing";

      ctx.save();
      ctx.rotate(a);

      // Brass spoke arm
      ctx.strokeStyle = cupAlive ? "#d79844" : "#5e361c";
      ctx.lineWidth = 5 * view.scale;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(rR * 0.88, 0);
      ctx.stroke();

      // Machined brass collar flange connecting spoke to cup
      if (cupAlive) {
        ctx.fillStyle = "#c88636";
        ctx.strokeStyle = "#ffe59a";
        ctx.lineWidth = 1 * view.scale;
        ctx.beginPath();
        ctx.roundRect(rR * 0.56, -4 * view.scale, 9 * view.scale, 8 * view.scale, 2 * view.scale);
        ctx.fill();
        ctx.stroke();
      }

      // Hemispherical anemometer wind cup
      const cupX = rR * 0.9;
      const cupR = rR * 0.29;
      if (cupAlive) {
        ctx.translate(cupX, 0);
        const cGrad = ctx.createRadialGradient(-cupR * 0.25, -cupR * 0.25, 2, 0, 0, cupR);
        cGrad.addColorStop(0, "#fff5cc");
        cGrad.addColorStop(0.45, "#f0a22e");
        cGrad.addColorStop(1, "#8d3f09");

        ctx.fillStyle = cGrad;
        ctx.beginPath();
        ctx.arc(0, 0, cupR, -Math.PI * 0.5, Math.PI * 0.5, false);
        ctx.quadraticCurveTo(cupR * 0.35, 0, 0, -cupR);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "rgba(255, 232, 168, 0.85)";
        ctx.lineWidth = 1.6 * view.scale;
        ctx.stroke();

        // Darkened hollow rim inside the cup facing the wind
        ctx.fillStyle = "rgba(84, 34, 6, 0.62)";
        ctx.beginPath();
        ctx.ellipse(cupR * 0.08, 0, cupR * 0.24, cupR * 0.82, 0, 0, TWO_PI);
        ctx.fill();

        // Tiny specular highlight along outer cup curve
        ctx.strokeStyle = "rgba(255, 248, 214, 0.65)";
        ctx.lineWidth = 1.3 * view.scale;
        ctx.beginPath();
        ctx.arc(cupR * 0.08, -cupR * 0.08, cupR * 0.68, -0.65, 0.45);
        ctx.stroke();
      } else {
        // Cracked stub when a cup is lost
        ctx.translate(rR * 0.84, 0);
        ctx.fillStyle = "#3f1c0b";
        ctx.beginPath();
        ctx.moveTo(-4, -5);
        ctx.lineTo(6, -2);
        ctx.lineTo(2, 6);
        ctx.lineTo(-5, 3);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();

    // Central Anemometer Wind-Speed Dial Hub
    const hubR = rR * 0.38;
    const hubGrad = ctx.createRadialGradient(cx - hubR * 0.25, cy - hubR * 0.25, 2, cx, cy, hubR);
    hubGrad.addColorStop(0, "#4d2309");
    hubGrad.addColorStop(0.85, "#1a0a03");
    hubGrad.addColorStop(1, "#0e0501");

    ctx.fillStyle = hubGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, hubR, 0, TWO_PI);
    ctx.fill();

    ctx.strokeStyle = state.hitFlash > 0.1
      ? "#ff7757"
      : state.cupFlash > 0.1
      ? "#fff3bd"
      : "#e09d42";
    ctx.lineWidth = 3 * view.scale;
    ctx.stroke();

    // Analog gauge ticks & needle inside hub
    ctx.save();
    ctx.translate(cx, cy);
    const gaugeStart = Math.PI * 0.75;
    const gaugeSweep = Math.PI * 1.5;
    for (let t = 0; t <= 6; t++) {
      const a = gaugeStart + (t / 6) * gaugeSweep;
      ctx.strokeStyle = t >= 5 ? "#ff9e58" : "rgba(255, 224, 150, 0.5)";
      ctx.lineWidth = 1.4 * view.scale;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * hubR * 0.62, Math.sin(a) * hubR * 0.62);
      ctx.lineTo(Math.cos(a) * hubR * 0.8, Math.sin(a) * hubR * 0.8);
      ctx.stroke();
    }

    const needleAngle = gaugeStart + clamp(state.windKnots / 90, 0, 1) * gaugeSweep;
    ctx.strokeStyle = "#fff1bc";
    ctx.lineWidth = 2.2 * view.scale;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(needleAngle) * hubR * 0.7, Math.sin(needleAngle) * hubR * 0.7);
    ctx.stroke();

    ctx.fillStyle = "#f2a42f";
    ctx.beginPath();
    ctx.arc(0, 0, hubR * 0.16, 0, TWO_PI);
    ctx.fill();
    ctx.restore();
  }

  function drawItems() {
    for (const it of state.items) {
      if (it.kind === "gust") {
        // Golden streaking wind trail
        if (it.trail.length > 1) {
          ctx.save();
          ctx.lineCap = "round";
          for (let i = 1; i < it.trail.length; i++) {
            const p0 = it.trail[i - 1];
            const p1 = it.trail[i];
            const t = i / it.trail.length;
            ctx.strokeStyle = `rgba(255, 208, 92, ${t * 0.55})`;
            ctx.lineWidth = it.r * t * 1.15;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Amber gust orb glow
        const g = ctx.createRadialGradient(it.x, it.y, 1, it.x, it.y, it.r * 2.1);
        g.addColorStop(0, "rgba(255, 246, 198, 0.96)");
        g.addColorStop(0.4, "rgba(247, 174, 48, 0.78)");
        g.addColorStop(1, "rgba(247, 140, 20, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(it.x, it.y, it.r * 2.1, 0, TWO_PI);
        ctx.fill();

        // Crisp core spark
        ctx.fillStyle = "#fff8dc";
        ctx.beginPath();
        ctx.arc(it.x, it.y, it.r * 0.58, 0, TWO_PI);
        ctx.fill();
      } else {
        // Jagged dark obsidian shard with glowing ember rim
        if (it.trail.length > 1) {
          ctx.save();
          for (let i = 1; i < it.trail.length; i++) {
            const t = i / it.trail.length;
            ctx.strokeStyle = `rgba(226, 83, 54, ${t * 0.35})`;
            ctx.lineWidth = it.r * t * 0.7;
            ctx.beginPath();
            ctx.moveTo(it.trail[i - 1].x, it.trail[i - 1].y);
            ctx.lineTo(it.trail[i].x, it.trail[i].y);
            ctx.stroke();
          }
          ctx.restore();
        }

        ctx.save();
        ctx.translate(it.x, it.y);
        ctx.rotate(it.rot);
        const r = it.r;
        ctx.fillStyle = "#1d0f0d";
        ctx.strokeStyle = "#f26444";
        ctx.lineWidth = 2 * view.scale;
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.25);
        ctx.lineTo(r * 0.95, -r * 0.3);
        ctx.lineTo(r * 0.65, r * 1.05);
        ctx.lineTo(-r * 0.55, r * 0.92);
        ctx.lineTo(-r * 1.0, -r * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Subtle hot fissure highlight
        ctx.strokeStyle = "rgba(255, 160, 96, 0.7)";
        ctx.lineWidth = 1.2 * view.scale;
        ctx.beginPath();
        ctx.moveTo(-r * 0.2, -r * 0.55);
        ctx.lineTo(r * 0.15, 0);
        ctx.lineTo(-r * 0.1, r * 0.45);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function drawEffects() {
    // Resonance shockwaves
    for (const wv of state.waves) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 224, 130, ${wv.alpha * 0.9})`;
      ctx.lineWidth = 12 * view.scale * wv.alpha;
      ctx.beginPath();
      ctx.arc(view.cx, view.cy, wv.r, 0, TWO_PI);
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    for (const p of state.particles) {
      const a = clamp(p.life / p.maxLife, 0, 1);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.4 + 0.6 * a), 0, TWO_PI);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Floating score / status popups
    ctx.save();
    ctx.font = `700 ${Math.round(14 * view.scale)}px ${getComputedStyle(document.body).fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const ft of state.floatingTexts) {
      const a = clamp(ft.life / ft.maxLife, 0, 1);
      ctx.globalAlpha = a;
      ctx.fillStyle = "rgba(20, 8, 2, 0.75)";
      ctx.fillText(ft.text, ft.x, ft.y + 1.5);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.restore();

    // Subtle red edge pulse when a cup is cracked
    if (state.hitFlash > 0.01) {
      const fGrad = ctx.createRadialGradient(
        view.cx,
        view.cy,
        Math.min(view.width, view.height) * 0.25,
        view.cx,
        view.cy,
        Math.max(view.width, view.height) * 0.65
      );
      fGrad.addColorStop(0, "rgba(226, 83, 54, 0)");
      fGrad.addColorStop(1, `rgba(226, 83, 54, ${state.hitFlash * 0.36})`);
      ctx.fillStyle = fGrad;
      ctx.fillRect(0, 0, view.width, view.height);
    }
  }

  function drawCavernWater() {
    if (state.mode === "title" || getCurrentLevel().isTutorial) return;
    const w = view.width;
    const h = view.height;
    // Keep water cleanly inside the rocky cavern boundaries
    const padX = w * 0.045;
    const padBottom = h * 0.025;
    const innerW = w - padX * 2;
    const maxWaterH = h * 0.24;
    const waterH = 14 + (clamp(state.waterLevel, 0, 100) / 100) * maxWaterH;
    const baseY = h - padBottom - waterH;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(padX, h - padBottom);
    const segs = 28;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const px = padX + t * innerW;
      const wave =
        Math.sin(t * 10 + state.time * 2.4) * 3.8 +
        Math.cos(t * 16 - state.time * 1.6) * 2.1;
      ctx.lineTo(px, baseY + wave);
    }
    ctx.lineTo(w - padX, h - padBottom);
    ctx.closePath();

    // Animated blue cavern water gradient
    const wg = ctx.createLinearGradient(0, baseY - 6, 0, h - padBottom);
    wg.addColorStop(0, "rgba(96, 200, 255, 0.46)");
    wg.addColorStop(0.5, "rgba(28, 108, 182, 0.56)");
    wg.addColorStop(1, "rgba(10, 42, 82, 0.74)");
    ctx.fillStyle = wg;
    ctx.fill();

    // Bright animated blue water crest line
    ctx.strokeStyle = "rgba(180, 232, 255, 0.65)";
    ctx.lineWidth = 1.8 * view.scale;
    ctx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const px = padX + t * innerW;
      const wave =
        Math.sin(t * 10 + state.time * 2.4) * 3.8 +
        Math.cos(t * 16 - state.time * 1.6) * 2.1;
      if (i === 0) ctx.moveTo(px, baseY + wave);
      else ctx.lineTo(px, baseY + wave);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawWindParticles() {
    ctx.save();
    for (const wp of windParticles) {
      const x = view.cx + Math.cos(wp.angle) * wp.r;
      const y = view.cy + Math.sin(wp.angle) * wp.r;
      const a = wp.alpha * wp.life;
      ctx.fillStyle = `rgba(255, 228, 146, ${a})`;
      ctx.beginPath();
      ctx.arc(x, y, wp.size, 0, TWO_PI);
      ctx.fill();

      // Short trailing streak pointing along radial flow
      const tx = view.cx + Math.cos(wp.angle) * (wp.r + wp.size * 3.6);
      const ty = view.cy + Math.sin(wp.angle) * (wp.r + wp.size * 3.6);
      ctx.strokeStyle = `rgba(255, 206, 102, ${a * 0.55})`;
      ctx.lineWidth = wp.size * 0.85;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawResinDrops() {
    ctx.save();
    for (const rd of state.resinDrops) {
      if (rd.phase === "warn") {
        const pulse = 0.45 + Math.sin(state.time * 14) * 0.35;
        // Vertical dashed warning line before drop falls
        ctx.strokeStyle = `rgba(255, 198, 72, ${pulse * 0.55})`;
        ctx.lineWidth = 1.6 * view.scale;
        ctx.setLineDash([5 * view.scale, 6 * view.scale]);
        ctx.beginPath();
        ctx.moveTo(rd.x, rd.y);
        ctx.lineTo(rd.x, view.height * 0.85);
        ctx.stroke();
        ctx.setLineDash([]);

        // Glowing warning droplet clinging to ceiling
        ctx.fillStyle = `rgba(255, 192, 54, ${0.65 + pulse * 0.35})`;
        ctx.beginPath();
        ctx.arc(rd.x, rd.y, rd.r * (0.95 + pulse * 0.25), 0, TWO_PI);
        ctx.fill();
      } else {
        // Falling amber resin teardrop with subtle dripping trail
        ctx.strokeStyle = "rgba(255, 186, 56, 0.38)";
        ctx.lineWidth = rd.r * 0.55;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(rd.x, rd.y - rd.r * 2.8);
        ctx.lineTo(rd.x, rd.y - rd.r * 0.6);
        ctx.stroke();

        const g = ctx.createRadialGradient(rd.x - rd.r * 0.2, rd.y - rd.r * 0.2, 1, rd.x, rd.y, rd.r * 1.4);
        g.addColorStop(0, "#fff2ba");
        g.addColorStop(0.5, "#f29b22");
        g.addColorStop(1, "#9c4808");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(rd.x, rd.y - rd.r * 1.45);
        ctx.quadraticCurveTo(rd.x + rd.r, rd.y, rd.x, rd.y + rd.r);
        ctx.quadraticCurveTo(rd.x - rd.r, rd.y, rd.x, rd.y - rd.r * 1.45);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function render() {
    ctx.save();

    if (state.shake > 0.2) {
      const sx = (Math.random() - 0.5) * state.shake;
      const sy = (Math.random() - 0.5) * state.shake;
      ctx.translate(sx, sy);
    }

    // 1. Draw cached Amber Cavern background
    ctx.drawImage(bgCanvas, 0, 0, view.width, view.height);

    // 2. Animated crystal glow, wind ribbons & dust motes
    drawAmbientEffects();

    // 3. Subtle rising subterranean water line
    drawCavernWater();

    // 4. Connected-rotor wind stream particles
    drawWindParticles();

    // 5. Central anemometer, pedestal, orbiting funnel & bronze guard
    drawAnemometer();

    // 5. Active wind gusts, obsidian shards & falling resin drops
    drawItems();
    drawResinDrops();

    // 6. Particles, shockwaves & popups
    drawEffects();

    ctx.restore();
  }

  // -------------------------------------------------------------------------
  // Main Game Loop using requestAnimationFrame
  // -------------------------------------------------------------------------
  let lastTime = performance.now();
  let rafId = 0;

  function loop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    update(dt);
    render();

    rafId = requestAnimationFrame(loop);
  }

  // -------------------------------------------------------------------------
  // Input Handlers (Click/Drag Rotor Selection, Touch, Keyboard)
  // -------------------------------------------------------------------------
  const drag = {
    active: false,
    pointerId: null,
    lastAngle: 0,
    lastTime: 0,
    totalMove: 0,
  };

  function getPointerAngleAndDist(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const dx = x - view.cx;
    const dy = y - view.cy;
    return { x, y, dist: Math.hypot(dx, dy), angle: Math.atan2(dy, dx) };
  }

  function pickRotorAtDistance(dist) {
    if (dist <= view.rotorRadius * 1.24) return 0; // Cup Rotor
    if (dist <= view.ringRadius * 1.22) return 1;  // Vane Ring
    if (dist <= view.outerRadius * 1.24) return 2; // Outer Louver Ring
    return state.selectedRotor;
  }

  canvas.addEventListener("pointerdown", (e) => {
    audio.unlock();
    if (state.mode !== "playing") return;

    const pt = getPointerAngleAndDist(e.clientX, e.clientY);
    const picked = pickRotorAtDistance(pt.dist);
    const isTut = !!getCurrentLevel().isTutorial;
    if ((!isTut && state.waterLevel >= 72) || state.resinLock[picked] > 0) {
      audio.playTick();
      return;
    }
    selectRotor(picked, true);

    drag.active = true;
    drag.pointerId = e.pointerId;
    drag.lastAngle = pt.angle;
    drag.lastTime = performance.now();
    drag.totalMove = 0;
    canvas.classList.add("is-dragging");
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }

    if (state.resonance >= 100 && pt.dist <= view.rotorRadius * 1.24) {
      triggerResonanceBurst();
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (state.mode !== "playing") return;
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    if (state.resinLock[state.selectedRotor] > 0) {
      endDrag(e);
      return;
    }

    const pt = getPointerAngleAndDist(e.clientX, e.clientY);
    if (pt.dist < 10) return;

    const now = performance.now();
    const dt = Math.max(0.008, (now - drag.lastTime) / 1000);
    const delta = angleDiff(pt.angle, drag.lastAngle);
    drag.lastAngle = pt.angle;
    drag.lastTime = now;
    drag.totalMove += Math.abs(delta);

    const angVel = clamp(delta / dt, -24, 24);

    if (state.selectedRotor === 0) {
      state.rotorAngle = normalizeAngle(state.rotorAngle + delta);
      state.spinSpeed = clamp(lerp(state.spinSpeed, angVel, 0.55), -26, 28);
    } else if (state.selectedRotor === 1) {
      state.ringAngle = normalizeAngle(state.ringAngle + delta);
      state.targetAngle = state.ringAngle;
      state.ringVel = angVel * 0.35;
    } else {
      state.outerAngle = normalizeAngle(state.outerAngle + delta);
      state.outerVel = angVel * 0.45;
    }

    // Subtle spark & rotation click feedback while actively rotating a rotor
    if (Math.abs(delta) > 0.045) {
      if (Math.random() < 0.25) audio.playRotorTurn();
      const r = state.selectedRotor === 0
        ? view.rotorRadius
        : state.selectedRotor === 1
        ? view.ringRadius
        : view.outerRadius;
      spawnParticles(
        view.cx + Math.cos(pt.angle) * r,
        view.cy + Math.sin(pt.angle) * r,
        1,
        "#ffe28a",
        25,
        85,
        1.4,
        2.6,
        0.14,
        0.3
      );
    }
  });

  function endDrag(e) {
    if (!drag.active || (e && drag.pointerId !== e.pointerId)) return;
    // Light click/tap without dragging gives a crisp animated rotation nudge
    if (drag.totalMove < 0.06 && state.mode === "playing") {
      if (state.selectedRotor === 0) {
        state.spinSpeed = Math.min(state.spinSpeed + 3.8, 28);
      } else if (state.selectedRotor === 1) {
        state.targetAngle = normalizeAngle(state.targetAngle + 0.52);
      } else {
        state.outerVel = 3.6;
      }
      audio.playTick();
    }
    drag.active = false;
    drag.pointerId = null;
    canvas.classList.remove("is-dragging");
  }

  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  window.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    if (key === "arrowleft" || key === "a") {
      keys.left = true;
    } else if (key === "arrowright" || key === "d") {
      keys.right = true;
    } else if (key === "1" || key === "2" || key === "3") {
      if (state.mode === "playing") {
        selectRotor(parseInt(key, 10) - 1, true);
      }
    } else if (key === " " || key === "enter") {
      if (state.mode === "playing" && key === " ") {
        e.preventDefault();
        triggerResonanceBurst();
      } else if (state.mode !== "playing" && e.target === document.body) {
        e.preventDefault();
        startGame();
      }
    } else if (key === "m") {
      audio.toggleMute();
    } else if (key === "p") {
      if (state.mode === "playing" || state.mode === "paused") {
        togglePause();
      }
    } else if (key === "escape") {
      if (state.mode === "playing" || state.mode === "paused") {
        togglePause();
      } else if (state.mode === "title" && state.menuPanel !== "main") {
        showMenuPanel("main");
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    const key = e.key.toLowerCase();
    if (key === "arrowleft" || key === "a") keys.left = false;
    else if (key === "arrowright" || key === "d") keys.right = false;
  });

  startBtn.addEventListener("click", startGame);
  launchLevelBtn.addEventListener("click", startGame);
  howStartBtn.addEventListener("click", startGame);
  restartBtn.addEventListener("click", startGame);
  hudRestartBtn.addEventListener("click", startGame);
  pauseRestartBtn.addEventListener("click", startGame);
  pauseBtn.addEventListener("click", togglePause);
  resumeBtn.addEventListener("click", togglePause);
  hudHomeBtn.addEventListener("click", returnToMenu);
  pauseHomeBtn.addEventListener("click", returnToMenu);
  overMenuBtn.addEventListener("click", returnToMenu);
  completeHomeBtn.addEventListener("click", returnToMenu);
  completeReplayBtn.addEventListener("click", startGame);
  nextLevelBtn.addEventListener("click", () => {
    selectLevel(Math.min(state.levelIndex + 1, LEVELS.length - 1));
    startGame();
  });

  levelSelectBtn.addEventListener("click", () => {
    audio.unlock();
    showMenuPanel("levels");
  });
  howToPlayBtn.addEventListener("click", () => {
    audio.unlock();
    showMenuPanel("howto");
  });
  levelBackBtn.addEventListener("click", () => showMenuPanel("main"));
  howBackBtn.addEventListener("click", () => showMenuPanel("main"));

  levelCards.forEach((card) => {
    card.addEventListener("click", () => {
      const idx = parseInt(card.dataset.level || "0", 10);
      if (idx + 1 > progress.unlocked) return;
      audio.unlock();
      selectLevel(idx);
    });
  });

  rotorBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      audio.unlock();
      const idx = parseInt(btn.dataset.rotor || "1", 10);
      selectRotor(idx, true);
    });
  });

  muteBtn.addEventListener("click", () => audio.toggleMute());
  menuMuteBtn.addEventListener("click", () => audio.toggleMute());

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (btn && !btn.disabled && btn.id !== "muteBtn" && btn.id !== "menuMuteBtn") {
      audio.unlock();
      audio.playClick();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      lastTime = performance.now();
    }
  });

  window.addEventListener("resize", resize);
  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(resize).observe(canvas.parentElement);
  }

  // Boot
  resize();
  selectLevel(0);
  updateCupDots();
  updateHUD();
  rafId = requestAnimationFrame(loop);

  window.addEventListener("beforeunload", () => cancelAnimationFrame(rafId));
})();
