// Real HTML5 Canvas F1 Arcade Games: Quali Hotlap, F1 Overtake, Realistic Pit Stop

(function () {
  const sfx = window.F1FX ? window.F1FX.sfx : null;
  const addPoints = window.F1FX ? window.F1FX.addPoints : () => {};

  function isViewActive(id) {
    const el = document.getElementById(id);
    return el && !el.classList.contains("hidden");
  }

  // =========================================================
  // 1. QUALI HOTLAP (Real Top-Down Canvas F1 Driving)
  // =========================================================
  const qhCanvas = document.getElementById("qh-canvas");
  if (qhCanvas) {
    const ctx = qhCanvas.getContext("2d");
    const qhBestPill = document.getElementById("qh-best-pill");
    const qhLapPill = document.getElementById("qh-lap-pill");
    const qhSpdPill = document.getElementById("qh-spd-pill");
    const qhResetBtn = document.getElementById("qh-reset");
    const trackBtns = document.querySelectorAll("#qh-track-selector .size-btn");

    const QH_BEST_KEY = "f1_quali_canvas_best_v1";
    let bestByTrack = {};
    try {
      bestByTrack = JSON.parse(localStorage.getItem(QH_BEST_KEY) || "{}");
    } catch (_) {}

    const TRACKS = {
      oval: {
        name: "Monza High-Speed",
        w: 76,
        pts: [
          [160, 100], [640, 100], [720, 160], [720, 320],
          [640, 380], [420, 380], [380, 330], [280, 380],
          [140, 380], [90, 300], [90, 160]
        ],
      },
      austria: {
        name: "Red Bull Ring",
        w: 72,
        pts: [
          [140, 370], [120, 150], [220, 90], [480, 110],
          [680, 95], [710, 210], [560, 250], [660, 360],
          [520, 410], [320, 390]
        ],
      },
      technical: {
        name: "Technical GP",
        w: 68,
        pts: [
          [130, 110], [440, 95], [680, 120], [700, 240],
          [520, 240], [520, 350], [670, 380], [620, 425],
          [320, 410], [270, 300], [130, 380], [95, 240]
        ],
      },
    };

    let curTrackKey = "oval";
    let keys = {};
    let car = { x: 400, y: 100, angle: 0, speed: 0, ers: 100 };
    let lapStart = 0;
    let cp1 = false;
    let cp2 = false;
    let particles = [];
    let qhLast = 0;

    function smoothTrack(pts, stepsPerSeg = 14) {
      const res = [];
      const n = pts.length;
      for (let i = 0; i < n; i++) {
        const p0 = pts[(i - 1 + n) % n];
        const p1 = pts[i];
        const p2 = pts[(i + 1) % n];
        const p3 = pts[(i + 2) % n];
        for (let t = 0; t < stepsPerSeg; t++) {
          const s = t / stepsPerSeg;
          const s2 = s * s;
          const s3 = s2 * s;
          const x =
            0.5 *
            (2 * p1[0] +
              (-p0[0] + p2[0]) * s +
              (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * s2 +
              (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * s3);
          const y =
            0.5 *
            (2 * p1[1] +
              (-p0[1] + p2[1]) * s +
              (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * s2 +
              (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * s3);
          res.push([x, y]);
        }
      }
      return res;
    }

    let densePts = smoothTrack(TRACKS[curTrackKey].pts);

    function resetCar() {
      const p0 = densePts[0];
      const p1 = densePts[2];
      car.x = p0[0];
      car.y = p0[1];
      car.angle = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
      car.speed = 0;
      car.ers = 100;
      lapStart = performance.now();
      cp1 = false;
      cp2 = false;
      particles = [];
      const b = bestByTrack[curTrackKey];
      qhBestPill.textContent = b ? `Best Lap: ${(b / 1000).toFixed(3)}s` : "Best Lap: —";
    }

    function distToTrack(x, y) {
      let minD = Infinity;
      let minIdx = 0;
      for (let i = 0; i < densePts.length; i++) {
        const dx = x - densePts[i][0];
        const dy = y - densePts[i][1];
        const d = dx * dx + dy * dy;
        if (d < minD) {
          minD = d;
          minIdx = i;
        }
      }
      return { dist: Math.sqrt(minD), idx: minIdx };
    }

    function updateQuali(dt) {
      const tr = TRACKS[curTrackKey];
      const halfW = tr.w / 2;
      const { dist, idx } = distToTrack(car.x, car.y);
      const onGrass = dist > halfW + 4;

      const gas = keys["KeyW"] || keys["ArrowUp"] || keys["touch_gas"];
      const brake = keys["KeyS"] || keys["ArrowDown"] || keys["touch_brake"];
      const left = keys["KeyA"] || keys["ArrowLeft"] || keys["touch_left"];
      const right = keys["KeyD"] || keys["ArrowRight"] || keys["touch_right"];
      const drs = keys["Space"] && car.ers > 2 && gas;

      if (drs) car.ers = Math.max(0, car.ers - dt * 35);
      else car.ers = Math.min(100, car.ers + dt * 12);

      const maxSpd = onGrass ? 135 : drs ? 430 : 350;
      const accel = drs ? 380 : 250;
      if (gas) car.speed += accel * dt;
      else if (brake) car.speed -= 340 * dt;
      else car.speed *= Math.pow(0.45, dt);

      if (onGrass && car.speed > maxSpd) car.speed *= Math.pow(0.18, dt);
      car.speed = Math.max(-90, Math.min(maxSpd, car.speed));

      const turnFactor = Math.min(1, Math.abs(car.speed) / 90);
      const turnRate = 3.1 * turnFactor * (car.speed >= 0 ? 1 : -1);
      if (left) car.angle -= turnRate * dt;
      if (right) car.angle += turnRate * dt;

      car.x = Math.max(20, Math.min(780, car.x + Math.cos(car.angle) * car.speed * dt));
      car.y = Math.max(20, Math.min(460, car.y + Math.sin(car.angle) * car.speed * dt));

      if ((onGrass || (brake && car.speed > 160)) && Math.random() < 0.6) {
        particles.push({
          x: car.x - Math.cos(car.angle) * 10,
          y: car.y - Math.sin(car.angle) * 10,
          life: 0.45,
          col: onGrass ? "#4f7a38" : "#aaa",
        });
      }
      particles.forEach((p) => (p.life -= dt));
      particles = particles.filter((p) => p.life > 0);

      // Checkpoints & Lap Finish
      const total = densePts.length;
      if (idx > total * 0.3 && idx < total * 0.45) cp1 = true;
      if (idx > total * 0.65 && idx < total * 0.8 && cp1) cp2 = true;
      if (idx < 8 && cp1 && cp2) {
        const lapMs = Math.round(performance.now() - lapStart);
        lapStart = performance.now();
        cp1 = false;
        cp2 = false;
        const prev = bestByTrack[curTrackKey];
        if (!prev || lapMs < prev) {
          bestByTrack[curTrackKey] = lapMs;
          localStorage.setItem(QH_BEST_KEY, JSON.stringify(bestByTrack));
          qhBestPill.textContent = `Best Lap: ${(lapMs / 1000).toFixed(3)}s`;
          if (sfx) sfx.win();
          addPoints(25, "New Best Lap!");
        } else {
          if (sfx) sfx.correct();
          addPoints(10, "Lap Complete");
        }
      }

      const curLap = (performance.now() - lapStart) / 1000;
      qhLapPill.textContent = `Lap: ${curLap.toFixed(3)}s`;
      qhSpdPill.textContent = `${Math.round(Math.abs(car.speed) * 0.92)} km/h`;
    }

    function drawQuali() {
      const tr = TRACKS[curTrackKey];
      ctx.fillStyle = "#162419";
      ctx.fillRect(0, 0, 800, 480);

      // Kerbs (red/white dashed outer)
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      densePts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.strokeStyle = "#d92b2b";
      ctx.lineWidth = tr.w + 10;
      ctx.stroke();

      ctx.setLineDash([12, 12]);
      ctx.strokeStyle = "#f2f2f2";
      ctx.lineWidth = tr.w + 10;
      ctx.stroke();
      ctx.setLineDash([]);

      // Asphalt
      ctx.strokeStyle = "#2b2b2e";
      ctx.lineWidth = tr.w;
      ctx.stroke();

      // Racing line subtle
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Start/Finish line
      const p0 = densePts[0];
      const p1 = densePts[2];
      const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) + Math.PI / 2;
      ctx.save();
      ctx.translate(p0[0], p0[1]);
      ctx.rotate(ang);
      ctx.fillStyle = "#fff";
      ctx.fillRect(-tr.w / 2, -4, tr.w, 8);
      ctx.fillStyle = "#111";
      for (let x = -tr.w / 2; x < tr.w / 2; x += 10) {
        ctx.fillRect(x, -4, 5, 4);
        ctx.fillRect(x + 5, 0, 5, 4);
      }
      ctx.restore();

      // Particles
      particles.forEach((p) => {
        ctx.globalAlpha = p.life * 2;
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // F1 Car
      ctx.save();
      ctx.translate(car.x, car.y);
      ctx.rotate(car.angle);
      // Tyres
      ctx.fillStyle = "#111";
      ctx.fillRect(6, -9, 6, 4);
      ctx.fillRect(6, 5, 6, 4);
      ctx.fillRect(-11, -9, 7, 4);
      ctx.fillRect(-11, 5, 7, 4);
      // Chassis
      ctx.fillStyle = "#e10600";
      ctx.fillRect(-13, -5, 25, 10);
      // Front wing & nose
      ctx.fillStyle = "#fff";
      ctx.fillRect(11, -8, 3, 16);
      // Rear wing
      ctx.fillStyle = keys["Space"] && car.ers > 2 ? "#41b5a8" : "#111";
      ctx.fillRect(-15, -8, 3, 16);
      // Helmet
      ctx.fillStyle = "#dfb04a";
      ctx.beginPath();
      ctx.arc(-1, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // ERS Bar on canvas
      ctx.fillStyle = "rgba(0,0,0,0.65)";
      ctx.fillRect(14, 14, 140, 14);
      ctx.fillStyle = "#41b5a8";
      ctx.fillRect(16, 16, (car.ers / 100) * 136, 10);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 10px Inter, sans-serif";
      ctx.fillText("ERS / DRS [SPACE]", 18, 40);
    }

    function loopQuali(ts) {
      if (!qhLast) qhLast = ts;
      const dt = Math.min(0.05, (ts - qhLast) / 1000);
      qhLast = ts;
      if (isViewActive("view-quali")) {
        updateQuali(dt);
        drawQuali();
      }
      requestAnimationFrame(loopQuali);
    }

    trackBtns.forEach((b) => {
      b.addEventListener("click", () => {
        curTrackKey = b.dataset.track;
        trackBtns.forEach((x) => x.classList.toggle("active", x === b));
        densePts = smoothTrack(TRACKS[curTrackKey].pts);
        resetCar();
        if (typeof window.updateStageBackdrop === "function") {
          window.updateStageBackdrop("quali");
        }
      });
    });
    qhResetBtn.addEventListener("click", resetCar);

    const bindTouch = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("pointerdown", (e) => { e.preventDefault(); keys[key] = true; });
      el.addEventListener("pointerup", () => { keys[key] = false; });
      el.addEventListener("pointerleave", () => { keys[key] = false; });
    };
    bindTouch("qh-btn-left", "touch_left");
    bindTouch("qh-btn-right", "touch_right");
    bindTouch("qh-btn-gas", "touch_gas");
    bindTouch("qh-btn-brake", "touch_brake");

    window.addEventListener("keydown", (e) => {
      keys[e.code] = true;
      if (isViewActive("view-quali") && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }
    });
    window.addEventListener("keyup", (e) => { keys[e.code] = false; });

    resetCar();
    requestAnimationFrame(loopQuali);
  }

  // =========================================================
  // 2. F1 OVERTAKE (High-Speed 4-Lane Canvas Racing)
  // =========================================================
  const ovCanvas = document.getElementById("ov-canvas");
  if (ovCanvas) {
    const octx = ovCanvas.getContext("2d");
    const ovPosPill = document.getElementById("ov-pos-pill");
    const ovSpeedPill = document.getElementById("ov-speed-pill");
    const ovBestPill = document.getElementById("ov-best-pill");
    const ovStartBtn = document.getElementById("ov-start");
    const ovStatus = document.getElementById("ov-status");

    const OV_BEST_KEY = "f1_overtake_best_pos_v1";
    let ovBestPos = Number(localStorage.getItem(OV_BEST_KEY) || 20);
    ovBestPill.textContent = `Best: P${ovBestPos}`;

    let ovRunning = false;
    let ovPlayer = { x: 230, y: 420, vx: 0, ers: 50, boost: 0 };
    let ovPos = 20;
    let ovSpeed = 285;
    let ovRivals = [];
    let ovRoadOffset = 0;
    let ovKeys = {};
    let ovSpawnTimer = 0;
    let ovLast = 0;

    const RIVAL_COLORS = ["#E8002D", "#FF8000", "#3671C6", "#27F4D2", "#229971", "#64C4FF", "#FF87BC"];

    function startOvertake() {
      ovRunning = true;
      ovPlayer = { x: 230, y: 420, vx: 0, ers: 50, boost: 0 };
      ovPos = 20;
      ovSpeed = 285;
      ovRivals = [];
      ovSpawnTimer = 0;
      ovPosPill.textContent = "Pos: P20";
      ovStatus.textContent = "Draft behind cars to charge ERS, then press SPACE!";
      ovStartBtn.textContent = "Restart GP";
    }

    function drawF1Top(ctx2, x, y, color, isBoosting) {
      ctx2.save();
      ctx2.translate(x, y);
      if (isBoosting) {
        ctx2.fillStyle = "rgba(65,181,168,0.45)";
        ctx2.fillRect(-10, 22, 20, 26);
      }
      ctx2.fillStyle = "#111";
      ctx2.fillRect(-15, -18, 6, 10);
      ctx2.fillRect(9, -18, 6, 10);
      ctx2.fillRect(-15, 8, 6, 12);
      ctx2.fillRect(9, 8, 6, 12);
      ctx2.fillStyle = color;
      ctx2.fillRect(-9, -22, 18, 44);
      ctx2.fillStyle = "#fff";
      ctx2.fillRect(-13, -24, 26, 4);
      ctx2.fillStyle = "#111";
      ctx2.fillRect(-13, 20, 26, 4);
      ctx2.fillStyle = "#dfb04a";
      ctx2.beginPath();
      ctx2.arc(0, -2, 4, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.restore();
    }

    function updateOvertake(dt) {
      if (!ovRunning) return;
      const moveL = ovKeys["ArrowLeft"] || ovKeys["KeyA"];
      const moveR = ovKeys["ArrowRight"] || ovKeys["KeyD"];
      if (moveL) ovPlayer.vx = -290;
      else if (moveR) ovPlayer.vx = 290;
      else ovPlayer.vx *= Math.pow(0.05, dt);

      ovPlayer.x = Math.max(58, Math.min(402, ovPlayer.x + ovPlayer.vx * dt));

      if (ovKeys["Space"] && ovPlayer.ers > 5) {
        ovPlayer.boost = 1;
        ovPlayer.ers = Math.max(0, ovPlayer.ers - dt * 45);
      } else {
        ovPlayer.boost = 0;
      }

      const targetSpd = ovPlayer.boost ? 355 : 290 + (20 - ovPos) * 2;
      ovSpeed += (targetSpd - ovSpeed) * dt * 4;
      ovRoadOffset = (ovRoadOffset + ovSpeed * dt * 2.2) % 60;
      ovSpeedPill.textContent = `${Math.round(ovSpeed)} km/h`;

      ovSpawnTimer -= dt;
      if (ovSpawnTimer <= 0) {
        ovSpawnTimer = Math.max(0.45, 0.95 - (20 - ovPos) * 0.025);
        const lanes = [95, 185, 275, 365];
        const lane = lanes[Math.floor(Math.random() * lanes.length)];
        ovRivals.push({
          x: lane,
          y: -40,
          spd: 140 + Math.random() * 65,
          col: RIVAL_COLORS[Math.floor(Math.random() * RIVAL_COLORS.length)],
          passed: false,
        });
      }

      for (const r of ovRivals) {
        r.y += (ovSpeed - r.spd) * dt * 1.6;
        // Slipstream check
        if (Math.abs(r.x - ovPlayer.x) < 26 && r.y < ovPlayer.y && ovPlayer.y - r.y < 140) {
          ovPlayer.ers = Math.min(100, ovPlayer.ers + dt * 32);
        }
        // Pass check
        if (!r.passed && r.y > ovPlayer.y + 30) {
          r.passed = true;
          if (ovPos > 1) {
            ovPos -= 1;
            ovPosPill.textContent = `Pos: P${ovPos}`;
            if (sfx) sfx.drsOpen();
            if (ovPos < ovBestPos) {
              ovBestPos = ovPos;
              localStorage.setItem(OV_BEST_KEY, String(ovBestPos));
              ovBestPill.textContent = `Best: P${ovBestPos}`;
            }
            if (ovPos === 1) {
              ovRunning = false;
              ovStatus.textContent = "🏆 P1! GRAND PRIX VICTORY!";
              if (sfx) sfx.win();
              addPoints(50, "P1 Victory!");
              return;
            }
          }
        }
        // Collision
        if (!ovPlayer.boost && Math.abs(r.x - ovPlayer.x) < 24 && Math.abs(r.y - ovPlayer.y) < 38) {
          ovRunning = false;
          ovStatus.textContent = `💥 Crash at P${ovPos}! Avoid rivals or use ERS Boost (SPACE).`;
          if (sfx) sfx.wrong();
          if (ovPos < 20) addPoints((20 - ovPos) * 2, `Finished P${ovPos}`);
          return;
        }
      }
      ovRivals = ovRivals.filter((r) => r.y < 570);
    }

    function drawOvertake() {
      octx.fillStyle = "#162419";
      octx.fillRect(0, 0, 460, 520);
      octx.fillStyle = "#262629";
      octx.fillRect(40, 0, 380, 520);

      // Red/white kerbs
      for (let y = -60 + ovRoadOffset; y < 520; y += 30) {
        octx.fillStyle = Math.floor(y / 30) % 2 === 0 ? "#d92b2b" : "#fff";
        octx.fillRect(34, y, 8, 30);
        octx.fillRect(418, y, 8, 30);
      }

      // Lane dashes
      octx.fillStyle = "rgba(255,255,255,0.22)";
      [140, 230, 320].forEach((lx) => {
        for (let y = -60 + ovRoadOffset; y < 520; y += 60) {
          octx.fillRect(lx - 2, y, 4, 30);
        }
      });

      ovRivals.forEach((r) => drawF1Top(octx, r.x, r.y, r.col, false));
      drawF1Top(octx, ovPlayer.x, ovPlayer.y, "#e10600", ovPlayer.boost);

      // ERS HUD
      octx.fillStyle = "rgba(0,0,0,0.7)";
      octx.fillRect(52, 12, 130, 14);
      octx.fillStyle = "#41b5a8";
      octx.fillRect(54, 14, (ovPlayer.ers / 100) * 126, 10);
      octx.fillStyle = "#fff";
      octx.font = "bold 10px Inter, sans-serif";
      octx.fillText("ERS [SPACE]", 54, 38);
    }

    function loopOvertake(ts) {
      if (!ovLast) ovLast = ts;
      const dt = Math.min(0.05, (ts - ovLast) / 1000);
      ovLast = ts;
      if (isViewActive("view-overtake")) {
        updateOvertake(dt);
        drawOvertake();
      }
      requestAnimationFrame(loopOvertake);
    }

    ovCanvas.addEventListener("pointermove", (e) => {
      if (!ovRunning || e.buttons === 0 && e.pointerType === "mouse") return;
      const rect = ovCanvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 460;
      ovPlayer.x = Math.max(58, Math.min(402, x));
    });
    ovStartBtn.addEventListener("click", startOvertake);
    window.addEventListener("keydown", (e) => {
      ovKeys[e.code] = true;
      if (isViewActive("view-overtake") && ["ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }
    });
    window.addEventListener("keyup", (e) => { ovKeys[e.code] = false; });

    requestAnimationFrame(loopOvertake);
  }

  // =========================================================
  // 3. REALISTIC PIT STOP (Brake on Marks -> Torque Guns -> Drag Tyres)
  // =========================================================
  const psCanvas = document.getElementById("ps-canvas");
  if (psCanvas) {
    const pctx = psCanvas.getContext("2d");
    const psBestPill = document.getElementById("ps-best-pill");
    const psLastPill = document.getElementById("ps-last-pill");
    const psTimerEl = document.getElementById("ps-timer");
    const psPhaseBadge = document.getElementById("ps-phase-badge");
    const psStatus = document.getElementById("ps-status");
    const psResetBtn = document.getElementById("ps-reset");

    const PS_BEST_KEY = "f1_pit_real_best_v1";
    let psBest = Number(localStorage.getItem(PS_BEST_KEY) || 0);
    if (psBest) psBestPill.textContent = `Best Stop: ${(psBest / 1000).toFixed(3)}s`;

    // Phases: 'idle' | 'entry' | 'guns' | 'tyres' | 'release' | 'done'
    let phase = "idle";
    let carX = 80;
    let penaltyMs = 0;
    let pitStart = 0;
    let holdingHub = null;
    let draggingTyre = null;
    let pointer = { x: 0, y: 0 };
    let psLast = 0;

    const HUBS = [
      { id: "fl", x: 375, y: 98, torque: 0, fitted: false },
      { id: "fr", x: 375, y: 222, torque: 0, fitted: false },
      { id: "rl", x: 255, y: 98, torque: 0, fitted: false },
      { id: "rr", x: 255, y: 222, torque: 0, fitted: false },
    ];

    const RACK = [
      { id: 0, x: 580, y: 65, used: false },
      { id: 1, x: 580, y: 128, used: false },
      { id: 2, x: 580, y: 192, used: false },
      { id: 3, x: 580, y: 255, used: false },
    ];

    function resetPit() {
      phase = "entry";
      carX = 50;
      penaltyMs = 0;
      holdingHub = null;
      draggingTyre = null;
      HUBS.forEach((h) => { h.torque = 0; h.fitted = false; });
      RACK.forEach((r) => { r.used = false; });
      psTimerEl.textContent = "0.000s";
      psPhaseBadge.textContent = "PHASE 1: BRAKE ON MARKS";
      psStatus.textContent = "Press SPACE or CLICK when the car nose hits the yellow line (x=410)!";
    }

    function getCanvasPt(e) {
      const rect = psCanvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * 680,
        y: ((e.clientY - rect.top) / rect.height) * 320,
      };
    }

    function brakeOnMarks() {
      if (phase !== "entry") return;
      const err = Math.abs(carX - 315);
      penaltyMs = Math.round(err * 6);
      phase = "guns";
      pitStart = performance.now();
      psPhaseBadge.textContent = "PHASE 2: HOLD WHEEL NUTS (100%)";
      psStatus.textContent =
        err < 18
          ? "Perfect stop on the marks! Hold each of the 4 wheel hubs until 100%!"
          : `Off marks (+${(penaltyMs / 1000).toFixed(2)}s)! Hold each of the 4 hubs to 100%!`;
      if (sfx) sfx.light();
    }

    psCanvas.addEventListener("pointerdown", (e) => {
      const pt = getCanvasPt(e);
      pointer = pt;
      if (phase === "idle") { resetPit(); return; }
      if (phase === "entry") { brakeOnMarks(); return; }
      if (phase === "guns") {
        for (const h of HUBS) {
          if (h.torque < 100 && Math.hypot(pt.x - h.x, pt.y - h.y) < 30) {
            holdingHub = h;
            if (sfx) sfx.wheelGun();
            break;
          }
        }
      } else if (phase === "tyres") {
        for (const r of RACK) {
          if (!r.used && Math.hypot(pt.x - r.x, pt.y - r.y) < 28) {
            draggingTyre = r;
            break;
          }
        }
      } else if (phase === "release") {
        finishPitStop();
      }
    });

    psCanvas.addEventListener("pointermove", (e) => {
      pointer = getCanvasPt(e);
    });

    psCanvas.addEventListener("pointerup", () => {
      holdingHub = null;
      if (phase === "tyres" && draggingTyre) {
        for (const h of HUBS) {
          if (!h.fitted && Math.hypot(pointer.x - h.x, pointer.y - h.y) < 36) {
            h.fitted = true;
            draggingTyre.used = true;
            if (sfx) sfx.wheelGun();
            break;
          }
        }
        draggingTyre = null;
        if (HUBS.every((h) => h.fitted)) {
          phase = "release";
          psPhaseBadge.textContent = "PHASE 4: RELEASE!";
          psStatus.textContent = "ALL 4 SOFT TYRES ON! Click anywhere or press SPACE to release!";
          if (sfx) sfx.drsOpen();
        }
      }
    });

    function finishPitStop() {
      if (phase !== "release") return;
      phase = "done";
      const totalMs = Math.round(performance.now() - pitStart + penaltyMs);
      psTimerEl.textContent = `${(totalMs / 1000).toFixed(3)}s`;
      psLastPill.textContent = `Last: ${(totalMs / 1000).toFixed(3)}s`;
      if (!psBest || totalMs < psBest) {
        psBest = totalMs;
        localStorage.setItem(PS_BEST_KEY, String(psBest));
        psBestPill.textContent = `Best Stop: ${(psBest / 1000).toFixed(3)}s`;
      }
      psPhaseBadge.textContent = "CAR RELEASED!";
      psStatus.textContent = `Pit Stop complete in ${(totalMs / 1000).toFixed(3)}s (incl. ${(penaltyMs / 1000).toFixed(2)}s mark penalty)!`;
      if (sfx) sfx.win();
      addPoints(totalMs < 4500 ? 35 : 20, "Realistic Pit Stop!");
    }

    window.addEventListener("keydown", (e) => {
      if (isViewActive("view-pit") && e.code === "Space") {
        e.preventDefault();
        if (phase === "idle" || phase === "done") resetPit();
        else if (phase === "entry") brakeOnMarks();
        else if (phase === "release") finishPitStop();
      }
    });

    psResetBtn.addEventListener("click", resetPit);

    function loopPit(ts) {
      if (!psLast) psLast = ts;
      const dt = Math.min(0.05, (ts - psLast) / 1000);
      psLast = ts;

      if (isViewActive("view-pit")) {
        if (phase === "entry") {
          carX += 260 * dt;
          if (carX > 520) brakeOnMarks();
        } else if (phase === "guns" && holdingHub) {
          holdingHub.torque = Math.min(100, holdingHub.torque + 290 * dt);
          if (holdingHub.torque >= 100) {
            holdingHub = null;
            if (HUBS.every((h) => h.torque >= 100)) {
              phase = "tyres";
              psPhaseBadge.textContent = "PHASE 3: DRAG SOFT TYRES TO HUBS";
              psStatus.textContent = "Drag each red Soft tyre from the right rack onto the 4 glowing hubs!";
              if (sfx) sfx.correct();
            }
          }
        }
        if (phase === "guns" || phase === "tyres" || phase === "release") {
          const cur = (performance.now() - pitStart + penaltyMs) / 1000;
          psTimerEl.textContent = `${cur.toFixed(3)}s`;
        }

        // Draw Pit Box
        pctx.fillStyle = "#181415";
        pctx.fillRect(0, 0, 680, 320);

        // Pit box yellow lines
        pctx.strokeStyle = "#dfb04a";
        pctx.lineWidth = 3;
        pctx.setLineDash([10, 8]);
        pctx.strokeRect(210, 60, 220, 200);
        pctx.setLineDash([]);
        pctx.fillStyle = "rgba(223,176,74,0.12)";
        pctx.fillRect(408, 60, 8, 200);

        // Car body
        const cx = phase === "entry" ? carX : 315;
        pctx.fillStyle = "#c91822";
        pctx.fillRect(cx - 85, 130, 170, 60);
        pctx.fillStyle = "#fff";
        pctx.fillRect(cx + 80, 112, 14, 96);
        pctx.fillStyle = "#111";
        pctx.fillRect(cx - 95, 116, 12, 88);

        // Hubs
        HUBS.forEach((h) => {
          const hx = phase === "entry" ? cx + (h.x - 315) : h.x;
          pctx.beginPath();
          pctx.arc(hx, h.y, 18, 0, Math.PI * 2);
          pctx.fillStyle = h.fitted ? "#2aa885" : h.torque >= 100 ? "#dfb04a" : "#2e2729";
          pctx.fill();
          pctx.lineWidth = 3;
          pctx.strokeStyle = h.fitted ? "#41b5a8" : h.torque >= 100 ? "#ffe39b" : "#ff4d4d";
          pctx.stroke();

          if (phase === "guns" && h.torque > 0 && h.torque < 100) {
            pctx.beginPath();
            pctx.arc(hx, h.y, 23, -Math.PI / 2, -Math.PI / 2 + (h.torque / 100) * Math.PI * 2);
            pctx.strokeStyle = "#41b5a8";
            pctx.lineWidth = 4;
            pctx.stroke();
          }
          pctx.fillStyle = "#fff";
          pctx.font = "bold 10px Inter, sans-serif";
          pctx.textAlign = "center";
          pctx.fillText(h.fitted ? "OK" : h.id.toUpperCase(), hx, h.y + 4);
        });

        // Tyre rack
        RACK.forEach((r) => {
          if (r.used || r === draggingTyre) return;
          pctx.beginPath();
          pctx.arc(r.x, r.y, 20, 0, Math.PI * 2);
          pctx.fillStyle = "#1a1a1a";
          pctx.fill();
          pctx.lineWidth = 4;
          pctx.strokeStyle = "#e10600";
          pctx.stroke();
          pctx.fillStyle = "#fff";
          pctx.font = "bold 9px Inter, sans-serif";
          pctx.textAlign = "center";
          pctx.fillText("SOFT", r.x, r.y + 3);
        });

        if (draggingTyre) {
          pctx.beginPath();
          pctx.arc(pointer.x, pointer.y, 20, 0, Math.PI * 2);
          pctx.fillStyle = "#1a1a1a";
          pctx.fill();
          pctx.lineWidth = 4;
          pctx.strokeStyle = "#e10600";
          pctx.stroke();
        }
      }
      requestAnimationFrame(loopPit);
    }
    requestAnimationFrame(loopPit);
  }
})();
