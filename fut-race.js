// Grand Prix rules and isolated pit-wall interactions for Ultimate Team.
window.F1Weekend = (() => {
  const levels = [
    { name: "Rookie", bonus: -8, window: 34, reaction: 390, stint: "Conservative" },
    { name: "Sport", bonus: -1, window: 28, reaction: 335, stint: "Balanced" },
    { name: "Pro", bonus: 5.5, window: 23, reaction: 290, stint: "Aggressive" },
    { name: "Legend", bonus: 9, window: 19, reaction: 250, stint: "Maximum attack" },
  ];

  function difficulty(state, teamOvr) {
    const races = 20 * (state.season - 1) + state.raceIdx;
    const career = races >= 40 || state.titlesWon ? 3 : races >= 15 ? 2 : races >= 4 ? 1 : 0;
    const squad = teamOvr >= 98 ? 3 : teamOvr >= 90 ? 2 : teamOvr >= 78 ? 1 : 0;
    const selected = levels.findIndex(l => l.name === state.raceDifficulty);
    const index = selected < 0 ? Math.max(career, squad) : selected;
    return { ...levels[index], index, auto: selected < 0, races };
  }

  // Decide before each pit entry. Rivals work from the same forecast as the
  // player, never from a future position or the player's current lead.
  function strategy(car, race, lap) {
    const level = race.level.index;
    const left = race.totalLaps - lap;
    const owed = Math.max(0, race.mandatoryStops - car.stops);
    const wet = race.wetness;
    const forecast = race.weather.forecastCurve[lap + 1] ?? wet;
    const expected = wet + (forecast - wet) * (.12 + .19 * level);
    const onWet = car.tyre === "I" || car.tyre === "W";
    const cheap = race.flag === "SC" || race.flag === "VSC";
    const dryTyre = left <= 6 || (owed >= 2 && left <= 11) ? "S" : left <= 12 ? "M" : "H";
    const mustChange = !race.hadWetTrack && car.compoundsUsed.size < 2;
    const second = dryTyre === car.tyre && mustChange ? (dryTyre === "M" ? "S" : "M") : dryTyre;
    const window = Math.ceil(race.totalLaps * (car.stops + 1) / (race.mandatoryStops + 1));
    const planned = owed > 0 && (lap >= window + car.offset || (cheap && car.wear > 20) || left <= owed);
    const worn = car.wear > (level >= 2 ? 68 : 79) && left > 2;
    if (expected >= 32 || (onWet && expected > 18)) {
      const compound = expected > 69 ? "W" : "I";
      if (!onWet || planned || worn || (car.tyre !== compound && left >= 3 && Math.abs(69 - expected) > 8)) return compound;
    } else if (onWet || planned || worn || (mustChange && left === 2)) {
      return second;
    }
    return null;
  }

  function pace(car, race, lap) {
    const level = race.level.index;
    const left = race.totalLaps - lap;
    const free = race.flag === "GREEN";
    const attack = free && (left <= 2 || car.wear < 13 || car.wear > 52 && car.stops < race.mandatoryStops);
    car.pace = !free || car.wear > 75 && left > 2 ? "save" :
      level >= 2 && (attack || level === 3 && car.wear < 33) ? "push" : "balanced";
    car.ersMode = free && car.ers > 4 && (left <= 2 || car.ers >= 90 - level * 10 ||
      level >= 2 && attack && car.ers >= 35) ? "overtake" : "auto";
  }

  // One short local radio clip at a time. No network voices or audio graph
  // running between calls. The event text is also available on the pit wall.
  const calls = {
      "grid": "Find the bite point. Watch the lights.",
      "launch": "Nice start. Cover the inside.",
      "go": "We're away. Keep it clean into turn one.",
      "jump": "Jump start. We've lost time.",
      "duel": "Overtake available. Get ready to shift.",
      "charge": "Recharge on. Hit the shift lights.",
      "good": "Excellent. That's exactly what we needed.",
      "miss": "We missed the window. Reset and focus.",
      "box": "Box, box. Confirm. Box this lap.",
      "release": "Go, go, go! Mind the pit exit.",
      "rain": "Rain in two laps. Prepare for intermediates.",
      "dry": "The track is drying. We can move onto slicks.",
      "sc": "Safety car deployed. Watch the delta.",
      "vsc": "Virtual safety car. Reduce speed now.",
      "red": "Red flag. Return to the pits.",
      "green": "Green flag. Back to racing.",
      "damage": "Front wing damage. Check the balance.",
      "swap": "Our cars are on different strategies.",
      "last": "Final lap. Give it everything.",
      "win": "That's P one! Fantastic drive, team!",
      "flag": "Chequered flag. Bring it home.",
      "test": "Radio check. Loud and clear."
  };
  const speaker = new Audio();
  const radioVol = () => Math.max(0, Math.min(1, .68 * (window.F1FX?.getVolume ? window.F1FX.getVolume() : 1)));
  speaker.volume = radioVol();
  let priority = 0;
  let lastCall = "";
  const audible = () => localStorage.getItem("f1_paddock_sound_v1") !== "off" && (!window.F1FX?.getVolume || window.F1FX.getVolume() > 0.001);
  function silence() {
    speaker.pause();
    priority = 0;
    lastCall = "";
    document.getElementById("rw-comms")?.classList.remove("speaking");
  }
  speaker.onended = silence;
  speaker.onerror = silence;
  window.F1FX?.onAudioChange?.(() => {
    speaker.volume = radioVol();
    if (!audible()) silence();
  });
  document.getElementById("btn-sound")?.addEventListener("click", () => {
    setTimeout(() => { if (!audible()) silence(); }, 0);
  });
  function transmit(id, importance = 1) {
    if (!audible() || document.hidden || !calls[id]) return;
    if (!speaker.paused && (priority > importance || lastCall === id)) return;
    priority = importance;
    lastCall = id;
    speaker.volume = radioVol();
    const button = document.getElementById("rw-comms");
    if (button) {
      button.classList.add("speaking");
      button.title = calls[id];
    }
    speaker.src = "assets/fut-radio/" + id + ".wav";
    speaker.play().catch(() => { if (lastCall === id) silence(); });
  }

  // Native modal focus and a single outstanding timer. The race clock sleeps
  // while either challenge is open, including at 4x race speed.
  let challenge = null;
  function cancel() {
    if (!challenge) return;
    clearTimeout(challenge.timer);
    challenge.dialog.close();
    challenge.dialog.remove();
    challenge = null;
  }

  function play(kind, level, title, radio, done) {
    cancel();
    const launch = kind === "launch";
    const dialog = document.createElement("dialog");
    dialog.className = "gp-test";
    dialog.setAttribute("aria-labelledby", "gp-title");
    const game = challenge = { dialog };
    const after = (delay, fn) => {
      clearTimeout(game.timer);
      game.timer = setTimeout(() => { if (challenge === game) fn(); }, delay);
    };
    dialog.innerHTML = `
      <header><span>◆ &nbsp; ${launch ? "START PROCEDURE" : "PIT WALL · " + title}</span><b>${level.name}</b></header>
      <h2 id="gp-title">${launch ? "Lights out" : "Perfect shifts"}</h2>
      <p>${launch ? "Wait for all five red lights to go out. Launch within " + level.reaction + " ms for a clean getaway." :
        "Shift up three times. Hit the green band to gain time and recover up to 18% ERS."}</p>
      ${launch ? '<div class="gp-lamps">' + "<i></i>".repeat(5) + "</div>" :
        '<div class="gp-gears"><b>4</b> › <b>5</b> › <b>6</b> › <b>7</b></div><div class="gp-revs"><i></i><span></span></div>'}
      <strong role="status" id="gp-feedback"></strong>
      <button type="button" class="gp-action">${launch ? "Launch" : "Start run"} <kbd>SPACE</kbd></button>
      <button type="button" class="gp-skip">Let the driver handle it</button>`;
    document.getElementById("rw-radio-host").append(dialog);
    dialog.showModal();
    const action = dialog.querySelector(".gp-action");
    const skip = dialog.querySelector(".gp-skip");
    const note = dialog.querySelector("#gp-feedback");
    const sound = window.F1FX?.sfx;
    let locked = false;
    function finish(result) {
      if (challenge !== game || game.resolved) return;
      game.resolved = true;
      locked = true;
      action.disabled = skip.disabled = true;
      setText(result.text, result.good);
      const commit = () => { cancel(); done(result); };
      game.commit = commit;
      after(result.auto ? 0 : 1050, commit);
    }
    function setText(text, good) {
      note.textContent = text;
      note.style.color = good == null ? "#f5f7ff" : good ? "#50f9bf" : "#ff9774";
    }
    const auto = () => finish({ auto: true, delta: 0, text: "Driver control" });
    skip.onclick = auto;
    dialog.oncancel = e => { e.preventDefault(); if (!skip.disabled) auto(); };
    let press;
    if (launch) {
      radio("grid");
      const lights = dialog.querySelectorAll(".gp-lamps i");
      let count = 0, start = null;
      const light = () => {
        lights[count++].classList.add("lit");
        sound?.light();
        if (count < 5) after(475, light);
        else after(700 + Math.random() * 1450, () => {
          for (const l of lights) l.classList.remove("lit");
          setText("GO", true);
          start = performance.now();
          sound?.lightsOut();
          after(1800, () => press());
        });
      };
      setText("Hold the clutch…");
      after(480, light);
      press = () => {
        if (locked) return;
        const ms = start === null ? -1 : Math.round(performance.now() - start);
        const delta = ms < 0 ? -1.6 : ms <= level.reaction ? .7 : ms <= level.reaction + 160 ? .15 : -.65;
        const label = ms < 0 ? "Jump start" : ms + " ms";
        finish({ delta, text: label + "  ·  " + (delta > 0 ? "Gained " : "Lost ") + Math.abs(delta) + " s",
          good: delta > 0, call: ms < 0 ? "jump" : delta > .2 ? "launch" : "go" });
      };
    } else {
      radio(kind);
      const marker = dialog.querySelector(".gp-revs span");
      const band = dialog.querySelector(".gp-revs i");
      const gears = dialog.querySelectorAll(".gp-gears b");
      let gear = 0, hits = 0, sweep, target;
      const width = level.window / 100;
      setText("4th gear · ready");
      function shift() {
        locked = false;
        gears[gear].classList.add("current");
        target = .54 + Math.random() * (.4 - width);
        band.style.left = (target * 100) + "%";
        band.style.width = (width * 100) + "%";
        const duration = 1490 - level.index * 90 - gear * 90;
        sweep = marker.animate([{transform:"scaleX(0)"}, {transform:"scaleX(1)"}],
          { duration, fill: "forwards", easing: "linear" });
        after(duration + 60, () => press());
      }
      press = () => {
        if (locked) return;
        if (!sweep) {
          action.innerHTML = "Shift up <kbd>SPACE</kbd>";
          skip.disabled = true;
          shift();
          return;
        }
        locked = true;
        sweep.pause();
        const value = sweep.effect.getComputedTiming().progress ?? 0;
        const hit = value >= target && value <= target + width;
        if (hit) { hits++; sound?.correct(); } else sound?.light();
        gears[gear].className = hit ? "hit" : "miss";
        setText(hit ? "Perfect shift" : value < target ? "Early shift" : "Late shift", hit);
        gear++;
        if (gear === 3) {
          gears[gear].classList.add("current");
          const delta = [.0, .15, .55, 1.15][hits];
          finish({ delta, hits, good: hits >= 2, call: hits >= 2 ? "good" : "miss",
            text: hits + "/3 · +" + (hits * 6) + "% ERS · " + delta + " s gained" });
        } else after(390, shift);
      };
    }
    action.onclick = () => press();
    dialog.onkeydown = e => {
      if (e.code !== "Space" && e.code !== "Enter") return;
      e.stopPropagation();
      if (e.target === skip) return;
      e.preventDefault();
      if (!e.repeat) press();
    };
    action.focus({preventScroll:true});
  }
  return { levels, difficulty, strategy, pace, transmit, silence, play, cancel,
    get active() { return !!challenge; },
    suspend() {
      silence();
      if (challenge?.resolved) challenge.commit();
      else cancel();
    }
  };
})();
