// F1 Grid — Main Application Logic

(function () {
  const drivers = window.F1_DRIVERS || [];
  const driverById = new Map(drivers.map((d) => [d.id, d]));

  // State
  let gridSize = 3;
  let puzzle = null; // { size, rows, cols, cellLists }
  let cells = []; // Array of { status: 'empty'|'correct'|'wrong'|'revealed', driverId: string|null }
  let usedDriverIds = new Set();
  let gameOver = false;
  let activeCellIndex = null;

  // Search state
  let currentMatches = [];
  let highlightedIdx = 0;

  // DOM
  const gridBoard = document.getElementById("grid-board");
  const sizeButtons = document.querySelectorAll(".size-btn");
  const btnNewGrid = document.getElementById("btn-new-grid");
  const btnGiveUp = document.getElementById("btn-give-up");
  const btnStats = document.getElementById("btn-stats");
  const btnDirectory = document.getElementById("btn-directory");
  const btnRepeats = document.getElementById("btn-repeats");
  const repeatsLabel = document.getElementById("repeats-label");
  const modeButtons = document.querySelectorAll(".mode-btn");
  const subtitleEl = document.querySelector(".subtitle");
  const pillTimer = document.getElementById("pill-timer");

  const pillLoss = document.getElementById("pill-loss");
  const pillDraw = document.getElementById("pill-draw");
  const pillWin = document.getElementById("pill-win");

  const scoreText = document.getElementById("score-text");
  const guessesText = document.getElementById("guesses-text");
  const dbCountText = document.getElementById("db-count-text");
  const resultWrap = document.getElementById("result-wrap");
  const resultBanner = document.getElementById("result-banner");
  const btnShare = document.getElementById("btn-share");

  // Guess Modal DOM
  const guessModal = document.getElementById("guess-modal");
  const modalRowCat = document.getElementById("modal-row-cat");
  const modalColCat = document.getElementById("modal-col-cat");
  const modalClose = document.getElementById("modal-close");
  const driverSearch = document.getElementById("driver-search");
  const searchResults = document.getElementById("search-results");
  const modalHintText = document.getElementById("modal-hint-text");
  const btnHint = document.getElementById("btn-hint");

  // Reveal Modal DOM
  const revealModal = document.getElementById("reveal-modal");
  const revealRowCat = document.getElementById("reveal-row-cat");
  const revealColCat = document.getElementById("reveal-col-cat");
  const revealClose = document.getElementById("reveal-close");
  const revealBody = document.getElementById("reveal-body");

  // Stats Modal DOM
  const statsModal = document.getElementById("stats-modal");
  const statsClose = document.getElementById("stats-close");
  const statsBody = document.getElementById("stats-body");
  const btnResetStats = document.getElementById("btn-reset-stats");

  // Directory Modal DOM
  const dirModal = document.getElementById("directory-modal");
  const dirClose = document.getElementById("dir-close");
  const dirCount = document.getElementById("dir-count");
  const dirSearch = document.getElementById("dir-search");
  const dirNat = document.getElementById("dir-nat");
  const dirDecade = document.getElementById("dir-decade");
  const dirDebutYear = document.getElementById("dir-debut-year");
  const dirActiveYear = document.getElementById("dir-active-year");
  const dirAch = document.getElementById("dir-ach");
  const dirSort = document.getElementById("dir-sort");
  const dirTeamChips = document.getElementById("dir-team-chips");
  const dirResults = document.getElementById("dir-results");
  const dirReset = document.getElementById("dir-reset");
  const selectedTeamIds = new Set();

  const STATS_KEY = "f1_grid_unlimited_stats_v1";
  const BOARD_KEY = "f1_grid_active_board_v1";
  let gameMode = "classic"; // 'classic' | 'practice' | 'speedrun' | 'sudden_death' | 'modern'
  let allowRepeats = false;
  let timerInterval = null;
  let remainingSeconds = 0;
  let timerStarted = false;

  const SPEEDRUN_SECONDS = { 3: 90, 4: 150, 5: 240, 6: 330, 7: 420 };

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function updateTimerUI() {
    if (gameMode !== "speedrun") {
      pillTimer.classList.add("hidden");
      pillTimer.classList.remove("urgent");
      return;
    }
    pillTimer.classList.remove("hidden");
    pillTimer.textContent = `⏱ ${formatTime(remainingSeconds)}`;
    pillTimer.classList.toggle("urgent", remainingSeconds <= 15 && !gameOver);
  }

  function startSpeedrunTimer() {
    if (gameMode !== "speedrun" || timerStarted || gameOver) return;
    timerStarted = true;
    stopTimer();
    timerInterval = setInterval(() => {
      if (gameOver || gameMode !== "speedrun") {
        stopTimer();
        return;
      }
      remainingSeconds = Math.max(0, remainingSeconds - 1);
      updateTimerUI();
      saveActiveBoard();
      if (remainingSeconds === 0) {
        stopTimer();
        closeGuessModal();
        finishGame(true, "Time's up!");
      }
    }, 1000);
  }

  const NAT_FLAGS = {
    British: "🇬🇧", Italian: "🇮🇹", French: "🇫🇷", German: "🇩🇪",
    Brazilian: "🇧🇷", American: "🇺🇸", Spanish: "🇪🇸", Finnish: "🇫🇮",
    Australian: "🇦🇺", Dutch: "🇳🇱", Canadian: "🇨🇦", Japanese: "🇯🇵",
    Austrian: "🇦🇹", Swiss: "🇨🇭", Belgian: "🇧🇪", Argentine: "🇦🇷",
    Swedish: "🇸🇪", "New Zealander": "🇳🇿", Mexican: "🇲🇽", Danish: "🇩🇰",
    Monegasque: "🇲🇨", Thai: "🇹🇭", Chinese: "🇨🇳", Russian: "🇷🇺",
    Polish: "🇵🇱", Colombian: "🇨🇴", Venezuelan: "🇻🇪", Portuguese: "🇵🇹",
    Irish: "🇮🇪", "South African": "🇿🇦", Indian: "🇮🇳", Indonesian: "🇮🇩",
  };

  function getFlag(nat) {
    return NAT_FLAGS[nat] ? NAT_FLAGS[nat] + " " : "";
  }

  function plural(n, word) {
    return `${n} ${word}${n === 1 ? "" : "s"}`;
  }

  function saveActiveBoard() {
    if (!puzzle) return;
    try {
      const payload = {
        gridSize,
        gameMode,
        allowRepeats,
        remainingSeconds,
        rowIds: puzzle.rows.map((r) => r.id),
        colIds: puzzle.cols.map((c) => c.id),
        cells,
        gameOver,
      };
      localStorage.setItem(BOARD_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function tryRestoreActiveBoard() {
    try {
      const raw = localStorage.getItem(BOARD_KEY);
      if (!raw) return false;
      const saved = JSON.parse(raw);
      const catById = new Map((window.F1_CATEGORIES || []).map((c) => [c.id, c]));
      const rows = (saved.rowIds || []).map((id) => catById.get(id));
      const cols = (saved.colIds || []).map((id) => catById.get(id));
      if (!rows.length || rows.some((x) => !x) || cols.some((x) => !x) || rows.length !== cols.length) {
        return false;
      }
      gridSize = saved.gridSize;
      gameMode = saved.gameMode || "classic";
      allowRepeats = Boolean(saved.allowRepeats);
      updateRepeatsUI();
      remainingSeconds =
        typeof saved.remainingSeconds === "number"
          ? saved.remainingSeconds
          : SPEEDRUN_SECONDS[gridSize] || 90;
      timerStarted = false;
      updateModeUI();
      const modernOnly = gameMode === "modern";
      const cellLists = [];
      for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
          cellLists.push(window.getCellIntersection(rows[r], cols[c], modernOnly));
        }
      }
      puzzle = { size: gridSize, modernOnly, rows, cols, cellLists };
      cells = saved.cells;
      usedDriverIds = new Set(
        cells.filter((c) => c.status === "correct" && c.driverId).map((c) => c.driverId)
      );
      gameOver = Boolean(saved.gameOver);
      sizeButtons.forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.size) === gridSize);
      });
      if (gameOver) {
        finishGame(false);
      } else {
        resultWrap.className = "result-wrap hidden";
        btnGiveUp.disabled = false;
        btnGiveUp.style.opacity = "1";
        renderBoard();
        updateFooter();
        updateTimerUI();
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  const MODE_SUBTITLES = {
    classic: "Find a driver that fits both the row and column category. Each cell gets one guess.",
    practice: "Practice mode: unlimited retries per cell. Find a driver for each intersection.",
    speedrun: "Speedrun mode: fill the grid before the clock hits 00:00! Timer starts on your first click.",
    sudden_death: "Sudden Death: 1 wrong guess ends the game immediately. Zero margin for error!",
    modern: "Modern Era (2000–2026): only drivers who raced from 2000 onwards and modern categories.",
  };

  function updateRepeatsUI() {
    repeatsLabel.textContent = allowRepeats ? "Repeats: ON" : "Repeats: OFF";
    btnRepeats.classList.toggle("active-mode", allowRepeats);
  }

  function updateModeUI() {
    btnRepeats.addEventListener("click", () => {
    allowRepeats = !allowRepeats;
    updateRepeatsUI();
    saveActiveBoard();
  });

  modeButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === gameMode);
    });
    subtitleEl.textContent = MODE_SUBTITLES[gameMode] || MODE_SUBTITLES.classic;
    updateTimerUI();
  }

  function loadStats() {
    try {
      const raw = localStorage.getItem(STATS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return { played: 0, wins: 0, draws: 0, losses: 0, bestBySize: {} };
  }

  function saveStats(stats) {
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(stats));
    } catch (_) {}
  }

  function getThresholds(size) {
    const total = size * size;
    if (size === 3) {
      return { lossMax: 4, drawMin: 5, drawMax: 7, winMin: 8, total };
    }
    const drawMin = Math.ceil(total * 0.5);
    const winMin = Math.ceil(total * 0.8);
    return {
      lossMax: drawMin - 1,
      drawMin,
      drawMax: winMin - 1,
      winMin,
      total,
    };
  }

  function updatePills(correctCount) {
    const t = getThresholds(gridSize);
    pillLoss.textContent = `0–${t.lossMax} ✕ Loss`;
    pillDraw.textContent = `${t.drawMin}–${t.drawMax} ~ Draw`;
    pillWin.textContent = `${t.winMin}–${t.total} ✓ Win`;

    pillLoss.classList.remove("active-tier");
    pillDraw.classList.remove("active-tier");
    pillWin.classList.remove("active-tier");

    if (gameOver) {
      if (correctCount >= t.winMin) pillWin.classList.add("active-tier");
      else if (correctCount >= t.drawMin) pillDraw.classList.add("active-tier");
      else pillLoss.classList.add("active-tier");
    }
  }

  function startNewGame(size = gridSize, mode = gameMode) {
    stopTimer();
    gridSize = size;
    gameMode = mode;
    timerStarted = false;
    remainingSeconds = SPEEDRUN_SECONDS[gridSize] || 90;

    puzzle = window.generateF1Grid(gridSize, { modernOnly: gameMode === "modern" });
    const total = gridSize * gridSize;
    cells = Array.from({ length: total }, () => ({
      status: "empty",
      driverId: null,
    }));
    usedDriverIds = new Set();
    gameOver = false;
    activeCellIndex = null;

    sizeButtons.forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.size) === gridSize);
    });
    updateModeUI();

    resultWrap.className = "result-wrap hidden";
    resultBanner.textContent = "";
    btnGiveUp.disabled = false;
    btnGiveUp.style.opacity = "1";

    renderBoard();
    updateFooter();
    saveActiveBoard();
  }

  function formatCareerSpan(d) {
    if (!d.yrs || !d.yrs.length) return "";
    const first = d.yrs[0];
    const last = d.yrs[d.yrs.length - 1];
    return first === last ? `${first}` : `${first}–${last}`;
  }

  function renderBoard() {
    gridBoard.dataset.size = String(gridSize);
    gridBoard.style.setProperty("--n", String(gridSize));
    gridBoard.innerHTML = "";

    // Top-left corner
    const corner = document.createElement("div");
    corner.className = "corner-cell";
    gridBoard.appendChild(corner);

    // Column headers
    for (let c = 0; c < gridSize; c++) {
      const colEl = document.createElement("div");
      colEl.className = "col-header";
      colEl.textContent = puzzle.cols[c].label;
      gridBoard.appendChild(colEl);
    }

    // Rows
    for (let r = 0; r < gridSize; r++) {
      const rowEl = document.createElement("div");
      rowEl.className = "row-header";
      rowEl.textContent = puzzle.rows[r].label;
      gridBoard.appendChild(rowEl);

      for (let c = 0; c < gridSize; c++) {
        const idx = r * gridSize + c;
        const cellState = cells[idx];
        const cellEl = document.createElement("button");
        cellEl.type = "button";
        cellEl.className = "grid-cell";

        if (cellState.status === "empty") {
          const isSelecting = idx === activeCellIndex && !guessModal.classList.contains("hidden");
          if (isSelecting) cellEl.classList.add("selecting");
          const plus = document.createElement("span");
          plus.className = "plus-icon";
          plus.textContent = isSelecting ? "?" : "+";
          cellEl.appendChild(plus);
          cellEl.addEventListener("click", () => openGuessModal(idx));
        } else if (cellState.status === "correct") {
          cellEl.classList.add("correct");
          const d = driverById.get(cellState.driverId);
          const validCount = puzzle.cellLists[idx] ? puzzle.cellLists[idx].length : 1;
          const isRare = validCount >= 6 && d.w <= 5 && d.wdc === 0;
          cellEl.innerHTML = `
            <span class="cell-badge">✓</span>
            <span class="cell-driver-name">${escapeHtml(d.n)}</span>
            <span class="cell-driver-meta">${getFlag(d.nat)}${formatCareerSpan(d)}</span>
            ${isRare && gridSize <= 5 ? `<span class="cell-rarity">💎 Rare Pick</span>` : ""}
          `;
          cellEl.addEventListener("click", () => openRevealModal(idx));
        } else if (cellState.status === "wrong") {
          cellEl.classList.add("wrong");
          const d = driverById.get(cellState.driverId);
          cellEl.innerHTML = `
            <span class="cell-badge">✕</span>
            <span class="cell-driver-name">${escapeHtml(d.n)}</span>
            <span class="cell-hint-link">See valid</span>
          `;
          cellEl.addEventListener("click", () => openRevealModal(idx));
        } else if (cellState.status === "revealed") {
          cellEl.classList.add("missed-revealed");
          const validCount = puzzle.cellLists[idx].length;
          cellEl.innerHTML = `
            <span class="cell-hint-link">${validCount} valid</span>
            <span class="cell-driver-meta">Click to view</span>
          `;
          cellEl.addEventListener("click", () => openRevealModal(idx));
        }

        gridBoard.appendChild(cellEl);
      }
    }
  }

  function updateFooter() {
    const total = gridSize * gridSize;
    const correctCount = cells.filter((c) => c.status === "correct").length;
    const guessedCount = cells.filter(
      (c) => c.status === "correct" || c.status === "wrong"
    ).length;

    scoreText.textContent = `${correctCount}/${total} correct`;
    guessesText.textContent = `${guessedCount}/${total} guessed`;
    updatePills(correctCount);

    if (!gameOver && guessedCount === total) {
      finishGame(true);
    }
  }

  function finishGame(recordStats, customReason = "") {
    stopTimer();
    gameOver = true;
    btnGiveUp.disabled = true;
    btnGiveUp.style.opacity = "0.45";

    for (let i = 0; i < cells.length; i++) {
      if (cells[i].status === "empty") {
        cells[i].status = "revealed";
      }
    }

    const total = gridSize * gridSize;
    const correctCount = cells.filter((c) => c.status === "correct").length;
    const t = getThresholds(gridSize);

    let tier = "loss";
    let msg = customReason
      ? `${customReason} (${correctCount}/${total}) — Click any cell to see valid drivers!`
      : `Loss (${correctCount}/${total}) — Click any cell to see valid drivers!`;
    if (!customReason && correctCount >= t.winMin) {
      tier = "win";
      msg = `Victory! ${correctCount}/${total} correct!`;
      if (recordStats && window.F1FX) {
        window.F1FX.sfx.win();
        window.F1FX.addPoints(gridSize * 15, `${gridSize}×${gridSize} Win!`);
      }
    } else if (!customReason && correctCount >= t.drawMin) {
      tier = "draw";
      msg = `Draw — ${correctCount}/${total} correct!`;
      if (recordStats && window.F1FX) {
        window.F1FX.addPoints(gridSize * 5, `${gridSize}×${gridSize} Draw`);
      }
    }

    resultWrap.className = "result-wrap";
    resultBanner.className = `result-banner ${tier}`;
    resultBanner.textContent = msg;
    btnShare.textContent = "Copy Result";

    if (recordStats) {
      const stats = loadStats();
      stats.played += 1;
      if (tier === "win") stats.wins += 1;
      else if (tier === "draw") stats.draws += 1;
      else stats.losses += 1;

      const prevBest = stats.bestBySize[gridSize] || 0;
      if (correctCount > prevBest) {
        stats.bestBySize[gridSize] = correctCount;
      }
      saveStats(stats);
    }

    renderBoard();
    updatePills(correctCount);
    saveActiveBoard();
  }

  // --- Guess Modal ---
  function openGuessModal(cellIdx) {
    if (gameOver || cells[cellIdx].status !== "empty") return;
    if (gameMode === "speedrun") startSpeedrunTimer();
    activeCellIndex = cellIdx;
    const r = Math.floor(cellIdx / gridSize);
    const c = cellIdx % gridSize;
    modalRowCat.textContent = puzzle.rows[r].label;
    modalColCat.textContent = puzzle.cols[c].label;

    driverSearch.value = "";
    highlightedIdx = 0;
    modalHintText.textContent = "Type a name or 3-letter code (e.g. VER, HAM)";
    modalHintText.style.color = "";
    btnHint.disabled = false;
    btnHint.style.opacity = "1";
    guessModal.classList.remove("hidden");
    renderBoard();
    renderSearchResults("");
    setTimeout(() => driverSearch.focus(), 20);
  }

  function closeGuessModal() {
    guessModal.classList.add("hidden");
    activeCellIndex = null;
    renderBoard();
  }

  function normalizeQuery(str) {
    return str
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function highlightMatch(name, normName, q) {
    if (!q) return escapeHtml(name);
    const pos = normName.indexOf(q);
    if (pos === -1) return escapeHtml(name);
    // Map normalized index back safely (works 1:1 for Latin diacritics)
    const before = name.slice(0, pos);
    const match = name.slice(pos, pos + q.length);
    const after = name.slice(pos + q.length);
    return `${escapeHtml(before)}<mark>${escapeHtml(match)}</mark>${escapeHtml(after)}`;
  }

  function renderSearchResults(rawQuery) {
    const q = normalizeQuery(rawQuery);
    const pool =
      gameMode === "modern"
        ? drivers.filter((d) => d.yrs.length && d.yrs[d.yrs.length - 1] >= 2000)
        : drivers;
    let matches;
    if (!q) {
      matches = pool.slice(0, 25);
    } else {
      const codeExact = [];
      const surnameStart = [];
      const firstStart = [];
      const wordStart = [];
      const substring = [];

      for (let i = 0; i < pool.length; i++) {
        const d = pool[i];
        const parts = d.s.split(" ");
        const surname = parts[parts.length - 1] || "";

        if (d.c && d.c.toLowerCase() === q) {
          codeExact.push(d);
        } else if (surname.startsWith(q)) {
          surnameStart.push(d);
        } else if (d.s.startsWith(q)) {
          firstStart.push(d);
        } else if (parts.some((p) => p.startsWith(q))) {
          wordStart.push(d);
        } else if (d.s.includes(q)) {
          substring.push(d);
        }
      }
      matches = codeExact
        .concat(surnameStart, firstStart, wordStart, substring)
        .slice(0, 40);
    }

    currentMatches = matches;
    if (highlightedIdx >= matches.length) highlightedIdx = 0;

    if (!matches.length) {
      searchResults.innerHTML = `<div class="search-empty">No F1 driver found for "${escapeHtml(rawQuery)}"</div>`;
      return;
    }

    searchResults.innerHTML = "";
    matches.forEach((d, idx) => {
      const isUsed = !allowRepeats && usedDriverIds.has(d.id);
      const item = document.createElement("button");
      item.type = "button";
      item.className = "search-item" + (isUsed ? " used" : "") + (idx === highlightedIdx ? " active" : "");
      item.innerHTML = `
        <span class="search-item-name">${highlightMatch(d.n, d.s, q)}</span>
        <span class="search-item-right">
          ${d.c ? `<span>${escapeHtml(d.c)}</span>` : ""}
          ${isUsed ? `<span class="used-tag">Used</span>` : ""}
        </span>
      `;
      if (!isUsed) {
        item.addEventListener("click", () => submitGuess(d));
      }
      searchResults.appendChild(item);
    });

    const activeEl = searchResults.querySelector(".search-item.active");
    if (activeEl) {
      activeEl.scrollIntoView({ block: "nearest" });
    }
  }

  function submitGuess(driver) {
    if (activeCellIndex === null || (!allowRepeats && usedDriverIds.has(driver.id))) return;
    const idx = activeCellIndex;
    const r = Math.floor(idx / gridSize);
    const c = idx % gridSize;
    const rowCat = puzzle.rows[r];
    const colCat = puzzle.cols[c];

    const isCorrect = rowCat.match(driver) && colCat.match(driver);
    if (!isCorrect && gameMode === "practice") {
      modalHintText.textContent = `${driver.n} doesn't match both categories — try another!`;
      modalHintText.style.color = "var(--loss-color)";
      const card = guessModal.querySelector(".modal-card");
      card.classList.remove("shake");
      void card.offsetWidth;
      card.classList.add("shake");
      return;
    }

    cells[idx] = {
      status: isCorrect ? "correct" : "wrong",
      driverId: driver.id,
    };
    if (isCorrect) {
      usedDriverIds.add(driver.id);
      if (window.F1FX) {
        window.F1FX.sfx.correct();
        const validCount = puzzle.cellLists[idx] ? puzzle.cellLists[idx].length : 1;
        const rareBonus = validCount >= 6 && driver.w <= 5 && driver.wdc === 0 ? 10 : 0;
        window.F1FX.addPoints(10 + rareBonus, rareBonus ? "Rare Pick!" : "");
      }
    } else if (window.F1FX) {
      window.F1FX.sfx.wrong();
    }

    closeGuessModal();
    renderBoard();
    updateFooter();
    if (!isCorrect && gameMode === "sudden_death" && !gameOver) {
      finishGame(true, "Sudden Death — Wrong guess!");
      return;
    }
    saveActiveBoard();
  }

  // --- Reveal Modal ---
  function openRevealModal(cellIdx) {
    const r = Math.floor(cellIdx / gridSize);
    const c = cellIdx % gridSize;
    const rowCat = puzzle.rows[r];
    const colCat = puzzle.cols[c];

    revealRowCat.textContent = rowCat.label;
    revealColCat.textContent = colCat.label;

    const validIndices = puzzle.cellLists[cellIdx];
    const cellState = cells[cellIdx];
    let statusHtml = "";

    if (cellState.status === "correct") {
      const d = driverById.get(cellState.driverId);
      statusHtml = `<div class="reveal-status">Your answer: <strong style="color: var(--win-color)">${escapeHtml(d.n)} ✓</strong> (${formatCareerSpan(d)}, ${d.w} wins, ${d.p} podiums)</div>`;
    } else if (cellState.status === "wrong") {
      const d = driverById.get(cellState.driverId);
      const mRow = rowCat.match(d);
      const mCol = colCat.match(d);
      const reasons = [];
      if (!mRow) reasons.push(`not "${rowCat.label}"`);
      if (!mCol) reasons.push(`not "${colCat.label}"`);
      statusHtml = `<div class="reveal-status">Your guess <strong style="color: var(--loss-color)">${escapeHtml(d.n)} ✕</strong> failed: ${escapeHtml(reasons.join(" & "))}.</div>`;
    } else {
      statusHtml = `<div class="reveal-status">Showing all <strong>${validIndices.length}</strong> valid drivers for this cell:</div>`;
    }

    const shownLimit = 60;
    const chips = validIndices
      .slice(0, shownLimit)
      .map((di) => {
        const drv = drivers[di];
        return `<span class="reveal-chip">${escapeHtml(drv.n)} (${formatCareerSpan(drv)})</span>`;
      })
      .join("");

    const extra =
      validIndices.length > shownLimit
        ? `<div class="reveal-status">+ ${validIndices.length - shownLimit} more historical drivers</div>`
        : "";

    revealBody.innerHTML = `
      ${statusHtml}
      <div class="reveal-status" style="margin-top:4px;">All valid drivers (${validIndices.length}):</div>
      <div class="reveal-list">${chips}</div>
      ${extra}
    `;
    revealModal.classList.remove("hidden");
  }

  function closeRevealModal() {
    revealModal.classList.add("hidden");
  }

  // --- Stats Modal ---
  function openStatsModal() {
    const stats = loadStats();
    const winRate = stats.played ? Math.round((stats.wins / stats.played) * 100) : 0;
    const bestHtml = [3, 4, 5, 6, 7]
      .map((sz) => {
        const best = stats.bestBySize[sz] || 0;
        return `<div class="stat-box"><div class="stat-val">${best}/${sz * sz}</div><div class="stat-lbl">Best ${sz}×${sz}</div></div>`;
      })
      .join("");

    statsBody.innerHTML = `
      <div class="stat-box"><div class="stat-val">${stats.played}</div><div class="stat-lbl">Grids Finished</div></div>
      <div class="stat-box"><div class="stat-val">${winRate}%</div><div class="stat-lbl">Win Rate</div></div>
      <div class="stat-box"><div class="stat-val">${stats.wins}</div><div class="stat-lbl">Wins</div></div>
      <div class="stat-box"><div class="stat-val">${stats.draws}</div><div class="stat-lbl">Draws</div></div>
      ${bestHtml}
    `;
    statsModal.classList.remove("hidden");
  }

  function closeStatsModal() {
    statsModal.classList.add("hidden");
  }

  // --- Driver Directory ---
  const teamCategories = (window.F1_CATEGORIES || []).filter((c) => c.group === "team");

  function initDirectory() {
    const nats = Array.from(new Set(drivers.map((d) => d.nat).filter(Boolean))).sort();
    nats.forEach((nat) => {
      const opt = document.createElement("option");
      opt.value = nat;
      opt.textContent = nat;
      dirNat.appendChild(opt);
    });

    teamCategories.forEach((tc) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "team-chip";
      chip.dataset.teamId = tc.id;
      chip.textContent = tc.label.replace("Drives/Drove for ", "");
      chip.addEventListener("click", () => {
        if (selectedTeamIds.has(tc.id)) {
          selectedTeamIds.delete(tc.id);
          chip.classList.remove("active");
        } else {
          selectedTeamIds.add(tc.id);
          chip.classList.add("active");
        }
        renderDirectory();
      });
      dirTeamChips.appendChild(chip);
    });
  }

  function renderDirectory() {
    const q = normalizeQuery(dirSearch.value);
    const nat = dirNat.value;
    const decade = dirDecade.value ? Number(dirDecade.value) : null;
    const debutYr = dirDebutYear.value ? Number(dirDebutYear.value) : null;
    const activeYr = dirActiveYear.value ? Number(dirActiveYear.value) : null;
    const ach = dirAch.value;
    const sortBy = dirSort.value;
    const teamMode = document.querySelector('input[name="team-mode"]:checked')?.value || "AND";
    const selectedTeamCats = teamCategories.filter((tc) => selectedTeamIds.has(tc.id));

    let filtered = drivers.filter((d) => {
      if (q && !d.s.includes(q) && (!d.c || !d.c.toLowerCase().includes(q))) return false;
      if (nat && d.nat !== nat && d.altNat !== nat) return false;
      const debut = d.yrs.length ? d.yrs[0] : 0;
      const last = d.yrs.length ? d.yrs[d.yrs.length - 1] : 0;
      if (decade !== null && (debut < decade || debut > decade + 9)) return false;
      if (debutYr && debut !== debutYr) return false;
      if (activeYr && !d.yrs.includes(activeYr)) return false;

      if (ach === "wdc" && d.wdc < 1) return false;
      if (ach === "winner" && d.w < 1) return false;
      if (ach === "nowin" && d.w !== 0) return false;
      if (ach === "podium" && d.p < 1) return false;
      if (ach === "nopodium" && d.p !== 0) return false;
      if (ach === "recent" && last < 2025) return false;

      if (selectedTeamCats.length) {
        if (teamMode === "AND") {
          if (!selectedTeamCats.every((tc) => tc.match(d))) return false;
        } else {
          if (!selectedTeamCats.some((tc) => tc.match(d))) return false;
        }
      }
      return true;
    });

    filtered = filtered.slice().sort((a, b) => {
      const aDeb = a.yrs[0] || 0;
      const bDeb = b.yrs[0] || 0;
      const aLast = a.yrs[a.yrs.length - 1] || 0;
      const bLast = b.yrs[b.yrs.length - 1] || 0;
      if (sortBy === "wins") return b.w - a.w || b.p - a.p || a.n.localeCompare(b.n);
      if (sortBy === "podiums") return b.p - a.p || b.w - a.w || a.n.localeCompare(b.n);
      if (sortBy === "wdc") return b.wdc - a.wdc || b.w - a.w || a.n.localeCompare(b.n);
      if (sortBy === "debut_desc") return bDeb - aDeb || b.w - a.w;
      if (sortBy === "debut_asc") return aDeb - bDeb || b.w - a.w;
      if (sortBy === "name") return a.n.localeCompare(b.n);
      return bLast - aLast || b.w - a.w || b.p - a.p;
    });

    const limit = 150;
    const shown = filtered.slice(0, limit);
    dirCount.textContent =
      filtered.length > limit
        ? `Showing ${limit} of ${filtered.length} matching drivers (refine filters to narrow)`
        : `${filtered.length} matching driver${filtered.length === 1 ? "" : "s"}`;

    if (!shown.length) {
      dirResults.innerHTML = `<div class="search-empty" style="grid-column:1/-1;">No drivers match the selected filters.</div>`;
      return;
    }

    dirResults.innerHTML = shown
      .map((d) => {
        const debut = d.yrs[0] || "?";
        const teamsHtml = d.t
          .slice(0, 6)
          .map((t) => `<span class="dir-team-tag">${escapeHtml(t)}</span>`)
          .join("");
        const moreTeams = d.t.length > 6 ? `<span class="dir-team-tag">+${d.t.length - 6}</span>` : "";
        const natDisplay = d.altNat
          ? `${getFlag(d.nat)}${escapeHtml(d.nat)} / ${getFlag(d.altNat)}${escapeHtml(d.altNat)}`
          : `${getFlag(d.nat)}${escapeHtml(d.nat)}`;
        return `
          <div class="dir-driver-card">
            <div class="dir-card-top">
              <span class="dir-driver-name">${escapeHtml(d.n)}</span>
              ${d.c ? `<span class="dir-driver-code">${escapeHtml(d.c)}</span>` : ""}
            </div>
            <div class="dir-card-meta">${natDisplay} • Debut ${debut} (${formatCareerSpan(d)})</div>
            <div class="dir-card-stats">
              ${d.wdc ? `<span>🏆 ${d.wdc}× WDC</span>` : ""}
              <span>${plural(d.w, "Win")}</span>
              <span>${plural(d.p, "Podium")}</span>
              <span>${plural(d.yrs.length, "Season")}</span>
            </div>
            <div class="dir-card-teams">${teamsHtml}${moreTeams}</div>
          </div>
        `;
      })
      .join("");
  }

  function openDirectoryModal() {
    dirModal.classList.remove("hidden");
    renderDirectory();
  }

  function closeDirectoryModal() {
    dirModal.classList.add("hidden");
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // --- Event Listeners ---
  sizeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const sz = Number(btn.dataset.size);
      if (sz >= 3 && sz <= 7) startNewGame(sz);
    });
  });

  btnNewGrid.addEventListener("click", () => startNewGame(gridSize));

  btnGiveUp.addEventListener("click", () => {
    if (!gameOver) finishGame(false);
  });

  btnRepeats.addEventListener("click", () => {
    allowRepeats = !allowRepeats;
    updateRepeatsUI();
    saveActiveBoard();
  });

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextMode = btn.dataset.mode;
      if (nextMode === gameMode) return;
      // Switching to/from Modern Era requires a new compatible grid; other modes can keep or reset
      if (nextMode === "modern" || gameMode === "modern" || nextMode === "speedrun") {
        startNewGame(gridSize, nextMode);
      } else {
        gameMode = nextMode;
        updateModeUI();
        saveActiveBoard();
      }
    });
  });

  btnHint.addEventListener("click", () => {
    if (activeCellIndex === null) return;
    const valid = puzzle.cellLists[activeCellIndex];
    const sample = drivers[valid[0]];
    const initials = sample.n
      .split(" ")
      .map((p) => p[0] + ".")
      .join("");
    const debut = sample.yrs[0] || "?";
    modalHintText.textContent = `${plural(valid.length, "valid driver")} • e.g. ${initials} (debut ${debut}, ${sample.nat})`;
    modalHintText.style.color = "var(--draw-color)";
    btnHint.disabled = true;
    btnHint.style.opacity = "0.5";
  });

  btnShare.addEventListener("click", async () => {
    const total = gridSize * gridSize;
    const correctCount = cells.filter((c) => c.status === "correct").length;
    const rows = [];
    for (let r = 0; r < gridSize; r++) {
      let line = "";
      for (let c = 0; c < gridSize; c++) {
        const st = cells[r * gridSize + c].status;
        line += st === "correct" ? "🟩" : st === "wrong" ? "🟥" : "⬜";
      }
      rows.push(line);
    }
    const text = `F1 Grid (${gridSize}×${gridSize}) — ${correctCount}/${total}\n${rows.join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      btnShare.textContent = "Copied!";
      setTimeout(() => {
        btnShare.textContent = "Copy Result";
      }, 1800);
    } catch (_) {}
  });

  btnStats.addEventListener("click", openStatsModal);
  statsClose.addEventListener("click", closeStatsModal);
  btnDirectory.addEventListener("click", openDirectoryModal);
  dirClose.addEventListener("click", closeDirectoryModal);
  dirModal.addEventListener("click", (e) => {
    if (e.target === dirModal) closeDirectoryModal();
  });

  [dirSearch, dirDebutYear, dirActiveYear].forEach((el) =>
    el.addEventListener("input", renderDirectory)
  );
  [dirNat, dirDecade, dirAch, dirSort].forEach((el) =>
    el.addEventListener("change", renderDirectory)
  );
  document.querySelectorAll('input[name="team-mode"]').forEach((el) =>
    el.addEventListener("change", renderDirectory)
  );
  dirReset.addEventListener("click", () => {
    dirSearch.value = "";
    dirNat.value = "";
    dirDecade.value = "";
    dirDebutYear.value = "";
    dirActiveYear.value = "";
    dirAch.value = "";
    dirSort.value = "recent";
    selectedTeamIds.clear();
    dirTeamChips.querySelectorAll(".team-chip").forEach((c) => c.classList.remove("active"));
    renderDirectory();
  });
  btnResetStats.addEventListener("click", () => {
    localStorage.removeItem(STATS_KEY);
    openStatsModal();
  });

  modalClose.addEventListener("click", closeGuessModal);
  revealClose.addEventListener("click", closeRevealModal);

  guessModal.addEventListener("click", (e) => {
    if (e.target === guessModal) closeGuessModal();
  });
  revealModal.addEventListener("click", (e) => {
    if (e.target === revealModal) closeRevealModal();
  });
  statsModal.addEventListener("click", (e) => {
    if (e.target === statsModal) closeStatsModal();
  });

  driverSearch.addEventListener("input", () => {
    highlightedIdx = 0;
    renderSearchResults(driverSearch.value);
  });

  driverSearch.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (currentMatches.length) {
        highlightedIdx = (highlightedIdx + 1) % currentMatches.length;
        renderSearchResults(driverSearch.value);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (currentMatches.length) {
        highlightedIdx =
          (highlightedIdx - 1 + currentMatches.length) % currentMatches.length;
        renderSearchResults(driverSearch.value);
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      const chosen = currentMatches[highlightedIdx];
      if (chosen && (allowRepeats || !usedDriverIds.has(chosen.id))) {
        submitGuess(chosen);
      }
    } else if (e.key === "Escape") {
      closeGuessModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeGuessModal();
      closeRevealModal();
      closeStatsModal();
      closeDirectoryModal();
    }
  });

  // Init
  initDirectory();
  updateModeUI();
  updateRepeatsUI();
  dbCountText.textContent = `${drivers.length} F1 drivers (1950–2026)`;
  if (!tryRestoreActiveBoard()) {
    startNewGame(3);
  }
})();
