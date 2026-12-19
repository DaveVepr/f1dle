// F1 Ultimate Team 3.0: Senna 99 GOAT, Hardcore Economy & Odds, FIFA Walkouts,
// Zero-Lag 6/10-Lap Interactive Pit-Wall Racing & Mandatory Pit Rules

(function () {
  const drivers = window.F1_DRIVERS || [];
  const circuits = window.F1_CIRCUITS || [];
  const portraits = window.F1_PORTRAITS || {};
  const weekend = window.F1Weekend;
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

  const badgeCache = new Map();
  function helmetSvg(c) {
    if (badgeCache.has(c.id)) return badgeCache.get(c.id);
    const initials = c.n
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    const svg = fullWalkout(c) ? kitArt.helmet(kitArt.get(c)) : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <rect width="80" height="80" fill="#181415"/>
      <circle cx="40" cy="40" r="28" fill="${c.color}" stroke="#ffffff" stroke-width="2.5"/>
      <path d="M22 34 h36 v11 a18 18 0 0 1 -36 0 z" fill="#111111" opacity="0.88"/>
      <text x="40" y="44" font-family="sans-serif" font-size="11" font-weight="900" fill="#ffffff" text-anchor="middle">${initials}</text>
    </svg>`;
    const url = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svg)));
    badgeCache.set(c.id, url);
    return url;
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
    const fallback = helmetSvg(c);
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
            <span class="fut-tier-tag">${rarityOf(c).toUpperCase()}</span>
            ${c.boost ? `<span class="fut-train-badge">+${c.boost} OVR</span>` : ""}
          </div>
          <div class="fut-avatar-wrap" style="border-color:${c.color};background-image:url('${fallback}');background-size:cover;">
            ${c.portrait ? `<img class="fut-avatar-img" loading="lazy" decoding="async" src="${esc(c.portrait)}" alt="${esc(c.n)}" onerror="this.style.display='none';" />` : ""}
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
  // TAB 2: PACK CAFÉ — F1 BROADCAST PACKS & WALKOUT ENGINE
  // =========================================================
  // Weights are percentages for each of the three slots. The shop and the
  // draw share this table so the odds displayed always match the pack.
  const PACKS = [
    { id: "bronze", tag: "Entry tier", name: "Bronze Starter", price: 250,
      slots: Array(3).fill({ bronze: 88, silver: 11, rare: 1 }) },
    { id: "silver", tag: "Paddock tier", name: "Silver GP", price: 750,
      slots: Array(3).fill({ bronze: 55, silver: 38, rare: 6.5, hero: 0.5 }) },
    { id: "gold", tag: "Elite tier", name: "Gold Elite", price: 2200,
      slots: [{ rare: 72, hero: 25, icon: 3 }, ...Array(2).fill({ silver: 38, rare: 53, hero: 8, icon: 1 })] },
    { id: "icon", tag: "Hall of Fame", name: "ICON Legend", price: 12000,
      slots: [{ hero: 65, icon: 35 }, { rare: 55, hero: 37, icon: 8 }, { rare: 65, hero: 30, icon: 5 }] },
  ];
  const kitArt = window.F1Kits;
  const liteKey = "f1_fut_lite";
  const liteToggle = document.getElementById("fut-lite");
  let lowFx = localStorage.getItem(liteKey) === "on";
  const setEffects = () => {
    liteToggle.checked = lowFx;
    packModal.classList.toggle("fut-lite", lowFx);
    contentEl.classList.toggle("fut-lite", lowFx);
    document.getElementById("rw-radio-host").classList.toggle("fut-lite", lowFx);
  };
  setEffects();
  liteToggle.onchange = () => {
    lowFx = liteToggle.checked;
    localStorage.setItem(liteKey, lowFx ? "on" : "off");
    setEffects();
    if (radar && radar.canvas.isConnected) {
      radar.resize = true;
      drawRadarCanvas(performance.now());
    }
  };
  const tiers = {
    bronze: { label: "Bronze", color: "#f6ab76", power: 0.3 },
    silver: { label: "Silver", color: "#c7daee", power: 0.45 },
    rare:   { label: "Rare",   color: "#53ceff", power: 0.7 },
    hero:   { label: "Hero",   color: "#ca8cff", power: 0.96 },
    icon:   { label: "Icon",   color: "#ffeaac", power: 1.16 },
    goat:   { label: "GOAT",   color: "#ffcf57", power: 1.4 },
  };
  const ratingOf = c => c.ovr ?? c.baseOvr;
  const rarityOf = c => c.baseOvr >= 97 ? "goat" : c.tier;
  const fullWalkout = c => c.tier === "icon" || c.tier === "hero";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pools = Object.fromEntries(Object.keys(tiers).map(t => [t, allCards.filter(c => c.tier === t)]));
  const pickOne = list => list[Math.floor(Math.random() * list.length)];

  let walkoutTimers = [];
  let releaseCanvas = null;
  let releaseSequence = null;

  function clearWalkoutTimers() {
    walkoutTimers.forEach(clearTimeout);
    walkoutTimers = [];
    releaseSequence?.();
    releaseSequence = null;
    releaseCanvas?.();
    releaseCanvas = null;
  }

  // Interactive 3D holographic mouse-tilt + dynamic specular glare for all FUT cards
  function bindHoloTilt(root) {
    if (!root || lowFx || reducedMotion.matches || !window.matchMedia("(any-hover: hover)").matches) return;
    root.querySelectorAll(".fut-card, .wk-ticket").forEach((card) => {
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

  // One bounded, transparent particle layer per modal. Use CSS pixels for
  // motion even when the backing buffer is downscaled on large screens.
  function startWalkoutCanvas(canvas, initialColor, intensity = 1, mode = "tunnel") {
    const noop = () => {};
    const idle = { burst: noop, setColor: noop, setWarp: noop, setPyro: noop, spawnCoinShower: noop,
      setPower: noop, setRain: noop, setPaused: noop, settle: noop };
    if (!canvas || lowFx || reducedMotion.matches) return idle;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return idle;

    const lite = window.innerWidth < 650 || navigator.hardwareConcurrency <= 4 ||
      innerWidth * innerHeight * devicePixelRatio ** 2 >= 3000000;
    const budget = lite ? 440000 : 810000;
    let width, height, raf, paused = false, rain = false, settling = false;
    const syncSize = () => {
      width = canvas.clientWidth || innerWidth;
      height = canvas.clientHeight || innerHeight;
      const scale = Math.min(1.25, devicePixelRatio || 1, Math.sqrt(budget / (width * height)));
      const nextWidth = Math.round(width * scale), nextHeight = Math.round(height * scale);
      if (nextWidth !== canvas.width || nextHeight !== canvas.height) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
      }
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    };
    syncSize();
    const observer = new ResizeObserver(syncSize);
    observer.observe(canvas);
    const stop = () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      ctx.clearRect(0, 0, width, height);
      releaseCanvas = null;
    };
    releaseCanvas = stop;

    let tierColor = initialColor || "#f5d061";
    let warpSpeed = mode === "tunnel" ? 1.0 : 0;
    let pyroActive = false;
    const particles = [];
    const confetti = [];
    const shockwaves = [];
    const coins = [];
    const drops = Array.from({ length: lite ? 38 : 96 }, () => ({ x: Math.random(), y: Math.random(), speed: Math.random() * 16 + 12 }));
    const tunnelRings = Array.from({ length: 12 }, (_, i) => ({ z: (i + 1) / 12 }));
    const streaks = Array.from({ length: lite ? 12 : 20 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 0.04 + Math.random() * 0.1,
      spd: 0.01 + Math.random() * 0.016,
      a: 0.12 + Math.random() * 0.28,
    }));

    // The animation frame loop can sleep while the archive text is on screen.
    const wake = () => {
      if (paused || raf != null) return;
      lastTs = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const burst = (count, speedMul = 1, withConfetti = false) => {
      wake();
      const cx = width * 0.5;
      const cy = height * 0.48;
      const cap = Math.min((lite ? 60 : 110) - particles.length, lite ? 38 : 65, Math.round(count * Math.max(0.45, Math.min(1.3, intensity))));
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
        const cols = [tierColor, "#ffffff", tierColor, "#ffe8a0"];
        const cCap = Math.min(lite ? 25 : 55, Math.round(44 * Math.max(0.7, Math.min(1.3, intensity))));
        for (let i = 0; i < cCap; i++) {
          const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.0;
          const spd = (4.5 + Math.random() * 10) * speedMul;
          confetti.push({
            x: cx + (Math.random() - 0.5) * (width * 0.44),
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
      wake();
      const cx = width * 0.5;
      const cy = height * 0.52;
      for (let i = 0; i < Math.min(lite ? 36 : 80, count); i++) {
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
      if (!canvas.isConnected) { stop(); return; }
      if (nowTs - lastTs < (lite ? 30 : 15)) {
        raf = requestAnimationFrame(frame);
        return;
      }
      const dt = Math.min(4, (nowTs - lastTs) / 16.67);
      lastTs = nowTs;
      tick += 0.016 * dt;
      const w = width;
      const h = height;
      const cx = w * 0.5;
      const cy = h * 0.47;
      ctx.clearRect(0, 0, w, h);

      // 1) 60 FPS 3D Perspective F1 Tunnel Ribs + Runway Floor Lines
      if (mode === "tunnel" && warpSpeed > 0.02) {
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

      // Rain under the floodlights for the Interlagos special edition.
      if (rain) {
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 0.9;
        ctx.strokeStyle = "#d6ebff";
        ctx.beginPath();
        for (const drop of drops) {
          drop.y = (drop.y + dt * drop.speed / h) % 1;
          const x = (drop.x * (w + 130) - drop.y * 130);
          const y = drop.y * h;
          ctx.moveTo(x, y);
          ctx.lineTo(x - 3, y + drop.speed);
        }
        ctx.stroke();
      }

      // Pyro jets flank the presentation platform. Streaks follow velocity.
      if (pyroActive && particles.length < (lite ? 60 : 110)) {
        const rate = Math.round(intensity * (lite ? 1 : 2));
        for (let side = -1; side <= 1; side += 2) {
          for (let n = 0; n < rate; n++) {
            particles.push({
              x: cx + side * (w * (w < 700 ? 0.42 : 0.165)),
              y: h * 0.89,
              vx: side * (0.25 + Math.random() * 3.8),
              vy: -(3 + Math.random() * 12) * Math.min(1.2, h / 750),
              r: 0.65 + Math.random() * 1.45,
              life: 1, jet: true,
              decay: 0.018 + Math.random() * 0.02,
              col: Math.random() < 0.6 ? tierColor : "#fff8d8",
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

      // Batch the two jet colours into one stroke each.
      const jets = [null, null];
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 0.14 * dt;
        p.life -= p.decay * dt;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.col;
        if (p.jet) {
          const path = jets[p.col === tierColor ? 0 : 1] ??= new Path2D();
          path.moveTo(p.x, p.y);
          path.lineTo(p.x - p.vx * 1.4 * p.life, p.y - p.vy * 1.4 * p.life);
        } else ctx.fillRect(p.x, p.y, p.r, p.r);
      }

      for (let j = 0; j < 2; j++) if (jets[j]) {
        ctx.globalAlpha = .8;
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = j ? "#fff8d8" : tierColor;
        ctx.stroke(jets[j]);
      }

      // 7) Lightweight Metallic Confetti
      for (let i = confetti.length - 1; i >= 0; i--) {
        const cf = confetti[i];
        cf.x += cf.vx * dt;
        cf.y += cf.vy * dt;
        cf.vy += 0.24 * dt;
        cf.vx *= Math.pow(0.988, dt);
        cf.rot += cf.vrot * dt;
        cf.life -= 0.009 * dt;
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
      if (!particles.length && !shockwaves.length && !confetti.length && !coins.length) {
        if (settling) { stop(); return; }
        if (!warpSpeed && !pyroActive && !rain) { raf = null; return; }
      }
      raf = requestAnimationFrame(frame);
    }

    raf = requestAnimationFrame(frame);
    return {
      burst, spawnCoinShower,
      setColor: color => { tierColor = color; },
      setWarp: speed => { warpSpeed = speed; if (speed) wake(); },
      setPower: power => { intensity = power; },
      setPyro: on => { pyroActive = on; if (on) wake(); },
      setRain: on => { rain = on; if (on) wake(); },
      setPaused: value => {
        if (paused === value) return;
        paused = value;
        if (paused) { cancelAnimationFrame(raf); raf = null; }
        else wake();
      },
      settle: () => { settling = true; warpSpeed = 0; pyroActive = rain = false; },
    };
  }

  function closeCinemaModal() {
    clearWalkoutTimers();
    packModal.classList.add("hidden");
    packModal.classList.remove("cinema-fullscreen");
    walkoutCard.classList.remove("cinema-mode", "signing-mode");
    walkoutCard.style.removeProperty("border-color");
    walkoutCard.replaceChildren();
  }

  function packArt(pack) {
    return `<span aria-hidden="true" class="wk-foil pack-${pack.id}">
      <span class="wk-foil-half"></span><span class="wk-foil-half"></span>
    </span>`;
  }

  function presentation(c) {
    const rarity = rarityOf(c);
    const tier = tiers[rarity];
    const ovr = ratingOf(c);
    const boost = c.boost || 0;
    // Training can unlock the extra lighting without changing the card pool,
    // rarity, price, or rewards. The 99 Senna edition keeps its own rain effect.
    const kit = kitArt.get(c);
    const elite = ovr >= 90;
    const gold = ovr >= 97;
    const power = tier.power + (ovr - 60) * 0.004 + boost * 0.075;
    const color = gold ? tiers.goat.color : tier.color;
    return { rarity, tier, kit, ovr, boost, elite, gold, power, color };
  }

  function ticketHtml(c) {
    const { rarity, tier, kit, ovr, boost, color } = presentation(c);
    return `<div class="wk-ticket wk-${rarity}" style="--metal:${color};--paint:${kit.suit[1]}">
      <div class="wk-ticket-inset">
        <div class="wk-ticket-hatching"></div>
        <div class="wk-ticket-rating"><b>${ovr}</b>${tier.label}${kitArt.flag(c.nat)}</div>
        <div class="wk-ticket-crest">${kitArt.helmet(kit)}</div>
        <div class="wk-ticket-name ${c.n.length > 22 ? "is-extra-long" : c.n.length > 15 ? "is-long" : ""}">${esc(c.n)}</div>
        <div class="wk-ticket-team">${esc(kit.team)}${boost ? ` · +${boost} SIM` : ""}</div>
        <div class="wk-ticket-stats">${Object.entries(c.stats).map(([k, v]) =>
          `<span><b>${v}</b>${k}</span>`).join("")}</div>
        <div class="wk-ticket-code">${esc(kit.code)} &nbsp; / &nbsp; ${c.yrs[0]}–${c.yrs[c.yrs.length - 1]}</div>
      </div>
    </div>`;
  }

  function circuitTrace(kit) {
    const track = circuits.find(t => t.id === kit.track);
    if (!track?.svgPath) return "";
    return `<svg class="wk-trace" viewBox="0 0 1000 1000" aria-hidden="true">
      <path d="${esc(track.svgPath)}" pathLength="1"/>
      <path d="${esc(track.svgPath)}" pathLength="1"/>
    </svg>`;
  }

  function driverStage(c, look) {
    const { kit, tier, ovr, boost, gold } = look;
    const parts = c.n.split(" ");
    const surname = parts.pop();
    const titles = Math.min(7, c.wdc);
    const year = c.yrs[0] + " – " + c.yrs[c.yrs.length - 1];
    return `<div class="wk-podium">
      <div class="wk-podium-bio">
        <div class="wk-edition">${tier.label} <span></span> ${ovr} OVR ${boost ? `<em>+${boost} SIM</em>` : ""}</div>
        <h2 class="wk-podium-name" style="--letters:${Math.max(surname.length, 6)}">
          <small>${esc(parts.join(" "))}</small>${esc(surname)}
        </h2>
        <div class="wk-origin">${kitArt.flag(c.nat)} ${esc(c.nat)} <i></i> ${esc(kit.team)}</div>
        <div class="wk-record">
          <div><b>${c.wdc}</b>Titles</div><div><b>${c.w}</b>Wins</div><div><b>${c.p}</b>Podiums</div>
        </div>
        <div class="wk-era"><i class="wk-livery-strip"></i>${year}${c.trait ? " · " + esc(c.trait) : ""}</div>
      </div>
      <div class="wk-platform" aria-hidden="true">
        ${gold ? '<div class="wk-halo"></div>' : ""}
        <div class="wk-title-stars">${Array.from({ length: titles }, (_, j) => `<span style="--delay:${480 + j * 110}ms">★</span>`).join("")}</div>
        <div class="wk-plinth"></div>
        ${kit.number ? `<div class="wk-car-number">${esc(kit.number)}</div>` : ""}
        ${kitArt.suit(c, "wk-display-kit")}
      </div>
      <div class="wk-podium-card">${ticketHtml(c)}</div>
    </div>`;
  }

  // A single outstanding timer drives the sequence. Pausing, switching tabs,
  // skipping and replaying never draw new cards or run a transaction twice.
  function openWalkoutTheater(pack, pulls, options = {}) {
    clearWalkoutTimers();
    const { preview = false, signing, refunds = 0, onClose, replay = false, opener = document.activeElement } = options;
    const cards = [...pulls].sort((a, b) => ratingOf(b) - ratingOf(a) || b.baseOvr - a.baseOvr);
    const star = cards[0];
    const walkouts = cards.filter(c => fullWalkout(c) || ratingOf(c) >= 84);
    if (!walkouts.length && (ratingOf(star) >= 68 || preview)) walkouts.push(star);
    const multi = walkouts.length > 1;
    const quiet = reducedMotion.matches;
    const title = signing ? "New signing" : preview ? "Walkout preview" : pack.name + " Pack";
    packModal.classList.remove("hidden");
    packModal.classList.add("cinema-fullscreen");
    walkoutCard.classList.remove("signing-mode");
    walkoutCard.classList.add("cinema-mode");
    walkoutCard.innerHTML = `
      <div class="f1wk-theater" id="wk-theater">
        <div class="wk-depth" aria-hidden="true"></div>
        <div class="wk-light-rig" aria-hidden="true"><i></i><i></i></div>
        <canvas class="wk-fx-canvas" id="wk-fx-canvas" aria-hidden="true"></canvas>
        <div class="wk-shutter" aria-hidden="true"></div>
        <header class="wk-controls">
          <div class="wk-brand"><i></i><span id="wk-title">${esc(title)}</span></div>
          <div class="wk-lights" aria-hidden="true">${"<i></i>".repeat(5)}</div>
          <div class="wk-buttons">
            <button type="button" class="wk-btn" id="wk-pause" aria-label="Pause walkout" title="Pause">Ⅱ</button>
            ${multi ? '<button type="button" class="wk-btn" id="wk-next">Next</button>' : ""}
            <button type="button" class="wk-btn" id="wk-skip">Skip <span>›</span></button>
          </div>
        </header>
        <div class="wk-screen" id="wk-stage" aria-live="polite" aria-atomic="true"></div>
        <footer class="wk-footer" id="wk-tease">
          <div class="wk-progress-row"><span id="wk-position"></span><span id="wk-caption"></span></div>
          <div class="wk-progress" aria-hidden="true"></div>
        </footer>
      </div>`;

    const root = walkoutCard.firstElementChild;
    const find = id => root.querySelector("#wk-" + id);
    const stage = find("stage");
    const footer = find("tease");
    const lamps = root.querySelectorAll(".wk-lights i");
    const sequence = new AbortController();
    const fx = startWalkoutCanvas(find("fx-canvas"), tiers[rarityOf(star)].color, 1, "pack");
    if (walkouts.length) {
      // Load the shared fabric while the lights are counting down.
      const cloth = new Image();
      cloth.src = "assets/driver_icon.png";
      cloth.decode?.().catch(() => {});
    }
    const pause = find("pause");
    const skip = find("skip");
    const next = find("next");
    let timer, callback, due, remaining, manualPause = false, paused = false;
    let index = 0, finished = false;
    const schedule = (fn, delay) => {
      clearTimeout(timer);
      callback = fn;
      remaining = delay;
      due = performance.now() + delay;
      if (!paused) timer = setTimeout(fn, delay);
    };
    const syncPause = () => {
      const nowPaused = manualPause || document.hidden;
      if (nowPaused === paused || finished) return;
      paused = nowPaused;
      root.classList.toggle("wk-paused", paused);
      fx.setPaused(paused);
      if (paused) {
        remaining = Math.max(0, due - performance.now());
        clearTimeout(timer);
      } else if (callback) schedule(callback, remaining);
      pause.textContent = manualPause ? "▶" : "Ⅱ";
      pause.title = manualPause ? "Resume" : "Pause";
      pause.setAttribute("aria-label", pause.title + " walkout");
    };
    pause.onclick = () => { manualPause = !manualPause; syncPause(); };
    document.addEventListener("visibilitychange", syncPause, { signal: sequence.signal });
    releaseSequence = () => { clearTimeout(timer); sequence.abort(); };

    const illuminate = look => {
      root.dataset.rarity = look.rarity;
      root.classList.toggle("is-elite", look.elite);
      root.classList.toggle("is-gold", look.gold);
      root.style.setProperty("--wk-col", look.color);
      root.style.setProperty("--power", look.power.toFixed(2));
      fx.setColor(look.color);
      fx.setPower(look.power);
    };
    const phase = (name, html, label, duration) => {
      root.dataset.phase = name;
      stage.innerHTML = html;
      find("caption").textContent = label;
      find("position").textContent = name === "grid" ? "Starting grid" :
        multi ? `Walkout 0${index + 1} / 0${walkouts.length}` : signing ? "Contract signed" : "Driver reveal";
      root.querySelector(".wk-progress").innerHTML = `<i style="animation-duration:${duration}ms"></i>`;
    };

    const leave = () => {
      closeCinemaModal();
      if (onClose) onClose();
      else if (!preview) render();
      else if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
    const finish = () => {
      if (finished) return;
      finished = true;
      releaseSequence();
      root.classList.remove("wk-paused", "is-senna");
      fx.setPaused(false);
      illuminate(presentation(star));
      fx.settle();
      fx.burst(24, 0.8);
      root.dataset.phase = "results";
      root.querySelector(".wk-buttons").remove();
      const newCount = cards.filter(c => !c.duplicate).length;
      const stats = preview ? "Preview only · Club unchanged" : signing
        ? (signing === "club" ? "Signed to club" : "Signed as " + signing.toUpperCase())
        : `${newCount} new · +30 TP${refunds ? " · +" + refunds.toLocaleString() + " coins" : ""}`;
      find("title").textContent = multi ? (walkouts.length === 3 ? "Triple walkout" : "Double walkout") : title;
      stage.innerHTML = `<div class="wk-results" id="wk-cards-row">
        ${cards.map((c, i) => `<div class="wk-slot" style="--delay:${i * 110}ms">
          ${ticketHtml(c)}
          <div class="wk-slot-label ${c.duplicate ? "is-dup" : ""}">
            ${preview ? "Preview" : signing ? "Signed" : c.duplicate ? "Duplicate · +" + c.sellVal.toLocaleString() + " coins" : "New to club"}
          </div>
        </div>`).join("")}
      </div>`;
      bindHoloTilt(stage);
      footer.innerHTML = `<div class="wk-result-bar">
        <strong>${stats}</strong>
        <div class="wk-actions">
          <button type="button" class="wk-btn" id="wk-replay">Replay</button>
          ${!preview && !signing && state.coins >= pack.price ? `<button type="button" class="wk-btn" id="wk-open-again">Open another · ${pack.price.toLocaleString()} coins</button>` : ""}
          <button type="button" class="wk-btn wk-primary" id="wk-close">${preview ? "Close preview" : "Continue"} ›</button>
        </div>
      </div>`;
      find("close").onclick = leave;
      find("replay").onclick = () => openWalkoutTheater(pack, pulls, { ...options, opener, replay: true });
      const again = find("open-again");
      if (again) again.onclick = () => openPackWalkout(pack.id);
      find("close").focus({ preventScroll: true });
      if (!walkouts.length && !replay) sfx?.correct();
    };
    skip.onclick = finish;
    skip.focus({ preventScroll: true });

    const play = i => {
      if (i >= walkouts.length) { finish(); return; }
      index = i;
      const c = walkouts[i];
      const look = presentation(c);
      const { ovr, kit, tier, gold, elite, boost } = look;
      const special = c.id === "senna";
      const full = fullWalkout(c) || ovr >= 84;
      const quote = kit.quote;
      const circuit = circuits.find(t => t.id === kit.track);
      illuminate(look);
      root.classList.toggle("is-senna", special);
      root.style.setProperty("--livery", kit.suit[0]);
      root.style.setProperty("--paint", kit.shell[1]);
      root.style.setProperty("--trim", kit.shell[2]);
      fx.setPyro(false);
      fx.setRain(false);
      fx.setWarp(0);
      if (next) next.hidden = i === walkouts.length - 1;
      const advance = () => play(i + 1);
      const reveal = () => {
        const duration = gold ? 4800 : elite ? 4000 : full ? 3350 : 2450;
        phase("reveal", driverStage(c, look), signing ? "Welcome to the team" :
          special ? "Interlagos  /  Rain Master" : tier.label + "  /  " + (c.trait || "Race ready"), duration);
        bindHoloTilt(stage);
        fx.setRain(special);
        fx.setPyro(full);
        fx.setWarp(0);
        fx.burst(elite ? 52 : 32, 1.15);
        if (gold) sfx?.goatThunder();
        else if (elite) sfx?.poleFanfare();
        else if (full) sfx?.walkoutDrop();
        else sfx?.correct();
        if (full && !quiet) {
          const opening = gold ? 640 : 460;
          schedule(() => {
            fx.burst(gold ? 75 : elite ? 56 : 38, 1.12, true);
            schedule(advance, duration - opening);
          }, opening);
        } else schedule(advance, duration);
      };
      const rating = () => {
        const duration = gold ? 1600 : elite ? 1350 : 930;
        const revs = Array.from({ length: 15 }, (_, j) =>
          `<i style="--delay:${j * 33}ms"></i>`).join("");
        const visor = elite && kit.number ? `<aside class="wk-visor-panel" aria-hidden="true">
          <div class="wk-race-no">#${esc(kit.number)}</div>
          <div class="wk-lid">${kitArt.helmet({...kit, code:""})}</div>
          <div class="wk-livery-strip"></div>
        </aside>` : "";
        phase("rating", `<div class="wk-instruments">${visor}<div class="wk-meter">
          <div class="wk-revs" aria-hidden="true">${revs}</div>
          <div class="wk-dial">
            <svg viewBox="0 0 280 280" aria-hidden="true">
              <circle cx="140" cy="140" r="128" pathLength="100"/>
              <circle cx="140" cy="140" r="128" pathLength="100" stroke-dasharray="${ovr * 0.8} 100"/>
            </svg>
            <b>${ovr}</b><span>${tier.label} · OVR</span>
          </div>
          <div class="wk-strap">${esc(kit.team)}${boost ? `<span class="wk-boost">SIM +${boost}
            ${Array.from({ length: 5 }, (_, j) => `<i class="${j < boost ? "charged" : ""}" style="--delay:${j * 86}ms"></i>`).join("")}</span>` : ""}</div>
        </div></div>`, gold ? "Gold edition" : "Overall rating", duration);
        fx.setWarp(1.3);
        fx.burst(26, 1);
        sfx?.slamHit();
        schedule(ovr < 75 && !preview ? advance : reveal, duration);
      };
      const nation = () => {
        const duration = elite ? 1580 : full ? 1300 : 960;
        phase("nation", `<div class="wk-nationality">
          ${circuitTrace(kit)}
          ${kitArt.flag(c.nat)}
          <strong>${esc(c.nat)}</strong>
          <span class="wk-strap">${circuit ? esc(circuit.short) + " &nbsp; / &nbsp; " : ""}${c.wdc ? c.wdc + "× World Champion" : c.p + " Podiums"}</span>
        </div>`, "Nationality", duration);
        fx.setWarp(0.65);
        if (full) sfx?.walkoutRiser();
        else sfx?.drsOpen();
        schedule(rating, duration);
      };
      if (quote) {
        const duration = Math.max(2050, 900 + quote.split(/\s+/).length * 240);
        phase("quote", `<div class="wk-radio">
          <div class="wk-strap"><i></i> ${esc(kit.ctx)}</div>
          <blockquote class="${quote.length > 65 ? "is-long" : ""}"><span>“</span>${esc(quote)}<span>”</span></blockquote>
          <div class="wk-wave" aria-hidden="true">${Array.from({ length: 41 }, (_, j) =>
            `<i style="height:${16 + 75 * Math.abs(Math.sin(j * 9.7) * Math.sin(j * 0.22))}%;animation-delay:-${j * 85}ms"></i>`).join("")}</div>
        </div>`, tier.label + "  /  Driver archive", duration);
        sfx?.radioBeep();
        schedule(quiet ? reveal : nation, duration);
      } else if (quiet || signing) reveal();
      else if (ovr < 75) rating();
      else nation();
    };

    if (next) next.onclick = () => {
      manualPause = false;
      syncPause();
      play(index + 1);
      if (next.hidden) skip.focus();
    };
    illuminate(presentation(star));
    if (quiet || signing || (replay && preview)) { play(0); return; }

    const count = fullWalkout(star) ? 5 : ratingOf(star) >= 75 ? 4 : ratingOf(star) >= 68 ? 3 : 2;
    const interval = count === 5 ? 210 : 150;
    const tearTime = 350;
    phase("grid", `<div class="wk-open">${packArt(pack)}</div>`, pack.name + " Pack", count * interval + tearTime);
    const lights = i => {
      if (i < count) {
        lamps[i].classList.add("on");
        sfx?.light();
        schedule(() => lights(i + 1), interval);
        return;
      }
      lamps.forEach(lamp => lamp.classList.remove("on"));
      root.dataset.phase = "tear";
      sfx?.packTear();
      fx.setWarp(2.4);
      fx.burst(60, 1.55);
      schedule(() => play(0), tearTime);
    };
    lights(0);
  }

  function drawSlot(weights) {
    let roll = Math.random() * 100;
    for (const [tier, weight] of Object.entries(weights)) {
      roll -= weight;
      if (roll < 0) return pickOne(pools[tier]);
    }
    return pickOne(pools[Object.keys(weights).pop()]);
  }

  function openPackWalkout(packType, isFree = false) {
    const pack = PACKS.find(p => p.id === packType);
    if (!pack || (isFree ? !state.freePackAvailable || pack.id !== "bronze" : state.coins < pack.price)) return;
    if (isFree) state.freePackAvailable = false;
    else state.coins -= pack.price;

    let refunds = 0;
    const pulls = pack.slots.map(weights => {
      const c = drawSlot(weights);
      const duplicate = state.club.includes(c.id);
      if (duplicate) refunds += c.sellVal;
      else state.club.push(c.id);
      // Duplicate status belongs to a slot, not a driver id.
      return { ...getEffectiveCard(c.id), duplicate };
    });
    state.coins += refunds;
    state.tp += 30;
    saveState();
    updatePills();
    const stars = pulls.filter(fullWalkout).length;
    if (stars) addPoints(stars * 30, stars > 1 ? `${stars}× Walkout` : "Walkout");
    openWalkoutTheater(pack, pulls, { refunds });
  }

  function packOddsTable(pack) {
    const names = Object.keys(tiers).filter(name => pack.slots.some(s => s[name]));
    return `<table class="f1pk-odds">
      <thead><tr><th>Odds</th><th>Slot 1</th><th>Slot 2</th><th>Slot 3</th></tr></thead>
      <tbody>${names.map(name => `<tr><th><i style="background:${tiers[name].color}"></i>${tiers[name].label}</th>
        ${pack.slots.map(s => `<td>${s[name] ? s[name] + "%" : "–"}</td>`).join("")}</tr>`).join("")}
      </tbody>
    </table>`;
  }

  let previewChoice = "senna";
  function previewCard(c) {
    return state.club.includes(c.id) ? getEffectiveCard(c.id) : c;
  }

  function previewPack(c) {
    return PACKS[{ bronze: 0, silver: 1, rare: 2, hero: 2, icon: 3 }[c.tier]];
  }

  function showPreview(kind) {
    let cards;
    if (kind === "double" || kind === "triple") {
      cards = ["senna", "max_verstappen", "hakkinen"].slice(0, kind === "double" ? 2 : 3).map(id => cardById.get(id));
    } else {
      const selected = cardById.get(kind) || pickOne(allCards.filter(c => rarityOf(c) === kind));
      if (!selected) return;
      cards = [selected];
    }
    openWalkoutTheater(previewPack(cards[0]), cards.map(previewCard), { preview: true });
  }

  function renderPacksTab() {
    const featured = allCards.filter(fullWalkout).map(previewCard).sort((a, b) => ratingOf(b) - ratingOf(a));
    contentEl.innerHTML = `
      <div class="f1pk-wrap">
        <header class="f1pk-header">
          <div>
            <div class="f1pk-kicker">Ultimate Team &nbsp; / &nbsp; Season ${state.season}</div>
            <h2 class="f1pk-title">Pack Café</h2>
          </div>
          <div class="f1pk-collection">
            <span>Club roster</span> <b>${state.club.length} <small>/ ${allCards.length}</small></b>
          </div>
          <div class="f1pk-preview-bar">
            <label for="wk-pick">Walkout preview</label>
            <select id="wk-pick">
              <optgroup label="Drivers">${featured.map(c =>
                `<option value="${c.id}">${ratingOf(c)} · ${esc(c.n)}</option>`).join("")}</optgroup>
              <optgroup label="By rarity">${Object.entries(tiers).map(([k, t]) =>
                `<option value="${k}">${t.label} · Random</option>`).join("")}</optgroup>
              <optgroup label="Multiple drivers"><option value="double">Double walkout</option><option value="triple">Triple walkout</option></optgroup>
            </select>
            <button type="button" class="f1pk-prev-btn" id="wk-watch">
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path fill="currentColor" d="M2 0L12 6 2 12Z"/></svg> Play
            </button>
          </div>
        </header>
        ${state.freePackAvailable ? `<div class="f1pk-sponsor-bar">
          <div><div class="f1pk-kicker">Sponsor reward</div><strong>Free Bronze Starter Pack</strong></div>
          <button type="button" id="fut-claim-free">Claim free pack ›</button>
        </div>` : ""}
        <div class="f1pk-grid">
          ${PACKS.map((pack, i) => `
            <section class="f1pk-card pack-${pack.id}" style="--delay:${60 * i}ms">
              <div class="f1pk-card-top"><span>${pack.tag}</span><b>0${i + 1}</b></div>
              <div class="f1pk-art-box">${packArt(pack)}</div>
              <h3>${pack.name} Pack</h3>
              <div class="f1pk-count">3 drivers &nbsp; / &nbsp; +30 TP</div>
              ${packOddsTable(pack)}
              <button type="button" class="f1pk-buy-btn" data-buy-pack="${pack.id}" ${state.coins < pack.price ? "disabled" : ""}>
                <span>Open pack</span><strong>${pack.price.toLocaleString()} coins</strong>
              </button>
            </section>
          `).join("")}
        </div>
      </div>`;

    const choice = document.getElementById("wk-pick");
    choice.value = previewChoice;
    choice.onchange = () => { previewChoice = choice.value; };
    document.getElementById("wk-watch").onclick = () => showPreview(choice.value);
    const freeBtn = document.getElementById("fut-claim-free");
    if (freeBtn) freeBtn.onclick = () => openPackWalkout("bronze", true);
    contentEl.querySelectorAll("[data-buy-pack]").forEach(btn => {
      btn.onclick = () => openPackWalkout(btn.dataset.buyPack);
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

    document.getElementById("sign-cancel").addEventListener("click", closeCinemaModal);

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

        if (fullWalkout(c) || c.tier === "rare") {
          openWalkoutTheater(null, [getEffectiveCard(c.id)], { signing: slot });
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

  function openSellModal(id) {
    if (state.club.length <= 2 || !state.club.includes(id)) return;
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
      if (state.club.length <= 2 || !state.club.includes(id)) return;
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
        fx.settle();
      }, 280));

      // Smooth rolling coin counter animation!
      const rollEl = document.getElementById("sale-coin-roll");
      const targetVal = c.sellVal;
      const startTs = performance.now();
      const durMs = reducedMotion.matches ? 1 : 950;
      const stepRoll = (now) => {
        const t = Math.min(1, (now - startTs) / durMs);
        const eased = 1 - Math.pow(1 - t, 3);
        if (rollEl) rollEl.textContent = `+${Math.round(targetVal * eased).toLocaleString()} 🪙`;
        if (t < 1 && rollEl?.isConnected) {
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
  let campPage = 0;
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
    const previewPts = keys.map(([, v], i) => pt(i, Math.min(99, v + previewBoost)).map((n) => n.toFixed(1)).join(",")).join(" ");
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
    if (!trainingTargetId || !state.club.includes(trainingTargetId)) {
      trainingTargetId = state.d1 || state.club[0];
    }
    const trTarget = trainingTargetId ? getEffectiveCard(trainingTargetId) : null;
    const d1Card = state.d1 ? getEffectiveCard(state.d1) : null;
    const d2Card = state.d2 ? getEffectiveCard(state.d2) : null;
    const tcCol = trTarget ? presentation(trTarget).color : "#38d9c0";
    const isFlash = !reducedMotion.matches && Date.now() - campFlashTs < 650;

    const CAMP_TRAITS = [
      { name: "Quali Ace", icon: "⏱", desc: "+4 QUA — faster Flying Laps" },
      { name: "Rain Master", icon: "🌧️", desc: "+6 WET — superior wet grip" },
      { name: "Tyre Whisperer", icon: "🛞", desc: "+5 TYR — slower tyre wear" },
      { name: "Overtake King", icon: "⚡", desc: "+5 ERS — stronger passing boost" },
    ];

    let heroLabHtml = "";
    if (trTarget) {
      const fallback = helmetSvg(trTarget);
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
              ${kitArt.suit(trTarget, "tc-model-img")}
            </div>
            <div style="text-align:center;z-index:4;">
              <div style="font-size:16px;font-weight:900;color:#fff;">${kitArt.flag(trTarget.nat)} ${esc(trTarget.n)}</div>
              <div style="font-size:11px;color:var(--text-secondary);">${esc(kitArt.get(trTarget).team)} · SIM <strong style="color:#ffe066;">+${trTarget.boost}/5</strong></div>
            </div>
            <div class="tc-bio-strip">
              <div class="tc-bio-cell"><strong>${bpm}</strong><span>Sim BPM</span></div>
              <div class="tc-bio-cell"><strong>${gForce}G</strong><span>Peak G</span></div>
              <div class="tc-bio-cell"><strong>0.${reactMs}s</strong><span>Reflex</span></div>
            </div>
          </div>

          <div class="tc-radar-col">
            <div style="font-size:11px;font-weight:900;letter-spacing:0.12em;text-transform:uppercase;color:${tcCol};">Driver stats</div>
            ${buildHexRadarSvg(trTarget.stats, tcCol, trTarget.boost < 5 ? 1 : 0)}
            <div style="font-size:11px;color:var(--text-secondary);text-align:center;">
              ${trTarget.trait ? `⭐ Active Trait: <strong style="color:#ffe066;">${esc(trTarget.trait)}</strong>` : "No Academy Trait unlocked yet"}
            </div>
          </div>

          <div class="tc-drills-col">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div>
                <h3 style="font-size:16px;margin:0;">Driver training</h3>
                <small style="color:var(--text-secondary);">Train with points or coins. One trait can be active at a time.</small>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                <button type="button" class="rw-mini-btn" id="tr-walkout">▶ Walkout</button>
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

      const pageSize = 12;
      const pages = Math.ceil(list.length / pageSize);
      campPage = Math.max(0, Math.min(campPage, pages - 1));
      const pager = document.getElementById("tc-pages");
      pager.innerHTML = pages > 1 ? `<button type="button" class="rw-mini-btn" aria-label="Previous drivers" ${!campPage ? "disabled" : ""}>‹</button>
        ${campPage + 1} / ${pages}
        <button type="button" class="rw-mini-btn" aria-label="Next drivers" ${campPage === pages - 1 ? "disabled" : ""}>›</button>` : "";
      pager.querySelectorAll("button").forEach((btn, i) => btn.onclick = () => {
        campPage += i ? 1 : -1;
        renderCampBench();
      });
      if (!list.length) {
        benchEl.innerHTML = `<div class="fut-empty-state">No club drivers match "${esc(campQuery)}".</div>`;
        return;
      }

      benchEl.innerHTML = list.slice(campPage * pageSize, (campPage + 1) * pageSize)
        .map((c) => {
          const isSel = trTarget && trTarget.id === c.id;
          const isD1 = state.d1 === c.id;
          const isD2 = state.d2 === c.id;
          const bayCol = presentation(c).color;
          const fb = helmetSvg(c);
          const ledCls = isD1 ? "" : isD2 ? "d2" : "res";
          const ledTxt = isD1 ? "ACTIVE D1" : isD2 ? "ACTIVE D2" : "RESERVE";
          const traitObj = c.trait ? CAMP_TRAITS.find((t) => t.name === c.trait) : null;
          const pipsHtml = [1, 2, 3, 4, 5].map((n) => `<span class="tc-pip ${c.boost >= n ? "on" : ""}"></span>`).join("");
          return `
          <div class="tc-bay-pod ${isSel ? "selected" : ""}" data-select-camp="${c.id}" style="--bay-col:${bayCol};">
            <div class="tc-bay-top">
              <span class="tc-led-status"><span class="tc-led-dot ${ledCls}"></span>${ledTxt}</span>
              <span style="font-size:13px;font-weight:900;color:${bayCol};">${c.ovr} <small style="font-size:9px;opacity:0.8;">${rarityOf(c).toUpperCase()}</small></span>
            </div>
            <div class="tc-bay-main">
              <img decoding="async" loading="lazy" class="tc-bay-avatar" src="${esc(c.portrait || fb)}" alt="${esc(c.n)}" onerror="this.src='${fb}';" />
              <div style="min-width:0;flex:1;">
                <div style="font-size:12.5px;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${kitArt.flag(c.nat)} ${esc(c.n)}</div>
                <div style="font-size:10.5px;color:#b8b6c4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(kitArt.get(c).team)} • ${c.w}W / ${c.wdc} WDC</div>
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
          if (innerWidth < 1050) contentEl.querySelector(".tc-hero-lab").scrollIntoView({block:"start"});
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
          if (innerWidth < 1050) contentEl.querySelector(".tc-hero-lab").scrollIntoView({block:"start"});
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
            <h3 style="font-size:14px;margin:0;">Team roster · ${state.club.length}</h3>
            <small style="color:var(--text-secondary);">Select a driver to train or assign a race seat.</small>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <div class="tc-pages" id="tc-pages"></div>
            <input aria-label="Search roster" id="camp-search" type="text" value="${esc(campQuery)}" placeholder="Filter squad..." style="padding:5px 9px;border-radius:8px;border:1px solid rgba(255,255,255,0.16);background:rgba(0,0,0,0.4);color:#fff;font-size:12px;" />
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
      campPage = 0;
      campQuery = cSearch.value;
      renderCampBench();
    });
    const cSort = document.getElementById("camp-sort");
    if (cSort) cSort.addEventListener("change", () => {
      campPage = 0;
      campSort = cSort.value;
      renderCampBench();
    });

    const replayBtn = document.getElementById("tr-walkout");
    if (replayBtn) replayBtn.onclick = () => showPreview(trTarget.id);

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
  // TAB 5: F1 PIT WALL SIMULATOR (12/16 LAPS, SC/VSC/RED FLAG,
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

  // F1 Broadcast Intro Theme & Live Race Soundtrack Pool (synced to master volume)
  const F1Music = (() => {
    const INTRO_SRC = "assets/audio/f1_intro.mp3";
    const RACE_POOL = [
      "assets/audio/race_1.ogg",
      "assets/audio/race_2.ogg",
      "assets/audio/race_3.mp3",
      "assets/audio/race_4.ogg",
    ];
    const introEl = new Audio();
    introEl.preload = "auto";
    introEl.loop = true;
    const raceEl = new Audio();
    raceEl.preload = "none";
    let lastRaceIdx = -1;
    let raceWanted = false;
    let introFadeRaf = 0;
    let raceFadeRaf = 0;

    const soundEnabled = () =>
      window.F1FX?.isSoundOn ? window.F1FX.isSoundOn() : localStorage.getItem("f1_paddock_sound_v1") !== "off";
    const masterVol = () => (window.F1FX?.getVolume ? window.F1FX.getVolume() : 0.75);

    const cancelFade = (which) => {
      if (which === "intro" && introFadeRaf) { cancelAnimationFrame(introFadeRaf); introFadeRaf = 0; }
      if (which === "race" && raceFadeRaf) { cancelAnimationFrame(raceFadeRaf); raceFadeRaf = 0; }
    };

    const fadeOutEl = (el, which, ms, onDone) => {
      cancelFade(which);
      if (el.paused) {
        try { el.currentTime = 0; } catch (_) {}
        if (onDone) onDone();
        return;
      }
      const startVol = el.volume;
      const startTs = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - startTs) / ms);
        el.volume = Math.max(0, startVol * (1 - t));
        if (t < 1 && !el.paused) {
          const id = requestAnimationFrame(step);
          if (which === "intro") introFadeRaf = id;
          else raceFadeRaf = id;
        } else {
          if (which === "intro") introFadeRaf = 0;
          else raceFadeRaf = 0;
          el.pause();
          try { el.currentTime = 0; } catch (_) {}
          if (onDone) onDone();
        }
      };
      const id = requestAnimationFrame(step);
      if (which === "intro") introFadeRaf = id;
      else raceFadeRaf = id;
    };

    const syncVolumes = () => {
      const on = soundEnabled();
      const mv = masterVol();
      if (!introFadeRaf) introEl.volume = on ? Math.min(1, 0.72 * mv) : 0;
      if (!raceFadeRaf) raceEl.volume = on ? Math.min(1, 0.30 * mv) : 0;
      if (!on) {
        cancelFade("intro");
        cancelFade("race");
        if (!introEl.paused) introEl.pause();
        if (!raceEl.paused) raceEl.pause();
      } else if (raceWanted && raceEl.paused && !document.hidden) {
        if (raceEl.src) raceEl.play().catch(() => {});
        else pickNextRaceTrack();
      }
    };

    const pickNextRaceTrack = () => {
      if (!raceWanted || !soundEnabled() || document.hidden) return;
      cancelFade("race");
      let idx = Math.floor(Math.random() * RACE_POOL.length);
      if (RACE_POOL.length > 1 && idx === lastRaceIdx) idx = (idx + 1) % RACE_POOL.length;
      lastRaceIdx = idx;
      raceEl.src = RACE_POOL[idx];
      raceEl.currentTime = 0;
      raceEl.volume = Math.min(1, 0.30 * masterVol());
      raceEl.play().catch(() => {});
    };

    raceEl.addEventListener("ended", () => {
      if (raceWanted) pickNextRaceTrack();
    });
    raceEl.addEventListener("error", () => {
      if (raceWanted) setTimeout(pickNextRaceTrack, 1200);
    });

    window.F1FX?.onAudioChange?.(syncVolumes);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (!introEl.paused) introEl.pause();
        if (!raceEl.paused) raceEl.pause();
      } else if (raceWanted && soundEnabled()) {
        raceEl.play().catch(() => {});
      }
    });

    return {
      playIntro() {
        this.stopRace();
        cancelFade("intro");
        if (!soundEnabled() || document.hidden) return;
        if (!introEl.paused && introEl.src.endsWith(INTRO_SRC)) {
          introEl.volume = Math.min(1, 0.72 * masterVol());
          return;
        }
        introEl.pause();
        introEl.src = INTRO_SRC;
        introEl.currentTime = 0;
        introEl.volume = Math.min(1, 0.72 * masterVol());
        introEl.play().catch(() => {});
      },
      fadeOutIntro(ms = 900) {
        fadeOutEl(introEl, "intro", ms);
      },
      stopIntro() {
        cancelFade("intro");
        if (!introEl.paused) introEl.pause();
        try { introEl.currentTime = 0; } catch (_) {}
      },
      startRacePool() {
        this.stopIntro();
        raceWanted = true;
        pickNextRaceTrack();
      },
      setRacePaused() {
        // Race soundtrack keeps playing seamlessly during pauses until race finishes or user leaves race
      },
      fadeOutRace(ms = 1100) {
        raceWanted = false;
        fadeOutEl(raceEl, "race", ms);
      },
      stopRace() {
        raceWanted = false;
        cancelFade("race");
        if (!raceEl.paused) raceEl.pause();
        try { raceEl.currentTime = 0; } catch (_) {}
      },
      stopAll() {
        this.stopIntro();
        this.stopRace();
      },
    };
  })();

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

  const F1_LOGO_SVG = `<svg class="f1-brand-svg" viewBox="0 0 120 30" fill="currentColor" aria-label="F1"><path d="M18.6 5.2H68.8L63.3 11.4H24.2c-4.4 0-6.7 1.3-9.3 4.1L7.8 23.1H0L11.2 10.6C13.9 7.6 15.6 5.2 18.6 5.2zm7.4 9.2h33.7l-5.3 6H27.7c-2.6 0-3.9.7-5.5 2.5l-.2.2h-8.5l4.2-4.8c2.6-2.9 4.7-3.9 8.3-3.9zm48.4-9.2h10.8L69.5 23.1H58.7L74.4 5.2z"/></svg>`;
  const FIA_CREST_SVG = `<svg class="f1-fia-svg" viewBox="0 0 44 26" fill="none" aria-label="FIA"><rect x="1" y="1" width="42" height="24" rx="3" stroke="currentColor" stroke-width="1.8"/><text x="22" y="18" text-anchor="middle" fill="currentColor" font-family="Inter,Arial,sans-serif" font-weight="900" font-style="italic" font-size="14" letter-spacing="1">FIA</text></svg>`;

  function formatLapTimeSec(sec) {
    const s = Math.max(55, Number(sec) || 82);
    const mins = Math.floor(s / 60);
    const rem = s - mins * 60;
    return `${mins}:${rem < 10 ? "0" : ""}${rem.toFixed(3)}`;
  }

  function computePitWindowInfo(totalLaps, mandatoryStops) {
    const stops = Math.max(1, mandatoryStops || 1);
    const windows = [];
    for (let s = 1; s <= stops; s++) {
      const center = Math.round((totalLaps * s) / (stops + 1));
      const start = Math.max(2, center - 1);
      const end = Math.min(totalLaps - 2, center + 2);
      windows.push({ start, end });
    }
    const label = windows.map((w) => `L${w.start}–L${w.end}`).join(" / ");
    return { windows, label };
  }

  function pushF1BroadcastPopup(item) {
    if (!rw) return;
    if (!rw.bcPopups) rw.bcPopups = [];
    const now = performance.now();
    // Avoid flooding identical popups back-to-back
    const last = rw.bcPopups[rw.bcPopups.length - 1];
    if (last && last.title === item.title && now - last.createdAt < 4000) return;
    if (rw.bcPopups.length >= 3) rw.bcPopups.shift();
    rw.bcPopups.push({
      ...item,
      createdAt: now,
      shownAt: 0,
      duration: item.duration || (item.kind === "stewards" ? 4400 : 3400),
    });
    renderF1BroadcastPopup();
  }

  function renderF1BroadcastPopup() {
    const host = document.getElementById("rw-f1tv-popups");
    if (!host || !rw) return;
    const queue = rw.bcPopups;
    if (!queue || !queue.length) {
      if (host.dataset.activeKey) {
        host.dataset.activeKey = "";
        host.innerHTML = "";
      }
      return;
    }
    const now = performance.now();
    let cur = queue[0];
    if (!cur.shownAt) cur.shownAt = now;
    if (now - cur.shownAt >= cur.duration) {
      queue.shift();
      cur = queue[0];
      if (!cur) {
        host.dataset.activeKey = "";
        host.innerHTML = "";
        return;
      }
      cur.shownAt = now;
    }
    const key = `${cur.kind}|${cur.title}|${cur.createdAt}`;
    if (host.dataset.activeKey === key) return;
    host.dataset.activeKey = key;

    if (cur.kind === "stewards") {
      host.innerHTML = `
        <div class="f1tv-pop f1tv-pop-stewards">
          <div class="f1tv-pop-fia-side">${FIA_CREST_SVG}<span>STEWARDS</span></div>
          <div class="f1tv-pop-fia-body">
            <div class="f1tv-pop-fia-title">${esc(cur.title)}</div>
            ${cur.sub ? `<div class="f1tv-pop-fia-sub">${esc(cur.sub)}</div>` : ""}
          </div>
        </div>`;
    } else if (cur.kind === "fastest") {
      host.innerHTML = `
        <div class="f1tv-pop f1tv-pop-fastest">
          <div class="f1tv-pop-fl-tag">FASTEST LAP</div>
          <div class="f1tv-pop-fl-drv">${esc(cur.title)}</div>
          <div class="f1tv-pop-fl-time">${esc(cur.sub || "")}</div>
        </div>`;
    } else if (cur.kind === "hazard") {
      host.innerHTML = `
        <div class="f1tv-pop f1tv-pop-hazard">
          <div class="f1tv-pop-hz-stripe"></div>
          <div class="f1tv-pop-hz-tag">${esc(cur.kicker || "OFF TRACK")}</div>
          <div class="f1tv-pop-hz-drv">${esc(cur.title)}${cur.sub ? ` <span>${esc(cur.sub)}</span>` : ""}</div>
        </div>`;
    } else {
      host.innerHTML = `
        <div class="f1tv-pop f1tv-pop-leader" style="--pop-acc:${esc(cur.accent || "#e10600")};">
          <div class="f1tv-pop-ld-bar"></div>
          <div class="f1tv-pop-ld-kicker">${esc(cur.kicker || "RACE LEADER")}</div>
          <div class="f1tv-pop-ld-drv">${esc(cur.title)}</div>
          ${cur.sub ? `<div class="f1tv-pop-ld-sub">${esc(cur.sub)}</div>` : ""}
        </div>`;
    }
  }

  function recordPitTimer(car, newTyre, repairPenalty, isDoubleStack) {
    if (!rw) return;
    if (!rw.pitFeed) rw.pitFeed = [];
    const baseStop = car.isPlayer
      ? Math.max(1.9, 2.75 - (state.rd.pit - 1) * 0.08 + (Math.random() - 0.5) * 0.5)
      : 2.2 + Math.random() * 1.4;
    const stopSec = +(baseStop + (repairPenalty ? 5.4 : 0) + (isDoubleStack ? 1.4 : 0)).toFixed(1);
    const parts = String(car.name || car.short).trim().split(/\s+/);
    const surname = parts[parts.length - 1].toUpperCase();
    const sorted = getSortedCars();
    const pos = Math.max(1, sorted.indexOf(car) + 1);
    // Replace any existing entry for same car, allow up to 6 simultaneous pit cars
    rw.pitFeed = rw.pitFeed.filter((e) => e.key !== car.key);
    rw.pitFeed.unshift({
      key: car.key,
      pos,
      surname,
      color: car.color,
      tyre: newTyre,
      stopSec,
      startedAt: performance.now(),
    });
    if (rw.pitFeed.length > 6) rw.pitFeed.length = 6;
  }

  function renderLivePitTimers() {
    const host = document.getElementById("rw-pit-timers");
    if (!host || !rw) return;
    const now = performance.now();
    const active = (rw.pitFeed || []).filter((e) => now - e.startedAt < (e.stopSec + 4.0) * 1000);
    rw.pitFeed = active;

    // Remove expired cards cleanly without touching still-active cards (zero flicker!)
    const activeKeys = new Set(active.map((e) => String(e.key)));
    Array.from(host.children).forEach((node) => {
      if (!activeKeys.has(node.dataset.pitKey)) node.remove();
    });

    active.forEach((e) => {
      const k = String(e.key);
      const elapsed = (now - e.startedAt) / 1000;
      const done = elapsed >= e.stopSec;
      const shown = done ? e.stopSec.toFixed(1) : elapsed.toFixed(1);
      const lblTxt = done ? "STOP TIME" : "IN PIT";

      let card = host.querySelector(`[data-pit-key="${CSS.escape(k)}"]`);
      if (!card) {
        card = document.createElement("div");
        card.className = "f1tv-pit-card";
        card.dataset.pitKey = k;
        card.innerHTML = `
          <div class="f1tv-pit-top">
            <span class="f1tv-pit-pos">${e.pos}</span>
            <span class="f1tv-pit-stripe" style="background:${e.color};"></span>
            <span class="f1tv-pit-name">${esc(e.surname)}</span>
            <span class="f1-tyre-ring tyre-${e.tyre}" style="width:15px;height:15px;font-size:8.5px;margin-left:auto;">${e.tyre}</span>
          </div>
          <div class="f1tv-pit-bot">
            <span class="f1tv-pit-lbl">${lblTxt}</span>
            <span class="f1tv-pit-val">${shown}</span>
          </div>`;
        host.appendChild(card);
      } else {
        card.classList.toggle("is-done", done);
        const lblEl = card.querySelector(".f1tv-pit-lbl");
        const valEl = card.querySelector(".f1tv-pit-val");
        if (lblEl) setText(lblEl, lblTxt);
        if (valEl) setText(valEl, shown);
      }
    });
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

  function radioLabel() {
    if (state.radio === false) return "Radio off";
    return localStorage.getItem("f1_paddock_sound_v1") === "off" ? "Radio muted" : "Radio on";
  }
  document.getElementById("btn-sound")?.addEventListener("click", () => {
    setTimeout(() => {
      const btn = document.getElementById("rw-comms");
      if (btn) btn.lastChild.data = " " + radioLabel();
    }, 0);
  });

  function radio(id, importance) {
    if (state.radio !== false && activeTab === "season" && !viewFutEl.classList.contains("hidden")) {
      weekend.transmit(id, importance);
    }
  }

  function applyCompetition() {
    const level = rw.level = weekend.difficulty(state, computeTeamOvr());
    for (const car of rw.cars) {
      if (car.isPlayer) continue;
      const development = level.index === 3 ? Math.min(5, (state.season - 1) * 2) : 0;
      const rating = car.base + level.bonus + development;
      car.qua = rating + car.driverSkill;
      car.rac = rating + car.driverSkill;
      car.tyrStat = car.wetStat = car.awnStat = car.ersStat = rating;
    }
  }

  function startProcedure() {
    if (rw?.phase !== "grid_ready" || weekend.active) return;
    F1Music.fadeOutIntro(900);
    weekend.play("launch", rw.level, "", radio, startLiveRace);
  }

  function startShiftChallenge(car) {
    rw.shiftCar = car;
    setRacePaused(true);
    const rival = rw.cars.some(c => !c.isPlayer && !c.dnf && c.laps > car.laps && c.laps - car.laps < .065);
    weekend.play(rival ? "duel" : "charge", rw.level, esc(car.short), radio, result => {
      rw.shiftCar = null;
      rw.shiftDone = true;
      car.laps += result.delta / 76;
      car.ers = Math.min(100, car.ers + (result.hits || 0) * 6);
      if (result.call) radio(result.call);
      pushRaceLog(car.short + " · " + result.text, "radio");
      setRacePaused(false);
    });
  }

  function maybeChallenge() {
    if (rw.shiftDone || rw.paused || rw.flag !== "GREEN" || rw.leaderLap < Math.ceil(rw.totalLaps * .38)
        || rw.leaderLap >= rw.totalLaps - 1 || rw.lastRadioLap === rw.leaderLap) return;
    const available = rw.cars.filter(c => c.isPlayer && !c.dnf && c.inPitTimer <= 0 &&
      (!c.pitQueue || c.pitLap > rw.leaderLap));
    if (available.length) startShiftChallenge(available.sort((a,b) => a.ers - b.ers)[0]);
  }

  function initRaceWeekend() {
    weekend.cancel();
    weekend.silence();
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
      boxBusyUntil: 0,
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
            base: ai.rating, driverSkill: idx === 0 ? 2 : -1,
            offset: (idx ? 1 : -1) + Math.floor(Math.random() * 2),
            tyre: defT,
          })
        );
      });
    });
    applyCompetition();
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
    F1Music.playIntro();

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
    const ACT_DURATIONS = [3200, 5600, 5200, 6400]; // Title, Circuit 3D, Action Zone, Starting Grid
    let curAct = startAct;

    // Preload both real photos immediately so transitions are instant
    const pre1 = new Image();
    pre1.src = circuitPhoto;
    const pre2 = new Image();
    pre2.src = momentPhoto;

    // Start/Finish line coordinates on the circuit
    const [sfX, sfY] = rw.trackLut ? sampleTrack(rw.trackLut, 0) : [500, 500];
    const milesStr = (Number(c.len || 5.2) * 0.621371).toFixed(3);
    const gpTitleUpper = String(c.country || c.short || "WORLD").toUpperCase();

    const closeBroadcast = () => {
      stopBroadcastIntro();
      F1Music.stopIntro();
      clearOverlayHost();
      if (poleCar) {
        pushF1BroadcastPopup({
          kind: "leader",
          kicker: "POLE POSITION",
          title: poleCar.name,
          sub: poleCar.team,
          accent: poleCar.color,
        });
      }
    };

    // Mount persistent broadcast shell ONCE so the underlying race never flashes between acts
    host.innerHTML = `
      <div class="f1tv-bc-overlay" id="f1tv-bc-overlay">
        <div class="f1tv-bc-bg" id="f1tv-bc-bg">
          <img id="f1tv-bg-circuit" src="${esc(circuitPhoto)}" alt="${esc(c.short)}" style="opacity:1;" />
          <img id="f1tv-bg-moment" src="${esc(momentPhoto)}" alt="${esc(c.short)} archive" onerror="this.src='${esc(circuitPhoto)}';" style="opacity:0;" />
        </div>
        <div class="f1tv-bc-scrim" id="f1tv-bc-scrim"></div>
        <div class="f1tv-bc-wipe" id="f1tv-bc-wipe"></div>

        <div class="f1tv-bc-topbar">
          <div class="f1tv-live-bug">
            <span class="f1tv-live-dot"></span>
            <span class="f1tv-bug-logo">${F1_LOGO_SVG}</span>
            <span id="f1tv-bug-label">WORLD FEED • GRAND PRIX</span>
          </div>
          <div class="f1tv-act-tabs">
            <button type="button" class="f1tv-act-tab" data-bc-act="0">00 Intro</button>
            <button type="button" class="f1tv-act-tab" data-bc-act="1">01 Circuit</button>
            <button type="button" class="f1tv-act-tab" data-bc-act="2">02 Action Zone</button>
            <button type="button" class="f1tv-act-tab" data-bc-act="3">03 Starting Grid</button>
          </div>
          <button type="button" class="f1tv-skip-btn" id="f1tv-skip-btn">Skip Broadcast →</button>
        </div>

        <div class="f1tv-bc-stage" id="f1tv-bc-stage"></div>

        <div class="f1tv-bc-footer">
          <span id="f1tv-footer-tag" style="font-family:'JetBrains Mono',monospace;font-size:10.5px;color:#8e95a6;white-space:nowrap;">F1 WORLD FEED</span>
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

      const isTitle = actIdx === 0;
      const isCircuit = actIdx === 1;
      const isAction = actIdx === 2;
      const isGrid = actIdx === 3;

      // Crossfade persistent background layers smoothly
      const bgWrap = document.getElementById("f1tv-bc-bg");
      const bgCirc = document.getElementById("f1tv-bg-circuit");
      const bgMom = document.getElementById("f1tv-bg-moment");
      if (bgWrap) {
        bgWrap.classList.toggle("is-moment", isAction);
        bgWrap.classList.toggle("is-title", isTitle);
      }
      if (bgCirc) bgCirc.style.opacity = isAction ? "0" : "1";
      if (bgMom) bgMom.style.opacity = isAction ? "1" : "0";

      // Trigger crisp broadcast red wipe bar
      const wipeEl = document.getElementById("f1tv-bc-wipe");
      if (wipeEl && triggerWipe) {
        wipeEl.classList.remove("is-wiping");
        void wipeEl.offsetWidth;
        wipeEl.classList.add("is-wiping");
      }

      // Update topbar & footer controls in place
      const bugLabel = document.getElementById("f1tv-bug-label");
      if (bugLabel) {
        bugLabel.textContent = isTitle
          ? `WORLD FEED • ROUND ${state.raceIdx + 1}`
          : isCircuit
          ? "TRACK TELEMETRY • 3D CIRCUIT"
          : isAction
          ? `ACTION ZONE • ${h.year} ARCHIVE`
          : "OFFICIAL FIA STARTING GRID";
      }
      host.querySelectorAll("[data-bc-act]").forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.bcAct) === actIdx);
      });
      if (skipBtn) skipBtn.textContent = isGrid ? "Proceed to Grid →" : "Skip Broadcast →";
      const footerTag = document.getElementById("f1tv-footer-tag");
      if (footerTag) {
        footerTag.textContent = isTitle
          ? `FORMULA 1 ${gpTitleUpper} GRAND PRIX`
          : isCircuit
          ? "3-SECTOR TRACK TELEMETRY FLY-BY"
          : isAction
          ? `ACTION ZONE • ${c.short.toUpperCase()} (${h.year})`
          : "FORMATION LAP READY";
      }
      const footerCta = document.getElementById("f1tv-footer-cta");
      if (footerCta) {
        footerCta.innerHTML = isGrid
          ? `<button type="button" class="f1-btn-start" id="f1tv-go-grid" style="flex:0 0 auto;padding:8px 18px;font-size:12.5px;">Proceed to Lights Out →</button>`
          : `<button type="button" class="f1tv-skip-btn" id="f1tv-next-act" style="padding:5px 12px;font-size:11px;">Next →</button>`;
        const goGridBtn = document.getElementById("f1tv-go-grid");
        if (goGridBtn) goGridBtn.addEventListener("click", closeBroadcast);
        const nextActBtn = document.getElementById("f1tv-next-act");
        if (nextActBtn) nextActBtn.addEventListener("click", () => renderAct(curAct + 1, true));
      }

      // Build inner stage HTML
      let stageHtml = "";
      if (isTitle) {
        stageHtml = `
          <div class="f1tv-title-card">
            <div class="f1tv-title-stripes" aria-hidden="true"></div>
            <div class="f1tv-title-core">
              <div class="f1tv-title-logo">${F1_LOGO_SVG}</div>
              <div class="f1tv-title-sub">FORMULA 1 • SEASON ${state.season} • ROUND ${state.raceIdx + 1} / 20</div>
              <h1 class="f1tv-title-gp">${esc(gpTitleUpper)} GRAND PRIX</h1>
              <div class="f1tv-title-meta">
                <span>${c.flag} ${esc(c.name || c.short)}</span>
                <span>•</span>
                <span>${rw.totalLaps} LAPS</span>
                <span>•</span>
                <span>${esc(rw.weather.label.toUpperCase())}</span>
              </div>
              <div class="f1tv-title-rule"></div>
            </div>
          </div>
        `;
      } else if (isCircuit) {
        stageHtml = `
          <div class="f1tv-circuit-split">
            <div class="f1tv-info-panel">
              <div class="f1tv-info-round">ROUND ${state.raceIdx + 1} • SEASON ${state.season}</div>
              <h2 class="f1tv-info-name">${c.flag} ${esc(c.name || c.short)}</h2>
              <div class="f1tv-info-sub">${esc(c.country)} • ${rw.isStreet ? "Street Circuit" : "Permanent Autodrome"}</div>
              <div class="f1tv-info-rows">
                <div class="f1tv-info-row">
                  <span class="f1tv-info-k">TRACK DISTANCE</span>
                  <span class="f1tv-info-v">${c.len} km <small>/ ${milesStr} miles</small></span>
                </div>
                <div class="f1tv-info-row">
                  <span class="f1tv-info-k">LAPS</span>
                  <span class="f1tv-info-v">${rw.totalLaps}</span>
                </div>
                <div class="f1tv-info-row">
                  <span class="f1tv-info-k">RACE LAP RECORD</span>
                  <span class="f1tv-info-v is-rec">${esc(h.record)}</span>
                </div>
                <div class="f1tv-info-row is-dual">
                  <div>
                    <span class="f1tv-info-k">CORNERS</span>
                    <span class="f1tv-info-v">${h.corners}</span>
                  </div>
                  <div>
                    <span class="f1tv-info-k">FIRST GP</span>
                    <span class="f1tv-info-v">${h.firstGp}</span>
                  </div>
                </div>
              </div>
              <div class="f1tv-sector-legend">
                <span class="f1tv-sec-dot s1" id="f1tv-sec-1"><i></i>SECTOR 1</span>
                <span class="f1tv-sec-dot s2" id="f1tv-sec-2"><i></i>SECTOR 2</span>
                <span class="f1tv-sec-dot s3" id="f1tv-sec-3"><i></i>SECTOR 3</span>
              </div>
            </div>

            <div class="f1tv-3d-wrap">
              <div class="f1tv-3d-plane">
                <div class="f1tv-3d-grid"></div>
                <svg class="f1tv-3d-svg" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet">
                  <defs>
                    <filter id="f1tv-glow" x="-25%" y="-25%" width="150%" height="150%">
                      <feGaussianBlur stdDeviation="7" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  <!-- Extruded 3D Depth Shadow & Side Wall -->
                  <g transform="translate(0, 24)">
                    <path d="${esc(c.svgPath)}" fill="none" stroke="rgba(0,0,0,0.7)" stroke-width="46" stroke-linecap="round" stroke-linejoin="round" />
                  </g>
                  <g transform="translate(0, 11)">
                    <path d="${esc(c.svgPath)}" fill="none" stroke="#1b2130" stroke-width="38" stroke-linecap="round" stroke-linejoin="round" />
                  </g>
                  <!-- Base Asphalt Track Surface -->
                  <path d="${esc(c.svgPath)}" fill="none" stroke="#11151f" stroke-width="28" stroke-linecap="round" stroke-linejoin="round" />
                  <!-- Authentic F1 TV 3 Color-Coded Sectors (S1 Red, S2 Blue, S3 Yellow) -->
                  <path id="f1tv-3d-s1" d="${esc(c.svgPath)}" fill="none" stroke="#e10600" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" />
                  <path id="f1tv-3d-s2" d="${esc(c.svgPath)}" fill="none" stroke="#2563eb" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" />
                  <path id="f1tv-3d-s3" d="${esc(c.svgPath)}" fill="none" stroke="#eab308" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" />
                  <!-- Live Glowing Telemetry Trace -->
                  <path id="f1tv-3d-trace" d="${esc(c.svgPath)}" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" filter="url(#f1tv-glow)" opacity="0.9" />
                  <!-- Start / Finish Checkered Marker -->
                  <circle cx="${sfX.toFixed(1)}" cy="${sfY.toFixed(1)}" r="14" fill="#ffffff" stroke="#07080d" stroke-width="4" />
                  <!-- Live Telemetry Car Beacon -->
                  <circle id="f1tv-3d-halo" cx="${sfX.toFixed(1)}" cy="${sfY.toFixed(1)}" r="26" fill="rgba(225,6,0,0.38)" />
                  <circle id="f1tv-3d-dot" cx="${sfX.toFixed(1)}" cy="${sfY.toFixed(1)}" r="10" fill="#ffffff" stroke="#e10600" stroke-width="4" />
                </svg>
              </div>
              <div class="f1tv-tel-overlay">
                <div class="f1tv-tel-live">
                  <div>
                    <div style="font-size:9px;letter-spacing:0.14em;color:#8890a4;text-transform:uppercase;">SPEED</div>
                    <div id="f1tv-tel-spd" style="font-family:'JetBrains Mono',monospace;font-size:20px;font-weight:700;color:#fff;">298 <span style="font-size:10px;color:#9ba1b2;">KM/H</span></div>
                  </div>
                  <div style="text-align:right;">
                    <div style="font-size:9px;letter-spacing:0.14em;color:#8890a4;text-transform:uppercase;">GEAR</div>
                    <div id="f1tv-tel-gear" style="font-family:'JetBrains Mono',monospace;font-size:20px;font-weight:700;color:#e10600;">7</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
      } else if (isAction) {
        stageHtml = `
          <div class="f1tv-action-split">
            <div class="f1tv-action-photo-frame">
              <img src="${esc(momentPhoto)}" alt="${esc(h.moment)}" onerror="this.src='${esc(circuitPhoto)}';" />
              <div class="f1tv-action-year-tag">F1 ARCHIVE • ${h.year}</div>
            </div>
            <div class="f1tv-action-card">
              <div class="f1tv-action-circuit">${esc(c.short.toUpperCase())}</div>
              <div class="f1tv-action-redbar">ACTION ZONE</div>
              <h2 class="f1tv-action-title">${esc(h.moment)}</h2>
              <p class="f1tv-action-desc">${esc(h.desc)}</p>
              <div class="f1tv-action-stats">
                <div class="f1tv-tel-item"><span class="f1tv-tel-k">LAP RECORD</span><span class="f1tv-tel-v" style="font-size:13px;">${esc(h.record)}</span></div>
                <div class="f1tv-tel-item"><span class="f1tv-tel-k">MANDATORY STOPS</span><span class="f1tv-tel-v">${rw.mandatoryStops} PIT${rw.mandatoryStops > 1 ? "S" : ""}</span></div>
                <div class="f1tv-tel-item"><span class="f1tv-tel-k">FORECAST</span><span class="f1tv-tel-v" style="font-size:13px;">${esc(rw.weather.label)}</span></div>
              </div>
            </div>
          </div>
        `;
      } else {
        // FIXED F1 STARTING GRID ORDER: Row 1 = P1 (left) & P2 (right), Row 2 = P3 & P4 ... Row 10 = P19 & P20!
        const oddRows = sortedGrid.filter((_, i) => i % 2 === 0);
        const evenRows = sortedGrid.filter((_, i) => i % 2 === 1);
        const renderGridRow = (car, animIdx) => {
          const delayMs = animIdx * 38;
          const isD1 = car.key === "D1";
          const isD2 = car.key === "D2";
          const gapStr = car.gridPos === 1 ? "POLE" : `+${(car.qualiGap || 0).toFixed(3)}s`;
          return `
            <div class="f1tv-grid-row ${isD1 ? "is-d1" : ""} ${isD2 ? "is-d2" : ""} ${car.gridPos === 1 ? "is-pole" : ""}" style="animation-delay:${delayMs}ms;">
              <span class="f1-pos-box">${car.gridPos}</span>
              <span class="f1-team-stripe" style="background:${car.color};"></span>
              <span class="f1tv-grid-name" style="font-weight:${car.isPlayer ? "700" : "500"};">${esc(car.name)}${car.isPlayer ? ` <span class="f1tv-grid-you" style="color:${car.color};">${car.key}</span>` : ""}</span>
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
                <h2 class="f1tv-lt-title">STARTING GRID</h2>
              </div>
              ${
                poleCar
                  ? `<div class="f1tv-pole-callout" style="--pole-col:${poleCar.color};">
                       <div class="f1tv-pole-kicker">POLE POSITION</div>
                       <div class="f1tv-pole-name">${esc(poleCar.name)}</div>
                       <div class="f1tv-pole-team">${esc(poleCar.team)}</div>
                     </div>`
                  : ""
              }
            </div>
            <div class="f1tv-grid-cols">
              <div class="f1tv-grid-col is-left">
                ${oddRows.map((car, i) => renderGridRow(car, i * 2)).join("")}
              </div>
              <div class="f1tv-grid-col is-right">
                ${evenRows.map((car, i) => renderGridRow(car, i * 2 + 1)).join("")}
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

      // Animate progress bar + 3-sector circuit segmentation & live 3D telemetry dot
      const dur = ACT_DURATIONS[actIdx] || 5000;
      const startTs = performance.now();
      const tracePath = isCircuit ? document.getElementById("f1tv-3d-trace") : null;
      const s1Path = isCircuit ? document.getElementById("f1tv-3d-s1") : null;
      const s2Path = isCircuit ? document.getElementById("f1tv-3d-s2") : null;
      const s3Path = isCircuit ? document.getElementById("f1tv-3d-s3") : null;
      const dotEl = isCircuit ? document.getElementById("f1tv-3d-dot") : null;
      const haloEl = isCircuit ? document.getElementById("f1tv-3d-halo") : null;
      const spdEl = isCircuit ? document.getElementById("f1tv-tel-spd") : null;
      const gearEl = isCircuit ? document.getElementById("f1tv-tel-gear") : null;
      const sec1 = isCircuit ? document.getElementById("f1tv-sec-1") : null;
      const sec2 = isCircuit ? document.getElementById("f1tv-sec-2") : null;
      const sec3 = isCircuit ? document.getElementById("f1tv-sec-3") : null;
      let pathTotalLen = 0;
      if (tracePath && typeof tracePath.getTotalLength === "function") {
        pathTotalLen = tracePath.getTotalLength();
        tracePath.style.strokeDasharray = `${pathTotalLen}`;
        tracePath.style.strokeDashoffset = `${pathTotalLen}`;
        const seg = pathTotalLen / 3;
        if (s1Path) {
          s1Path.style.strokeDasharray = `${seg} ${pathTotalLen}`;
          s1Path.style.strokeDashoffset = "0";
        }
        if (s2Path) {
          s2Path.style.strokeDasharray = `${seg} ${pathTotalLen}`;
          s2Path.style.strokeDashoffset = `${-seg}`;
        }
        if (s3Path) {
          s3Path.style.strokeDasharray = `${seg + 4} ${pathTotalLen}`;
          s3Path.style.strokeDashoffset = `${-seg * 2}`;
        }
      }

      const progFill = document.getElementById("f1tv-prog-fill");
      const tickBroadcast = (now) => {
        const elapsed = now - startTs;
        const pct = Math.min(1, elapsed / dur);
        if (progFill) progFill.style.transform = `scaleX(${pct.toFixed(4)})`;

        if (isCircuit && rw && rw.trackLut) {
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
          const [pPrevX, pPrevY] = sampleTrack(rw.trackLut, (lapFrac - 0.015 + 1) % 1);
          const [pNextX, pNextY] = sampleTrack(rw.trackLut, (lapFrac + 0.015) % 1);
          const v1x = px - pPrevX, v1y = py - pPrevY;
          const v2x = pNextX - px, v2y = pNextY - py;
          const dotP = v1x * v2x + v1y * v2y;
          const mag = Math.max(0.001, Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y));
          const straightness = Math.max(0, Math.min(1, (dotP / mag + 1) * 0.5));
          const simSpd = Math.round(105 + Math.pow(straightness, 2.2) * 218);
          const simGear = Math.max(2, Math.min(8, Math.round(2 + Math.pow(straightness, 1.8) * 6)));
          if (spdEl && spdEl.firstChild) spdEl.firstChild.data = simSpd + " ";
          setText(gearEl, String(simGear));

          if (sec1) sec1.classList.toggle("is-lit", lapFrac < 0.34);
          if (sec2) sec2.classList.toggle("is-lit", lapFrac >= 0.34 && lapFrac < 0.67);
          if (sec3) sec3.classList.toggle("is-lit", lapFrac >= 0.67);
        }

        if (pct < 1) {
          rwBroadcastRaf = requestAnimationFrame(tickBroadcast);
        } else if (actIdx < 3) {
          renderAct(actIdx + 1, true);
        } else {
          rwBroadcastTimer = setTimeout(() => {
            if (document.getElementById("f1tv-bc-overlay")) closeBroadcast();
          }, 900);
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
      setText(progTxt, `${pct}% • ${rw.circuit.short}`);
      const lapTxt = document.getElementById("rw-lap-text");
      setText(lapTxt, `FLYING LAP ${pct}%`);

      if (!q.lastPaint || now - q.lastPaint >= 32) {
        drawRadarCanvas(now);
        q.lastPaint = now;
      }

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

  function startLiveRace(result = {auto:true, delta:0, text:"Driver control"}) {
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
    if (result.auto) sfx?.lightsOut();
    for (const car of rw.cars) {
      if (car.isPlayer) car.laps += result.delta / 76;
      else {
        car.laps += (Math.random() - .5) * .011;
        weekend.pace(car, rw, 0);
      }
    }
    pushRaceLog("START · " + result.text, "radio");
    rw.lastLeaderKey = getSortedCars().find((c) => !c.dnf)?.key || null;
    rw.greenClearUntil = 0;
    rw.pitFeed = [];
    rw.bcPopups = [];
    F1Music.startRacePool();
    renderSeasonTab();
    radio(result.call || "go");
    if (result.call === "jump") {
      const pCar = d1 && !d1.dnf ? d1 : d2;
      if (pCar) {
        pushF1BroadcastPopup({
          kind: "stewards",
          kicker: "FIA STEWARDS",
          title: `CAR ${pCar.gridPos} (${pCar.short}) — FALSE START`,
          sub: "TIME LOST AT LAUNCH • NO FURTHER ACTION",
        });
      }
    }
  }

  function getSortedCars() {
    if (rw.phase === "finished") return rw.cars.slice();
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
    if (!rw || rw.phase !== "racing") return;
    if (rw.activeRadio && cfg.sound !== "red") return;
    if (rw.pitWindow) {
      if (cfg.sound === "red") rw.pendingFlag = cfg;
      return;
    }
    if (cfg.call) radio(cfg.call, 2);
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
    setRacePaused(Boolean(keepPaused));
    syncPitWallButtons();
    updateRaceLiveDOM();
  }

  function pitWindowWidth() {
    return Math.min(44, rw.level.window + (state.rd.pit - 1) * 1.6);
  }

  function resolvePitStopMinigame() {
    if (!rw || !rw.pitWindow || rw.pitWindow.resolved) return;
    const pw = rw.pitWindow;
    pw.resolved = true;
    radio("release", 2);
    stopMinigameLoop();

    const cur = pw.cursor;
    const greenWidth = pitWindowWidth();
    const greenLeft = (100 - greenWidth) / 2;
    const distFromCenter = Math.abs(cur - 50);
    const target = rw.cars.find((x) => x.key === pw.carKey);

    let resText = "Standard 2.9s Stop";
    let resCls = "res-slow";
    if (distFromCenter <= greenWidth * 0.28 && target && !target.dnf) {
      target.laps += 1 / 76;
      resText = "Purple 1.9s Stop (1.0s gained)";
      resCls = "res-perfect";
      pushRaceLog(`⚡ PURPLE 1.9s PIT STOP for ${target.short}! (1.0s gained)`, "pit");
      if (sfx) sfx.drsOpen();
    } else if (cur >= greenLeft && cur <= greenLeft + greenWidth && target && !target.dnf) {
      target.laps += .6 / 76;
      resText = "Clean 2.3s Stop (0.6s gained)";
      resCls = "res-good";
      pushRaceLog(`🔧 Clean 2.3s pit stop for ${target.short}! (0.6s gained)`, "pit");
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

    rwMinigameTimer = setTimeout(completePit, 750);
  }

  function completePit() {
    rwMinigameTimer = null;
    if (!rw) return;
    rw.pitWindow = null;
    clearOverlayHost();
    if (rw.pendingFlag) {
      const flag = rw.pendingFlag;
      rw.pendingFlag = null;
      openRadioDecision(flag);
      return;
    }
    if (rw.pitQueueModals && rw.pitQueueModals.length && rw.phase === "racing") {
      maybeOpenNextPitModal();
      return;
    }
    setRacePaused(false);
    syncPitWallButtons();
    updateRaceLiveDOM();
  }

  function renderPitStopOverlay() {
    const host = document.getElementById("rw-radio-host");
    if (!host || !rw || !rw.pitWindow || rw.phase !== "racing") return;
    const pw = rw.pitWindow;
    const greenWidth = pitWindowWidth();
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
      pw.cursor += pw.dir * dt * (92 + rw.level.index * 9);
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
    radio("box", 2);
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
    const defaultT = rw.wetness >= 68 ? "W" : rw.wetness >= 30 ? "I" : "S";

    // Bunch all active cars tightly for standing restart
    const active = getSortedCars().filter((c) => !c.dnf);
    const leadLapFloor = Math.floor(Math.max(1, active[0] ? active[0].laps : 1));
    active.forEach((c, i) => {
      c.laps = leadLapFloor - i * 0.007;
      c.inPitTimer = 0;
      c.pitQueue = null;
      c.damage = "none";
      if (!c.isPlayer) {
        c.stops = Math.max(c.stops, 1);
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
    pushF1BroadcastPopup({
      kind: "hazard",
      kicker: "RETIRED",
      title: crashedCar.name,
      sub: `• ${reason.toUpperCase()}`,
    });

    if (rw.leaderLap >= rw.totalLaps - 1) return;

    if (severity === "red" && Math.random() < 0.14 && !rw.triggeredRadios.has("redflag")) {
      rw.triggeredRadios.add("redflag");
      rw.flag = "RED";
      radio("red", 3);
      rw.flagSector = sector;
      pushRaceLog(`🚩 RED FLAG! Heavy barrier damage in Sector ${sector} — race suspended!`, "fia");
      triggerRedFlagRestart();
      return;
    }

    if (severity === "sc" || (severity === "red" && rw.flag === "GREEN")) {
      rw.flag = "SC";
      radio("sc", 3);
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
      radio("vsc", 3);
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
        badge: "🌧️ WEATHER RADAR ALERT", call: "rain",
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
        badge: "☀️ DRYING TRACK CROSSOVER", call: "dry",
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
          badge: `🎧 ${behind.short} TEAM RADIO`, call: "swap",
          color: "#b855ff",
          sound: "radio",
          title: `"I'm much faster than ${ahead.short} on these tyres!"`,
          body: `${behind.name} (${Math.round(100 - behind.wear)}% grip) is stuck right behind ${ahead.name} (${Math.round(100 - ahead.wear)}% grip) and losing ~0.7s/lap in dirty air.`,
          choices: [
            {
              title: `🔁 Team Order: Swap Positions (${ahead.short} lets ${behind.short} pass)`,
              sub: "Clean swap on the next straight — zero time lost battling",
              action: () => {
                rw.teamOrder = "swap";
                pushRaceLog(`🎧 PIT WALL: "${ahead.short}, let ${behind.short} through — different strategies!"`, "radio");
              },
            },
            {
              title: "🏁 Free to Race (Keep it clean!)",
              sub: "No team orders — let your drivers settle it on track",
              action: () => {
                rw.teamOrder = "free";
                pushRaceLog("🎧 PIT WALL: Free to race, keep it clean!", "radio");
              },
            },
            {
              title: "✋ Hold Positions (Save Tyres & Bring Points Home)",
              sub: "Both cars switch to Hold & Balanced to avoid any collision risk",
              action: () => {
                rw.teamOrder = "hold";
                ahead.pace = behind.pace = "balanced";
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
    const aiLoss = rw.flag === "SC" || rw.flag === "VSC" ? basePitLoss : .268 - .013 * rw.level.index;
    const totalLoss = (car.isPlayer ? basePitLoss : aiLoss) + repairPenalty + (isDoubleStack ? 1.5 / 76 : 0);
    car.laps -= totalLoss;
    car.inPitTimer = 2.6;
    recordPitTimer(car, newTyre, repairPenalty, isDoubleStack);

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

  const paceMap = {
    save: { speed: -0.62, wear: 0.62, risk: 0.32 },
    balanced: { speed: 0, wear: 1.0, risk: 1.0 },
    push: { speed: 0.85, wear: 1.48, risk: 1.65 },
  };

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
        rw.greenClearUntil = performance.now() + 3600;
        if (old === "SC" || old === "VSC") {
          pushRaceLog(`🟢 GREEN FLAG! ${old === "SC" ? "Safety Car in this lap — racing resumed!" : "VSC ending — full pace!"}`, "fia");
          radio("green", 2);
          for (const car of rw.cars) if (!car.isPlayer) weekend.pace(car, rw, rw.leaderLap - 1);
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

    let safetyOrder;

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
      if (c.ersMode === "overtake" && c.ers > 2 && rw.flag === "GREEN") {
        c.ers = Math.max(0, c.ers - 26 * lapFracPerSec * simDt);
        ersPaceBoost = 1.25 + (c.ersStat - 75) * 0.015;
      } else {
        const regen = c.pace === "save" ? 18 : 11;
        c.ers = Math.min(100, c.ers + regen * lapFracPerSec * simDt);
        if (c.ersMode === "overtake" && c.ers <= 2) c.ersMode = "auto";
      }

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
      const wearPen = c.wear > 72 ? 0.528 + (c.wear - 72) * 0.11 : c.wear > 48 ? (c.wear - 48) * 0.022 : 0;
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
        safetyOrder ??= getSortedCars();
        const rankIdx = safetyOrder.indexOf(c);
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
            const prevFlKey = rw.fastestLap.key;
            rw.fastestLap = { time: scaledLapSec, driver: c.short, key: c.key };
            if (c.completedLaps >= 2 && prevFlKey !== c.key) {
              pushF1BroadcastPopup({
                kind: "fastest",
                title: c.name,
                sub: formatLapTimeSec(scaledLapSec),
              });
            }
          }
        }
        c.lapStartTime = rw.raceTimeSec;
        c.completedLaps = newLapInt;

        if (!c.isPlayer && newLapInt < rw.totalLaps) {
          c.pitQueue = weekend.strategy(c, rw, newLapInt);
        }
        if (c.pitQueue && newLapInt < rw.totalLaps && (!c.pitLap || newLapInt >= c.pitLap)) {
          // Adjacent arrivals may share a pit box across simulation ticks.
          const dbl = c.isPlayer && rw.raceTimeSec < rw.boxBusyUntil;
          if (c.isPlayer) rw.boxBusyUntil = rw.raceTimeSec + 2.6 * BASE_LAP_SEC / 76;
          executePitStop(c, newLapInt, dbl);
        }
        if (!c.isPlayer) weekend.pace(c, rw, newLapInt);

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
            if (c.isPlayer || Math.random() < 0.45) {
              pushF1BroadcastPopup({
                kind: "hazard",
                kicker: "OFF TRACK",
                title: c.name,
              });
            }
            // Occasional authentic FIA Stewards ruling (track limits / causing collision / NFA)
            if (!c.hadStewardRuling && Math.random() < (c.isPlayer ? 0.14 : 0.24)) {
              c.hadStewardRuling = true;
              const isPen = Math.random() < 0.58;
              if (isPen) {
                const reason = Math.random() < 0.65 ? "TRACK LIMITS" : "LEAVING THE TRACK & GAINING AN ADVANTAGE";
                c.laps -= 5 / 76;
                pushRaceLog(`⚖️ FIA STEWARDS: 5-second time penalty for ${c.short} (${reason}).`, "fia");
                pushF1BroadcastPopup({
                  kind: "stewards",
                  title: `CAR ${c.gridPos} (${c.short}) — 5 SECOND TIME PENALTY`,
                  sub: reason,
                });
              } else {
                pushF1BroadcastPopup({
                  kind: "stewards",
                  title: `CAR ${c.gridPos} (${c.short}) — INCIDENT NOTED`,
                  sub: "NO FURTHER INVESTIGATION",
                });
              }
            }

            // Rare minor front-wing damage radio for player car
            if (c.isPlayer && c.damage === "none" && Math.random() < 0.28 && !rw.triggeredRadios.has(`dmg_${c.key}`)) {
              rw.triggeredRadios.add(`dmg_${c.key}`);
              c.damage = "wing";
              openRadioDecision({
                badge: `🔧 ${c.short} DAMAGE ALERT`, call: "damage",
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

    let leaderCar;
    for (const c of rw.cars) if (!c.dnf && (!leaderCar || c.laps > leaderCar.laps)) leaderCar = c;
    // Update leader lap & trigger strategic pit-wall radios
    if (leaderCar) {
      if (leaderCar.laps >= 0.45 && rw.lastLeaderKey && leaderCar.key !== rw.lastLeaderKey) {
        rw.lastLeaderKey = leaderCar.key;
        pushF1BroadcastPopup({
          kind: "leader",
          kicker: "NEW RACE LEADER",
          title: leaderCar.name,
          sub: leaderCar.team,
          accent: leaderCar.color,
        });
      } else if (!rw.lastLeaderKey) {
        rw.lastLeaderKey = leaderCar.key;
      }
      const nextLeaderLap = Math.min(rw.totalLaps, Math.max(1, Math.floor(leaderCar.laps) + 1));
      if (nextLeaderLap > rw.leaderLap) {
        rw.leaderLap = nextLeaderLap;
        if (rw.leaderLap <= rw.totalLaps) {
          checkStrategicRadios(rw.leaderLap);
          maybeChallenge();
          if (rw.leaderLap === rw.totalLaps) radio("last");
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

  // Paint changing car positions separately from the track. CSS sizes the
  // layers together, so no frame needs to measure layout or rescale the map.
  let radar = null;
  function releaseRadar() {
    radar?.observer.disconnect();
    radar = null;
  }

  function drawRadarCanvas(nowTs) {
    const canvas = document.getElementById("rw-radar-canvas");
    if (!canvas || !rw) return;
    if (canvas !== radar?.canvas) {
      releaseRadar();
      const observer = new ResizeObserver(() => {
        if (radar?.canvas !== canvas || !canvas.isConnected) return;
        radar.resize = true;
        if (rw?.phase !== "racing" || rw.paused) drawRadarCanvas(performance.now());
      });
      radar = { canvas, observer, base: document.getElementById("rw-track"), resize: true };
      observer.observe(canvas);
    }
    const {base} = radar;
    if (radar.resize) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const scale = Math.min(1.5, devicePixelRatio || 1, Math.sqrt((lowFx ? 550000 : 1050000) / (w * h)));
      const width = Math.max(1, Math.round(w * scale)), height = Math.max(1, Math.round(h * scale));
      if (canvas.width !== width || canvas.height !== height) {
        for (const layer of [base, canvas]) {
          layer.width = width;
          layer.height = height;
        }
        radar.style = null;
      }
      radar.resize = false;
    }
    const w = canvas.width, h = canvas.height;
    const style = rw.flag + (rw.wetness >= 28 ? "-wet" : "");
    if (style !== radar.style) {
      radar.style = style;
      radar.map = drawTrack(base.getContext("2d"), w, h);
    }
    drawCars(canvas.getContext("2d"), nowTs, w, h, radar.map);
  }

  function drawTrack(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const lut = rw.trackLut;
    const pad = Math.max(28, Math.min(54, h * .09));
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

    return {tx, ty};
  }

  function drawCars(ctx, nowTs, w, h, {tx, ty}) {
    ctx.clearRect(0, 0, w, h);
    const lut = rw.trackLut;
    let p1;
    for (const car of rw.cars) if (!car.dnf && (!p1 || car.laps > p1.laps)) p1 = car;

    let firstTag = null;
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
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();

        // Crisp 3-letter pill tag right above player car
        ctx.shadowBlur = 0;
        ctx.font = "900 10px Inter, sans-serif";
        const tag = `${car.key}:${car.short}`;
        const tw = car.tagWidth ??= Math.ceil(ctx.measureText(tag).width) + 10;
        ctx.fillStyle = "rgba(10,12,18,0.88)";
        ctx.strokeStyle = car.color;
        ctx.lineWidth = 1.2;
        const x = Math.max(tw / 2, Math.min(w - tw / 2, px));
        const crowded = firstTag && Math.abs(firstTag.x - x) < tw + 3 && Math.abs(firstTag.y - py) < 21;
        const y = crowded ? py + 11 : py - 26;
        firstTag = { x, y: py };
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(x - tw / 2, y, tw, 15, 4) : ctx.rect(x - tw / 2, y, tw, 15);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.fillText(tag, x, y + 11);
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

    for (const car of rw.cars) if (!car.isPlayer) drawCarDot(car);
    for (const car of rw.cars) if (car.isPlayer) drawCarDot(car);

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
    if (rw.wetness >= 18 && !lowFx && !reducedMotion.matches) {
      const rainAlpha = Math.min(0.65, (rw.wetness - 12) / 110);
      ctx.save();
      ctx.strokeStyle = `rgba(145, 205, 255, ${rainAlpha.toFixed(2)})`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      const elapsed = Math.min(3, (nowTs - (radar.rainTime || nowTs)) / 33);
      radar.rainTime = nowTs;
      for (const drop of rw.rainDrops) {
        if (!rw.paused) {
          drop.y += drop.spd * 0.025 * elapsed;
          drop.x -= drop.spd * 0.008 * elapsed;
          if (drop.y > 1) { drop.y = -0.05; drop.x = Math.random(); }
          if (drop.x < 0) drop.x = 1;
        }
        const dx = drop.x * w;
        const dy = drop.y * h;
        ctx.moveTo(dx, dy);
        ctx.lineTo(dx - drop.len * 0.35, dy + drop.len);
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  function setRacePaused(value) {
    rw.paused = value;
    F1Music.setRacePaused(value);
    const button = document.getElementById("rw-pause");
    if (button) button.textContent = value ? "▶ Resume" : "⏸ Pause";
    if (value) stopRaceLoop();
    else if (!rwRafId) startRaceLoop();
  }

  function startRaceLoop() {
    stopRaceLoop();
    if (rw.paused || document.hidden) return;
    rwLastFrameTs = performance.now();
    rwLastHudTs = 0;
    let lastPaint = 0;
    const tick = (now) => {
      rwRafId = null;
      if (rw?.phase !== "racing" || rw.paused || activeTab !== "season" || document.hidden) return;
      // Substeps keep pit entry, flags and lap timing independent of refresh
      // rate. Discard long stalls instead of jumping through several corners.
      let dt = Math.min(.18, Math.max(0, (now - rwLastFrameTs) / 1000));
      rwLastFrameTs = now;
      while (dt > 0 && !rw.paused && rw.phase === "racing") {
        const part = Math.min(dt, .05 / rw.speedMult);
        stepRaceSim(part);
        dt -= part;
      }
      if (rw.phase !== "racing") return;
      const interval = reducedMotion.matches ? 50 : lowFx ? 1000 / 30 : 1000 / 60;
      if (now - lastPaint >= interval - .8 || rw.paused) {
        lastPaint = Math.max(lastPaint + interval, now - interval * .4);
        drawRadarCanvas(now);
      }
      if (now - rwLastHudTs >= 250 || rw.paused) {
        rwLastHudTs = now;
        updateRaceLiveDOM();
      }
      if (!rw.paused && !rwRafId) rwRafId = requestAnimationFrame(tick);
    };
    rwRafId = requestAnimationFrame(tick);
  }

  document.addEventListener("visibilitychange", () => {
    if (!rw || activeTab !== "season" || viewFutEl.classList.contains("hidden")) return;
    if (document.hidden) weekend.suspend();
    if (rw.phase === "racing") {
      if (document.hidden) stopRaceLoop();
      else if (rw.shiftCar) startShiftChallenge(rw.shiftCar);
      else if (!rw.paused) startRaceLoop();
    }
  });

  document.addEventListener("keydown", (e) => {
    const viewFut = document.getElementById("view-fut");
    const futVisible = viewFut && !viewFut.classList.contains("hidden");
    const inInput = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);

    if (futVisible && !packModal.classList.contains("hidden") && e.key === "Tab") {
      const targets = [...packModal.querySelectorAll("button:not(:disabled), a[href]")].filter(el => el.getClientRects().length);
      const first = targets[0], last = targets[targets.length - 1];
      if (first && (!packModal.contains(document.activeElement) ||
          document.activeElement === (e.shiftKey ? first : last))) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
      return;
    }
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
          document.getElementById("wk-skip") ||
          document.getElementById("sign-done") ||
          document.getElementById("sell-done");
        if (dismissBtn) {
          e.preventDefault();
          dismissBtn.click();
        }
        return;
      }
    }

    if (!futVisible || inInput || activeTab !== "season" || !rw || weekend.active || e.repeat ||
        !settingsModal.classList.contains("hidden")) return;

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
      setRacePaused(!rw.paused);
    }
  });

  function finishLiveRace() {
    stopRaceLoop();
    stopMinigameLoop();
    F1Music.fadeOutRace(1100);
    rw.phase = "finished";
    rw.activeRadio = null;
    rw.pitWindow = null;
    rw.pitQueueModals = [];
    rw.shellBuilt = false;

    clearOverlayHost();

    // Use the same seconds per lap as the timing tower.
    rw.cars.forEach((c) => {
      if (c.dnf) {
        c.finalScore = -999 + c.laps;
        return;
      }
      const dryCompounds = [...c.compoundsUsed].filter((t) => t === "S" || t === "M" || t === "H").length;
      let pen = 0;
      if (c.stops < rw.mandatoryStops) {
        const seconds = 25 * (rw.mandatoryStops - c.stops);
        pen += seconds / 76;
        c.penaltyText = `+${seconds}s (Missed mandatory stop)`;
      } else if (!rw.hadWetTrack && dryCompounds < 2) {
        pen += 25 / 76;
        c.penaltyText = "+25s (Used only 1 dry compound)";
      }
      c.finalScore = c.laps - pen;
      if (c.isPlayer && c.penaltyText) {
        pushRaceLog(`🚨 FIA PENALTY for ${c.short}: ${c.penaltyText}!`, "incident");
      }
    });

    rw.cars.sort((a, b) => b.finalScore - a.finalScore);
    radio(rw.cars[0].isPlayer && !rw.cars[0].dnf ? "win" : "flag", 4);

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
    releaseRadar();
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
        setText(ersBtn, isOn ? "ERS ON" : "ERS OFF");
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

  function setText(el, text) {
    if (!el || el.textContent === text) return;
    if (el.firstChild?.nodeType === 3 && el.childNodes.length === 1) el.firstChild.data = text;
    else el.textContent = text;
  }

  function updateTower(tower, sorted) {
    // Keep each driver's row and its child nodes for the entire race.
    sorted.forEach((car, i) => {
      const row = car.row;
      if (!row) return;
      if (tower.children[i] !== row) tower.insertBefore(row, tower.children[i]);
      const [pos, , , delta, tyre, gap] = row.children;
      row.classList.toggle("car-dnf", !!car.dnf);
      row.classList.toggle("is-fl", !car.dnf && rw.fastestLap.key === car.key);
      setText(pos, car.dnf ? "—" : String(i + 1));
      const change = car.dnf ? 0 : car.gridPos - i - 1;
      delta.classList.toggle("rw-delta-up", change > 0);
      delta.classList.toggle("rw-delta-dn", change < 0);
      setText(delta, change > 0 ? "▲" + change : change < 0 ? "▼" + -change : "·");
      if (tyre.firstElementChild.textContent !== car.tyre) {
        tyre.firstElementChild.className = "f1-tyre-ring tyre-" + car.tyre;
        setText(tyre.firstElementChild, car.tyre);
      }
      setText(tyre.lastElementChild, car.dnf ? "" : Math.round(100 - car.wear) + "%");
      gap.classList.toggle("in-box", car.inPitTimer > 0);
      setText(gap, car.dnf ? "OUT" : car.inPitTimer > 0 ? "PIT" : i === 0 ? "Interval" :
        "+" + Math.max(.001, (sorted[i - 1].laps - car.laps) * 76).toFixed(3));
    });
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
    if (lapEl) setText(lapEl, `${rw.leaderLap} / ${rw.totalLaps}`);
    const wEl = document.getElementById("rw-live-weather");
    if (wEl) setText(wEl, `${weatherTxt} ${wetPct}%`);

    const flagEl = document.getElementById("rw-flag-banner");
    const nowMs = performance.now();
    const isGreenClear = rw.flag === "GREEN" && rw.greenClearUntil && nowMs < rw.greenClearUntil;
    const isScEnding = rw.flag === "SC" && rw.flagLapsLeft <= 0.65;
    if (flagEl) {
      const flagMap = {
        GREEN: isGreenClear
          ? { cls: "flag-clear", txt: "TRACK CLEAR" }
          : { cls: "flag-green", txt: "GREEN FLAG" },
        YELLOW: { cls: "flag-yellow", txt: `YELLOW S${rw.flagSector}` },
        VSC: { cls: "flag-vsc", txt: "VSC DEPLOYED" },
        SC: { cls: "flag-sc", txt: isScEnding ? "SC ENDING" : "SAFETY CAR" },
        RED: { cls: "flag-red", txt: "RED FLAG" },
      };
      const fm = flagMap[rw.flag] || flagMap.GREEN;
      if (!flagEl.classList.contains(fm.cls)) flagEl.className = "f1-flag-pill " + fm.cls;
      setText(flagEl, fm.txt);
    }

    const towerShell = document.getElementById("rw-tower-shell");
    const towerFlagBar = document.getElementById("rw-tower-flag-bar");
    if (towerShell && towerFlagBar) {
      const effFlag = isGreenClear ? "CLEAR" : isScEnding ? "SC_END" : rw.flag;
      if (towerShell.dataset.flag !== effFlag) {
        towerShell.dataset.flag = effFlag;
        if (effFlag === "YELLOW") {
          towerFlagBar.innerHTML = `<span class="f1-tf-main">YELLOW FLAG</span><span class="f1-tf-sub">SECTOR ${rw.flagSector}</span>`;
        } else if (effFlag === "SC") {
          towerFlagBar.innerHTML = `<span class="f1-tf-fia">${FIA_CREST_SVG}</span><span class="f1-tf-main">SAFETY CAR</span>`;
        } else if (effFlag === "SC_END") {
          towerFlagBar.innerHTML = `<span class="f1-tf-fia">${FIA_CREST_SVG}</span><span class="f1-tf-main">SAFETY CAR</span><span class="f1-tf-end">ENDING</span>`;
        } else if (effFlag === "VSC") {
          towerFlagBar.innerHTML = `<span class="f1-tf-fia">${FIA_CREST_SVG}</span><span class="f1-tf-main">VIRTUAL SAFETY CAR</span>`;
        } else if (effFlag === "RED") {
          towerFlagBar.innerHTML = `<span class="f1-tf-main">RED FLAG</span>`;
        } else if (effFlag === "CLEAR") {
          towerFlagBar.innerHTML = `<span class="f1-tf-main">GREEN FLAG</span><span class="f1-tf-sub">TRACK CLEAR</span>`;
        } else {
          towerFlagBar.innerHTML = "";
        }
      }
    }

    const pitWinChip = document.getElementById("rw-pit-window-chip");
    if (pitWinChip) {
      const pInfo = computePitWindowInfo(rw.totalLaps, rw.mandatoryStops);
      const inWin = pInfo.windows.some((w) => rw.leaderLap >= w.start && rw.leaderLap <= w.end);
      pitWinChip.classList.toggle("is-open", inWin);
    }

    renderF1BroadcastPopup();
    renderLivePitTimers();

    const flInfo = document.getElementById("rw-fl-info");
    if (flInfo) {
      if (rw.fastestLap.driver) {
        setText(flInfo, `FL ${rw.fastestLap.driver}`);
        flInfo.style.display = "inline-block";
      } else {
        flInfo.style.display = "none";
      }
    }

    document.querySelectorAll(".rw-fc-bar").forEach((b) => {
      b.classList.toggle("now", Number(b.dataset.fclap) === rw.leaderLap);
    });

    const weatherBand = rw.wetness >= 28 ? 2 : rw.wetness >= 25 ? 1 : 0;
    if (rw.weatherBand !== weatherBand) {
      rw.weatherBand = weatherBand;
      syncFutBackdrop();
    }
    const sorted = getSortedCars();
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
      if (posEl) setText(posEl, rank);

      const gapEl = document.getElementById(`rw-gaps-${car.key}`);
      if (gapEl) {
        if (car.dnf) {
          setText(gapEl, `RETIRED — ${car.dnf}`);
        } else {
          const aheadCar = idx > 0 && !sorted[idx - 1].dnf ? sorted[idx - 1] : null;
          const behindCar = idx < sorted.length - 1 && !sorted[idx + 1].dnf ? sorted[idx + 1] : null;
          const aTxt = aheadCar ? `AHEAD -${Math.max(0.1, (aheadCar.laps - car.laps) * 76).toFixed(1)}s ${aheadCar.short}` : "LEADING";
          const bTxt = behindCar ? `BEHIND +${Math.max(0.1, (car.laps - behindCar.laps) * 76).toFixed(1)}s ${behindCar.short}` : "LAST";
          const wearPerLapEst = Math.max(3, (TYRES[car.tyre]?.wearPerLap || 7) * (car.pace === "push" ? 1.4 : car.pace === "save" ? 0.65 : 1));
          const lapsLeft = Math.max(0, Math.floor((82 - car.wear) / wearPerLapEst));
          setText(gapEl.firstElementChild, aTxt + " | " + bTxt);
          setText(gapEl.lastElementChild, "~" + lapsLeft + "L LIFE");
          gapEl.lastElementChild.style.color = lapsLeft <= 2 ? "#ff6b6b" : "#9da1b0";
        }
      }

      const grip = Math.max(0, Math.round(100 - car.wear));
      const gripEl = document.getElementById(`rw-grip-${car.key}`);
      if (gripEl) {
        const ring = gripEl.firstElementChild;
        if (ring.textContent !== car.tyre) {
          ring.className = "f1-tyre-ring tyre-" + car.tyre;
          setText(ring, car.tyre);
        }
        const label = " " + grip + "%";
        if (gripEl.lastChild.data !== label) gripEl.lastChild.data = label;
      }
      const barEl = document.getElementById(`rw-bar-${car.key}`);
      if (barEl) {
        barEl.style.width = `${grip}%`;
        barEl.style.background = car.wear > 72 ? "#e10600" : car.wear > 48 ? "#f5d061" : "#00b853";
      }

      const ersPct = Math.round(car.ers);
      const ersValEl = document.getElementById(`rw-ers-val-${car.key}`);
      if (ersValEl) setText(ersValEl, `${ersPct}%`);
      const ersBarEl = document.getElementById(`rw-ers-bar-${car.key}`);
      if (ersBarEl) ersBarEl.style.width = `${ersPct}%`;

      const stopEl = document.getElementById(`rw-stops-${car.key}`);
      if (stopEl) {
        if (car.dnf) {
          setText(stopEl, `OUT: ${car.dnf}`);
          stopEl.style.color = "#ff5c5c";
        } else {
          const dryCount = [...car.compoundsUsed].filter((t) => t === "S" || t === "M" || t === "H").length;
          const stopsOk = car.stops >= rw.mandatoryStops;
          const compOk = rw.hadWetTrack || dryCount >= 2;
          const ok = stopsOk && compOk;
          setText(stopEl, ok
            ? `OK ${car.stops}/${rw.mandatoryStops} STOPS`
            : !stopsOk
            ? `REQ ${car.stops}/${rw.mandatoryStops} PIT`
            : `NEED 2ND COMPOUND`);
          stopEl.style.color = ok ? "#2ecc71" : "#ffd43b";
        }
      }

      const planRow = document.getElementById(`rw-plan-row-${car.key}`);
      if (planRow) planRow.classList.toggle("has-plan", Boolean(car.pitQueue));
      const lapValEl = document.getElementById(`rw-pitlap-${car.key}`);
      if (lapValEl) {
        const effLap = car.pitLap || rw.leaderLap;
        setText(lapValEl, car.pitQueue
          ? (effLap <= rw.leaderLap ? `NOW L${rw.leaderLap}` : `END L${effLap}`)
          : `L${effLap}`);
      }

      const rejoinEl = document.getElementById(`rw-rejoin-${car.key}`);
      if (rejoinEl) {
        if (car.dnf) setText(rejoinEl, "RETIRED");
        else if (car.pitQueue) {
          const effLap = car.pitLap || rw.leaderLap;
          setText(rejoinEl, `BOX L${effLap} -> ${TYRES[car.pitQueue].name} (EST ${estimateRejoinPos(car)})`);
        } else {
          setText(rejoinEl, `EST REJOIN ${estimateRejoinPos(car)}${car.damage !== "none" ? " • WING DMG" : ""}`);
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
        setText(toastEl, rw.toast.text);
        toastEl.style.display = "block";
      } else {
        toastEl.style.display = "none";
      }
    }
    syncPitWallButtons();

    const towerEl = document.getElementById("rw-timing-tower");
    if (towerEl) updateTower(towerEl, sorted);

    const logEl = document.getElementById("rw-log-feed");
    if (logEl && rw.lastLog !== rw.logs[0]) {
      rw.lastLog = rw.logs[0];
      logEl.innerHTML = rw.logs
        .slice(0, 12)
        .map((l) => `<div class="rw-log-item log-${l.type || "info"}">${esc(l.text)}</div>`)
        .join("");
    }
  }

  function renderPreRaceBriefing() {
    if (!rw || rw.phase !== "grid_ready") return;
    const c = rw.circuit;
    const h = CIRCUIT_HERITAGE[c.id] || {
      firstGp: 1990,
      corners: 15,
      record: "1:20.000",
      year: 2023,
      moment: `${c.short} Grand Prix Heritage`,
      desc: `A classic test of racecraft, tyre management, and pit wall precision at ${c.name || c.short}.`,
    };
    const d1Car = rw.cars.find((x) => x.key === "D1");
    const d2Car = rw.cars.find((x) => x.key === "D2");
    const rainChance = Math.round(
      Math.max(...(rw.weather.forecastCurve || [rw.wetness]).slice(0, rw.totalLaps + 1))
    );
    const estTopSpeed = Math.round(312 + (c.len || 5) * 3.4);
    const degScale = rw.mandatoryStops >= 2 ? 1.22 : 1.0;
    const softLaps = Math.max(3, Math.round(78 / (TYRES.S.wearPerLap * degScale)));
    const medLaps = Math.max(5, Math.round(78 / (TYRES.M.wearPerLap * degScale)));
    const hardLaps = Math.max(7, Math.round(78 / (TYRES.H.wearPerLap * degScale)));

    const renderDriverBriefCard = (car, isD1) => {
      if (!car) return "";
      const startTyre = isD1 ? rw.startTyreD1 : rw.startTyreD2;
      const startAttr = isD1 ? "data-st1" : "data-st2";
      const pitLaps = [];
      for (let l = 2; l <= Math.max(2, rw.totalLaps - 1); l++) pitLaps.push(l);
      const drvObj = getDriverByName(car.name);
      const photoUrl = drvObj ? `assets/drivers/${drvObj.id}.png` : "";
      const plannedLap = car.pitQueue ? car.pitLap : null;

      return `
        <div class="f1br-drv-card" style="--drv-col:${car.color};">
          <div class="f1br-drv-head">
            <div class="f1br-drv-id">
              ${photoUrl ? `<img class="f1br-drv-img" src="${esc(photoUrl)}" alt="${esc(car.name)}" onerror="this.style.display='none';" />` : ""}
              <div>
                <div class="f1br-drv-name"><span class="f1br-drv-pos">P${car.gridPos}</span> ${esc(car.name)}</div>
                <div class="f1br-drv-meta">OVR ${car.rac} • WET ${car.wetStat} • ${car.key}</div>
              </div>
            </div>
            <span class="f1br-drv-badge">${esc(car.team)}</span>
          </div>

          <div class="f1br-strat-row">
            <span class="f1br-strat-lbl">START TYRE</span>
            <div class="f1br-pill-group">
              ${["S", "M", "H", "I", "W"]
                .map((t) => `<button type="button" class="f1br-pill ${startTyre === t ? "is-on tyre-" + t : ""}" ${startAttr}="${t}">${t} · ${TYRES[t].name}</button>`)
                .join("")}
            </div>
          </div>

          <div class="f1br-strat-row">
            <span class="f1br-strat-lbl">PLANNED PIT</span>
            <div class="f1br-pill-group">
              <button type="button" class="f1br-pill ${!car.pitQueue ? "is-on" : ""}" data-br-pitmanual="${car.key}">Manual</button>
              ${pitLaps
                .slice(0, 10)
                .map((l) => `<button type="button" class="f1br-pill ${plannedLap === l ? "is-on is-pitlap" : ""}" data-br-pitlap="${car.key}:${l}">L${l}</button>`)
                .join("")}
            </div>
          </div>

          <div class="f1br-strat-row">
            <span class="f1br-strat-lbl">BOX COMPOUND</span>
            <div class="f1br-pill-group">
              ${["S", "M", "H", "I", "W"]
                .map((t) => `<button type="button" class="f1br-pill ${car.pitQueue === t ? "is-on tyre-" + t : ""}" data-box="${car.key}:${t}">${t}</button>`)
                .join("")}
            </div>
          </div>
        </div>
      `;
    };

    contentEl.innerHTML = `
      <div class="f1br-wrap">
        <div class="f1br-topbar">
          <div class="f1br-title-block">
            <div class="f1br-kicker">
              <span class="f1br-logo">${F1_LOGO_SVG}</span>
              <span>${c.flag} ROUND ${Math.min(20, state.raceIdx + 1)} / 20 • ${esc(c.country.toUpperCase())} • ${rw.level.name.toUpperCase()}</span>
            </div>
            <h2 class="f1br-title">${esc(c.name || c.short)}</h2>
            <div class="f1br-sub">${esc(c.short)} • ${rw.isStreet ? "Street Circuit" : "Permanent Autodrome"} • ${esc(rw.weather.label)}</div>
          </div>
          <div class="f1br-top-actions">
            <button type="button" class="ctrl-btn" id="rw-replay-bc">↻ Replay Intro</button>
            <button type="button" class="ctrl-btn" id="rw-open-grid-view">Pit Wall Tower →</button>
            <button type="button" class="ctrl-btn" id="rw-back-hub">← Season Hub</button>
          </div>
        </div>

        <div class="f1br-main-grid">
          <div class="f1br-circuit-card">
            <div class="f1br-card-kicker">OFFICIAL CIRCUIT MODEL • ${esc(c.short.toUpperCase())}</div>
            <div class="f1br-svg-box">
              <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet">
                <path d="${esc(c.svgPath)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="46" stroke-linecap="round" stroke-linejoin="round" />
                <path d="${esc(c.svgPath)}" fill="none" stroke="#141822" stroke-width="28" stroke-linecap="round" stroke-linejoin="round" />
                <path id="f1br-s1" d="${esc(c.svgPath)}" fill="none" stroke="#e10600" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" />
                <path id="f1br-s2" d="${esc(c.svgPath)}" fill="none" stroke="#2563eb" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" />
                <path id="f1br-s3" d="${esc(c.svgPath)}" fill="none" stroke="#eab308" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </div>
            <div class="f1br-sec-leg">
              <span><i style="background:#e10600;"></i>S1</span>
              <span><i style="background:#2563eb;"></i>S2</span>
              <span><i style="background:#eab308;"></i>S3</span>
            </div>
          </div>

          <div class="f1br-stats-card">
            <div class="f1br-stats-grid">
              <div class="f1br-stat"><span class="f1br-stat-k">LAP LENGTH</span><span class="f1br-stat-v">${c.len} km</span></div>
              <div class="f1br-stat"><span class="f1br-stat-k">CORNERS</span><span class="f1br-stat-v">${h.corners}</span></div>
              <div class="f1br-stat"><span class="f1br-stat-k">RACE DISTANCE</span><span class="f1br-stat-v">${rw.totalLaps} Laps</span></div>
              <div class="f1br-stat"><span class="f1br-stat-k">TOP SPEED</span><span class="f1br-stat-v">${estTopSpeed} km/h</span></div>
              <div class="f1br-stat"><span class="f1br-stat-k">FIRST GP</span><span class="f1br-stat-v">${h.firstGp}</span></div>
              <div class="f1br-stat"><span class="f1br-stat-k">RAIN CHANCE</span><span class="f1br-stat-v" style="color:${rainChance >= 35 ? "#60a5fa" : "#e2e6f0"};">${rainChance}%</span></div>
            </div>
            <div class="f1br-record-bar">
              <span>RACE LAP RECORD</span>
              <strong>${esc(h.record)}</strong>
            </div>
            <div class="f1br-insight">
              <div class="f1br-insight-k">TRACK INSIGHT • ${esc(h.moment.toUpperCase())} (${h.year})</div>
              <p>${esc(h.desc)}</p>
            </div>
          </div>
        </div>

        <div class="f1br-strategy-panel">
          <div class="f1br-strategy-head">
            <div>
              <div class="f1br-card-kicker" style="margin-bottom:2px;">PRE-RACE TEAM STRATEGY</div>
              <div class="f1br-tyre-est">
                Est. Tyre Life: <span style="color:#ff5c5c;">Soft ~${softLaps}L</span> • <span style="color:#ffd43b;">Medium ~${medLaps}L</span> • <span style="color:#e2e6f0;">Hard ~${hardLaps}L</span> • Min ${rw.mandatoryStops} Pit${rw.mandatoryStops > 1 ? "s" : ""} &amp; 2 Dry Compounds
              </div>
            </div>
            <button type="button" class="f1br-lights-btn" id="rw-start-race">LIGHTS OUT — START ${rw.totalLaps}-LAP GP →</button>
          </div>
          <div class="f1br-drv-grid">
            ${renderDriverBriefCard(d1Car, true)}
            ${renderDriverBriefCard(d2Car, false)}
          </div>
        </div>
      </div>
    `;

    // Segment circuit model into 3 F1 TV sectors
    const s1 = document.getElementById("f1br-s1");
    const s2 = document.getElementById("f1br-s2");
    const s3 = document.getElementById("f1br-s3");
    if (s1 && typeof s1.getTotalLength === "function") {
      const tot = s1.getTotalLength();
      const seg = tot / 3;
      s1.style.strokeDasharray = `${seg} ${tot}`;
      s1.style.strokeDashoffset = "0";
      if (s2) { s2.style.strokeDasharray = `${seg} ${tot}`; s2.style.strokeDashoffset = `${-seg}`; }
      if (s3) { s3.style.strokeDasharray = `${seg + 4} ${tot}`; s3.style.strokeDashoffset = `${-seg * 2}`; }
    }

    document.getElementById("rw-replay-bc")?.addEventListener("click", () => playPreRaceBroadcast(0));
    document.getElementById("rw-open-grid-view")?.addEventListener("click", () => {
      rw.showBriefing = false;
      renderSeasonTab();
    });
    document.getElementById("rw-back-hub")?.addEventListener("click", () => {
      F1Music.stopAll();
      seasonScreen = "hub";
      renderSeasonTab();
    });
    document.getElementById("rw-start-race")?.addEventListener("click", startProcedure);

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
    contentEl.querySelectorAll("[data-br-pitmanual]").forEach((b) =>
      b.addEventListener("click", () => {
        const car = rw.cars.find((x) => x.key === b.dataset.brPitmanual);
        if (car) { car.pitQueue = null; car.pitLap = null; renderSeasonTab(); }
      })
    );
    contentEl.querySelectorAll("[data-br-pitlap]").forEach((b) =>
      b.addEventListener("click", () => {
        const [k, lStr] = b.dataset.brPitlap.split(":");
        const car = rw.cars.find((x) => x.key === k);
        if (car) {
          car.pitLap = Number(lStr);
          if (!car.pitQueue) car.pitQueue = rw.wetness >= 30 ? "I" : car.tyre === "M" ? "H" : "M";
          renderSeasonTab();
        }
      })
    );
    contentEl.querySelectorAll("[data-box]").forEach((b) =>
      b.addEventListener("click", () => {
        const [k, t] = b.dataset.box.split(":");
        const car = rw.cars.find((x) => x.key === k);
        if (car) {
          car.pitQueue = car.pitQueue === t ? null : t;
          if (car.pitQueue && !car.pitLap) car.pitLap = Math.min(rw.totalLaps - 1, Math.max(2, Math.floor(rw.totalLaps / 2)));
          renderSeasonTab();
        }
      })
    );
  }

  function renderSeasonTab() {
    if (rw && (rw.phase === "quali_live" || rw.phase === "grid_ready" || rw.phase === "racing" || rw.phase === "finished")) {
      seasonScreen = "weekend";
    }
    if (state.raceIdx >= 20 && (!rw || rw.phase !== "finished")) {
      F1Music.stopAll();
      seasonScreen = "hub";
      renderSeasonHub();
      return;
    }
    if (seasonScreen === "hub") {
      F1Music.stopAll();
      renderSeasonHub();
      return;
    }

    if (!rw) initRaceWeekend();
    if (rw.phase === "grid_ready" && rw.showBriefing) {
      renderPreRaceBriefing();
      return;
    }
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

    const assist = rw.phase === "pre_quali" ? `
      <label class="gp-difficulty">Rivals
        <select id="rw-difficulty" title="Auto uses completed Grands Prix, team OVR and titles. Fixed levels stay selected until you change them.">
          <option value="auto" ${rw.level.auto ? "selected" : ""}>Auto · ${weekend.difficulty({...state, raceDifficulty:"auto"}, computeTeamOvr()).name}</option>
          ${weekend.levels.map(l => `<option ${!rw.level.auto && rw.level.name === l.name ? "selected" : ""}>${l.name}</option>`).join("")}
        </select>
      </label>` : `<span class="gp-level">${rw.level.auto ? "Auto · " : ""}${rw.level.name}</span>`;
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
             <span class="f1-strip-lbl">Qualifying</span>
             <span class="gp-auto-note">${rw.level.stint} · ${rw.level.auto ? rw.level.races + " GPs · " + computeTeamOvr() + " OVR" : "Fixed level"}</span>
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

    const towerSessionLbl =
      rw.phase === "racing"
        ? "RACE"
        : rw.phase === "quali_live"
        ? "QUALIFYING"
        : rw.phase === "grid_ready"
        ? "STARTING GRID"
        : rw.phase === "finished"
        ? "RACE"
        : "PRACTICE";
    const towerHeaderVal =
      rw.phase === "racing"
        ? `${rw.leaderLap} / ${rw.totalLaps}`
        : rw.phase === "quali_live"
        ? "Q3 LIVE"
        : rw.phase === "grid_ready"
        ? "GRID"
        : rw.phase === "finished"
        ? "FINAL"
        : "PRE-GP";
    const initialTowerFlag = rw.phase === "finished" ? "FINISH" : rw.flag || "GREEN";
    const initialTowerFlagHtml =
      rw.phase === "finished"
        ? `<span class="f1-tf-check"></span><span class="f1-tf-main">CHEQUERED FLAG</span>`
        : "";
    const pitWinInfo = computePitWindowInfo(rw.totalLaps, rw.mandatoryStops);
    const inPitWinNow = rw.phase === "racing" && pitWinInfo.windows.some((w) => rw.leaderLap >= w.start && rw.leaderLap <= w.end);

    contentEl.innerHTML = `
      <div class="f1-top-strip">
        <div class="f1-top-group">
          ${rw.phase === "pre_quali" ? `<button type="button" class="ctrl-btn" id="rw-back-hub" style="padding:4px 9px;font-size:11px;">← Hub</button>` : ""}
          <span class="f1-flag-pill ${rw.phase === "finished" ? "flag-finish" : "flag-green"}" id="rw-flag-banner">${rw.phase === "finished" ? "CHEQUERED" : "GREEN FLAG"}</span>
          <span class="f1-circuit-chip">${c.flag} R${Math.min(20, state.raceIdx + (rw.phase === "finished" ? 0 : 1))}/20 ${esc(c.short)}</span>
          <span class="f1-fl-chip" id="rw-fl-info" style="display:${rw.fastestLap.driver ? "inline-block" : "none"};">${rw.fastestLap.driver ? `FL ${esc(rw.fastestLap.driver)}` : ""}</span>
        </div>

        <div class="f1-top-group">
          <div class="rw-forecast-strip" style="height:22px;padding:2px 5px;">${forecastBarsHtml}</div>
          <span id="rw-live-weather" style="font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:500;color:#d6d8e3;white-space:nowrap;">${weatherTxt} ${wetPct}%</span>
        </div>

        <div class="f1-top-group">
          ${assist}
          <button type="button" class="gp-comms" id="rw-comms" aria-pressed="${state.radio !== false}" title="Toggle engineer audio. Requires game sound.">
            <i aria-hidden="true"></i> ${radioLabel()}
          </button>
        </div>
        ${topRightControls}
      </div>

      <div class="f1-race-stage">
        <aside class="f1-tower" id="rw-tower-shell" data-flag="${initialTowerFlag}">
          <div class="f1-tower-brand">
            <span class="f1-tower-logo">${F1_LOGO_SVG}</span>
            <span class="f1-tower-sess">${towerSessionLbl}</span>
          </div>
          <div class="f1-tower-flag-bar" id="rw-tower-flag-bar">${initialTowerFlagHtml}</div>
          <div class="f1-tower-head">
            <div class="f1-tower-lap-wrap">
              <span class="f1-tower-lap-lbl">LAP</span>
              <span class="f1-tower-lap-num" id="rw-lap-text">${towerHeaderVal}</span>
            </div>
            <span class="f1-tower-cols">TYRE • INT</span>
          </div>
          <div class="f1-tower-list" id="rw-timing-tower">
            ${sortedCars.map((car, i) => buildTimingTowerRow(car, i, sortedCars, leader, rw.phase)).join("")}
          </div>
        </aside>

        <div class="f1-pitwall-col">
          <div class="f1-radar-stage">
            <canvas id="rw-track" width="760" height="240" aria-hidden="true"></canvas>
            <canvas id="rw-radar-canvas" width="760" height="240"></canvas>
            <div class="rw-radar-overlay-hud">
              <span class="rw-radar-pill" style="border-radius:2px;font-weight:600;">${esc(c.short.toUpperCase())} • ${rw.totalLaps} LAPS</span>
              <span class="rw-radar-pill f1tv-pitwin-pill ${inPitWinNow ? "is-open" : ""}" id="rw-pit-window-chip" title="Estimated optimal dry pit window — weather, Safety Car, or wear may shift ideal lap">EST. PIT WINDOW ${pitWinInfo.label}</span>
              <span class="rw-radar-pill" style="border-radius:2px;font-weight:500;">MIN ${rw.mandatoryStops} PIT${rw.mandatoryStops > 1 ? "S" : ""} • 2 DRY</span>
            </div>
            <div class="f1tv-popup-host" id="rw-f1tv-popups"></div>
            <div class="f1tv-pit-host" id="rw-pit-timers"></div>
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
      const rows = document.getElementById("rw-timing-tower").children;
      sortedCars.forEach((car, i) => {
        car.row = rows[i];
        car.row.children[3].removeAttribute("style");
      });
      rw.lastLog = null;
      if (rw.pitWindow?.resolved) {
        stopMinigameLoop();
        completePit();
      } else if (rw.pitWindow) renderPitStopOverlay();
      else if (rw.activeRadio) renderRadioOverlay();
      else if (rw.shiftCar && !weekend.active) startShiftChallenge(rw.shiftCar);
      if (!rwRafId) startRaceLoop();
    } else if (rw.phase === "quali_live") {
      if (!rwRafId) resumeQualiLoop();
    }

    document.getElementById("rw-difficulty")?.addEventListener("change", e => {
      if (rw.phase !== "pre_quali") return;
      state.raceDifficulty = e.target.value;
      applyCompetition();
      saveState();
      renderSeasonTab();
    });
    document.getElementById("rw-comms").onclick = e => {
      state.radio = state.radio === false;
      const btn = e.currentTarget;
      btn.setAttribute("aria-pressed", String(state.radio));
      btn.lastChild.data = " " + radioLabel();
      if (!state.radio) weekend.silence();
      else radio("test");
      saveState();
    };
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
    if (sBtn) sBtn.addEventListener("click", startProcedure);
    const pBtn = document.getElementById("rw-pause");
    if (pBtn) pBtn.addEventListener("click", () => {
      if (rw.activeRadio || rw.pitWindow) return;
      setRacePaused(!rw.paused);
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
      note: "Unmatched raw one-lap speed (65 poles), 6 Monaco victories, and the undisputed #1 99 OVR GOAT in Gran F1.",
    },
    michael_schumacher: {
      title: "THE RED BARON OF MARANELLO",
      moment: "2000–2004 — 5 Consecutive World Championships with Scuderia Ferrari",
      note: "Redefined F1 fitness, engineering teamwork, and relentless qualifying-pace race stints across 91 Grand Prix victories.",
    },
    hamilton: {
      title: "THE CENTURY KING OF FORMULA 1",
      moment: "2008 Silverstone — Won by 68 seconds in blinding British rain",
      note: "All-time record holder for Grand Prix victories and pole positions, blending silky wet-weather mastery with iron racecraft.",
    },
    max_verstappen: {
      title: "SUPREME DOMINANCE OF THE GROUND-EFFECT ERA",
      moment: "2023 Season — 19 Grand Prix Wins in a Single Year (10 Straight)",
      note: "Relentless precision, fearless late braking, and machine-like metronomic pace in dry or monsoon conditions.",
    },
    prost: {
      title: "THE PROFESSOR",
      moment: "4 World Championships across McLaren & Williams",
      note: "Master of tyre preservation, race strategy, and surgical overtaking against the fiercest grid in F1 history.",
    },
    fangio: {
      title: "EL MAESTRO — THE ORIGINAL FIVE-TIME KING",
      moment: "1957 Nürburgring — Broke the lap record 9 times to hunt down Ferrari",
      note: "Won 5 World Championships with 4 different constructors (Alfa Romeo, Maserati, Mercedes, Ferrari) at a 46% win rate.",
    },
    vettel: {
      title: "FOUR-TIME CONSECUTIVE WORLD CHAMPION",
      moment: "2013 — 9 Consecutive Grand Prix Victories to seal Championship #4",
      note: "Youngest Formula 1 World Champion in history, dominant in blown-diffuser qualifying and race management.",
    },
    alonso: {
      title: "EL NANO — THE ULTIMATE RACECRAFT TACTICIAN",
      moment: "2005 Imola — Held off Schumacher for 13 breathless final laps",
      note: "Dethroned Ferrari's dynasty with Renault and remains one of the sharpest wheel-to-wheel thinkers to ever sit in an F1 cockpit.",
    },
    lauda: {
      title: "THE COMPUTER — COURAGE INCARNATE",
      moment: "1976 Monza — Returned to race just 42 days after his Nürburgring crash",
      note: "3× World Champion for Ferrari and McLaren whose analytical setup genius changed F1 engineering forever.",
    },
    clark: {
      title: "THE FLYING SCOT",
      moment: "1963 & 1965 — Master of Lotus & Grand Chelem perfection",
      note: "Holder of 8 career Grand Chelems (Pole, Win, Fastest Lap, Led Every Lap) — revered by rival champions as pure artistry.",
    },
    stewart: {
      title: "SIR JACKIE — CHAMPION & SAFETY PIONEER",
      moment: "1968 Nürburgring — Won by over 4 minutes in dense fog and rain",
      note: "3× World Champion whose relentless crusade for track safety saved generations of Formula 1 drivers.",
    },
    piquet: {
      title: "THE TURBO-ERA TACTICIAN",
      moment: "1986 Hungary — Iconic outside drift overtake on Senna into Turn 1",
      note: "3× World Champion with Brabham and Williams, famed for technical setup mastery and daring overtakes.",
    },
  };

  function getLegendLore(c) {
    if (LEGEND_LORE[c.id]) return LEGEND_LORE[c.id];
    const span = c.yrs.length ? `${c.yrs[0]}–${c.yrs[c.yrs.length - 1]}` : "F1 Era";
    return {
      title: c.wdc > 0 ? `${c.wdc}× FORMULA 1 WORLD CHAMPION` : "GRAND PRIX DRIVER",
      moment: `${span} — ${c.w} GP Victories & ${c.p} Podiums across ${c.t.slice(0, 3).join(", ")}`,
      note: `${c.yrs.length} seasons · ${ratingOf(c)} OVR ${c.tier.toUpperCase()}${c.trait ? " · " + c.trait : ""}`,
    };
  }

  function openLegendShowcase(c) {
    clearWalkoutTimers();
    const { gold: isGoat, color: hex } = presentation(c);
    const isIcon = c.tier === "icon";
    const lore = getLegendLore(c);
    const kit = kitArt.get(c);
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
              <span class="wk-crest-badge">${rarityOf(c) === "goat" ? "👑 97+ GOAT HALL OF FAME" : isIcon ? "👑 F1 ICON HALL OF FAME" : `⭐ ${c.tier.toUpperCase()} VAULT INSPECTOR`}</span>
              <span style="font-size:13px;font-weight:800;color:#d6d3de;">${kitArt.flag(c.nat)} ${esc(c.nat)} • ${esc(span)}</span>
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="ctrl-btn" id="leg-replay-wk">Replay walkout</button>
              <button type="button" class="ctrl-btn primary" id="leg-close">Close Showcase ✕</button>
            </div>
          </div>

          <div class="walkout-stage">
            <div class="leg-wow-stage">
              <div class="leg-wow-card-orbit" id="leg-card-wrap">
                <div class="leg-wow-ring"></div>
                <div class="wk-vault-ticket">${ticketHtml(c)}</div>
              </div>

              <div class="leg-wow-dossier">
                <div style="font-size:11.5px;font-weight:900;letter-spacing:0.18em;color:${hex};text-transform:uppercase;">${esc(lore.title)}</div>
                <div style="font-size:clamp(26px,3.6vw,42px);font-weight:900;color:#fff;line-height:1.05;">${esc(c.n)}</div>
                <div class="leg-walkout-legacy-pill" style="align-self:flex-start;">🏆 ${esc(lore.moment)}</div>
                ${kit.quote ? `<div class="leg-wow-quote">“${esc(kit.quote)}”
                  ${kit.source ? `<a href="${esc(kit.source)}" target="_blank" rel="noopener noreferrer">${esc(kit.ctx)} ↗</a>` : ""}</div>` : ""}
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

          <div class="walkout-tease" style="font-size:12.5px;color:#d8d4de;">${esc(kit.team)} &nbsp; / &nbsp; ${esc(kit.code)} &nbsp; / &nbsp; ${ratingOf(c)} OVR</div>
        </div>
      </div>
    `;

    bindHoloTilt(document.getElementById("leg-card-wrap"));
    document.getElementById("leg-replay-wk").focus({ preventScroll: true });
    setTimeout(() => {
      const fl = document.getElementById("leg-flash");
      if (fl) fl.classList.remove("pop");
    }, 95);

    const fx = startWalkoutCanvas(document.getElementById("wk-leg-canvas"), hex, isGoat ? 1.85 : isIcon ? 1.4 : 1.0, "tunnel");
    fx.setWarp(0.38);
    fx.burst(isGoat ? 150 : 95, 1.35, true);
    walkoutTimers.push(setTimeout(fx.settle, 1800));
    if (sfx) {
      if (isGoat && sfx.goatThunder) sfx.goatThunder();
      else if (sfx.poleFanfare) sfx.poleFanfare();
    }

    // Animate career milestone counters ticking up dramatically!
    const animNum = (id, target, dur = 850) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (reducedMotion.matches) { el.textContent = String(target); return; }
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / dur);
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
        if (t < 1 && el.isConnected) requestAnimationFrame(step);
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
      openWalkoutTheater(previewPack(c), [c], { preview: true, onClose: () => openLegendShowcase(c) });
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
    if (demoBtn && sennaCard) demoBtn.addEventListener("click", () => openLegendShowcase(previewCard(sennaCard)));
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
      contentEl.classList.toggle("is-camp-screen", activeTab === "club");
    }
    if (activeTab !== "season") {
      weekend.suspend();
      releaseRadar();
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

  const settingsVolSlider = document.getElementById("settings-volume-slider");
  const settingsVolVal = document.getElementById("settings-volume-val");

  function syncVolumeUi() {
    const pct = Math.round((window.F1FX?.getVolume ? window.F1FX.getVolume() : 0.75) * 100);
    if (settingsVolSlider) settingsVolSlider.value = String(pct);
    if (settingsVolVal) settingsVolVal.textContent = `${pct}%`;
  }

  if (settingsVolSlider) {
    settingsVolSlider.addEventListener("input", () => {
      const pct = Math.max(0, Math.min(100, Number(settingsVolSlider.value) || 0));
      if (settingsVolVal) settingsVolVal.textContent = `${pct}%`;
      window.F1FX?.setVolume?.(pct / 100);
    });
  }

  function openSettingsModal() {
    if (!settingsModal) return;
    document.getElementById("fut-lite-option").classList.toggle("hidden", viewFutEl.classList.contains("hidden"));
    syncVolumeUi();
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
        weekend.suspend();
        F1Music.stopAll();
        if (!packModal.classList.contains("hidden")) closeCinemaModal();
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
