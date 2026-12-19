// F1 Ultimate Team 3.0: Senna 99 GOAT, Hardcore Economy & Odds, FIFA Walkouts,
// Zero-Lag 6/10-Lap Interactive Pit-Wall Racing & Mandatory Pit Rules

(function () {
  const drivers = window.F1_DRIVERS || [];
  const circuits = window.F1_CIRCUITS || [];
  const portraits = window.F1_PORTRAITS || {};
  const sfx = window.F1FX ? window.F1FX.sfx : null;
  const addPoints = window.F1FX ? window.F1FX.addPoints : () => {};
  const getTeamColor = window.F1FX ? window.F1FX.getTeamColor : () => "#e10600";

  const FUT_KEY = "f1_ultimate_team_v3";
  const FUT_DEV_KEY = "f1_ultimate_team_godmode_v3";
  const FUT_PROFILE_KEY = "f1_ultimate_team_active_profile_v1";
  let activeProfile = localStorage.getItem(FUT_PROFILE_KEY) === "dev" ? "dev" : "normal";

  const NAT_FLAGS = {
    British: "🇬🇧", Italian: "🇮🇹", French: "🇫🇷", German: "🇩🇪",
    Brazilian: "🇧🇷", American: "🇺🇸", Spanish: "🇪🇸", Finnish: "🇫🇮",
    Australian: "🇦🇺", Dutch: "🇳🇱", Canadian: "🇨🇦", Japanese: "🇯🇵",
    Austrian: "🇦🇹", Swiss: "🇨🇭", Belgian: "🇧🇪", Argentine: "🇦🇷",
    Swedish: "🇸🇪", "New Zealander": "🇳🇿", Mexican: "🇲🇽", Danish: "🇩🇰",
    Monegasque: "🇲🇨", Thai: "🇹🇭", Chinese: "🇨🇳", Russian: "🇷🇺",
  };
  const flagOf = (nat) => (NAT_FLAGS[nat] ? NAT_FLAGS[nat] + " " : "");

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function norm(s) {
    return s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  }

  function helmetSvg(name, color) {
    const initials = name
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <rect width="80" height="80" fill="#181415"/>
      <circle cx="40" cy="40" r="28" fill="${color}" stroke="#ffffff" stroke-width="2.5"/>
      <path d="M22 34 h36 v11 a18 18 0 0 1 -36 0 z" fill="#111111" opacity="0.88"/>
      <text x="40" y="44" font-family="sans-serif" font-size="11" font-weight="900" fill="#ffffff" text-anchor="middle">${initials}</text>
    </svg>`;
    return "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svg)));
  }

  // Curated GOAT ratings so Ayrton Senna is undisputed #1 (99 OVR)
  const GOAT_OVERRIDES = {
    senna: 99,
    michael_schumacher: 98,
    hamilton: 98,
    max_verstappen: 97,
    prost: 97,
    fangio: 97,
    vettel: 96,
    alonso: 96,
    lauda: 96,
    clark: 96,
    stewart: 95,
    piquet: 95,
  };

  const cardById = new Map();
  const allCards = drivers.map((d) => {
    let baseOvr;
    if (GOAT_OVERRIDES[d.id]) {
      baseOvr = GOAT_OVERRIDES[d.id];
    } else {
      const raw =
        60 +
        d.wdc * 4.5 +
        Math.min(16, d.w * 0.42) +
        Math.min(11, d.p * 0.15) +
        Math.min(5, d.yrs.length * 0.5) +
        ((d.yrs[d.yrs.length - 1] || 0) >= 2025 ? 2 : 0);
      baseOvr = Math.max(60, Math.min(94, Math.round(raw)));
      // Rookies / <=2 seasons stay realistic (never 84+ Hero overnight)
      if (d.yrs.length <= 2) {
        baseOvr = Math.min(79, baseOvr);
      }
    }

    const tier =
      baseOvr >= 91 ? "icon" : baseOvr >= 84 ? "hero" : baseOvr >= 75 ? "rare" : baseOvr >= 68 ? "silver" : "bronze";

    let qua = Math.min(98, Math.round(baseOvr + (d.w >= 15 ? 2 : -1)));
    let rac = Math.min(98, Math.round(baseOvr + (d.p >= 20 ? 2 : 0)));
    let tyr = Math.min(98, Math.round(58 + d.yrs.length * 2.1 + (d.wdc > 0 ? 4 : 0)));
    let wet = Math.min(98, Math.round(baseOvr - 2 + ((d.n.length % 4) + (d.w >= 10 ? 3 : 0))));
    let awn = Math.min(98, Math.round(baseOvr - 1 + (d.wdc > 0 ? 4 : 0)));
    let ers = Math.min(98, Math.round(baseOvr + ((d.yrs[d.yrs.length - 1] || 0) >= 2014 ? 3 : -2)));

    if (d.id === "senna") {
      qua = 99; rac = 99; wet = 99; tyr = 96; awn = 97; ers = 97;
    }

    // Hardcore market prices so building a superteam takes multi-season grinding
    let marketPrice;
    if (d.id === "senna") marketPrice = 75000;
    else if (tier === "icon") marketPrice = 22000 + (baseOvr - 91) * 4800;
    else if (tier === "hero") marketPrice = 8500 + (baseOvr - 84) * 1650;
    else if (tier === "rare") marketPrice = 2200 + (baseOvr - 75) * 420;
    else if (tier === "silver") marketPrice = 550 + (baseOvr - 68) * 90;
    else marketPrice = 180 + (baseOvr - 60) * 25;

    const lastTeam = d.t[d.t.length - 1] || "F1";
    const c = {
      id: d.id,
      n: d.n,
      s: d.s,
      code: d.c || "",
      searchKey: norm([d.n, d.c || "", d.nat || "", d.altNat || "", ...(d.t || [])].join(" ")),
      nat: d.nat,
      altNat: d.altNat || "",
      yrs: d.yrs,
      t: d.t,
      lastTeam,
      color: getTeamColor(lastTeam),
      w: d.w,
      p: d.p,
      wdc: d.wdc,
      baseOvr,
      tier,
      stats: { qua, rac, tyr, wet, awn, ers },
      marketPrice,
      sellVal: Math.round(marketPrice * 0.45),
      portrait: portraits[d.id] || "",
    };
    cardById.set(d.id, c);
    return c;
  });

  const AI_RIVALS = [
    { team: "Red Bull Racing", color: "#3671C6", drivers: ["M. Verstappen", "Y. Tsunoda"], rating: 90 },
    { team: "Scuderia Ferrari", color: "#E8002D", drivers: ["C. Leclerc", "L. Hamilton"], rating: 89 },
    { team: "McLaren F1", color: "#FF8000", drivers: ["L. Norris", "O. Piastri"], rating: 90 },
    { team: "Mercedes-AMG", color: "#27F4D2", drivers: ["G. Russell", "K. Antonelli"], rating: 86 },
    { team: "Aston Martin", color: "#229971", drivers: ["F. Alonso", "L. Stroll"], rating: 81 },
    { team: "Williams Racing", color: "#64C4FF", drivers: ["C. Sainz", "A. Albon"], rating: 80 },
    { team: "Alpine F1", color: "#FF87BC", drivers: ["P. Gasly", "F. Colapinto"], rating: 77 },
    { team: "Haas F1", color: "#B6BABD", drivers: ["E. Ocon", "O. Bearman"], rating: 75 },
    { team: "Racing Bulls", color: "#6692FF", drivers: ["L. Lawson", "I. Hadjar"], rating: 75 },
  ];

  // Mandatory 2-stop high-degradation circuits
  const TWO_STOP_CIRCUITS = new Set(["bahrain", "lusail", "silverstone", "barcelona", "suzuka", "spa"]);

  function buildCalendar20() {
    return circuits.slice().sort(() => Math.random() - 0.5).slice(0, 20).map((c) => c.id);
  }

  function rollMarketDeals() {
    const picks = [];
    const tiers = ["icon", "hero", "rare", "rare", "silver", "bronze"];
    tiers.forEach((tr) => {
      const pool = allCards.filter((c) => c.tier === tr && !picks.some((p) => p.id === c.id));
      const c = pool[Math.floor(Math.random() * pool.length)];
      if (c) {
        const discount = 0.8 + Math.random() * 0.12;
        picks.push({ id: c.id, price: Math.round(c.marketPrice * discount) });
      }
    });
    return picks;
  }

  function createInitialState() {
    const bronzeZeroWin = allCards.filter((c) => c.tier === "bronze" && c.w === 0);
    const silverPool = allCards.filter((c) => c.tier === "silver");
    const pickUnique = (arr, used) => {
      const pool = arr.filter((c) => !used.has(c.id));
      const src = pool.length ? pool : allCards.filter((c) => !used.has(c.id));
      const chosen = src[Math.floor(Math.random() * src.length)] || allCards[0];
      if (chosen) used.add(chosen.id);
      return chosen ? chosen.id : "";
    };
    const used = new Set();
    const starter = [pickUnique(silverPool, used), pickUnique(bronzeZeroWin, used), pickUnique(bronzeZeroWin, used)].filter(Boolean);
    return {
      coins: 500,
      tp: 80,
      club: starter,
      upgrades: {},
      d1: starter[0],
      d2: starter[1],
      rd: { aero: 1, engine: 1, chassis: 1, ers: 1, pit: 1, weather: 1 },
      season: 1,
      raceIdx: 0,
      calendar: buildCalendar20(),
      wccPts: { "Your F1 Team": 0, ...Object.fromEntries(AI_RIVALS.map((r) => [r.team, 0])) },
      wdcPts: {},
      marketDeals: rollMarketDeals(),
      freePackAvailable: true,
      titlesWon: 0,
      seasonHistory: [],
    };
  }

  function createDevState() {
    const s = createInitialState();
    s.coins = 9999999;
    s.tp = 99999;
    s.freePackAvailable = true;
    return s;
  }

  function sanitizeState(loaded) {
    loaded.club = [...new Set((loaded.club || []).filter((id) => cardById.has(id)))];
    while (loaded.club.length < 2 && allCards.length >= 2) {
      const next = allCards.find((c) => !loaded.club.includes(c.id));
      if (!next) break;
      loaded.club.push(next.id);
    }
    if (!loaded.d1 || !loaded.club.includes(loaded.d1)) loaded.d1 = loaded.club[0];
    if (!loaded.d2 || !loaded.club.includes(loaded.d2) || loaded.d2 === loaded.d1) {
      loaded.d2 = loaded.club.find((id) => id !== loaded.d1) || loaded.club[0];
    }
    loaded.upgrades = loaded.upgrades && typeof loaded.upgrades === "object" ? loaded.upgrades : {};
    loaded.rd = { aero: 1, engine: 1, chassis: 1, ers: 1, pit: 1, weather: 1, ...(loaded.rd || {}) };
    loaded.wccPts = { "Your F1 Team": 0, ...Object.fromEntries(AI_RIVALS.map((r) => [r.team, 0])), ...(loaded.wccPts || {}) };
    loaded.wdcPts = loaded.wdcPts && typeof loaded.wdcPts === "object" ? loaded.wdcPts : {};
    if (!Array.isArray(loaded.calendar) || loaded.calendar.length < 20) loaded.calendar = buildCalendar20();
    if (!Array.isArray(loaded.marketDeals) || !loaded.marketDeals.length) loaded.marketDeals = rollMarketDeals();
    if (!Array.isArray(loaded.seasonHistory)) loaded.seasonHistory = [];
    return loaded;
  }

  function loadProfileState(prof) {
    const key = prof === "dev" ? FUT_DEV_KEY : FUT_KEY;
    let loaded = null;
    try {
      const raw = localStorage.getItem(key);
      if (raw) loaded = JSON.parse(raw);
    } catch (_) {}
    if (!loaded || !loaded.club || !loaded.club.length) {
      loaded = prof === "dev" ? createDevState() : createInitialState();
    } else {
      loaded = sanitizeState(loaded);
    }
    if (prof === "dev") {
      loaded.coins = Math.max(loaded.coins || 0, 9999999);
      loaded.tp = Math.max(loaded.tp || 0, 99999);
    }
    try {
      localStorage.setItem(key, JSON.stringify(loaded));
    } catch (_) {}
    return loaded;
  }

  let state = loadProfileState(activeProfile);

  function saveState() {
    if (activeProfile === "dev") {
      state.coins = 9999999;
      state.tp = 99999;
    }
    try {
      const key = activeProfile === "dev" ? FUT_DEV_KEY : FUT_KEY;
      localStorage.setItem(key, JSON.stringify(state));
    } catch (_) {}
  }

  function getEffectiveCard(id) {
    const base = cardById.get(id);
    if (!base) return null;
    const up = (state.upgrades && state.upgrades[id]) || { boost: 0, trait: "" };
    const b = up.boost || 0;
    const ovr = Math.min(99, base.baseOvr + b);
    return {
      ...base,
      ovr,
      boost: b,
      trait: up.trait || "",
      stats: {
        qua: Math.min(99, base.stats.qua + b + (up.trait === "Quali Ace" ? 4 : 0)),
        rac: Math.min(99, base.stats.rac + b),
        tyr: Math.min(99, base.stats.tyr + b + (up.trait === "Tyre Whisperer" ? 5 : 0)),
        wet: Math.min(99, base.stats.wet + b + (up.trait === "Rain Master" ? 6 : 0)),
        awn: Math.min(99, base.stats.awn + b),
        ers: Math.min(99, base.stats.ers + b + (up.trait === "Overtake King" ? 5 : 0)),
      },
    };
  }

  // DOM
  const contentEl = document.getElementById("fut-content");
  const coinsPill = document.getElementById("fut-coins-pill");
  const tpPill = document.getElementById("fut-tp-pill");
  const ovrPill = document.getElementById("fut-ovr-pill");
  const chemPill = document.getElementById("fut-chem-pill");
  const seasonPill = document.getElementById("fut-season-pill");
  const profileBtns = document.querySelectorAll("#settings-profile-selector [data-profile]");
  const settingsBtn = document.getElementById("btn-settings");
  const settingsModal = document.getElementById("fut-settings-modal");
  const settingsCloseBtn = document.getElementById("fut-settings-close");
  const settingsResetBtn = document.getElementById("settings-reset-btn");
  const settingsResetConfirm = document.getElementById("settings-reset-confirm");
  const settingsResetCancel = document.getElementById("settings-reset-cancel");
  const settingsResetDesc = document.getElementById("settings-reset-desc");
  const packModal = document.getElementById("fut-pack-modal");
  const walkoutCard = document.getElementById("fut-walkout-card");

  let activeTab = "squad";

  function computeChemistry() {
    const c1 = getEffectiveCard(state.d1);
    const c2 = getEffectiveCard(state.d2);
    if (!c1 || !c2) return { pct: 0, links: [] };
    let pct = 25;
    const links = ["Team Base (+25%)"];
    if (c1.nat === c2.nat || (c1.altNat && c1.altNat === c2.nat) || (c2.altNat && c2.altNat === c1.nat)) {
      pct += 25;
      links.push(`Same Nationality (${c1.nat}) +25%`);
    }
    const sharedTeam = c1.t.find((tm) => c2.t.includes(tm));
    if (sharedTeam) {
      pct += 30;
      links.push(`Shared Team (${sharedTeam}) +30%`);
    }
    if (c1.tier === "icon" || c2.tier === "icon") {
      pct += 15;
      links.push("Icon Aura +15%");
    }
    const y1 = c1.yrs[c1.yrs.length - 1] || 0;
    const y2 = c2.yrs[c2.yrs.length - 1] || 0;
    if (Math.abs(y1 - y2) <= 5) {
      pct += 10;
      links.push("Same Era +10%");
    }
    return { pct: Math.min(100, pct), links };
  }

  function computeTeamOvr() {
    const c1 = getEffectiveCard(state.d1);
    const c2 = getEffectiveCard(state.d2);
    if (!c1 || !c2) return 60;
    const chem = computeChemistry().pct;
    const rdSum = Object.values(state.rd).reduce((a, b) => a + b, 0) - 6;
    return Math.min(99, Math.round((c1.ovr + c2.ovr) / 2 + chem * 0.05 + rdSum * 0.45));
  }

  function updatePills() {
    const coinsTxt = activeProfile === "dev" ? "∞ (GODMODE)" : `🪙 ${state.coins.toLocaleString()}`;
    const tpTxt = activeProfile === "dev" ? "∞ TP" : `🏋️ ${state.tp} TP`;
    const ovrTxt = `Team OVR: ${computeTeamOvr()}`;
    const seasonTxt =
      state.raceIdx >= 20
        ? `Season ${state.season} Complete`
        : `Season ${state.season} • Race ${state.raceIdx + 1}/20`;

    if (coinsPill) coinsPill.textContent = `${coinsTxt} Coins`;
    if (tpPill) tpPill.textContent = tpTxt;
    if (ovrPill) ovrPill.textContent = ovrTxt;
    if (chemPill) chemPill.textContent = `Chem: ${computeChemistry().pct}%`;
    if (seasonPill) seasonPill.textContent = seasonTxt;
    profileBtns.forEach((b) => b.classList.toggle("active", b.dataset.profile === activeProfile));
    if (settingsResetDesc) {
      settingsResetDesc.textContent =
        activeProfile === "dev"
          ? "Reset your Godmode / Dev club, R&D levels, and season standings back to Race 1."
          : "Reset your Normal Career club, coins, R&D levels, and season standings back to Race 1.";
    }

    const topCoins = document.getElementById("top-coins-val");
    const topTp = document.getElementById("top-tp-val");
    const hubOvr = document.getElementById("hub-ovr-chip");
    const hubSeason = document.getElementById("hub-season-chip");
    if (topCoins) topCoins.textContent = coinsTxt;
    if (topTp) topTp.textContent = tpTxt;
    if (hubOvr) hubOvr.textContent = ovrTxt;
    if (hubSeason) hubSeason.textContent = seasonTxt;
  }

  function renderCardHtml(c, opts = {}) {
    const isD1 = state.d1 === c.id;
    const isD2 = state.d2 === c.id;
    const fallback = helmetSvg(c.n, c.color);
    const span = c.yrs.length ? `${c.yrs[0]}–${c.yrs[c.yrs.length - 1]}` : "";
    const ovr = c.ovr ?? c.baseOvr;
    let actions = "";
    if (opts.inClub) {
      actions = `
        <div class="fut-card-actions">
          <button type="button" class="fut-btn-sm ${isD1 ? "active-slot" : ""}" data-set-d1="${c.id}">D1</button>
          <button type="button" class="fut-btn-sm ${isD2 ? "active-slot" : ""}" data-set-d2="${c.id}">D2</button>
          <button type="button" class="fut-btn-sm" data-train="${c.id}" title="Train & Boost OVR">🏋️ Train</button>
          <button type="button" class="fut-btn-sm" data-sell="${c.id}" title="Quick Sell">+${c.sellVal}🪙</button>
        </div>
      `;
    } else if (opts.buyPrice) {
      const owned = state.club.includes(c.id);
      actions = `
        <div class="fut-card-actions">
          <button type="button" class="fut-btn-sm" data-buy-driver="${c.id}" data-buy-price="${opts.buyPrice}" ${
        owned || state.coins < opts.buyPrice ? "disabled style='opacity:0.45'" : ""
      }>${owned ? "Owned ✓" : `Buy (${opts.buyPrice.toLocaleString()} 🪙)`}</button>
        </div>
      `;
    }

    return `
      <div class="fut-card tier-${c.tier} ${opts.flip ? "fut-flip-inner" : ""}">
        <div class="fut-card-hero">
          <div class="fut-ovr-col">
            <span class="fut-ovr">${ovr}</span>
            <span class="fut-tier-tag">${c.tier.toUpperCase()}</span>
            ${c.boost ? `<span class="fut-train-badge">+${c.boost} OVR</span>` : ""}
          </div>
          <div class="fut-avatar-wrap" style="border-color:${c.color};background-image:url('${fallback}');background-size:cover;">
            ${c.portrait ? `<img class="fut-avatar-img" src="${esc(c.portrait)}" alt="${esc(c.n)}" onerror="this.style.display='none';" />` : ""}
          </div>
        </div>
        <div class="fut-card-name">${flagOf(c.nat)}${esc(c.n)}</div>
        <div class="fut-card-sub">${span} • ${esc(c.lastTeam)}${c.trait ? ` • ⭐ ${esc(c.trait)}` : ""}</div>
        <div class="fut-stats-6">
          <span><b>QUA</b>${c.stats.qua}</span>
          <span><b>RAC</b>${c.stats.rac}</span>
          <span><b>TYR</b>${c.stats.tyr}</span>
          <span><b>WET</b>${c.stats.wet}</span>
          <span><b>AWN</b>${c.stats.awn}</span>
          <span><b>ERS</b>${c.stats.ers}</span>
        </div>
        ${actions}
      </div>
    `;
  }

  // =========================================================
  // TAB 1: SQUAD & 6-DEPT CAR R&D
  // =========================================================
  function syncPreQualiLineup() {
    if (rw && rw.phase === "pre_quali") {
      initRaceWeekend();
    }
  }

  function renderSquadTab() {
    const c1 = getEffectiveCard(state.d1);
    const c2 = getEffectiveCard(state.d2);
    const chem = computeChemistry();
    const rdCost = (lvl) => lvl * 320;

    const DEPTS = [
      { key: "aero", name: "Front Wing & Aero", desc: "Boosts Qualifying & high-speed cornering" },
      { key: "engine", name: "Power Unit", desc: "Boosts top speed & overtaking pace" },
      { key: "chassis", name: "Chassis & Suspension", desc: "Reduces tyre wear % per lap" },
      { key: "ers", name: "ERS & Battery", desc: "Stronger Push mode & DRS acceleration" },
      { key: "pit", name: "Pit Crew & Gantry", desc: "Shorter pit stops & wider boost window" },
      { key: "weather", name: "Weather & Strategy Lab", desc: "More accurate rain forecast & lower variance" },
    ];

    contentEl.innerHTML = `
      <div class="fut-scroll-pane">
      <div class="fut-grid-2">
        <div class="cq-card" style="max-width:100%;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <h3 style="font-size:15px;margin:0;">Active Driver Lineup (Team OVR: ${computeTeamOvr()})</h3>
            <div style="display:flex;gap:6px;">
              <button type="button" class="ctrl-btn" id="squad-swap-seats" style="padding:4px 10px;font-size:11.5px;">Swap D1 / D2</button>
              <button type="button" class="ctrl-btn" id="squad-open-camp" style="padding:4px 10px;font-size:11.5px;">Change Lineup →</button>
            </div>
          </div>
          <div class="fut-grid-2" style="grid-template-columns:1fr 1fr;">
            <div>
              <div style="font-size:11px;font-weight:800;color:#38d9c0;margin-bottom:4px;">SEAT D1</div>
              ${c1 ? renderCardHtml(c1) : ""}
            </div>
            <div>
              <div style="font-size:11px;font-weight:800;color:#f5d061;margin-bottom:4px;">SEAT D2</div>
              ${c2 ? renderCardHtml(c2) : ""}
            </div>
          </div>
          <div class="cq-clue" style="font-size:12px;">
            <strong>Chemistry (${chem.pct}%):</strong> ${chem.links.map(esc).join(" • ")}
          </div>
        </div>

        <div class="fut-wind-banner">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h3 style="font-size:15px;">F1 Car Wind Tunnel & R&D</h3>
            <span class="dir-card-meta">Titles Won: 🏆 ${state.titlesWon}</span>
          </div>
          ${DEPTS.map((dep) => {
            const lvl = state.rd[dep.key] || 1;
            const cost = rdCost(lvl);
            return `
              <div class="fut-rd-row">
                <div>
                  <strong>${dep.name} <span style="color:var(--draw-color);">Lv.${lvl}/10</span></strong><br>
                  <small style="color:var(--text-secondary);">${dep.desc}</small>
                </div>
                <button class="ctrl-btn primary" data-rd="${dep.key}" ${lvl >= 10 || state.coins < cost ? "disabled style='opacity:0.45'" : ""}>
                  ${lvl >= 10 ? "MAX" : `${cost.toLocaleString()} 🪙`}
                </button>
              </div>
            `;
          }).join("")}
        </div>
      </div>
      </div>
    `;

    const swapBtn = document.getElementById("squad-swap-seats");
    if (swapBtn) {
      swapBtn.addEventListener("click", () => {
        const tmp = state.d1;
        state.d1 = state.d2;
        state.d2 = tmp;
        saveState();
        syncPreQualiLineup();
        render();
      });
    }
    const campBtn = document.getElementById("squad-open-camp");
    if (campBtn) {
      campBtn.addEventListener("click", () => {
        if (typeof window.openPaddockGame === "function") window.openPaddockGame("fut", { futTab: "club" });
        else window.switchFutTab("club");
      });
    }

    contentEl.querySelectorAll("[data-rd]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.rd;
        const lvl = state.rd[k] || 1;
        const cost = rdCost(lvl);
        if (lvl >= 10 || state.coins < cost) return;
        state.coins -= cost;
        state.rd[k] = lvl + 1;
        saveState();
        syncPreQualiLineup();
        if (sfx) sfx.correct();
        render();
      });
    });
  }

  // =========================================================
  // TAB 2: PACK CAFÉ — F1 BROADCAST PACKS & 60FPS WALKOUT ENGINE
  // =========================================================
  const PACKS = [
    {
      id: "bronze",
      tier: "bronze",
      tag: "ENTRY TIER",
      name: "Bronze Starter Pack",
      art: "assets/pack_bronze.jpg",
      price: 250,
      odds: [
        { label: "Bronze", pct: "88%" },
        { label: "Silver", pct: "11%" },
        { label: "Rare", pct: "1%" },
      ],
    },
    {
      id: "silver",
      tier: "silver",
      tag: "PADDOCK TIER",
      name: "Silver GP Pack",
      art: "assets/pack_silver.jpg",
      price: 750,
      odds: [
        { label: "Bronze", pct: "55%" },
        { label: "Silver", pct: "38%" },
        { label: "Rare", pct: "6.5%" },
        { label: "Hero", pct: "0.5%" },
      ],
    },
    {
      id: "gold",
      tier: "rare",
      tag: "ELITE TIER",
      name: "Gold Elite Pack",
      art: "assets/pack_gold.jpg",
      price: 2200,
      odds: [
        { label: "Rare+", pct: "72%" },
        { label: "Hero", pct: "25%" },
        { label: "Icon", pct: "3%" },
      ],
    },
    {
      id: "icon",
      tier: "icon",
      tag: "HALL OF FAME",
      name: "ICON Legend Pack",
      art: "assets/pack_icon.jpg",
      price: 12000,
      odds: [
        { label: "Rare", pct: "55%" },
        { label: "Hero", pct: "65% Slot 1" },
        { label: "F1 ICON", pct: "35% Slot 1" },
      ],
    },
  ];

  // Iconic real-world F1 driver radio calls & quotes for Hero / Icon / GOAT walkouts
  const DRIVER_QUOTES = {
    verstappen: { quote: "SIMPLY LOVELY.", ctx: "TEAM RADIO" },
    senna: { quote: "IF YOU NO LONGER GO FOR A GAP THAT EXISTS, YOU ARE NO LONGER A RACING DRIVER.", ctx: "1990 ARCHIVE" },
    hamilton: { quote: "STILL WE RISE.", ctx: "SEVEN-TIME CHAMPION" },
    schumacher: { quote: "I HAVE ALWAYS BELIEVED THAT YOU SHOULD NEVER, EVER GIVE UP.", ctx: "MARANELLO ARCHIVE" },
    alonso: { quote: "ALL THE TIME YOU HAVE TO LEAVE A SPACE.", ctx: "TEAM RADIO" },
    raikkonen: { quote: "LEAVE ME ALONE, I KNOW WHAT I'M DOING.", ctx: "ABU DHABI 2012" },
    vettel: { quote: "DU BIST WELTMEISTER!", ctx: "ABU DHABI 2010" },
    leclerc: { quote: "MONACO, WE DID IT!", ctx: "MONTE CARLO 2024" },
    norris: { quote: "IT'S FRIDAY THEN!", ctx: "TEAM RADIO" },
    sainz: { quote: "SMOOTH OPERATOR.", ctx: "TEAM RADIO" },
    ricciardo: { quote: "I NEVER LEFT.", ctx: "MONZA 2021" },
    lauda: { quote: "A WISE MAN CAN LEARN MORE FROM HIS ENEMIES THAN A FOOL FROM HIS FRIENDS.", ctx: "F1 ARCHIVE" },
    prost: { quote: "WHEN YOU ARE IN FRONT, YOU DRIVE AS SLOWLY AS POSSIBLE TO WIN.", ctx: "LE PROFESSEUR" },
    hakkinen: { quote: "I OVERTOOK THE MICHAEL.", ctx: "SPA 2000" },
    fangio: { quote: "YOU MUST ALWAYS STRIVE TO BE THE BEST, NEVER BELIEVE THAT YOU ARE.", ctx: "EL MAESTRO" },
    clark: { quote: "I JUST DRIVE THE CAR AS FAST AS IT WILL GO.", ctx: "LOTUS ARCHIVE" },
    stewart: { quote: "IT TAKES TOTAL PRECISION TO CONTROL A RACING CAR AT THE LIMIT.", ctx: "THREE-TIME CHAMPION" },
    mansell: { quote: "NEVER GIVE UP. NEVER SURRENDER.", ctx: "IL LEONE" },
    button: { quote: "WE ARE WORLD CHAMPIONS!", ctx: "INTERLAGOS 2009" },
    rosberg: { quote: "FOR SURE, WE DID IT.", ctx: "ABU DHABI 2016" },
    bottas: { quote: "TO WHOM IT MAY CONCERN...", ctx: "MELBOURNE 2019" },
    russell: { quote: "BLIMEY.", ctx: "TEAM RADIO" },
    piastri: { quote: "ICE COLD UNDER PRESSURE.", ctx: "MCLAREN RADIO" },
    perez: { quote: "NEVER GIVE UP.", ctx: "MINISTER OF DEFENCE" },
    gasly: { quote: "OH MY GOD! WE DID IT AGAIN!", ctx: "MONZA 2020" },
    webber: { quote: "NOT BAD FOR A NUMBER TWO DRIVER.", ctx: "SILVERSTONE 2010" },
    andretti: { quote: "IF EVERYTHING SEEMS UNDER CONTROL, YOU'RE NOT GOING FAST ENOUGH.", ctx: "1978 CHAMPION" },
    hunt: { quote: "FLAT OUT FROM LIGHTS TO FLAG.", ctx: "1976 CHAMPION" },
    moss: { quote: "TO ACHIEVE ANYTHING IN THIS GAME, YOU MUST DABBLE ON THE BOUNDARY OF DISASTER.", ctx: "F1 ARCHIVE" },
    piquet: { quote: "WINNING IS THE ONLY THING THAT MATTERS.", ctx: "THREE-TIME CHAMPION" },
    fittipaldi: { quote: "SPEED IS NOTHING WITHOUT CONTROL.", ctx: "TWO-TIME CHAMPION" },
    barrichello: { quote: "HEART OF A CHAMPION.", ctx: "HOCKENHEIM 2000" },
    massa: { quote: "FOR THE PEOPLE OF INTERLAGOS.", ctx: "SAO PAULO 2006" },
    hill: { quote: "I'VE GOT A LUMP IN MY THROAT.", ctx: "SUZUKA 1996" },
    villeneuve: { quote: "IF I CANNOT WIN, I WILL DRIVE SIDEWAYS TRYING.", ctx: "F1 ARCHIVE" },
  };

  function getDriverQuote(card) {
    if (!card) return { quote: "LIGHTS OUT AND AWAY WE GO.", ctx: "FORMULA 1" };
    const lowName = norm(card.n);
    const lowId = norm(card.id || "");
    for (const [k, v] of Object.entries(DRIVER_QUOTES)) {
      if (lowId.includes(k) || lowName.includes(k)) return v;
    }
    if (card.wdc >= 3) return { quote: `${card.wdc}× FORMULA 1 WORLD CHAMPION.`, ctx: "HALL OF FAME" };
    if (card.wdc >= 1) return { quote: "WORLD CHAMPION. BUILT FOR THE TOP STEP.", ctx: "CHAMPIONSHIP ARCHIVE" };
    if (card.w >= 10) return { quote: `${card.w} GRAND PRIX VICTORIES ON THE LIMIT.`, ctx: "RACE WINNER" };
    if (card.w >= 1) return { quote: "FIRST TO THE CHEQUERED FLAG.", ctx: "GRAND PRIX WINNER" };
    return { quote: "EVERY THOUSANDTH OF A SECOND COUNTS.", ctx: "PADDOCK HERO" };
  }

  let walkoutTimers = [];
  let walkoutRaf = null;

  function clearWalkoutTimers() {
    walkoutTimers.forEach((t) => clearTimeout(t));
    walkoutTimers = [];
    if (walkoutRaf) {
      cancelAnimationFrame(walkoutRaf);
      walkoutRaf = null;
    }
  }

  // Helper: pick the crisp alpha-transparent 3D F1 driver cutout model per tier
  function getWalkoutModelPath(card) {
    if (!card) return "assets/driver_rare.png";
    if (card.baseOvr >= 97) return "assets/driver_goat.png";
    if (card.tier === "icon") return "assets/driver_icon.png";
    if (card.tier === "hero") return "assets/driver_hero.png";
    return "assets/driver_rare.png";
  }

  // Interactive 3D holographic mouse-tilt + dynamic specular glare for all FUT cards
  function bindHoloTilt(root) {
    if (!root) return;
    root.querySelectorAll(".fut-card").forEach((card) => {
      if (card.dataset.holoBound) return;
      card.dataset.holoBound = "1";
      let glare = card.querySelector(".fut-card-glare");
      if (!glare) {
        glare = document.createElement("div");
        glare.className = "fut-card-glare";
        card.appendChild(glare);
      }
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (0.5 - py) * 14;
        const ry = (px - 0.5) * 16;
        card.classList.add("holo-tilting");
        card.style.transform = `perspective(850px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.025, 1.025, 1.025)`;
        glare.style.background = `radial-gradient(circle at ${Math.round(px * 100)}% ${Math.round(py * 100)}%, rgba(255,255,255,0.36), rgba(255,255,255,0.05) 45%, transparent 72%)`;
      });
      card.addEventListener("mouseleave", () => {
        card.classList.remove("holo-tilting");
        card.style.transform = "";
      });
    });
  }

  // Ultra-lightweight 60 FPS GPU-friendly Canvas FX (ZERO shadowBlur, ZERO per-frame gradients!)
  function startWalkoutCanvas(canvas, initialColor, intensity = 1, mode = "tunnel") {
    if (!canvas) return { burst: () => {}, setColor: () => {}, setWarp: () => {}, spawnCoinShower: () => {} };
    const syncSize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(1.25, window.devicePixelRatio || 1);
      canvas.width = Math.max(640, Math.round((r.width || window.innerWidth) * dpr));
      canvas.height = Math.max(360, Math.round((r.height || window.innerHeight) * dpr));
    };
    syncSize();
    const ctx = canvas.getContext("2d", { alpha: true });

    let tierColor = initialColor || "#f5d061";
    let warpSpeed = mode === "tunnel" ? 1.0 : 0;
    let pyroActive = false;
    const particles = [];
    const confetti = [];
    const shockwaves = [];
    const coins = [];
    const tunnelRings = Array.from({ length: 12 }, (_, i) => ({ z: (i + 1) / 12 }));
    const streaks = Array.from({ length: 22 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 0.04 + Math.random() * 0.1,
      spd: 0.01 + Math.random() * 0.016,
      a: 0.12 + Math.random() * 0.28,
    }));

    const burst = (count, speedMul = 1, withConfetti = false) => {
      const cx = canvas.width * 0.5;
      const cy = canvas.height * 0.48;
      const cap = Math.min(90, Math.round(count * Math.max(0.45, Math.min(1.3, intensity))));
      for (let i = 0; i < cap; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = (3.4 + Math.random() * 11.5) * speedMul;
        particles.push({
          x: cx + (Math.random() - 0.5) * 44,
          y: cy + (Math.random() - 0.5) * 32,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.6,
          r: 2 + Math.random() * 3.5,
          life: 1,
          decay: 0.013 + Math.random() * 0.013,
          col: i % 3 === 0 ? "#ffffff" : tierColor,
        });
      }
      shockwaves.push({ r: 18, alpha: 0.85, lw: intensity >= 1.3 ? 5 : 3.5 });
      if (withConfetti) {
        const cols = [tierColor, "#ffffff", "#f5d061", "#e10600"];
        const cCap = Math.min(60, Math.round(44 * Math.max(0.7, Math.min(1.3, intensity))));
        for (let i = 0; i < cCap; i++) {
          const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.0;
          const spd = (4.5 + Math.random() * 10) * speedMul;
          confetti.push({
            x: cx + (Math.random() - 0.5) * (canvas.width * 0.44),
            y: cy + (Math.random() - 0.5) * 65,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 2.3,
            w: 6 + Math.random() * 6,
            h: 3 + Math.random() * 3.5,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 0.24,
            life: 1,
            col: cols[i % cols.length],
          });
        }
      }
      if (particles.length > 160) particles.splice(0, particles.length - 160);
      if (confetti.length > 100) confetti.splice(0, confetti.length - 100);
    };

    const spawnCoinShower = (count = 75) => {
      const cx = canvas.width * 0.5;
      const cy = canvas.height * 0.52;
      for (let i = 0; i < Math.min(80, count); i++) {
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.1;
        const spd = 4.5 + Math.random() * 10;
        coins.push({
          x: cx + (Math.random() - 0.5) * 120,
          y: cy + (Math.random() - 0.5) * 90,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 3.2,
          r: 6 + Math.random() * 5,
          spin: Math.random() * Math.PI * 2,
          vspin: 0.16 + Math.random() * 0.2,
          life: 1,
        });
      }
    };

    let lastTs = performance.now();
    let tick = 0;
    function frame(nowTs) {
      const dt = Math.min(2.2, Math.max(0.5, (nowTs - lastTs) / 16.67));
      lastTs = nowTs;
      tick += 0.016 * dt;
      const w = canvas.width;
      const h = canvas.height;
      const cx = w * 0.5;
      const cy = h * 0.47;
      ctx.clearRect(0, 0, w, h);

      // 1) 60 FPS 3D Perspective F1 Tunnel Ribs + Runway Floor Lines
      if (warpSpeed > 0.02) {
        ctx.strokeStyle = tierColor;
        for (let i = 0; i < tunnelRings.length; i++) {
          const ring = tunnelRings[i];
          ring.z -= 0.011 * warpSpeed * dt * Math.max(0.75, intensity * 0.8);
          if (ring.z <= 0.03) ring.z = 1.0;
          const persp = 1 / ring.z;
          const rw = Math.min(w * 1.4, 72 * persp);
          const rh = Math.min(h * 1.4, 46 * persp);
          ctx.globalAlpha = Math.min(0.45, (1 - ring.z) * 0.55);
          ctx.lineWidth = Math.max(1, (1 - ring.z) * 3.6);
          const cutW = rw * 0.22;
          const cutH = rh * 0.24;
          ctx.beginPath();
          ctx.moveTo(cx - rw + cutW, cy - rh);
          ctx.lineTo(cx + rw - cutW, cy - rh);
          ctx.lineTo(cx + rw, cy - rh + cutH);
          ctx.lineTo(cx + rw, cy + rh - cutH);
          ctx.lineTo(cx + rw - cutW, cy + rh);
          ctx.lineTo(cx - rw + cutW, cy + rh);
          ctx.lineTo(cx - rw, cy + rh - cutH);
          ctx.lineTo(cx - rw, cy - rh + cutH);
          ctx.closePath();
          ctx.stroke();
        }
        ctx.globalAlpha = 0.22;
        ctx.lineWidth = 1.4;
        for (let s = -3; s <= 3; s++) {
          ctx.beginPath();
          ctx.moveTo(cx + s * 22, cy + 44);
          ctx.lineTo(cx + s * (w * 0.22), h + 10);
          ctx.stroke();
        }
      }

      // 2) Sweeping Stadium Spotlight Cones (zero per-frame gradient allocation!)
      if (intensity >= 0.7 && mode === "tunnel") {
        ctx.fillStyle = tierColor;
        ctx.globalAlpha = intensity >= 1.25 ? 0.085 : 0.05;
        for (let side = -1; side <= 1; side += 2) {
          const sx = side < 0 ? w * 0.1 : w * 0.9;
          const sy = h + 16;
          const sweep = Math.sin(tick * 1.4 + (side < 0 ? 0 : 1.9)) * 0.34;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(side * -0.4 + sweep);
          ctx.beginPath();
          ctx.moveTo(-20, 0);
          ctx.lineTo(20, 0);
          ctx.lineTo(155, -h * 1.2);
          ctx.lineTo(-155, -h * 1.2);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      // 3) Twin Floor Pyrotechnic Spark Fountains during Walkout Reveal
      if (pyroActive && intensity >= 0.95) {
        for (let side = -1; side <= 1; side += 2) {
          if (Math.random() < 0.75) {
            const fx = cx + side * (w * 0.26);
            particles.push({
              x: fx + (Math.random() - 0.5) * 14,
              y: h - 10,
              vx: side * (0.4 + Math.random() * 1.6) + (Math.random() - 0.5) * 2.0,
              vy: -(6.8 + Math.random() * 7.2),
              r: 2 + Math.random() * 2.2,
              life: 1,
              decay: 0.016 + Math.random() * 0.01,
              col: Math.random() < 0.6 ? tierColor : "#fff4cc",
            });
          }
        }
      }

      // 4) Horizontal Telemetry Streaks
      if (warpSpeed > 0.3) {
        ctx.strokeStyle = tierColor;
        ctx.lineWidth = 1.3;
        for (let i = 0; i < streaks.length; i++) {
          const s = streaks[i];
          s.x -= s.spd * warpSpeed * dt;
          if (s.x < -s.len) { s.x = 1.05 + Math.random() * 0.2; s.y = Math.random(); }
          ctx.globalAlpha = s.a * 0.65;
          ctx.beginPath();
          ctx.moveTo(s.x * w, s.y * h);
          ctx.lineTo((s.x + s.len) * w, s.y * h);
          ctx.stroke();
        }
      }

      // 5) Shockwaves
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.r += 22 * dt;
        sw.alpha -= 0.03 * dt;
        if (sw.alpha <= 0) { shockwaves.splice(i, 1); continue; }
        ctx.strokeStyle = tierColor;
        ctx.globalAlpha = sw.alpha;
        ctx.lineWidth = sw.lw;
        ctx.beginPath();
        ctx.arc(cx, cy, sw.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 6) Crisp Embers & Pyro Sparks
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 0.14 * dt;
        p.life -= p.decay * dt;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.col;
        ctx.fillRect(p.x - p.r * 0.5, p.y - p.r * 0.5, p.r, p.r);
      }

      // 7) Lightweight Metallic Confetti
      for (let i = confetti.length - 1; i >= 0; i--) {
        const cf = confetti[i];
        cf.x += cf.vx * dt;
        cf.y += cf.vy * dt;
        cf.vy += 0.12 * dt;
        cf.vx *= 0.988;
        cf.rot += cf.vrot * dt;
        cf.life -= 0.008 * dt;
        if (cf.life <= 0 || cf.y > h + 24) { confetti.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.min(1, cf.life * 1.3);
        ctx.translate(cf.x, cf.y);
        ctx.rotate(cf.rot);
        ctx.fillStyle = cf.col;
        ctx.fillRect(-cf.w * 0.5, -cf.h * 0.5, cf.w, cf.h);
        ctx.restore();
      }

      // 8) Spinning Coins (Transfer Market Sale)
      for (let i = coins.length - 1; i >= 0; i--) {
        const cn = coins[i];
        cn.x += cn.vx * dt;
        cn.y += cn.vy * dt;
        cn.vy += 0.24 * dt;
        cn.spin += cn.vspin * dt;
        cn.life -= 0.01 * dt;
        if (cn.life <= 0 || cn.y > h + 24) { coins.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.min(1, cn.life * 1.3);
        ctx.translate(cn.x, cn.y);
        ctx.scale(Math.max(0.25, Math.abs(Math.cos(cn.spin))), 1);
        ctx.fillStyle = "#f5d061";
        ctx.beginPath();
        ctx.arc(0, 0, cn.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.globalAlpha = 1;
      walkoutRaf = requestAnimationFrame(frame);
    }

    walkoutRaf = requestAnimationFrame(frame);
    return {
      burst,
      setColor: (c) => { tierColor = c; },
      setWarp: (v) => { warpSpeed = v; },
      setPyro: (v) => { pyroActive = Boolean(v); },
      spawnCoinShower,
    };
  }

  function closeCinemaModal() {
    clearWalkoutTimers();
    packModal.classList.add("hidden");
    packModal.classList.remove("cinema-fullscreen");
    walkoutCard.classList.remove("cinema-mode");
  }

  function openWalkoutTheater(packMeta, pulls, dupCoins, isPreview = false, dupSet = new Set()) {
    clearWalkoutTimers();
    pulls.sort((a, b) => b.baseOvr - a.baseOvr);
    const star = pulls[0];
    const isGoat = star.baseOvr >= 97;
    const isIcon = star.tier === "icon";
    const isHero = star.tier === "hero";
    const isFullWalkout = isIcon || isHero;
    const isRareOrHigher = isFullWalkout || star.tier === "rare";

    const tierColors = {
      goat: "#f5d061",
      icon: "#e5b84b",
      hero: "#a855f7",
      rare: "#38bdf8",
      silver: "#cbd5e1",
      bronze: "#cd8544",
    };
    const tierNames = {
      goat: "IMMORTAL LEGEND",
      icon: "HALL OF FAME ICON",
      hero: "PADDOCK HERO",
      rare: "GRAND PRIX DRIVER",
      silver: "SILVER CONTENDER",
      bronze: "CLUB ENTRY",
    };
    const starKey = isGoat ? "goat" : star.tier;
    const beamHex = tierColors[starKey] || "#e10600";
    const intensity = isGoat ? 1.5 : isIcon ? 1.3 : isHero ? 1.05 : star.tier === "rare" ? 0.75 : 0.35;

    packModal.classList.remove("hidden");
    packModal.classList.add("cinema-fullscreen");
    walkoutCard.classList.remove("signing-mode");
    walkoutCard.classList.add("cinema-mode");
    walkoutCard.innerHTML = `
      <div class="f1wk-theater tier-${starKey}" id="wk-theater" style="--wk-col:${beamHex};">
        <div class="f1wk-bg-grid"></div>
        <div class="f1wk-bg-radial" id="wk-bg-radial"></div>
        ${isRareOrHigher ? `<div class="wk-door left" id="wk-door-l"></div><div class="wk-door right" id="wk-door-r"></div>` : ""}
        <canvas class="wk-fx-canvas" id="wk-fx-canvas"></canvas>
        <div class="f1wk-wipe" id="wk-wipe"></div>
        <div class="f1wk-flash" id="wk-flash"></div>

        <div class="f1wk-shell">
          <div class="f1wk-topbar">
            <div class="f1wk-bug">
              <span class="f1wk-bug-dot"></span>
              <span id="wk-title">${esc(packMeta.name.toUpperCase())}${isPreview ? " • PREVIEW" : ""}</span>
            </div>
            <div class="f1wk-gantry" id="wk-f1-lights">
              <span class="f1wk-lamp" data-lamp="0"></span>
              <span class="f1wk-lamp" data-lamp="1"></span>
              <span class="f1wk-lamp" data-lamp="2"></span>
              <span class="f1wk-lamp" data-lamp="3"></span>
              <span class="f1wk-lamp" data-lamp="4"></span>
            </div>
            <button type="button" class="f1tv-skip-btn" id="wk-skip">Skip →</button>
          </div>

          <div class="f1wk-stage" id="wk-stage">
            <div class="f1wk-pack-focus">
              <img src="${packMeta.art}" id="wk-pack-art" class="f1wk-pack-img" alt="${esc(packMeta.name)}" />
            </div>
          </div>

          <div class="f1wk-footer" id="wk-tease">
            <span class="f1wk-status-txt">${isGoat ? "IMMORTAL TELEMETRY LOCKED" : isFullWalkout ? "F1 WALKOUT SIGNAL DETECTED" : "OPENING PACK"}</span>
          </div>
        </div>
      </div>
    `;

    const fx = startWalkoutCanvas(document.getElementById("wk-fx-canvas"), beamHex, intensity, "tunnel");
    const theaterEl = document.getElementById("wk-theater");

    const triggerFlash = () => {
      const fl = document.getElementById("wk-flash");
      if (!fl) return;
      fl.classList.remove("pop");
      requestAnimationFrame(() => fl.classList.add("pop"));
    };
    const triggerWipe = () => {
      const wp = document.getElementById("wk-wipe");
      if (!wp) return;
      wp.classList.remove("run");
      requestAnimationFrame(() => wp.classList.add("run"));
    };
    const openDoors = () => {
      const dl = document.getElementById("wk-door-l");
      const dr = document.getElementById("wk-door-r");
      if (dl) dl.classList.add("open");
      if (dr) dr.classList.add("open");
    };
    const setLamp = (i, cls) => {
      const lp = document.querySelector(`#wk-f1-lights [data-lamp="${i}"]`);
      if (lp) lp.className = `f1wk-lamp ${cls}`;
    };
    const lightsOut = () => {
      for (let i = 0; i < 5; i++) setLamp(i, "out");
    };
    const setStage = (html) => {
      const st = document.getElementById("wk-stage");
      if (!st) return;
      st.innerHTML = html;
    };
    const setStatus = (txt) => {
      const ts = document.getElementById("wk-tease");
      if (ts) ts.innerHTML = `<span class="f1wk-status-txt">${txt}</span>`;
    };

    const showFinalCards = () => {
      walkoutTimers.forEach((t) => clearTimeout(t));
      walkoutTimers = [];
      const oldGate = document.getElementById("wk-goat-gate");
      if (oldGate) oldGate.remove();
      openDoors();
      lightsOut();
      fx.setColor(beamHex);
      fx.setWarp(0.28);
      fx.setPyro(false);
      fx.burst(isFullWalkout ? 85 : 35, isFullWalkout ? 1.25 : 0.85, isRareOrHigher);
      triggerFlash();
      if (sfx) {
        if (isGoat && sfx.goatThunder) sfx.goatThunder();
        else if (isFullWalkout && sfx.walkoutDrop) sfx.walkoutDrop();
        else sfx.correct();
      }
      const walkoutCount = pulls.filter((c) => c.tier === "icon" || c.tier === "hero").length;
      if (!isPreview && isFullWalkout) {
        addPoints(30 * Math.max(1, walkoutCount), walkoutCount > 1 ? `${walkoutCount}× Walkout` : `${star.n} Walkout`);
      }

      const titleEl = document.getElementById("wk-title");
      const skipEl = document.getElementById("wk-skip");
      if (skipEl) skipEl.style.display = "none";
      if (titleEl) {
        titleEl.textContent = isPreview
          ? `WALKOUT PREVIEW • ${tierNames[starKey]}`
          : walkoutCount >= 3
          ? "TRIPLE WALKOUT PACK • +30 TP"
          : walkoutCount === 2
          ? "DOUBLE WALKOUT PACK • +30 TP"
          : isGoat
          ? `${star.baseOvr} IMMORTAL LEGEND PACK • +30 TP`
          : `PACK OPENED • ${packMeta.name.toUpperCase()} • +30 TP`;
      }

      setStage(`
        <div class="f1wk-final-grid" id="wk-cards-row">
          ${pulls
            .map((p, i) => {
              const isDup = dupSet.has(p.id);
              return `
                <div class="f1wk-final-slot" style="animation-delay:${i * 110}ms;">
                  <div class="f1wk-slot-tag ${isDup ? "is-dup" : "is-new"}">
                    ${isPreview ? "PREVIEW" : isDup ? `DUPLICATE • +${p.sellVal.toLocaleString()} COINS` : "NEW TO CLUB"}
                  </div>
                  ${renderCardHtml(p, { flip: true })}
                </div>
              `;
            })
            .join("")}
        </div>
      `);
      bindHoloTilt(document.getElementById("wk-cards-row"));

      const ts = document.getElementById("wk-tease");
      if (ts) {
        const canRebuy = !isPreview && state.coins >= packMeta.price;
        ts.innerHTML = `
          <div class="f1wk-final-bar">
            <span class="f1wk-final-meta">
              ${dupCoins ? `Duplicates Refunded: <strong style="color:#f5d061;">+${dupCoins.toLocaleString()} Coins</strong> • ` : ""}
              ${isPreview ? "Preview Mode — No items added" : "All new drivers added to Club • +30 TP"}
            </span>
            <div style="display:flex;gap:10px;align-items:center;">
              ${canRebuy ? `<button type="button" class="f1-btn-secondary" id="wk-open-again">Open Another (${packMeta.price.toLocaleString()})</button>` : ""}
              <button type="button" class="f1-btn-start" id="wk-close" style="flex:0 0 auto;padding:9px 22px;font-size:12.5px;">${isPreview ? "Close Preview" : "Continue →"}</button>
            </div>
          </div>
        `;
        const closeBtn = document.getElementById("wk-close");
        if (closeBtn) {
          closeBtn.addEventListener("click", () => {
            closeCinemaModal();
            render();
          });
        }
        const rebuyBtn = document.getElementById("wk-open-again");
        if (rebuyBtn) {
          rebuyBtn.addEventListener("click", () => {
            openPackWalkout(packMeta.id, false);
          });
        }
      }
    };

    document.getElementById("wk-skip").addEventListener("click", showFinalCards);

    // =========================================================
    // RARITY 1: BRONZE — Fast, crisp 2-lamp rip (0.7s)
    // =========================================================
    if (star.tier === "bronze") {
      setLamp(0, "red");
      setLamp(1, "red");
      if (sfx) sfx.packTear ? sfx.packTear() : sfx.light();
      walkoutTimers.push(setTimeout(() => {
        const pk = document.getElementById("wk-pack-art");
        if (pk) pk.classList.add("ripping");
        triggerWipe();
      }, 220));
      walkoutTimers.push(setTimeout(showFinalCards, 680));
      return;
    }

    // =========================================================
    // RARITY 2: SILVER — Crisp 3-lamp telemetry flash (1.45s)
    // =========================================================
    if (star.tier === "silver") {
      [0, 1, 2].forEach((i) =>
        walkoutTimers.push(setTimeout(() => { setLamp(i, "red"); if (sfx) sfx.light(); }, i * 130))
      );
      walkoutTimers.push(setTimeout(() => {
        const pk = document.getElementById("wk-pack-art");
        if (pk) pk.classList.add("ripping");
        triggerWipe();
        if (sfx && sfx.packTear) sfx.packTear();
      }, 420));
      walkoutTimers.push(setTimeout(() => {
        lightsOut();
        fx.burst(35, 1.0, false);
        setStage(`
          <div class="f1wk-beat">
            <div class="f1wk-beat-kicker">SILVER CONTENDER • ${esc(star.nat.toUpperCase())}</div>
            <div class="f1wk-beat-big">${flagOf(star.nat)} ${star.baseOvr}</div>
            <div class="f1wk-beat-sub">${esc(star.n.toUpperCase())} • ${esc(star.lastTeam)}</div>
          </div>
        `);
        setStatus(`${esc(star.n.toUpperCase())} • ${star.baseOvr} OVR`);
      }, 720));
      walkoutTimers.push(setTimeout(showFinalCards, 1500));
      return;
    }

    // =========================================================
    // RARITY 3–6: RARE, HERO, ICON, 97+ GOAT — F1 BROADCAST WALKOUTS
    // =========================================================
    const lampCount = isFullWalkout ? 5 : 4;
    const lampStepMs = isGoat ? 200 : isIcon ? 180 : isHero ? 160 : 135;
    for (let i = 0; i < lampCount; i++) {
      walkoutTimers.push(setTimeout(() => {
        setLamp(i, "red");
        if (sfx) sfx.light();
      }, i * lampStepMs));
    }

    const tearAt = lampCount * lampStepMs + 160;
    walkoutTimers.push(setTimeout(() => {
      const pk = document.getElementById("wk-pack-art");
      if (pk) pk.classList.add("ripping");
      lightsOut();
      triggerWipe();
      triggerFlash();
      fx.setWarp(isFullWalkout ? 2.2 : 1.4);
      fx.burst(isGoat ? 85 : 55, 1.3, false);
      if (sfx) {
        if (isFullWalkout && sfx.walkoutRiser) sfx.walkoutRiser();
        else if (sfx.packTear) sfx.packTear();
      }
    }, tearAt));

    let walkouts = pulls.filter((c) => c.tier === "icon" || c.tier === "hero");
    if (walkouts.length === 0 && star.tier === "rare") {
      walkouts = [star];
    }

    const playWalkoutStep = (idx) => {
      if (idx >= walkouts.length) {
        showFinalCards();
        return;
      }
      const wCard = walkouts[idx];
      const wGoat = wCard.baseOvr >= 97;
      const wIcon = wCard.tier === "icon";
      const wHero = wCard.tier === "hero";
      const wKey = wGoat ? "goat" : wCard.tier;
      const wHex = tierColors[wKey] || "#38bdf8";
      const modelImg = getWalkoutModelPath(wCard);
      const span = wCard.yrs.length ? `${wCard.yrs[0]}–${wCard.yrs[wCard.yrs.length - 1]}` : "";
      const qObj = getDriverQuote(wCard);
      const legLore = wIcon ? getLegendLore(wCard) : null;
      const fallback = helmetSvg(wCard.n, wCard.color);
      const multiPrefix = walkouts.length > 1 ? `WALKOUT ${idx + 1}/${walkouts.length} • ` : "";
      const tierLabel = `${multiPrefix}${tierNames[wKey]}`;

      if (theaterEl) {
        theaterEl.className = `f1wk-theater tier-${wKey}`;
        theaterEl.style.setProperty("--wk-col", wHex);
      }
      fx.setColor(wHex);
      fx.setWarp(wGoat ? 2.2 : wIcon ? 1.8 : 1.4);
      fx.setPyro(false);

      const renderFinalHeroStage = () => {
        if (theaterEl) theaterEl.style.setProperty("--wk-col", wCard.color || wHex);
        fx.setColor(wCard.color || wHex);
        fx.setWarp(0.55);
        fx.setPyro(wHero || wIcon || wGoat);
        openDoors();
        fx.burst(wGoat ? 105 : wIcon ? 85 : 55, 1.35, true);
        triggerFlash();
        triggerWipe();
        if (sfx) {
          if (wGoat && sfx.goatThunder) sfx.goatThunder();
          else if (wIcon && sfx.poleFanfare) sfx.poleFanfare();
          else if (sfx.walkoutDrop) sfx.walkoutDrop();
        }
        setStage(`
          <div class="f1wk-reveal-stage">
            <div class="f1wk-watermark">${wCard.baseOvr}</div>
            <div class="f1wk-reveal-info">
              <div class="f1wk-reveal-badge">${esc(tierLabel)}</div>
              <div class="f1wk-reveal-quote-mini">“${esc(qObj.quote)}”</div>
              <div class="f1wk-reveal-identity">
                <img class="f1wk-portrait" src="${esc(wCard.portrait || fallback)}" alt="${esc(wCard.n)}" onerror="this.src='${fallback}';" />
                <div>
                  <div class="f1wk-id-nat">${flagOf(wCard.nat)} ${esc(wCard.nat)}</div>
                  <h2 class="f1wk-id-name">${esc(wCard.n)}</h2>
                  <div class="f1wk-id-team" style="color:${wCard.color || "#c8cddb"};">${esc(wCard.lastTeam)}${span ? ` • ${esc(span)}` : ""}</div>
                </div>
              </div>
              <div class="f1wk-stats-strip">
                <div class="f1wk-stat-cell"><span>WDC TITLES</span><strong>${wCard.wdc}</strong></div>
                <div class="f1wk-stat-cell"><span>GP WINS</span><strong>${wCard.w}</strong></div>
                <div class="f1wk-stat-cell"><span>PODIUMS</span><strong>${wCard.p}</strong></div>
                <div class="f1wk-stat-cell"><span>RATING</span><strong style="color:var(--wk-col);">${wCard.baseOvr}</strong></div>
              </div>
              ${legLore ? `<div class="f1wk-lore-bar">ARCHIVE: ${esc(legLore.moment)}</div>` : ""}
            </div>
            <div class="f1wk-pedestal">
              <div class="f1wk-pedestal-disc"></div>
              <img src="${modelImg}" class="f1wk-driver-model" alt="${esc(wCard.n)} 3D Walkout" onerror="this.style.display='none';" />
            </div>
            <div class="f1wk-reveal-card" id="wk-hero-card-slot">
              ${renderCardHtml(wCard, { flip: true })}
            </div>
          </div>
        `);
        bindHoloTilt(document.getElementById("wk-hero-card-slot"));
        setStatus(`${esc(wCard.n.toUpperCase())} • ${wCard.baseOvr} OVR ${esc(tierNames[wKey])}`);
      };

      // RARE: Clean 2-beat F1 broadcast reveal (Nationality -> Constructor/OVR -> Doors Open + 3D Driver)
      if (!wHero && !wIcon && !wGoat) {
        triggerWipe();
        setStage(`
          <div class="f1wk-beat">
            <div class="f1wk-beat-kicker">${esc(tierLabel)} • NATIONALITY</div>
            <div class="f1wk-beat-big">${flagOf(wCard.nat)} ${esc(wCard.nat.toUpperCase())}</div>
            <div class="f1wk-beat-sub">${wCard.w} GP WINS • ${wCard.p} PODIUMS</div>
          </div>
        `);
        setStatus("READING FIA TELEMETRY...");
        if (sfx && sfx.slamHit) sfx.slamHit();

        walkoutTimers.push(setTimeout(() => {
          triggerWipe();
          setStage(`
            <div class="f1wk-beat">
              <div class="f1wk-beat-kicker">${esc(wCard.lastTeam.toUpperCase())}</div>
              <div class="f1wk-beat-ovr">${wCard.baseOvr}</div>
              <div class="f1wk-beat-sub">${esc(wCard.n.toUpperCase())}</div>
            </div>
          `);
          fx.burst(45, 1.1, false);
          if (sfx && sfx.slamHit) sfx.slamHit();
        }, 900));

        walkoutTimers.push(setTimeout(() => {
          renderFinalHeroStage();
        }, 1750));

        walkoutTimers.push(setTimeout(() => {
          playWalkoutStep(idx + 1);
        }, 4100));
        return;
      }

      // HERO / ICON / 97+ GOAT: FULL-SCREEN QUOTE -> TELEMETRY CUTS -> (GOAT GOLDEN VAULT GATE) -> BLAST DOORS OPEN + 3D WALKOUT!
      triggerWipe();
      setStage(`
        <div class="f1wk-quote-screen ${wGoat ? "is-goat" : wIcon ? "is-icon" : "is-hero"}">
          <div class="f1wk-quote-kicker">${esc(tierLabel)} • ${esc(qObj.ctx)}</div>
          <blockquote class="f1wk-quote-text">“${esc(qObj.quote)}”</blockquote>
          <div class="f1wk-quote-line"></div>
        </div>
      `);
      setStatus(wGoat ? "ALL-TIME GREAT SIGNAL CONFIRMED" : wIcon ? "HALL OF FAME ARCHIVE UNLOCKED" : "PADDOCK HERO INBOUND");
      fx.burst(wGoat ? 70 : 50, 1.1, false);
      if (sfx && sfx.slamHit) sfx.slamHit();

      // BEAT 2: NATIONALITY + CHAMPIONSHIP CREDENTIALS
      walkoutTimers.push(setTimeout(() => {
        const cred = wCard.wdc > 0 ? `${wCard.wdc}× WORLD CHAMPION` : `${wCard.w} GRAND PRIX WINS`;
        triggerWipe();
        setStage(`
          <div class="f1wk-beat">
            <div class="f1wk-beat-kicker">${esc(tierLabel)} • ${esc(cred)}</div>
            <div class="f1wk-beat-big">${flagOf(wCard.nat)} ${esc(wCard.nat.toUpperCase())}</div>
            <div class="f1wk-beat-sub">${wCard.w} WINS • ${wCard.p} PODIUMS${span ? ` • ${span}` : ""}</div>
          </div>
        `);
        setStatus("IDENTIFYING CONSTRUCTOR...");
        fx.burst(60, 1.2, false);
        if (sfx && sfx.slamHit) sfx.slamHit();
      }, wGoat ? 1950 : 1650));

      // BEAT 3: TEAM COLOR SURGE + MASSIVE OVR RATING
      walkoutTimers.push(setTimeout(() => {
        if (theaterEl) theaterEl.style.setProperty("--wk-col", wCard.color || wHex);
        fx.setColor(wCard.color || wHex);
        triggerWipe();
        triggerFlash();
        setStage(`
          <div class="f1wk-beat">
            <div class="f1wk-beat-kicker">${esc(wCard.lastTeam.toUpperCase())}</div>
            <div class="f1wk-beat-ovr">${wCard.baseOvr}</div>
            <div class="f1wk-beat-sub">${esc(tierNames[wKey])}</div>
          </div>
        `);
        setStatus(wGoat ? "SEALING IMMORTAL VAULT..." : "BLAST DOORS OPENING...");
        fx.burst(75, 1.3, false);
        if (sfx && sfx.slamHit) sfx.slamHit();
      }, wGoat ? 3100 : 2650));

      if (wGoat) {
        // SPECIAL 97+ GOAT: GOLDEN VAULT GATE + TURNING 24K MASTER KEY!
        walkoutTimers.push(setTimeout(() => {
          if (theaterEl) theaterEl.style.setProperty("--wk-col", "#f5d061");
          fx.setColor("#f5d061");
          fx.setWarp(0.9);
          openDoors();
          triggerFlash();
          setStatus("INSERTING 24K MASTER KEY...");

          const existingGate = document.getElementById("wk-goat-gate");
          if (existingGate) existingGate.remove();
          if (theaterEl) {
            theaterEl.insertAdjacentHTML("beforeend", `
              <div class="wk-goat-gate-layer" id="wk-goat-gate">
                <div class="wk-goat-gate-seam"></div>
                <div class="wk-gate-leaf left"><div class="wk-gate-bars"><div class="wk-gate-bar"></div><div class="wk-gate-bar"></div><div class="wk-gate-bar"></div><div class="wk-gate-bar"></div></div></div>
                <div class="wk-gate-leaf right"><div class="wk-gate-bars"><div class="wk-gate-bar"></div><div class="wk-gate-bar"></div><div class="wk-gate-bar"></div><div class="wk-gate-bar"></div></div></div>
                <div class="wk-gate-lock-hub">
                  <div class="wk-gate-lock-ring"></div>
                  <div class="wk-gate-keyhole"></div>
                  <svg class="wk-goat-key" viewBox="0 0 120 120" aria-hidden="true">
                    <defs><linearGradient id="goatKeyGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff8d6"/><stop offset="45%" stop-color="#f5d061"/><stop offset="100%" stop-color="#b8770c"/></linearGradient></defs>
                    <circle cx="60" cy="34" r="21" fill="none" stroke="url(#goatKeyGold)" stroke-width="8"/>
                    <circle cx="60" cy="34" r="9" fill="none" stroke="#fff3b0" stroke-width="2.5"/>
                    <path d="M46,16 L53,8 L60,15 L67,8 L74,16" fill="none" stroke="#ffe58f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
                    <rect x="55" y="53" width="10" height="54" rx="4" fill="url(#goatKeyGold)"/>
                    <rect x="65" y="76" width="14" height="7" rx="2" fill="url(#goatKeyGold)"/>
                    <rect x="65" y="90" width="19" height="8" rx="2" fill="url(#goatKeyGold)"/>
                  </svg>
                  <div class="wk-gate-caption" id="wk-gate-caption">RATTLING HALL OF FAME VAULT KEY...</div>
                </div>
              </div>
            `);
          }
          if (sfx && sfx.keyRattle) sfx.keyRattle();
          fx.burst(65, 1.2, true);
        }, 3950));

        walkoutTimers.push(setTimeout(() => {
          const gate = document.getElementById("wk-goat-gate");
          const cap = document.getElementById("wk-gate-caption");
          if (gate) gate.classList.add("unlocking");
          if (cap) cap.textContent = "VAULT UNLOCKED — IMMORTAL GATE OPENING";
          setStatus("HALL OF FAME VAULT UNLOCKED");
          triggerFlash();
          fx.burst(95, 1.4, true);
          if (sfx && sfx.vaultUnlock) sfx.vaultUnlock();
        }, 4750));

        walkoutTimers.push(setTimeout(() => {
          renderFinalHeroStage();
          const gate = document.getElementById("wk-goat-gate");
          if (gate) {
            gate.classList.remove("unlocking");
            gate.classList.add("opened");
          }
        }, 5450));

        walkoutTimers.push(setTimeout(() => {
          const gate = document.getElementById("wk-goat-gate");
          if (gate) gate.classList.add("cleared");
        }, 6250));

        walkoutTimers.push(setTimeout(() => {
          const gate = document.getElementById("wk-goat-gate");
          if (gate) gate.remove();
        }, 6850));

        walkoutTimers.push(setTimeout(() => {
          playWalkoutStep(idx + 1);
        }, 9000));
      } else {
        // HERO / ICON: Blast doors open + 3D Driver strides onto pedestal!
        walkoutTimers.push(setTimeout(() => {
          renderFinalHeroStage();
        }, 3550));

        walkoutTimers.push(setTimeout(() => {
          playWalkoutStep(idx + 1);
        }, wIcon ? 6700 : 5900));
      }
    };

    walkoutTimers.push(setTimeout(() => playWalkoutStep(0), tearAt + 320));
  }

  function openPackWalkout(packType, isFree = false) {
    const packMeta = PACKS.find((p) => p.id === packType) || PACKS[0];
    if (!isFree && state.coins < packMeta.price) return;
    if (isFree) state.freePackAvailable = false;
    else state.coins -= packMeta.price;

    const pickByOdds = (weights) => {
      const r = Math.random();
      let acc = 0;
      for (const [tier, w] of weights) {
        acc += w;
        if (r <= acc) {
          const pool = allCards.filter((c) => c.tier === tier);
          return pool[Math.floor(Math.random() * pool.length)];
        }
      }
      return allCards[allCards.length - 1];
    };

    const pulls = [];
    if (packType === "bronze") {
      for (let i = 0; i < 3; i++) pulls.push(pickByOdds([["bronze", 0.88], ["silver", 0.11], ["rare", 0.01]]));
    } else if (packType === "silver") {
      for (let i = 0; i < 3; i++) pulls.push(pickByOdds([["bronze", 0.55], ["silver", 0.38], ["rare", 0.065], ["hero", 0.005]]));
    } else if (packType === "gold") {
      pulls.push(pickByOdds([["rare", 0.72], ["hero", 0.25], ["icon", 0.03]]));
      for (let i = 0; i < 2; i++) pulls.push(pickByOdds([["silver", 0.38], ["rare", 0.53], ["hero", 0.08], ["icon", 0.01]]));
    } else {
      pulls.push(pickByOdds([["hero", 0.65], ["icon", 0.35]]));
      pulls.push(pickByOdds([["rare", 0.55], ["hero", 0.37], ["icon", 0.08]]));
      pulls.push(pickByOdds([["rare", 0.65], ["hero", 0.30], ["icon", 0.05]]));
    }

    let dupCoins = 0;
    const dupSet = new Set();
    pulls.forEach((c) => {
      if (state.club.includes(c.id)) {
        dupCoins += c.sellVal;
        dupSet.add(c.id);
      } else {
        state.club.push(c.id);
      }
    });
    state.coins += dupCoins;
    state.tp += 30;
    saveState();
    updatePills();

    openWalkoutTheater(packMeta, pulls, dupCoins, false, dupSet);
  }

  function renderPacksTab() {
    const freeBanner = state.freePackAvailable
      ? `
        <div class="f1pk-sponsor-bar">
          <div>
            <div class="f1pk-kicker" style="color:#2ecc71;">SPONSOR ALLOCATION</div>
            <div style="font-size:14px;font-weight:600;color:#fff;">Free Bronze Starter Pack Ready to Claim</div>
          </div>
          <button type="button" class="f1-btn-start" id="fut-claim-free" style="flex:0 0 auto;padding:8px 18px;font-size:12px;background:#16a34a;">Claim Free Pack</button>
        </div>
      `
      : "";

    contentEl.innerHTML = `
      <div class="f1pk-wrap">
        <div class="f1pk-header">
          <div>
            <div class="f1pk-kicker">PADDOCK STORE • SEASON ${state.season}</div>
            <h2 class="f1pk-title">Pack Café</h2>
          </div>
          <div class="f1pk-header-right">
            <div class="f1pk-stat-pill"><span>CLUB ROSTER</span><strong>${state.club.length} / ${allCards.length}</strong></div>
            <div class="f1pk-preview-bar">
              <span class="f1pk-preview-lbl">WALKOUT PREVIEW</span>
              <button type="button" class="f1pk-prev-btn" data-wk-prev="rare">Rare</button>
              <button type="button" class="f1pk-prev-btn" data-wk-prev="hero">Hero</button>
              <button type="button" class="f1pk-prev-btn" data-wk-prev="icon">Icon</button>
              <button type="button" class="f1pk-prev-btn is-goat" data-wk-prev="goat">97+ Legend</button>
            </div>
          </div>
        </div>

        ${freeBanner}

        <div class="f1pk-grid">
          ${PACKS.map((p) => {
            const canBuy = state.coins >= p.price;
            return `
            <div class="f1pk-card tier-${p.tier}">
              <div class="f1pk-card-top">
                <span class="f1pk-tier-tag">${esc(p.tag)}</span>
                <span class="f1pk-card-cnt">3 DRIVERS • +30 TP</span>
              </div>
              <div class="f1pk-art-box">
                <img src="${p.art}" alt="${esc(p.name)}" class="fut-pack-art" />
              </div>
              <div class="f1pk-card-name">${esc(p.name)}</div>
              <div class="f1pk-odds-list">
                ${p.odds.map((o) => `<div class="f1pk-odd-row"><span>${esc(o.label)}</span><strong>${esc(o.pct)}</strong></div>`).join("")}
              </div>
              <button type="button" class="f1pk-buy-btn ${canBuy ? "" : "disabled"}" data-buy-pack="${p.id}" ${canBuy ? "" : "disabled"}>
                <span>OPEN PACK</span>
                <span class="f1pk-price">${p.price.toLocaleString()} COINS</span>
              </button>
            </div>
          `;
          }).join("")}
        </div>
      </div>
    `;

    const freeBtn = document.getElementById("fut-claim-free");
    if (freeBtn) freeBtn.addEventListener("click", () => openPackWalkout("bronze", true));

    contentEl.querySelectorAll("[data-wk-prev]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const kind = btn.dataset.wkPrev;
        const icons = allCards.filter((c) => c.tier === "icon");
        const goats = icons.filter((c) => c.baseOvr >= 97);
        const heroes = allCards.filter((c) => c.tier === "hero");
        const rares = allCards.filter((c) => c.tier === "rare");
        const silvers = allCards.filter((c) => c.tier === "silver");
        const bronzes = allCards.filter((c) => c.tier === "bronze");
        const pick = (arr) => arr[Math.floor(Math.random() * arr.length)] || allCards[0];

        if (kind === "goat") {
          const star = pick(goats.length ? goats : icons);
          openWalkoutTheater(PACKS[3], [star, pick(heroes), pick(rares)], 0, true);
        } else if (kind === "icon") {
          const nonGoatIcons = icons.filter((c) => c.baseOvr < 97);
          openWalkoutTheater(PACKS[3], [pick(nonGoatIcons.length ? nonGoatIcons : icons), pick(rares), pick(silvers)], 0, true);
        } else if (kind === "hero") {
          openWalkoutTheater(PACKS[2], [pick(heroes), pick(silvers), pick(bronzes)], 0, true);
        } else {
          openWalkoutTheater(PACKS[2], [pick(rares), pick(silvers), pick(bronzes)], 0, true);
        }
      });
    });

    contentEl.querySelectorAll("[data-buy-pack]").forEach((btn) => {
      btn.addEventListener("click", () => openPackWalkout(btn.dataset.buyPack, false));
    });
  }

  // =========================================================
  // TAB 3: TRANSFER MARKET
  // =========================================================
  let marketQuery = "";
  let marketTier = "";
  let marketSort = "ovr_desc";
  let marketHideOwned = false;
  let marketLimit = 48;

  function getFilteredMarketCards() {
    const q = norm(marketQuery);
    const ownedSet = marketHideOwned ? new Set(state.club) : null;
    const filtered = allCards.filter((c) => {
      if (marketTier && c.tier !== marketTier) return false;
      if (ownedSet && ownedSet.has(c.id)) return false;
      if (q && !c.searchKey.includes(q)) return false;
      return true;
    });
    if (marketSort === "ovr_asc") filtered.sort((a, b) => a.baseOvr - b.baseOvr || a.n.localeCompare(b.n));
    else if (marketSort === "price_asc") filtered.sort((a, b) => a.marketPrice - b.marketPrice || b.baseOvr - a.baseOvr);
    else if (marketSort === "price_desc") filtered.sort((a, b) => b.marketPrice - a.marketPrice || b.baseOvr - a.baseOvr);
    else if (marketSort === "name") filtered.sort((a, b) => a.n.localeCompare(b.n));
    else filtered.sort((a, b) => b.baseOvr - a.baseOvr || b.w - a.w || a.n.localeCompare(b.n));
    return filtered;
  }

  function renderMarketGridInto(gridEl, footerEl) {
    if (!gridEl) return;
    const list = getFilteredMarketCards();
    const shown = list.slice(0, marketLimit);
    if (!shown.length) {
      gridEl.innerHTML = `<div class="fut-empty-state">No drivers match your filter.</div>`;
    } else {
      gridEl.innerHTML = shown.map((c) => renderCardHtml(c, { buyPrice: c.marketPrice })).join("");
    }
    bindBuyButtons(gridEl);
    bindHoloTilt(gridEl);
    if (footerEl) {
      const rem = list.length - shown.length;
      footerEl.innerHTML = `
        <span>Showing <strong>${shown.length}</strong> of <strong>${list.length}</strong> drivers (${allCards.length} total)</span>
        ${rem > 0 ? `<div style="display:flex;gap:6px;">
          <button type="button" class="ctrl-btn" id="mkt-load-more">Load +48 (${rem} left)</button>
          <button type="button" class="ctrl-btn" id="mkt-show-all">Show All (${list.length})</button>
        </div>` : ""}
      `;
      const moreBtn = document.getElementById("mkt-load-more");
      if (moreBtn) moreBtn.addEventListener("click", () => { marketLimit += 48; renderMarketGridInto(gridEl, footerEl); });
      const allBtn = document.getElementById("mkt-show-all");
      if (allBtn) allBtn.addEventListener("click", () => { marketLimit = list.length; renderMarketGridInto(gridEl, footerEl); });
    }
  }

  function openTransferSigningModal(id, price) {
    const c = cardById.get(id);
    if (!c || state.coins < price || state.club.includes(id)) return;
    clearWalkoutTimers();
    const afterCoins = activeProfile === "dev" ? 9999999 : state.coins - price;

    packModal.classList.remove("hidden");
    walkoutCard.classList.add("signing-mode");
    walkoutCard.style.borderColor = c.color || "#4ea8de";
    walkoutCard.innerHTML = `
      <div class="fut-sign-card" style="width:100%;border:none;padding:22px;">
        <h2 class="modal-title">✍️ Transfer Negotiation</h2>
        <div style="width:220px;">${renderCardHtml(c)}</div>
        <div class="sign-meta-box">
          <span>Transfer Fee: <strong style="color:var(--draw-color);">${price.toLocaleString()} 🪙</strong></span>
          <span>After: <strong>${activeProfile === "dev" ? "∞" : afterCoins.toLocaleString()} 🪙</strong></span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;width:100%;">
          <button type="button" class="ctrl-btn primary" data-confirm-slot="club">Sign to Club</button>
          <button type="button" class="ctrl-btn" data-confirm-slot="d1">Sign as D1</button>
          <button type="button" class="ctrl-btn" data-confirm-slot="d2">Sign as D2</button>
          <button type="button" class="ctrl-btn danger" id="sign-cancel">Cancel</button>
        </div>
      </div>
    `;

    document.getElementById("sign-cancel").addEventListener("click", () => {
      packModal.classList.add("hidden");
    });

    walkoutCard.querySelectorAll("[data-confirm-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.coins < price || state.club.includes(id)) return;
        const slot = btn.dataset.confirmSlot;
        state.coins -= price;
        state.club.push(id);
        if (slot === "d1") state.d1 = id;
        else if (slot === "d2") state.d2 = id;
        saveState();
        if (slot === "d1" || slot === "d2") syncPreQualiLineup();
        updatePills();
        if (sfx) sfx.win();
        addPoints(15, `Signed ${c.n}!`);

        if (c.tier === "icon" || c.tier === "hero") {
          playTieredSigningSequence(c, slot);
          return;
        }

        if (c.tier === "rare") {
          if (sfx) sfx.drsOpen();
          packModal.classList.add("cinema-fullscreen");
          walkoutCard.classList.remove("signing-mode");
          walkoutCard.classList.add("cinema-mode");
          walkoutCard.innerHTML = `
            <div class="wk-theater" style="--wk-col:#4ea8de;">
              <div class="wk-tunnel-bg revealed"></div>
              <div class="wk-flare-pillar left on"></div>
              <div class="wk-flare-pillar right on"></div>
              <div class="wk-vignette"></div>
              <canvas class="wk-fx-canvas" id="wk-sign-canvas"></canvas>
              <div class="wk-ui-layer" style="justify-content:center;gap:18px;">
                <div class="sign-stamp" style="border-color:#4ea8de;color:#9bc2ff;background:rgba(16,42,69,0.72);">🔵 OFFICIAL FIA SIGNING ANNOUNCED ✓</div>
                <div style="width:255px;" id="sign-rare-card">${renderCardHtml(c, { flip: true })}</div>
                <div class="dir-card-meta" style="color:#fff;font-size:15px;">
                  Welcome to Your F1 Team, <strong>${esc(c.n)}</strong>!${slot !== "club" ? ` Assigned to <strong>${slot.toUpperCase()}</strong>.` : ""}
                </div>
                <button type="button" class="ctrl-btn primary" id="sign-done" style="padding:9px 22px;">Continue →</button>
              </div>
            </div>
          `;
          bindHoloTilt(document.getElementById("sign-rare-card"));
          const fx = startWalkoutCanvas(document.getElementById("wk-sign-canvas"), "#4ea8de", 0.9, "tunnel");
          fx.setWarp(0.4);
          fx.burst(60, 1.05, true);
          document.getElementById("sign-done").addEventListener("click", () => {
            closeCinemaModal();
            render();
          });
          return;
        }

        // Bronze / Silver: understated simple contract stamp
        if (sfx) sfx.correct();
        walkoutCard.innerHTML = `
          <div class="fut-sign-card" style="width:100%;border:none;padding:24px;">
            <div class="sign-stamp">${c.tier.toUpperCase()} CONTRACT SIGNED ✓</div>
            <div style="width:210px;">${renderCardHtml(c)}</div>
            <div class="dir-card-meta" style="color:#fff;">
              Signed <strong>${esc(c.n)}</strong>${slot !== "club" ? ` as <strong>${slot.toUpperCase()}</strong>` : ""}.
            </div>
            <button type="button" class="ctrl-btn primary" id="sign-done">Continue</button>
          </div>
        `;
        document.getElementById("sign-done").addEventListener("click", () => {
          closeCinemaModal();
          render();
        });
      });
    });
  }

  function playTieredSigningSequence(c, slot) {
    clearWalkoutTimers();
    const isGoat = c.baseOvr >= 97;
    const isIcon = c.tier === "icon";
    const hex = isIcon ? "#f5d061" : "#b855ff";
    const modelImg = getWalkoutModelPath(c);
    const span = c.yrs.length ? `${c.yrs[0]}–${c.yrs[c.yrs.length - 1]}` : "";
    const fallback = helmetSvg(c.n, c.color);
    const bannerTxt = isGoat
      ? `👑 ${c.baseOvr} GOAT BLOCKBUSTER SIGNING!`
      : isIcon
      ? `👑 HISTORIC ICON SIGNING (${c.baseOvr} OVR)`
      : `🟣 HERO SIGNING (${c.baseOvr} OVR)`;

    packModal.classList.add("cinema-fullscreen");
    walkoutCard.classList.remove("signing-mode");
    walkoutCard.classList.add("cinema-mode");
    walkoutCard.innerHTML = `
      <div class="wk-theater ${isGoat ? "goat-mode" : ""}" id="wk-sign-theater" style="--wk-col:${hex};">
        <div class="wk-tunnel-bg revealed" id="wk-tunnel-bg"></div>
        <div class="wk-flare-pillar left on"></div>
        <div class="wk-flare-pillar right on"></div>
        <div class="wk-floor-glow"></div>
        <div class="wk-vignette"></div>
        <canvas class="wk-fx-canvas" id="wk-fx-canvas"></canvas>
        <div class="wk-flash-overlay" id="wk-flash"></div>
        <div class="wk-ui-layer">
          <div style="width:100%;max-width:1280px;display:flex;justify-content:space-between;align-items:center;">
            <h2 class="modal-title" style="margin:0;">${bannerTxt}</h2>
            <button type="button" class="ctrl-btn primary" id="sign-done" style="padding:8px 18px;">Continue →</button>
          </div>
          <div class="walkout-stage">
            <div class="wk-f1-streak"></div>
            <div class="wk-hero-stage">
              <div class="wk-holo-backdrop">
                <div class="wk-holo-ovr">${c.baseOvr}</div>
                <div class="wk-holo-name">${esc(c.n.split(" ").pop())}</div>
              </div>
              <div class="wk-hero-left-info">
                <span class="wk-crest-badge">${slot === "club" ? "SIGNED TO CLUB" : `SIGNED AS ${slot.toUpperCase()}`}</span>
                <div class="wk-hero-portrait-card">
                  <img class="wk-hero-portrait-img" src="${esc(c.portrait || fallback)}" alt="${esc(c.n)}" onerror="this.src='${fallback}';" />
                  <div>
                    <div style="font-size:11px;font-weight:800;color:var(--wk-col);text-transform:uppercase;">${flagOf(c.nat)}${esc(c.nat)}</div>
                    <div style="font-size:22px;font-weight:900;color:#fff;">${esc(c.n)}</div>
                    <div style="font-size:12.5px;color:#ccc8d0;">${esc(c.lastTeam)} • ${esc(span)}</div>
                  </div>
                </div>
                <div class="wk-hero-accolades">
                  <div class="wk-acc-pill"><strong>${c.wdc}</strong><span>WDC</span></div>
                  <div class="wk-acc-pill"><strong>${c.w}</strong><span>Wins</span></div>
                  <div class="wk-acc-pill"><strong>${c.p}</strong><span>Podiums</span></div>
                </div>
              </div>
              <div class="wk-hero-pedestal">
                <div class="wk-pedestal-ring"></div>
                <img src="${modelImg}" class="wk-driver-figure-cinema" alt="Signed Driver Model" />
              </div>
              <div class="wk-hero-card-slot" id="sign-spot-card">
                ${renderCardHtml(c, { flip: true })}
              </div>
            </div>
          </div>
          <div class="walkout-tease">${esc(c.n.toUpperCase())} HAS SIGNED FOR YOUR F1 TEAM!</div>
        </div>
      </div>
    `;
    bindHoloTilt(document.getElementById("sign-spot-card"));
    const fx = startWalkoutCanvas(document.getElementById("wk-fx-canvas"), hex, isGoat ? 1.9 : isIcon ? 1.5 : 1.2, "tunnel");
    fx.setWarp(0.55);
    fx.burst(isGoat ? 165 : 100, 1.35, true);
    const fl = document.getElementById("wk-flash");
    if (fl) { fl.classList.add("pop"); setTimeout(() => fl.classList.remove("pop"), 90); }
    const th = document.getElementById("wk-sign-theater");
    if (th) th.classList.add("screen-shake");
    if (sfx) {
      if (isGoat && sfx.goatThunder) sfx.goatThunder();
      else if (sfx.walkoutDrop) sfx.walkoutDrop();
    }

    document.getElementById("sign-done").addEventListener("click", () => {
      closeCinemaModal();
      render();
    });
  }

  function openSellModal(id) {
    if (state.club.length <= 2) return;
    const c = getEffectiveCard(id);
    if (!c) return;
    clearWalkoutTimers();
    packModal.classList.remove("hidden");
    packModal.classList.remove("cinema-fullscreen");
    walkoutCard.classList.remove("cinema-mode");
    walkoutCard.classList.add("signing-mode");
    walkoutCard.style.borderColor = "#f5d061";
    walkoutCard.innerHTML = `
      <div class="fut-sign-card" style="width:100%;border:none;padding:24px;">
        <h2 class="modal-title">💸 Transfer Out — Paddock Auction</h2>
        <div style="width:225px;">${renderCardHtml(c)}</div>
        <div class="sign-meta-box">
          <span>Transfer Fee: <strong style="color:#ffe066;">+${c.sellVal.toLocaleString()} 🪙</strong></span>
          <span>Squad Size: <strong>${state.club.length} → ${state.club.length - 1}</strong></span>
        </div>
        <div style="display:flex;gap:10px;justify-content:center;">
          <button type="button" class="ctrl-btn primary" id="sell-confirm">Confirm Transfer (+${c.sellVal.toLocaleString()} 🪙)</button>
          <button type="button" class="ctrl-btn danger" id="sell-cancel">Cancel</button>
        </div>
      </div>
    `;

    document.getElementById("sell-cancel").addEventListener("click", () => {
      closeCinemaModal();
    });

    document.getElementById("sell-confirm").addEventListener("click", () => {
      if (state.club.length <= 2) return;
      state.club = state.club.filter((x) => x !== id);
      if (state.d1 === id) state.d1 = state.club.find((x) => x !== state.d2) || state.club[0];
      if (state.d2 === id) state.d2 = state.club.find((x) => x !== state.d1) || state.club[0];
      state.coins += c.sellVal;
      saveState();
      syncPreQualiLineup();
      updatePills();

      const buyer = AI_RIVALS[Math.floor(Math.random() * AI_RIVALS.length)];
      packModal.classList.add("cinema-fullscreen");
      walkoutCard.classList.remove("signing-mode");
      walkoutCard.classList.add("cinema-mode");
      walkoutCard.innerHTML = `
        <div class="wk-theater screen-shake" style="--wk-col:#f5d061;">
          <div class="wk-flare-pillar left on"></div>
          <div class="wk-flare-pillar right on"></div>
          <div class="wk-floor-glow"></div>
          <div class="wk-vignette"></div>
          <canvas class="wk-fx-canvas" id="wk-sell-canvas"></canvas>
          <div class="wk-flash-overlay pop" id="sell-flash"></div>
          <div class="wk-ui-layer" style="justify-content:center;">
            <div class="sale-wire-stage">
              <div class="sale-ticker">📡 FIA PADDOCK TRANSFER WIRE • DEAL SEALED</div>
              <div class="sign-stamp sell">SOLD • CONTRACT TRANSFERRED ✓</div>
              <div class="sale-card-dissolve">${renderCardHtml(c)}</div>
              <div class="sale-coin-counter" id="sale-coin-roll">+0 🪙</div>
              <div class="sale-buyer-banner">
                <strong style="color:${buyer.color};">${esc(buyer.team)}</strong> completed the permanent signing of <strong>${esc(c.n)}</strong>!
              </div>
              <button type="button" class="ctrl-btn primary" id="sell-done" style="padding:10px 24px;font-size:14px;">Collect Coins &amp; Return →</button>
            </div>
          </div>
        </div>
      `;

      setTimeout(() => {
        const fl = document.getElementById("sell-flash");
        if (fl) fl.classList.remove("pop");
      }, 90);

      const fx = startWalkoutCanvas(document.getElementById("wk-sell-canvas"), "#f5d061", 1.15, "sale");
      fx.burst(75, 1.15, false);
      fx.spawnCoinShower(125);
      if (sfx && sfx.gavelStamp) sfx.gavelStamp();
      walkoutTimers.push(setTimeout(() => {
        if (sfx && sfx.coinShower) sfx.coinShower();
        fx.spawnCoinShower(75);
      }, 280));

      // Smooth rolling coin counter animation!
      const rollEl = document.getElementById("sale-coin-roll");
      const targetVal = c.sellVal;
      const startTs = performance.now();
      const durMs = 950;
      const stepRoll = (now) => {
        const t = Math.min(1, (now - startTs) / durMs);
        const eased = 1 - Math.pow(1 - t, 3);
        if (rollEl) rollEl.textContent = `+${Math.round(targetVal * eased).toLocaleString()} 🪙`;
        if (t < 1 && document.getElementById("sale-coin-roll")) {
          requestAnimationFrame(stepRoll);
        }
      };
      requestAnimationFrame(stepRoll);

      document.getElementById("sell-done").addEventListener("click", () => {
        closeCinemaModal();
        render();
      });
    });
  }

  function bindBuyButtons(root) {
    root.querySelectorAll("[data-buy-driver]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.buyDriver;
        const price = Number(btn.dataset.buyPrice);
        openTransferSigningModal(id, price);
      });
    });
  }

  function renderMarketTab() {
    const deals = (state.marketDeals || []).map((dl) => {
      const c = cardById.get(dl.id);
      return c ? { c, price: dl.price } : null;
    }).filter(Boolean);

    contentEl.innerHTML = `
      <div class="fut-scroll-pane" style="display:flex;flex-direction:column;gap:12px;">
      <div class="cq-card" style="max-width:100%;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <h3 style="font-size:15px;">🔥 Featured Paddock Deals (Discounted)</h3>
          <button type="button" class="ctrl-btn" id="mkt-refresh" ${state.coins < 150 ? "disabled style='opacity:0.45'" : ""}>Refresh Deals (150 🪙)</button>
        </div>
        <div class="fut-cards-grid" id="mkt-deals">
          ${deals.map(({ c, price }) => renderCardHtml(c, { buyPrice: price })).join("")}
        </div>
      </div>

      <div class="cq-card" style="max-width:100%;">
        <div class="dir-filter-row">
          <input id="mkt-search" type="text" value="${esc(marketQuery)}" placeholder="Search name, code, team, nationality (e.g. Senna, VER, Ferrari)..." />
          <select id="mkt-tier">
            <option value="">All Tiers</option>
            <option value="icon" ${marketTier === "icon" ? "selected" : ""}>ICON (91+)</option>
            <option value="hero" ${marketTier === "hero" ? "selected" : ""}>HERO (84–90)</option>
            <option value="rare" ${marketTier === "rare" ? "selected" : ""}>RARE (75–83)</option>
            <option value="silver" ${marketTier === "silver" ? "selected" : ""}>SILVER (68–74)</option>
            <option value="bronze" ${marketTier === "bronze" ? "selected" : ""}>BRONZE (&lt;68)</option>
          </select>
          <select id="mkt-sort">
            <option value="ovr_desc" ${marketSort === "ovr_desc" ? "selected" : ""}>Sort: Highest OVR</option>
            <option value="ovr_asc" ${marketSort === "ovr_asc" ? "selected" : ""}>Sort: Lowest OVR</option>
            <option value="price_asc" ${marketSort === "price_asc" ? "selected" : ""}>Sort: Cheapest</option>
            <option value="price_desc" ${marketSort === "price_desc" ? "selected" : ""}>Sort: Most Expensive</option>
            <option value="name" ${marketSort === "name" ? "selected" : ""}>Sort: Name A–Z</option>
          </select>
          <label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--text-secondary);white-space:nowrap;cursor:pointer;">
            <input type="checkbox" id="mkt-hide-owned" ${marketHideOwned ? "checked" : ""} /> Hide Owned
          </label>
        </div>
        <div class="fut-cards-grid" id="mkt-grid"></div>
        <div class="fut-catalog-footer" id="mkt-footer"></div>
      </div>
      </div>
    `;

    const refBtn = document.getElementById("mkt-refresh");
    if (refBtn) {
      refBtn.addEventListener("click", () => {
        if (state.coins < 150) return;
        state.coins -= 150;
        state.marketDeals = rollMarketDeals();
        saveState();
        render();
      });
    }
    const mktDeals = document.getElementById("mkt-deals");
    if (mktDeals) bindBuyButtons(mktDeals);

    const mktGrid = document.getElementById("mkt-grid");
    const mktFooter = document.getElementById("mkt-footer");
    renderMarketGridInto(mktGrid, mktFooter);

    const sInp = document.getElementById("mkt-search");
    sInp.addEventListener("input", () => {
      marketQuery = sInp.value;
      marketLimit = 48;
      renderMarketGridInto(mktGrid, mktFooter);
    });
    document.getElementById("mkt-tier").addEventListener("change", (e) => {
      marketTier = e.target.value;
      marketLimit = 48;
      renderMarketGridInto(mktGrid, mktFooter);
    });
    document.getElementById("mkt-sort").addEventListener("change", (e) => {
      marketSort = e.target.value;
      marketLimit = 48;
      renderMarketGridInto(mktGrid, mktFooter);
    });
    document.getElementById("mkt-hide-owned").addEventListener("change", (e) => {
      marketHideOwned = e.target.checked;
      marketLimit = 48;
      renderMarketGridInto(mktGrid, mktFooter);
    });
  }

  // =========================================================
  // TAB 4: LIVING TRAINING CAMP — F1 TELEMETRY PERFORMANCE LAB
  // =========================================================
  let trainingTargetId = null;
  let campQuery = "";
  let campSort = "ovr";
  let campFlashTs = 0;

  function buildHexRadarSvg(stats, tierColor, previewBoost = 0) {
    const keys = [
      ["QUA", stats.qua],
      ["RAC", stats.rac],
      ["TYR", stats.tyr],
      ["WET", stats.wet],
      ["AWN", stats.awn],
      ["ERS", stats.ers],
    ];
    const cx = 112, cy = 108, maxR = 72;
    const pt = (idx, val) => {
      const ang = -Math.PI / 2 + (idx * Math.PI * 2) / 6;
      const r = (Math.max(25, Math.min(99, val)) / 99) * maxR;
      return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
    };
    const rings = [0.35, 0.65, 1].map((f) => {
      const pts = keys.map((_, i) => {
        const ang = -Math.PI / 2 + (i * Math.PI * 2) / 6;
        return `${(cx + Math.cos(ang) * maxR * f).toFixed(1)},${(cy + Math.sin(ang) * maxR * f).toFixed(1)}`;
      });
      return `<polygon points="${pts.join(" ")}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1" />`;
    });
    const spokes = keys.map((_, i) => {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 6;
      return `<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(ang) * maxR).toFixed(1)}" y2="${(cy + Math.sin(ang) * maxR).toFixed(1)}" stroke="rgba(255,255,255,0.1)" stroke-width="1" />`;
    });
    const statPts = keys.map(([, v], i) => pt(i, v).map((n) => n.toFixed(1)).join(",")).join(" ");
    const previewPts = keys.map(([, v], i) => pt(i, Math.min(99, v + Math.max(1, previewBoost))).map((n) => n.toFixed(1)).join(",")).join(" ");
    const labels = keys.map(([k, v], i) => {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 6;
      const lx = cx + Math.cos(ang) * (maxR + 22);
      const ly = cy + Math.sin(ang) * (maxR + 18);
      return `<text x="${lx.toFixed(1)}" y="${(ly - 2).toFixed(1)}" text-anchor="middle" fill="#a8a6b4" font-size="9.5" font-weight="800">${k}</text>
              <text x="${lx.toFixed(1)}" y="${(ly + 10).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="900">${v}</text>`;
    });
    return `<svg class="tc-radar-svg" viewBox="0 0 224 216">
      ${rings.join("")}
      ${spokes.join("")}
      <polygon points="${previewPts}" fill="none" stroke="${tierColor}" stroke-opacity="0.4" stroke-dasharray="4 3" stroke-width="1.5" />
      <polygon points="${statPts}" fill="${tierColor}" fill-opacity="0.28" stroke="${tierColor}" stroke-width="2.5" stroke-linejoin="round" />
      ${keys.map(([, v], i) => { const [x, y] = pt(i, v); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="#fff" stroke="${tierColor}" stroke-width="2" />`; }).join("")}
      ${labels.join("")}
    </svg>`;
  }

  function renderClubTab() {
    let owned = state.club.map((id) => getEffectiveCard(id)).filter(Boolean);
    if (!trainingTargetId || !state.club.includes(trainingTargetId)) {
      trainingTargetId = state.d1 || state.club[0];
    }
    const q = norm(campQuery);
    if (q) owned = owned.filter((c) => c.s.includes(q));
    if (campSort === "sell") owned.sort((a, b) => b.sellVal - a.sellVal);
    else if (campSort === "lineup") {
      owned.sort((a, b) => {
        const aIn = a.id === state.d1 ? 2 : a.id === state.d2 ? 1 : 0;
        const bIn = b.id === state.d1 ? 2 : b.id === state.d2 ? 1 : 0;
        return bIn - aIn || b.ovr - a.ovr;
      });
    } else {
      owned.sort((a, b) => b.ovr - a.ovr);
    }

    const trTarget = trainingTargetId ? getEffectiveCard(trainingTargetId) : null;
    const d1Card = state.d1 ? getEffectiveCard(state.d1) : null;
    const d2Card = state.d2 ? getEffectiveCard(state.d2) : null;
    const tierColMap = { icon: "#f5d061", hero: "#b855ff", rare: "#4ea8de", silver: "#c4cdd4", bronze: "#d48c46" };
    const tcCol = trTarget ? tierColMap[trTarget.tier] || "#38d9c0" : "#38d9c0";
    const isFlash = Date.now() - campFlashTs < 650;

    const CAMP_TRAITS = [
      { name: "Quali Ace", icon: "⏱", desc: "+4 QUA — faster Flying Laps" },
      { name: "Rain Master", icon: "🌧️", desc: "+6 WET — superior wet grip" },
      { name: "Tyre Whisperer", icon: "🛞", desc: "+5 TYR — slower tyre wear" },
      { name: "Overtake King", icon: "⚡", desc: "+5 ERS — stronger passing boost" },
    ];

    let heroLabHtml = "";
    if (trTarget) {
      const modelImg = getWalkoutModelPath(trTarget);
      const fallback = helmetSvg(trTarget.n, trTarget.color);
      const bpm = Math.round(138 + (99 - trTarget.stats.awn) * 0.45);
      const gForce = (4.2 + (trTarget.ovr - 60) * 0.035).toFixed(1);
      const reactMs = Math.max(155, Math.round(245 - (trTarget.stats.qua - 60) * 2.1));
      const seatTag = state.d1 === trTarget.id ? "🟢 ACTIVE SEAT: D1" : state.d2 === trTarget.id ? "🟡 ACTIVE SEAT: D2" : "RESERVE DRIVER";
      const d1Short = d1Card ? d1Card.n.split(" ").pop() : "D1";
      const d2Short = d2Card ? d2Card.n.split(" ").pop() : "D2";

      heroLabHtml = `
        <div class="tc-hero-lab ${isFlash ? "drill-flash" : ""}" style="--tc-col:${tcCol};">
          <div class="tc-driver-bay">
            <div class="tc-scanline"></div>
            <div style="width:100%;display:flex;justify-content:space-between;align-items:center;z-index:4;">
              <span style="font-size:10px;font-weight:900;letter-spacing:0.1em;color:${tcCol};">${seatTag}</span>
              <span style="font-size:12px;font-weight:900;color:#fff;background:rgba(0,0,0,0.55);padding:2px 8px;border-radius:999px;border:1px solid ${tcCol};">${trTarget.ovr} OVR</span>
            </div>
            <div class="tc-model-stage">
              <img class="tc-portrait-pip" src="${esc(trTarget.portrait || fallback)}" alt="${esc(trTarget.n)}" onerror="this.src='${fallback}';" />
              <img class="tc-model-img" src="${modelImg}" alt="${esc(trTarget.n)} 3D Model" />
            </div>
            <div style="text-align:center;z-index:4;">
              <div style="font-size:16px;font-weight:900;color:#fff;">${flagOf(trTarget.nat)}${esc(trTarget.n)}</div>
              <div style="font-size:11px;color:var(--text-secondary);">${esc(trTarget.lastTeam)} • Simulator Boost: <strong style="color:#ffe066;">+${trTarget.boost}/5</strong></div>
            </div>
            <div class="tc-bio-strip">
              <div class="tc-bio-cell"><strong>${bpm}</strong><span>Sim BPM</span></div>
              <div class="tc-bio-cell"><strong>${gForce}G</strong><span>Peak G</span></div>
              <div class="tc-bio-cell"><strong>0.${reactMs}s</strong><span>Reflex</span></div>
            </div>
          </div>

          <div class="tc-radar-col">
            <div style="font-size:11px;font-weight:900;letter-spacing:0.12em;text-transform:uppercase;color:${tcCol};">📡 Live Telemetry Radar</div>
            ${buildHexRadarSvg(trTarget.stats, tcCol, trTarget.boost < 5 ? 1 : 0)}
            <div style="font-size:11px;color:var(--text-secondary);text-align:center;">
              ${trTarget.trait ? `⭐ Active Trait: <strong style="color:#ffe066;">${esc(trTarget.trait)}</strong>` : "No Academy Trait unlocked yet"}
            </div>
          </div>

          <div class="tc-drills-col">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div>
                <h3 style="font-size:16px;margin:0;">🏋️ F1 Driver Performance Lab</h3>
                <small style="color:var(--text-secondary);">Switch driver below or click any Pit-Bay card to upgrade stats &amp; unlock Traits.</small>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                ${d1Card ? `<button type="button" class="rw-mini-btn ${trTarget.id === state.d1 ? "active" : ""}" data-train="${state.d1}">D1: ${esc(d1Short)}</button>` : ""}
                ${d2Card ? `<button type="button" class="rw-mini-btn ${trTarget.id === state.d2 ? "active" : ""}" data-train="${state.d2}">D2: ${esc(d2Short)}</button>` : ""}
                ${trTarget.id !== state.d1 && trTarget.id !== state.d2 ? `<button type="button" class="rw-mini-btn" data-set-d1="${trTarget.id}">Set D1</button><button type="button" class="rw-mini-btn" data-set-d2="${trTarget.id}">Set D2</button>` : ""}
                <button type="button" class="ctrl-btn danger" style="padding:4px 10px;font-size:11.5px;" data-sell="${trTarget.id}" ${state.club.length <= 2 ? "disabled style='opacity:0.4'" : ""}>💸 Sell (+${trTarget.sellVal.toLocaleString()} 🪙)</button>
              </div>
            </div>

            <div class="tc-drill-grid">
              <div class="tc-drill-card">
                <div>
                  <strong style="font-size:13px;">🏎️ Full-Motion Hotlap Sim</strong>
                  <div style="font-size:11px;color:var(--text-secondary);margin-top:2px;">+1 OVR (All 6 telemetry stats +1) • Boost ${trTarget.boost}/5</div>
                </div>
                <button type="button" class="ctrl-btn primary" id="tr-boost-tp" style="padding:6px 10px;font-size:12px;" ${trTarget.boost >= 5 || state.tp < 80 ? "disabled style='opacity:0.45'" : ""}>${trTarget.boost >= 5 ? "MAXED ✓" : "Run Drill (80 TP)"}</button>
              </div>
              <div class="tc-drill-card">
                <div>
                  <strong style="font-size:13px;">💨 Private Track Test Day</strong>
                  <div style="font-size:11px;color:var(--text-secondary);margin-top:2px;">+1 OVR using Team Budget • Boost ${trTarget.boost}/5</div>
                </div>
                <button type="button" class="ctrl-btn" id="tr-boost-coins" style="padding:6px 10px;font-size:12px;" ${trTarget.boost >= 5 || state.coins < 350 ? "disabled style='opacity:0.45'" : ""}>${trTarget.boost >= 5 ? "MAXED ✓" : "Book Track (350 🪙)"}</button>
              </div>
            </div>

            <div class="tc-drill-grid">
              ${CAMP_TRAITS.map(
                (tr) => `
                <div class="tc-drill-card ${trTarget.trait === tr.name ? "trait-owned" : ""}">
                  <div>
                    <strong style="font-size:12.5px;">${tr.icon} ${tr.name}</strong>
                    <div style="font-size:10.5px;color:var(--text-secondary);">${tr.desc}</div>
                  </div>
                  <button type="button" class="rw-mini-btn ${trTarget.trait === tr.name ? "active" : ""}" data-set-trait="${tr.name}" ${state.tp < 120 || trTarget.trait === tr.name ? "disabled" : ""}>
                    ${trTarget.trait === tr.name ? "ACTIVE TRAIT ✓" : "Unlock (120 TP)"}
                  </button>
                </div>
              `
              ).join("")}
            </div>
          </div>
        </div>
      `;
    }

    const renderCampBench = () => {
      const benchEl = document.getElementById("tc-bench-strip");
      if (!benchEl) return;
      let list = state.club.map((id) => getEffectiveCard(id)).filter(Boolean);
      const q2 = norm(campQuery);
      if (q2) list = list.filter((c) => c.searchKey.includes(q2));
      if (campSort === "sell") list.sort((a, b) => b.sellVal - a.sellVal);
      else if (campSort === "lineup") {
        list.sort((a, b) => {
          const aIn = a.id === state.d1 ? 2 : a.id === state.d2 ? 1 : 0;
          const bIn = b.id === state.d1 ? 2 : b.id === state.d2 ? 1 : 0;
          return bIn - aIn || b.ovr - a.ovr;
        });
      } else {
        list.sort((a, b) => b.ovr - a.ovr);
      }

      if (!list.length) {
        benchEl.innerHTML = `<div class="fut-empty-state">No club drivers match "${esc(campQuery)}".</div>`;
        return;
      }

      benchEl.innerHTML = list
        .map((c) => {
          const isSel = trTarget && trTarget.id === c.id;
          const isD1 = state.d1 === c.id;
          const isD2 = state.d2 === c.id;
          const bayCol = tierColMap[c.tier] || "#38d9c0";
          const fb = helmetSvg(c.n, c.color);
          const ledCls = isD1 ? "" : isD2 ? "d2" : "res";
          const ledTxt = isD1 ? "ACTIVE D1" : isD2 ? "ACTIVE D2" : "RESERVE";
          const traitObj = c.trait ? CAMP_TRAITS.find((t) => t.name === c.trait) : null;
          const pipsHtml = [1, 2, 3, 4, 5].map((n) => `<span class="tc-pip ${c.boost >= n ? "on" : ""}"></span>`).join("");
          return `
          <div class="tc-bay-pod ${isSel ? "selected" : ""}" data-select-camp="${c.id}" style="--bay-col:${bayCol};">
            <div class="tc-bay-top">
              <span class="tc-led-status"><span class="tc-led-dot ${ledCls}"></span>${ledTxt}</span>
              <span style="font-size:13px;font-weight:900;color:${bayCol};">${c.ovr} <small style="font-size:9px;opacity:0.8;">${c.tier.toUpperCase()}</small></span>
            </div>
            <div class="tc-bay-main">
              <img class="tc-bay-avatar" src="${esc(c.portrait || fb)}" alt="${esc(c.n)}" onerror="this.src='${fb}';" />
              <div style="min-width:0;flex:1;">
                <div style="font-size:12.5px;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${flagOf(c.nat)}${esc(c.n)}</div>
                <div style="font-size:10.5px;color:#b8b6c4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(c.lastTeam)} • ${c.w}W / ${c.wdc} WDC</div>
              </div>
            </div>
            <div class="tc-mini-stats">
              <div class="tc-ms-cell">
                <div class="tc-ms-head"><span>QUA</span><strong>${c.stats.qua}</strong></div>
                <div class="tc-ms-track"><div class="tc-ms-fill" style="width:${c.stats.qua}%;background:#38d9c0;"></div></div>
              </div>
              <div class="tc-ms-cell">
                <div class="tc-ms-head"><span>RAC</span><strong>${c.stats.rac}</strong></div>
                <div class="tc-ms-track"><div class="tc-ms-fill" style="width:${c.stats.rac}%;background:#ff6b4a;"></div></div>
              </div>
              <div class="tc-ms-cell">
                <div class="tc-ms-head"><span>WET</span><strong>${c.stats.wet}</strong></div>
                <div class="tc-ms-track"><div class="tc-ms-fill" style="width:${c.stats.wet}%;background:#4dabf7;"></div></div>
              </div>
            </div>
            <div class="tc-pip-row">
              <span class="tc-pips" title="Simulator Upgrades +${c.boost}/5"><span style="font-size:9px;font-weight:800;color:#9f9cb0;margin-right:2px;">SIM</span>${pipsHtml}</span>
              <span class="tc-trait-mini ${traitObj ? "" : "none"}">${traitObj ? esc(traitObj.name) : "No Trait"}</span>
            </div>
            <div class="tc-bay-actions">
              <button type="button" class="fut-btn-sm ${isSel ? "active-slot" : ""}" data-train="${c.id}">Train</button>
              <button type="button" class="fut-btn-sm ${isD1 ? "active-slot" : ""}" data-set-d1="${c.id}">D1</button>
              <button type="button" class="fut-btn-sm ${isD2 ? "active-slot" : ""}" data-set-d2="${c.id}">D2</button>
              <button type="button" class="fut-btn-sm" data-sell="${c.id}" ${state.club.length <= 2 ? "disabled style='opacity:0.35'" : ""}>+${c.sellVal}🪙</button>
            </div>
          </div>`;
        })
        .join("");

      bindBenchEvents(benchEl);
    };

    const bindBenchEvents = (root) => {
      root.querySelectorAll("[data-select-camp]").forEach((wrap) => {
        wrap.addEventListener("click", (e) => {
          if (e.target.closest("button")) return;
          trainingTargetId = wrap.dataset.selectCamp;
          if (sfx && sfx.gtHover) sfx.gtHover();
          render();
        });
      });
      root.querySelectorAll("[data-set-d1]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const id = btn.dataset.setD1;
          if (state.d2 === id) state.d2 = state.d1;
          state.d1 = id;
          trainingTargetId = id;
          saveState();
          syncPreQualiLineup();
          render();
        });
      });
      root.querySelectorAll("[data-set-d2]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const id = btn.dataset.setD2;
          if (state.d1 === id) state.d1 = state.d2;
          state.d2 = id;
          trainingTargetId = id;
          saveState();
          syncPreQualiLineup();
          render();
        });
      });
      root.querySelectorAll("[data-train]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          trainingTargetId = btn.dataset.train;
          render();
        });
      });
      root.querySelectorAll("[data-sell]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          openSellModal(btn.dataset.sell);
        });
      });
    };

    contentEl.innerHTML = `
      ${heroLabHtml}
      <div class="cq-card tc-bench-card" style="max-width:100%;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;flex-shrink:0;">
          <div>
            <h3 style="font-size:14px;margin:0;">🏟️ Live Academy Pit-Bay Bench (${state.club.length} Drivers)</h3>
            <small style="color:var(--text-secondary);">Live telemetry bays — click any bay to load driver into the Performance Lab above.</small>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input id="camp-search" type="text" value="${esc(campQuery)}" placeholder="Filter squad..." style="padding:5px 9px;border-radius:8px;border:1px solid rgba(255,255,255,0.16);background:rgba(0,0,0,0.4);color:#fff;font-size:12px;" />
            <select id="camp-sort" style="padding:5px 9px;border-radius:8px;border:1px solid rgba(255,255,255,0.16);background:rgba(16,16,22,0.9);color:#fff;font-size:12px;">
              <option value="ovr" ${campSort === "ovr" ? "selected" : ""}>Sort: Highest OVR</option>
              <option value="lineup" ${campSort === "lineup" ? "selected" : ""}>Sort: Active Lineup</option>
              <option value="sell" ${campSort === "sell" ? "selected" : ""}>Sort: Transfer Value</option>
            </select>
          </div>
        </div>
        <div class="tc-bench-strip" id="tc-bench-strip"></div>
      </div>
    `;

    renderCampBench();

    const cSearch = document.getElementById("camp-search");
    if (cSearch) cSearch.addEventListener("input", () => {
      campQuery = cSearch.value;
      renderCampBench();
    });
    const cSort = document.getElementById("camp-sort");
    if (cSort) cSort.addEventListener("change", () => {
      campSort = cSort.value;
      renderCampBench();
    });

    const bTp = document.getElementById("tr-boost-tp");
    if (bTp) bTp.addEventListener("click", () => {
      if (state.tp < 80 || trTarget.boost >= 5) return;
      state.tp -= 80;
      state.upgrades[trTarget.id] = { ...(state.upgrades[trTarget.id] || {}), boost: trTarget.boost + 1 };
      campFlashTs = Date.now();
      saveState();
      syncPreQualiLineup();
      if (sfx) sfx.win();
      addPoints(10, `${trTarget.n} +1 OVR!`);
      render();
    });

    const bCn = document.getElementById("tr-boost-coins");
    if (bCn) bCn.addEventListener("click", () => {
      if (state.coins < 350 || trTarget.boost >= 5) return;
      state.coins -= 350;
      state.upgrades[trTarget.id] = { ...(state.upgrades[trTarget.id] || {}), boost: trTarget.boost + 1 };
      campFlashTs = Date.now();
      saveState();
      syncPreQualiLineup();
      if (sfx) sfx.win();
      addPoints(10, `${trTarget.n} +1 OVR!`);
      render();
    });

    contentEl.querySelectorAll("[data-set-trait]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.tp < 120) return;
        state.tp -= 120;
        state.upgrades[trTarget.id] = { ...(state.upgrades[trTarget.id] || {}), trait: btn.dataset.setTrait };
        campFlashTs = Date.now();
        saveState();
        syncPreQualiLineup();
        if (sfx) sfx.win();
        render();
      });
    });

    const heroLabEl = contentEl.querySelector(".tc-hero-lab");
    if (heroLabEl) bindBenchEvents(heroLabEl);
  }

  // =========================================================
  // TAB 5: 60FPS F1 PIT WALL SIMULATOR (18/24 LAPS, SC/VSC/RED FLAG,
  //        INTERACTIVE RADIO DECISIONS, ERS, TEAM ORDERS & FULL-GRID DNFS)
  // =========================================================
  const TYRES = {
    S: { name: "Soft", pace: 1.55, wearPerLap: 11.2, wetPenalty: 6.8, color: "#ff3b3b" },
    M: { name: "Medium", pace: 0.85, wearPerLap: 6.8, wetPenalty: 6.2, color: "#f5d061" },
    H: { name: "Hard", pace: 0.22, wearPerLap: 4.3, wetPenalty: 5.6, color: "#e2e2e2" },
    I: { name: "Inter", pace: -0.95, wearPerLap: 5.6, wetPenalty: 0.35, color: "#36c96c" },
    W: { name: "Wet", pace: -1.85, wearPerLap: 4.6, wetPenalty: 0.0, color: "#3a86ff" },
  };

  const STREET_CIRCUITS = new Set(["monaco", "baku", "marinabay", "jeddah", "vegas", "miami", "montreal", "albertpark"]);
  const BASE_LAP_SEC = 10.6; // Breathable Pit Wall pacing: ~10.6s/lap at 1x (~2 min GP), ~2.6s/lap at 4x

  let rw = null;
  let rwRafId = null;
  let rwMinigameRaf = null;
  let rwMinigameTimer = null;
  let rwBroadcastRaf = null;
  let rwBroadcastTimer = null;
  let rwLastFrameTs = 0;
  let rwLastHudTs = 0;
  let seasonScreen = "hub"; // hub | weekend

  const CIRCUIT_HERITAGE = {
    monza: { firstGp: 1950, corners: 11, record: "1:21.046 (Barrichello, 2004)", year: 2019, moment: "Leclerc Holds Off Mercedes for Tifosi Glory", desc: "Under relentless pressure from both Silver Arrows for 53 laps, Charles Leclerc delivered Ferrari's first Monza victory in nine years before a sea of red.", photo: "assets/moments/monza.jpg" },
    silverstone: { firstGp: 1950, corners: 18, record: "1:27.097 (Verstappen, 2020)", year: 2024, moment: "Hamilton's Record Ninth Home Victory", desc: "Through changing British skies at the birthplace of Formula 1, Lewis Hamilton mastered late-race slicks to claim an unprecedented ninth win at Silverstone.", photo: "assets/moments/silverstone.jpg" },
    monaco: { firstGp: 1950, corners: 19, record: "1:12.909 (Hamilton, 2021)", year: 2013, moment: "Armco Precision Through Monte Carlo", desc: "On the unforgiving streets of the Principality, millimeters separate pole glory from the barriers through Swimming Pool, Casino Square, and Rascasse.", photo: "assets/moments/monaco.jpg" },
    spa: { firstGp: 1950, corners: 19, record: "1:44.701 (Perez, 2024)", year: 2000, moment: "Häkkinen's Zonta Split Up Kemmel Straight", desc: "Flat out through Eau Rouge and Raidillon at 300 km/h, Mika Häkkinen split Ricardo Zonta's BAR to outbrake Michael Schumacher into Les Combes.", photo: "assets/moments/spa.jpg" },
    suzuka: { firstGp: 1987, corners: 18, record: "1:30.983 (Hamilton, 2019)", year: 2005, moment: "Räikkönen's Last-Lap Charge From P17", desc: "Around Suzuka's legendary figure-of-eight, Kimi Räikkönen carved through the entire field before sweeping around the outside of Turn 1 on the final lap.", photo: "assets/moments/suzuka.jpg" },
    interlagos: { firstGp: 1973, corners: 15, record: "1:10.540 (Bottas, 2018)", year: 2006, moment: "Massa Wins Home GP in Brazilian Colors", desc: "Wearing green and yellow overalls in São Paulo, Felipe Massa became the first Brazilian since Ayrton Senna to triumph at Interlagos.", photo: "assets/moments/interlagos.jpg" },
    redbullring: { firstGp: 1970, corners: 10, record: "1:05.619 (Sainz, 2020)", year: 2022, moment: "Leclerc Battles Sticking Throttle to Win", desc: "High in the Styrian mountains, Charles Leclerc passed Max Verstappen three times on track and nursed a sticking accelerator home for victory.", photo: "assets/moments/redbullring.jpg" },
    hungaroring: { firstGp: 1986, corners: 14, record: "1:16.627 (Hamilton, 2020)", year: 2003, moment: "Alonso Becomes F1's Youngest Winner", desc: "On a scorching Budapest afternoon, a 22-year-old Fernando Alonso dominated from pole and lapped Michael Schumacher to announce a new era.", photo: "assets/moments/hungaroring.jpg" },
    zandvoort: { firstGp: 1952, corners: 14, record: "1:11.097 (Hamilton, 2021)", year: 1968, moment: "Classic Dunes & Steeply Banked Corners", desc: "Carved into the North Sea coastal dunes, Zandvoort's flowing blind crests and 18-degree Hugenholtz and Luyendyk banking reward total commitment.", photo: "assets/moments/zandvoort.jpg" },
    imola: { firstGp: 1980, corners: 19, record: "1:15.484 (Hamilton, 2020)", year: 1989, moment: "Senna & Prost Ignited Their Greatest Rivalry", desc: "At Tosa corner on the restart of the 1989 San Marino Grand Prix, Ayrton Senna dove past Alain Prost — sparking Formula 1's most famous duel.", photo: "assets/moments/imola.jpg" },
    baku: { firstGp: 2016, corners: 20, record: "1:43.009 (Leclerc, 2019)", year: 2017, moment: "Chaos Along the 2.2 km Caspian Straight", desc: "Threading the 7.6-metre Castle Section before a flat-out slipstream battle to Turn 1, Baku consistently delivers F1's wildest late-race restarts.", photo: "assets/moments/baku.jpg" },
    marinabay: { firstGp: 2008, corners: 19, record: "1:34.486 (Ricciardo, 2024)", year: 2012, moment: "Formula 1's Original Night Spectacle", desc: "Under 1,600 floodlights against the Marina Bay skyline, extreme cockpit heat and relentless 90-degree walls push drivers to their physical limit.", photo: "assets/moments/marinabay.jpg" },
    yasmarina: { firstGp: 2009, corners: 16, record: "1:25.637 (Magnussen, 2024)", year: 2021, moment: "Twilight Finale Beneath Yas Island", desc: "Starting in desert sunset and finishing under floodlights, Yas Marina has hosted some of the most dramatic title deciders in modern F1 history.", photo: "assets/moments/yasmarina.jpg" },
    montreal: { firstGp: 1978, corners: 14, record: "1:13.078 (Bottas, 2019)", year: 2011, moment: "Button's Four-Hour Rain Epic at Wall of Champions", desc: "Six pit stops, a red flag, and last place on lap 40 — yet Jenson Button hunted down Sebastian Vettel on the final lap in Montreal.", photo: "assets/moments/montreal.jpg" },
    cota: { firstGp: 2012, corners: 20, record: "1:36.169 (Leclerc, 2019)", year: 2018, moment: "Räikkönen's Final F1 Victory in Austin", desc: "Climbing 41 metres up into the blind Turn 1 crest before the sweeping Maggotts-inspired esses, COTA produced Kimi Räikkönen's emotional 21st win.", photo: "assets/moments/cota.jpg" },
    mexico: { firstGp: 1963, corners: 17, record: "1:17.774 (Bottas, 2021)", year: 2017, moment: "Thin Air & Roaring Foro Sol Stadium", desc: "At 2,200 metres above sea level, reduced air density slashes downforce and pushes power units to the brink inside a deafening baseball stadium.", photo: "assets/moments/mexico.jpg" },
    vegas: { firstGp: 2023, corners: 17, record: "1:34.876 (Norris, 2024)", year: 2023, moment: "340 km/h Down the Neon Las Vegas Strip", desc: "Cold midnight asphalt and a 1.9 km full-throttle blast past iconic casinos turned the Las Vegas Strip into a high-speed slipstream thriller.", photo: "assets/moments/vegas.jpg" },
    miami: { firstGp: 2022, corners: 19, record: "1:29.708 (Verstappen, 2023)", year: 2024, moment: "Norris Breaks Through for Maiden Victory", desc: "Winding around Hard Rock Stadium with high-speed chicanes and heavy braking zones, Miami delivered Lando Norris's long-awaited first GP win.", photo: "assets/moments/miami.jpg" },
    jeddah: { firstGp: 2021, corners: 27, record: "1:30.734 (Hamilton, 2021)", year: 2021, moment: "F1's Fastest Street Circuit Under Lights", desc: "Twenty-seven blind, wall-lined sweeps along the Red Sea at average speeds over 250 km/h make Jeddah one of the fiercest qualifying tests on earth.", photo: "assets/circuits/jeddah.jpg" },
    lusail: { firstGp: 2021, corners: 16, record: "1:22.384 (Norris, 2024)", year: 2023, moment: "Relentless High-G Floodlit Desert Sweeps", desc: "Built for flowing corner speed, Lusail's triple right-hander punishes front-left tyres and demands razor-sharp pit wall strategy.", photo: "assets/circuits/lusail.jpg" },
    bahrain: { firstGp: 2004, corners: 15, record: "1:31.447 (de la Rosa, 2005)", year: 2014, moment: "Duel in the Desert Under Sakhir Lights", desc: "Abrasive desert tarmac and heavy traction zones out of Turn 1 and Turn 10 set up the iconic wheel-to-wheel Hamilton vs Rosberg battle.", photo: "assets/moments/bahrain.jpg" },
    albertpark: { firstGp: 1996, corners: 14, record: "1:19.813 (Leclerc, 2024)", year: 2009, moment: "Brawn GP's Fairy-Tale Debut 1–2", desc: "Rescued weeks before the season opener, Jenson Button and Rubens Barrichello stunned the paddock with a fairytale 1–2 finish around Albert Park Lake.", photo: "assets/circuits/albertpark.jpg" },
    barcelona: { firstGp: 1991, corners: 14, record: "1:16.330 (Verstappen, 2023)", year: 2016, moment: "Verstappen's Historic First Win at Age 18", desc: "The ultimate aerodynamic benchmark of Formula 1 witnessed 18-year-old Max Verstappen hold off Kimi Räikkönen on his Red Bull debut.", photo: "assets/moments/barcelona.jpg" },
    shanghai: { firstGp: 2004, corners: 16, record: "1:32.238 (Schumacher, 2004)", year: 2006, moment: "Schumacher's 91st & Final GP Triumph", desc: "Featuring the famous tightening snail of Turn 1 and a 1.17 km back straight, Shanghai staged Michael Schumacher's masterclass 91st victory.", photo: "assets/moments/shanghai.jpg" },
    hockenheim: { firstGp: 1970, corners: 17, record: "1:13.780 (Räikkönen, 2004)", year: 2019, moment: "Rain-Soaked Chaos in the Motodrom", desc: "Into the cauldron of the Sachs Kurve stadium section, sudden German downpours turned Hockenheim into an unforgettable survival thriller.", photo: "assets/moments/hockenheim.jpg" },
    nurburgring: { firstGp: 1951, corners: 15, record: "1:28.139 (Verstappen, 2020)", year: 2007, moment: "Eifel Mountain Weather Strikes Without Warning", desc: "Nestled in the unpredictable Eifel forests, a sudden cloudburst at Turn 1 once sent six cars aquaplaning off on the very same lap.", photo: "assets/moments/nurburgring.jpg" },
    sepang: { firstGp: 1999, corners: 15, record: "1:34.080 (Vettel, 2017)", year: 2016, moment: "Tropical Monsoons & High-Speed Sweeps", desc: "Wide overtaking hairpins and blistering equatorial heat made Sepang a legendary proving ground for tyre strategy and power unit reliability.", photo: "assets/moments/sepang.jpg" },
    istanbul: { firstGp: 2005, corners: 14, record: "1:24.770 (Montoya, 2005)", year: 2020, moment: "Hamilton Seals Seventh World Title in the Wet", desc: "Home to the iconic quad-apex Turn 8, slick freshly laid asphalt turned Istanbul Park into an ice rink where Hamilton clinched title number seven.", photo: "assets/moments/istanbul.jpg" },
    portimao: { firstGp: 2020, corners: 15, record: "1:18.750 (Hamilton, 2020)", year: 2020, moment: "Rollercoaster Blind Crests of the Algarve", desc: "Plunging downhill crests and zero-grip opening laps saw Kimi Räikkönen overtake ten cars on Lap 1 around Portugal's dramatic rollercoaster.", photo: "assets/moments/portimao.jpg" },
    mugello: { firstGp: 2020, corners: 15, record: "1:18.833 (Hamilton, 2020)", year: 2020, moment: "Ferrari's 1,000th Grand Prix in Tuscany", desc: "Framed by rolling Tuscan hills, Mugello's non-stop flat-out Arrabbiata sweeps tested necks and bravery in a red-flag-filled thriller.", photo: "assets/moments/mugello.jpg" },
    paulricard: { firstGp: 1971, corners: 15, record: "1:32.740 (Vettel, 2019)", year: 2021, moment: "Two-Stop Undercut Masterclass in Provence", desc: "Down the Mistral Straight into the sweeping Signes right-hander, a bold late second pit stop sealed victory with two laps remaining.", photo: "assets/circuits/paulricard.jpg" },
    kyalami: { firstGp: 1967, corners: 16, record: "1:17.578 (Mansell, 1992)", year: 1992, moment: "Highveld Altitude & Classic Speed", desc: "Set on South Africa's Highveld plateau, Kyalami's fast downhill sweepers and golden-era heritage remain beloved across Formula 1.", photo: "assets/moments/kyalami.jpg" },
  };

  function stopRaceLoop() {
    if (rwRafId) {
      cancelAnimationFrame(rwRafId);
      rwRafId = null;
    }
  }

  function stopMinigameLoop() {
    if (rwMinigameRaf) {
      cancelAnimationFrame(rwMinigameRaf);
      rwMinigameRaf = null;
    }
    if (rwMinigameTimer) {
      clearTimeout(rwMinigameTimer);
      rwMinigameTimer = null;
    }
  }

  function stopBroadcastIntro() {
    if (rwBroadcastRaf) {
      cancelAnimationFrame(rwBroadcastRaf);
      rwBroadcastRaf = null;
    }
    if (rwBroadcastTimer) {
      clearTimeout(rwBroadcastTimer);
      rwBroadcastTimer = null;
    }
  }

  function clearOverlayHost() {
    stopBroadcastIntro();
    const host = document.getElementById("rw-radio-host");
    if (host) host.innerHTML = "";
  }

  function buildTrackLut(svgPath) {
    const tokens = svgPath.replace(/[MLZ]/gi, "").trim().split(/\s+/);
    const raw = [];
    for (const tok of tokens) {
      const parts = tok.split(",").map(Number);
      if (parts.length >= 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        raw.push([parts[0], parts[1]]);
      }
    }
    if (raw.length < 3) {
      return { pts: [[200, 200], [800, 200], [800, 800], [200, 800]], cum: [0, 600, 1200, 1800, 2400], totalLen: 2400, minX: 200, maxX: 800, minY: 200, maxY: 800 };
    }
    const pts = raw.slice();
    const first = pts[0];
    const last = pts[pts.length - 1];
    if (Math.hypot(first[0] - last[0], first[1] - last[1]) > 1) {
      pts.push([first[0], first[1]]);
    }
    const cum = [0];
    let totalLen = 0;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (i > 0) {
        totalLen += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]);
        cum.push(totalLen);
      }
    }
    return { pts, cum, totalLen: Math.max(1, totalLen), minX, maxX, minY, maxY };
  }

  function sampleTrack(lut, frac01) {
    const f = ((frac01 % 1) + 1) % 1;
    const dist = f * lut.totalLen;
    let lo = 0, hi = lut.cum.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (lut.cum[mid] <= dist) lo = mid;
      else hi = mid;
    }
    const segLen = Math.max(0.0001, lut.cum[hi] - lut.cum[lo]);
    const t = (dist - lut.cum[lo]) / segLen;
    const p0 = lut.pts[lo];
    const p1 = lut.pts[hi];
    return [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t];
  }

  function generateWeatherPlan(totalLaps) {
    const roll = Math.random();
    const curve = new Array(totalLaps + 2).fill(0);
    let label = "Clear & Dry";
    let rainStart = -1;
    let rainDur = 0;
    let rainPeak = 0;

    if (roll < 0.36) {
      // Pure dry race
      label = "Dry & Sunny";
    } else if (roll < 0.72) {
      // Mid-race passing shower (classic pit wall dilemma!)
      rainStart = Math.max(4, Math.floor(totalLaps * (0.24 + Math.random() * 0.24)));
      rainDur = Math.min(totalLaps - rainStart - 1, Math.round(5 + Math.random() * 6));
      rainPeak = Math.round(38 + Math.random() * 44); // 38%..82%
      label = rainPeak > 62 ? "Mid-Race Heavy Shower" : "Passing Light Rain";
      for (let l = rainStart; l <= rainStart + rainDur; l++) {
        const progress = (l - rainStart) / Math.max(1, rainDur);
        const bell = Math.sin(progress * Math.PI);
        curve[l] = Math.round(Math.max(18, bell * rainPeak));
      }
    } else if (roll < 0.90) {
      // Late rain ambush
      rainStart = Math.max(6, Math.floor(totalLaps * 0.58));
      rainDur = totalLaps - rainStart + 1;
      rainPeak = Math.round(45 + Math.random() * 40);
      label = "Late Rain Threat";
      for (let l = rainStart; l <= totalLaps + 1; l++) {
        const ramp = Math.min(1, (l - rainStart + 1) / 3);
        curve[l] = Math.round(ramp * rainPeak);
      }
    } else {
      // Wet start, drying track
      rainStart = 1;
      rainDur = Math.floor(totalLaps * (0.35 + Math.random() * 0.2));
      rainPeak = Math.round(52 + Math.random() * 30);
      label = "Wet Start — Drying";
      for (let l = 1; l <= rainDur; l++) {
        const fade = 1 - (l / (rainDur + 2)) * 0.7;
        curve[l] = Math.round(rainPeak * fade);
      }
    }

    // Weather R&D reduces forecast uncertainty
    const weatherLvl = state.rd.weather || 1;
    const noiseAmp = Math.max(3, 18 - weatherLvl * 1.6);
    const forecastCurve = curve.map((v) => Math.max(0, Math.min(100, Math.round(v + (v > 0 ? (Math.random() - 0.5) * noiseAmp : Math.random() < 0.08 ? 8 : 0)))));
    const maxRain = Math.max(...forecastCurve);
    const rainPct = maxRain > 0 ? Math.min(95, Math.max(25, Math.round(maxRain * 1.05))) : Math.round(5 + Math.random() * 14);
    const cloudPct = Math.min(100 - rainPct, Math.round(18 + Math.random() * 28));
    const dryPct = Math.max(0, 100 - rainPct - cloudPct);

    return {
      curve,
      forecastCurve,
      label,
      rainStart,
      rainDur,
      rainPeak,
      dryPct,
      cloudPct,
      rainPct,
    };
  }

  function pushRaceLog(text, type = "info") {
    if (!rw) return;
    rw.logs.unshift({ text, type });
    if (rw.logs.length > 40) rw.logs.length = 40;
    if (type === "fia" || type === "incident" || type === "radio" || type === "pit") {
      rw.toast = { text, ttl: 3.6 };
    }
  }

  function initRaceWeekend() {
    stopRaceLoop();
    stopMinigameLoop();
    clearOverlayHost();
    if (state.raceIdx >= 20) {
      rw = null;
      return;
    }
    const circuit = circuits.find((c) => c.id === state.calendar[state.raceIdx]) || circuits[0];
    const totalLaps = circuit.len >= 5.2 ? 16 : 12;
    const mandatoryStops = TWO_STOP_CIRCUITS.has(circuit.id) ? 2 : 1;
    const weather = generateWeatherPlan(totalLaps);
    const startWet = weather.curve[1] || 0;

    const c1 = getEffectiveCard(state.d1);
    const c2 = getEffectiveCard(state.d2);

    rw = {
      phase: "pre_quali", // pre_quali | quali_live | grid_ready | racing | finished
      circuit,
      totalLaps,
      mandatoryStops,
      isStreet: STREET_CIRCUITS.has(circuit.id),
      hadWetTrack: startWet >= 26,
      weather,
      wetness: startWet,
      flag: "GREEN",
      flagLapsLeft: 0,
      flagSector: 0,
      scLapPos: 0,
      paused: false,
      speedMult: 1, // 0.5, 1, 2, 4
      raceTimeSec: 0,
      leaderLap: 1,
      trackLut: buildTrackLut(circuit.svgPath),
      qualiStrat: "clean", // clean | late | tow
      quali: null,
      startTyreD1: startWet >= 68 ? "W" : startWet >= 28 ? "I" : "S",
      startTyreD2: startWet >= 68 ? "W" : startWet >= 28 ? "I" : "M",
      teamOrder: "free", // shared: free | hold | swap
      toast: null,
      cars: [],
      logs: [],
      pitWindow: null,
      pitQueueModals: [],
      activeRadio: null,
      lastRadioLap: -4,
      triggeredRadios: new Set(),
      fastestLap: { time: Infinity, driver: "", key: "" },
      rainDrops: Array.from({ length: 48 }, () => ({ x: Math.random(), y: Math.random(), len: 8 + Math.random() * 14, spd: 0.7 + Math.random() * 0.7 })),
      shellBuilt: false,
    };

    const chemBonus = computeChemistry().pct * 0.045;
    const aeroBonus = (state.rd.aero - 1) * 0.85;
    const engBonus = (state.rd.engine - 1) * 0.85;
    const chasBonus = (state.rd.chassis - 1) * 0.75;

    const makeCar = (cfg) => ({
      ...cfg,
      gridPos: 1,
      laps: 0,
      completedLaps: 0,
      lapStartTime: 0,
      bestLapTime: Infinity,
      compoundsUsed: new Set([cfg.tyre]),
      stops: 0,
      wear: 0,
      ers: 85,
      pace: "balanced", // save | balanced | push | attack
      ersMode: "auto", // harvest | auto | overtake
      order: "free", // free | hold | defend | swap
      pitQueue: null,
      pitLap: null, // scheduled lap number (pits at end of pitLap; null = next lap)
      inPitTimer: 0,
      damage: "none", // none | wing | pu
      dnf: "",
      incidentTimer: 0,
      penaltyText: "",
      aiCheckLap: 0,
      lastSector: 0,
    });

    rw.cars.push(
      makeCar({
        key: "D1", isPlayer: true, name: c1.n, short: c1.n.split(" ").pop().slice(0, 3).toUpperCase(),
        team: "Your F1 Team", color: "#38d9c0",
        qua: c1.stats.qua + aeroBonus + chemBonus,
        rac: c1.stats.rac + engBonus + chemBonus,
        tyrStat: c1.stats.tyr + chasBonus * 2,
        wetStat: c1.stats.wet,
        awnStat: c1.stats.awn,
        ersStat: c1.stats.ers + (state.rd.ers - 1) * 0.9,
        tyre: rw.startTyreD1,
      })
    );
    rw.cars.push(
      makeCar({
        key: "D2", isPlayer: true, name: c2.n, short: c2.n.split(" ").pop().slice(0, 3).toUpperCase(),
        team: "Your F1 Team", color: "#f5d061",
        qua: c2.stats.qua + aeroBonus + chemBonus,
        rac: c2.stats.rac + engBonus + chemBonus,
        tyrStat: c2.stats.tyr + chasBonus * 2,
        wetStat: c2.stats.wet,
        awnStat: c2.stats.awn,
        ersStat: c2.stats.ers + (state.rd.ers - 1) * 0.9,
        tyre: rw.startTyreD2,
      })
    );

    AI_RIVALS.forEach((ai) => {
      ai.drivers.forEach((dn, idx) => {
        const defT = startWet >= 68 ? "W" : startWet >= 28 ? "I" : idx === 0 ? "S" : "M";
        rw.cars.push(
          makeCar({
            key: dn, isPlayer: false, name: dn, short: dn.split(" ").pop().slice(0, 3).toUpperCase(),
            team: ai.team, color: ai.color,
            qua: ai.rating + (idx === 0 ? 2 : -1),
            rac: ai.rating + (idx === 0 ? 2 : -1),
            tyrStat: ai.rating, wetStat: ai.rating, awnStat: ai.rating, ersStat: ai.rating,
            tyre: defT,
          })
        );
      });
    });
  }

  function finalizeQualifying(skillBonusD1 = 0, skillBonusD2 = 0) {
    if (!rw) return;
    stopRaceLoop();
    stopMinigameLoop();
    clearOverlayHost();
    const strat = rw.qualiStrat || "clean";
    rw.cars.forEach((c) => {
      let stratMod = 0;
      if (c.isPlayer) {
        if (strat === "late") stratMod = Math.random() < 0.16 ? -2.2 : 3.0; // track evolution vs yellow flag risk
        else if (strat === "tow") stratMod = c.key === "D1" ? 4.2 : -1.8; // D2 gives slipstream tow to D1
        else stratMod = 1.0; // clean air consistency
        stratMod += c.key === "D1" ? skillBonusD1 : skillBonusD2;
      }
      c.qualiScore = c.qua + stratMod + (Math.random() - 0.5) * 8.2;
    });
    rw.cars.sort((a, b) => b.qualiScore - a.qualiScore);
    const poleScore = rw.cars[0].qualiScore;
    rw.cars.forEach((c, i) => {
      c.gridPos = i + 1;
      c.qualiGap = i === 0 ? 0 : Math.max(0.03, (poleScore - c.qualiScore) * 0.085);
      c.laps = -0.008 * i;
    });
    rw.phase = "grid_ready";
    rw.quali = null;
    const d1 = rw.cars.find((c) => c.key === "D1");
    const d2 = rw.cars.find((c) => c.key === "D2");
    const gotPole = d1.gridPos === 1 || d2.gridPos === 1;
    pushRaceLog(
      gotPole
        ? `🏆 POLE POSITION! ${d1.gridPos === 1 ? d1.name : d2.name} takes P1! (D1 P${d1.gridPos} • D2 P${d2.gridPos})`
        : `⏱ Qualifying Complete: D1 starts P${d1.gridPos} (+${d1.qualiGap.toFixed(3)}s) • D2 starts P${d2.gridPos} (+${d2.qualiGap.toFixed(3)}s)`,
      gotPole ? "fia" : "info"
    );
    if (sfx) gotPole && sfx.poleFanfare ? sfx.poleFanfare() : sfx.correct();
    if (gotPole) addPoints(20, "F1 Pole Position!");
    renderSeasonTab();
    playPreRaceBroadcast(0);
  }

  function playPreRaceBroadcast(startAct = 0) {
    if (!rw || rw.phase !== "grid_ready") return;
    const host = document.getElementById("rw-radio-host");
    if (!host) return;
    stopBroadcastIntro();

    const c = rw.circuit;
    const CIRCUIT_ORIG_PHOTO = {
      spa: "assets/circuit_aerial_forest.jpg",
      monaco: "assets/circuit_aerial_harbor.jpg",
      marinabay: "assets/circuit_aerial_city_night.jpg",
      yasmarina: "assets/circuit_aerial_desert_night.jpg",
    };
    const circuitPhoto = CIRCUIT_ORIG_PHOTO[c.id] || `assets/circuits/${c.id}.jpg`;
    const h = CIRCUIT_HERITAGE[c.id] || {
      firstGp: 1990,
      corners: 15,
      record: "1:20.000",
      year: 2023,
      moment: `${c.short} Grand Prix Heritage`,
      desc: `A classic test of racecraft, tyre management, and pit wall precision at ${c.name || c.short}.`,
      photo: circuitPhoto,
    };
    const momentPhoto = h.photo || circuitPhoto;
    const sortedGrid = rw.cars.slice().sort((a, b) => a.gridPos - b.gridPos);
    const poleCar = sortedGrid[0];
    const ACT_DURATIONS = [5600, 5200, 6200]; // ms per act
    let curAct = startAct;

    // Preload both photos immediately so Act 2 crossfades instantaneously
    const pre1 = new Image();
    pre1.src = circuitPhoto;
    const pre2 = new Image();
    pre2.src = momentPhoto;

    // Start/Finish line coordinates on the circuit
    const [sfX, sfY] = rw.trackLut ? sampleTrack(rw.trackLut, 0) : [500, 500];

    const closeBroadcast = () => {
      stopBroadcastIntro();
      clearOverlayHost();
    };

    // Mount persistent broadcast shell ONCE so the underlying race never flashes between acts
    host.innerHTML = `
      <div class="f1tv-bc-overlay" id="f1tv-bc-overlay">
        <div class="f1tv-bc-bg" id="f1tv-bc-bg">
          <img id="f1tv-bg-circuit" src="${esc(circuitPhoto)}" alt="${esc(c.short)}" style="opacity:1;" />
          <img id="f1tv-bg-moment" src="${esc(momentPhoto)}" alt="${esc(c.short)} archive" onerror="this.src='${esc(circuitPhoto)}';" style="opacity:0;" />
        </div>
        <div class="f1tv-bc-scrim"></div>
        <div class="f1tv-bc-wipe" id="f1tv-bc-wipe"></div>

        <div class="f1tv-bc-topbar">
          <div class="f1tv-live-bug">
            <span class="f1tv-live-dot"></span>
            <span id="f1tv-bug-label">F1 TV LIVE • CIRCUIT PREVIEW</span>
          </div>
          <div class="f1tv-act-tabs">
            <button type="button" class="f1tv-act-tab" data-bc-act="0">01 Circuit</button>
            <button type="button" class="f1tv-act-tab" data-bc-act="1">02 Heritage</button>
            <button type="button" class="f1tv-act-tab" data-bc-act="2">03 Starting Grid</button>
          </div>
          <button type="button" class="f1tv-skip-btn" id="f1tv-skip-btn">Skip Broadcast →</button>
        </div>

        <div class="f1tv-bc-stage" id="f1tv-bc-stage"></div>

        <div class="f1tv-bc-footer">
          <span id="f1tv-footer-tag" style="font-family:'JetBrains Mono',monospace;font-size:10.5px;color:#8e95a6;white-space:nowrap;">TRACK TELEMETRY FLY-BY</span>
          <div class="f1tv-progress-track"><div class="f1tv-progress-fill" id="f1tv-prog-fill"></div></div>
          <div id="f1tv-footer-cta"></div>
        </div>
      </div>
    `;

    const skipBtn = document.getElementById("f1tv-skip-btn");
    if (skipBtn) skipBtn.addEventListener("click", closeBroadcast);
    host.querySelectorAll("[data-bc-act]").forEach((btn) => {
      btn.addEventListener("click", () => renderAct(Number(btn.dataset.bcAct), true));
    });

    const renderAct = (actIdx, triggerWipe = true) => {
      stopBroadcastIntro();
      if (!rw || rw.phase !== "grid_ready" || !document.getElementById("f1tv-bc-overlay")) {
        closeBroadcast();
        return;
      }
      curAct = actIdx;

      const isAct0 = actIdx === 0;
      const isAct1 = actIdx === 1;
      const isAct2 = actIdx === 2;

      // Crossfade persistent background layers smoothly
      const bgWrap = document.getElementById("f1tv-bc-bg");
      const bgCirc = document.getElementById("f1tv-bg-circuit");
      const bgMom = document.getElementById("f1tv-bg-moment");
      if (bgWrap) bgWrap.classList.toggle("is-moment", isAct1);
      if (bgCirc) bgCirc.style.opacity = isAct1 ? "0" : "1";
      if (bgMom) bgMom.style.opacity = isAct1 ? "1" : "0";

      // Trigger subtle broadcast wipe bar
      const wipeEl = document.getElementById("f1tv-bc-wipe");
      if (wipeEl && triggerWipe) {
        wipeEl.classList.remove("is-wiping");
        void wipeEl.offsetWidth;
        wipeEl.classList.add("is-wiping");
      }

      // Update topbar & footer controls in place
      const bugLabel = document.getElementById("f1tv-bug-label");
      if (bugLabel) {
        bugLabel.textContent = isAct0
          ? "F1 TV LIVE • CIRCUIT TELEMETRY"
          : isAct1
          ? `F1 TV ARCHIVE • ${h.year} HERITAGE`
          : "F1 TV LIVE • OFFICIAL STARTING GRID";
      }
      host.querySelectorAll("[data-bc-act]").forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.bcAct) === actIdx);
      });
      if (skipBtn) skipBtn.textContent = isAct2 ? "Proceed to Grid →" : "Skip Broadcast →";
      const footerTag = document.getElementById("f1tv-footer-tag");
      if (footerTag) {
        footerTag.textContent = isAct0
          ? "3D TRACK TELEMETRY FLY-BY"
          : isAct1
          ? `ARCHIVE ${h.year} • ${c.short.toUpperCase()}`
          : "FORMATION LAP READY";
      }
      const footerCta = document.getElementById("f1tv-footer-cta");
      if (footerCta) {
        footerCta.innerHTML = isAct2
          ? `<button type="button" class="f1-btn-start" id="f1tv-go-grid" style="flex:0 0 auto;padding:8px 18px;font-size:12.5px;">Proceed to Lights Out →</button>`
          : `<button type="button" class="f1tv-skip-btn" id="f1tv-next-act" style="padding:5px 12px;font-size:11px;">Next →</button>`;
        const goGridBtn = document.getElementById("f1tv-go-grid");
        if (goGridBtn) goGridBtn.addEventListener("click", closeBroadcast);
        const nextActBtn = document.getElementById("f1tv-next-act");
        if (nextActBtn) nextActBtn.addEventListener("click", () => renderAct(curAct + 1, true));
      }

      // Build inner stage HTML
      let stageHtml = "";
      if (isAct0) {
        stageHtml = `
          <div class="f1tv-3d-wrap">
            <div class="f1tv-3d-plane">
              <div class="f1tv-3d-grid"></div>
              <svg class="f1tv-3d-svg" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet">
                <defs>
                  <filter id="f1tv-glow" x="-25%" y="-25%" width="150%" height="150%">
                    <feGaussianBlur stdDeviation="8" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <!-- Extruded 3D Depth Shadow & Side Wall -->
                <g transform="translate(0, 22)">
                  <path d="${esc(c.svgPath)}" fill="none" stroke="rgba(0,0,0,0.65)" stroke-width="46" stroke-linecap="round" stroke-linejoin="round" />
                </g>
                <g transform="translate(0, 10)">
                  <path d="${esc(c.svgPath)}" fill="none" stroke="#1e2433" stroke-width="38" stroke-linecap="round" stroke-linejoin="round" />
                </g>
                <!-- Outer Kerb & Asphalt Track Surface -->
                <path d="${esc(c.svgPath)}" fill="none" stroke="rgba(225,6,0,0.45)" stroke-width="36" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="18 22" />
                <path d="${esc(c.svgPath)}" fill="none" stroke="#121620" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" />
                <path d="${esc(c.svgPath)}" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                <!-- Glowing Telemetry Racing Line -->
                <path id="f1tv-3d-trace" d="${esc(c.svgPath)}" fill="none" stroke="#e10600" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" filter="url(#f1tv-glow)" />
                <!-- Start / Finish Gantry Marker -->
                <circle cx="${sfX.toFixed(1)}" cy="${sfY.toFixed(1)}" r="13" fill="#ffffff" stroke="#07080d" stroke-width="4" />
                <!-- Live Telemetry Car Beacon -->
                <circle id="f1tv-3d-halo" cx="${sfX.toFixed(1)}" cy="${sfY.toFixed(1)}" r="26" fill="rgba(225,6,0,0.34)" />
                <circle id="f1tv-3d-dot" cx="${sfX.toFixed(1)}" cy="${sfY.toFixed(1)}" r="10" fill="#ffffff" stroke="#e10600" stroke-width="4" />
              </svg>
            </div>
            <div class="f1tv-sector-chips">
              <div class="f1tv-tel-live">
                <div>
                  <div style="font-size:9px;letter-spacing:0.14em;color:#8890a4;text-transform:uppercase;">LIVE TELEMETRY</div>
                  <div id="f1tv-tel-spd" style="font-family:'JetBrains Mono',monospace;font-size:20px;font-weight:700;color:#fff;">298 <span style="font-size:11px;color:#9ba1b2;">KM/H</span></div>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:9px;letter-spacing:0.14em;color:#8890a4;text-transform:uppercase;">GEAR</div>
                  <div id="f1tv-tel-gear" style="font-family:'JetBrains Mono',monospace;font-size:20px;font-weight:700;color:#e10600;">7</div>
                </div>
              </div>
              <div class="f1tv-sec-chip" id="f1tv-sec-1">SECTOR 1 • HIGH SPEED</div>
              <div class="f1tv-sec-chip" id="f1tv-sec-2">SECTOR 2 • TECHNICAL</div>
              <div class="f1tv-sec-chip" id="f1tv-sec-3">SECTOR 3 • FINAL CHICANE</div>
            </div>
          </div>

          <div class="f1tv-lower-third">
            <div>
              <div class="f1tv-lt-kicker">FORMULA 1 GRAND PRIX • SEASON ${state.season} • ROUND ${state.raceIdx + 1} / 20</div>
              <h2 class="f1tv-lt-title">${c.flag} ${esc(c.name || c.short)}</h2>
              <div class="f1tv-lt-desc">${esc(c.country)} • ${rw.isStreet ? "Street Circuit" : "Permanent Autodrome"} • Forecast: ${esc(rw.weather.label)}</div>
            </div>
            <div class="f1tv-telemetry-strip">
              <div class="f1tv-tel-item"><span class="f1tv-tel-k">Circuit Length</span><span class="f1tv-tel-v">${c.len} km</span></div>
              <div class="f1tv-tel-item"><span class="f1tv-tel-k">Race Distance</span><span class="f1tv-tel-v">${rw.totalLaps} Laps</span></div>
              <div class="f1tv-tel-item"><span class="f1tv-tel-k">Corners</span><span class="f1tv-tel-v">${h.corners}</span></div>
              <div class="f1tv-tel-item"><span class="f1tv-tel-k">First GP</span><span class="f1tv-tel-v">${h.firstGp}</span></div>
            </div>
          </div>
        `;
      } else if (isAct1) {
        stageHtml = `
          <div style="flex:1;"></div>
          <div class="f1tv-lower-third">
            <div>
              <div class="f1tv-lt-kicker">F1 ARCHIVE • ICONIC MOMENT • ${h.year}</div>
              <h2 class="f1tv-lt-title">${esc(h.moment)}</h2>
              <div class="f1tv-lt-desc">${esc(h.desc)}</div>
            </div>
            <div class="f1tv-telemetry-strip">
              <div class="f1tv-tel-item"><span class="f1tv-tel-k">Lap Record</span><span class="f1tv-tel-v" style="font-size:12.5px;">${esc(h.record)}</span></div>
              <div class="f1tv-tel-item"><span class="f1tv-tel-k">Min Pit Stops</span><span class="f1tv-tel-v">${rw.mandatoryStops} Mandatory</span></div>
            </div>
          </div>
        `;
      } else {
        const leftRows = sortedGrid.slice(0, 10);
        const rightRows = sortedGrid.slice(10, 20);
        const renderGridRow = (car, idx) => {
          const delayMs = idx * 45;
          const isD1 = car.key === "D1";
          const isD2 = car.key === "D2";
          const gapStr = car.gridPos === 1 ? "POLE" : `+${(car.qualiGap || 0).toFixed(3)}s`;
          return `
            <div class="f1tv-grid-row ${isD1 ? "is-d1" : ""} ${isD2 ? "is-d2" : ""}" style="animation-delay:${delayMs}ms;">
              <span class="f1-pos-box">${car.gridPos}</span>
              <span class="f1-team-stripe" style="background:${car.color};"></span>
              <span style="font-weight:${car.isPlayer ? "600" : "400"};color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(car.name)}${car.isPlayer ? ` <span style="font-size:10px;color:${car.color};margin-left:4px;">${car.key}</span>` : ""}</span>
              <span class="f1tv-grid-team">${esc(car.team)}</span>
              <span class="f1tv-grid-gap">${gapStr}</span>
            </div>
          `;
        };
        stageHtml = `
          <div class="f1tv-grid-stage">
            <div class="f1tv-grid-header">
              <div>
                <div class="f1tv-lt-kicker">OFFICIAL FIA CLASSIFICATION • ${esc(c.short.toUpperCase())}</div>
                <h2 class="f1tv-lt-title">Starting Grid</h2>
              </div>
              ${
                poleCar
                  ? `<div class="f1tv-pole-callout">
                       <div style="font-size:10px;letter-spacing:0.14em;color:#f5d061;text-transform:uppercase;">Pole Position</div>
                       <div style="font-size:16px;font-weight:600;color:#fff;">${esc(poleCar.name)}</div>
                       <div style="font-size:11px;color:#9ba1b2;">${esc(poleCar.team)}</div>
                     </div>`
                  : ""
              }
            </div>
            <div class="f1tv-grid-cols">
              <div style="display:flex;flex-direction:column;gap:5px;">
                ${leftRows.map((car, i) => renderGridRow(car, i)).join("")}
              </div>
              <div style="display:flex;flex-direction:column;gap:5px;padding-top:12px;">
                ${rightRows.map((car, i) => renderGridRow(car, i + 10)).join("")}
              </div>
            </div>
          </div>
        `;
      }

      const stageEl = document.getElementById("f1tv-bc-stage");
      if (stageEl) {
        stageEl.classList.add("is-entering");
        stageEl.innerHTML = stageHtml;
        requestAnimationFrame(() => {
          stageEl.classList.remove("is-entering");
        });
      }

      // Animate progress bar + 3D circuit telemetry dot, racing line draw, and speed/gear readout
      const dur = ACT_DURATIONS[actIdx] || 5000;
      const startTs = performance.now();
      const tracePath = isAct0 ? document.getElementById("f1tv-3d-trace") : null;
      const dotEl = isAct0 ? document.getElementById("f1tv-3d-dot") : null;
      const haloEl = isAct0 ? document.getElementById("f1tv-3d-halo") : null;
      const spdEl = isAct0 ? document.getElementById("f1tv-tel-spd") : null;
      const gearEl = isAct0 ? document.getElementById("f1tv-tel-gear") : null;
      const sec1 = isAct0 ? document.getElementById("f1tv-sec-1") : null;
      const sec2 = isAct0 ? document.getElementById("f1tv-sec-2") : null;
      const sec3 = isAct0 ? document.getElementById("f1tv-sec-3") : null;
      let pathTotalLen = 0;
      if (tracePath && typeof tracePath.getTotalLength === "function") {
        pathTotalLen = tracePath.getTotalLength();
        tracePath.style.strokeDasharray = `${pathTotalLen}`;
        tracePath.style.strokeDashoffset = `${pathTotalLen}`;
      }

      const tickBroadcast = (now) => {
        const elapsed = now - startTs;
        const pct = Math.min(1, elapsed / dur);
        const progFill = document.getElementById("f1tv-prog-fill");
        if (progFill) progFill.style.width = `${Math.round(pct * 100)}%`;

        if (isAct0 && rw && rw.trackLut) {
          const lapFrac = (pct * 1.25) % 1;
          const drawFrac = Math.min(1, pct * 1.15);
          if (tracePath && pathTotalLen > 0) {
            tracePath.style.strokeDashoffset = `${Math.max(0, pathTotalLen * (1 - drawFrac))}`;
          }
          const [px, py] = sampleTrack(rw.trackLut, lapFrac);
          if (dotEl) {
            dotEl.setAttribute("cx", px.toFixed(1));
            dotEl.setAttribute("cy", py.toFixed(1));
          }
          if (haloEl) {
            haloEl.setAttribute("cx", px.toFixed(1));
            haloEl.setAttribute("cy", py.toFixed(1));
          }
          // Estimate local curvature to drive authentic F1 speed & gear telemetry
          const [pPrevX, pPrevY] = sampleTrack(rw.trackLut, (lapFrac - 0.015 + 1) % 1);
          const [pNextX, pNextY] = sampleTrack(rw.trackLut, (lapFrac + 0.015) % 1);
          const v1x = px - pPrevX, v1y = py - pPrevY;
          const v2x = pNextX - px, v2y = pNextY - py;
          const dotP = v1x * v2x + v1y * v2y;
          const mag = Math.max(0.001, Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y));
          const straightness = Math.max(0, Math.min(1, (dotP / mag + 1) * 0.5));
          const simSpd = Math.round(105 + Math.pow(straightness, 2.2) * 218);
          const simGear = Math.max(2, Math.min(8, Math.round(2 + Math.pow(straightness, 1.8) * 6)));
          if (spdEl) spdEl.innerHTML = `${simSpd} <span style="font-size:11px;color:#9ba1b2;">KM/H</span>`;
          if (gearEl) gearEl.textContent = String(simGear);

          if (sec1) sec1.classList.toggle("lit-1", lapFrac < 0.34);
          if (sec2) sec2.classList.toggle("lit-2", lapFrac >= 0.34 && lapFrac < 0.67);
          if (sec3) sec3.classList.toggle("lit-3", lapFrac >= 0.67);
        }

        if (pct < 1) {
          rwBroadcastRaf = requestAnimationFrame(tickBroadcast);
        } else if (actIdx < 2) {
          renderAct(actIdx + 1, true);
        } else {
          rwBroadcastTimer = setTimeout(() => {
            if (document.getElementById("f1tv-bc-overlay")) closeBroadcast();
          }, 1400);
        }
      };
      rwBroadcastRaf = requestAnimationFrame(tickBroadcast);
    };

    renderAct(startAct, false);
  }

  function lockQualiApex() {
    if (!rw || !rw.quali || rw.quali.apexLocked) return;
    const cur = rw.quali.cursor;
    rw.quali.apexLocked = true;
    const distFromCenter = Math.abs(cur - 50);
    let resCls = "res-slow";
    if (distFromCenter <= 14) {
      rw.quali.apexBonus = 4.6;
      rw.quali.apexLabel = "Perfect Apex (-0.45s)";
      resCls = "res-perfect";
      if (sfx) sfx.drsOpen();
    } else if (distFromCenter <= 28) {
      rw.quali.apexBonus = 2.1;
      rw.quali.apexLabel = "Clean Apex (-0.20s)";
      resCls = "res-good";
      if (sfx) sfx.correct();
    } else {
      rw.quali.apexBonus = -1.2;
      rw.quali.apexLabel = "Wide Over Kerb (+0.12s)";
      resCls = "res-slow";
      if (sfx) sfx.wrong();
    }
    const apexBtn = document.getElementById("rw-quali-apex");
    if (apexBtn) {
      apexBtn.disabled = true;
      apexBtn.textContent = rw.quali.apexLabel;
    }
    const resEl = document.getElementById("rw-quali-result");
    if (resEl) {
      resEl.className = `rw-minigame-result ${resCls}`;
      resEl.textContent = rw.quali.apexLabel;
      resEl.style.display = "block";
    }
  }

  function renderQualiOverlay() {
    const host = document.getElementById("rw-radio-host");
    if (!host || !rw || rw.phase !== "quali_live" || !rw.quali) return;
    const q = rw.quali;
    host.innerHTML = `
      <div class="rw-radio-overlay">
        <div class="rw-radio-card" style="--radio-col:#ffe066;max-width:540px;">
          <div class="rw-radio-head">
            <span class="rw-radio-badge">QUALIFYING FLYING LAP</span>
            <span id="rw-quali-prog-txt" style="font-size:12px;font-weight:800;color:var(--text-secondary);">${Math.min(100, Math.round(q.prog * 100))}% • ${esc(rw.circuit.short)}</span>
          </div>
          <div class="rw-radio-title">Hit the Green DRS / Apex Window</div>
          <div class="rw-minigame-meter">
            <div class="qh-green" style="left:36%;width:28%;"></div>
            <div class="qh-needle" id="rw-quali-needle" style="left:${q.cursor}%;"></div>
          </div>
          <div class="rw-minigame-result" id="rw-quali-result" style="display:${q.apexLocked ? "block" : "none"};">${esc(q.apexLabel)}</div>
          <div class="rw-sector-row">
            <div class="rw-sector-box" id="rw-q-sec-0">SECTOR 1: ...</div>
            <div class="rw-sector-box" id="rw-q-sec-1">SECTOR 2: ...</div>
            <div class="rw-sector-box" id="rw-q-sec-2">SECTOR 3: ...</div>
          </div>
          <div style="display:flex;gap:8px;justify-content:space-between;align-items:center;">
            <button type="button" class="ctrl-btn primary" id="rw-quali-apex" style="flex:1;padding:10px 14px;font-size:14px;" ${q.apexLocked ? "disabled" : ""}>${q.apexLocked ? esc(q.apexLabel) : "Nail Apex / DRS (SPACE)"}</button>
            <button type="button" class="ctrl-btn" id="rw-quali-finish" style="padding:10px 12px;font-size:12px;">Finish Lap</button>
          </div>
        </div>
      </div>
    `;
    updateQualiLiveDOM();
    const apexBtn = document.getElementById("rw-quali-apex");
    if (apexBtn) apexBtn.addEventListener("click", lockQualiApex);
    const finBtn = document.getElementById("rw-quali-finish");
    if (finBtn) finBtn.addEventListener("click", () => {
      if (rw && rw.quali) finalizeQualifying(rw.quali.apexBonus, rw.quali.apexBonus * 0.65);
    });
  }

  function resumeQualiLoop() {
    if (!rw || rw.phase !== "quali_live" || !rw.quali) return;
    renderQualiOverlay();
    stopRaceLoop();
    let lastTs = performance.now();
    const tickQuali = (now) => {
      if (!rw || rw.phase !== "quali_live" || !rw.quali) return;
      const viewFut = document.getElementById("view-fut");
      if (!viewFut || viewFut.classList.contains("hidden") || activeTab !== "season") {
        stopRaceLoop();
        return;
      }
      const dt = Math.min(0.06, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const q = rw.quali;
      q.prog += dt / 6.2;
      if (!q.apexLocked) {
        q.cursor += q.dir * dt * 130;
        if (q.cursor >= 100) { q.cursor = 100; q.dir = -1; }
        else if (q.cursor <= 0) { q.cursor = 0; q.dir = 1; }
      }

      rw.cars.forEach((c) => {
        if (c.isPlayer) c.laps = Math.min(0.99, Math.max(0, q.prog - (c.key === "D2" ? 0.06 : 0)));
        else c.laps = (c.laps + dt * 0.14) % 1;
      });

      const d1 = rw.cars.find((c) => c.key === "D1");
      const rollSec = (baseQua) => {
        const s = baseQua + q.apexBonus * 1.4 + (Math.random() - 0.5) * 14;
        return s >= 91 ? "purple" : s >= 81 ? "green" : "yellow";
      };
      if (q.prog >= 0.33 && !q.sectors[0]) {
        q.sectors[0] = rollSec(d1.qua);
        if (sfx) sfx.light();
        updateQualiLiveDOM();
      }
      if (q.prog >= 0.66 && !q.sectors[1]) {
        q.sectors[1] = rollSec(d1.qua);
        if (sfx) sfx.light();
        updateQualiLiveDOM();
      }
      if (q.prog >= 0.96 && !q.sectors[2]) {
        q.sectors[2] = rollSec(d1.qua);
        if (sfx) sfx.light();
        updateQualiLiveDOM();
      }

      const needle = document.getElementById("rw-quali-needle");
      if (needle) needle.style.left = `${q.cursor}%`;
      const pct = Math.min(100, Math.round(q.prog * 100));
      const progTxt = document.getElementById("rw-quali-prog-txt");
      if (progTxt) progTxt.textContent = `${pct}% • ${rw.circuit.short}`;
      const lapTxt = document.getElementById("rw-lap-text");
      if (lapTxt) lapTxt.textContent = `FLYING LAP ${pct}%`;

      drawRadarCanvas(now);

      if (q.prog >= 1.0) {
        finalizeQualifying(q.apexBonus, q.apexBonus * 0.65);
        return;
      }
      rwRafId = requestAnimationFrame(tickQuali);
    };
    rwRafId = requestAnimationFrame(tickQuali);
  }

  function startInteractiveQualifying() {
    if (!rw || rw.phase !== "pre_quali") return;
    rw.phase = "quali_live";
    rw.quali = {
      prog: 0,
      cursor: 12,
      dir: 1,
      apexLocked: false,
      apexBonus: 0,
      apexLabel: "",
      sectors: [null, null, null],
    };
    rw.cars.forEach((c, i) => {
      c.laps = c.isPlayer ? (c.key === "D1" ? 0 : -0.05) : (i * 0.05) % 1;
    });
    if (sfx) sfx.drsOpen();
    renderSeasonTab();
    resumeQualiLoop();
  }

  function updateQualiLiveDOM() {
    if (!rw || !rw.quali) return;
    rw.quali.sectors.forEach((col, i) => {
      const box = document.getElementById(`rw-q-sec-${i}`);
      if (box && col) {
        box.className = `rw-sector-box sec-${col}`;
        box.textContent = `SECTOR ${i + 1}: ${col === "purple" ? "PURPLE" : col === "green" ? "BEST" : "SOLID"}`;
      }
    });
  }

  function runQualifying() {
    finalizeQualifying(0, 0);
  }

  function startLiveRace() {
    if (!rw || rw.phase !== "grid_ready") return;
    const d1 = rw.cars.find((c) => c.key === "D1");
    const d2 = rw.cars.find((c) => c.key === "D2");
    d1.tyre = rw.startTyreD1;
    d1.compoundsUsed = new Set([rw.startTyreD1]);
    d2.tyre = rw.startTyreD2;
    d2.compoundsUsed = new Set([rw.startTyreD2]);
    rw.phase = "racing";
    rw.shellBuilt = false;
    rw.paused = false;
    rw.activeRadio = null;
    pushRaceLog(`🔴 LIGHTS OUT at ${rw.circuit.short}! ${rw.totalLaps} Laps • Min ${rw.mandatoryStops} Pit${rw.mandatoryStops > 1 ? "s" : ""} & 2 Dry Compounds.`, "fia");
    if (sfx) sfx.lightsOut();
    renderSeasonTab();
    startRaceLoop();
  }

  function getSortedCars() {
    return rw.cars.slice().sort((a, b) => {
      if (a.dnf && !b.dnf) return 1;
      if (!a.dnf && b.dnf) return -1;
      return b.laps - a.laps;
    });
  }

  function estimateRejoinPos(car) {
    if (!rw || car.dnf) return "DNF";
    const pitLossLaps = rw.flag === "SC" ? 0.11 : rw.flag === "VSC" ? 0.15 : Math.max(0.18, 0.26 - (state.rd.pit - 1) * 0.009);
    const projected = car.laps - pitLossLaps;
    let rank = 1;
    for (const other of rw.cars) {
      if (other !== car && !other.dnf && other.laps > projected) rank++;
    }
    return `P${rank}`;
  }

  function openRadioDecision(cfg) {
    if (!rw || rw.activeRadio || rw.phase !== "racing") return;
    if (rw.pitWindow) {
      // Wait if pit stop modal is currently open by queueing? Or keep pit modal first.
      return;
    }
    rw.activeRadio = cfg;
    rw.paused = true;
    rw.lastRadioLap = rw.leaderLap;
    const pBtn = document.getElementById("rw-pause");
    if (pBtn) pBtn.textContent = "▶ Resume";
    if (sfx) {
      if (cfg.sound === "sc" && sfx.safetyCar) sfx.safetyCar();
      else if (cfg.sound === "red" && sfx.redFlag) sfx.redFlag();
      else if (sfx.radioBeep) sfx.radioBeep();
    }
    renderRadioOverlay();
  }

  function closeRadioDecision(keepPaused = false) {
    if (!rw) return;
    rw.activeRadio = null;
    clearOverlayHost();
    if (!keepPaused && rw.pitQueueModals && rw.pitQueueModals.length) {
      maybeOpenNextPitModal();
      return;
    }
    rw.paused = Boolean(keepPaused);
    const pBtn = document.getElementById("rw-pause");
    if (pBtn) pBtn.textContent = rw.paused ? "▶ Resume" : "⏸ Pause";
    syncPitWallButtons();
    updateRaceLiveDOM();
  }

  function resolvePitStopMinigame() {
    if (!rw || !rw.pitWindow || rw.pitWindow.resolved) return;
    const pw = rw.pitWindow;
    pw.resolved = true;
    stopMinigameLoop();

    const cur = pw.cursor;
    const greenWidth = Math.min(44, 28 + (state.rd.pit - 1) * 1.6);
    const greenLeft = (100 - greenWidth) / 2;
    const distFromCenter = Math.abs(cur - 50);
    const target = rw.cars.find((x) => x.key === pw.carKey);

    let resText = "Standard 2.9s Stop";
    let resCls = "res-slow";
    if (distFromCenter <= greenWidth * 0.28 && target && !target.dnf) {
      target.laps += 0.036;
      resText = "Purple 1.9s Stop (-1.8s gained)";
      resCls = "res-perfect";
      pushRaceLog(`⚡ PURPLE 1.9s PIT STOP for ${target.short}! (-1.8s gained)`, "pit");
      if (sfx) sfx.drsOpen();
    } else if (cur >= greenLeft && cur <= greenLeft + greenWidth && target && !target.dnf) {
      target.laps += 0.022;
      resText = "Clean 2.3s Stop (-1.1s gained)";
      resCls = "res-good";
      pushRaceLog(`🔧 Clean 2.3s pit stop for ${target.short}! (-1.1s gained)`, "pit");
      if (sfx) sfx.correct();
    } else {
      pushRaceLog(`🔧 Standard 2.9s pit stop for ${pw.carShort}.`, "pit");
      if (sfx) sfx.light();
    }

    const btn = document.getElementById("rw-nail-pit");
    if (btn) { btn.disabled = true; btn.textContent = resText; }
    const resEl = document.getElementById("rw-pit-result");
    if (resEl) {
      resEl.className = `rw-minigame-result ${resCls}`;
      resEl.textContent = resText;
      resEl.style.display = "block";
    }

    rwMinigameTimer = setTimeout(() => {
      rwMinigameTimer = null;
      if (!rw) return;
      rw.pitWindow = null;
      clearOverlayHost();
      if (rw.pitQueueModals && rw.pitQueueModals.length && rw.phase === "racing") {
        maybeOpenNextPitModal();
        return;
      }
      rw.paused = false;
      const pBtn = document.getElementById("rw-pause");
      if (pBtn) pBtn.textContent = "⏸ Pause";
      syncPitWallButtons();
      updateRaceLiveDOM();
    }, 750);
  }

  function renderPitStopOverlay() {
    const host = document.getElementById("rw-radio-host");
    if (!host || !rw || !rw.pitWindow || rw.phase !== "racing") return;
    const pw = rw.pitWindow;
    const greenWidth = Math.min(44, 28 + (state.rd.pit - 1) * 1.6);
    const greenLeft = (100 - greenWidth) / 2;
    const tyreInfo = TYRES[pw.tyre] || TYRES.M;

    host.innerHTML = `
      <div class="rw-radio-overlay">
        <div class="rw-radio-card" style="--radio-col:#ffd43b;max-width:520px;">
          <div class="rw-radio-head">
            <span class="rw-radio-badge">PIT STOP — ${esc(pw.carKey)}${pw.isDoubleStack ? " (DOUBLE STACK)" : ""}</span>
            <span style="font-size:11.5px;font-weight:800;color:var(--text-secondary);">LAP ${rw.leaderLap}/${rw.totalLaps} • RACE PAUSED</span>
          </div>
          <div class="rw-radio-title">${esc(pw.carName)} — Fitting ${esc(tyreInfo.name)}s (Stop #${pw.stopNum})</div>
          <div class="rw-radio-body">Hit the green release window for a fast stop. Center hits earn a 1.9s Purple Stop.</div>
          <div class="rw-minigame-meter">
            <div class="qh-green" style="left:${greenLeft}%;width:${greenWidth}%;"></div>
            <div class="qh-needle" id="rw-pit-needle" style="left:${pw.cursor}%;"></div>
          </div>
          <div class="rw-minigame-result" id="rw-pit-result" style="display:none;"></div>
          <button type="button" class="ctrl-btn primary" id="rw-nail-pit" style="padding:11px 16px;font-size:14px;">Release Car (SPACE)</button>
        </div>
      </div>
    `;

    const btn = document.getElementById("rw-nail-pit");
    if (btn) btn.addEventListener("click", resolvePitStopMinigame);

    stopMinigameLoop();
    let lastTs = performance.now();
    const tickPit = (now) => {
      if (!rw || !rw.pitWindow || rw.pitWindow.resolved || rw.phase !== "racing") {
        rwMinigameRaf = null;
        return;
      }
      const viewFut = document.getElementById("view-fut");
      if (!viewFut || viewFut.classList.contains("hidden") || activeTab !== "season") {
        rwMinigameRaf = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      pw.cursor += pw.dir * dt * 115;
      if (pw.cursor >= 100) { pw.cursor = 100; pw.dir = -1; }
      else if (pw.cursor <= 0) { pw.cursor = 0; pw.dir = 1; }
      const needle = document.getElementById("rw-pit-needle");
      if (needle) needle.style.left = `${pw.cursor}%`;
      rwMinigameRaf = requestAnimationFrame(tickPit);
    };
    rwMinigameRaf = requestAnimationFrame(tickPit);
  }

  function maybeOpenNextPitModal() {
    if (!rw || rw.phase !== "racing" || rw.activeRadio || rw.pitWindow) return;
    if (!rw.pitQueueModals || !rw.pitQueueModals.length) return;
    rw.pitWindow = rw.pitQueueModals.shift();
    rw.paused = true;
    const pBtn = document.getElementById("rw-pause");
    if (pBtn) pBtn.textContent = "▶ Resume";
    renderPitStopOverlay();
  }

  function renderRadioOverlay() {
    const host = document.getElementById("rw-radio-host");
    if (!host || !rw || !rw.activeRadio) return;
    const r = rw.activeRadio;
    host.innerHTML = `
      <div class="rw-radio-overlay">
        <div class="rw-radio-card" style="--radio-col:${r.color || "#f5d061"};">
          <div class="rw-radio-head">
            <span class="rw-radio-badge">${esc(r.badge || "🎧 PIT WALL RADIO")}</span>
            <div class="rw-radio-waves"><span></span><span></span><span></span><span></span><span></span></div>
            <span style="font-size:11.5px;font-weight:800;color:var(--text-secondary);">LAP ${rw.leaderLap}/${rw.totalLaps} • RACE PAUSED</span>
          </div>
          <div class="rw-radio-title">${esc(r.title)}</div>
          <div class="rw-radio-body">${esc(r.body)}</div>
          <div class="rw-radio-choices">
            ${r.choices
              .map(
                (ch, i) => `
              <button type="button" class="rw-radio-choice-btn" data-radio-choice="${i}">
                <span class="rw-radio-choice-title">${esc(ch.title)}</span>
                <span class="rw-radio-choice-sub">${esc(ch.sub)}</span>
              </button>
            `
              )
              .join("")}
          </div>
        </div>
      </div>
    `;
    host.querySelectorAll("[data-radio-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.radioChoice);
        const choice = r.choices[idx];
        if (choice && typeof choice.action === "function") {
          choice.action();
        }
        if (sfx) sfx.correct();
        closeRadioDecision(Boolean(choice && choice.keepPaused));
      });
    });
  }

  function triggerRedFlagRestart() {
    const d1 = rw.cars.find((x) => x.key === "D1");
    const d2 = rw.cars.find((x) => x.key === "D2");
    const isWet = rw.wetness >= 30;
    const defaultT = rw.wetness >= 68 ? "W" : isWet ? "I" : "S";

    // Bunch all active cars tightly for standing restart
    const active = getSortedCars().filter((c) => !c.dnf);
    const leadLapFloor = Math.floor(Math.max(1, active[0] ? active[0].laps : 1));
    active.forEach((c, i) => {
      c.laps = leadLapFloor - i * 0.007;
      c.inPitTimer = 0;
      c.pitQueue = null;
      c.damage = "none";
      if (!c.isPlayer) {
        c.tyre = defaultT;
        c.compoundsUsed.add(defaultT);
        c.wear = 0;
      }
    });

    openRadioDecision({
      badge: "🚩 RED FLAG — SESSION SUSPENDED",
      color: "#ff4444",
      sound: "red",
      title: "Red Flag! Free Tyre Change Before Standing Restart",
      body: `Major barrier crash forced FIA Race Control to red-flag the GP! All cars return to the pit lane — you get a FREE tyre swap & full car repairs before the standing restart (${rw.totalLaps - leadLapFloor} laps remaining). Live track wetness: ${Math.round(rw.wetness)}%.`,
      choices: [
        {
          title: "🔴 Restart Both on Fresh SOFTS (Max Attack)",
          sub: "Best off-the-line grip & early pace on a dry track",
          action: () => {
            [d1, d2].forEach((c) => { if (c && !c.dnf) { c.tyre = "S"; c.compoundsUsed.add("S"); c.wear = 0; c.stops = Math.max(c.stops, 1); } });
            rw.flag = "GREEN"; rw.flagLapsLeft = 0;
            pushRaceLog("🟢 RED FLAG RESTART! Both cars bolted on fresh Softs!", "fia");
          },
        },
        {
          title: "🟡 Restart Both on Fresh MEDIUMS (Balanced)",
          sub: "Durable dry pace to run long to the chequered flag",
          action: () => {
            [d1, d2].forEach((c) => { if (c && !c.dnf) { c.tyre = "M"; c.compoundsUsed.add("M"); c.wear = 0; c.stops = Math.max(c.stops, 1); } });
            rw.flag = "GREEN"; rw.flagLapsLeft = 0;
            pushRaceLog("🟢 RED FLAG RESTART! Both cars bolted on fresh Mediums!", "fia");
          },
        },
        {
          title: "🟢 Restart Both on INTERMEDIATES (Wet Track)",
          sub: "Choose this if track wetness is above 25% or rain is falling",
          action: () => {
            [d1, d2].forEach((c) => { if (c && !c.dnf) { c.tyre = "I"; c.compoundsUsed.add("I"); c.wear = 0; c.stops = Math.max(c.stops, 1); } });
            rw.flag = "GREEN"; rw.flagLapsLeft = 0;
            pushRaceLog("🟢 RED FLAG RESTART! Both cars switched to Intermediates!", "fia");
          },
        },
      ],
    });
  }

  function triggerFlagIncident(crashedCar, reason, severity) {
    const sector = Math.floor((((crashedCar.laps % 1) + 1) % 1) * 3) + 1;
    crashedCar.dnf = reason;
    crashedCar.incidentTimer = 4.5;
    pushRaceLog(`💥 DNF: ${crashedCar.name} (${crashedCar.team}) OUT — ${reason} in Sector ${sector}!`, "incident");

    if (rw.leaderLap >= rw.totalLaps - 1) return;

    if (severity === "red" && Math.random() < 0.14 && !rw.triggeredRadios.has("redflag")) {
      rw.triggeredRadios.add("redflag");
      rw.flag = "RED";
      rw.flagSector = sector;
      pushRaceLog(`🚩 RED FLAG! Heavy barrier damage in Sector ${sector} — race suspended!`, "fia");
      triggerRedFlagRestart();
      return;
    }

    if (severity === "sc" || (severity === "red" && rw.flag === "GREEN")) {
      rw.flag = "SC";
      rw.flagLapsLeft = 2 + (Math.random() < 0.45 ? 1 : 0);
      rw.flagSector = sector;
      const leader = getSortedCars().find((c) => !c.dnf);
      rw.scLapPos = leader ? leader.laps + 0.045 : 0;
      pushRaceLog(`🚗 SAFETY CAR DEPLOYED (${rw.flagLapsLeft} laps)! Cheap pit-stop window open!`, "fia");
      if (sfx && sfx.safetyCar) sfx.safetyCar();

      const d1 = rw.cars.find((x) => x.key === "D1");
      const d2 = rw.cars.find((x) => x.key === "D2");
      const activePlayer = [d1, d2].filter((c) => c && !c.dnf);
      if (activePlayer.length && rw.leaderLap - rw.lastRadioLap >= 3 && rw.leaderLap < rw.totalLaps - 1) {
        const recT = rw.wetness >= 68 ? "W" : rw.wetness >= 28 ? "I" : rw.totalLaps - rw.leaderLap <= 7 ? "S" : "M";
        const leadP = activePlayer.slice().sort((a, b) => b.laps - a.laps)[0];
        const trailP = activePlayer.length > 1 ? activePlayer.slice().sort((a, b) => b.laps - a.laps)[1] : null;
        openRadioDecision({
          badge: "🚗 SAFETY CAR — PIT WALL STRATEGY",
          color: "#ffd43b",
          sound: "sc",
          title: `Safety Car Deployed! (${crashedCar.short} Crash S${sector})`,
          body: `Pit stop time loss is reduced by ~55% under Safety Car! ${d1 && !d1.dnf ? `D1 (${d1.short}): ${Math.round(100 - d1.wear)}% grip (${d1.tyre}, ${d1.stops} stops)` : "D1 OUT"} • ${d2 && !d2.dnf ? `D2 (${d2.short}): ${Math.round(100 - d2.wear)}% grip (${d2.tyre}, ${d2.stops} stops)` : "D2 OUT"}.`,
          choices: [
            {
              title: `🔧 Box BOTH Cars for ${TYRES[recT].name}s (Cheap Stop)`,
              sub: "Both cars pit this lap — huge undercut, slight 1.5s double-stack delay for trailing car",
              action: () => {
                activePlayer.forEach((c) => { c.pitQueue = recT; c.pitLap = rw.leaderLap; });
                pushRaceLog(`🎧 RADIO: Double-stack call! Both cars boxing for ${TYRES[recT].name}s under SC!`, "radio");
              },
            },
            {
              title: `🔧 Box Lead Car Only (${leadP.short} → ${TYRES[recT].name})`,
              sub: `${trailP ? `${trailP.short} stays out for track position!` : "Take cheap pit window"}`,
              action: () => {
                leadP.pitQueue = recT;
                leadP.pitLap = rw.leaderLap;
                pushRaceLog(`🎧 RADIO: Box ${leadP.short} for ${TYRES[recT].name}s under SC!`, "radio");
              },
            },
            {
              title: "🏁 Stay Out — Gain Track Position!",
              sub: "Keep both cars on track while rivals pit (make sure you still complete mandatory stops!)",
              action: () => {
                pushRaceLog("🎧 RADIO: Stay out, stay out! Holding track position under SC.", "radio");
              },
            },
          ],
        });
      }
    } else if (rw.flag === "GREEN") {
      rw.flag = "VSC";
      rw.flagLapsLeft = 1.6;
      rw.flagSector = sector;
      pushRaceLog(`⚠️ VIRTUAL SAFETY CAR (VSC) in Sector ${sector}! Pit loss reduced ~40%!`, "fia");
      if (sfx && sfx.safetyCar) sfx.safetyCar();
    }
  }

  function checkStrategicRadios(curLap) {
    if (!rw || rw.activeRadio || rw.phase !== "racing") return;
    if (curLap >= rw.totalLaps - 1 || curLap - rw.lastRadioLap < 3) return;
    const d1 = rw.cars.find((x) => x.key === "D1");
    const d2 = rw.cars.find((x) => x.key === "D2");
    const activeP = [d1, d2].filter((c) => c && !c.dnf);
    if (!activeP.length) return;

    // 1. INCOMING RAIN RADAR (2 laps before rain arrives!)
    const rs = rw.weather.rainStart;
    if (rs > 2 && curLap === rs - 2 && !rw.triggeredRadios.has("rain_in")) {
      rw.triggeredRadios.add("rain_in");
      const dur = rw.weather.rainDur;
      const peak = rw.weather.rainPeak;
      const boxLap1 = Math.max(curLap, Math.min(rw.totalLaps - 1, rs - 1));
      const boxLap2 = Math.min(rw.totalLaps - 1, boxLap1 + 1);
      const intensityTxt = peak >= 65 ? "MODERATE-TO-HEAVY RAIN" : "LIGHT PASSING RAIN";
      openRadioDecision({
        badge: "🌧️ WEATHER RADAR ALERT",
        color: "#4ea8de",
        sound: "radio",
        title: `Rain Approaching on Lap ${rs}! (${intensityTxt})`,
        body: `Met Office Radar: Rain arrives on Lap ${rs}, forecast to last ~${dur} laps (Peak wetness ~${Math.max(25, peak - 6)}–${Math.min(95, peak + 6)}%). Schedule exact pit laps right as rain hits, or stay paused to dial your own custom split on the Pit Wall!`,
        choices: [
          {
            title: `📅 Schedule Staggered Inters (D1 End of L${boxLap1} • D2 End of L${boxLap2})`,
            sub: "Zero premature dry-track pit loss & zero double-stack — boxes right as rain hits!",
            action: () => {
              if (d1 && !d1.dnf) { d1.pitQueue = "I"; d1.pitLap = boxLap1; }
              if (d2 && !d2.dnf) { d2.pitQueue = "I"; d2.pitLap = boxLap2; }
              pushRaceLog(`🎧 RADIO: Scheduled staggered Inters — D1 L${boxLap1}, D2 L${boxLap2}!`, "radio");
            },
          },
          {
            title: `🔀 Split Strategy (D1 Inters on L${boxLap1} • D2 Stays on Slicks)`,
            sub: "Hedge your bet — you can change either car's lap or compound anytime on the Pit Wall",
            action: () => {
              if (d1 && !d1.dnf) { d1.pitQueue = "I"; d1.pitLap = boxLap1; }
              if (d2 && !d2.dnf) { d2.pitQueue = null; d2.pitLap = null; }
              pushRaceLog(`🎧 RADIO: Split plan! D1 scheduled L${boxLap1} Inters, D2 staying on slicks.`, "radio");
            },
          },
          {
            title: "🎛️ Open Pit Wall Planner (Stay PAUSED — I'll pick exact laps myself!)",
            sub: "Closes radio while keeping race PAUSED so you freely pick who pits, on which lap, and on what tyres",
            keepPaused: true,
            action: () => {
              pushRaceLog("🎧 PIT WALL: Race paused — set custom D1/D2 pit laps & compounds, then hit Resume!", "radio");
            },
          },
          {
            title: "🎲 Gamble — Stay Out on Slicks (Resume Immediately)",
            sub: "Keep track position if shower stays light — watch live moisture %",
            action: () => {
              pushRaceLog("🎧 RADIO: Staying out on slicks for now — watching moisture radar!", "radio");
            },
          },
        ],
      });
      return;
    }

    // 2. DRYING TRACK CROSSOVER (player on Inters/Wets while track dries <24%)
    const onWetTyres = activeP.some((c) => c.tyre === "I" || c.tyre === "W");
    const nextLapWet = rw.weather.curve[Math.min(rw.totalLaps, curLap + 1)] || 0;
    if (onWetTyres && rw.wetness <= 25 && nextLapWet <= 18 && !rw.triggeredRadios.has("dry_cross")) {
      rw.triggeredRadios.add("dry_cross");
      const nextL = Math.min(rw.totalLaps - 1, curLap + 1);
      openRadioDecision({
        badge: "☀️ DRYING TRACK CROSSOVER",
        color: "#f5d061",
        sound: "radio",
        title: "Dry Racing Line Emerging! Switch Back to Slicks?",
        body: `Track wetness has dropped to ${Math.round(rw.wetness)}% and rain has cleared. Slicks are about to be ~2s/lap faster than Intermediates.`,
        choices: [
          {
            title: `🔴 Staggered Slick Switch (D1 L${curLap} Softs • D2 L${nextL} Mediums)`,
            sub: "Fast undercut for D1, staggered stop for D2 (zero double-stack!)",
            action: () => {
              if (d1 && !d1.dnf) { d1.pitQueue = "S"; d1.pitLap = curLap; }
              if (d2 && !d2.dnf) { d2.pitQueue = "M"; d2.pitLap = nextL; }
              pushRaceLog(`🎧 RADIO: Crossover! D1 boxing L${curLap} (S), D2 boxing L${nextL} (M)!`, "radio");
            },
          },
          {
            title: "🎛️ Keep Race PAUSED — Let Me Plan Custom Pit Laps",
            sub: "Dial your own exact dry-crossover laps & compounds on the Pit Wall",
            keepPaused: true,
            action: () => {
              pushRaceLog("🎧 PIT WALL: Race paused for custom dry-crossover planning!", "radio");
            },
          },
          {
            title: "🟢 Stay Out on Inters for Now",
            sub: "Resume race and box manually when ready",
            action: () => {
              pushRaceLog("🎧 RADIO: Staying on Inters a bit longer.", "radio");
            },
          },
        ],
      });
      return;
    }

    // 3. TEAMMATE BOTTLE-NECK RADIO
    if (d1 && d2 && !d1.dnf && !d2.dnf && !rw.triggeredRadios.has("teammate_battle")) {
      const gap = d1.laps - d2.laps;
      const ahead = gap >= 0 ? d1 : d2;
      const behind = gap >= 0 ? d2 : d1;
      if (Math.abs(gap) > 0.004 && Math.abs(gap) < 0.045 && behind.wear + 12 < ahead.wear) {
        rw.triggeredRadios.add("teammate_battle");
        openRadioDecision({
          badge: `🎧 ${behind.short} TEAM RADIO`,
          color: "#b855ff",
          sound: "radio",
          title: `"I'm much faster than ${ahead.short} on these tyres!"`,
          body: `${behind.name} (${Math.round(100 - behind.wear)}% grip) is stuck right behind ${ahead.name} (${Math.round(100 - ahead.wear)}% grip) and losing ~0.7s/lap in dirty air.`,
          choices: [
            {
              title: `🔁 Team Order: Swap Positions (${ahead.short} lets ${behind.short} pass)`,
              sub: "Clean swap on the next straight — zero time lost battling",
              action: () => {
                ahead.order = "swap";
                pushRaceLog(`🎧 PIT WALL: "${ahead.short}, let ${behind.short} through — different strategies!"`, "radio");
              },
            },
            {
              title: "🏁 Free to Race (Keep it clean!)",
              sub: "No team orders — let your drivers settle it on track",
              action: () => {
                ahead.order = "free"; behind.order = "free";
                pushRaceLog("🎧 PIT WALL: Free to race, keep it clean!", "radio");
              },
            },
            {
              title: "✋ Hold Positions (Save Tyres & Bring Points Home)",
              sub: "Both cars switch to Hold & Balanced to avoid any collision risk",
              action: () => {
                ahead.order = "hold"; behind.order = "hold";
                pushRaceLog("🎧 PIT WALL: Hold positions, bring both cars home safely.", "radio");
              },
            },
          ],
        });
      }
    }
  }

  function executePitStop(car, curLap, isDoubleStack) {
    const newTyre = car.pitQueue;
    car.tyre = newTyre;
    car.compoundsUsed.add(newTyre);
    car.stops += 1;
    car.wear = 0;
    car.pitQueue = null;
    car.pitLap = null;

    let repairPenalty = 0;
    if (car.damage === "wing") {
      car.damage = "none";
      repairPenalty = 0.065;
    } else if (car.damage === "pu") {
      car.damage = "none";
      repairPenalty = 0.05;
    }

    const basePitLoss = rw.flag === "SC" ? 0.11 : rw.flag === "VSC" ? 0.15 : Math.max(0.18, 0.26 - (state.rd.pit - 1) * 0.009);
    const totalLoss = basePitLoss + repairPenalty + (isDoubleStack ? 0.045 : 0);
    car.laps -= totalLoss;
    car.inPitTimer = 2.6;

    if (car.isPlayer) {
      pushRaceLog(
        `🔧 Lap ${curLap}: ${car.short} boxed for ${TYRES[newTyre].name}s (Stop #${car.stops}${isDoubleStack ? " • Double Stack" : ""}${repairPenalty ? " + Repair" : ""})`,
        "pit"
      );
      if (!rw.pitQueueModals) rw.pitQueueModals = [];
      rw.pitQueueModals.push({
        carKey: car.key,
        carName: car.name,
        carShort: car.short,
        tyre: newTyre,
        stopNum: car.stops,
        isDoubleStack,
        cursor: 8,
        dir: 1,
        resolved: false,
      });
      if (sfx) sfx.wheelGun();
      maybeOpenNextPitModal();
    }
  }

  function stepRaceSim(dtRealSec) {
    if (!rw || rw.phase !== "racing" || rw.paused) return;
    const simDt = dtRealSec * rw.speedMult;
    rw.raceTimeSec += simDt;

    // Track wetness smoothly interpolates toward the lap's target wetness curve
    const targetWet = rw.weather.curve[Math.min(rw.totalLaps, rw.leaderLap)] || 0;
    rw.wetness += (targetWet - rw.wetness) * Math.min(1, simDt * 0.28);
    if (rw.wetness >= 26) rw.hadWetTrack = true;

    // Safety Car / VSC / Yellow Flag countdown
    if (rw.flag !== "GREEN" && rw.flag !== "RED") {
      rw.flagLapsLeft -= simDt / BASE_LAP_SEC;
      if (rw.flag === "SC") {
        rw.scLapPos += (simDt / BASE_LAP_SEC) * 0.56;
      }
      if (rw.flagLapsLeft <= 0) {
        const old = rw.flag;
        rw.flag = "GREEN";
        rw.flagLapsLeft = 0;
        if (old === "SC" || old === "VSC") {
          pushRaceLog(`🟢 GREEN FLAG! ${old === "SC" ? "Safety Car in this lap — racing resumed!" : "VSC ending — full pace!"}`, "fia");
          if (sfx) sfx.drsOpen();
        }
      }
    }

    if (rw.toast) {
      rw.toast.ttl -= dtRealSec;
      if (rw.toast.ttl <= 0) rw.toast = null;
    }

    // Check shared teammate swap order between D1 & D2
    const d1 = rw.cars.find((x) => x.key === "D1");
    const d2 = rw.cars.find((x) => x.key === "D2");
    if (d1 && d2 && !d1.dnf && !d2.dnf && (rw.teamOrder === "swap" || d1.order === "swap" || d2.order === "swap")) {
      const gap = d1.laps - d2.laps;
      const ahead = gap >= 0 ? d1 : d2;
      const behind = gap >= 0 ? d2 : d1;
      if (Math.abs(gap) < 0.095) {
        const tmp = ahead.laps;
        ahead.laps = behind.laps - 0.008;
        behind.laps = tmp + 0.004;
        ahead.order = "free";
        behind.order = "free";
        rw.teamOrder = "free";
        pushRaceLog(`🔁 TEAM ORDER EXECUTED: ${ahead.short} yielded cleanly to ${behind.short}!`, "radio");
        if (sfx) sfx.overtake();
      }
    }

    const sortedBefore = getSortedCars();
    const leaderCar = sortedBefore.find((c) => !c.dnf);

    // Track whether a player car already pitted on this exact lap (for double-stack check)
    let playerPittedThisTick = false;

    for (const c of rw.cars) {
      if (c.dnf) {
        if (c.incidentTimer > 0) c.incidentTimer = Math.max(0, c.incidentTimer - dtRealSec);
        continue;
      }
      if (c.inPitTimer > 0) c.inPitTimer = Math.max(0, c.inPitTimer - simDt);
      if (c.incidentTimer > 0) c.incidentTimer = Math.max(0, c.incidentTimer - dtRealSec);

      const tSpec = TYRES[c.tyre];
      const lapFracPerSec = 1 / BASE_LAP_SEC;

      // Simplified, responsive ERS battery: auto-recharges when OFF, huge boost when ON!
      let ersPaceBoost = 0;
      if (c.ersMode === "overtake" && c.ers > 2) {
        c.ers = Math.max(0, c.ers - 26 * lapFracPerSec * simDt);
        ersPaceBoost = 1.25 + (c.ersStat - 75) * 0.015;
      } else {
        const regen = c.pace === "save" ? 18 : 11;
        c.ers = Math.min(100, c.ers + regen * lapFracPerSec * simDt);
        if (c.ersMode === "overtake" && c.ers <= 2) c.ersMode = "auto";
      }

      // Pace & wear modifiers
      const paceMap = {
        save: { speed: -0.62, wear: 0.62, risk: 0.32 },
        balanced: { speed: 0, wear: 1.0, risk: 1.0 },
        push: { speed: 0.85, wear: 1.48, risk: 1.65 },
      };
      const pm = paceMap[c.pace] || paceMap.balanced;
      if (c.isPlayer && rw.teamOrder === "hold") c.order = "hold";
      else if (c.isPlayer && rw.teamOrder === "free") c.order = "free";
      const orderMod = c.order === "hold" ? -0.15 : c.order === "defend" ? 0.08 : 0;

      // Tyre wear (realistic smooth crossover — no 150s dry-inter cliff!)
      const degScale = rw.mandatoryStops >= 2 ? 1.22 : 1.0;
      const dryInterPenaltyWear = rw.wetness < 12 && (c.tyre === "I" || c.tyre === "W") ? 1.45 : 1.0;
      const wearRatePerLap = tSpec.wearPerLap * degScale * pm.wear * dryInterPenaltyWear * (1 - (c.tyrStat - 65) * 0.008);
      c.wear = Math.min(100, c.wear + Math.max(1.8, wearRatePerLap) * lapFracPerSec * simDt);

      // Pace calculation (realistic crossover curves!)
      const wearPen = c.wear > 72 ? (c.wear - 72) * 0.11 : c.wear > 48 ? (c.wear - 48) * 0.022 : 0;
      let weatherPen = 0;
      if (rw.wetness >= 30 && (c.tyre === "S" || c.tyre === "M" || c.tyre === "H")) {
        weatherPen = ((rw.wetness - 22) / 78) * (tSpec.wetPenalty * 0.72);
      } else if (rw.wetness < 20 && (c.tyre === "I" || c.tyre === "W")) {
        const dryFactor = (20 - rw.wetness) / 20;
        weatherPen = (c.tyre === "W" ? 2.8 : 1.35) * dryFactor;
      } else if (rw.wetness >= 72 && c.tyre === "I") {
        weatherPen = 1.2;
      }
      const wetSkill = rw.wetness >= 22 ? (c.wetStat - 78) * 0.032 : 0;
      const dmgPen = c.damage === "wing" ? 0.85 : c.damage === "pu" ? 1.1 : 0;

      let ratingFactor = (c.rac - 78) * 0.0055;
      let perfDelta = (tSpec.pace + pm.speed + ersPaceBoost + orderMod - wearPen - weatherPen + wetSkill - dmgPen) * 0.024;
      let speedMul = Math.max(0.55, 1 + ratingFactor + perfDelta + (Math.random() - 0.5) * 0.016);

      if (rw.flag === "VSC") {
        speedMul = 0.62;
      } else if (rw.flag === "SC") {
        // Under Full Safety Car, cars smoothly bunch up behind the Safety Car!
        const rankIdx = sortedBefore.indexOf(c);
        const targetLap = rw.scLapPos - (rankIdx + 1) * 0.012;
        if (c.laps < targetLap - 0.025) speedMul = 0.78;
        else if (c.laps > targetLap) speedMul = 0.48;
        else speedMul = 0.56;
      }

      c.laps += lapFracPerSec * speedMul * simDt;
      const newLapInt = Math.floor(c.laps);

      // Lap completion logic (compare against completedLaps so pit-stop lap deduction never re-triggers the same lap)
      if (newLapInt > c.completedLaps && newLapInt >= 1) {
        const lapTime = rw.raceTimeSec - c.lapStartTime;
        if (c.completedLaps >= 1 && lapTime > 3.5 && rw.flag === "GREEN") {
          const scaledLapSec = 72 + (lapTime - BASE_LAP_SEC) * 5.2;
          if (scaledLapSec < c.bestLapTime) c.bestLapTime = scaledLapSec;
          if (scaledLapSec < rw.fastestLap.time) {
            rw.fastestLap = { time: scaledLapSec, driver: c.short, key: c.key };
          }
        }
        c.lapStartTime = rw.raceTimeSec;
        c.completedLaps = newLapInt;

        // Execute scheduled pit stop ONLY on the exact chosen pitLap (never early!)
        if (c.pitQueue && newLapInt < rw.totalLaps && (!c.pitLap || newLapInt >= c.pitLap)) {
          const dbl = c.isPlayer && playerPittedThisTick;
          if (c.isPlayer) playerPittedThisTick = true;
          executePitStop(c, newLapInt, dbl);
        }

        // AI pit strategy & ERS decisions
        if (!c.isPlayer && newLapInt < rw.totalLaps - 1) {
          if (rw.wetness >= 36 && (c.tyre === "S" || c.tyre === "M" || c.tyre === "H")) {
            c.pitQueue = rw.wetness >= 70 ? "W" : "I";
          } else if (rw.wetness <= 14 && (c.tyre === "I" || c.tyre === "W")) {
            c.pitQueue = rw.totalLaps - newLapInt <= 7 ? "S" : "M";
          } else if (c.wear >= 68 || (rw.flag === "SC" && c.wear >= 38 && c.stops < rw.mandatoryStops)) {
            c.pitQueue = c.compoundsUsed.has("M") ? (rw.totalLaps - newLapInt <= 7 ? "S" : "H") : "M";
          } else if (newLapInt >= rw.totalLaps - 3 && c.stops < rw.mandatoryStops) {
            c.pitQueue = c.compoundsUsed.has("S") ? "M" : "S";
          }
          c.ersMode = c.ers > 75 && Math.random() < 0.35 ? "overtake" : c.ers < 25 ? "harvest" : "auto";
        }

        // Realistic per-lap Mistake / Damage / DNF checks (scaled to realistic F1 rates: ~1-3 DNFs per GP!)
        if (rw.flag === "GREEN" && newLapInt >= 2 && newLapInt < rw.totalLaps) {
          const wrongWetTyre = rw.wetness >= 40 && (c.tyre === "S" || c.tyre === "M" || c.tyre === "H");
          const awnSafe = Math.max(0.55, 1.35 - (c.awnStat - 60) * 0.018);

          // 1) Mechanical Failure (~0.0024/lap per car => ~0.85 mechanical DNFs per 18-lap GP)
          const mechProb = (c.damage === "pu" ? 0.06 : 0.0022) * (c.isPlayer ? 0.45 : 1.0);
          if (Math.random() < mechProb) {
            const reasons = ["Power Unit Failure", "Hydraulics Leak", "Gearbox Failure", "Brake Failure"];
            const rsn = reasons[Math.floor(Math.random() * reasons.length)];
            triggerFlagIncident(c, rsn, Math.random() < 0.35 ? "vsc" : "sc");
            continue;
          }

          // 2) On-track Crash (~0.0026/lap base, higher on street circuits or slicks in rain)
          const crashBase = (rw.isStreet ? 0.0044 : 0.0023) * pm.risk * awnSafe * (wrongWetTyre ? 3.2 : 1) * (c.wear > 82 ? 2.1 : 1) * (c.isPlayer ? 0.35 : 1.0);
          if (Math.random() < crashBase) {
            const crashes = ["Barrier Crash", "Turn-In Collision", "Heavy Shunt", "Aquaplaning Crash"];
            const rsn = wrongWetTyre ? "Aquaplaning Crash" : crashes[Math.floor(Math.random() * 3)];
            triggerFlagIncident(c, rsn, Math.random() < 0.55 ? "sc" : "red");
            continue;
          }

          // 3) Driver Mistake (lockup / off-track / spin — loses 2-4.5s, NO DNF!)
          const mistakeProb = 0.014 * pm.risk * awnSafe * (wrongWetTyre ? 2.6 : 1) * (c.wear > 72 ? 2.0 : 1);
          if (Math.random() < mistakeProb) {
            const loss = 0.035 + Math.random() * 0.045;
            c.laps -= loss;
            c.wear = Math.min(100, c.wear + 6);
            c.incidentTimer = 2.4;
            const moveTxt = wrongWetTyre ? "aquaplaned off-track" : Math.random() < 0.5 ? "locked up heavily" : "ran wide into gravel";
            pushRaceLog(`⚠️ Lap ${newLapInt + 1}: ${c.short} ${moveTxt}! (-${(loss * 68).toFixed(1)}s)`, c.isPlayer ? "incident" : "info");

            // Rare minor front-wing damage radio for player car
            if (c.isPlayer && c.damage === "none" && Math.random() < 0.28 && !rw.triggeredRadios.has(`dmg_${c.key}`)) {
              rw.triggeredRadios.add(`dmg_${c.key}`);
              c.damage = "wing";
              openRadioDecision({
                badge: `🔧 ${c.short} DAMAGE ALERT`,
                color: "#ff6b35",
                sound: "radio",
                title: `${c.name} Reports Front Wing Endplate Damage!`,
                body: `Telemetry shows downforce loss (~0.9s/lap slower) after that off-track moment. You can pit for a new nose (+6s extra) or manage the car to the flag.`,
                choices: [
                  {
                    title: "🔧 Box This Lap for New Front Wing & Fresh Tyres",
                    sub: "Restores 100% aero pace (+6s nose swap time)",
                    action: () => {
                      c.pitQueue = rw.wetness >= 30 ? "I" : "M";
                      c.pitLap = rw.leaderLap;
                      pushRaceLog(`🎧 RADIO: Box ${c.short} for front wing repair & fresh tyres!`, "radio");
                    },
                  },
                  {
                    title: "🧊 Stay Out & Conserve Pace",
                    sub: "Keep track position, lower tyre wear & bring the car home",
                    action: () => {
                      c.pace = "save";
                      pushRaceLog(`🎧 RADIO: Copy ${c.short}, stay out and manage pace to the flag.`, "radio");
                    },
                  },
                ],
              });
            }
          }
        }
      }
    }

    // Update leader lap & trigger strategic pit-wall radios
    if (leaderCar) {
      const nextLeaderLap = Math.min(rw.totalLaps, Math.max(1, Math.floor(leaderCar.laps) + 1));
      if (nextLeaderLap > rw.leaderLap) {
        rw.leaderLap = nextLeaderLap;
        if (rw.leaderLap <= rw.totalLaps) {
          checkStrategicRadios(rw.leaderLap);
        }
      }
      // Race finish check when leader completes totalLaps (or all player cars DNF)
      const allPlayersDnf = (!d1 || d1.dnf) && (!d2 || d2.dnf);
      if (leaderCar.laps >= rw.totalLaps || allPlayersDnf) {
        finishLiveRace();
        return;
      }
    }
  }

  function drawRadarCanvas(nowTs) {
    const canvas = document.getElementById("rw-radar-canvas");
    if (!canvas || !rw) return;
    // Keep internal canvas resolution synced to displayed box so 2D circuit is never stretched/squashed
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 40 && rect.height > 40) {
      const targetW = Math.round(rect.width);
      const targetH = Math.round(rect.height);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    }
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const lut = rw.trackLut;
    const pad = 26;
    const spanX = Math.max(1, lut.maxX - lut.minX);
    const spanY = Math.max(1, lut.maxY - lut.minY);
    const scale = Math.min((w - pad * 2) / spanX, (h - pad * 2) / spanY);
    const offX = (w - spanX * scale) / 2 - lut.minX * scale;
    const offY = (h - spanY * scale) / 2 - lut.minY * scale;
    const tx = (x) => x * scale + offX;
    const ty = (y) => y * scale + offY;

    // Subtle pit-wall telemetry grid
    ctx.strokeStyle = "rgba(255,255,255,0.035)";
    ctx.lineWidth = 1;
    for (let gx = 40; gx < w; gx += 48) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
    }
    for (let gy = 40; gy < h; gy += 48) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
    }

    // Track ribbon helper
    const strokePath = (strokeStyle, lineWidth, shadowCol = "", shadowBlur = 0) => {
      ctx.save();
      ctx.beginPath();
      lut.pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(tx(x), ty(y)) : ctx.lineTo(tx(x), ty(y))));
      ctx.closePath();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      if (shadowCol) { ctx.shadowColor = shadowCol; ctx.shadowBlur = shadowBlur; }
      ctx.stroke();
      ctx.restore();
    };

    const flagGlow =
      rw.flag === "RED" ? "rgba(255,60,60,0.65)" :
      rw.flag === "SC" || rw.flag === "VSC" ? "rgba(255,212,59,0.55)" :
      rw.wetness >= 28 ? "rgba(58,134,255,0.45)" : "rgba(255,255,255,0.12)";

    strokePath("rgba(255,255,255,0.16)", 18, flagGlow, 16);
    strokePath(rw.wetness >= 28 ? "#222c3c" : "#252329", 13);
    strokePath(
      rw.flag === "SC" || rw.flag === "VSC" ? "rgba(255,212,59,0.85)" :
      rw.flag === "RED" ? "rgba(255,80,80,0.9)" :
      rw.wetness >= 28 ? "rgba(102,190,255,0.55)" : "rgba(255,255,255,0.34)",
      2.2
    );

    // Checkered Start/Finish marker
    const [sx, sy] = sampleTrack(lut, 0);
    ctx.save();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(tx(sx) - 5, ty(sy) - 5, 10, 10);
    ctx.fillStyle = "#111";
    ctx.fillRect(tx(sx) - 5, ty(sy) - 5, 5, 5);
    ctx.fillRect(tx(sx), ty(sy), 5, 5);
    ctx.restore();

    // Draw all 20 cars (AI first, then Player D1/D2 on top so they're always crystal clear!)
    const sorted = getSortedCars();
    const p1 = sorted.find((c) => !c.dnf);

    const drawCarDot = (car) => {
      const [rx, ry] = sampleTrack(lut, car.laps);
      const px = tx(rx);
      const py = ty(ry);
      if (car.dnf) {
        ctx.save();
        ctx.globalAlpha = 0.55;
        ctx.strokeStyle = "#ff4d4d";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px - 4, py - 4); ctx.lineTo(px + 4, py + 4);
        ctx.moveTo(px + 4, py - 4); ctx.lineTo(px - 4, py + 4);
        ctx.stroke();
        ctx.restore();
        return;
      }

      if (car.isPlayer) {
        const isErs = car.ersMode === "overtake" && car.ers > 2 && rw.phase === "racing";
        const pulse = (isErs ? 14 : 11) + Math.sin(nowTs * (isErs ? 0.016 : 0.008)) * 2.8;
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, pulse, 0, Math.PI * 2);
        ctx.strokeStyle = isErs ? "#00e5ff" : car.color;
        ctx.lineWidth = isErs ? 3 : 2;
        ctx.globalAlpha = isErs ? 0.9 : 0.65;
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, 7, 0, Math.PI * 2);
        ctx.fillStyle = car.color;
        ctx.shadowColor = car.color;
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();

        // Crisp 3-letter pill tag right above player car
        ctx.shadowBlur = 0;
        ctx.font = "900 10px Inter, sans-serif";
        const tag = `${car.key}:${car.short}`;
        const tw = ctx.measureText(tag).width + 10;
        ctx.fillStyle = "rgba(10,12,18,0.88)";
        ctx.strokeStyle = car.color;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(px - tw / 2, py - 24, tw, 15, 4) : ctx.rect(px - tw / 2, py - 24, tw, 15);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.fillText(tag, px, py - 13);
        ctx.restore();
      } else {
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, car === p1 ? 6 : 4.6, 0, Math.PI * 2);
        ctx.fillStyle = car.color;
        ctx.fill();
        ctx.lineWidth = car === p1 ? 2 : 1;
        ctx.strokeStyle = car === p1 ? "#ffe066" : "rgba(0,0,0,0.8)";
        ctx.stroke();
        if (car === p1) {
          ctx.font = "800 9.5px Inter, sans-serif";
          ctx.fillStyle = "#ffe066";
          ctx.textAlign = "center";
          ctx.fillText("P1 " + car.short, px, py - 10);
        }
        ctx.restore();
      }

      if (car.incidentTimer > 0) {
        ctx.save();
        ctx.font = "900 13px sans-serif";
        ctx.fillStyle = "#ffd43b";
        ctx.textAlign = "center";
        ctx.fillText("⚠", px, py + 4);
        ctx.restore();
      }
    };

    rw.cars.filter((c) => !c.isPlayer).forEach(drawCarDot);
    rw.cars.filter((c) => c.isPlayer).forEach(drawCarDot);

    // Physical Flashing Safety Car on track!
    if (rw.flag === "SC") {
      const [scx, scy] = sampleTrack(lut, rw.scLapPos);
      const spx = tx(scx);
      const spy = ty(scy);
      const flash = Math.floor(nowTs / 180) % 2 === 0;
      ctx.save();
      ctx.beginPath();
      ctx.arc(spx, spy, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = flash ? "#ffd43b" : "#ff922b";
      ctx.shadowColor = "#ffd43b";
      ctx.shadowBlur = 16;
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.font = "900 9px Inter, sans-serif";
      ctx.fillStyle = "#000";
      ctx.textAlign = "center";
      ctx.fillText("SC", spx, spy + 3);
      ctx.restore();
    }

    // Animated diagonal rain streaks when wet!
    if (rw.wetness >= 18) {
      const rainAlpha = Math.min(0.65, (rw.wetness - 12) / 110);
      ctx.save();
      ctx.strokeStyle = `rgba(145, 205, 255, ${rainAlpha.toFixed(2)})`;
      ctx.lineWidth = 1.25;
      for (const drop of rw.rainDrops) {
        if (!rw.paused) {
          drop.y += drop.spd * 0.025;
          drop.x -= drop.spd * 0.008;
          if (drop.y > 1) { drop.y = -0.05; drop.x = Math.random(); }
          if (drop.x < 0) drop.x = 1;
        }
        const dx = drop.x * w;
        const dy = drop.y * h;
        ctx.beginPath();
        ctx.moveTo(dx, dy);
        ctx.lineTo(dx - drop.len * 0.35, dy + drop.len);
        ctx.stroke();
      }
      ctx.restore();
    }
    // Live 60fps Reactive Fullscreen Race Backdrop (Weather, Storm Lightning, SC Strobes, ERS Speed Lines!)
    drawStageBackdropCanvas(nowTs);
  }

  // Reactive 60fps Fullscreen Race Stage Background Renderer
  const stageParticles = Array.from({ length: 75 }, () => ({
    x: Math.random(),
    y: Math.random(),
    len: 12 + Math.random() * 28,
    spd: 0.6 + Math.random() * 0.9,
    side: Math.random() < 0.5 ? 0 : 1,
  }));
  let stageLightningAlpha = 0;

  function drawStageBackdropCanvas(nowTs) {
    const canvas = document.getElementById("f1-live-stage-canvas");
    const moodEl = document.getElementById("f1-stage-mood");
    if (!canvas || canvas.classList.contains("hidden") || !rw) return;

    const targetW = Math.max(640, Math.round(window.innerWidth));
    const targetH = Math.max(400, Math.round(window.innerHeight));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const d1 = rw.cars.find((x) => x.key === "D1");
    const d2 = rw.cars.find((x) => x.key === "D2");
    const anyErs = rw.phase === "racing" && ((d1 && !d1.dnf && d1.ersMode === "overtake") || (d2 && !d2.dnf && d2.ersMode === "overtake"));
    const anyPush = rw.phase === "racing" && ((d1 && !d1.dnf && d1.pace === "push") || (d2 && !d2.dnf && d2.pace === "push"));

    // Update CSS atmospheric mood tint smoothly
    if (moodEl) {
      const cls = ["f1-stage-mood"];
      if (rw.phase === "finished") cls.push("mood-finish");
      else if (rw.wetness >= 45) cls.push("mood-wet");
      else if (rw.wetness >= 16) cls.push("mood-damp");
      else cls.push("mood-dry");
      if (rw.flag === "RED") cls.push("mood-red");
      else if (rw.flag === "SC" || rw.flag === "VSC" || rw.flag === "YELLOW") cls.push("mood-sc");
      else if (anyErs) cls.push("mood-ers");
      moodEl.className = cls.join(" ");
    }

    const activeMotion = rw.phase === "racing" && !rw.paused ? rw.speedMult : rw.phase === "quali_live" ? 1.4 : 0.35;

    // 1) Reactive Weather: Full-Viewport Slanted Rain & Storm Lightning
    if (rw.wetness >= 16) {
      const intensity = Math.min(1, (rw.wetness - 12) / 75);
      const count = Math.floor(24 + intensity * 50);
      ctx.save();
      ctx.strokeStyle = `rgba(155, 215, 255, ${(0.18 + intensity * 0.42).toFixed(2)})`;
      ctx.lineWidth = 1.2 + intensity * 0.8;
      for (let i = 0; i < count; i++) {
        const p = stageParticles[i];
        p.y += p.spd * 0.018 * Math.max(0.4, Math.min(2.2, activeMotion));
        p.x -= p.spd * 0.005 * Math.max(0.4, Math.min(2.2, activeMotion));
        if (p.y > 1.05) { p.y = -0.05; p.x = Math.random(); }
        if (p.x < -0.05) p.x = 1.05;
        const rx = p.x * w;
        const ry = p.y * h;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - p.len * 0.28, ry + p.len);
        ctx.stroke();
      }
      ctx.restore();

      if (rw.wetness >= 58 && rw.phase === "racing" && !rw.paused && Math.random() < 0.004) {
        stageLightningAlpha = 0.28;
      }
      if (stageLightningAlpha > 0.005) {
        ctx.fillStyle = `rgba(190, 225, 255, ${stageLightningAlpha.toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
        stageLightningAlpha *= 0.86;
      }
    }

    // 2) Reactive High-Speed Telemetry Streaks on Sides (Dry/ERS/Push/Quali!)
    if (rw.phase === "racing" || rw.phase === "quali_live") {
      const streakCol =
        rw.flag === "SC" || rw.flag === "VSC" ? "rgba(255, 212, 59, 0.34)" :
        rw.flag === "RED" ? "rgba(255, 65, 65, 0.42)" :
        anyErs ? "rgba(0, 229, 255, 0.45)" :
        anyPush ? "rgba(255, 95, 75, 0.32)" :
        "rgba(255, 255, 255, 0.14)";
      const streakCount = anyErs ? 26 : anyPush || rw.phase === "quali_live" ? 18 : 10;
      ctx.save();
      ctx.strokeStyle = streakCol;
      ctx.lineWidth = anyErs ? 2.2 : 1.5;
      for (let i = 0; i < streakCount; i++) {
        const p = stageParticles[stageParticles.length - 1 - i];
        p.x -= p.spd * (anyErs ? 0.022 : 0.01) * Math.max(0.3, Math.min(2.2, activeMotion));
        if (p.x < -0.15) { p.x = 1.12; p.y = Math.random(); }
        const sx = p.x * w;
        const sy = p.y * h;
        const slen = (anyErs ? 110 : 60) * p.spd;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + slen, sy);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3) Live Glowing D1 Telemetry Beacon Gliding Around Giant Background Circuit!
    if (rw.trackLut && d1 && !d1.dnf && (rw.phase === "racing" || rw.phase === "quali_live")) {
      const [bx, by] = sampleTrack(rw.trackLut, d1.laps);
      const scale = Math.min(w, h) / 1000;
      const gx = (w - 1000 * scale) / 2 + bx * scale;
      const gy = (h - 1000 * scale) / 2 + by * scale;
      const glowCol = anyErs ? "#00e5ff" : rw.flag === "SC" ? "#ffd43b" : "#38d9c0";
      ctx.save();
      const grad = ctx.createRadialGradient(gx, gy, 2, gx, gy, 42);
      grad.addColorStop(0, glowCol);
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gx, gy, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4) Chequered Flag Golden Sparks Celebration
    if (rw.phase === "finished") {
      ctx.save();
      for (let i = 0; i < 32; i++) {
        const p = stageParticles[i];
        p.y -= p.spd * 0.005;
        if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
        ctx.fillStyle = i % 2 === 0 ? "rgba(245, 208, 97, 0.55)" : "rgba(255, 255, 255, 0.45)";
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, 2.2 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function startRaceLoop() {
    stopRaceLoop();
    rwLastFrameTs = performance.now();
    rwLastHudTs = 0;
    const tick = (nowTs) => {
      if (!rw || rw.phase !== "racing") {
        stopRaceLoop();
        return;
      }
      const viewFut = document.getElementById("view-fut");
      const isHidden = !viewFut || viewFut.classList.contains("hidden") || activeTab !== "season";
      const dt = Math.min(0.08, Math.max(0.001, (nowTs - rwLastFrameTs) / 1000));
      rwLastFrameTs = nowTs;

      if (!isHidden) {
        stepRaceSim(dt);
        if (rw && rw.phase === "racing") {
          drawRadarCanvas(nowTs);
          if (nowTs - rwLastHudTs >= 210) {
            rwLastHudTs = nowTs;
            updateRaceLiveDOM();
          }
        }
      }
      if (rw && rw.phase === "racing") {
        rwRafId = requestAnimationFrame(tick);
      }
    };
    rwRafId = requestAnimationFrame(tick);
  }

  document.addEventListener("keydown", (e) => {
    const viewFut = document.getElementById("view-fut");
    const futVisible = viewFut && !viewFut.classList.contains("hidden");
    const inInput = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);

    if (e.code === "Escape") {
      if (settingsModal && !settingsModal.classList.contains("hidden")) {
        e.preventDefault();
        closeSettingsModal();
        return;
      }
      if (document.getElementById("f1-cal-backdrop")) {
        e.preventDefault();
        clearOverlayHost();
        return;
      }
      if (futVisible && !packModal.classList.contains("hidden")) {
        const dismissBtn =
          document.getElementById("sign-cancel") ||
          document.getElementById("sell-cancel") ||
          document.getElementById("leg-close") ||
          document.getElementById("wk-close") ||
          document.getElementById("sign-done") ||
          document.getElementById("sell-done");
        if (dismissBtn) {
          e.preventDefault();
          dismissBtn.click();
        }
        return;
      }
    }

    if (!futVisible || inInput || activeTab !== "season" || !rw) return;

    if (e.code === "Space" || e.code === "Enter") {
      if (rw.phase === "racing" && rw.pitWindow && !rw.pitWindow.resolved) {
        e.preventDefault();
        resolvePitStopMinigame();
        return;
      }
      if (rw.phase === "quali_live" && rw.quali && !rw.quali.apexLocked) {
        e.preventDefault();
        lockQualiApex();
        return;
      }
    }

    if (e.code === "Space" && rw.phase === "racing" && !rw.activeRadio && !rw.pitWindow) {
      e.preventDefault();
      rw.paused = !rw.paused;
      const pBtn = document.getElementById("rw-pause");
      if (pBtn) pBtn.textContent = rw.paused ? "▶ Resume" : "⏸ Pause";
    }
  });

  function finishLiveRace() {
    stopRaceLoop();
    stopMinigameLoop();
    rw.phase = "finished";
    rw.activeRadio = null;
    rw.pitWindow = null;
    rw.pitQueueModals = [];
    rw.shellBuilt = false;

    clearOverlayHost();

    // Enforce real F1 mandatory pit & 2-dry-compound rules (+25s FIA penalty!)
    rw.cars.forEach((c) => {
      if (c.dnf) {
        c.finalScore = -999 + c.laps;
        return;
      }
      const dryCompounds = [...c.compoundsUsed].filter((t) => t === "S" || t === "M" || t === "H").length;
      let pen = 0;
      if (c.stops < rw.mandatoryStops) {
        pen += 0.42;
        c.penaltyText = `+25s (Missed mandatory ${rw.mandatoryStops}-stop)`;
      } else if (!rw.hadWetTrack && dryCompounds < 2) {
        pen += 0.42;
        c.penaltyText = "+25s (Used only 1 dry compound)";
      }
      c.finalScore = c.laps - pen;
      if (c.isPlayer && c.penaltyText) {
        pushRaceLog(`🚨 FIA PENALTY for ${c.short}: ${c.penaltyText}!`, "incident");
      }
    });

    rw.cars.sort((a, b) => b.finalScore - a.finalScore);

    const ptsTable = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
    rw.cars.forEach((c, idx) => {
      c.racePts = 0;
      c.gotFlPoint = false;
      if (c.dnf) return;
      let p = ptsTable[idx] || 0;
      if (idx < 10 && rw.fastestLap.key === c.key) {
        p += 1; // +1 Fastest Lap point!
        c.gotFlPoint = true;
      }
      c.racePts = p;
      state.wccPts[c.team] = (state.wccPts[c.team] || 0) + p;
      state.wdcPts[c.name] = (state.wdcPts[c.name] || 0) + p;
    });

    const d1Idx = rw.cars.findIndex((c) => c.key === "D1");
    const d2Idx = rw.cars.findIndex((c) => c.key === "D2");
    const d1Car = rw.cars[d1Idx];
    const d2Car = rw.cars[d2Idx];
    const d1Rank = d1Car && d1Car.dnf ? "DNF" : d1Idx + 1;
    const d2Rank = d2Car && d2Car.dnf ? "DNF" : d2Idx + 1;
    const d1Pts = d1Car ? d1Car.racePts || 0 : 0;
    const d2Pts = d2Car ? d2Car.racePts || 0 : 0;
    const teamPts = d1Pts + d2Pts;
    const bestNum = Math.min(typeof d1Rank === "number" ? d1Rank : 20, typeof d2Rank === "number" ? d2Rank : 20);
    const bothPoints = typeof d1Rank === "number" && d1Rank <= 10 && typeof d2Rank === "number" && d2Rank <= 10;
    const podiumBonus = bestNum <= 3 ? 180 : 0;
    const flBonus = rw.fastestLap.key === "D1" || rw.fastestLap.key === "D2" ? 120 : 0;
    const coinsWon = Math.max(320, 900 - (bestNum - 1) * 30) + podiumBonus + (bothPoints ? 180 : 0) + flBonus;
    const tpWon = Math.max(75, 180 - (bestNum - 1) * 6) + (bothPoints ? 35 : 0);

    state.coins += coinsWon;
    state.tp += tpWon;
    const finishedRoundIdx = state.raceIdx;
    const winnerCar = rw.cars.find((c) => !c.dnf);
    if (!Array.isArray(state.seasonHistory)) state.seasonHistory = [];
    state.seasonHistory[finishedRoundIdx] = {
      circuitId: rw.circuit.id,
      winner: winnerCar ? winnerCar.name : "—",
      winnerColor: winnerCar ? winnerCar.color : "#e10600",
      d1Rank,
      d2Rank,
    };
    state.raceIdx += 1;
    state.marketDeals = rollMarketDeals();
    if (state.raceIdx % 5 === 0) state.freePackAvailable = true;

    let endSeasonMsg = "";
    if (state.raceIdx >= 20) {
      const sortedWcc = Object.entries(state.wccPts).sort((a, b) => b[1] - a[1]);
      const rank = sortedWcc.findIndex(([tm]) => tm === "Your F1 Team") + 1;
      if (rank === 1) {
        state.titlesWon += 1;
        state.coins += 5000;
        endSeasonMsg = "CONSTRUCTORS' WORLD CHAMPIONS — +5,000 Coins";
        addPoints(150, "FUT 20-Race Champion!");
      } else {
        const bonus = Math.max(900, 3200 - rank * 240);
        state.coins += bonus;
        endSeasonMsg = `Season ${state.season} Finished P${rank} — +${bonus.toLocaleString()} Coins`;
      }
    }

    rw.finishSummary = {
      roundNum: finishedRoundIdx + 1,
      d1Rank,
      d2Rank,
      d1Pts,
      d2Pts,
      teamPts,
      coinsWon,
      tpWon,
      endSeasonMsg,
    };
    if (sfx) bestNum <= 3 ? sfx.win() : sfx.correct();
    addPoints(bestNum <= 3 ? 35 : 15, `GP P${bestNum}`);
    saveState();
    updatePills();
    renderSeasonTab();
    openPostRaceModal();
  }

  function openPostRaceModal() {
    if (!rw || rw.phase !== "finished" || !rw.finishSummary) return;
    const host = document.getElementById("rw-radio-host");
    if (!host) return;

    const s = rw.finishSummary;
    const c = rw.circuit;
    const sorted = rw.cars.slice();
    const p1 = sorted[0];
    const p2 = sorted[1];
    const p3 = sorted[2];
    const d1Car = rw.cars.find((x) => x.key === "D1");
    const d2Car = rw.cars.find((x) => x.key === "D2");

    const podStep = (car, rank) => {
      if (!car) return "";
      return `
        <div class="f1-pod-step step-${rank}" style="--pod-col:${car.color};">
          <div class="f1-pod-rank">${rank === 1 ? "P1 • WINNER" : `P${rank}`}</div>
          <div class="f1-pod-drv">${esc(car.name)}</div>
          <div class="f1-pod-tm" style="color:${car.color};">${esc(car.team)}</div>
          <div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#cfd4e2;margin-top:2px;">+${car.racePts || 0} PTS</div>
        </div>
      `;
    };

    const drvResultCard = (car, rank, pts) => {
      if (!car) return "";
      const posNum = typeof rank === "number" ? rank : null;
      const delta = posNum ? car.gridPos - posNum : 0;
      const deltaHtml = !posNum
        ? `<span style="color:#ff5c5c;">RETIRED (${esc(car.dnf)})</span>`
        : delta > 0
        ? `<span style="color:#2ecc71;">▲${delta} from P${car.gridPos}</span>`
        : delta < 0
        ? `<span style="color:#ff6b6b;">▼${Math.abs(delta)} from P${car.gridPos}</span>`
        : `<span style="color:#8f95a6;">Grid P${car.gridPos}</span>`;
      return `
        <div class="f1-pr-drv-card" style="--drv-col:${car.color};">
          <div style="min-width:0;">
            <div style="display:flex;align-items:center;gap:6px;">
              <span style="font-size:11px;font-weight:600;color:${car.color};">${car.key}</span>
              <span style="font-size:14px;font-weight:600;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(car.name)}</span>
            </div>
            <div style="font-family:'JetBrains Mono',monospace;font-size:10.5px;color:#9ba1b2;margin-top:2px;">
              ${deltaHtml}${car.penaltyText ? ` • <span style="color:#ffd43b;">${esc(car.penaltyText)}</span>` : ""}
            </div>
          </div>
          <div style="text-align:right;flex-shrink:0;">
            <div style="font-family:'JetBrains Mono',monospace;font-size:19px;font-weight:700;color:#fff;line-height:1;">${posNum ? `P${posNum}` : "DNF"}</div>
            <div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:${pts > 0 ? "#38d9c0" : "#7c8294"};margin-top:2px;">+${pts} PTS${car.gotFlPoint ? " (FL)" : ""}</div>
          </div>
        </div>
      `;
    };

    host.innerHTML = `
      <div class="rw-radio-overlay" id="f1-postrace-backdrop">
        <div class="f1-postrace-card">
          <div class="f1-pr-head">
            <div>
              <div class="f1-kicker">CHEQUERED FLAG • SEASON ${state.season} • ROUND ${s.roundNum} / 20</div>
              <h2 class="modal-title" style="margin:0;font-weight:600;">${c.flag} ${esc(c.name || c.short)} — Race Classification</h2>
            </div>
            <button type="button" class="modal-close" id="f1-pr-close" aria-label="Close">✕</button>
          </div>

          <div class="f1-pr-body">
            <div>
              <div class="f1-brief-k" style="margin-bottom:8px;">Official Grand Prix Podium</div>
              <div class="f1-podium-stage">
                ${podStep(p2, 2)}
                ${podStep(p1, 1)}
                ${podStep(p3, 3)}
              </div>
            </div>

            <div>
              <div class="f1-brief-k" style="margin-bottom:8px;">Your F1 Team Result</div>
              <div class="f1-pr-drivers">
                ${drvResultCard(d1Car, s.d1Rank, s.d1Pts)}
                ${drvResultCard(d2Car, s.d2Rank, s.d2Pts)}
              </div>
            </div>

            <div class="f1-pr-rewards">
              <div class="f1-pr-reward-box">
                <span class="f1-brief-k">Championship Points</span>
                <span style="font-family:'JetBrains Mono',monospace;font-size:20px;font-weight:700;color:#ffffff;">+${s.teamPts} PTS</span>
                <span style="font-size:11px;color:#8f95a6;">${rw.fastestLap.driver ? `Fastest Lap: ${esc(rw.fastestLap.driver)}` : "Constructors' Tally"}</span>
              </div>
              <div class="f1-pr-reward-box">
                <span class="f1-brief-k">Prize Money</span>
                <span style="font-family:'JetBrains Mono',monospace;font-size:20px;font-weight:700;color:#f5d061;">+${s.coinsWon.toLocaleString()}</span>
                <span style="font-size:11px;color:#8f95a6;">Coins Added to Budget</span>
              </div>
              <div class="f1-pr-reward-box">
                <span class="f1-brief-k">Training Points</span>
                <span style="font-family:'JetBrains Mono',monospace;font-size:20px;font-weight:700;color:#38d9c0;">+${s.tpWon} TP</span>
                <span style="font-size:11px;color:#8f95a6;">Performance Lab Credit</span>
              </div>
            </div>

            ${
              s.endSeasonMsg
                ? `<div style="background:rgba(245,208,97,0.1);border:1px solid rgba(245,208,97,0.4);border-radius:3px;padding:10px 14px;font-size:13px;font-weight:600;color:#f5d061;">${esc(s.endSeasonMsg)}</div>`
                : ""
            }

            <div class="f1-pr-actions">
              <button type="button" class="f1-btn-secondary" id="f1-pr-inspect">View Classification</button>
              <button type="button" class="f1-btn-start" id="f1-pr-continue" style="flex:0 0 auto;padding:10px 22px;">${state.raceIdx >= 20 ? `Season ${state.season} Finale →` : `Continue to Season Hub (R${state.raceIdx + 1}/20) →`}</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const closeModal = () => clearOverlayHost();
    const closeBtn = document.getElementById("f1-pr-close");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    const inspectBtn = document.getElementById("f1-pr-inspect");
    if (inspectBtn) inspectBtn.addEventListener("click", closeModal);
    const backdrop = document.getElementById("f1-postrace-backdrop");
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal();
      });
    }
    const contBtn = document.getElementById("f1-pr-continue");
    if (contBtn) {
      contBtn.addEventListener("click", () => {
        clearOverlayHost();
        seasonScreen = "hub";
        if (state.raceIdx < 20) initRaceWeekend();
        else rw = null;
        renderSeasonTab();
      });
    }
  }

  function startNextSeason20() {
    state.season += 1;
    state.raceIdx = 0;
    state.calendar = buildCalendar20();
    state.wccPts = { "Your F1 Team": 0, ...Object.fromEntries(AI_RIVALS.map((r) => [r.team, 0])) };
    state.wdcPts = {};
    state.seasonHistory = [];
    state.freePackAvailable = true;
    seasonScreen = "hub";
    saveState();
    initRaceWeekend();
    render();
  }

  function getTeamColorForStandings(teamName) {
    if (teamName === "Your F1 Team") return "#e10600";
    const found = AI_RIVALS.find((r) => r.team === teamName);
    return found ? found.color : "#8f93a3";
  }

  function getWdcStandings() {
    const map = new Map();
    const c1 = getEffectiveCard(state.d1);
    const c2 = getEffectiveCard(state.d2);
    if (c1) map.set(c1.n, { name: c1.n, team: "Your F1 Team", color: "#38d9c0", pts: state.wdcPts[c1.n] || 0, isPlayer: true });
    if (c2) map.set(c2.n, { name: c2.n, team: "Your F1 Team", color: "#f5d061", pts: state.wdcPts[c2.n] || 0, isPlayer: true });
    AI_RIVALS.forEach((ai) => {
      ai.drivers.forEach((dn) => {
        if (!map.has(dn)) {
          map.set(dn, { name: dn, team: ai.team, color: ai.color, pts: state.wdcPts[dn] || 0, isPlayer: false });
        }
      });
    });
    Object.entries(state.wdcPts || {}).forEach(([dn, pts]) => {
      if (!map.has(dn)) {
        map.set(dn, { name: dn, team: "Your F1 Team", color: "#e10600", pts, isPlayer: true });
      }
    });
    return [...map.values()].sort((a, b) => b.pts - a.pts || (b.isPlayer ? 1 : 0) - (a.isPlayer ? 1 : 0) || a.name.localeCompare(b.name));
  }

  function openSeasonCalendarModal() {
    const host = document.getElementById("rw-radio-host");
    if (!host) return;
    const cal = state.calendar || [];
    const hist = state.seasonHistory || [];
    const CIRCUIT_ORIG_PHOTO = {
      spa: "assets/circuit_aerial_forest.jpg",
      monaco: "assets/circuit_aerial_harbor.jpg",
      marinabay: "assets/circuit_aerial_city_night.jpg",
      yasmarina: "assets/circuit_aerial_desert_night.jpg",
    };
    host.innerHTML = `
      <div class="rw-radio-overlay" id="f1-cal-backdrop">
        <div class="f1-calendar-modal-card">
          <div class="f1-settings-head">
            <div>
              <div class="f1-kicker">SEASON ${state.season} SCHEDULE</div>
              <h2 class="modal-title" style="margin:0;font-weight:600;">World Championship Calendar (20 Rounds)</h2>
            </div>
            <button type="button" class="modal-close" id="f1-cal-close" aria-label="Close">✕</button>
          </div>
          <div class="f1-calendar-list">
            ${cal
              .map((cid, idx) => {
                const circ = circuits.find((x) => x.id === cid) || circuits[0];
                const isDone = idx < state.raceIdx;
                const isNext = idx === state.raceIdx;
                const h = hist[idx];
                const laps = circ && circ.len >= 5.2 ? 16 : 12;
                const photoSrc = CIRCUIT_ORIG_PHOTO[cid] || `assets/circuits/${cid}.jpg`;
                const statusHtml = isDone
                  ? `<div style="text-align:right;">
                       <span style="font-family:'JetBrains Mono',monospace;font-size:10.5px;font-weight:600;color:#2ecc71;letter-spacing:0.08em;">COMPLETED</span>
                       ${h && h.winner ? `<div style="font-size:12px;color:#e4e7f2;margin-top:2px;">P1: ${esc(h.winner)}</div>` : ""}
                     </div>`
                  : isNext
                  ? `<div style="text-align:right;">
                       <span style="font-size:10.5px;font-weight:700;letter-spacing:0.12em;background:#e10600;color:#fff;padding:4px 10px;border-radius:2px;">NEXT GRAND PRIX</span>
                       <div style="font-family:'JetBrains Mono',monospace;font-size:10.5px;color:#cfd4e2;margin-top:4px;">${laps} LAPS • ${circ ? circ.len : "5.0"} KM</div>
                     </div>`
                  : `<div style="text-align:right;">
                       <span style="font-family:'JetBrains Mono',monospace;font-size:10.5px;color:#9399aa;letter-spacing:0.08em;">UPCOMING</span>
                       <div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#cfd4e2;margin-top:2px;">${laps} LAPS • ${circ ? circ.len : "5.0"} KM</div>
                     </div>`;
                return `
                  <div class="f1-cal-item ${isDone ? "is-done" : ""} ${isNext ? "is-next" : ""}">
                    <img class="f1-cal-bg-img" src="${esc(photoSrc)}" alt="${esc(circ ? circ.short : cid)}" />
                    <div class="f1-cal-bg-scrim"></div>
                    <div style="display:flex;align-items:center;gap:14px;min-width:0;">
                      <span class="f1-pos-box" style="width:30px;height:24px;font-size:12px;${isNext ? "background:#e10600;color:#fff;" : ""}">${String(idx + 1).padStart(2, "0")}</span>
                      <div style="min-width:0;">
                        <div style="font-size:10px;font-weight:600;letter-spacing:0.14em;color:${isNext ? "#ff6b66" : "#8f95a6"};text-transform:uppercase;">ROUND ${idx + 1} / 20</div>
                        <div style="font-size:17px;font-weight:600;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${circ ? `${circ.flag} ${esc(circ.name || circ.short)}` : esc(cid)}</div>
                        <div style="font-size:12px;color:#b2b8c7;">${circ ? `${esc(circ.country)} • ${circ.len} km` : ""}</div>
                      </div>
                    </div>
                    <div class="f1-cal-right">
                      ${
                        circ && circ.svgPath
                          ? `<svg class="f1-cal-mini-svg" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet">
                               <path d="${esc(circ.svgPath)}" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="34" stroke-linecap="round" stroke-linejoin="round" />
                             </svg>`
                          : ""
                      }
                      ${statusHtml}
                    </div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>
      </div>
    `;
    const closeCal = () => clearOverlayHost();
    const closeBtn = document.getElementById("f1-cal-close");
    if (closeBtn) closeBtn.addEventListener("click", closeCal);
    const backdrop = document.getElementById("f1-cal-backdrop");
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeCal();
      });
    }
  }

  function renderSeasonHub() {
    const standingsWcc = Object.entries(state.wccPts || {}).sort((a, b) => b[1] - a[1]);
    const standingsWdc = getWdcStandings();
    const c1 = getEffectiveCard(state.d1);
    const c2 = getEffectiveCard(state.d2);
    const isSeasonOver = state.raceIdx >= 20;

    let heroHtml = "";
    if (isSeasonOver) {
      const playerWccRank = standingsWcc.findIndex(([tm]) => tm === "Your F1 Team") + 1;
      heroHtml = `
        <div class="f1-hero-card">
          <div class="f1-hero-top">
            <span class="f1-round-tag">SEASON ${state.season} COMPLETE</span>
            <span class="f1-meta-tag">20 / 20 ROUNDS COMPLETED</span>
          </div>
          <div class="f1-hero-title-row">
            <div>
              <h2 class="f1-gp-name">Championship Finale</h2>
              <div class="f1-gp-sub">Your F1 Team finished P${playerWccRank} in the Constructors' Championship with ${state.wccPts["Your F1 Team"] || 0} PTS.</div>
            </div>
          </div>
          <div class="f1-briefing-col">
            <div class="f1-brief-stat accent-red">
              <span class="f1-brief-k">Constructors' Finish</span>
              <span class="f1-brief-v">P${playerWccRank} (${state.wccPts["Your F1 Team"] || 0} PTS)</span>
            </div>
            <div class="f1-brief-stat">
              <span class="f1-brief-k">Career Titles Won</span>
              <span class="f1-brief-v">${state.titlesWon}</span>
            </div>
          </div>
          <div class="f1-hero-actions">
            <button type="button" class="f1-btn-start" id="rw-new-season">Start Season ${state.season + 1} (20 Races)</button>
            <button type="button" class="f1-btn-secondary" id="rw-open-calendar">Season Calendar (20)</button>
          </div>
        </div>
      `;
    } else {
      if (!rw) initRaceWeekend();
      const c = rw.circuit;
      const forecastBarsHtml = rw.weather.forecastCurve
        .slice(1, rw.totalLaps + 1)
        .map((val, idx) => {
          const hPct = Math.max(14, val);
          const col = val >= 60 ? "#3a86ff" : val >= 25 ? "#38d9c0" : "rgba(255,255,255,0.25)";
          return `<div class="rw-fc-bar" style="height:${hPct}%;background:${col};width:7px;" title="Lap ${idx + 1}: ~${val}% rain"></div>`;
        })
        .join("");

      heroHtml = `
        <div class="f1-hero-card">
          <div class="f1-hero-top">
            <span class="f1-round-tag">SEASON ${state.season} • ROUND ${state.raceIdx + 1} / 20</span>
            <div class="f1-meta-pills">
              <span class="f1-meta-tag">${rw.isStreet ? "Street Circuit" : "Permanent Circuit"}</span>
              <span class="f1-meta-tag">${rw.totalLaps} Laps</span>
              <span class="f1-meta-tag">Min ${rw.mandatoryStops} Pit${rw.mandatoryStops > 1 ? "s" : ""}</span>
            </div>
          </div>

          <div class="f1-hero-title-row">
            <div>
              <h2 class="f1-gp-name">${c.flag} ${esc(c.short)}</h2>
              <div class="f1-gp-sub">${esc(c.name || c.short)} • ${esc(c.country)} • ${c.len} km</div>
            </div>
            <div style="text-align:right;">
              <div class="f1-brief-k">Team OVR</div>
              <div style="font-family:'JetBrains Mono',monospace;font-size:20px;font-weight:800;color:#fff;">${computeTeamOvr()}</div>
            </div>
          </div>

          <div class="f1-hero-mid">
            <div class="f1-track-preview-box">
              <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet">
                <path d="${esc(c.svgPath)}" fill="none" stroke="rgba(225,6,0,0.32)" stroke-width="34" stroke-linecap="round" stroke-linejoin="round" />
                <path d="${esc(c.svgPath)}" fill="none" stroke="#ffffff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <span class="f1-track-preview-label">${c.len} KM • ${rw.totalLaps} LAPS</span>
            </div>

            <div class="f1-briefing-col">
              <div class="f1-brief-stat accent-red">
                <span class="f1-brief-k">Weather Forecast</span>
                <span class="f1-brief-v">${esc(rw.weather.label)}</span>
              </div>
              <div class="f1-brief-stat" style="padding:5px 10px;">
                <span class="f1-brief-k">Rain Radar</span>
                <div class="rw-forecast-strip" style="height:22px;padding:2px 5px;">${forecastBarsHtml}</div>
              </div>
              <div class="f1-brief-stat accent-d1">
                <span class="f1-brief-k">Driver 1</span>
                <span class="f1-brief-v">${c1 ? `${esc(c1.n)} (${c1.ovr})` : "—"}</span>
              </div>
              <div class="f1-brief-stat accent-d2">
                <span class="f1-brief-k">Driver 2</span>
                <span class="f1-brief-v">${c2 ? `${esc(c2.n)} (${c2.ovr})` : "—"}</span>
              </div>
            </div>
          </div>

          <div class="f1-hero-actions">
            <button type="button" class="f1-btn-start" id="rw-enter-weekend">Start Grand Prix</button>
            <button type="button" class="f1-btn-secondary" id="rw-open-calendar">Season Calendar (20)</button>
          </div>
        </div>
      `;
    }

    // 5-round compact schedule window centered around current raceIdx
    const cal = state.calendar || [];
    const startIdx = Math.max(0, Math.min(Math.max(0, cal.length - 5), state.raceIdx - 1));
    const windowRounds = cal.slice(startIdx, startIdx + 5).map((cid, offset) => {
      const rIdx = startIdx + offset;
      const circ = circuits.find((x) => x.id === cid) || circuits[0];
      const isDone = rIdx < state.raceIdx;
      const isNext = rIdx === state.raceIdx;
      return `
        <div class="f1-cal-pill ${isDone ? "is-done" : ""} ${isNext ? "is-next" : ""}" data-open-cal="1">
          <div class="f1-cal-r"><span>R${rIdx + 1}</span><span>${isDone ? "DONE" : isNext ? "NEXT" : "UP"}</span></div>
          <div class="f1-cal-n">${circ ? `${circ.flag} ${esc(circ.short)}` : esc(cid)}</div>
        </div>
      `;
    });

    contentEl.innerHTML = `
      <div class="f1-hub-grid">
        <div class="f1-hub-left">
          ${heroHtml}
          <div class="f1-cal-strip">
            <div class="f1-cal-strip-head">
              <span>Season ${state.season} Calendar</span>
              <button type="button" class="rw-mini-btn" id="rw-cal-expand" style="padding:2px 8px;font-size:10px;">View All 20 Rounds</button>
            </div>
            <div class="f1-cal-pills">${windowRounds.join("")}</div>
          </div>
        </div>

        <div class="f1-hub-right">
          <div class="f1-standings-panel">
            <div class="f1-panel-head">
              <span class="f1-panel-title">Drivers' Championship</span>
              <span class="f1-panel-sub">WDC</span>
            </div>
            <div class="f1-standings-scroll">
              ${standingsWdc
                .map(
                  (row, i) => `
                <div class="f1-st-row ${row.isPlayer ? "is-player" : ""}">
                  <span class="f1-pos-box">${i + 1}</span>
                  <span class="f1-team-stripe" style="background:${row.color};"></span>
                  <span class="f1-st-name" title="${esc(row.name)} (${esc(row.team)})">${esc(row.name)}</span>
                  <span class="f1-st-pts">${row.pts}</span>
                </div>
              `
                )
                .join("")}
            </div>
          </div>

          <div class="f1-standings-panel">
            <div class="f1-panel-head">
              <span class="f1-panel-title">Constructors' Championship</span>
              <span class="f1-panel-sub">WCC</span>
            </div>
            <div class="f1-standings-scroll">
              ${standingsWcc
                .map(
                  ([tm, ptsVal], i) => `
                <div class="f1-st-row ${tm === "Your F1 Team" ? "is-player" : ""}">
                  <span class="f1-pos-box">${i + 1}</span>
                  <span class="f1-team-stripe" style="background:${getTeamColorForStandings(tm)};"></span>
                  <span class="f1-st-name">${esc(tm)}</span>
                  <span class="f1-st-pts">${ptsVal}</span>
                </div>
              `
                )
                .join("")}
            </div>
          </div>
        </div>
      </div>
    `;

    const enterBtn = document.getElementById("rw-enter-weekend");
    if (enterBtn) {
      enterBtn.addEventListener("click", () => {
        seasonScreen = "weekend";
        renderSeasonTab();
      });
    }
    const newSeasonBtn = document.getElementById("rw-new-season");
    if (newSeasonBtn) newSeasonBtn.addEventListener("click", startNextSeason20);
    const calBtn = document.getElementById("rw-open-calendar");
    if (calBtn) calBtn.addEventListener("click", openSeasonCalendarModal);
    const calExp = document.getElementById("rw-cal-expand");
    if (calExp) calExp.addEventListener("click", openSeasonCalendarModal);
    contentEl.querySelectorAll("[data-open-cal]").forEach((el) => {
      el.addEventListener("click", openSeasonCalendarModal);
    });
    syncFutBackdrop();
  }

  function syncPitWallButtons() {
    if (!rw) return;
    ["D1", "D2"].forEach((k) => {
      const car = rw.cars.find((x) => x.key === k);
      if (!car) return;
      contentEl.querySelectorAll(`[data-pace^="${k}:"]`).forEach((b) => b.classList.toggle("active", b.dataset.pace === `${k}:${car.pace}`));
      const ersBtn = document.getElementById(`rw-ers-btn-${k}`);
      if (ersBtn) {
        const isOn = car.ersMode === "overtake";
        ersBtn.classList.toggle("active-ers", isOn);
        ersBtn.textContent = isOn ? "ERS ON" : "ERS OFF";
      }
      contentEl.querySelectorAll(`[data-box^="${k}:"]`).forEach((b) => b.classList.toggle("active-pit", b.dataset.box === `${k}:${car.pitQueue}`));
    });
    contentEl.querySelectorAll("[data-team-order]").forEach((b) => {
      b.classList.toggle("active-order", b.dataset.teamOrder === rw.teamOrder);
    });
  }

  function buildTimingTowerRow(car, idx, sorted, leader, phase) {
    const pos = idx + 1;
    const isFl = rw.fastestLap.key === car.key && !car.dnf;
    const diff = phase === "racing" || phase === "finished" ? car.gridPos - pos : 0;
    const deltaHtml = car.dnf
      ? `<span class="f1-tw-delta" style="color:#6d7080;">—</span>`
      : diff > 0
      ? `<span class="f1-tw-delta rw-delta-up">▲${diff}</span>`
      : diff < 0
      ? `<span class="f1-tw-delta rw-delta-dn">▼${Math.abs(diff)}</span>`
      : `<span class="f1-tw-delta" style="color:#5c6070;">·</span>`;

    let gapTxt = "";
    if (car.dnf) {
      gapTxt = `<span class="f1-tw-out-tag">OUT</span>`;
    } else if (car.inPitTimer > 0 && phase === "racing") {
      gapTxt = `<span class="f1-tw-pit-tag">PIT</span>`;
    } else if (idx === 0) {
      gapTxt = `<span style="color:#9da1b0;font-size:10px;">${phase === "grid_ready" ? "POLE" : phase === "racing" ? "Interval" : "P1"}</span>`;
    } else if (phase === "grid_ready" && typeof car.qualiGap === "number") {
      gapTxt = `+${car.qualiGap.toFixed(3)}`;
    } else if (phase === "racing" || phase === "finished") {
      const prevCar = sorted[idx - 1];
      const intSec = prevCar && !prevCar.dnf ? Math.max(0.05, (prevCar.laps - car.laps) * 76) : Math.max(0, (leader.laps - car.laps) * 76);
      gapTxt = `+${intSec.toFixed(3)}`;
    } else {
      gapTxt = "—";
    }

    const posCell = car.dnf
      ? `<span class="f1-pos-box" style="background:transparent;color:#6d7080;">—</span>`
      : `<span class="f1-pos-box">${pos}</span>`;

    return `<div class="f1-tw-row ${car.isPlayer ? "player-car" : ""} ${car.key === "D2" ? "is-d2" : ""} ${car.dnf ? "car-dnf" : ""} ${isFl ? "is-fl" : ""}" title="${esc(car.name)} (${esc(car.team)})">
      ${posCell}
      <span class="f1-team-stripe" style="background:${car.color};"></span>
      <span class="f1-tw-code">${esc(car.short)}</span>
      ${deltaHtml}
      <span class="f1-tw-tyre-cell">
        <span class="f1-tyre-ring tyre-${car.tyre}">${car.tyre}</span>
        <span class="f1-tw-wear">${car.dnf ? "" : Math.round(100 - car.wear) + "%"}</span>
      </span>
      <span class="f1-tw-gap">${gapTxt}</span>
    </div>`;
  }

  function updateRaceLiveDOM() {
    if (!rw || rw.phase !== "racing") return;
    if (seasonScreen !== "weekend") return;
    if (!rw.shellBuilt) {
      renderSeasonTab();
      return;
    }

    const wetPct = Math.round(rw.wetness);
    const weatherTxt = wetPct >= 62 ? "HEAVY RAIN" : wetPct >= 26 ? "WET" : wetPct >= 14 ? "DAMP" : "DRY";

    const lapEl = document.getElementById("rw-lap-text");
    if (lapEl) lapEl.textContent = `${rw.leaderLap} / ${rw.totalLaps}`;
    const wEl = document.getElementById("rw-live-weather");
    if (wEl) wEl.textContent = `${weatherTxt} ${wetPct}%`;

    const flagEl = document.getElementById("rw-flag-banner");
    if (flagEl) {
      const flagMap = {
        GREEN: { cls: "flag-green", txt: "GREEN FLAG" },
        YELLOW: { cls: "flag-yellow", txt: `YELLOW S${rw.flagSector}` },
        VSC: { cls: "flag-vsc", txt: "VSC DEPLOYED" },
        SC: { cls: "flag-sc", txt: "SAFETY CAR" },
        RED: { cls: "flag-red", txt: "RED FLAG" },
      };
      const fm = flagMap[rw.flag] || flagMap.GREEN;
      flagEl.className = `f1-flag-pill ${fm.cls}`;
      flagEl.textContent = fm.txt;
    }
    const flInfo = document.getElementById("rw-fl-info");
    if (flInfo) {
      if (rw.fastestLap.driver) {
        flInfo.textContent = `FL ${rw.fastestLap.driver}`;
        flInfo.style.display = "inline-block";
      } else {
        flInfo.style.display = "none";
      }
    }

    document.querySelectorAll(".rw-fc-bar").forEach((b) => {
      b.classList.toggle("now", Number(b.dataset.fclap) === rw.leaderLap);
    });

    syncFutBackdrop();

    const sorted = getSortedCars();
    const leader = sorted.find((c) => !c.dnf) || sorted[0];
    const d1Car = rw.cars.find((x) => x.key === "D1");
    const d2Car = rw.cars.find((x) => x.key === "D2");
    const doubleStack =
      d1Car && d2Car && !d1Car.dnf && !d2Car.dnf &&
      d1Car.pitQueue && d2Car.pitQueue &&
      (d1Car.pitLap || rw.leaderLap) === (d2Car.pitLap || rw.leaderLap);

    [d1Car, d2Car].forEach((car) => {
      if (!car) return;
      const boxEl = document.getElementById(`rw-drv-box-${car.key}`);
      if (boxEl) boxEl.classList.toggle("is-dnf", Boolean(car.dnf));

      const idx = sorted.indexOf(car);
      const rank = car.dnf ? "OUT" : `P${idx + 1}`;
      const posEl = document.getElementById(`rw-pos-${car.key}`);
      if (posEl) posEl.textContent = rank;

      const gapEl = document.getElementById(`rw-gaps-${car.key}`);
      if (gapEl) {
        if (car.dnf) {
          gapEl.textContent = `RETIRED — ${car.dnf}`;
        } else {
          const aheadCar = idx > 0 && !sorted[idx - 1].dnf ? sorted[idx - 1] : null;
          const behindCar = idx < sorted.length - 1 && !sorted[idx + 1].dnf ? sorted[idx + 1] : null;
          const aTxt = aheadCar ? `AHEAD -${Math.max(0.1, (aheadCar.laps - car.laps) * 76).toFixed(1)}s ${aheadCar.short}` : "LEADING";
          const bTxt = behindCar ? `BEHIND +${Math.max(0.1, (car.laps - behindCar.laps) * 76).toFixed(1)}s ${behindCar.short}` : "LAST";
          const wearPerLapEst = Math.max(3, (TYRES[car.tyre]?.wearPerLap || 7) * (car.pace === "push" ? 1.4 : car.pace === "save" ? 0.65 : 1));
          const lapsLeft = Math.max(0, Math.floor((82 - car.wear) / wearPerLapEst));
          gapEl.innerHTML = `<span>${esc(aTxt)} | ${esc(bTxt)}</span><span style="color:${lapsLeft <= 2 ? "#ff6b6b" : "#9da1b0"};">~${lapsLeft}L LIFE</span>`;
        }
      }

      const grip = Math.max(0, Math.round(100 - car.wear));
      const gripEl = document.getElementById(`rw-grip-${car.key}`);
      if (gripEl) gripEl.innerHTML = `<span class="f1-tyre-ring tyre-${car.tyre}" style="width:15px;height:15px;font-size:8.5px;">${car.tyre}</span> ${grip}%`;
      const barEl = document.getElementById(`rw-bar-${car.key}`);
      if (barEl) {
        barEl.style.width = `${grip}%`;
        barEl.style.background = car.wear > 72 ? "#e10600" : car.wear > 48 ? "#f5d061" : "#00b853";
      }

      const ersPct = Math.round(car.ers);
      const ersValEl = document.getElementById(`rw-ers-val-${car.key}`);
      if (ersValEl) ersValEl.textContent = `${ersPct}%`;
      const ersBarEl = document.getElementById(`rw-ers-bar-${car.key}`);
      if (ersBarEl) ersBarEl.style.width = `${ersPct}%`;

      const stopEl = document.getElementById(`rw-stops-${car.key}`);
      if (stopEl) {
        if (car.dnf) {
          stopEl.textContent = `OUT: ${car.dnf}`;
          stopEl.style.color = "#ff5c5c";
        } else {
          const dryCount = [...car.compoundsUsed].filter((t) => t === "S" || t === "M" || t === "H").length;
          const stopsOk = car.stops >= rw.mandatoryStops;
          const compOk = rw.hadWetTrack || dryCount >= 2;
          const ok = stopsOk && compOk;
          stopEl.textContent = ok
            ? `OK ${car.stops}/${rw.mandatoryStops} STOPS`
            : !stopsOk
            ? `REQ ${car.stops}/${rw.mandatoryStops} PIT`
            : `NEED 2ND COMPOUND`;
          stopEl.style.color = ok ? "#2ecc71" : "#ffd43b";
        }
      }

      const planRow = document.getElementById(`rw-plan-row-${car.key}`);
      if (planRow) planRow.classList.toggle("has-plan", Boolean(car.pitQueue));
      const lapValEl = document.getElementById(`rw-pitlap-${car.key}`);
      if (lapValEl) {
        const effLap = car.pitLap || rw.leaderLap;
        lapValEl.textContent = car.pitQueue
          ? (effLap <= rw.leaderLap ? `NOW L${rw.leaderLap}` : `END L${effLap}`)
          : `L${effLap}`;
      }

      const rejoinEl = document.getElementById(`rw-rejoin-${car.key}`);
      if (rejoinEl) {
        if (car.dnf) rejoinEl.textContent = "RETIRED";
        else if (car.pitQueue) {
          const effLap = car.pitLap || rw.leaderLap;
          rejoinEl.textContent = `BOX L${effLap} -> ${TYRES[car.pitQueue].name} (EST ${estimateRejoinPos(car)})`;
        } else {
          rejoinEl.textContent = `EST REJOIN ${estimateRejoinPos(car)}${car.damage !== "none" ? " • WING DMG" : ""}`;
        }
      }

      const dblEl = document.getElementById(`rw-dbl-${car.key}`);
      if (dblEl) dblEl.style.display = doubleStack ? "inline-flex" : "none";
    });

    const swapBtn = document.querySelector('[data-team-order="swap"]');
    if (swapBtn && d1Car && d2Car && !d1Car.dnf && !d2Car.dnf) {
      const closeEnough = Math.abs(d1Car.laps - d2Car.laps) < 0.095;
      swapBtn.classList.toggle("rw-swap-ready", closeEnough);
    }

    const toastEl = document.getElementById("rw-broadcast-toast");
    if (toastEl) {
      if (rw.toast && rw.toast.ttl > 0) {
        toastEl.textContent = rw.toast.text;
        toastEl.style.display = "block";
      } else {
        toastEl.style.display = "none";
      }
    }
    syncPitWallButtons();

    const towerEl = document.getElementById("rw-timing-tower");
    if (towerEl) {
      towerEl.innerHTML = sorted.map((car, i) => buildTimingTowerRow(car, i, sorted, leader, "racing")).join("");
    }

    const logEl = document.getElementById("rw-log-feed");
    if (logEl) {
      logEl.innerHTML = rw.logs
        .slice(0, 12)
        .map((l) => `<div class="rw-log-item log-${l.type || "info"}">${esc(l.text)}</div>`)
        .join("");
    }
  }

  function renderSeasonTab() {
    if (rw && (rw.phase === "quali_live" || rw.phase === "grid_ready" || rw.phase === "racing" || rw.phase === "finished")) {
      seasonScreen = "weekend";
    }
    if (state.raceIdx >= 20 && (!rw || rw.phase !== "finished")) {
      seasonScreen = "hub";
      renderSeasonHub();
      return;
    }
    if (seasonScreen === "hub") {
      renderSeasonHub();
      return;
    }

    if (!rw) initRaceWeekend();
    const c = rw.circuit;
    const wetPct = Math.round(rw.wetness);
    const weatherTxt = wetPct >= 62 ? "HEAVY RAIN" : wetPct >= 26 ? "WET" : wetPct >= 14 ? "DAMP" : "DRY";
    const sortedCars = getSortedCars();
    const leader = sortedCars.find((x) => !x.dnf) || sortedCars[0];
    const d1Car = rw.cars.find((x) => x.key === "D1");
    const d2Car = rw.cars.find((x) => x.key === "D2");

    const forecastBarsHtml = rw.weather.forecastCurve
      .slice(1, rw.totalLaps + 1)
      .map((val, idx) => {
        const lap = idx + 1;
        const hPct = Math.max(14, val);
        const col = val >= 60 ? "#3a86ff" : val >= 25 ? "#38d9c0" : "rgba(255,255,255,0.22)";
        return `<div class="rw-fc-bar ${lap === rw.leaderLap ? "now" : ""}" data-fclap="${lap}" style="height:${hPct}%;background:${col};width:7px;" title="Lap ${lap}: ~${val}% rain"></div>`;
      })
      .join("");

    const driverPanel = (car) => {
      const rank = car.dnf ? "OUT" : `P${sortedCars.indexOf(car) + 1}`;
      const grip = Math.max(0, Math.round(100 - car.wear));
      const dryCount = [...car.compoundsUsed].filter((t) => t === "S" || t === "M" || t === "H").length;
      const stopOk = car.stops >= rw.mandatoryStops && (rw.hadWetTrack || dryCount >= 2);
      const ersOn = car.ersMode === "overtake";
      return `
      <div class="f1-car-console ${car.dnf ? "is-dnf" : ""}" id="rw-drv-box-${car.key}" style="--drv-col:${car.color};">
        <div class="f1-car-head">
          <span style="display:flex;align-items:center;gap:6px;min-width:0;">
            <span class="f1-pos-box" id="rw-pos-${car.key}" style="width:auto;padding:0 6px;">${rank}</span>
            <span style="color:${car.color};font-size:11.5px;font-weight:600;">${car.key}</span>
            <span style="font-size:13px;font-weight:600;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(car.name)}</span>
          </span>
          <span id="rw-stops-${car.key}" style="font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:600;white-space:nowrap;color:${stopOk ? "#2ecc71" : "#ffd43b"};">
            ${stopOk ? `OK ${car.stops}/${rw.mandatoryStops} STOPS` : `REQ ${car.stops}/${rw.mandatoryStops} PIT`}
          </span>
        </div>

        <div class="f1-car-gapbar" id="rw-gaps-${car.key}">
          <span>GRID P${car.gridPos}</span>
          <span>PIT WALL READY</span>
        </div>

        <div class="rw-meters-row">
          <div class="rw-meter-block">
            <div class="rw-meter-lbl"><span>TYRE</span><span id="rw-grip-${car.key}" style="display:inline-flex;align-items:center;gap:4px;"><span class="f1-tyre-ring tyre-${car.tyre}" style="width:15px;height:15px;font-size:8.5px;">${car.tyre}</span> ${grip}%</span></div>
            <div class="rw-tyre-bar"><div class="rw-tyre-fill" id="rw-bar-${car.key}" style="width:${grip}%;background:${car.wear > 72 ? "#e10600" : car.wear > 48 ? "#f5d061" : "#00b853"};"></div></div>
          </div>
          <div class="rw-meter-block">
            <div class="rw-meter-lbl"><span>ERS BATTERY</span><span id="rw-ers-val-${car.key}">${Math.round(car.ers)}%</span></div>
            <div class="rw-tyre-bar"><div class="rw-ers-fill" id="rw-ers-bar-${car.key}" style="width:${Math.round(car.ers)}%;"></div></div>
          </div>
        </div>

        ${
          rw.phase === "racing" || rw.phase === "grid_ready"
            ? `
            ${
              rw.phase === "racing"
                ? `<div class="f1-car-ctrl-line">
                     <div class="rw-btn-row" style="flex-wrap:nowrap;">
                       ${[
                         ["save", "SAVE"],
                         ["balanced", "BAL"],
                         ["push", "PUSH"],
                       ]
                         .map(([p, lbl]) => `<button type="button" class="rw-mini-btn ${car.pace === p ? "active" : ""}" data-pace="${car.key}:${p}">${lbl}</button>`)
                         .join("")}
                     </div>
                     <button type="button" class="rw-mini-btn ${ersOn ? "active-ers" : ""}" id="rw-ers-btn-${car.key}" data-ers-toggle="${car.key}">${ersOn ? "ERS ON" : "ERS OFF"}</button>
                   </div>`
                : ""
            }
            <div class="rw-ctrl-group" style="gap:3px;">
              <div class="rw-ctrl-lbl">
                <span>PIT PLAN</span>
                <span id="rw-rejoin-${car.key}" style="color:#f5d061;font-family:'JetBrains Mono',monospace;">EST REJOIN ${estimateRejoinPos(car)}</span>
              </div>
              <div class="f1-pit-line ${car.pitQueue ? "has-plan" : ""}" id="rw-plan-row-${car.key}">
                <div class="rw-lap-stepper">
                  <button type="button" class="rw-step-btn" data-pitstep="${car.key}:-1" title="Pit 1 lap earlier">−</button>
                  <span class="rw-step-val" id="rw-pitlap-${car.key}">${car.pitQueue ? ((car.pitLap || rw.leaderLap) <= rw.leaderLap ? `NOW L${rw.leaderLap}` : `END L${car.pitLap}`) : `L${car.pitLap || Math.min(rw.totalLaps - 1, Math.max(rw.leaderLap, Math.floor(rw.totalLaps / 2)))}`}</span>
                  <button type="button" class="rw-step-btn" data-pitstep="${car.key}:1" title="Pit 1 lap later">+</button>
                </div>
                ${rw.phase === "racing" ? `<button type="button" class="rw-mini-btn" data-pitnow="${car.key}" title="Box at the end of THIS lap">BOX NOW</button>` : ""}
                <div class="rw-btn-row" style="gap:3px;">
                  ${["S", "M", "H", "I", "W"]
                    .map((t) => `<button type="button" class="rw-mini-btn ${car.pitQueue === t ? "active-pit" : ""}" data-box="${car.key}:${t}" style="padding:3px 6px;">${t}</button>`)
                    .join("")}
                </div>
                <span id="rw-dbl-${car.key}" class="rw-double-stack-warn" style="display:none;align-items:center;gap:4px;">
                  DBL STACK
                  ${car.key === "D2" ? `<button type="button" class="rw-offset-btn" data-stagger="1">+1L</button>` : ""}
                </span>
              </div>
            </div>
            `
            : ""
        }
      </div>
    `;
    };

    const topRightControls =
      rw.phase === "pre_quali"
        ? `<div class="f1-top-group">
             <button type="button" class="ctrl-btn primary" id="rw-start-quali" style="padding:5px 12px;font-size:12px;font-weight:600;">Flying Lap Quali</button>
             <button type="button" class="ctrl-btn" id="rw-run-quali" style="padding:5px 10px;font-size:12px;font-weight:500;">Instant Quali</button>
           </div>`
        : rw.phase === "quali_live"
        ? `<span class="f1-meta-tag" style="color:#ffd43b;">FLYING LAP IN PROGRESS</span>`
        : rw.phase === "grid_ready"
        ? `<div class="f1-top-group">
             <button type="button" class="ctrl-btn" id="rw-replay-bc" style="padding:5px 10px;font-size:11.5px;font-weight:500;">Broadcast Intro</button>
             <button type="button" class="ctrl-btn primary" id="rw-start-race" style="padding:6px 14px;font-size:12px;font-weight:700;background:#e10600;border-color:#e10600;">LIGHTS OUT — START ${rw.totalLaps}-LAP GP</button>
           </div>`
        : rw.phase === "racing"
        ? `<div class="f1-top-group">
             <button type="button" class="ctrl-btn primary" id="rw-pause" style="padding:5px 10px;font-size:11.5px;font-weight:600;">${rw.paused ? "▶ Resume" : "⏸ Pause"}</button>
             <div class="f1-speed-group">
               <button type="button" class="f1-spd-btn ${rw.speedMult === 0.5 ? "active-mode" : ""}" data-spd="0.5">0.5×</button>
               <button type="button" class="f1-spd-btn ${rw.speedMult === 1 ? "active-mode" : ""}" data-spd="1">1×</button>
               <button type="button" class="f1-spd-btn ${rw.speedMult === 2 ? "active-mode" : ""}" data-spd="2">2×</button>
               <button type="button" class="f1-spd-btn ${rw.speedMult === 4 ? "active-mode" : ""}" data-spd="4">4×</button>
             </div>
           </div>`
        : `<div class="f1-top-group">
             <button type="button" class="ctrl-btn" id="rw-open-podium" style="padding:5px 11px;font-size:11.5px;font-weight:500;">Podium Summary</button>
             <button type="button" class="ctrl-btn primary" id="rw-next-gp" style="padding:6px 14px;font-size:12px;font-weight:700;background:#e10600;border-color:#e10600;">${state.raceIdx >= 20 ? `Season ${state.season} Finale →` : `Season Hub (Next: R${state.raceIdx + 1}/20) →`}</button>
           </div>`;

    const top3 = sortedCars.slice(0, 3);
    const contextBar =
      rw.phase === "pre_quali"
        ? `<div class="f1-orders-strip">
             <span class="f1-strip-lbl">Qualifying Run Plan</span>
             <div class="rw-btn-row">
               ${[
                 ["clean", "Clean Air (+1% Safe)"],
                 ["late", "Late Track Evo (+3% / Risk)"],
                 ["tow", "Slipstream Tow (Boost D1)"],
               ]
                 .map(([id, lbl]) => `<button type="button" class="rw-mini-btn ${rw.qualiStrat === id ? "active" : ""}" data-qstrat="${id}">${lbl}</button>`)
                 .join("")}
             </div>
           </div>`
        : rw.phase === "grid_ready"
        ? `<div class="f1-orders-strip">
             <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
               <span class="f1-strip-lbl" style="color:#38d9c0;">D1 Start Tyre</span>
               ${["S", "M", "H", "I", "W"].map((t) => `<button type="button" class="rw-mini-btn ${rw.startTyreD1 === t ? "active" : ""}" data-st1="${t}">${t}</button>`).join("")}
             </div>
             <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
               <span class="f1-strip-lbl" style="color:#f5d061;">D2 Start Tyre</span>
               ${["S", "M", "H", "I", "W"].map((t) => `<button type="button" class="rw-mini-btn ${rw.startTyreD2 === t ? "active" : ""}" data-st2="${t}">${t}</button>`).join("")}
             </div>
           </div>`
        : rw.phase === "racing"
        ? `<div class="f1-orders-strip">
             <span class="f1-strip-lbl">Pit Wall Team Orders</span>
             <div class="rw-btn-row">
               <button type="button" class="rw-mini-btn ${rw.teamOrder === "free" ? "active-order" : ""}" data-team-order="free">Free to Race</button>
               <button type="button" class="rw-mini-btn ${rw.teamOrder === "hold" ? "active-order" : ""}" data-team-order="hold">Hold Positions</button>
               <button type="button" class="rw-mini-btn ${rw.teamOrder === "swap" ? "active-order" : ""}" data-team-order="swap">Swap Cars</button>
             </div>
             <span style="font-family:'JetBrains Mono',monospace;font-size:10px;color:#8c90a0;">[SPACE] PAUSE • MIN ${rw.mandatoryStops} PIT • 2 DRY</span>
           </div>`
        : rw.phase === "finished"
        ? `<div class="f1-finish-bar">
             <div class="f1-podium-strip">
               ${[0, 1, 2]
                 .map((idx) => {
                   const pc = top3[idx];
                   if (!pc) return "";
                   return `<div class="f1-pod-box ${idx === 0 ? "p1" : ""}">
                     <span style="display:flex;align-items:center;gap:6px;min-width:0;">
                       <span class="f1-pos-box">${idx + 1}</span>
                       <span style="font-size:12.5px;font-weight:600;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(pc.name)}</span>
                     </span>
                     <span style="font-size:10.5px;color:${pc.color};font-weight:500;white-space:nowrap;">${esc(pc.team)}</span>
                   </div>`;
                 })
                 .join("")}
             </div>
             <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:12px;color:#dfe3ee;">
               <span>
                 CHEQUERED FLAG — D1: <strong style="font-weight:600;">${typeof rw.finishSummary.d1Rank === "number" ? "P" + rw.finishSummary.d1Rank : "DNF"}</strong>${d1Car && d1Car.penaltyText ? ` (${esc(d1Car.penaltyText)})` : ""} •
                 D2: <strong style="font-weight:600;">${typeof rw.finishSummary.d2Rank === "number" ? "P" + rw.finishSummary.d2Rank : "DNF"}</strong>${d2Car && d2Car.penaltyText ? ` (${esc(d2Car.penaltyText)})` : ""} •
                 <span style="color:#f5d061;font-weight:600;">+${rw.finishSummary.coinsWon} Coins</span> • <span style="color:#38d9c0;font-weight:600;">+${rw.finishSummary.tpWon} TP</span>
                 ${rw.fastestLap.driver ? ` • FL: ${esc(rw.fastestLap.driver)}` : ""}
                 ${rw.finishSummary.endSeasonMsg ? ` • ${esc(rw.finishSummary.endSeasonMsg)}` : ""}
               </span>
             </div>
           </div>`
        : "";

    const towerHeaderVal =
      rw.phase === "racing"
        ? `${rw.leaderLap} / ${rw.totalLaps}`
        : rw.phase === "quali_live"
        ? "QUALI"
        : rw.phase === "grid_ready"
        ? "GRID"
        : rw.phase === "finished"
        ? "FINAL"
        : "PRE-GP";

    contentEl.innerHTML = `
      <div class="f1-top-strip">
        <div class="f1-top-group">
          ${rw.phase === "pre_quali" ? `<button type="button" class="ctrl-btn" id="rw-back-hub" style="padding:4px 9px;font-size:11px;">← Hub</button>` : ""}
          <span class="f1-flag-pill flag-green" id="rw-flag-banner">${rw.phase === "finished" ? "CHEQUERED" : "GREEN FLAG"}</span>
          <span class="f1-circuit-chip">${c.flag} R${Math.min(20, state.raceIdx + (rw.phase === "finished" ? 0 : 1))}/20 ${esc(c.short)}</span>
          <span class="f1-fl-chip" id="rw-fl-info" style="display:${rw.fastestLap.driver ? "inline-block" : "none"};">${rw.fastestLap.driver ? `FL ${esc(rw.fastestLap.driver)}` : ""}</span>
        </div>

        <div class="f1-top-group">
          <div class="rw-forecast-strip" style="height:22px;padding:2px 5px;">${forecastBarsHtml}</div>
          <span id="rw-live-weather" style="font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:500;color:#d6d8e3;white-space:nowrap;">${weatherTxt} ${wetPct}%</span>
        </div>

        ${topRightControls}
      </div>

      <div class="f1-race-stage">
        <aside class="f1-tower">
          <div class="f1-tower-head">
            <div>
              <div class="f1-tower-lap-lbl">LAP</div>
              <div class="f1-tower-lap-num" id="rw-lap-text">${towerHeaderVal}</div>
            </div>
            <span class="f1-tower-cols">TYRE • INT</span>
          </div>
          <div class="f1-tower-list" id="rw-timing-tower">
            ${sortedCars.map((car, i) => buildTimingTowerRow(car, i, sortedCars, leader, rw.phase)).join("")}
          </div>
        </aside>

        <div class="f1-pitwall-col">
          <div class="f1-radar-stage">
            <canvas id="rw-radar-canvas" width="760" height="240"></canvas>
            <div class="rw-radar-overlay-hud">
              <span class="rw-radar-pill" style="border-radius:2px;font-weight:500;">${esc(c.short.toUpperCase())} • ${rw.totalLaps} LAPS</span>
              <span class="rw-radar-pill" style="border-radius:2px;font-weight:500;">MIN ${rw.mandatoryStops} PIT${rw.mandatoryStops > 1 ? "S" : ""} • 2 DRY COMPOUNDS</span>
            </div>
            <div class="rw-broadcast-toast" id="rw-broadcast-toast" style="display:none;"></div>
          </div>

          ${contextBar}

          <div class="f1-cars-row">
            ${driverPanel(d1Car)}
            ${driverPanel(d2Car)}
          </div>

          <div class="f1-log-ticker" id="rw-log-feed">
            ${rw.logs.slice(0, 12).map((l) => `<div class="rw-log-item log-${l.type || "info"}">${esc(l.text)}</div>`).join("") || "<div>Select your Qualifying Run Plan and start Qualifying.</div>"}
          </div>
        </div>
      </div>
    `;

    drawRadarCanvas(performance.now());
    if (rw.phase === "racing") {
      rw.shellBuilt = true;
      if (rw.pitWindow) renderPitStopOverlay();
      else if (rw.activeRadio) renderRadioOverlay();
      if (!rwRafId) startRaceLoop();
    } else if (rw.phase === "quali_live") {
      if (!rwRafId) resumeQualiLoop();
    }

    const backHubBtn = document.getElementById("rw-back-hub");
    if (backHubBtn) {
      backHubBtn.addEventListener("click", () => {
        seasonScreen = "hub";
        renderSeasonTab();
      });
    }

    const sqBtn = document.getElementById("rw-start-quali");
    if (sqBtn) sqBtn.addEventListener("click", startInteractiveQualifying);
    const qBtn = document.getElementById("rw-run-quali");
    if (qBtn) qBtn.addEventListener("click", runQualifying);
    contentEl.querySelectorAll("[data-qstrat]").forEach((b) =>
      b.addEventListener("click", () => { rw.qualiStrat = b.dataset.qstrat; renderSeasonTab(); })
    );

    const replayBcBtn = document.getElementById("rw-replay-bc");
    if (replayBcBtn) replayBcBtn.addEventListener("click", () => playPreRaceBroadcast(0));
    const openPodBtn = document.getElementById("rw-open-podium");
    if (openPodBtn) openPodBtn.addEventListener("click", openPostRaceModal);

    const sBtn = document.getElementById("rw-start-race");
    if (sBtn) sBtn.addEventListener("click", startLiveRace);
    const pBtn = document.getElementById("rw-pause");
    if (pBtn) pBtn.addEventListener("click", () => {
      if (rw.activeRadio || rw.pitWindow) return;
      rw.paused = !rw.paused;
      pBtn.textContent = rw.paused ? "▶ Resume" : "⏸ Pause";
    });
    contentEl.querySelectorAll("[data-spd]").forEach((b) =>
      b.addEventListener("click", () => {
        rw.speedMult = Number(b.dataset.spd);
        contentEl.querySelectorAll("[data-spd]").forEach((x) => x.classList.toggle("active-mode", x === b));
      })
    );
    const nxBtn = document.getElementById("rw-next-gp");
    if (nxBtn) nxBtn.addEventListener("click", () => {
      if (state.raceIdx >= 20) {
        rw = null;
        seasonScreen = "hub";
        renderSeasonTab();
      } else {
        initRaceWeekend();
        seasonScreen = "hub";
        renderSeasonTab();
      }
    });

    contentEl.querySelectorAll("[data-st1]").forEach((b) =>
      b.addEventListener("click", () => {
        rw.startTyreD1 = b.dataset.st1;
        if (d1Car) { d1Car.tyre = rw.startTyreD1; d1Car.compoundsUsed = new Set([rw.startTyreD1]); }
        renderSeasonTab();
      })
    );
    contentEl.querySelectorAll("[data-st2]").forEach((b) =>
      b.addEventListener("click", () => {
        rw.startTyreD2 = b.dataset.st2;
        if (d2Car) { d2Car.tyre = rw.startTyreD2; d2Car.compoundsUsed = new Set([rw.startTyreD2]); }
        renderSeasonTab();
      })
    );
    contentEl.querySelectorAll("[data-pace]").forEach((b) =>
      b.addEventListener("click", () => {
        const [k, p] = b.dataset.pace.split(":");
        const car = rw.cars.find((x) => x.key === k);
        if (car && !car.dnf) {
          car.pace = p;
          syncPitWallButtons();
        }
      })
    );
    contentEl.querySelectorAll("[data-ers-toggle]").forEach((b) =>
      b.addEventListener("click", () => {
        const k = b.dataset.ersToggle;
        const car = rw.cars.find((x) => x.key === k);
        if (car && !car.dnf) {
          car.ersMode = car.ersMode === "overtake" ? "auto" : car.ers >= 10 ? "overtake" : "auto";
          if (car.ersMode === "overtake" && sfx) sfx.drsOpen();
          syncPitWallButtons();
        }
      })
    );
    contentEl.querySelectorAll("[data-team-order]").forEach((b) =>
      b.addEventListener("click", () => {
        const ord = b.dataset.teamOrder;
        rw.teamOrder = ord;
        if (ord === "swap") {
          pushRaceLog(`PIT WALL: "Swap positions when within range — let your teammate through."`, "radio");
          if (sfx && sfx.radioBeep) sfx.radioBeep();
        } else if (ord === "hold") {
          pushRaceLog(`PIT WALL: "Hold positions, bring both cars home cleanly."`, "radio");
        }
        syncPitWallButtons();
      })
    );
    contentEl.querySelectorAll("[data-pitstep]").forEach((b) =>
      b.addEventListener("click", () => {
        const [k, deltaStr] = b.dataset.pitstep.split(":");
        const delta = Number(deltaStr);
        const car = rw.cars.find((x) => x.key === k);
        if (!car || car.dnf) return;
        const minL = Math.max(1, rw.leaderLap);
        const maxL = rw.totalLaps - 1;
        const curL = car.pitLap || Math.min(maxL, Math.max(minL, Math.floor(rw.totalLaps / 2)));
        car.pitLap = Math.max(minL, Math.min(maxL, curL + delta));
        if (rw.phase === "grid_ready") renderSeasonTab();
        else { syncPitWallButtons(); updateRaceLiveDOM(); }
      })
    );
    contentEl.querySelectorAll("[data-pitnow]").forEach((b) =>
      b.addEventListener("click", () => {
        const k = b.dataset.pitnow;
        const car = rw.cars.find((x) => x.key === k);
        if (!car || car.dnf) return;
        car.pitLap = Math.max(1, rw.leaderLap);
        if (!car.pitQueue) {
          car.pitQueue = rw.wetness >= 68 ? "W" : rw.wetness >= 26 ? "I" : car.tyre === "S" ? "M" : "S";
        }
        pushRaceLog(`PIT WALL: "BOX THIS LAP ${car.short}! End of L${car.pitLap} for ${TYRES[car.pitQueue].name}s."`, "radio");
        if (sfx && sfx.radioBeep) sfx.radioBeep();
        syncPitWallButtons();
        updateRaceLiveDOM();
      })
    );
    contentEl.querySelectorAll("[data-stagger]").forEach((b) =>
      b.addEventListener("click", () => {
        const d1 = rw.cars.find((x) => x.key === "D1");
        const d2 = rw.cars.find((x) => x.key === "D2");
        if (d1 && d2 && !d2.dnf) {
          d2.pitLap = Math.min(rw.totalLaps - 1, (d1.pitLap || rw.leaderLap) + 1);
          pushRaceLog(`PIT WALL: Staggered pit plan — D1 L${d1.pitLap || rw.leaderLap}, D2 L${d2.pitLap}.`, "radio");
          if (sfx) sfx.correct();
          if (rw.phase === "grid_ready") renderSeasonTab();
          else { syncPitWallButtons(); updateRaceLiveDOM(); }
        }
      })
    );
    contentEl.querySelectorAll("[data-box]").forEach((b) =>
      b.addEventListener("click", () => {
        const [k, t] = b.dataset.box.split(":");
        const car = rw.cars.find((x) => x.key === k);
        if (car && !car.dnf) {
          if (car.pitQueue === t) {
            car.pitQueue = null;
            pushRaceLog(`PIT WALL: Cancelled scheduled pit stop for ${car.short}.`, "radio");
          } else {
            car.pitQueue = t;
            const minL = Math.max(1, rw.leaderLap);
            const maxL = rw.totalLaps - 1;
            if (!car.pitLap || car.pitLap < minL) {
              if ((t === "I" || t === "W") && rw.weather.rainStart > minL) {
                car.pitLap = Math.min(maxL, Math.max(minL, rw.weather.rainStart - 1));
              } else {
                car.pitLap = Math.min(maxL, rw.phase === "grid_ready" ? Math.floor(rw.totalLaps / 2) : minL);
              }
            }
            pushRaceLog(`PIT WALL: Scheduled ${car.short} -> End of L${car.pitLap} for ${TYRES[car.pitQueue].name}s.`, "radio");
            if (sfx && sfx.radioBeep) sfx.radioBeep();
          }
          if (rw.phase === "grid_ready") renderSeasonTab();
          else { syncPitWallButtons(); updateRaceLiveDOM(); }
        }
      })
    );
  }

  // =========================================================
  // TAB 6: CARD VAULT MUSEUM & HALL OF FAME LEGEND "WOW" SHOWCASE
  // =========================================================
  const LEGEND_LORE = {
    senna: {
      title: "THE RAIN MASTER & QUALIFYING GENIUS",
      moment: "1993 Donington Park — 5th to 1st on Lap 1 in torrential rain",
      quote: "“If you no longer go for a gap that exists, you are no longer a racing driver.”",
      note: "Unmatched raw one-lap speed (65 poles), 6 Monaco victories, and the undisputed #1 99 OVR GOAT in Gran F1.",
    },
    michael_schumacher: {
      title: "THE RED BARON OF MARANELLO",
      moment: "2000–2004 — 5 Consecutive World Championships with Scuderia Ferrari",
      quote: "“Once something is a passion, the motivation is there.”",
      note: "Redefined F1 fitness, engineering teamwork, and relentless qualifying-pace race stints across 91 Grand Prix victories.",
    },
    hamilton: {
      title: "THE CENTURY KING OF FORMULA 1",
      moment: "2008 Silverstone — Won by 68 seconds in blinding British rain",
      quote: "“Still I Rise — every single lap is a chance to rewrite history.”",
      note: "All-time record holder for Grand Prix victories and pole positions, blending silky wet-weather mastery with iron racecraft.",
    },
    max_verstappen: {
      title: "SUPREME DOMINANCE OF THE GROUND-EFFECT ERA",
      moment: "2023 Season — 19 Grand Prix Wins in a Single Year (10 Straight)",
      quote: "“Simply lovely. We never settle — we push every single corner.”",
      note: "Relentless precision, fearless late braking, and machine-like metronomic pace in dry or monsoon conditions.",
    },
    prost: {
      title: "THE PROFESSOR",
      moment: "4 World Championships across McLaren & Williams",
      quote: "“Win the race at the slowest possible speed — think three stints ahead.”",
      note: "Master of tyre preservation, race strategy, and surgical overtaking against the fiercest grid in F1 history.",
    },
    fangio: {
      title: "EL MAESTRO — THE ORIGINAL FIVE-TIME KING",
      moment: "1957 Nürburgring — Broke the lap record 9 times to hunt down Ferrari",
      quote: "“You must always strive to be the best, but never believe you are.”",
      note: "Won 5 World Championships with 4 different constructors (Alfa Romeo, Maserati, Mercedes, Ferrari) at a 46% win rate.",
    },
    vettel: {
      title: "FOUR-TIME CONSECUTIVE WORLD CHAMPION",
      moment: "2013 — 9 Consecutive Grand Prix Victories to seal Championship #4",
      quote: "“You have to remember these days — there is no guarantee they will last forever.”",
      note: "Youngest Formula 1 World Champion in history, dominant in blown-diffuser qualifying and race management.",
    },
    alonso: {
      title: "EL NANO — THE ULTIMATE RACECRAFT TACTICIAN",
      moment: "2005 Imola — Held off Schumacher for 13 breathless final laps",
      quote: "“Leave the space! All the time you have to leave the space!”",
      note: "Dethroned Ferrari's dynasty with Renault and remains one of the sharpest wheel-to-wheel thinkers to ever sit in an F1 cockpit.",
    },
    lauda: {
      title: "THE COMPUTER — COURAGE INCARNATE",
      moment: "1976 Monza — Returned to race just 42 days after his Nürburgring crash",
      quote: "“From success you learn absolutely nothing. From failure you learn everything.”",
      note: "3× World Champion for Ferrari and McLaren whose analytical setup genius changed F1 engineering forever.",
    },
    clark: {
      title: "THE FLYING SCOT",
      moment: "1963 & 1965 — Master of Lotus & Grand Chelem perfection",
      quote: "Pure natural balance — fast in anything with four wheels.",
      note: "Holder of 8 career Grand Chelems (Pole, Win, Fastest Lap, Led Every Lap) — revered by rival champions as pure artistry.",
    },
    stewart: {
      title: "SIR JACKIE — CHAMPION & SAFETY PIONEER",
      moment: "1968 Nürburgring — Won by over 4 minutes in dense fog and rain",
      quote: "Smoothness is speed — never fight the car.",
      note: "3× World Champion whose relentless crusade for track safety saved generations of Formula 1 drivers.",
    },
    piquet: {
      title: "THE TURBO-ERA TACTICIAN",
      moment: "1986 Hungary — Iconic outside drift overtake on Senna into Turn 1",
      quote: "Mind games, mechanical sympathy, and fearless turbo power.",
      note: "3× World Champion with Brabham and Williams, famed for technical setup mastery and daring overtakes.",
    },
  };

  function getLegendLore(c) {
    if (LEGEND_LORE[c.id]) return LEGEND_LORE[c.id];
    const span = c.yrs.length ? `${c.yrs[0]}–${c.yrs[c.yrs.length - 1]}` : "F1 Era";
    return {
      title: c.wdc > 0 ? `${c.wdc}× FORMULA 1 WORLD CHAMPION` : "FORMULA 1 GRAND PRIX ICON",
      moment: `${span} — ${c.w} GP Victories & ${c.p} Podiums across ${c.t.slice(0, 3).join(", ")}`,
      quote: `“Forged across ${c.yrs.length} unforgettable Formula 1 seasons at the absolute limit.”`,
      note: `Inducted into the Gran F1 Hall of Fame Vault (${c.baseOvr} OVR ${c.tier.toUpperCase()}) representing ${c.nat} motorsport heritage.`,
    };
  }

  function openLegendShowcase(c) {
    clearWalkoutTimers();
    const isGoat = c.baseOvr >= 97;
    const isIcon = c.tier === "icon";
    const hex = isIcon ? "#f5d061" : c.tier === "hero" ? "#b855ff" : "#4ea8de";
    const lore = getLegendLore(c);
    const span = c.yrs.length ? `${c.yrs[0]}–${c.yrs[c.yrs.length - 1]}` : "";
    const debutYr = c.yrs[0] || "—";

    packModal.classList.remove("hidden");
    packModal.classList.add("cinema-fullscreen");
    walkoutCard.classList.remove("signing-mode");
    walkoutCard.classList.add("cinema-mode");
    walkoutCard.innerHTML = `
      <div class="wk-theater ${isGoat ? "goat-mode" : ""}" id="wk-leg-theater" style="--wk-col:${hex};">
        <div class="wk-tunnel-bg revealed"></div>
        <div class="wk-flare-pillar left on"></div>
        <div class="wk-flare-pillar right on"></div>
        <div class="wk-floor-glow"></div>
        <div class="wk-vignette"></div>
        <canvas class="wk-fx-canvas" id="wk-leg-canvas"></canvas>
        <div class="wk-flash-overlay pop" id="leg-flash"></div>
        <div class="wk-ui-layer">
          <div style="width:100%;max-width:1240px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="wk-crest-badge">${isGoat ? "👑 97+ GOAT HALL OF FAME" : isIcon ? "👑 F1 ICON HALL OF FAME" : `⭐ ${c.tier.toUpperCase()} VAULT INSPECTOR`}</span>
              <span style="font-size:13px;font-weight:800;color:#d6d3de;">${flagOf(c.nat)}${esc(c.nat)} • ${esc(span)}</span>
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="ctrl-btn" id="leg-replay-wk">🎬 Replay Stadium Walkout</button>
              <button type="button" class="ctrl-btn primary" id="leg-close">Close Showcase ✕</button>
            </div>
          </div>

          <div class="walkout-stage">
            <div class="leg-wow-stage">
              <div class="leg-wow-card-orbit" id="leg-card-wrap">
                <div class="leg-wow-ring"></div>
                <div style="width:270px;position:relative;z-index:3;">${renderCardHtml(c, { flip: true })}</div>
              </div>

              <div class="leg-wow-dossier">
                <div style="font-size:11.5px;font-weight:900;letter-spacing:0.18em;color:${hex};text-transform:uppercase;">${esc(lore.title)}</div>
                <div style="font-size:clamp(26px,3.6vw,42px);font-weight:900;color:#fff;line-height:1.05;">${esc(c.n)}</div>
                <div class="leg-walkout-legacy-pill" style="align-self:flex-start;">🏆 ${esc(lore.moment)}</div>
                <div class="leg-wow-quote">${esc(lore.quote)}</div>
                <div style="font-size:13.5px;color:#d8d5e0;line-height:1.45;">${esc(lore.note)}</div>
                <div style="font-size:12px;color:#b8b4c4;"><strong>Constructors:</strong> ${c.t.map(esc).join(" • ")}</div>
                <div class="leg-wow-timeline">
                  <div class="leg-wow-milestone"><strong id="leg-m-debut">${debutYr}</strong><span>F1 Debut</span></div>
                  <div class="leg-wow-milestone"><strong id="leg-m-wdc">0</strong><span>World Titles</span></div>
                  <div class="leg-wow-milestone"><strong id="leg-m-wins">0</strong><span>GP Wins</span></div>
                  <div class="leg-wow-milestone"><strong id="leg-m-pods">0</strong><span>Podiums</span></div>
                </div>
              </div>
            </div>
          </div>

          <div class="walkout-tease" style="font-size:12.5px;color:#d8d4de;">MOVE CURSOR OVER THE CARD FOR 3D PRISM INSPECT • HALL OF FAME ARCHIVE</div>
        </div>
      </div>
    `;

    bindHoloTilt(document.getElementById("leg-card-wrap"));
    setTimeout(() => {
      const fl = document.getElementById("leg-flash");
      if (fl) fl.classList.remove("pop");
    }, 95);

    const fx = startWalkoutCanvas(document.getElementById("wk-leg-canvas"), hex, isGoat ? 1.85 : isIcon ? 1.4 : 1.0, "tunnel");
    fx.setWarp(0.38);
    fx.burst(isGoat ? 150 : 95, 1.35, true);
    if (sfx) {
      if (isGoat && sfx.goatThunder) sfx.goatThunder();
      else if (sfx.poleFanfare) sfx.poleFanfare();
    }

    // Animate career milestone counters ticking up dramatically!
    const animNum = (id, target, dur = 850) => {
      const el = document.getElementById(id);
      if (!el) return;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / dur);
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
        if (t < 1 && document.getElementById(id)) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    animNum("leg-m-wdc", c.wdc, 700);
    animNum("leg-m-wins", c.w, 950);
    animNum("leg-m-pods", c.p, 1100);

    document.getElementById("leg-close").addEventListener("click", () => {
      closeCinemaModal();
    });
    document.getElementById("leg-replay-wk").addEventListener("click", () => {
      const fillers = allCards.filter((x) => x.id !== c.id && x.tier === "silver").slice(0, 2);
      openWalkoutTheater(PACKS[3], [c, fillers[0] || c, fillers[1] || c], 0, true);
    });
  }

  let vaultQuery = "";
  let vaultTier = "";
  let vaultFilter = "all"; // all | owned | locked
  let vaultLimit = 48;

  function renderVaultTab() {
    const ownedSet = new Set(state.club);
    const tierOrder = ["icon", "hero", "rare", "silver", "bronze"];
    const tierStats = tierOrder.map((t) => {
      const total = allCards.filter((c) => c.tier === t).length;
      const have = allCards.filter((c) => c.tier === t && ownedSet.has(c.id)).length;
      return { t, total, have };
    });

    const sennaCard = cardById.get("senna") || allCards.find((c) => c.tier === "icon");

    contentEl.innerHTML = `
      <div class="vault-header-bar">
        <div>
          <h3 style="font-size:15px;margin:0;">🏛️ F1 Card Museum &amp; Hall of Fame Vault <span style="color:#ffe066;">(${ownedSet.size} / ${allCards.length} Collected)</span></h3>
          <small style="color:var(--text-secondary);">Inspect unlocked drivers &amp; trigger full-screen Legend WOW Showcases, or scout locked silhouettes still waiting in packs!</small>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <button type="button" class="ctrl-btn primary" id="vault-demo-legend" style="padding:6px 12px;font-size:12px;">👑 Demo Senna GOAT Showcase</button>
        </div>
      </div>

      <div class="cq-card" style="max-width:100%;padding:8px 12px;gap:8px;flex-shrink:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div class="vault-tier-pills">
            ${tierStats
              .map(({ t, total, have }) => `<span class="vault-tier-chip" data-vault-chip="${t}" style="cursor:pointer;">${t === "icon" ? "👑" : t === "hero" ? "🟣" : t === "rare" ? "🔵" : t === "silver" ? "⚪" : "🟤"} ${t.toUpperCase()}: <strong>${have}/${total}</strong></span>`)
              .join("")}
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <input id="vault-search" type="text" value="${esc(vaultQuery)}" placeholder="Search name, code, team..." style="padding:5px 9px;border-radius:8px;border:1px solid rgba(255,255,255,0.16);background:rgba(0,0,0,0.4);color:#fff;font-size:12px;" />
            <select id="vault-filter" style="padding:5px 9px;border-radius:8px;border:1px solid rgba(255,255,255,0.16);background:rgba(16,16,22,0.9);color:#fff;font-size:12px;">
              <option value="all" ${vaultFilter === "all" ? "selected" : ""}>All Cards</option>
              <option value="owned" ${vaultFilter === "owned" ? "selected" : ""}>Owned Only ✓</option>
              <option value="locked" ${vaultFilter === "locked" ? "selected" : ""}>Locked / Unopened 🔒</option>
            </select>
            <select id="vault-tier" style="padding:5px 9px;border-radius:8px;border:1px solid rgba(255,255,255,0.16);background:rgba(16,16,22,0.9);color:#fff;font-size:12px;">
              <option value="">All Tiers</option>
              <option value="icon" ${vaultTier === "icon" ? "selected" : ""}>ICON &amp; GOAT (91+)</option>
              <option value="hero" ${vaultTier === "hero" ? "selected" : ""}>HERO (84–90)</option>
              <option value="rare" ${vaultTier === "rare" ? "selected" : ""}>RARE (75–83)</option>
              <option value="silver" ${vaultTier === "silver" ? "selected" : ""}>SILVER (68–74)</option>
              <option value="bronze" ${vaultTier === "bronze" ? "selected" : ""}>BRONZE (&lt;68)</option>
            </select>
          </div>
        </div>
      </div>

      <div class="fut-scroll-pane">
        <div class="fut-cards-grid" id="vault-grid"></div>
        <div class="fut-catalog-footer" id="vault-footer"></div>
      </div>
    `;

    const gridEl = document.getElementById("vault-grid");
    const footerEl = document.getElementById("vault-footer");

    const renderVaultGrid = () => {
      if (!gridEl) return;
      const q = norm(vaultQuery);
      const list = allCards
        .filter((c) => {
          if (vaultTier && c.tier !== vaultTier) return false;
          if (vaultFilter === "owned" && !ownedSet.has(c.id)) return false;
          if (vaultFilter === "locked" && ownedSet.has(c.id)) return false;
          if (q && !c.searchKey.includes(q)) return false;
          return true;
        })
        .sort((a, b) => b.baseOvr - a.baseOvr || b.w - a.w || a.n.localeCompare(b.n));

      const shown = list.slice(0, vaultLimit);
      if (!shown.length) {
        gridEl.innerHTML = `<div class="fut-empty-state">No drivers match your filter.</div>`;
      } else {
        gridEl.innerHTML = shown
          .map((c) => {
            const isOwned = ownedSet.has(c.id);
            const eff = isOwned ? getEffectiveCard(c.id) : c;
            const isLegend = c.tier === "icon";
            if (isOwned) {
              return `<div style="position:relative;cursor:pointer;" data-inspect-vault="${c.id}" title="Click for Fullscreen ${isLegend ? "Legend WOW Showcase" : "Card Inspector"}">
                ${isLegend ? `<span class="vault-legend-badge">👑 LEGEND FX</span>` : ""}
                ${renderCardHtml(eff)}
              </div>`;
            }
            return `<div style="position:relative;cursor:pointer;" data-locked-vault="${c.id}" title="${isLegend ? "Click to preview Legend Hall of Fame Dossier!" : "Find in Pack Café or Brand Central"}">
              ${renderCardHtml(c).replace('class="fut-card ', 'class="fut-card vault-locked ')}
              <div class="vault-lock-overlay">
                <span style="font-size:20px;">🔒</span>
                <span style="font-size:10.5px;font-weight:900;letter-spacing:0.08em;color:#fff;">UNOPENED</span>
                ${isLegend ? `<span style="font-size:9.5px;color:#ffe066;font-weight:800;">Click for Lore ✨</span>` : ""}
              </div>
            </div>`;
          })
          .join("");
      }

      bindHoloTilt(gridEl);
      gridEl.querySelectorAll("[data-inspect-vault]").forEach((el) => {
        el.addEventListener("click", () => {
          const card = getEffectiveCard(el.dataset.inspectVault);
          if (card) openLegendShowcase(card);
        });
      });
      gridEl.querySelectorAll("[data-locked-vault]").forEach((el) => {
        el.addEventListener("click", () => {
          const card = cardById.get(el.dataset.lockedVault);
          if (card && card.tier === "icon") {
            openLegendShowcase(card);
          } else {
            if (typeof window.openPaddockGame === "function") window.openPaddockGame("fut", { futTab: "packs" });
            else window.switchFutTab("packs");
          }
        });
      });

      if (footerEl) {
        const rem = list.length - shown.length;
        footerEl.innerHTML = `
          <span>Showing <strong>${shown.length}</strong> of <strong>${list.length}</strong> drivers (${allCards.length} total)</span>
          ${rem > 0 ? `<div style="display:flex;gap:6px;">
            <button type="button" class="ctrl-btn" id="vault-load-more">Load +48 (${rem} left)</button>
            <button type="button" class="ctrl-btn" id="vault-show-all">Show All (${list.length})</button>
          </div>` : ""}
        `;
        const moreBtn = document.getElementById("vault-load-more");
        if (moreBtn) moreBtn.addEventListener("click", () => { vaultLimit += 48; renderVaultGrid(); });
        const allBtn = document.getElementById("vault-show-all");
        if (allBtn) allBtn.addEventListener("click", () => { vaultLimit = list.length; renderVaultGrid(); });
      }
    };

    renderVaultGrid();

    const demoBtn = document.getElementById("vault-demo-legend");
    if (demoBtn && sennaCard) demoBtn.addEventListener("click", () => openLegendShowcase(sennaCard));
    const vs = document.getElementById("vault-search");
    if (vs) vs.addEventListener("input", () => { vaultQuery = vs.value; vaultLimit = 48; renderVaultGrid(); });
    const vf = document.getElementById("vault-filter");
    if (vf) vf.addEventListener("change", () => { vaultFilter = vf.value; vaultLimit = 48; renderVaultGrid(); });
    const vt = document.getElementById("vault-tier");
    if (vt) vt.addEventListener("change", () => { vaultTier = vt.value; vaultLimit = 48; renderVaultGrid(); });

    contentEl.querySelectorAll("[data-vault-chip]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const t = chip.dataset.vaultChip;
        vaultTier = vaultTier === t ? "" : t;
        vaultLimit = 48;
        if (vt) vt.value = vaultTier;
        renderVaultGrid();
      });
    });
  }

  function syncFutBackdrop() {
    const viewFut = document.getElementById("view-fut");
    if (!viewFut || viewFut.classList.contains("hidden") || typeof window.updateStageBackdrop !== "function") return;
    if (activeTab === "season") {
      const c = (rw && rw.circuit) || circuits.find((x) => x.id === state.calendar[state.raceIdx]) || circuits[0];
      window.updateStageBackdrop("fut", {
        futTab: "season",
        circuitId: c ? c.id : "",
        circuitSvg: c ? c.svgPath : "",
        wetness: rw ? rw.wetness : 0,
      });
    } else {
      window.updateStageBackdrop("fut", { futTab: activeTab });
    }
  }
  window.syncFutBackdrop = syncFutBackdrop;

  function render() {
    updatePills();
    if (contentEl) {
      contentEl.classList.toggle("is-season-screen", activeTab === "season");
      contentEl.classList.toggle("is-packs-screen", activeTab === "packs");
    }
    if (activeTab !== "season") {
      stopRaceLoop();
      stopMinigameLoop();
      clearOverlayHost();
    }
    if (activeTab === "squad") renderSquadTab();
    else if (activeTab === "packs") renderPacksTab();
    else if (activeTab === "market") renderMarketTab();
    else if (activeTab === "vault") renderVaultTab();
    else if (activeTab === "season") {
      if (rw && rw.phase === "racing") rw.shellBuilt = false;
      renderSeasonTab();
    } else renderClubTab();
    bindHoloTilt(contentEl);
    syncFutBackdrop();
  }

  window.getActiveFutTab = () => activeTab;
  window.switchFutTab = (tabKey) => {
    activeTab = tabKey;
    render();
  };

  function resetConfirmUi() {
    if (settingsResetBtn) settingsResetBtn.classList.remove("hidden");
    if (settingsResetConfirm) settingsResetConfirm.classList.add("hidden");
    if (settingsResetCancel) settingsResetCancel.classList.add("hidden");
  }

  function openSettingsModal() {
    if (!settingsModal) return;
    resetConfirmUi();
    updatePills();
    settingsModal.classList.remove("hidden");
  }

  function closeSettingsModal() {
    if (!settingsModal) return;
    resetConfirmUi();
    settingsModal.classList.add("hidden");
  }

  if (settingsBtn) settingsBtn.addEventListener("click", openSettingsModal);
  if (settingsCloseBtn) settingsCloseBtn.addEventListener("click", closeSettingsModal);
  if (settingsModal) {
    settingsModal.addEventListener("click", (e) => {
      if (e.target === settingsModal) closeSettingsModal();
    });
  }
  if (settingsResetBtn) {
    settingsResetBtn.addEventListener("click", () => {
      settingsResetBtn.classList.add("hidden");
      if (settingsResetConfirm) settingsResetConfirm.classList.remove("hidden");
      if (settingsResetCancel) settingsResetCancel.classList.remove("hidden");
    });
  }
  if (settingsResetCancel) settingsResetCancel.addEventListener("click", resetConfirmUi);
  if (settingsResetConfirm) {
    settingsResetConfirm.addEventListener("click", () => {
      state = activeProfile === "dev" ? createDevState() : createInitialState();
      seasonScreen = "hub";
      saveState();
      initRaceWeekend();
      closeSettingsModal();
      render();
    });
  }

  const viewFutEl = document.getElementById("view-fut");
  if (viewFutEl && typeof MutationObserver !== "undefined") {
    let wasHidden = viewFutEl.classList.contains("hidden");
    const obs = new MutationObserver(() => {
      const isHidden = viewFutEl.classList.contains("hidden");
      if (isHidden === wasHidden) return;
      wasHidden = isHidden;
      if (isHidden) {
        stopRaceLoop();
        stopMinigameLoop();
        clearOverlayHost();
      } else if (activeTab === "season" && rw) {
        if (rw.phase === "racing") {
          rw.shellBuilt = false;
          renderSeasonTab();
        } else if (rw.phase === "quali_live") {
          resumeQualiLoop();
        }
      }
    });
    obs.observe(viewFutEl, { attributes: true, attributeFilter: ["class"] });
  }

  profileBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.profile === "dev" ? "dev" : "normal";
      if (next === activeProfile) return;
      activeProfile = next;
      localStorage.setItem(FUT_PROFILE_KEY, activeProfile);
      state = loadProfileState(activeProfile);
      seasonScreen = "hub";
      resetConfirmUi();
      initRaceWeekend();
      render();
    });
  });

  render();
})();
