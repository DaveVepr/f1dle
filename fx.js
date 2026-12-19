// F1 Telemetry HUD: Championship Points, Ranks, Web Audio SFX, Floating Popups & Team Livery Colors

(function () {
  const XP_KEY = "f1_paddock_xp_v1";
  const SOUND_KEY = "f1_paddock_sound_v1";
  const VOL_KEY = "f1_paddock_volume_v1";

  const RANKS = [
    { min: 0, title: "Karting Rookie", badge: "🏎️" },
    { min: 60, title: "F3 Prospect", badge: "🥉" },
    { min: 160, title: "F2 Contender", badge: "🥈" },
    { min: 320, title: "F1 Reserve", badge: "🎧" },
    { min: 600, title: "Midfield Racer", badge: "🏁" },
    { min: 1000, title: "Podium Regular", badge: "🍾" },
    { min: 1600, title: "GP Winner", badge: "🥇" },
    { min: 2500, title: "World Champion", badge: "🏆" },
    { min: 4000, title: "F1 Legend", badge: "👑" },
  ];

  let xp = Number(localStorage.getItem(XP_KEY) || 0);
  let soundOn = localStorage.getItem(SOUND_KEY) !== "off";
  const savedVol = parseFloat(localStorage.getItem(VOL_KEY));
  let masterVol = Number.isFinite(savedVol) ? Math.max(0, Math.min(1, savedVol)) : 0.75;
  const audioListeners = new Set();
  let audioCtx = null;

  function notifyAudio() {
    for (const fn of audioListeners) {
      try { fn({ soundOn, volume: masterVol }); } catch (_) {}
    }
  }

  function getVolume() {
    return masterVol;
  }

  function setVolume(v) {
    const next = Math.max(0, Math.min(1, Number(v)));
    if (!Number.isFinite(next)) return;
    masterVol = next;
    localStorage.setItem(VOL_KEY, String(Math.round(masterVol * 100) / 100));
    if (masterVol > 0 && !soundOn) {
      soundOn = true;
      localStorage.setItem(SOUND_KEY, "on");
      updateHud();
    }
    notifyAudio();
  }

  function isSoundOn() {
    return soundOn && masterVol > 0.001;
  }

  function onAudioChange(fn) {
    if (typeof fn === "function") audioListeners.add(fn);
    return () => audioListeners.delete(fn);
  }

  function getCtx() {
    if (!isSoundOn()) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function tone(freq, dur, type = "sine", vol = 0.08, delay = 0) {
    const ctx = getCtx();
    if (!ctx) return;
    const effVol = Math.max(0.0005, vol * masterVol);
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(effVol, t);
    gain.gain.exponentialRampToValueAtTime(0.0004, t + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  }

  const sfx = {
    light: () => tone(520, 0.12, "square", 0.05),
    lightsOut: () => {
      tone(880, 0.18, "sawtooth", 0.07);
      tone(1175, 0.22, "sawtooth", 0.06, 0.06);
    },
    correct: () => {
      tone(587.33, 0.1, "triangle", 0.09, 0);
      tone(880, 0.16, "triangle", 0.09, 0.07);
    },
    wrong: () => {
      tone(190, 0.18, "sawtooth", 0.07, 0);
      tone(145, 0.22, "sawtooth", 0.06, 0.08);
    },
    win: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone(f, 0.16, "triangle", 0.08, i * 0.08)
      );
    },
    wheelGun: () => {
      tone(1200, 0.06, "sawtooth", 0.06, 0);
      tone(1600, 0.07, "sawtooth", 0.05, 0.04);
    },
    drsOpen: () => {
      tone(740, 0.08, "sine", 0.07, 0);
      tone(1108, 0.12, "sine", 0.07, 0.05);
    },
    walkoutRiser: () => {
      const ctx = getCtx();
      if (!ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc2.type = "triangle";
      osc.frequency.setValueAtTime(95, t);
      osc.frequency.exponentialRampToValueAtTime(720, t + 1.15);
      osc2.frequency.setValueAtTime(190, t);
      osc2.frequency.exponentialRampToValueAtTime(1080, t + 1.15);
      gain.gain.setValueAtTime(Math.max(0.001, 0.015 * masterVol), t);
      gain.gain.linearRampToValueAtTime(Math.max(0.001, 0.09 * masterVol), t + 1.05);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + 1.2);
      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc2.start(t);
      osc.stop(t + 1.22);
      osc2.stop(t + 1.22);
    },
    walkoutDrop: () => {
      tone(72, 0.55, "sine", 0.19, 0);
      tone(144, 0.42, "triangle", 0.12, 0);
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
        tone(f, 0.34, "triangle", 0.085, i * 0.045)
      );
    },
    goatThunder: () => {
      tone(48, 1.05, "sine", 0.24, 0);
      tone(96, 0.75, "sawtooth", 0.1, 0);
      tone(196, 0.55, "triangle", 0.11, 0.05);
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) =>
        tone(f, 0.52, "triangle", 0.095, 0.07 + i * 0.05)
      );
    },
    slamHit: () => {
      tone(70, 0.28, "sine", 0.18, 0);
      tone(140, 0.18, "sawtooth", 0.07, 0);
      tone(420, 0.11, "triangle", 0.06, 0.02);
    },
    coinShower: () => {
      [1175, 1397, 1568, 1760, 2093, 2349].forEach((f, i) =>
        tone(f, 0.11, "sine", 0.065, i * 0.055)
      );
    },
    gavelStamp: () => {
      tone(95, 0.22, "sawtooth", 0.14, 0);
      tone(62, 0.3, "sine", 0.18, 0.02);
      tone(520, 0.09, "square", 0.05, 0.04);
    },
    poleFanfare: () => {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
        tone(f, 0.24, "triangle", 0.09, i * 0.07)
      );
    },
    keyRattle: () => {
      [820, 1140, 960, 1280, 1040, 1420].forEach((f, i) =>
        tone(f, 0.045, "square", 0.04, i * 0.055)
      );
    },
    vaultUnlock: () => {
      tone(130, 0.18, "sawtooth", 0.14, 0);
      tone(82, 0.34, "sine", 0.2, 0.06);
      tone(660, 0.12, "triangle", 0.09, 0.12);
      tone(990, 0.22, "triangle", 0.1, 0.18);
      tone(1480, 0.3, "sine", 0.08, 0.25);
    },
    packTear: () => {
      tone(280, 0.08, "sawtooth", 0.06, 0);
      tone(560, 0.1, "sawtooth", 0.07, 0.05);
      tone(980, 0.14, "triangle", 0.08, 0.1);
    },
    radioBeep: () => {
      tone(1480, 0.065, "sine", 0.075, 0);
      tone(1180, 0.065, "sine", 0.065, 0.075);
    },
    safetyCar: () => {
      tone(880, 0.13, "square", 0.06, 0);
      tone(660, 0.13, "square", 0.06, 0.15);
      tone(880, 0.15, "square", 0.06, 0.30);
    },
    redFlag: () => {
      tone(440, 0.22, "sawtooth", 0.08, 0);
      tone(330, 0.28, "sawtooth", 0.08, 0.24);
    },
    overtake: () => {
      tone(520, 0.07, "sine", 0.05, 0);
      tone(780, 0.1, "triangle", 0.06, 0.05);
    },
    gtHover: () => tone(1320, 0.035, "sine", 0.025),
    gtEnter: () => {
      tone(660, 0.1, "sine", 0.06, 0);
      tone(990, 0.16, "triangle", 0.06, 0.05);
    },
  };

  function getRank(pts) {
    let cur = RANKS[0];
    let next = RANKS[1];
    for (let i = 0; i < RANKS.length; i++) {
      if (pts >= RANKS[i].min) {
        cur = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }
    return { cur, next };
  }

  function updateHud() {
    const rankEl = document.getElementById("hud-rank");
    const xpEl = document.getElementById("hud-xp");
    const barEl = document.getElementById("hud-bar-fill");
    const soundBtn = document.getElementById("btn-sound");
    if (!rankEl) return;

    const { cur, next } = getRank(xp);
    rankEl.textContent = `${cur.badge} ${cur.title}`;
    xpEl.textContent = next ? `${xp}/${next.min}` : `${xp} PTS`;
    const pct = next
      ? Math.min(100, Math.round(((xp - cur.min) / (next.min - cur.min)) * 100))
      : 100;
    if (barEl) barEl.style.width = `${pct}%`;
    if (soundBtn) soundBtn.textContent = soundOn ? "🔊" : "🔇";
  }

  function showPopup(amount, label = "") {
    const container = document.getElementById("xp-toast-container");
    if (!container || amount <= 0) return;
    const el = document.createElement("div");
    el.className = "xp-toast";
    el.textContent = `+${amount} PTS${label ? " • " + label : ""}`;
    container.appendChild(el);
    setTimeout(() => el.remove(), 2250);
  }

  function addPoints(amount, label = "") {
    if (!amount || amount <= 0) return;
    xp += Math.round(amount);
    localStorage.setItem(XP_KEY, String(xp));
    updateHud();
    showPopup(Math.round(amount), label);
  }

  const TEAM_COLORS = [
    ["ferrari", "#E8002D"],
    ["mclaren", "#FF8000"],
    ["red bull", "#3671C6"],
    ["mercedes", "#27F4D2"],
    ["aston martin", "#229971"],
    ["williams", "#64C4FF"],
    ["alpine", "#FF87BC"],
    ["renault", "#FFF500"],
    ["benetton", "#00A859"],
    ["sauber", "#52E252"],
    ["alfa romeo", "#C92D4B"],
    ["audi", "#F50537"],
    ["haas", "#B6BABD"],
    ["toro rosso", "#469BFF"],
    ["alphatauri", "#5E8FAA"],
    ["rb f1", "#6692FF"],
    ["minardi", "#F7D117"],
    ["lotus", "#FFB800"],
    ["jordan", "#F7D417"],
    ["force india", "#F596C8"],
    ["racing point", "#F596C8"],
    ["brawn", "#D2FF00"],
    ["honda", "#E6E6E6"],
    ["bar", "#E0E0E0"],
    ["tyrrell", "#2E5BFF"],
    ["brabham", "#1C4E80"],
    ["brm", "#1F6E43"],
    ["maserati", "#A81C24"],
    ["cooper", "#2D6A4F"],
    ["ligier", "#1D70B8"],
    ["prost", "#1D70B8"],
    ["arrows", "#FF6B00"],
    ["jaguar", "#1A7A4C"],
    ["stewart", "#E8E8E8"],
  ];

  function getTeamColor(name) {
    const low = String(name).toLowerCase();
    for (const [kw, col] of TEAM_COLORS) {
      if (low.includes(kw)) return col;
    }
    return "#5a5254";
  }

  document.addEventListener("DOMContentLoaded", () => {
    const soundBtn = document.getElementById("btn-sound");
    if (soundBtn) {
      soundBtn.addEventListener("click", () => {
        soundOn = !soundOn;
        localStorage.setItem(SOUND_KEY, soundOn ? "on" : "off");
        updateHud();
        notifyAudio();
        if (soundOn) sfx.correct();
      });
    }
    updateHud();
  });

  window.F1FX = {
    sfx,
    addPoints,
    updateHud,
    getTeamColor,
    getVolume,
    setVolume,
    isSoundOn,
    onAudioChange,
  };
})();
