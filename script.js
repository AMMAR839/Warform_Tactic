(function () {
  const canvas = document.getElementById("battlefield");
  const ctx = canvas.getContext("2d");

  const rosterEl = document.getElementById("unitRoster");
  const intelListEl = document.getElementById("intelList");
  const battleFeedEl = document.getElementById("battleFeed");
  const scenarioDetailsEl = document.getElementById("scenarioDetails");
  const battleStateLabelEl = document.getElementById("battleStateLabel");
  const scenarioNameEl = document.getElementById("scenarioName");
  const budgetLabelEl = document.getElementById("budgetLabel");
  const winConditionEl = document.getElementById("winCondition");
  const overlayEl = document.getElementById("arenaOverlay");
  const overlayTagEl = document.getElementById("overlayTag");
  const overlayTitleEl = document.getElementById("overlayTitle");
  const overlayCopyEl = document.getElementById("overlayCopy");
  const overlayButtonEl = document.getElementById("overlayButton");
  const speedSelectEl = document.getElementById("speedSelect");

  const startBattleBtn = document.getElementById("startBattleBtn");
  const resetPlacementBtn = document.getElementById("resetPlacementBtn");
  const clearUnitsBtn = document.getElementById("clearUnitsBtn");
  const randomizeEnemyBtn = document.getElementById("randomizeEnemyBtn");

  const unitCatalog = {
    militia: {
      name: "Militia",
      cost: 80,
      hp: 95,
      speed: 56,
      radius: 11,
      range: 18,
      damage: 18,
      cooldown: 0.78,
      attackType: "melee",
      color: "#ffd27f",
      tagline: "Murah, banyak, dan suka maju tanpa takut.",
    },
    spearman: {
      name: "Spearman",
      cost: 120,
      hp: 120,
      speed: 50,
      radius: 12,
      range: 34,
      damage: 24,
      cooldown: 0.98,
      attackType: "melee",
      color: "#ffe39a",
      knockback: 26,
      tagline: "Jaga jarak, hancurkan kavaleri, tahan garis depan.",
    },
    archer: {
      name: "Archer",
      cost: 140,
      hp: 72,
      speed: 46,
      radius: 10,
      range: 230,
      damage: 20,
      cooldown: 1.22,
      attackType: "ranged",
      projectileSpeed: 340,
      color: "#9ee7ff",
      tagline: "Rapuh, tapi hujan panah bisa membalik perang.",
    },
    knight: {
      name: "Knight",
      cost: 220,
      hp: 185,
      speed: 82,
      radius: 14,
      range: 22,
      damage: 34,
      cooldown: 0.86,
      attackType: "melee",
      color: "#ffc088",
      knockback: 44,
      chargeBonus: 0.55,
      tagline: "Gerak cepat dan pukulan berat untuk flank brutal.",
    },
  };

  const scenarios = [
    {
      id: 0,
      name: "Village Raid",
      budget: 850,
      threat: "Rendah",
      description:
        "Gerombolan perampok menyerang desa perbatasan. Formasi rapat akan menang, tapi panah dari belakang bisa menghabisi cepat.",
      objective:
        "Kalahkan semua perampok. Menang akan membuka skenario berikutnya.",
      enemyPreset: [
        { type: "militia", x: 0.72, y: 0.27 },
        { type: "militia", x: 0.74, y: 0.37 },
        { type: "militia", x: 0.78, y: 0.47 },
        { type: "militia", x: 0.76, y: 0.57 },
        { type: "militia", x: 0.8, y: 0.66 },
        { type: "spearman", x: 0.87, y: 0.33 },
        { type: "spearman", x: 0.89, y: 0.56 },
        { type: "archer", x: 0.93, y: 0.42 },
        { type: "archer", x: 0.94, y: 0.61 },
      ],
    },
    {
      id: 1,
      name: "Spear Wall",
      budget: 1080,
      threat: "Sedang",
      description:
        "Barisan tombak menjaga lembah sempit. Unit cepat di sisi luar atau volume panah yang tinggi akan sangat membantu.",
      objective: "Jebol dinding tombak dan amankan jalur tengah.",
      enemyPreset: [
        { type: "spearman", x: 0.74, y: 0.22 },
        { type: "spearman", x: 0.78, y: 0.3 },
        { type: "spearman", x: 0.82, y: 0.38 },
        { type: "spearman", x: 0.86, y: 0.46 },
        { type: "spearman", x: 0.82, y: 0.54 },
        { type: "spearman", x: 0.78, y: 0.62 },
        { type: "spearman", x: 0.74, y: 0.7 },
        { type: "archer", x: 0.92, y: 0.3 },
        { type: "archer", x: 0.94, y: 0.48 },
        { type: "archer", x: 0.92, y: 0.66 },
      ],
    },
    {
      id: 2,
      name: "Cavalry Break",
      budget: 1340,
      threat: "Tinggi",
      description:
        "Lawan akan mendorong cepat lewat kavaleri dan infanteri padat. Spearman di depan dan archer di belakang sering jadi kunci.",
      objective: "Bertahan dari charge awal, lalu hancurkan sisa pasukan.",
      enemyPreset: [
        { type: "knight", x: 0.76, y: 0.26 },
        { type: "knight", x: 0.79, y: 0.44 },
        { type: "knight", x: 0.76, y: 0.62 },
        { type: "militia", x: 0.86, y: 0.22 },
        { type: "militia", x: 0.89, y: 0.31 },
        { type: "militia", x: 0.92, y: 0.4 },
        { type: "militia", x: 0.89, y: 0.49 },
        { type: "militia", x: 0.86, y: 0.58 },
        { type: "militia", x: 0.89, y: 0.67 },
        { type: "archer", x: 0.95, y: 0.3 },
        { type: "archer", x: 0.95, y: 0.58 },
      ],
    },
    {
      id: 3,
      name: "Iron Rain",
      budget: 1600,
      threat: "Ekstrem",
      description:
        "Benteng panah dengan penjaga elite. Kamu butuh tempo, kepadatan barisan, dan sedikit chaos untuk menembus hujan proyektil.",
      objective: "Hancurkan formasi terakhir dan rebut kemenangan final.",
      enemyPreset: [
        { type: "spearman", x: 0.74, y: 0.22 },
        { type: "spearman", x: 0.79, y: 0.31 },
        { type: "spearman", x: 0.83, y: 0.4 },
        { type: "spearman", x: 0.86, y: 0.49 },
        { type: "spearman", x: 0.83, y: 0.58 },
        { type: "spearman", x: 0.79, y: 0.67 },
        { type: "knight", x: 0.9, y: 0.28 },
        { type: "knight", x: 0.9, y: 0.6 },
        { type: "archer", x: 0.95, y: 0.18 },
        { type: "archer", x: 0.96, y: 0.31 },
        { type: "archer", x: 0.97, y: 0.44 },
        { type: "archer", x: 0.96, y: 0.57 },
        { type: "archer", x: 0.95, y: 0.7 },
      ],
    },
  ];

  const state = {
    phase: "deployment",
    selectedUnitType: "militia",
    scenarioIndex: 0,
    unlockedScenario: 0,
    budgetRemaining: scenarios[0].budget,
    units: [],
    projectiles: [],
    particles: [],
    battleLog: [],
    mouse: { x: 0, y: 0, inside: false },
    battleSpeed: 1,
    lastTimestamp: 0,
    nextUnitId: 1,
    feedCounter: 0,
    winner: null,
  };

  const DEPLOYMENT_LIMIT = 0.44;
  const ENEMY_START = 0.64;
  const FLOOR_PADDING = 34;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function dist(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return Math.hypot(dx, dy);
  }

  function worldX(normalized) {
    return normalized * canvas.width;
  }

  function worldY(normalized) {
    return normalized * canvas.height;
  }

  function getScenario() {
    return scenarios[state.scenarioIndex];
  }

  function createUnit(type, team, x, y) {
    const spec = unitCatalog[type];
    return {
      id: state.nextUnitId++,
      type,
      team,
      x,
      y,
      vx: 0,
      vy: 0,
      hp: spec.hp,
      maxHp: spec.hp,
      cooldown: Math.random() * spec.cooldown * 0.5,
      dead: false,
      deathTimer: 0.9,
      attackFlash: 0,
      renderAngle: 0,
    };
  }

  function pushFeed(message, important = false) {
    state.feedCounter += 1;
    const entry = { id: state.feedCounter, message, important };
    state.battleLog.unshift(entry);
    state.battleLog = state.battleLog.slice(0, 16);
    renderBattleFeed();
  }

  function buildIntel() {
    const scenario = getScenario();
    const enemyCounts = {};
    scenario.enemyPreset.forEach((enemy) => {
      enemyCounts[enemy.type] = (enemyCounts[enemy.type] || 0) + 1;
    });

    const items = [
      `${scenario.enemyPreset.length} unit musuh siap tempur di sisi kanan.`,
      `Budget kamu: ${scenario.budget} poin untuk skenario ini.`,
      `Ancaman utama: ${Object.entries(enemyCounts)
        .map(([type, count]) => `${count} ${unitCatalog[type].name}`)
        .join(", ")}.`,
      "Knight bagus untuk flank, spearman kuat menahan charge musuh.",
    ];

    intelListEl.innerHTML = items.map((item) => `<li>${item}</li>`).join("");
  }

  function renderRoster() {
    rosterEl.innerHTML = "";
    Object.entries(unitCatalog).forEach(([key, unit], index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = `unit-card ${state.selectedUnitType === key ? "selected" : ""}`;
      card.innerHTML = `
        <span class="badge">${index + 1}</span>
        <strong>${unit.name}</strong>
        <span>${unit.cost} poin</span>
        <p>${unit.tagline}</p>
      `;
      card.addEventListener("click", () => {
        state.selectedUnitType = key;
        renderRoster();
      });
      rosterEl.appendChild(card);
    });
  }

  function renderBattleFeed() {
    battleFeedEl.innerHTML = state.battleLog
      .map(
        (entry) =>
          `<div class="feed-line ${entry.important ? "important" : ""}">${entry.message}</div>`
      )
      .join("");
  }

  function renderScenarios() {
    scenarioDetailsEl.innerHTML = "";
    scenarios.forEach((scenario, index) => {
      const box = document.createElement("button");
      box.type = "button";
      const locked = index > state.unlockedScenario;
      box.className = `scenario-box ${locked ? "locked" : ""} ${
        index === state.scenarioIndex ? "active" : ""
      }`;
      box.innerHTML = `
        <strong>${scenario.name}</strong>
        <p>Ancaman ${scenario.threat} - Budget ${scenario.budget}</p>
        <p>${scenario.description}</p>
      `;
      box.disabled = locked;
      box.addEventListener("click", () => {
        state.scenarioIndex = index;
        resetScenario(false);
      });
      scenarioDetailsEl.appendChild(box);
    });
  }

  function updateSummaryUI() {
    const scenario = getScenario();
    scenarioNameEl.textContent = scenario.name;
    battleStateLabelEl.textContent =
      state.phase === "deployment"
        ? "Deployment"
        : state.phase === "battle"
          ? "Battle"
          : state.winner === "player"
            ? "Victory"
            : state.winner === "draw"
              ? "Draw"
              : "Defeat";
    budgetLabelEl.textContent = `${state.budgetRemaining}`;
    winConditionEl.textContent = scenario.objective;
  }

  function showOverlay(tag, title, copy, buttonLabel) {
    overlayTagEl.textContent = tag;
    overlayTitleEl.textContent = title;
    overlayCopyEl.textContent = copy;
    overlayButtonEl.textContent = buttonLabel;
    overlayEl.classList.remove("hidden");
  }

  function hideOverlay() {
    overlayEl.classList.add("hidden");
  }

  function deployEnemyPreset(randomize = false) {
    const scenario = getScenario();
    const seededPreset = scenario.enemyPreset.map((entry) => ({ ...entry }));
    if (randomize) {
      seededPreset.forEach((entry) => {
        entry.y = clamp(entry.y + (Math.random() - 0.5) * 0.08, 0.14, 0.86);
        entry.x = clamp(entry.x + (Math.random() - 0.5) * 0.035, ENEMY_START, 0.96);
      });
    }

    seededPreset.forEach((entry) => {
      state.units.push(createUnit(entry.type, "enemy", worldX(entry.x), worldY(entry.y)));
    });
  }

  function resetScenario(randomizeEnemy) {
    const scenario = getScenario();
    state.phase = "deployment";
    state.winner = null;
    state.budgetRemaining = scenario.budget;
    state.units = [];
    state.projectiles = [];
    state.particles = [];
    deployEnemyPreset(randomizeEnemy);
    updateSummaryUI();
    renderRoster();
    renderScenarios();
    buildIntel();
    showOverlay(
      "Scenario Ready",
      scenario.name,
      "Taruh unitmu di zona biru, lalu mulai simulasi untuk melihat komposisi mana yang paling efektif.",
      "Siap Tempur"
    );
    pushFeed(`Skenario ${scenario.name} dimuat.`, true);
  }

  function clearPlayerUnits() {
    state.units = state.units.filter((unit) => unit.team !== "player");
    state.projectiles = [];
    state.particles = [];
    state.budgetRemaining = getScenario().budget;
    updateSummaryUI();
  }

  function addPlayerUnitAt(x, y) {
    if (state.phase !== "deployment") {
      return;
    }

    const type = state.selectedUnitType;
    const spec = unitCatalog[type];
    if (state.budgetRemaining < spec.cost) {
      pushFeed(`Budget tidak cukup untuk ${spec.name}.`);
      return;
    }

    const clampedX = clamp(x, FLOOR_PADDING + spec.radius, canvas.width * DEPLOYMENT_LIMIT);
    const clampedY = clamp(y, FLOOR_PADDING, canvas.height - FLOOR_PADDING);
    const overlap = state.units.some(
      (unit) =>
        unit.team === "player" &&
        dist(unit, { x: clampedX, y: clampedY }) <
          unitCatalog[unit.type].radius + spec.radius + 10
    );

    if (overlap) {
      pushFeed("Posisi terlalu sempit. Geser sedikit formasi.");
      return;
    }

    state.units.push(createUnit(type, "player", clampedX, clampedY));
    state.budgetRemaining -= spec.cost;
    updateSummaryUI();
  }

  function removePlayerUnit(unit) {
    state.units = state.units.filter((candidate) => candidate.id !== unit.id);
    state.budgetRemaining += unitCatalog[unit.type].cost;
    updateSummaryUI();
  }

  function findClickedUnit(x, y) {
    for (let index = state.units.length - 1; index >= 0; index -= 1) {
      const unit = state.units[index];
      if (dist(unit, { x, y }) <= unitCatalog[unit.type].radius + 6) {
        return unit;
      }
    }
    return null;
  }

  function startBattle() {
    if (state.phase !== "deployment") {
      return;
    }

    const playerUnits = state.units.filter((unit) => unit.team === "player");
    if (!playerUnits.length) {
      pushFeed("Kamu belum menaruh pasukan apa pun.", true);
      return;
    }

    state.phase = "battle";
    state.winner = null;
    hideOverlay();
    updateSummaryUI();
    pushFeed("Pertempuran dimulai!", true);
  }

  function spawnProjectile(attacker, target, spec) {
    const angle = Math.atan2(target.y - attacker.y, target.x - attacker.x);
    state.projectiles.push({
      x: attacker.x + Math.cos(angle) * (spec.radius + 6),
      y: attacker.y + Math.sin(angle) * (spec.radius + 6),
      vx: Math.cos(angle) * spec.projectileSpeed,
      vy: Math.sin(angle) * spec.projectileSpeed,
      life: 1.8,
      team: attacker.team,
      damage: spec.damage,
      radius: 4,
      color: attacker.team === "player" ? "#a7efff" : "#ffc0b7",
    });
  }

  function spawnImpact(x, y, color) {
    for (let i = 0; i < 7; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 30 + Math.random() * 90;
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        size: 2 + Math.random() * 3.5,
        color,
      });
    }
  }

  function findNearestEnemy(unit, enemies) {
    let best = null;
    let bestDistance = Infinity;

    enemies.forEach((enemy) => {
      if (enemy.dead) {
        return;
      }
      const distance = dist(unit, enemy);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = enemy;
      }
    });

    return best;
  }

  function resolveUnitAI(dt) {
    const livingUnits = state.units.filter((unit) => !unit.dead);
    const players = livingUnits.filter((unit) => unit.team === "player");
    const enemies = livingUnits.filter((unit) => unit.team === "enemy");

    livingUnits.forEach((unit) => {
      const spec = unitCatalog[unit.type];
      const opposingUnits = unit.team === "player" ? enemies : players;
      const target = findNearestEnemy(unit, opposingUnits);
      unit.cooldown -= dt;
      unit.attackFlash = Math.max(0, unit.attackFlash - dt * 3.6);

      if (!target) {
        unit.vx *= 0.92;
        unit.vy *= 0.92;
        return;
      }

      const angle = Math.atan2(target.y - unit.y, target.x - unit.x);
      const distance = dist(unit, target);
      const effectiveRange = spec.range + unitCatalog[target.type].radius;
      const speedBonus =
        unit.type === "knight" && distance > 110 ? 1 + (spec.chargeBonus || 0) : 1;
      const desiredSpeed = spec.speed * speedBonus;

      if (distance > effectiveRange * 0.9) {
        unit.vx += Math.cos(angle) * desiredSpeed * dt;
        unit.vy += Math.sin(angle) * desiredSpeed * dt;
      } else {
        unit.vx *= 0.72;
        unit.vy *= 0.72;
      }

      const maxVelocity = desiredSpeed;
      const currentVelocity = Math.hypot(unit.vx, unit.vy);
      if (currentVelocity > maxVelocity) {
        unit.vx = (unit.vx / currentVelocity) * maxVelocity;
        unit.vy = (unit.vy / currentVelocity) * maxVelocity;
      }

      if (distance <= effectiveRange && unit.cooldown <= 0) {
        unit.cooldown = spec.cooldown;
        unit.attackFlash = 1;

        if (spec.attackType === "ranged") {
          spawnProjectile(unit, target, spec);
        } else {
          const damageScale = unit.type === "knight" ? 1 + currentVelocity / 140 : 1;
          target.hp -= spec.damage * damageScale;
          const knockback = spec.knockback || 18;
          target.vx += Math.cos(angle) * knockback;
          target.vy += Math.sin(angle) * knockback;
          spawnImpact(target.x, target.y, unit.team === "player" ? "#8be7ff" : "#ff9d8f");
        }
      }
    });
  }

  function resolveCollisions() {
    for (let i = 0; i < state.units.length; i += 1) {
      const a = state.units[i];
      if (a.dead) {
        continue;
      }
      for (let j = i + 1; j < state.units.length; j += 1) {
        const b = state.units[j];
        if (b.dead) {
          continue;
        }
        const minDistance = unitCatalog[a.type].radius + unitCatalog[b.type].radius + 4;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const distance = Math.hypot(dx, dy) || 0.0001;
        if (distance >= minDistance) {
          continue;
        }
        const overlap = (minDistance - distance) * 0.5;
        const nx = dx / distance;
        const ny = dy / distance;
        a.x -= nx * overlap;
        a.y -= ny * overlap;
        b.x += nx * overlap;
        b.y += ny * overlap;
      }
    }
  }

  function resolveMovement(dt) {
    state.units.forEach((unit) => {
      if (unit.dead) {
        unit.deathTimer -= dt;
        return;
      }

      unit.x += unit.vx * dt;
      unit.y += unit.vy * dt;
      unit.vx *= 0.94;
      unit.vy *= 0.94;
      unit.y = clamp(unit.y, FLOOR_PADDING, canvas.height - FLOOR_PADDING);
      unit.x = clamp(unit.x, FLOOR_PADDING, canvas.width - FLOOR_PADDING);
      unit.renderAngle = lerp(unit.renderAngle, Math.atan2(unit.vy, unit.vx), 0.12);

      if (unit.hp <= 0 && !unit.dead) {
        unit.dead = true;
        spawnImpact(unit.x, unit.y, unit.team === "player" ? "#9aeaff" : "#ff9f92");
        const label =
          unit.team === "player"
            ? `${unitCatalog[unit.type].name} tumbang.`
            : `${unitCatalog[unit.type].name} musuh jatuh.`;
        pushFeed(label);
      }
    });

    state.units = state.units.filter((unit) => !unit.dead || unit.deathTimer > 0);
  }

  function resolveProjectiles(dt) {
    const livingUnits = state.units.filter((unit) => !unit.dead);

    state.projectiles.forEach((projectile) => {
      projectile.x += projectile.vx * dt;
      projectile.y += projectile.vy * dt;
      projectile.life -= dt;

      const hitTarget = livingUnits.find((unit) => {
        if (unit.team === projectile.team) {
          return false;
        }
        return dist(projectile, unit) <= projectile.radius + unitCatalog[unit.type].radius;
      });

      if (hitTarget) {
        hitTarget.hp -= projectile.damage;
        hitTarget.vx += projectile.vx * 0.04;
        hitTarget.vy += projectile.vy * 0.04;
        projectile.life = 0;
        spawnImpact(hitTarget.x, hitTarget.y, projectile.color);
      }
    });

    state.projectiles = state.projectiles.filter(
      (projectile) =>
        projectile.life > 0 &&
        projectile.x > -20 &&
        projectile.x < canvas.width + 20 &&
        projectile.y > -20 &&
        projectile.y < canvas.height + 20
    );
  }

  function resolveParticles(dt) {
    state.particles.forEach((particle) => {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= 0.92;
      particle.vy *= 0.92;
      particle.life -= dt;
    });

    state.particles = state.particles.filter((particle) => particle.life > 0);
  }

  function checkBattleEnd() {
    if (state.phase !== "battle") {
      return;
    }

    const alivePlayers = state.units.some((unit) => unit.team === "player" && !unit.dead);
    const aliveEnemies = state.units.some((unit) => unit.team === "enemy" && !unit.dead);

    if (alivePlayers && aliveEnemies) {
      return;
    }

    state.phase = "result";
    state.winner = alivePlayers ? "player" : aliveEnemies ? "enemy" : "draw";
    updateSummaryUI();

    if (state.winner === "player") {
      if (state.scenarioIndex < scenarios.length - 1) {
        state.unlockedScenario = Math.max(state.unlockedScenario, state.scenarioIndex + 1);
      }

      const isLast = state.scenarioIndex === scenarios.length - 1;
      showOverlay(
        isLast ? "Campaign Complete" : "Victory",
        isLast ? "Kerajaan Terselamatkan" : "Formasimu Menang",
        isLast
          ? "Semua skenario selesai. Kamu bisa main ulang, ubah komposisi, atau acak posisi musuh untuk duel baru."
          : "Pertahanan lawan runtuh. Lanjutkan ke skenario berikut atau ubah strategi untuk menang lebih efisien.",
        isLast ? "Main Lagi" : "Lanjutkan"
      );
      pushFeed("Pasukanmu menang!", true);
      renderScenarios();
    } else if (state.winner === "draw") {
      showOverlay(
        "Draw",
        "Semua Pasukan Tumbang",
        "Kedua kubu habis bersamaan. Coba ubah posisi barisan atau tambah unit jarak jauh agar duel terakhir tidak imbang.",
        "Ulangi"
      );
      pushFeed("Pertempuran berakhir imbang.", true);
    } else {
      showOverlay(
        "Defeat",
        "Formasi Runtuh",
        "Musuh masih berdiri. Coba tambah garis depan, rapatkan formasi, atau lindungi archer-mu lebih lama.",
        "Coba Lagi"
      );
      pushFeed("Pasukanmu kalah.", true);
    }
  }

  function updateSimulation(dt) {
    if (state.phase === "battle") {
      resolveUnitAI(dt);
      resolveCollisions();
      resolveMovement(dt);
      resolveProjectiles(dt);
      resolveParticles(dt);
      checkBattleEnd();
    } else {
      resolveParticles(dt);
    }
  }

  function drawGround() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
    sky.addColorStop(0, "#436660");
    sky.addColorStop(1, "#22392c");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const field = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    field.addColorStop(0, "#436b4c");
    field.addColorStop(1, "#2e4734");
    ctx.fillStyle = field;
    ctx.fillRect(0, 92, canvas.width, canvas.height - 92);

    ctx.fillStyle = "rgba(82, 208, 255, 0.1)";
    ctx.fillRect(0, 0, canvas.width * DEPLOYMENT_LIMIT, canvas.height);
    ctx.fillStyle = "rgba(255, 107, 87, 0.08)";
    ctx.fillRect(
      canvas.width * ENEMY_START,
      0,
      canvas.width * (1 - ENEMY_START),
      canvas.height
    );

    for (let i = 0; i < canvas.width; i += 80) {
      ctx.strokeStyle = "rgba(255,255,255,0.04)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }

    for (let i = 100; i < canvas.height; i += 64) {
      ctx.strokeStyle = "rgba(255,255,255,0.035)";
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(canvas.width, i);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.setLineDash([16, 12]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(canvas.width * DEPLOYMENT_LIMIT, 0);
    ctx.lineTo(canvas.width * DEPLOYMENT_LIMIT, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(canvas.width * ENEMY_START, 0);
    ctx.lineTo(canvas.width * ENEMY_START, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawUnits() {
    const sorted = [...state.units].sort((a, b) => a.y - b.y);

    sorted.forEach((unit) => {
      const spec = unitCatalog[unit.type];
      const radius = spec.radius;
      const lifeRatio = clamp(unit.hp / unit.maxHp, 0, 1);
      const alpha = unit.dead ? clamp(unit.deathTimer / 0.9, 0, 1) : 1;
      const teamColor = unit.team === "player" ? "#66ddff" : "#ff7c66";
      const accent = spec.color;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(unit.x, unit.y);
      ctx.rotate(unit.renderAngle * 0.08);

      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.beginPath();
      ctx.ellipse(0, radius + 7, radius * 1.2, radius * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = teamColor;
      ctx.beginPath();
      ctx.arc(0, 0, radius + unit.attackFlash * 1.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(0, -radius * 0.15, radius * 0.62, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.lineWidth = 2;
      if (unit.type === "spearman") {
        ctx.beginPath();
        ctx.moveTo(radius * 0.1, 0);
        ctx.lineTo(radius + 16, -radius * 0.1);
        ctx.stroke();
      } else if (unit.type === "archer") {
        ctx.beginPath();
        ctx.arc(radius * 0.1, 0, radius * 0.9, -0.8, 0.8);
        ctx.stroke();
      } else if (unit.type === "knight") {
        ctx.beginPath();
        ctx.rect(-radius * 0.45, -radius * 0.75, radius * 0.9, radius * 0.7);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(radius * 0.2, -radius * 0.2);
        ctx.lineTo(radius + 8, -radius * 0.7);
        ctx.stroke();
      }

      ctx.restore();

      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillRect(unit.x - radius, unit.y - radius - 16, radius * 2, 5);
      ctx.fillStyle = unit.team === "player" ? "#8be7ff" : "#ffa59a";
      ctx.fillRect(unit.x - radius, unit.y - radius - 16, radius * 2 * lifeRatio, 5);
    });
  }

  function drawProjectiles() {
    state.projectiles.forEach((projectile) => {
      ctx.save();
      ctx.translate(projectile.x, projectile.y);
      ctx.rotate(Math.atan2(projectile.vy, projectile.vx));
      ctx.fillStyle = projectile.color;
      ctx.fillRect(-8, -1.2, 16, 2.4);
      ctx.restore();
    });
  }

  function drawParticles() {
    state.particles.forEach((particle) => {
      const alpha = clamp(particle.life / particle.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });
  }

  function drawPlacementGhost() {
    if (state.phase !== "deployment" || !state.mouse.inside) {
      return;
    }

    const spec = unitCatalog[state.selectedUnitType];
    const x = clamp(state.mouse.x, FLOOR_PADDING + spec.radius, canvas.width * DEPLOYMENT_LIMIT);
    const y = clamp(state.mouse.y, FLOOR_PADDING, canvas.height - FLOOR_PADDING);
    const affordable = state.budgetRemaining >= spec.cost;

    ctx.save();
    ctx.globalAlpha = affordable ? 0.55 : 0.25;
    ctx.fillStyle = affordable ? "rgba(82, 208, 255, 0.65)" : "rgba(255, 107, 87, 0.55)";
    ctx.beginPath();
    ctx.arc(x, y, spec.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHUD() {
    const playerAlive = state.units.filter((unit) => unit.team === "player" && !unit.dead).length;
    const enemyAlive = state.units.filter((unit) => unit.team === "enemy" && !unit.dead).length;

    ctx.fillStyle = "rgba(7, 10, 15, 0.56)";
    ctx.fillRect(18, 18, 250, 84);
    ctx.fillRect(canvas.width - 268, 18, 250, 84);

    ctx.fillStyle = "#a9ecff";
    ctx.font = "700 18px Space Grotesk";
    ctx.fillText(`Pasukanmu: ${playerAlive}`, 32, 50);
    ctx.fillStyle = "#d5cabc";
    ctx.font = "500 14px Space Grotesk";
    ctx.fillText(`Budget tersisa ${state.budgetRemaining}`, 32, 78);

    ctx.fillStyle = "#ffb5a8";
    ctx.font = "700 18px Space Grotesk";
    ctx.fillText(`Musuh: ${enemyAlive}`, canvas.width - 252, 50);
    ctx.fillStyle = "#d5cabc";
    ctx.font = "500 14px Space Grotesk";
    ctx.fillText(getScenario().name, canvas.width - 252, 78);
  }

  function draw() {
    drawGround();
    drawPlacementGhost();
    drawProjectiles();
    drawUnits();
    drawParticles();
    drawHUD();
  }

  function frame(timestamp) {
    if (!state.lastTimestamp) {
      state.lastTimestamp = timestamp;
    }
    const rawDt = (timestamp - state.lastTimestamp) / 1000;
    state.lastTimestamp = timestamp;
    const dt = Math.min(rawDt, 0.033) * state.battleSpeed;

    updateSimulation(dt);
    draw();
    requestAnimationFrame(frame);
  }

  function handleCanvasClick(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    const clickedUnit = findClickedUnit(x, y);

    if (state.phase === "deployment" && clickedUnit && clickedUnit.team === "player") {
      removePlayerUnit(clickedUnit);
      return;
    }

    if (x > canvas.width * DEPLOYMENT_LIMIT || state.phase !== "deployment") {
      return;
    }

    addPlayerUnitAt(x, y);
  }

  function handleMouseMove(event) {
    const rect = canvas.getBoundingClientRect();
    state.mouse.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    state.mouse.y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    state.mouse.inside = true;
  }

  function handleOverlayAction() {
    if (state.phase === "deployment") {
      hideOverlay();
      return;
    }

    if (state.phase === "result") {
      if (state.winner === "player" && state.scenarioIndex < state.unlockedScenario) {
        state.scenarioIndex += 1;
      }
      resetScenario(false);
    }
  }

  function bindEvents() {
    canvas.addEventListener("click", handleCanvasClick);
    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseleave", () => {
      state.mouse.inside = false;
    });

    overlayButtonEl.addEventListener("click", handleOverlayAction);
    startBattleBtn.addEventListener("click", startBattle);
    resetPlacementBtn.addEventListener("click", () => {
      if (state.phase !== "deployment") {
        resetScenario(false);
        return;
      }
      clearPlayerUnits();
      pushFeed("Formasi pemain di-reset.");
    });
    clearUnitsBtn.addEventListener("click", () => {
      if (state.phase !== "deployment") {
        resetScenario(false);
        return;
      }
      clearPlayerUnits();
      pushFeed("Pasukanmu dikosongkan.");
    });
    randomizeEnemyBtn.addEventListener("click", () => {
      resetScenario(true);
      pushFeed("Posisi musuh diacak ulang.", true);
    });
    speedSelectEl.addEventListener("change", () => {
      state.battleSpeed = Number(speedSelectEl.value);
    });

    window.addEventListener("keydown", (event) => {
      if (event.code === "Space") {
        event.preventDefault();
        if (state.phase === "deployment") {
          startBattle();
        } else if (state.phase === "result") {
          handleOverlayAction();
        }
      }

      const number = Number(event.key);
      if (number >= 1 && number <= Object.keys(unitCatalog).length) {
        state.selectedUnitType = Object.keys(unitCatalog)[number - 1];
        renderRoster();
      }
    });
  }

  function init() {
    bindEvents();
    renderRoster();
    renderBattleFeed();
    renderScenarios();
    resetScenario(false);
    requestAnimationFrame(frame);
  }

  init();
})();
