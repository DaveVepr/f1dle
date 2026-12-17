// F1 Grid Categories & Guaranteed-Solvable Grid Generator (3x3 to 7x7)

(function () {
  const hasAnyTeam = (d, list) => d.t.some((t) => list.includes(t));
  const hasNat = (d, nat) => d.nat === nat || d.altNat === nat;
  const debutYear = (d) => (d.yrs.length ? d.yrs[0] : 0);
  const lastYear = (d) => (d.yrs.length ? d.yrs[d.yrs.length - 1] : 0);

  const CATEGORIES = [
    // --- TEAMS (with exact constructor name matching) ---
    {
      id: "team_ferrari",
      label: "Drives/Drove for Ferrari",
      group: "team",
      match: (d) => hasAnyTeam(d, ["Ferrari"]),
    },
    {
      id: "team_mclaren",
      label: "Drives/Drove for McLaren",
      group: "team",
      match: (d) =>
        hasAnyTeam(d, [
          "McLaren",
          "McLaren-Alfa Romeo",
          "McLaren-BRM",
          "McLaren-Ford",
          "McLaren-Serenissima",
        ]),
    },
    {
      id: "team_williams",
      label: "Drives/Drove for Williams",
      group: "team",
      match: (d) => hasAnyTeam(d, ["Williams"]),
    },
    {
      id: "team_mercedes",
      label: "Drives/Drove for Mercedes",
      group: "team",
      match: (d) => hasAnyTeam(d, ["Mercedes"]),
    },
    {
      id: "team_redbull",
      label: "Drives/Drove for Red Bull",
      group: "team",
      match: (d) => hasAnyTeam(d, ["Red Bull"]),
    },
    {
      id: "team_sauber",
      label: "Drives/Drove for Sauber / Alfa Romeo / Audi",
      group: "team",
      match: (d) => hasAnyTeam(d, ["Sauber", "BMW Sauber", "Alfa Romeo", "Audi"]),
    },
    {
      id: "team_alpine",
      label: "Drives/Drove for Benetton / Renault / Alpine",
      group: "team",
      match: (d) => hasAnyTeam(d, ["Toleman", "Benetton", "Renault", "Alpine F1 Team"]),
    },
    {
      id: "team_aston",
      label: "Drives/Drove for Jordan / Force India / Aston Martin",
      group: "team",
      match: (d) =>
        hasAnyTeam(d, [
          "Jordan",
          "Midland",
          "Spyker",
          "Force India",
          "Racing Point",
          "Aston Martin",
        ]),
    },
    {
      id: "team_rb",
      label: "Drives/Drove for Minardi / Toro Rosso / RB",
      group: "team",
      match: (d) =>
        hasAnyTeam(d, ["Minardi", "Toro Rosso", "AlphaTauri", "RB F1 Team"]),
    },
    {
      id: "team_lotus",
      label: "Drives/Drove for Lotus",
      group: "team",
      match: (d) =>
        hasAnyTeam(d, [
          "Lotus",
          "Lotus F1",
          "Team Lotus",
          "Lotus-BRM",
          "Lotus-Borgward",
          "Lotus-Climax",
          "Lotus-Ford",
          "Lotus-Maserati",
          "Lotus-Pratt & Whitney",
        ]),
    },
    {
      id: "team_haas",
      label: "Drives/Drove for Haas",
      group: "team",
      match: (d) => hasAnyTeam(d, ["Haas F1 Team"]),
    },
    {
      id: "team_tyrrell_brawn",
      label: "Drives/Drove for Tyrrell / BAR / Honda / Brawn",
      group: "team",
      match: (d) => hasAnyTeam(d, ["Tyrrell", "BAR", "Honda", "Brawn"]),
    },
    {
      id: "team_brabham",
      label: "Drives/Drove for Brabham",
      group: "team",
      match: (d) =>
        hasAnyTeam(d, [
          "Brabham",
          "Brabham-Alfa Romeo",
          "Brabham-BRM",
          "Brabham-Climax",
          "Brabham-Ford",
          "Brabham-Repco",
        ]),
    },
    {
      id: "team_brm",
      label: "Drives/Drove for BRM",
      group: "team",
      match: (d) => hasAnyTeam(d, ["BRM", "BRM-Ford"]),
    },
    {
      id: "team_arrows",
      label: "Drives/Drove for Arrows / Footwork",
      group: "team",
      match: (d) => hasAnyTeam(d, ["Arrows", "Footwork"]),
    },
    {
      id: "team_ligier",
      label: "Drives/Drove for Ligier / Prost",
      group: "team",
      match: (d) => hasAnyTeam(d, ["Ligier", "Prost"]),
    },
    {
      id: "team_maserati",
      label: "Drives/Drove for Maserati",
      group: "team",
      match: (d) => hasAnyTeam(d, ["Maserati"]),
    },
    {
      id: "team_cooper",
      label: "Drives/Drove for Cooper",
      group: "team",
      match: (d) =>
        hasAnyTeam(d, [
          "Cooper",
          "Cooper-ATS",
          "Cooper-Alfa Romeo",
          "Cooper-BRM",
          "Cooper-Borgward",
          "Cooper-Castellotti",
          "Cooper-Climax",
          "Cooper-Ferrari",
          "Cooper-Maserati",
          "Cooper-OSCA",
        ]),
    },

    // --- NATIONALITIES ---
    { id: "nat_british", label: "British", group: "nat", match: (d) => hasNat(d, "British") },
    { id: "nat_italian", label: "Italian", group: "nat", match: (d) => hasNat(d, "Italian") },
    { id: "nat_french", label: "French", group: "nat", match: (d) => hasNat(d, "French") },
    { id: "nat_german", label: "German", group: "nat", match: (d) => hasNat(d, "German") },
    { id: "nat_brazilian", label: "Brazilian", group: "nat", match: (d) => hasNat(d, "Brazilian") },
    { id: "nat_american", label: "American", group: "nat", match: (d) => hasNat(d, "American") },
    { id: "nat_spanish", label: "Spanish", group: "nat", match: (d) => hasNat(d, "Spanish") },
    { id: "nat_finnish", label: "Finnish", group: "nat", match: (d) => hasNat(d, "Finnish") },
    { id: "nat_australian", label: "Australian", group: "nat", match: (d) => hasNat(d, "Australian") },
    { id: "nat_dutch", label: "Dutch", group: "nat", match: (d) => hasNat(d, "Dutch") },
    { id: "nat_canadian", label: "Canadian", group: "nat", match: (d) => hasNat(d, "Canadian") },
    { id: "nat_japanese", label: "Japanese", group: "nat", match: (d) => hasNat(d, "Japanese") },
    { id: "nat_austrian", label: "Austrian", group: "nat", match: (d) => hasNat(d, "Austrian") },
    { id: "nat_belgian", label: "Belgian", group: "nat", match: (d) => hasNat(d, "Belgian") },
    { id: "nat_swiss", label: "Swiss", group: "nat", match: (d) => hasNat(d, "Swiss") },
    { id: "nat_argentine", label: "Argentine", group: "nat", match: (d) => hasNat(d, "Argentine") },

    // --- ACHIEVEMENTS / STATS ---
    {
      id: "ach_no_wins",
      label: "Never Won a Race",
      group: "wins_zero",
      match: (d) => d.w === 0,
    },
    {
      id: "ach_winner",
      label: "Race Winner",
      group: "wins_pos",
      match: (d) => d.w >= 1,
    },
    {
      id: "ach_5_wins",
      label: "5+ Race Wins",
      group: "wins_pos",
      match: (d) => d.w >= 5,
    },
    {
      id: "ach_10_wins",
      label: "10+ Race Wins",
      group: "wins_pos",
      match: (d) => d.w >= 10,
    },
    {
      id: "ach_no_podiums",
      label: "No Career Podiums",
      group: "pod_zero",
      match: (d) => d.p === 0,
    },
    {
      id: "ach_podium",
      label: "Scored a Podium",
      group: "pod_pos",
      match: (d) => d.p >= 1,
    },
    {
      id: "ach_10_podiums",
      label: "10+ Career Podiums",
      group: "pod_pos",
      match: (d) => d.p >= 10,
    },
    {
      id: "ach_wdc",
      label: "World Champion",
      group: "wdc",
      match: (d) => d.wdc >= 1,
    },
    {
      id: "ach_multi_wdc",
      label: "Multi-Time World Champion",
      group: "wdc",
      match: (d) => d.wdc >= 2,
    },
    {
      id: "ach_50_podiums",
      label: "50+ Career Podiums",
      group: "pod_pos",
      match: (d) => d.p >= 50,
    },
    {
      id: "ach_top3_wdc",
      label: "Top 3 in Championship",
      group: "wdc_top3",
      match: (d) => d.top3 >= 1,
    },

    // --- DEBUT DECADES & ERAS ---
    {
      id: "deb_1950s",
      label: "Debuted in the 1950s",
      group: "debut",
      match: (d) => debutYear(d) >= 1950 && debutYear(d) <= 1959,
    },
    {
      id: "deb_1960s",
      label: "Debuted in the 1960s",
      group: "debut",
      match: (d) => debutYear(d) >= 1960 && debutYear(d) <= 1969,
    },
    {
      id: "deb_1970s",
      label: "Debuted in the 1970s",
      group: "debut",
      match: (d) => debutYear(d) >= 1970 && debutYear(d) <= 1979,
    },
    {
      id: "deb_1980s",
      label: "Debuted in the 1980s",
      group: "debut",
      match: (d) => debutYear(d) >= 1980 && debutYear(d) <= 1989,
    },
    {
      id: "deb_1990s",
      label: "Debuted in the 1990s",
      group: "debut",
      match: (d) => debutYear(d) >= 1990 && debutYear(d) <= 1999,
    },
    {
      id: "deb_2000s",
      label: "Debuted in the 2000s",
      group: "debut",
      match: (d) => debutYear(d) >= 2000 && debutYear(d) <= 2009,
    },
    {
      id: "deb_2010s",
      label: "Debuted in the 2010s",
      group: "debut",
      match: (d) => debutYear(d) >= 2010 && debutYear(d) <= 2019,
    },
    {
      id: "deb_2020s",
      label: "Debuted in the 2020s",
      group: "debut",
      match: (d) => debutYear(d) >= 2020,
    },
    {
      id: "era_active_recent",
      label: "Raced in 2025 or 2026",
      group: "era_recent",
      match: (d) => lastYear(d) >= 2025,
    },
    {
      id: "career_10_seasons",
      label: "10+ F1 Seasons",
      group: "career_len",
      match: (d) => d.yrs.length >= 10,
    },
    {
      id: "career_3_teams",
      label: "Drove for 3+ Teams",
      group: "career_teams",
      match: (d) => d.t.length >= 3,
    },
    {
      id: "career_5_teams",
      label: "Drove for 5+ Teams",
      group: "career_teams",
      match: (d) => d.t.length >= 5,
    },
    {
      id: "career_1_season",
      label: "One-Season Wonder (1 Season)",
      group: "career_len",
      match: (d) => d.yrs.length === 1,
    },
  ];

  // Precompute matching driver indices for each category
  const drivers = window.F1_DRIVERS || [];
  const modernDriverSet = new Set();
  for (let i = 0; i < drivers.length; i++) {
    const yrs = drivers[i].yrs;
    if (yrs && yrs.length && yrs[yrs.length - 1] >= 2000) {
      modernDriverSet.add(i);
    }
  }

  CATEGORIES.forEach((cat) => {
    cat.driverIndices = [];
    cat.driverSet = new Set();
    cat.modernIndices = [];
    cat.modernSet = new Set();
    for (let i = 0; i < drivers.length; i++) {
      if (cat.match(drivers[i])) {
        cat.driverIndices.push(i);
        cat.driverSet.add(i);
        if (modernDriverSet.has(i)) {
          cat.modernIndices.push(i);
          cat.modernSet.add(i);
        }
      }
    }
  });

  function areCompatible(rowCat, colCat) {
    if (rowCat.id === colCat.id) return false;
    // Same exclusive group (e.g. two nationalities or two debut decades)
    if (rowCat.group === "nat" && colCat.group === "nat") return false;
    if (rowCat.group === "debut" && colCat.group === "debut") return false;

    const g1 = rowCat.group;
    const g2 = colCat.group;
    const pair = [g1, g2].sort().join("|");

    // Mutually exclusive achievement pairs
    if (
      pair === "wins_pos|wins_zero" ||
      pair === "pod_pos|pod_zero" ||
      pair === "wdc|wins_zero" ||
      pair === "pod_zero|wins_pos" ||
      pair === "pod_zero|wdc" ||
      pair === "pod_zero|wdc_top3" ||
      pair === "wins_pos|wins_pos" ||
      pair === "pod_pos|pod_pos" ||
      pair === "wdc|wdc_top3"
    ) {
      return false;
    }
    return true;
  }

  function getIntersectionIndices(rowCat, colCat, modernOnly = false) {
    const rArr = modernOnly ? rowCat.modernIndices : rowCat.driverIndices;
    const cArr = modernOnly ? colCat.modernIndices : colCat.driverIndices;
    const rSet = modernOnly ? rowCat.modernSet : rowCat.driverSet;
    const cSet = modernOnly ? colCat.modernSet : colCat.driverSet;

    const useRow = rArr.length <= cArr.length;
    const smaller = useRow ? rArr : cArr;
    const largerSet = useRow ? cSet : rSet;
    const res = [];
    for (let i = 0; i < smaller.length; i++) {
      const idx = smaller[i];
      if (largerSet.has(idx)) res.push(idx);
    }
    return res;
  }

  // Verify that N*N distinct drivers can be assigned to the N*N cells (greedy + augmenting path)
  function canAssignDistinct(cellLists) {
    const numCells = cellLists.length;
    // Order cells by fewest candidates first for fast failure/success
    const order = Array.from({ length: numCells }, (_, i) => i).sort(
      (a, b) => cellLists[a].length - cellLists[b].length
    );

    const driverToCell = new Map();

    function dfs(cellIdx, visitedDrivers) {
      const list = cellLists[cellIdx];
      for (let i = 0; i < list.length; i++) {
        const drv = list[i];
        if (visitedDrivers.has(drv)) continue;
        visitedDrivers.add(drv);
        if (!driverToCell.has(drv) || dfs(driverToCell.get(drv), visitedDrivers)) {
          driverToCell.set(drv, cellIdx);
          return true;
        }
      }
      return false;
    }

    for (let k = 0; k < order.length; k++) {
      if (!dfs(order[k], new Set())) return false;
    }
    return true;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const MODERN_EXCLUDED_IDS = new Set([
    "deb_1950s",
    "deb_1960s",
    "deb_1970s",
    "deb_1980s",
    "deb_1990s",
    "team_brabham",
    "team_brm",
    "team_maserati",
    "team_cooper",
    "team_ligier",
    "team_arrows",
  ]);

  function generateGrid(size, options = {}) {
    const modernOnly = Boolean(options.modernOnly);
    const minPerCell = size <= 4 && !modernOnly ? 2 : 1;
    const minPool = modernOnly ? (size >= 6 ? 6 : 4) : size >= 6 ? 12 : 6;
    const pool = CATEGORIES.filter((c) => {
      if (modernOnly && MODERN_EXCLUDED_IDS.has(c.id)) return false;
      const count = modernOnly ? c.modernIndices.length : c.driverIndices.length;
      return count >= minPool;
    });

    for (let attempt = 0; attempt < 2000; attempt++) {
      const shuffled = shuffle(pool);
      const rows = shuffled.slice(0, size);

      const validCols = [];
      for (let i = size; i < shuffled.length; i++) {
        const col = shuffled[i];
        let ok = true;
        for (let r = 0; r < size; r++) {
          if (!areCompatible(rows[r], col)) {
            ok = false;
            break;
          }
          const inter = getIntersectionIndices(rows[r], col, modernOnly);
          if (inter.length < minPerCell) {
            ok = false;
            break;
          }
        }
        if (ok) {
          validCols.push(col);
          if (validCols.length === size) break;
        }
      }

      if (validCols.length < size) continue;

      const cellLists = [];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          cellLists.push(getIntersectionIndices(rows[r], validCols[c], modernOnly));
        }
      }

      if (canAssignDistinct(cellLists)) {
        return {
          size,
          modernOnly,
          rows,
          cols: validCols,
          cellLists,
        };
      }
    }

    return generateGridFallback(size, modernOnly);
  }

  function generateGridFallback(size, modernOnly = false) {
    const broadIds = modernOnly
      ? [
          "team_ferrari",
          "team_mclaren",
          "team_williams",
          "team_mercedes",
          "team_redbull",
          "team_sauber",
          "team_alpine",
          "team_aston",
          "team_rb",
          "team_haas",
          "team_tyrrell_brawn",
          "ach_winner",
          "ach_no_wins",
          "ach_podium",
          "ach_no_podiums",
          "career_3_teams",
          "career_10_seasons",
          "deb_2000s",
          "deb_2010s",
          "deb_2020s",
          "era_active_recent",
          "nat_british",
          "nat_german",
          "nat_french",
          "nat_spanish",
        ]
      : [
          "team_ferrari",
          "team_mclaren",
          "team_williams",
          "team_sauber",
          "team_alpine",
          "team_aston",
          "team_rb",
          "team_lotus",
          "team_tyrrell_brawn",
          "team_brabham",
          "ach_winner",
          "ach_no_wins",
          "ach_podium",
          "ach_no_podiums",
          "career_3_teams",
          "career_10_seasons",
          "nat_british",
          "nat_italian",
          "nat_french",
          "nat_german",
          "deb_1980s",
          "deb_1990s",
          "deb_2000s",
          "deb_2010s",
        ];
    const pool = CATEGORIES.filter((c) => broadIds.includes(c.id));
    for (let attempt = 0; attempt < 2500; attempt++) {
      const shuffled = shuffle(pool);
      const rows = shuffled.slice(0, size);
      const cols = [];
      for (let i = size; i < shuffled.length; i++) {
        const col = shuffled[i];
        if (
          rows.every(
            (r) =>
              areCompatible(r, col) &&
              getIntersectionIndices(r, col, modernOnly).length >= 1
          )
        ) {
          cols.push(col);
          if (cols.length === size) break;
        }
      }
      if (cols.length < size) continue;
      const cellLists = [];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          cellLists.push(getIntersectionIndices(rows[r], cols[c], modernOnly));
        }
      }
      if (canAssignDistinct(cellLists)) {
        return { size, modernOnly, rows, cols, cellLists };
      }
    }
    throw new Error("Could not generate grid of size " + size);
  }

  window.F1_CATEGORIES = CATEGORIES;
  window.generateF1Grid = generateGrid;
  window.getCellIntersection = getIntersectionIndices;
})();
