// Additional F1 Games: Driver Guess, Higher/Lower, Circuit Quiz, Career Path, F1 Trivia, Who Am I?, Rank Top 4, Odd One Out

(function () {
  const drivers = window.F1_DRIVERS || [];
  const circuits = window.F1_CIRCUITS || [];
  const categories = window.F1_CATEGORIES || [];

  const NAT_FLAGS = {
    British: "🇬🇧", Italian: "🇮🇹", French: "🇫🇷", German: "🇩🇪",
    Brazilian: "🇧🇷", American: "🇺🇸", Spanish: "🇪🇸", Finnish: "🇫🇮",
    Australian: "🇦🇺", Dutch: "🇳🇱", Canadian: "🇨🇦", Japanese: "🇯🇵",
    Austrian: "🇦🇹", Swiss: "🇨🇭", Belgian: "🇧🇪", Argentine: "🇦🇷",
    Swedish: "🇸🇪", "New Zealander": "🇳🇿", Mexican: "🇲🇽", Danish: "🇩🇰",
    Monegasque: "🇲🇨", Thai: "🇹🇭", Chinese: "🇨🇳", Russian: "🇷🇺",
  };
  const flagOf = (nat) => (NAT_FLAGS[nat] ? NAT_FLAGS[nat] + " " : "");
  const pl = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

  function norm(s) {
    return s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function getDriverPool(poolKey) {
    if (poolKey === "legends") {
      return drivers.filter((d) => d.w >= 1 || d.p >= 5 || d.wdc >= 1);
    }
    if (poolKey === "current") {
      return drivers.filter((d) => (d.yrs[d.yrs.length - 1] || 0) >= 2025);
    }
    if (poolKey === "modern") {
      return drivers.filter((d) => (d.yrs[d.yrs.length - 1] || 0) >= 2000 && (d.yrs.length >= 2 || d.p >= 1));
    }
    return drivers.filter((d) => d.p >= 1 || d.yrs.length >= 4);
  }

  function searchDrivers(q) {
    const codeExact = [];
    const surStart = [];
    const firstStart = [];
    const sub = [];
    for (const d of drivers) {
      const parts = d.s.split(" ");
      const sur = parts[parts.length - 1] || "";
      if (d.c && d.c.toLowerCase() === q) codeExact.push(d);
      else if (sur.startsWith(q)) surStart.push(d);
      else if (d.s.startsWith(q)) firstStart.push(d);
      else if (d.s.includes(q)) sub.push(d);
    }
    return codeExact.concat(surStart, firstStart, sub).slice(0, 18);
  }

  // --- Unified GT7 Single-Bar Navigation & World Map ---
  const views = {
    hub: document.getElementById("view-hub"),
    grid: document.getElementById("view-grid"),
    guess: document.getElementById("view-guess"),
    hilow: document.getElementById("view-hilow"),
    circuit: document.getElementById("view-circuit"),
    career: document.getElementById("view-career"),
    whoami: document.getElementById("view-whoami"),
    rank: document.getElementById("view-rank"),
    odd: document.getElementById("view-odd"),
    lights: document.getElementById("view-lights"),
    blitz: document.getElementById("view-blitz"),
    pit: document.getElementById("view-pit"),
    overtake: document.getElementById("view-overtake"),
    quali: document.getElementById("view-quali"),
    fut: document.getElementById("view-fut"),
  };

  const topTabsEl = document.getElementById("gt-pavilion-tabs");
  const topPavilionEl = document.getElementById("gt-top-pavilion");
  const worldMapBtn = document.getElementById("btn-world-map");
  const stageBgEl = document.getElementById("f1-stage-bg");
  const stageImgEl = document.getElementById("f1-stage-img");
  const stageRainEl = document.getElementById("f1-stage-rain");
  const stageTrackEl = document.getElementById("f1-stage-track");
  const stageTrackGlow = document.getElementById("f1-stage-track-glow");
  const stageTrackLine = document.getElementById("f1-stage-track-line");
  const stageTrackPulse = document.getElementById("f1-stage-track-pulse");

  const STAGE_BACKDROPS = {
    grid: "assets/bg_starting_grid.jpg",
    lights: "assets/bg_starting_grid.jpg",
    overtake: "assets/bg_starting_grid.jpg",
    blitz: "assets/bg_starting_grid.jpg",
    pit: "assets/bg_pit_garage.jpg",
    quali: "assets/bg_night_circuit.jpg",
    circuit: "assets/bg_night_circuit.jpg",
    career: "assets/bg_paddock_museum.jpg",
    guess: "assets/bg_paddock_museum.jpg",
    hilow: "assets/bg_paddock_museum.jpg",
    whoami: "assets/bg_paddock_museum.jpg",
    rank: "assets/bg_paddock_museum.jpg",
    odd: "assets/bg_paddock_museum.jpg",
    fut_squad: "assets/bg_pit_garage.jpg",
    fut_packs: "assets/walkout_tunnel.jpg",
    fut_market: "assets/bg_paddock_museum.jpg",
    fut_club: "assets/wind_tunnel.jpg",
    fut_vault: "assets/bg_paddock_museum.jpg",
    fut_season: "assets/circuit_aerial_forest.jpg",
  };

  // Dedicated per-circuit aerial backdrop map (all 32 circuits + wet variant)
  const CIRCUIT_AERIAL_MAP = {
    spa: "assets/circuit_aerial_forest.jpg",
    monaco: "assets/circuit_aerial_harbor.jpg",
    marinabay: "assets/circuit_aerial_city_night.jpg",
    yasmarina: "assets/circuit_aerial_desert_night.jpg",
    monza: "assets/circuits/monza.jpg",
    silverstone: "assets/circuits/silverstone.jpg",
    suzuka: "assets/circuits/suzuka.jpg",
    interlagos: "assets/circuits/interlagos.jpg",
    redbullring: "assets/circuits/redbullring.jpg",
    hungaroring: "assets/circuits/hungaroring.jpg",
    zandvoort: "assets/circuits/zandvoort.jpg",
    imola: "assets/circuits/imola.jpg",
    baku: "assets/circuits/baku.jpg",
    montreal: "assets/circuits/montreal.jpg",
    cota: "assets/circuits/cota.jpg",
    mexico: "assets/circuits/mexico.jpg",
    vegas: "assets/circuits/vegas.jpg",
    miami: "assets/circuits/miami.jpg",
    jeddah: "assets/circuits/jeddah.jpg",
    lusail: "assets/circuits/lusail.jpg",
    bahrain: "assets/circuits/bahrain.jpg",
    albertpark: "assets/circuits/albertpark.jpg",
    barcelona: "assets/circuits/barcelona.jpg",
    shanghai: "assets/circuits/shanghai.jpg",
    hockenheim: "assets/circuits/hockenheim.jpg",
    nurburgring: "assets/circuits/nurburgring.jpg",
    sepang: "assets/circuits/sepang.jpg",
    istanbul: "assets/circuits/istanbul.jpg",
    portimao: "assets/circuits/portimao.jpg",
    mugello: "assets/circuits/mugello.jpg",
    paulricard: "assets/circuits/paulricard.jpg",
    kyalami: "assets/circuits/kyalami.jpg",
  };

  const QUALI_TRACK_TO_CIRCUIT = {
    oval: "monza",
    austria: "redbullring",
    technical: "suzuka",
  };

  function updateStageBackdrop(viewKey, opts = {}) {
    if (!stageBgEl) return;
    if (!viewKey || viewKey === "hub") {
      stageBgEl.classList.add("hidden");
      return;
    }
    stageBgEl.classList.remove("hidden");

    const futTab = opts.futTab || (window.getActiveFutTab ? window.getActiveFutTab() : "squad");
    const lookupKey = viewKey === "fut" ? `fut_${futTab}` : viewKey;
    let nextSrc = STAGE_BACKDROPS[lookupKey] || "assets/bg_night_circuit.jpg";

    if (viewKey === "fut" && futTab === "season") {
      if ((opts.wetness || 0) >= 28) {
        nextSrc = "assets/circuit_aerial_rain.jpg";
      } else {
        nextSrc = CIRCUIT_AERIAL_MAP[opts.circuitId] || "assets/circuit_aerial_forest.jpg";
      }
    }

    if (stageImgEl && stageImgEl.dataset.curSrc !== nextSrc) {
      stageImgEl.dataset.curSrc = nextSrc;
      stageImgEl.classList.add("fading");
      setTimeout(() => {
        stageImgEl.src = nextSrc;
        stageImgEl.classList.remove("fading");
      }, 140);
    }

    let svgPath = opts.circuitSvg || "";
    if (!svgPath && opts.circuitId) {
      const found = circuits.find((c) => c.id === opts.circuitId);
      if (found) svgPath = found.svgPath || "";
    }
    if (!svgPath && viewKey === "quali") {
      const activeQualiBtn = document.querySelector("#qh-track-selector .size-btn.active");
      const tk = activeQualiBtn ? activeQualiBtn.dataset.track : "oval";
      const cid = QUALI_TRACK_TO_CIRCUIT[tk] || "monza";
      const found = circuits.find((c) => c.id === cid);
      if (found) svgPath = found.svgPath || "";
    }

    if (stageTrackEl && stageTrackGlow && stageTrackLine && stageTrackPulse) {
      const showBgTrack = Boolean(svgPath) && !(viewKey === "fut" && futTab === "season");
      if (showBgTrack) {
        stageTrackGlow.setAttribute("d", svgPath);
        stageTrackLine.setAttribute("d", svgPath);
        stageTrackPulse.setAttribute("d", svgPath);
        stageTrackEl.classList.remove("hidden");
      } else {
        stageTrackEl.classList.add("hidden");
      }
    }

    if (stageRainEl) {
      stageRainEl.classList.toggle("hidden", !((opts.wetness || 0) >= 25 && viewKey === "fut" && futTab === "season"));
    }
    const liveCanvas = document.getElementById("f1-live-stage-canvas");
    const moodEl = document.getElementById("f1-stage-mood");
    const isFutSeason = viewKey === "fut" && futTab === "season";
    if (liveCanvas) {
      liveCanvas.classList.toggle("hidden", !isFutSeason);
    }
    if (moodEl && !isFutSeason) {
      moodEl.className = "f1-stage-mood";
    }
  }
  window.updateStageBackdrop = updateStageBackdrop;

  const PAVILION_GROUPS = {
    arcade: [
      { id: "lights", label: "Lights Out" },
      { id: "quali", label: "Quali Hotlap" },
      { id: "overtake", label: "F1 Overtake" },
      { id: "pit", label: "Pit Stop" },
      { id: "blitz", label: "60s Blitz" },
    ],
    museum: [
      { id: "career", label: "Career Path" },
      { id: "guess", label: "Driver Guess" },
      { id: "circuit", label: "Circuit Quiz" },
      { id: "hilow", label: "Higher / Lower" },
      { id: "whoami", label: "Who Am I?" },
      { id: "rank", label: "Rank Top 4" },
      { id: "odd", label: "Odd One Out" },
    ],
    fut: [
      { id: "squad", label: "My Garage" },
      { id: "packs", label: "Pack Café" },
      { id: "market", label: "Brand Central" },
      { id: "season", label: "World Circuits" },
      { id: "club", label: "Training Camp" },
      { id: "vault", label: "Card Vault" },
    ],
  };

  function updateTopBarFor(target, futTabKey) {
    if (worldMapBtn) worldMapBtn.classList.toggle("hidden", target === "hub");
    if (!topTabsEl) return;

    if (target === "fut") {
      const curFut = futTabKey || (window.getActiveFutTab ? window.getActiveFutTab() : "squad");
      const futMap = {
        squad: "MY GARAGE",
        packs: "PACK CAFÉ",
        market: "BRAND CENTRAL",
        season: "WORLD CIRCUITS",
        club: "TRAINING CAMP",
        vault: "CARD VAULT",
      };
      if (topPavilionEl) topPavilionEl.textContent = futMap[curFut] || "ULTIMATE TEAM";
      topTabsEl.innerHTML = PAVILION_GROUPS.fut
        .map(
          (item) =>
            `<button type="button" class="gt-tab-btn ${item.id === curFut ? "active" : ""}" data-top-fut="${item.id}">${item.label}</button>`
        )
        .join("");
      topTabsEl.querySelectorAll("[data-top-fut]").forEach((b) => {
        b.addEventListener("click", () => {
          if (window.switchFutTab) window.switchFutTab(b.dataset.topFut);
          updateTopBarFor("fut", b.dataset.topFut);
        });
      });
      return;
    }

    const isArcade = PAVILION_GROUPS.arcade.some((g) => g.id === target);
    const isMuseum = PAVILION_GROUPS.museum.some((g) => g.id === target);

    if (topPavilionEl) {
      topPavilionEl.textContent =
        target === "hub"
          ? "WORLD MAP"
          : target === "grid"
          ? "F1 GRID STADIUM"
          : isArcade
          ? "ARCADE CENTER"
          : "F1 MUSEUM";
    }

    const grp = isArcade ? PAVILION_GROUPS.arcade : isMuseum ? PAVILION_GROUPS.museum : null;
    if (!grp) {
      topTabsEl.innerHTML = "";
      return;
    }
    topTabsEl.innerHTML = grp
      .map(
        (item) =>
          `<button type="button" class="gt-tab-btn ${item.id === target ? "active" : ""}" data-top-game="${item.id}">${item.label}</button>`
      )
      .join("");
    topTabsEl.querySelectorAll("[data-top-game]").forEach((b) => {
      b.addEventListener("click", () => openPaddockGame(b.dataset.topGame));
    });
  }

  function openPaddockGame(target, opts = {}) {
    Object.entries(views).forEach(([k, el]) => {
      if (el) el.classList.toggle("hidden", k !== target);
    });
    if (opts.futTab && typeof window.switchFutTab === "function") {
      window.switchFutTab(opts.futTab);
    }
    updateTopBarFor(target, opts.futTab);
    if (target === "circuit") {
      updateStageBackdrop("circuit", { circuitId: cqDone && cqTarget ? cqTarget.id : "" });
    } else if (target === "fut" && typeof window.syncFutBackdrop === "function") {
      window.syncFutBackdrop();
    } else {
      updateStageBackdrop(target, opts);
    }
    if (window.F1FX && window.F1FX.sfx && window.F1FX.sfx.gtEnter) {
      window.F1FX.sfx.gtEnter();
    }
  }
  window.openPaddockGame = openPaddockGame;

  if (worldMapBtn) {
    worldMapBtn.addEventListener("click", () => openPaddockGame("hub"));
  }

  const hoverTitleEl = document.getElementById("gt-hover-title");
  const hoverSubEl = document.getElementById("gt-hover-sub");
  const hoverDescEl = document.getElementById("gt-hover-desc");
  document.querySelectorAll(".gt-marker").forEach((pin) => {
    pin.addEventListener("mouseenter", () => {
      if (hoverTitleEl) hoverTitleEl.textContent = pin.dataset.title || "";
      if (hoverSubEl) hoverSubEl.textContent = pin.dataset.sub || "";
      if (hoverDescEl) hoverDescEl.textContent = pin.dataset.desc || "";
      if (window.F1FX && window.F1FX.sfx && window.F1FX.sfx.gtHover) {
        window.F1FX.sfx.gtHover();
      }
    });
    pin.addEventListener("click", () => {
      openPaddockGame(pin.dataset.hubGame, { futTab: pin.dataset.hubFut || "" });
    });
  });

  updateTopBarFor("hub");

  // =========================================================
  // GAME 2: DRIVER GUESS (Wordle-style)
  // =========================================================
  const dgEraBtns = document.querySelectorAll("#dg-era-selector .size-btn");
  const dgNewBtn = document.getElementById("dg-new");
  const dgInput = document.getElementById("dg-input");
  const dgDropdown = document.getElementById("dg-dropdown");
  const dgStatus = document.getElementById("dg-status");
  const dgTbody = document.getElementById("dg-tbody");

  let dgEra = "legends";
  let dgTarget = null;
  let dgGuesses = [];
  let dgDone = false;
  let dgMatches = [];
  let dgHi = 0;

  function startDriverGuess() {
    const pool = getDriverPool(dgEra);
    dgTarget = pool[Math.floor(Math.random() * pool.length)];
    dgGuesses = [];
    dgDone = false;
    dgInput.value = "";
    dgInput.disabled = false;
    dgDropdown.classList.add("hidden");
    dgTbody.innerHTML = "";
    dgStatus.textContent = "Guess 1 of 8 — Start typing an F1 driver!";
    dgStatus.style.color = "";
  }

  function renderDgDropdown(raw) {
    const q = norm(raw);
    if (!q || dgDone) {
      dgDropdown.classList.add("hidden");
      return;
    }
    const usedIds = new Set(dgGuesses.map((g) => g.id));
    dgMatches = searchDrivers(q);
    if (dgHi >= dgMatches.length) dgHi = 0;

    if (!dgMatches.length) {
      dgDropdown.innerHTML = `<div class="search-empty">No driver found</div>`;
      dgDropdown.classList.remove("hidden");
      return;
    }

    dgDropdown.innerHTML = "";
    dgMatches.forEach((d, idx) => {
      const used = usedIds.has(d.id);
      const item = document.createElement("button");
      item.type = "button";
      item.className = "search-item" + (used ? " used" : "") + (idx === dgHi ? " active" : "");
      item.innerHTML = `
        <span class="search-item-name">${esc(d.n)}</span>
        <span class="search-item-right">${d.c ? esc(d.c) : ""} ${used ? '<span class="used-tag">Guessed</span>' : ""}</span>
      `;
      if (!used) item.addEventListener("click", () => submitDgGuess(d));
      dgDropdown.appendChild(item);
    });
    dgDropdown.classList.remove("hidden");
  }

  function numCell(val, targetVal, nearDiff) {
    if (val === targetVal) return { cls: "dg-green", text: `${val}` };
    const arrow = val < targetVal ? " ↑" : " ↓";
    const cls = Math.abs(val - targetVal) <= nearDiff ? "dg-yellow" : "dg-red";
    return { cls, text: `${val}${arrow}` };
  }

  function submitDgGuess(drv) {
    if (dgDone || dgGuesses.some((g) => g.id === drv.id)) return;
    dgGuesses.push(drv);
    dgInput.value = "";
    dgDropdown.classList.add("hidden");

    const t = dgTarget;
    const dDeb = drv.yrs[0] || 0;
    const tDeb = t.yrs[0] || 0;
    const natCls =
      drv.nat === t.nat
        ? "dg-green"
        : drv.altNat === t.nat || drv.nat === t.altNat || (drv.altNat && drv.altNat === t.altNat)
        ? "dg-yellow"
        : "dg-red";
    const deb = numCell(dDeb, tDeb, 3);
    const sea = numCell(drv.yrs.length, t.yrs.length, 2);
    const win = numCell(drv.w, t.w, 5);
    const pod = numCell(drv.p, t.p, 10);
    const wdc = numCell(drv.wdc, t.wdc, 1);
    const shared = drv.t.some((tm) => t.t.includes(tm));

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="${drv.id === t.id ? "dg-green" : ""}">${esc(drv.n)}</td>
      <td class="${natCls}">${flagOf(drv.nat)}${esc(drv.nat)}</td>
      <td class="${deb.cls}">${deb.text}</td>
      <td class="${sea.cls}">${sea.text}</td>
      <td class="${win.cls}">${win.text}</td>
      <td class="${pod.cls}">${pod.text}</td>
      <td class="${wdc.cls}">${wdc.text}</td>
      <td class="${shared ? "dg-green" : "dg-red"}">${shared ? "Yes ✓" : "No ✕"}</td>
    `;
    dgTbody.prepend(tr);

    if (drv.id === t.id) {
      dgDone = true;
      dgInput.disabled = true;
      dgStatus.textContent = `🏆 Correct! It was ${t.n} in ${dgGuesses.length}/8 guesses!`;
      dgStatus.style.color = "var(--win-color)";
      if (window.F1FX) {
        window.F1FX.sfx.win();
        window.F1FX.addPoints(Math.max(10, 45 - dgGuesses.length * 4), "Driver Guess!");
      }
    } else if (dgGuesses.length >= 8) {
      dgDone = true;
      dgInput.disabled = true;
      dgStatus.textContent = `Out of guesses! The driver was ${t.n} (${flagOf(t.nat)}${t.nat}, debut ${tDeb}).`;
      dgStatus.style.color = "var(--loss-color)";
    } else {
      dgStatus.textContent = `Guess ${dgGuesses.length + 1} of 8`;
    }
  }

  dgEraBtns.forEach((b) => {
    b.addEventListener("click", () => {
      dgEra = b.dataset.era;
      dgEraBtns.forEach((x) => x.classList.toggle("active", x === b));
      startDriverGuess();
    });
  });
  dgNewBtn.addEventListener("click", startDriverGuess);
  dgInput.addEventListener("input", () => { dgHi = 0; renderDgDropdown(dgInput.value); });
  dgInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" && dgMatches.length) {
      e.preventDefault(); dgHi = (dgHi + 1) % dgMatches.length; renderDgDropdown(dgInput.value);
    } else if (e.key === "ArrowUp" && dgMatches.length) {
      e.preventDefault(); dgHi = (dgHi - 1 + dgMatches.length) % dgMatches.length; renderDgDropdown(dgInput.value);
    } else if (e.key === "Enter" && dgMatches[dgHi]) {
      e.preventDefault(); submitDgGuess(dgMatches[dgHi]);
    } else if (e.key === "Escape") {
      dgDropdown.classList.add("hidden");
    }
  });

  // =========================================================
  // GAME 3: HIGHER OR LOWER (Smart close matchups, no 0-win fodder)
  // =========================================================
  const hlTopicBtns = document.querySelectorAll("#hl-topic-selector .size-btn");
  const hlStreakPill = document.getElementById("hl-streak-pill");
  const hlBestPill = document.getElementById("hl-best-pill");
  const hlPrompt = document.getElementById("hl-prompt");
  const hlArena = document.getElementById("hl-arena");
  const hlFeedback = document.getElementById("hl-feedback");

  const HL_BEST_KEY = "f1_hilow_best_v1";
  let hlTopic = "mixed";
  let hlStreak = 0;
  let hlBest = Number(localStorage.getItem(HL_BEST_KEY) || 0);
  let hlLocked = false;
  let hlCurrent = null;

  function updateHlScore() {
    hlStreakPill.textContent = `Streak: ${hlStreak}`;
    hlBestPill.textContent = `Best: ${hlBest}`;
  }

  function pickClosePair(arr, valFn, maxGap) {
    const a = arr[Math.floor(Math.random() * arr.length)];
    const va = valFn(a);
    const close = arr.filter((x) => x !== a && valFn(x) !== va && Math.abs(valFn(x) - va) <= maxGap);
    if (close.length) {
      return [a, close[Math.floor(Math.random() * close.length)]];
    }
    const diff = arr.filter((x) => x !== a && valFn(x) !== va);
    if (diff.length) {
      return [a, diff[Math.floor(Math.random() * diff.length)]];
    }
    return [arr[0], arr[1]];
  }

  function nextHlRound() {
    hlLocked = false;
    hlFeedback.className = "hl-feedback hidden";

    const useCircuits =
      hlTopic === "circuits" || (hlTopic === "mixed" && Math.random() < 0.4);

    if (useCircuits && circuits.length >= 2) {
      const modes = [
        { q: "Which F1 circuit is LONGER?", val: (c) => c.len, fmt: (c) => `${c.len.toFixed(3)} km`, gap: 1.2 },
        { q: "Which F1 circuit has MORE CORNERS?", val: (c) => c.turns, fmt: (c) => pl(c.turns, "turn"), gap: 5 },
        { q: "Which circuit hosted an F1 GP MORE RECENTLY for the first time?", val: (c) => c.first, fmt: (c) => `First GP: ${c.first}`, gap: 25 },
      ];
      const m = modes[Math.floor(Math.random() * modes.length)];
      const [a, b] = pickClosePair(circuits, m.val, m.gap);
      hlCurrent = {
        q: m.q,
        left: { title: a.short, sub: `${a.flag} ${a.country}`, val: m.val(a), fmt: m.fmt(a) },
        right: { title: b.short, sub: `${b.flag} ${b.country}`, val: m.val(b), fmt: m.fmt(b) },
      };
    } else {
      const driverModes = [
        {
          q: "Who has MORE F1 Race Wins?",
          pool: drivers.filter((d) => d.w >= 2),
          val: (d) => d.w,
          fmt: (d) => pl(d.w, "win"),
          gap: 18,
        },
        {
          q: "Who has MORE F1 Career Podiums?",
          pool: drivers.filter((d) => d.p >= 6),
          val: (d) => d.p,
          fmt: (d) => pl(d.p, "podium"),
          gap: 30,
        },
        {
          q: "Who raced in MORE F1 Seasons?",
          pool: drivers.filter((d) => d.yrs.length >= 5 && (d.p >= 1 || d.yrs.length >= 8)),
          val: (d) => d.yrs.length,
          fmt: (d) => pl(d.yrs.length, "season"),
          gap: 5,
        },
        {
          q: "Who made their F1 debut MORE RECENTLY?",
          pool: drivers.filter((d) => d.w >= 1 || d.p >= 5),
          val: (d) => d.yrs[0] || 1950,
          fmt: (d) => `Debut: ${d.yrs[0]}`,
          gap: 16,
        },
      ];
      const m = driverModes[Math.floor(Math.random() * driverModes.length)];
      const [a, b] = pickClosePair(m.pool, m.val, m.gap);
      hlCurrent = {
        q: m.q,
        left: { title: a.n, sub: `${flagOf(a.nat)}${a.nat} • ${a.yrs[0]}–${a.yrs[a.yrs.length - 1]}`, val: m.val(a), fmt: m.fmt(a) },
        right: { title: b.n, sub: `${flagOf(b.nat)}${b.nat} • ${b.yrs[0]}–${b.yrs[b.yrs.length - 1]}`, val: m.val(b), fmt: m.fmt(b) },
      };
    }

    hlPrompt.textContent = hlCurrent.q;
    hlArena.innerHTML = `
      <button type="button" class="hl-card clickable" id="hl-left">
        <div class="hl-name">${esc(hlCurrent.left.title)}</div>
        <div class="hl-sub">${esc(hlCurrent.left.sub)}</div>
        <div class="hl-stat">${esc(hlCurrent.left.fmt)}</div>
      </button>
      <div class="hl-vs">VS</div>
      <button type="button" class="hl-card clickable" id="hl-right">
        <div class="hl-name">${esc(hlCurrent.right.title)}</div>
        <div class="hl-sub">${esc(hlCurrent.right.sub)}</div>
        <div class="hl-stat" id="hl-right-val">?</div>
      </button>
    `;

    document.getElementById("hl-left").addEventListener("click", () => answerHl("left"));
    document.getElementById("hl-right").addEventListener("click", () => answerHl("right"));
  }

  function answerHl(side) {
    if (hlLocked) return;
    hlLocked = true;
    const lCard = document.getElementById("hl-left");
    const rCard = document.getElementById("hl-right");
    document.getElementById("hl-right-val").textContent = hlCurrent.right.fmt;

    const lVal = hlCurrent.left.val;
    const rVal = hlCurrent.right.val;
    const win =
      (side === "left" && lVal >= rVal) || (side === "right" && rVal >= lVal);

    const chosen = side === "left" ? lCard : rCard;
    chosen.classList.add(win ? "hl-win" : "hl-lose");

    if (win) {
      hlStreak += 1;
      if (hlStreak > hlBest) {
        hlBest = hlStreak;
        localStorage.setItem(HL_BEST_KEY, String(hlBest));
      }
      hlFeedback.className = "hl-feedback result-banner win";
      hlFeedback.textContent = `✓ Correct! Streak: ${hlStreak}`;
      if (window.F1FX) {
        window.F1FX.sfx.correct();
        window.F1FX.addPoints(8 + Math.min(12, hlStreak * 2));
      }
    } else {
      hlStreak = 0;
      hlFeedback.className = "hl-feedback result-banner loss";
      hlFeedback.textContent = `✕ Wrong! Streak reset to 0.`;
      if (window.F1FX) window.F1FX.sfx.wrong();
    }
    updateHlScore();
    setTimeout(nextHlRound, 1400);
  }

  hlTopicBtns.forEach((b) => {
    b.addEventListener("click", () => {
      hlTopic = b.dataset.topic;
      hlTopicBtns.forEach((x) => x.classList.toggle("active", x === b));
      nextHlRound();
    });
  });

  // =========================================================
  // GAME 4: CIRCUIT QUIZ (with 2025-2026 / Classic / All pool)
  // =========================================================
  const cqPoolBtns = document.querySelectorAll("#cq-pool-selector .size-btn");
  const cqScorePill = document.getElementById("cq-score-pill");
  const cqStreakPill = document.getElementById("cq-streak-pill");
  const cqAttemptsPill = document.getElementById("cq-attempts-pill");
  const cqNextBtn = document.getElementById("cq-next");
  const cqCard = document.getElementById("cq-card");

  let cqPool = "modern";
  let cqScore = 0;
  let cqStreak = 0;
  let cqTarget = null;
  let cqOptions = [];
  let cqAttempt = 1;
  let cqWrongIds = new Set();
  let cqDone = false;
  let cqFocusPt = [500, 500];

  function pickFocusPoint(svgPath) {
    const tokens = svgPath.replace(/[ML]/g, "").trim().split(/\s+/);
    if (tokens.length < 4) return [500, 500];
    const idx = Math.floor(Math.random() * tokens.length);
    const [x, y] = tokens[idx].split(",").map(Number);
    return [isNaN(x) ? 500 : x, isNaN(y) ? 500 : y];
  }

  function getTrackViewBox(step) {
    if (step >= 3 || cqDone) return "0 0 1000 1000";
    const size = step === 1 ? 360 : 660;
    const half = size / 2;
    const x = Math.max(0, Math.min(1000 - size, cqFocusPt[0] - half));
    const y = Math.max(0, Math.min(1000 - size, cqFocusPt[1] - half));
    return `${x.toFixed(0)} ${y.toFixed(0)} ${size} ${size}`;
  }

  function renderCircuitQuiz() {
    if (!cqTarget) return;
    if (views.circuit && !views.circuit.classList.contains("hidden")) {
      updateStageBackdrop("circuit", { circuitId: cqDone ? cqTarget.id : "" });
    }
    const left = cqDone ? 0 : 4 - cqAttempt;
    cqAttemptsPill.textContent = cqDone ? "Round Done" : `Attempts: ${left} left`;
    const zoomLabel =
      cqDone || cqAttempt >= 3
        ? "Full Track (100%)"
        : cqAttempt === 1
        ? "Sector Zoom (Attempt 1 • +3 pts)"
        : "Medium Zoom (Attempt 2 • +2 pts)";

    const unlockedCount = cqDone ? 3 : cqAttempt;
    const clueLabels = ["Clue 1 (Corners)", "Clue 2 (Track)", "Clue 3 (Region & Era)"];
    const cluesHtml = cqTarget.clues
      .slice(0, unlockedCount)
      .map(
        (txt, i) =>
          `<div class="cq-clue"><span class="cq-clue-tag">${clueLabels[i]}:</span>${esc(txt)}</div>`
      )
      .join("");

    cqCard.innerHTML = `
      <div class="cq-track-box">
        <span class="cq-zoom-badge">${zoomLabel}</span>
        <svg viewBox="${getTrackViewBox(cqAttempt)}" preserveAspectRatio="xMidYMid meet">
          <path d="${cqTarget.svgPath}" fill="none" stroke="${cqDone && !cqWrongIds.has(cqTarget.id) ? "#41b5a8" : "#e05259"}" stroke-width="${cqAttempt === 1 && !cqDone ? 10 : 14}" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </div>
      <div class="cq-clue-list">${cluesHtml}</div>
      <div class="cq-options">
        ${cqOptions
          .map((o) => {
            let cls = "cq-opt-btn";
            if (cqDone && o.id === cqTarget.id) cls += " correct";
            else if (cqWrongIds.has(o.id)) cls += " wrong";
            const dis = cqDone || cqWrongIds.has(o.id) ? "disabled" : "";
            return `<button type="button" class="${cls}" data-cid="${o.id}" ${dis}>${esc(o.short)}</button>`;
          })
          .join("")}
      </div>
    `;

    cqCard.querySelectorAll(".cq-opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (cqDone) return;
        const cid = btn.dataset.cid;
        if (cid === cqTarget.id) {
          const pts = 4 - cqAttempt;
          cqScore += pts;
          cqStreak += 1;
          cqDone = true;
          if (window.F1FX) {
            window.F1FX.sfx.correct();
            window.F1FX.addPoints(pts * 10, "Circuit Quiz!");
          }
        } else {
          cqWrongIds.add(cid);
          if (window.F1FX) window.F1FX.sfx.wrong();
          if (cqAttempt >= 3) {
            cqStreak = 0;
            cqDone = true;
          } else {
            cqAttempt += 1;
          }
        }
        cqScorePill.textContent = `Score: ${cqScore}`;
        cqStreakPill.textContent = `Streak: ${cqStreak}`;
        renderCircuitQuiz();
      });
    });
  }

  function nextCircuitQuiz() {
    const pool =
      cqPool === "all"
        ? circuits
        : circuits.filter((c) => c.era === cqPool);
    if (!pool.length) return;
    cqAttempt = 1;
    cqWrongIds = new Set();
    cqDone = false;
    cqTarget = pool[Math.floor(Math.random() * pool.length)];
    cqFocusPt = pickFocusPoint(cqTarget.svgPath);
    const distractors = pool
      .filter((c) => c.id !== cqTarget.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 5);
    cqOptions = [cqTarget, ...distractors].sort(() => Math.random() - 0.5);
    renderCircuitQuiz();
  }

  cqPoolBtns.forEach((b) => {
    b.addEventListener("click", () => {
      cqPool = b.dataset.pool;
      cqPoolBtns.forEach((x) => x.classList.toggle("active", x === b));
      nextCircuitQuiz();
    });
  });
  cqNextBtn.addEventListener("click", nextCircuitQuiz);

  // =========================================================
  // GAME 5: CAREER PATH (with Legends / Current Grid / All pool)
  // =========================================================
  const cpPoolBtns = document.querySelectorAll("#cp-pool-selector .size-btn");
  const cpScorePill = document.getElementById("cp-score-pill");
  const cpStreakPill = document.getElementById("cp-streak-pill");
  const cpAttemptsPill = document.getElementById("cp-attempts-pill");
  const cpNextBtn = document.getElementById("cp-next");
  const cpCard = document.getElementById("cp-card");

  let cpPoolKey = "legends";
  let cpScore = 0;
  let cpStreak = 0;
  let cpTarget = null;
  let cpAttempt = 1;
  let cpDone = false;
  let cpWrongGuesses = [];

  function nextCareerPath() {
    let pool = getDriverPool(cpPoolKey).filter((d) => d.t.length >= 2);
    if (!pool.length) pool = getDriverPool(cpPoolKey);
    cpTarget = pool[Math.floor(Math.random() * pool.length)];
    cpAttempt = 1;
    cpDone = false;
    cpWrongGuesses = [];
    renderCareerPath();
  }

  function renderCareerPath() {
    if (!cpTarget) return;
    const left = cpDone ? 0 : 4 - cpAttempt;
    cpAttemptsPill.textContent = cpDone ? "Round Done" : `Attempts: ${left} left`;

    const stints = cpTarget.th && cpTarget.th.length ? cpTarget.th : cpTarget.t.map((t) => [t, 0, 0]);
    const showYears = cpAttempt >= 2 || cpDone;
    const teamsHtml = stints
      .map(([tm, y1, y2], idx) => {
        const yrTxt = showYears && y1 ? ` (${y1 === y2 ? y1 : `${y1}–${y2}`})` : "";
        const col = window.F1FX ? window.F1FX.getTeamColor(tm) : "#285255";
        const arrow = idx < stints.length - 1 ? `<span class="cp-arrow">→</span>` : "";
        return `<span style="display:inline-flex;align-items:center;gap:6px;"><span class="cp-team-node" style="border-bottom: 3px solid ${col};">${esc(tm)}${esc(yrTxt)}</span>${arrow}</span>`;
      })
      .join("");

    const hints = [];
    if (cpAttempt >= 2 || cpDone) {
      hints.push(
        `<div class="cq-clue"><span class="cq-clue-tag">Hint 1:</span>Nationality: ${flagOf(cpTarget.nat)}${esc(cpTarget.nat)} • Debut: ${cpTarget.yrs[0]} (${pl(cpTarget.yrs.length, "season")})</div>`
      );
    }
    if (cpAttempt >= 3 || cpDone) {
      const init = cpTarget.n.split(" ").map((p) => p[0] + ".").join(" ");
      hints.push(
        `<div class="cq-clue"><span class="cq-clue-tag">Hint 2:</span>${pl(cpTarget.w, "win")}, ${pl(cpTarget.p, "podium")}, ${cpTarget.wdc} WDC • Initials: ${esc(init)}</div>`
      );
    }

    const won = cpDone && !cpWrongGuesses.includes("__fail");
    const resultBanner = cpDone
      ? `<div class="result-banner ${won ? "win" : "loss"}">${
          won ? `✓ Correct! It was ${esc(cpTarget.n)}!` : `✕ Answer: ${esc(cpTarget.n)}`
        }</div>`
      : "";

    cpCard.innerHTML = `
      <div class="cp-timeline">${teamsHtml}</div>
      ${hints.length ? `<div class="cq-clue-list">${hints.join("")}</div>` : ""}
      ${
        cpDone
          ? resultBanner
          : `<div class="dg-search-wrap" style="max-width:100%;">
               <input id="cp-input" type="text" placeholder="Type driver name or code..." autocomplete="off" />
               <div id="cp-dropdown" class="dg-dropdown hidden"></div>
             </div>`
      }
      ${
        cpWrongGuesses.filter((x) => x !== "__fail").length
          ? `<div class="dir-card-meta">Wrong guesses: ${cpWrongGuesses.filter((x) => x !== "__fail").map(esc).join(", ")}</div>`
          : ""
      }
    `;

    if (!cpDone) {
      const inp = document.getElementById("cp-input");
      const dd = document.getElementById("cp-dropdown");
      let matches = [];
      let hi = 0;

      const submitCp = (d) => {
        if (d.id === cpTarget.id) {
          const pts = 4 - cpAttempt;
          cpScore += pts;
          cpStreak += 1;
          cpDone = true;
          if (window.F1FX) {
            window.F1FX.sfx.win();
            window.F1FX.addPoints(pts * 12, "Career Path!");
          }
        } else {
          cpWrongGuesses.push(d.n);
          if (window.F1FX) window.F1FX.sfx.wrong();
          if (cpAttempt >= 3) {
            cpWrongGuesses.push("__fail");
            cpStreak = 0;
            cpDone = true;
          } else {
            cpAttempt += 1;
          }
        }
        cpScorePill.textContent = `Score: ${cpScore}`;
        cpStreakPill.textContent = `Streak: ${cpStreak}`;
        renderCareerPath();
      };

      const renderDd = () => {
        const q = norm(inp.value);
        if (!q) {
          dd.classList.add("hidden");
          return;
        }
        matches = searchDrivers(q);
        if (hi >= matches.length) hi = 0;
        dd.innerHTML = "";
        matches.forEach((d, idx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "search-item" + (idx === hi ? " active" : "");
          btn.innerHTML = `<span class="search-item-name">${esc(d.n)}</span><span class="search-item-right">${esc(d.c || "")}</span>`;
          btn.addEventListener("click", () => submitCp(d));
          dd.appendChild(btn);
        });
        dd.classList.remove("hidden");
      };

      inp.addEventListener("input", () => { hi = 0; renderDd(); });
      inp.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown" && matches.length) {
          e.preventDefault(); hi = (hi + 1) % matches.length; renderDd();
        } else if (e.key === "ArrowUp" && matches.length) {
          e.preventDefault(); hi = (hi - 1 + matches.length) % matches.length; renderDd();
        } else if (e.key === "Enter" && matches[hi]) {
          e.preventDefault(); submitCp(matches[hi]);
        }
      });
      setTimeout(() => inp.focus(), 20);
    }
  }

  cpPoolBtns.forEach((b) => {
    b.addEventListener("click", () => {
      cpPoolKey = b.dataset.pool;
      cpPoolBtns.forEach((x) => x.classList.toggle("active", x === b));
      nextCareerPath();
    });
  });
  cpNextBtn.addEventListener("click", nextCareerPath);

  // =========================================================
  // GAME 6: LIGHTS OUT (F1 Reaction Start)
  // =========================================================
  const loBestPill = document.getElementById("lo-best-pill");
  const loAvgPill = document.getElementById("lo-avg-pill");
  const loGantry = document.getElementById("lo-gantry");
  const loReadout = document.getElementById("lo-readout");
  const loCompare = document.getElementById("lo-compare");
  const loPad = document.getElementById("lo-pad");

  const LO_BEST_KEY = "f1_lights_best_v1";
  let loBest = Number(localStorage.getItem(LO_BEST_KEY) || 0);
  let loTimes = [];
  let loState = "idle"; // 'idle' | 'lighting' | 'waiting' | 'go'
  let loTimers = [];
  let loGoTime = 0;

  function clearLoTimers() {
    loTimers.forEach((t) => clearTimeout(t));
    loTimers = [];
  }

  function updateLoPills() {
    loBestPill.textContent = loBest ? `Best: ${(loBest / 1000).toFixed(3)}s` : "Best: —";
    if (loTimes.length) {
      const avg = loTimes.reduce((a, b) => a + b, 0) / loTimes.length;
      loAvgPill.textContent = `Avg (${loTimes.length}): ${(avg / 1000).toFixed(3)}s`;
    }
  }

  function setLitPods(count) {
    const pods = loGantry.querySelectorAll(".lo-pod");
    pods.forEach((p, i) => p.classList.toggle("lit", i < count));
  }

  function startLightsSequence() {
    clearLoTimers();
    loState = "lighting";
    setLitPods(0);
    loReadout.textContent = "Wait for lights out...";
    loCompare.textContent = "";
    loPad.textContent = "WAIT FOR IT...";
    loPad.className = "lo-pad waiting";

    for (let i = 1; i <= 5; i++) {
      loTimers.push(
        setTimeout(() => {
          setLitPods(i);
          if (window.F1FX) window.F1FX.sfx.light();
          if (i === 5) {
            loState = "waiting";
            const holdMs = 700 + Math.random() * 2500;
            loTimers.push(
              setTimeout(() => {
                setLitPods(0);
                loState = "go";
                loGoTime = performance.now();
                loPad.textContent = "GO! CLICK NOW!";
                loPad.className = "lo-pad ready";
                if (window.F1FX) window.F1FX.sfx.lightsOut();
              }, holdMs)
            );
          }
        }, i * 650)
      );
    }
  }

  function handleLoAction() {
    if (loState === "idle") {
      startLightsSequence();
    } else if (loState === "lighting" || loState === "waiting") {
      clearLoTimers();
      setLitPods(0);
      loState = "idle";
      loReadout.textContent = "JUMP START! ❌";
      loCompare.textContent = "Drive-through penalty! Wait until all 5 red lights go out.";
      loPad.textContent = "TRY AGAIN";
      loPad.className = "lo-pad";
      if (window.F1FX) window.F1FX.sfx.wrong();
    } else if (loState === "go") {
      const ms = Math.round(performance.now() - loGoTime);
      loState = "idle";
      loTimes = [ms, ...loTimes].slice(0, 5);
      if (!loBest || ms < loBest) {
        loBest = ms;
        localStorage.setItem(LO_BEST_KEY, String(loBest));
      }
      updateLoPills();
      loReadout.textContent = `${(ms / 1000).toFixed(3)}s (${ms} ms)`;
      let cmp = "Clean midfield launch!";
      if (ms < 190) cmp = "⚡ Superhuman! Faster than Valtteri Bottas (0.201s)!";
      else if (ms < 230) cmp = "🏆 Pole-worthy F1 reaction! Right with Verstappen (0.210s)!";
      else if (ms < 280) cmp = "👍 Solid F1 grid start!";
      else cmp = "🐢 Lost a couple places into Turn 1!";
      loCompare.textContent = cmp;
      loPad.textContent = "RACE AGAIN";
      loPad.className = "lo-pad";
      if (window.F1FX) {
        window.F1FX.sfx.correct();
        window.F1FX.addPoints(ms < 230 ? 15 : 8, ms < 230 ? "Rocket Start!" : "Good Start");
      }
    }
  }

  loPad.addEventListener("click", handleLoAction);
  document.addEventListener("keydown", (e) => {
    if (e.code === "Space" && views.lights && !views.lights.classList.contains("hidden")) {
      e.preventDefault();
      handleLoAction();
    }
  });
  updateLoPills();

  // =========================================================
  // GAME 7: 60s BLITZ (Rapid-fire F1 arcade)
  // =========================================================
  const bzTimerPill = document.getElementById("bz-timer-pill");
  const bzScorePill = document.getElementById("bz-score-pill");
  const bzComboPill = document.getElementById("bz-combo-pill");
  const bzBestPill = document.getElementById("bz-best-pill");
  const bzStartBtn = document.getElementById("bz-start");
  const bzCard = document.getElementById("bz-card");

  const BZ_BEST_KEY = "f1_blitz_best_v1";
  let bzBest = Number(localStorage.getItem(BZ_BEST_KEY) || 0);
  let bzScore = 0;
  let bzCombo = 1;
  let bzSecs = 60;
  let bzTimer = null;
  let bzActive = false;

  bzBestPill.textContent = `Best: ${bzBest}`;

  function pickDistinct(arr, n) {
    return arr.slice().sort(() => Math.random() - 0.5).slice(0, n);
  }

  function renderBlitzQuestion() {
    if (!bzActive) return;
    const pool = getDriverPool("legends");
    const type = Math.floor(Math.random() * 4);
    let question = "";
    let options = [];
    let correctId = "";

    if (type === 0) {
      const four = pickDistinct(pool.filter((d) => d.w >= 1), 4).sort((a, b) => b.w - a.w);
      if (four.length < 4 || four[0].w === four[1].w) return renderBlitzQuestion();
      question = "Which driver has the MOST GP wins?";
      correctId = four[0].id;
      options = four.sort(() => Math.random() - 0.5).map((d) => ({ id: d.id, label: d.n }));
    } else if (type === 1) {
      const champs = pool.filter((d) => d.wdc >= 1);
      const nonChamps = pool.filter((d) => d.wdc === 0);
      const target = champs[Math.floor(Math.random() * champs.length)];
      const others = pickDistinct(nonChamps, 3);
      question = "Which driver is an F1 World Champion?";
      correctId = target.id;
      options = [target, ...others].sort(() => Math.random() - 0.5).map((d) => ({ id: d.id, label: d.n }));
    } else if (type === 2) {
      const four = pickDistinct(circuits, 4).sort((a, b) => b.len - a.len);
      question = "Which circuit has the LONGEST lap?";
      correctId = four[0].id;
      options = four.sort(() => Math.random() - 0.5).map((c) => ({ id: c.id, label: c.short }));
    } else {
      const target = pool[Math.floor(Math.random() * pool.length)];
      const deb = target.yrs[0];
      const others = pickDistinct(pool.filter((d) => d.yrs[0] !== deb), 3);
      question = `Who debuted in F1 in ${deb}?`;
      correctId = target.id;
      options = [target, ...others].sort(() => Math.random() - 0.5).map((d) => ({ id: d.id, label: d.n }));
    }

    bzCard.innerHTML = `
      <div class="cq-clue" style="font-size:16px;font-weight:700;">${esc(question)}</div>
      <div class="cq-options">
        ${options.map((o) => `<button type="button" class="cq-opt-btn" data-bid="${o.id}">${esc(o.label)}</button>`).join("")}
      </div>
    `;

    bzCard.querySelectorAll(".cq-opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!bzActive) return;
        if (btn.dataset.bid === correctId) {
          bzScore += 10 * bzCombo;
          bzCombo = Math.min(4, bzCombo + 1);
          if (window.F1FX) window.F1FX.sfx.correct();
        } else {
          bzCombo = 1;
          if (window.F1FX) window.F1FX.sfx.wrong();
        }
        bzScorePill.textContent = `Score: ${bzScore}`;
        bzComboPill.textContent = `Combo: ×${bzCombo}`;
        renderBlitzQuestion();
      });
    });
  }

  function startBlitz() {
    if (bzTimer) clearInterval(bzTimer);
    bzActive = true;
    bzScore = 0;
    bzCombo = 1;
    bzSecs = 60;
    bzScorePill.textContent = "Score: 0";
    bzComboPill.textContent = "Combo: ×1";
    bzTimerPill.textContent = "⏱ 60s";
    bzTimerPill.classList.remove("urgent");
    bzStartBtn.textContent = "Restart Blitz";

    renderBlitzQuestion();
    bzTimer = setInterval(() => {
      bzSecs -= 1;
      bzTimerPill.textContent = `⏱ ${bzSecs}s`;
      bzTimerPill.classList.toggle("urgent", bzSecs <= 10);
      if (bzSecs <= 0) {
        clearInterval(bzTimer);
        bzActive = false;
        if (bzScore > bzBest) {
          bzBest = bzScore;
          localStorage.setItem(BZ_BEST_KEY, String(bzBest));
          bzBestPill.textContent = `Best: ${bzBest}`;
        }
        if (window.F1FX) {
          window.F1FX.sfx.win();
          window.F1FX.addPoints(Math.round(bzScore / 4), "60s Blitz!");
        }
        bzCard.innerHTML = `<div class="result-banner win" style="text-align:center;">⏱ Time's up! Final Blitz Score: <strong>${bzScore}</strong> (Best: ${bzBest})</div>`;
      }
    }, 1000);
  }

  bzStartBtn.addEventListener("click", startBlitz);

  // =========================================================
  // GAME 7: WHO AM I? (5-clue detective mode)
  // =========================================================
  const waPoolBtns = document.querySelectorAll("#wa-pool-selector .size-btn");
  const waScorePill = document.getElementById("wa-score-pill");
  const waStreakPill = document.getElementById("wa-streak-pill");
  const waCluePill = document.getElementById("wa-clue-pill");
  const waNextBtn = document.getElementById("wa-next");
  const waCard = document.getElementById("wa-card");

  let waPoolKey = "legends";
  let waScore = 0;
  let waStreak = 0;
  let waTarget = null;
  let waClueIdx = 1; // 1..5
  let waDone = false;
  let waWon = false;

  function nextWhoAmI() {
    const pool = getDriverPool(waPoolKey);
    waTarget = pool[Math.floor(Math.random() * pool.length)];
    waClueIdx = 1;
    waDone = false;
    waWon = false;
    renderWhoAmI();
  }

  function renderWhoAmI() {
    if (!waTarget) return;
    const d = waTarget;
    const pts = Math.max(1, 6 - waClueIdx);
    waCluePill.textContent = waDone ? "Round Done" : `Clue ${waClueIdx}/5 • +${pts} pts`;

    const init = d.n.split(" ").map((p) => p[0] + ".").join(" ");
    const span = d.yrs[0] === d.yrs[d.yrs.length - 1] ? `${d.yrs[0]}` : `${d.yrs[0]}–${d.yrs[d.yrs.length - 1]}`;
    const allClues = [
      `Debuted in ${d.yrs[0]}, raced across ${pl(d.yrs.length, "season")} (${span}).`,
      `Career stats: ${pl(d.w, "win")}, ${pl(d.p, "podium")}, ${d.wdc} World Championship${d.wdc === 1 ? "" : "s"}.`,
      `Drove for: ${d.t.join(", ")}.`,
      `Nationality: ${flagOf(d.nat)}${d.nat}${d.altNat ? ` / ${flagOf(d.altNat)}${d.altNat}` : ""}.`,
      `Initials: ${init}${d.c ? ` • 3-letter code: ${d.c}` : ""}`,
    ];

    const shown = waDone ? 5 : waClueIdx;
    const cluesHtml = allClues
      .slice(0, shown)
      .map((c, i) => `<div class="cq-clue"><span class="cq-clue-tag">Clue ${i + 1}:</span>${esc(c)}</div>`)
      .join("");

    waCard.innerHTML = `
      <div class="cq-clue-list">${cluesHtml}</div>
      ${
        waDone
          ? `<div class="result-banner ${waWon ? "win" : "loss"}">${
              waWon ? `✓ Correct! It was ${esc(d.n)} (+${pts} pts)!` : `✕ Answer: ${esc(d.n)}`
            }</div>`
          : `<div class="dg-search-wrap" style="max-width:100%;">
               <input id="wa-input" type="text" placeholder="Type driver name or code..." autocomplete="off" />
               <div id="wa-dropdown" class="dg-dropdown hidden"></div>
             </div>
             <div class="rk-actions">
               <button type="button" id="wa-skip" class="ctrl-btn">Reveal Next Clue</button>
             </div>`
      }
    `;

    if (!waDone) {
      const inp = document.getElementById("wa-input");
      const dd = document.getElementById("wa-dropdown");
      const skip = document.getElementById("wa-skip");
      let matches = [];
      let hi = 0;

      const advanceClue = () => {
        if (waClueIdx >= 5) {
          waStreak = 0;
          waDone = true;
          waWon = false;
        } else {
          waClueIdx += 1;
        }
        waScorePill.textContent = `Score: ${waScore}`;
        waStreakPill.textContent = `Streak: ${waStreak}`;
        renderWhoAmI();
      };

      const submitWa = (guess) => {
        if (guess.id === d.id) {
          waScore += pts;
          waStreak += 1;
          waDone = true;
          waWon = true;
          waScorePill.textContent = `Score: ${waScore}`;
          waStreakPill.textContent = `Streak: ${waStreak}`;
          if (window.F1FX) {
            window.F1FX.sfx.win();
            window.F1FX.addPoints(pts * 8, "Who Am I?");
          }
          renderWhoAmI();
        } else {
          if (window.F1FX) window.F1FX.sfx.wrong();
          advanceClue();
        }
      };

      skip.addEventListener("click", advanceClue);
      const renderDd = () => {
        const q = norm(inp.value);
        if (!q) { dd.classList.add("hidden"); return; }
        matches = searchDrivers(q);
        if (hi >= matches.length) hi = 0;
        dd.innerHTML = "";
        matches.forEach((m, idx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "search-item" + (idx === hi ? " active" : "");
          btn.innerHTML = `<span class="search-item-name">${esc(m.n)}</span><span class="search-item-right">${esc(m.c || "")}</span>`;
          btn.addEventListener("click", () => submitWa(m));
          dd.appendChild(btn);
        });
        dd.classList.remove("hidden");
      };

      inp.addEventListener("input", () => { hi = 0; renderDd(); });
      inp.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown" && matches.length) {
          e.preventDefault(); hi = (hi + 1) % matches.length; renderDd();
        } else if (e.key === "ArrowUp" && matches.length) {
          e.preventDefault(); hi = (hi - 1 + matches.length) % matches.length; renderDd();
        } else if (e.key === "Enter" && matches[hi]) {
          e.preventDefault(); submitWa(matches[hi]);
        }
      });
      setTimeout(() => inp.focus(), 20);
    }
  }

  waPoolBtns.forEach((b) => {
    b.addEventListener("click", () => {
      waPoolKey = b.dataset.pool;
      waPoolBtns.forEach((x) => x.classList.toggle("active", x === b));
      nextWhoAmI();
    });
  });
  waNextBtn.addEventListener("click", nextWhoAmI);

  // =========================================================
  // GAME 8: RANK TOP 4
  // =========================================================
  const rkScorePill = document.getElementById("rk-score-pill");
  const rkStreakPill = document.getElementById("rk-streak-pill");
  const rkPrompt = document.getElementById("rk-prompt");
  const rkNextBtn = document.getElementById("rk-next");
  const rkCard = document.getElementById("rk-card");

  let rkScore = 0;
  let rkStreak = 0;
  let rkItems = [];
  let rkOrder = [];
  let rkDone = false;

  function nextRankChallenge() {
    rkDone = false;
    rkOrder = [];
    const mode = Math.floor(Math.random() * 3);
    if (mode === 0) {
      const pool = drivers.filter((d) => d.w >= 3);
      const picked = pickDistinct(pool, 4);
      const vals = new Set(picked.map((x) => x.w));
      if (vals.size < 4) return nextRankChallenge();
      rkPrompt.textContent = "Rank these 4 drivers by Career Wins (1st = Most Wins → 4th = Fewest)!";
      rkItems = picked.map((d) => ({ id: d.id, label: d.n, sub: `${flagOf(d.nat)}${d.nat}`, val: d.w, fmt: pl(d.w, "win") }));
    } else if (mode === 1) {
      const pool = drivers.filter((d) => d.p >= 10);
      const picked = pickDistinct(pool, 4);
      const vals = new Set(picked.map((x) => x.p));
      if (vals.size < 4) return nextRankChallenge();
      rkPrompt.textContent = "Rank these 4 drivers by Career Podiums (1st = Most → 4th = Fewest)!";
      rkItems = picked.map((d) => ({ id: d.id, label: d.n, sub: `${flagOf(d.nat)}${d.nat}`, val: d.p, fmt: pl(d.p, "podium") }));
    } else {
      const picked = pickDistinct(circuits, 4);
      const vals = new Set(picked.map((x) => x.len));
      if (vals.size < 4) return nextRankChallenge();
      rkPrompt.textContent = "Rank these 4 circuits by Track Length (1st = Longest → 4th = Shortest)!";
      rkItems = picked.map((c) => ({ id: c.id, label: c.short, sub: `${c.flag} ${c.country}`, val: c.len, fmt: `${c.len.toFixed(3)} km` }));
    }
    renderRank();
  }

  function renderRank() {
    const sortedIds = rkItems.slice().sort((a, b) => b.val - a.val).map((x) => x.id);
    rkCard.innerHTML = `
      <div class="cq-options">
        ${rkItems
          .map((item) => {
            const rankIdx = rkOrder.indexOf(item.id);
            let cls = "cq-opt-btn rk-opt-btn";
            if (rkDone) {
              cls += rankIdx !== -1 && sortedIds[rankIdx] === item.id ? " correct" : " wrong";
            }
            const badge = rankIdx !== -1 ? `#${rankIdx + 1}` : "—";
            const extra = rkDone ? ` (${item.fmt}, true #${sortedIds.indexOf(item.id) + 1})` : "";
            return `<button type="button" class="${cls}" data-rid="${item.id}" ${rkDone ? "disabled" : ""}>
              <span>${esc(item.label)}${esc(extra)}<br><small style="color:var(--text-secondary);font-weight:500;">${esc(item.sub)}</small></span>
              <span class="rk-badge">${badge}</span>
            </button>`;
          })
          .join("")}
      </div>
      <div class="rk-actions">
        ${
          rkDone
            ? ""
            : `<button type="button" id="rk-clear" class="ctrl-btn">Clear</button>
               <button type="button" id="rk-submit" class="ctrl-btn primary" ${rkOrder.length < 4 ? "disabled style='opacity:0.45'" : ""}>Submit Order</button>`
        }
      </div>
    `;

    if (!rkDone) {
      rkCard.querySelectorAll(".rk-opt-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.rid;
          const idx = rkOrder.indexOf(id);
          if (idx !== -1) rkOrder.splice(idx, 1);
          else if (rkOrder.length < 4) rkOrder.push(id);
          renderRank();
        });
      });
      document.getElementById("rk-clear").addEventListener("click", () => {
        rkOrder = [];
        renderRank();
      });
      document.getElementById("rk-submit").addEventListener("click", () => {
        if (rkOrder.length < 4) return;
        rkDone = true;
        const allCorrect = rkOrder.every((id, i) => sortedIds[i] === id);
        if (allCorrect) {
          rkScore += 1;
          rkStreak += 1;
          if (window.F1FX) {
            window.F1FX.sfx.correct();
            window.F1FX.addPoints(20, "Perfect Rank!");
          }
        } else {
          rkStreak = 0;
          if (window.F1FX) window.F1FX.sfx.wrong();
        }
        rkScorePill.textContent = `Score: ${rkScore}`;
        rkStreakPill.textContent = `Streak: ${rkStreak}`;
        renderRank();
      });
    }
  }

  rkNextBtn.addEventListener("click", nextRankChallenge);

  // =========================================================
  // GAME 9: ODD ONE OUT
  // =========================================================
  const odScorePill = document.getElementById("od-score-pill");
  const odStreakPill = document.getElementById("od-streak-pill");
  const odNextBtn = document.getElementById("od-next");
  const odCard = document.getElementById("od-card");

  let odScore = 0;
  let odStreak = 0;
  let odData = null;
  let odAnswered = false;
  let odChosenId = null;

  function nextOddOneOut() {
    odAnswered = false;
    odChosenId = null;
    const legends = getDriverPool("legends");
    const allRuleCats = categories.filter((c) =>
      ["team", "nat", "wdc", "debut", "era_recent", "wins_pos"].includes(c.group)
    );
    const usableCats = allRuleCats.filter(
      (c) =>
        ["team", "nat", "wdc", "debut"].includes(c.group) &&
        legends.filter((d) => c.match(d)).length >= 5 &&
        legends.filter((d) => !c.match(d)).length >= 5
    );

    for (let attempt = 0; attempt < 250; attempt++) {
      const cat = usableCats[Math.floor(Math.random() * usableCats.length)];
      const trio = pickDistinct(legends.filter((d) => cat.match(d)), 3);
      const odd = pickDistinct(legends.filter((d) => !cat.match(d)), 1)[0];
      const four = [...trio, odd];

      // Ensure NO other category splits these 4 drivers as 3-vs-1 with a different odd driver
      let ambiguous = false;
      for (const other of allRuleCats) {
        if (other.id === cat.id) continue;
        const matched = four.filter((d) => other.match(d));
        if (matched.length === 3) {
          const otherOdd = four.find((d) => !other.match(d));
          if (otherOdd && otherOdd.id !== odd.id) {
            ambiguous = true;
            break;
          }
        }
      }
      if (!ambiguous) {
        const items = four.sort(() => Math.random() - 0.5);
        odData = { cat, oddId: odd.id, items };
        renderOddOneOut();
        return;
      }
    }

    // Fallback if 250 attempts all collided
    const cat = usableCats[0];
    const trio = pickDistinct(legends.filter((d) => cat.match(d)), 3);
    const odd = pickDistinct(legends.filter((d) => !cat.match(d)), 1)[0];
    odData = { cat, oddId: odd.id, items: [...trio, odd].sort(() => Math.random() - 0.5) };
    renderOddOneOut();
  }

  function renderOddOneOut() {
    if (!odData) return;
    odCard.innerHTML = `
      <div class="cq-clue">${
        odAnswered
          ? `<span class="cq-clue-tag">Rule:</span>3 drivers match "<strong>${esc(odData.cat.label)}</strong>" — the odd one out does NOT!`
          : `Pick the <strong>1 driver</strong> who does NOT share the hidden F1 connection with the other 3.`
      }</div>
      <div class="cq-options">
        ${odData.items
          .map((d) => {
            let cls = "cq-opt-btn";
            if (odAnswered) {
              if (d.id === odData.oddId) cls += " correct";
              else if (d.id === odChosenId) cls += " wrong";
            }
            return `<button type="button" class="${cls}" data-odid="${d.id}" ${odAnswered ? "disabled" : ""}>
              ${esc(d.n)}<br><small style="color:var(--text-secondary);font-weight:500;">${flagOf(d.nat)}${esc(d.nat)}</small>
            </button>`;
          })
          .join("")}
      </div>
    `;

    if (!odAnswered) {
      odCard.querySelectorAll(".cq-opt-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          odAnswered = true;
          odChosenId = btn.dataset.odid;
          if (odChosenId === odData.oddId) {
            odScore += 1;
            odStreak += 1;
            if (window.F1FX) {
              window.F1FX.sfx.correct();
              window.F1FX.addPoints(15, "Odd One Out!");
            }
          } else {
            odStreak = 0;
            if (window.F1FX) window.F1FX.sfx.wrong();
          }
          odScorePill.textContent = `Score: ${odScore}`;
          odStreakPill.textContent = `Streak: ${odStreak}`;
          renderOddOneOut();
        });
      });
    }
  }

  odNextBtn.addEventListener("click", nextOddOneOut);

  // Init all games
  startDriverGuess();
  updateHlScore();
  nextHlRound();
  nextCircuitQuiz();
  nextCareerPath();
  nextWhoAmI();
  nextRankChallenge();
  nextOddOneOut();
})();
