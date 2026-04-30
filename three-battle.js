import * as THREE from "three";

const dom = {
  viewport: document.getElementById("battleViewport"),
  roster: document.getElementById("unitRoster"),
  intelList: document.getElementById("intelList"),
  battleFeed: document.getElementById("battleFeed"),
  scenarioDetails: document.getElementById("scenarioDetails"),
  battleStateLabel: document.getElementById("battleStateLabel"),
  scenarioName: document.getElementById("scenarioName"),
  budgetLabel: document.getElementById("budgetLabel"),
  winCondition: document.getElementById("winCondition"),
  overlay: document.getElementById("arenaOverlay"),
  overlayTag: document.getElementById("overlayTag"),
  overlayTitle: document.getElementById("overlayTitle"),
  overlayCopy: document.getElementById("overlayCopy"),
  overlayButton: document.getElementById("overlayButton"),
  speedSelect: document.getElementById("speedSelect"),
  startBattleBtn: document.getElementById("startBattleBtn"),
  attackBtn: document.getElementById("attackBtn"),
  resetPlacementBtn: document.getElementById("resetPlacementBtn"),
  clearUnitsBtn: document.getElementById("clearUnitsBtn"),
  randomizeEnemyBtn: document.getElementById("randomizeEnemyBtn"),
  toggleCameraBtn: document.getElementById("toggleCameraBtn"),
  playerAliveLabel: document.getElementById("playerAliveLabel"),
  enemyAliveLabel: document.getElementById("enemyAliveLabel"),
  controlledUnitLabel: document.getElementById("controlledUnitLabel"),
  cameraModeLabel: document.getElementById("cameraModeLabel"),
  commandTabs: document.querySelectorAll("[data-tab]"),
  commandTabPanels: {
    unit: document.getElementById("unitTabPanel"),
    settings: document.getElementById("settingsTabPanel"),
  },
  sensitivityRange: document.getElementById("sensitivityRange"),
  sensitivityValue: document.getElementById("sensitivityValue"),
  aimShapeInputs: document.querySelectorAll('input[name="aimShape"]'),
  helpModal: document.getElementById("helpModal"),
  openHelpBtn: document.getElementById("openHelpBtn"),
  closeHelpBtn: document.getElementById("closeHelpBtn"),
};

const UNIT_CATALOG = {
  militia: {
    name: "Militia",
    cost: 80,
    hp: 95,
    speed: 8.8,
    radius: 1.2,
    range: 2.4,
    damage: 18,
    cooldown: 0.82,
    attackType: "melee",
    knockback: 2.1,
    accent: 0xe6c476,
    description: "Murah, agresif, dan bagus untuk memenuhi garis depan.",
  },
  spearman: {
    name: "Spearman",
    cost: 120,
    hp: 120,
    speed: 7.3,
    radius: 1.25,
    range: 4.4,
    damage: 24,
    cooldown: 1,
    attackType: "melee",
    knockback: 2.7,
    accent: 0xf0dc98,
    description: "Menahan charge dan menusuk dari jarak aman.",
  },
  archer: {
    name: "Archer",
    cost: 140,
    hp: 72,
    speed: 6.4,
    radius: 1.12,
    range: 26,
    damage: 20,
    cooldown: 1.25,
    attackType: "ranged",
    projectileSpeed: 42,
    accent: 0x8fd9ff,
    description: "Rapuh, tapi sangat kuat jika terlindungi.",
  },
  knight: {
    name: "Knight",
    cost: 220,
    hp: 185,
    speed: 10.8,
    radius: 1.45,
    range: 3.1,
    damage: 34,
    cooldown: 0.88,
    attackType: "melee",
    knockback: 4.4,
    chargeBonus: 0.45,
    accent: 0xffb978,
    description: "Cepat, berat, dan sangat bagus untuk flank.",
  },
};

const SCENARIOS = [
  {
    id: 0,
    name: "Village Raid",
    budget: 850,
    threat: "Rendah",
    description:
      "Gerombolan perampok menyerang desa perbatasan. Formasi rapat akan menang, tapi panah dari belakang bisa menghabisi cepat.",
    objective: "Kalahkan semua perampok. Menang akan membuka skenario berikutnya.",
    enemyPreset: [
      { type: "militia", x: 0.72, z: 0.27 },
      { type: "militia", x: 0.74, z: 0.37 },
      { type: "militia", x: 0.78, z: 0.47 },
      { type: "militia", x: 0.76, z: 0.57 },
      { type: "militia", x: 0.8, z: 0.66 },
      { type: "spearman", x: 0.87, z: 0.33 },
      { type: "spearman", x: 0.89, z: 0.56 },
      { type: "archer", x: 0.93, z: 0.42 },
      { type: "archer", x: 0.94, z: 0.61 },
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
      { type: "spearman", x: 0.74, z: 0.22 },
      { type: "spearman", x: 0.78, z: 0.3 },
      { type: "spearman", x: 0.82, z: 0.38 },
      { type: "spearman", x: 0.86, z: 0.46 },
      { type: "spearman", x: 0.82, z: 0.54 },
      { type: "spearman", x: 0.78, z: 0.62 },
      { type: "spearman", x: 0.74, z: 0.7 },
      { type: "archer", x: 0.92, z: 0.3 },
      { type: "archer", x: 0.94, z: 0.48 },
      { type: "archer", x: 0.92, z: 0.66 },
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
      { type: "knight", x: 0.76, z: 0.26 },
      { type: "knight", x: 0.79, z: 0.44 },
      { type: "knight", x: 0.76, z: 0.62 },
      { type: "militia", x: 0.86, z: 0.22 },
      { type: "militia", x: 0.89, z: 0.31 },
      { type: "militia", x: 0.92, z: 0.4 },
      { type: "militia", x: 0.89, z: 0.49 },
      { type: "militia", x: 0.86, z: 0.58 },
      { type: "militia", x: 0.89, z: 0.67 },
      { type: "archer", x: 0.95, z: 0.3 },
      { type: "archer", x: 0.95, z: 0.58 },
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
      { type: "spearman", x: 0.74, z: 0.22 },
      { type: "spearman", x: 0.79, z: 0.31 },
      { type: "spearman", x: 0.83, z: 0.4 },
      { type: "spearman", x: 0.86, z: 0.49 },
      { type: "spearman", x: 0.83, z: 0.58 },
      { type: "spearman", x: 0.79, z: 0.67 },
      { type: "knight", x: 0.9, z: 0.28 },
      { type: "knight", x: 0.9, z: 0.6 },
      { type: "archer", x: 0.95, z: 0.18 },
      { type: "archer", x: 0.96, z: 0.31 },
      { type: "archer", x: 0.97, z: 0.44 },
      { type: "archer", x: 0.96, z: 0.57 },
      { type: "archer", x: 0.95, z: 0.7 },
    ],
  },
];

const WORLD = {
  width: 132,
  depth: 82,
  deploymentLimit: 0.44,
  enemyStart: 0.66,
  padding: 4,
};

// Titik utama untuk mengubah rasa kamera 3D.
const CAMERA_TUNING = {
  deploymentPosition: { x: 0, y: 86, z: 54 },
  deploymentTarget: { x: 0, y: 0, z: 0 },
  orbitDistance: 11.2,
  defaultPitch: -0.34,
  minPitch: -0.78,
  maxPitch: 0.38,
  shoulderOffset: 1.9,
  cameraHeight: 7.4,
  lookDistance: 18,
  followLerp: 0.18,
  dragThreshold: 5,
  mouseYawSensitivity: 0.0042,
  mousePitchSensitivity: 0.003,
  pointerYawSensitivity: 0.0036,
  pointerPitchSensitivity: 0.0026,
};

const SETTINGS_STORAGE_KEY = "warformTactics3dSettings";
const AIM_SHAPES = new Set(["dot", "circle", "cross"]);
const COOLDOWN_RING_SEGMENTS = 72;

// Titik utama untuk mengubah rasa gerak unit 3D.
const MOVEMENT_TUNING = {
  idleDamping: 0.9,
  combatDamping: 0.72,
  travelDamping: 0.92,
  knightChargeDistance: 9,
  collisionGap: 0.18,
};

const CONTROL_TUNING = {
  acceleration: 9,
  attackAcceleration: 11,
  attackChaseMultiplier: 1.12,
  braking: 0.72,
  sprintMultiplier: 1.22,
};

const ATTACK_ANIMATION_TUNING = {
  flashDecay: 2.05,
};

const HIT_REACTION_TUNING = {
  flashDecay: 3.4,
  shoveDistance: 0.34,
  lift: 0.16,
};

const HIT_FLASH_COLOR = new THREE.Color(0xff3224);
const HIT_EMISSIVE_COLOR = new THREE.Color(0xff140c);

const MANUAL_AIM_TUNING = {
  meleeRangeBonus: 2.6,
  rangedRangeBonus: 12,
  meleeAimPadding: 2.25,
  rangedAimPadding: 3.4,
  rayHeightSamples: [1.05, 1.9, 2.85],
  projectileHitPadding: 0.7,
};

const state = {
  phase: "deployment",
  selectedUnitType: "militia",
  scenarioIndex: 0,
  unlockedScenario: 0,
  budgetRemaining: SCENARIOS[0].budget,
  units: [],
  projectiles: [],
  sparks: [],
  battleLog: [],
  battleSpeed: 1,
  nextUnitId: 1,
  feedCounter: 0,
  winner: null,
  controlledUnitId: null,
  cameraMode: "deployment",
  cameraOrbit: {
    yaw: Math.PI / 2,
    pitch: CAMERA_TUNING.defaultPitch,
  },
  settings: {
    mouseSensitivity: 1,
    aimShape: "circle",
  },
  input: {
    up: false,
    down: false,
    left: false,
    right: false,
    sprint: false,
    attack: false,
    attackQueued: false,
    attackPointerHandled: false,
    pointerLocked: false,
  },
  hoverPoint: null,
  pointer: new THREE.Vector2(),
  pointerGesture: {
    downX: 0,
    downY: 0,
    lastX: 0,
    lastY: 0,
    dragging: false,
    suppressClick: false,
  },
  runtimeLabel: "Booting 3D renderer...",
};

const three = {
  scene: null,
  camera: null,
  renderer: null,
  controls: null,
  raycaster: new THREE.Raycaster(),
  hoverUnit: null,
  selectionGhost: null,
  groundPlane: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
  worldGroup: null,
  unitGroup: null,
  projectileGroup: null,
  sparkGroup: null,
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function distance2D(a, b) {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return Math.hypot(dx, dz);
}

function worldX(normalized) {
  return THREE.MathUtils.lerp(-WORLD.width / 2 + WORLD.padding, WORLD.width / 2 - WORLD.padding, normalized);
}

function worldZ(normalized) {
  return THREE.MathUtils.lerp(-WORLD.depth / 2 + WORLD.padding, WORLD.depth / 2 - WORLD.padding, normalized);
}

function scenario() {
  return SCENARIOS[state.scenarioIndex];
}

function getControlledUnit() {
  let unit = state.units.find(
    (entry) => entry.id === state.controlledUnitId && entry.team === "player" && !entry.dead
  );

  if (!unit) {
    unit = state.units.find((entry) => entry.team === "player" && !entry.dead) || null;
    state.controlledUnitId = unit ? unit.id : null;
  }

  return unit;
}

function assignControlledUnit(unit, announce = false) {
  if (!unit || unit.team !== "player" || unit.dead) {
    state.controlledUnitId = null;
    updateControlHud();
    return;
  }

  state.controlledUnitId = unit.id;
  updateControlHud();

  if (announce) {
    pushFeed(`${UNIT_CATALOG[unit.type].name} sekarang dikontrol pemain.`, true);
  }
}

function isControlledUnit(unit) {
  return unit.team === "player" && unit.id === state.controlledUnitId && !unit.dead;
}

function pushFeed(message, important = false) {
  state.feedCounter += 1;
  state.battleLog.unshift({ id: state.feedCounter, message, important });
  state.battleLog = state.battleLog.slice(0, 18);
  renderBattleFeed();
}

function setOverlay(tag, title, copy, buttonLabel) {
  dom.overlayTag.textContent = tag;
  dom.overlayTitle.textContent = title;
  dom.overlayCopy.textContent = copy;
  dom.overlayButton.textContent = buttonLabel;
  dom.overlay.classList.remove("hidden");
}

function hideOverlay() {
  dom.overlay.classList.add("hidden");
}

function setHelpModal(open) {
  dom.helpModal.classList.toggle("open", open);
  dom.helpModal.setAttribute("aria-hidden", String(!open));
}

function loadPlayerSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) || "{}");
    const sensitivity = Number(saved.mouseSensitivity);

    if (Number.isFinite(sensitivity)) {
      state.settings.mouseSensitivity = clamp(sensitivity, 0.35, 2.5);
    }

    if (AIM_SHAPES.has(saved.aimShape)) {
      state.settings.aimShape = saved.aimShape;
    }
  } catch {
    state.settings.mouseSensitivity = 1;
    state.settings.aimShape = "circle";
  }
}

function savePlayerSettings() {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(state.settings));
  } catch {
    // Game tetap jalan meskipun browser memblokir penyimpanan lokal.
  }
}

function formatSensitivity(value) {
  return `${Number(value).toFixed(2)}x`;
}

function applyAimShapeClass() {
  if (!dom.viewport) {
    return;
  }

  dom.viewport.classList.remove("aim-dot", "aim-circle", "aim-cross");
  dom.viewport.classList.add(`aim-${state.settings.aimShape}`);
}

function updateSettingsUI() {
  if (dom.sensitivityRange) {
    dom.sensitivityRange.value = String(state.settings.mouseSensitivity);
  }

  if (dom.sensitivityValue) {
    dom.sensitivityValue.textContent = formatSensitivity(state.settings.mouseSensitivity);
  }

  dom.aimShapeInputs.forEach((input) => {
    input.checked = input.value === state.settings.aimShape;
  });

  applyAimShapeClass();
}

function setMouseSensitivity(value) {
  state.settings.mouseSensitivity = clamp(Number(value) || 1, 0.35, 2.5);
  updateSettingsUI();
  savePlayerSettings();
}

function setAimShape(shape) {
  if (!AIM_SHAPES.has(shape)) {
    return;
  }

  state.settings.aimShape = shape;
  updateSettingsUI();
  savePlayerSettings();
}

function setActiveCommandTab(tabName) {
  const activeTab = dom.commandTabPanels[tabName] ? tabName : "unit";

  dom.commandTabs.forEach((button) => {
    const active = button.dataset.tab === activeTab;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });

  Object.entries(dom.commandTabPanels).forEach(([key, panel]) => {
    if (!panel) {
      return;
    }

    const active = key === activeTab;
    panel.classList.toggle("active", active);
    panel.hidden = !active;
  });
}

function setupThree() {
  three.scene = new THREE.Scene();
  three.scene.background = new THREE.Color(0x0b131d);
  three.scene.fog = new THREE.Fog(0x0b131d, 65, 175);

  three.camera = new THREE.PerspectiveCamera(
    62,
    dom.viewport.clientWidth / dom.viewport.clientHeight,
    0.1,
    260
  );
  three.camera.position.set(
    CAMERA_TUNING.deploymentPosition.x,
    CAMERA_TUNING.deploymentPosition.y,
    CAMERA_TUNING.deploymentPosition.z
  );

  three.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  three.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  three.renderer.setSize(dom.viewport.clientWidth, dom.viewport.clientHeight);
  three.renderer.shadowMap.enabled = true;
  three.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  dom.viewport.appendChild(three.renderer.domElement);

  three.controls = {
    enabled: false,
    target: new THREE.Vector3(
      CAMERA_TUNING.deploymentTarget.x,
      CAMERA_TUNING.deploymentTarget.y,
      CAMERA_TUNING.deploymentTarget.z
    ),
  };
  three.renderer.domElement.addEventListener("contextmenu", (event) => event.preventDefault());
  applyDeploymentCamera();

  const hemi = new THREE.HemisphereLight(0xa6d6ff, 0x102110, 1.2);
  three.scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffefc1, 1.4);
  sun.position.set(28, 42, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -70;
  sun.shadow.camera.right = 70;
  sun.shadow.camera.top = 70;
  sun.shadow.camera.bottom = -70;
  three.scene.add(sun);

  const fillLight = new THREE.PointLight(0x5aa9ff, 0.8, 100, 2);
  fillLight.position.set(-24, 18, 12);
  three.scene.add(fillLight);

  three.worldGroup = new THREE.Group();
  three.unitGroup = new THREE.Group();
  three.projectileGroup = new THREE.Group();
  three.sparkGroup = new THREE.Group();
  three.worldGroup.add(three.unitGroup, three.projectileGroup, three.sparkGroup);
  three.scene.add(three.worldGroup);

  buildEnvironment();
  syncGhostModel();
  onResize();
}

function buildEnvironment() {
  const field = new THREE.Mesh(
    new THREE.PlaneGeometry(WORLD.width, WORLD.depth),
    new THREE.MeshStandardMaterial({
      color: 0x3c5f4a,
      roughness: 0.96,
      metalness: 0.02,
    })
  );
  field.rotation.x = -Math.PI / 2;
  field.receiveShadow = true;
  three.worldGroup.add(field);

  const playerZone = new THREE.Mesh(
    new THREE.PlaneGeometry(WORLD.width * WORLD.deploymentLimit, WORLD.depth),
    new THREE.MeshBasicMaterial({
      color: 0x58cfff,
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
    })
  );
  playerZone.rotation.x = -Math.PI / 2;
  playerZone.position.x = -WORLD.width / 2 + (WORLD.width * WORLD.deploymentLimit) / 2;
  playerZone.position.y = 0.02;
  three.worldGroup.add(playerZone);

  const enemyZoneWidth = WORLD.width * (1 - WORLD.enemyStart);
  const enemyZone = new THREE.Mesh(
    new THREE.PlaneGeometry(enemyZoneWidth, WORLD.depth),
    new THREE.MeshBasicMaterial({
      color: 0xef7a63,
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
    })
  );
  enemyZone.rotation.x = -Math.PI / 2;
  enemyZone.position.x = WORLD.width / 2 - enemyZoneWidth / 2;
  enemyZone.position.y = 0.03;
  three.worldGroup.add(enemyZone);

  const grid = new THREE.GridHelper(WORLD.width, 22, 0x2a3e50, 0x253647);
  grid.position.y = 0.05;
  three.worldGroup.add(grid);

  addFieldMarkers();
  addEdgeProps();
}

function addFieldMarkers() {
  const playerBoundaryX = worldX(WORLD.deploymentLimit);
  const enemyBoundaryX = worldX(WORLD.enemyStart);
  const markerMaterial = new THREE.LineDashedMaterial({
    color: 0xe8ebe9,
    dashSize: 1.6,
    gapSize: 1.2,
    transparent: true,
    opacity: 0.45,
  });

  [playerBoundaryX, enemyBoundaryX].forEach((x) => {
    const points = [
      new THREE.Vector3(x, 0.06, -WORLD.depth / 2),
      new THREE.Vector3(x, 0.06, WORLD.depth / 2),
    ];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(geometry, markerMaterial);
    line.computeLineDistances();
    three.worldGroup.add(line);
  });
}

function addEdgeProps() {
  const rockMaterial = new THREE.MeshStandardMaterial({
    color: 0x5f6b70,
    roughness: 1,
    metalness: 0,
  });
  const bannerColors = [0x2b5d7e, 0x8b432f, 0x4f6f31];

  for (let i = 0; i < 18; i += 1) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.3, 0), rockMaterial);
    const side = i % 2 === 0 ? -1 : 1;
    rock.position.set(
      side * (WORLD.width / 2 - 6 - Math.random() * 5),
      0.9 + Math.random() * 1.1,
      -WORLD.depth / 2 + 6 + i * 4.1
    );
    rock.scale.setScalar(0.8 + Math.random() * 1.4);
    rock.castShadow = true;
    rock.receiveShadow = true;
    three.worldGroup.add(rock);
  }

  for (let i = 0; i < 5; i += 1) {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.16, 6.5, 6),
      new THREE.MeshStandardMaterial({ color: 0x6d573f, roughness: 1 })
    );
    const cloth = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 2.2, 1.8),
      new THREE.MeshStandardMaterial({
        color: bannerColors[i % bannerColors.length],
        roughness: 0.78,
      })
    );
    const side = i < 3 ? -1 : 1;
    const z = -WORLD.depth / 2 + 10 + i * 12;
    pole.position.set(side * (WORLD.width / 2 - 4.5), 3.2, z);
    cloth.position.set(side * (WORLD.width / 2 - 4.9), 4.2, z + 0.85);
    pole.castShadow = true;
    cloth.castShadow = true;
    cloth.receiveShadow = true;
    three.worldGroup.add(pole, cloth);
  }
}

function createBodyMaterial(color) {
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.82,
    metalness: 0.1,
    emissive: 0x000000,
  });
  material.userData.baseColor = material.color.clone();
  material.userData.baseEmissive = material.emissive.clone();
  return material;
}

function createCooldownArc(radius) {
  const innerRadius = radius + 0.42;
  const outerRadius = radius + 0.82;
  const baseMaterial = new THREE.MeshBasicMaterial({
    color: 0x07131d,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const progressMaterial = new THREE.MeshBasicMaterial({
    color: 0xffcf64,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const base = new THREE.Mesh(
    new THREE.RingGeometry(innerRadius, outerRadius, COOLDOWN_RING_SEGMENTS),
    baseMaterial
  );
  const progress = new THREE.Mesh(
    new THREE.RingGeometry(innerRadius, outerRadius, COOLDOWN_RING_SEGMENTS, 1, -Math.PI / 2, 0.001),
    progressMaterial
  );

  [base, progress].forEach((mesh, index) => {
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = index === 0 ? 0.09 : 0.12;
    mesh.renderOrder = 5 + index;
    mesh.visible = false;
  });

  return {
    base,
    progress,
    progressMaterial,
    innerRadius,
    outerRadius,
    shownSegments: -1,
  };
}

function createHealthBar(team) {
  const group = new THREE.Group();
  const baseMaterial = new THREE.SpriteMaterial({
    color: 0x071018,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    depthTest: false,
  });
  const fillMaterial = new THREE.SpriteMaterial({
    color: team === "player" ? 0x86e9ff : 0xff6b57,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    depthTest: false,
  });
  const base = new THREE.Sprite(baseMaterial);
  const fill = new THREE.Sprite(fillMaterial);

  base.scale.set(1.85, 0.16, 1);
  fill.scale.set(1.72, 0.1, 1);
  fill.position.z = 0.01;
  group.position.y = 4.35;
  group.visible = false;
  group.userData.ignorePick = true;
  base.userData.ignorePick = true;
  fill.userData.ignorePick = true;
  group.add(base, fill);

  return { group, base, fill, fillMaterial };
}

function createAttackFx(type, spec, team) {
  const color = team === "player" ? 0xb9f5ff : 0xffb0a0;
  const group = new THREE.Group();
  const materials = [];
  const createFxMaterial = (opacity = 0) => {
    const material = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    materials.push(material);
    return material;
  };
  const addFx = (mesh) => {
    mesh.visible = false;
    mesh.renderOrder = 8;
    mesh.userData.ignorePick = true;
    group.add(mesh);
    return mesh;
  };

  if (type === "spearman") {
    const thrust = addFx(
      new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.08, 4.6, 8), createFxMaterial())
    );
    thrust.position.set(0.78, 1.92, spec.radius + 2.35);
    thrust.rotation.x = Math.PI / 2;

    const tip = addFx(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.56, 12), createFxMaterial()));
    tip.position.set(0.78, 1.92, spec.radius + 4.68);
    tip.rotation.x = Math.PI / 2;
  } else if (type === "archer") {
    const release = addFx(
      new THREE.Mesh(new THREE.RingGeometry(0.36, 0.5, 24), createFxMaterial())
    );
    release.position.set(0.96, 2.04, spec.radius + 0.86);
    release.rotation.y = Math.PI / 2;

    const streak = addFx(
      new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 1.4, 4, 8), createFxMaterial())
    );
    streak.position.set(0.96, 2.04, spec.radius + 1.6);
    streak.rotation.x = Math.PI / 2;
  } else {
    const arcSize = type === "knight" ? spec.radius + 1.05 : spec.radius + 0.78;
    const arcTube = type === "knight" ? 0.075 : 0.055;
    const arc = addFx(
      new THREE.Mesh(new THREE.TorusGeometry(arcSize, arcTube, 8, 38, Math.PI * 1.35), createFxMaterial())
    );
    arc.position.set(0, type === "knight" ? 2.08 : 1.75, spec.radius + 1.02);
    arc.rotation.set(type === "knight" ? -0.18 : 0, 0, -Math.PI * 0.68);
    arc.scale.set(type === "knight" ? 1.18 : 1.05, type === "knight" ? 0.86 : 0.72, 1);
  }

  return { group, materials };
}

function captureBaseTransform(object) {
  if (!object) {
    return;
  }

  object.userData.basePosition = object.position.clone();
  object.userData.baseRotation = object.rotation.clone();
  object.userData.baseScale = object.scale.clone();
}

function resetPartTransform(part) {
  if (!part?.userData.basePosition) {
    return;
  }

  part.position.copy(part.userData.basePosition);
  part.rotation.copy(part.userData.baseRotation);
  part.scale.copy(part.userData.baseScale);
}

function posePart(part, pose = {}) {
  resetPartTransform(part);
  if (!part?.userData.basePosition) {
    return;
  }

  part.position.x += pose.x || 0;
  part.position.y += pose.y || 0;
  part.position.z += pose.z || 0;
  part.rotation.x += pose.rx || 0;
  part.rotation.y += pose.ry || 0;
  part.rotation.z += pose.rz || 0;
  part.scale.x *= pose.sx || 1;
  part.scale.y *= pose.sy || 1;
  part.scale.z *= pose.sz || 1;
}

function createUnitVisual(type, team, translucent = false) {
  const spec = UNIT_CATALOG[type];
  const teamColor = team === "player" ? 0x57cbff : 0xef7a63;
  const clothColor = team === "player" ? 0x25506c : 0x6f342b;
  const skinMaterial = createBodyMaterial(0xf0c58c);
  const teamMaterial = createBodyMaterial(teamColor);
  const clothMaterial = createBodyMaterial(clothColor);
  const accentMaterial = createBodyMaterial(spec.accent);
  const metalMaterial = createBodyMaterial(0xa0a6ab);
  const leatherMaterial = createBodyMaterial(0x6d563e);
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: team === "player" ? 0x68cfff : 0xef7a63,
    transparent: true,
    opacity: translucent ? 0.18 : 0.48,
  });

  const allMaterials = [
    skinMaterial,
    teamMaterial,
    clothMaterial,
    accentMaterial,
    metalMaterial,
    leatherMaterial,
  ];

  if (translucent) {
    allMaterials.forEach((material) => {
      material.transparent = true;
      material.opacity = 0.42;
      material.depthWrite = false;
    });
  }

  const group = new THREE.Group();
  const model = new THREE.Group();
  const parts = { model };
  group.add(model);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(spec.radius + 0.32, 0.08, 10, 36),
    ringMaterial
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.07;
  ring.userData.ignorePick = true;
  group.add(ring);

  const cooldown = createCooldownArc(spec.radius + 0.58);
  cooldown.base.userData.ignorePick = true;
  cooldown.progress.userData.ignorePick = true;
  group.add(cooldown.base, cooldown.progress);

  const attackFx = createAttackFx(type, spec, team);
  attackFx.group.userData.ignorePick = true;
  attackFx.group.traverse((child) => captureBaseTransform(child));
  group.add(attackFx.group);

  const healthBar = createHealthBar(team);
  group.add(healthBar.group);

  const darkMaterial = createBodyMaterial(team === "player" ? 0x132a38 : 0x321c17);
  const trimMaterial = createBodyMaterial(team === "player" ? 0xdbeeff : 0xffd4c6);
  const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0x111417 });
  allMaterials.push(darkMaterial, trimMaterial);

  if (translucent) {
    [darkMaterial, trimMaterial, eyeMaterial].forEach((material) => {
      material.transparent = true;
      material.opacity = 0.42;
      material.depthWrite = false;
    });
  }

  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.38, 0.72), clothMaterial);
  pelvis.position.set(0, 1.08, 0);

  const legLeft = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.78, 4, 8), darkMaterial);
  legLeft.position.set(-0.32, 0.64, 0.04);
  const legRight = legLeft.clone();
  legRight.position.x = 0.32;

  const bootLeft = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.58), leatherMaterial);
  bootLeft.position.set(-0.32, 0.13, 0.14);
  const bootRight = bootLeft.clone();
  bootRight.position.x = 0.32;

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 1.18, 5, 12), teamMaterial);
  torso.position.set(0, 2.03, 0);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.72, 0.34), clothMaterial);
  chest.position.set(0, 2.18, 0.42);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.16, 0.84), leatherMaterial);
  belt.position.set(0, 1.43, 0.02);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.22, 8), skinMaterial);
  neck.position.set(0, 2.86, 0);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 14, 14), skinMaterial);
  head.position.set(0, 3.24, 0.08);
  head.scale.set(0.94, 1.06, 0.92);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), darkMaterial);
  hair.position.set(0, 3.42, -0.03);
  hair.scale.set(1, 0.42, 0.82);

  const eyeLeft = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.025), eyeMaterial);
  eyeLeft.position.set(-0.16, 3.27, 0.5);
  const eyeRight = eyeLeft.clone();
  eyeRight.position.x = 0.16;

  const shoulderLeft = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), accentMaterial);
  shoulderLeft.position.set(-0.78, 2.42, 0.1);
  shoulderLeft.scale.set(1.2, 0.72, 1);
  const shoulderRight = shoulderLeft.clone();
  shoulderRight.position.x = 0.78;

  const armLeft = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.76, 4, 8), skinMaterial);
  armLeft.position.set(-0.92, 1.9, 0.18);
  armLeft.rotation.z = -0.22;
  const armRight = armLeft.clone();
  armRight.position.x = 0.92;
  armRight.rotation.z = 0.22;

  const gauntletLeft = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.28), leatherMaterial);
  gauntletLeft.position.set(-0.94, 1.45, 0.28);
  const gauntletRight = gauntletLeft.clone();
  gauntletRight.position.x = 0.94;

  const backPlate = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.18, 0.16), accentMaterial);
  backPlate.position.set(0, 2, -0.52);

  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 0.08), clothMaterial);
  cape.position.set(0, 1.82, -0.68);
  cape.rotation.x = 0.16;

  Object.assign(parts, {
    pelvis,
    legLeft,
    legRight,
    bootLeft,
    bootRight,
    torso,
    chest,
    belt,
    neck,
    head,
    hair,
    shoulderLeft,
    shoulderRight,
    armLeft,
    armRight,
    gauntletLeft,
    gauntletRight,
    backPlate,
    cape,
  });

  model.add(
    pelvis,
    legLeft,
    legRight,
    bootLeft,
    bootRight,
    torso,
    chest,
    belt,
    neck,
    head,
    hair,
    eyeLeft,
    eyeRight,
    shoulderLeft,
    shoulderRight,
    armLeft,
    armRight,
    gauntletLeft,
    gauntletRight,
    backPlate,
    cape
  );

  if (type === "militia") {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.55), metalMaterial);
    blade.position.set(0.94, 1.92, 1.02);
    blade.rotation.x = -0.22;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.11, 0.11), accentMaterial);
    guard.position.set(0.94, 1.86, 0.34);
    const buckler = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 18), accentMaterial);
    buckler.position.set(-0.82, 1.95, 0.44);
    buckler.rotation.x = Math.PI / 2;
    parts.weapon = blade;
    parts.guard = guard;
    parts.offhand = buckler;
    model.add(blade, guard, buckler);
  }

  if (type === "spearman") {
    const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 4.8, 8), leatherMaterial);
    spear.position.set(0.82, 2, 1.28);
    spear.rotation.x = Math.PI / 2;
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.12), leatherMaterial);
    grip.position.set(0.5, 1.9, 0.82);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.54, 8), metalMaterial);
    tip.position.set(0.82, 2, 3.8);
    tip.rotation.x = Math.PI / 2;
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.5, 0.14), accentMaterial);
    crest.position.set(0, 3.82, -0.02);
    parts.weapon = spear;
    parts.guard = grip;
    parts.weaponTip = tip;
    parts.crest = crest;
    model.add(spear, grip, tip, crest);
  }

  if (type === "archer") {
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.72, 10), accentMaterial);
    hood.position.set(0, 3.55, -0.02);
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.04, 8, 28, Math.PI * 1.28), leatherMaterial);
    bow.position.set(0.95, 2.02, 0.72);
    bow.rotation.set(0.2, 0.08, -0.52);
    const string = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.5, 0.025), trimMaterial);
    string.position.set(0.95, 2.02, 0.72);
    const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 1, 8), leatherMaterial);
    quiver.position.set(-0.42, 2.04, -0.7);
    quiver.rotation.z = -0.45;
    parts.crest = hood;
    parts.weapon = bow;
    parts.bowString = string;
    parts.quiver = quiver;
    model.add(hood, bow, string, quiver);
  }

  if (type === "knight") {
    const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.72, 10), metalMaterial);
    helm.position.set(0, 3.38, 0.04);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.08), darkMaterial);
    visor.position.set(0, 3.28, 0.48);
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.62, 0.78), accentMaterial);
    crest.position.set(0, 3.92, -0.06);
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.18, 24), accentMaterial);
    shield.position.set(-0.98, 2.04, 0.45);
    shield.scale.set(0.88, 1.18, 1);
    shield.rotation.x = Math.PI / 2;
    const sword = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 2.05), metalMaterial);
    sword.position.set(0.96, 1.95, 1.12);
    sword.rotation.x = -0.16;
    parts.helm = helm;
    parts.visor = visor;
    parts.crest = crest;
    parts.offhand = shield;
    parts.weapon = sword;
    model.add(helm, visor, crest, shield, sword);
  }

  const silhouette = {
    militia: { x: 0.98, y: 1, z: 0.98 },
    spearman: { x: 0.94, y: 1.08, z: 0.94 },
    archer: { x: 0.88, y: 0.98, z: 0.88 },
    knight: { x: 1.12, y: 1.08, z: 1.08 },
  }[type];
  model.scale.set(silhouette.x, silhouette.y, silhouette.z);

  Object.values(parts).forEach((part) => captureBaseTransform(part));

  group.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.userData.isUnitPiece = !child.userData.ignorePick;
    }
  });

  return {
    group,
    ring,
    cooldownBase: cooldown.base,
    cooldownProgress: cooldown.progress,
    cooldownProgressMaterial: cooldown.progressMaterial,
    cooldownInnerRadius: cooldown.innerRadius,
    cooldownOuterRadius: cooldown.outerRadius,
    cooldownShownSegments: cooldown.shownSegments,
    healthBar: healthBar.group,
    healthFill: healthBar.fill,
    healthFillMaterial: healthBar.fillMaterial,
    attackFx: attackFx.group,
    attackFxMaterials: attackFx.materials,
    parts,
    materials: allMaterials,
  };
}

function createUnit(type, team, x, z) {
  const spec = UNIT_CATALOG[type];
  const visual = createUnitVisual(type, team, false);
  visual.group.position.set(x, 0, z);
  visual.group.userData.unitId = state.nextUnitId;
  three.unitGroup.add(visual.group);

  return {
    id: state.nextUnitId++,
    type,
    team,
    x,
    z,
    vx: 0,
    vz: 0,
    hp: spec.hp,
    maxHp: spec.hp,
    cooldown: Math.random() * spec.cooldown * 0.4,
    dead: false,
    deathTimer: 0.85,
    attackFlash: 0,
    hitFlash: 0,
    hitDirX: 0,
    hitDirZ: 0,
    bodyTilt: 0,
    displayRotation: team === "player" ? Math.PI / 2 : -Math.PI / 2,
    bobOffset: Math.random() * Math.PI * 2,
    mesh: visual.group,
    ring: visual.ring,
    cooldownBase: visual.cooldownBase,
    cooldownProgress: visual.cooldownProgress,
    cooldownProgressMaterial: visual.cooldownProgressMaterial,
    cooldownInnerRadius: visual.cooldownInnerRadius,
    cooldownOuterRadius: visual.cooldownOuterRadius,
    cooldownShownSegments: visual.cooldownShownSegments,
    healthBar: visual.healthBar,
    healthFill: visual.healthFill,
    healthFillMaterial: visual.healthFillMaterial,
    attackFx: visual.attackFx,
    attackFxMaterials: visual.attackFxMaterials,
    attackSide: team === "player" ? 1 : -1,
    parts: visual.parts,
    materials: visual.materials,
  };
}

function removeUnitVisual(unit) {
  if (unit.mesh?.parent) {
    unit.mesh.parent.remove(unit.mesh);
  }
}

function syncGhostModel() {
  if (three.selectionGhost?.parent) {
    three.worldGroup.remove(three.selectionGhost);
  }

  const ghost = createUnitVisual(state.selectedUnitType, "player", true);
  ghost.group.visible = false;
  three.selectionGhost = ghost.group;
  three.worldGroup.add(three.selectionGhost);
}

function renderRoster() {
  dom.roster.innerHTML = "";

  Object.entries(UNIT_CATALOG).forEach(([key, unit], index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `unit-card ${state.selectedUnitType === key ? "selected" : ""}`;
    card.title = unit.description;
    card.innerHTML = `
      <span class="badge">${index + 1}</span>
      <strong>${unit.name}</strong>
      <span>${unit.cost} poin</span>
    `;
    card.addEventListener("click", () => {
      state.selectedUnitType = key;
      renderRoster();
      syncGhostModel();
    });
    dom.roster.appendChild(card);
  });
}

function renderBattleFeed() {
  dom.battleFeed.innerHTML = state.battleLog
    .map(
      (entry) =>
        `<div class="feed-line ${entry.important ? "important" : ""}">${entry.message}</div>`
    )
    .join("");
}

function renderScenarios() {
  dom.scenarioDetails.innerHTML = "";

  SCENARIOS.forEach((entry, index) => {
    const card = document.createElement("button");
    const locked = index > state.unlockedScenario;
    card.type = "button";
    card.disabled = locked;
    card.className = `scenario-box ${locked ? "locked" : ""} ${
      index === state.scenarioIndex ? "active" : ""
    }`;
    card.innerHTML = `
      <strong>${entry.name}</strong>
      <p>${entry.threat} / ${entry.budget}</p>
    `;
    card.addEventListener("click", () => {
      state.scenarioIndex = index;
      resetScenario(false);
    });
    dom.scenarioDetails.appendChild(card);
  });
}

function buildIntel() {
  const activeScenario = scenario();
  const enemyCounts = {};

  activeScenario.enemyPreset.forEach((entry) => {
    enemyCounts[entry.type] = (enemyCounts[entry.type] || 0) + 1;
  });

  const intel = [
    `${activeScenario.enemyPreset.length} unit musuh siap tempur di sisi kanan.`,
    `Budget skenario ini ${activeScenario.budget} poin.`,
    `Formasi lawan: ${Object.entries(enemyCounts)
      .map(([type, count]) => `${count} ${UNIT_CATALOG[type].name}`)
      .join(", ")}.`,
    "Knight kuat untuk flank, spearman bagus menahan charge, archer butuh perlindungan.",
  ];

  dom.intelList.innerHTML = intel.map((line) => `<li>${line}</li>`).join("");
}

function updateSummaryUI() {
  const activeScenario = scenario();
  dom.scenarioName.textContent = activeScenario.name;
  dom.budgetLabel.textContent = `${state.budgetRemaining}`;
  dom.battleStateLabel.textContent =
    state.phase === "deployment"
      ? "Deployment"
      : state.phase === "battle"
        ? "Battle"
        : state.winner === "player"
          ? "Victory"
          : state.winner === "draw"
            ? "Draw"
            : "Defeat";
  dom.winCondition.textContent = activeScenario.objective;
}

function updateAliveLabels() {
  const playerAlive = state.units.filter((unit) => unit.team === "player" && !unit.dead).length;
  const enemyAlive = state.units.filter((unit) => unit.team === "enemy" && !unit.dead).length;
  dom.playerAliveLabel.textContent = `${playerAlive}`;
  dom.enemyAliveLabel.textContent = `${enemyAlive}`;
  updateControlHud();
}

function updateControlHud() {
  const controlledUnit = getControlledUnit();

  if (dom.controlledUnitLabel) {
    dom.controlledUnitLabel.textContent = controlledUnit
      ? UNIT_CATALOG[controlledUnit.type].name
      : "-";
  }

  if (dom.cameraModeLabel) {
    dom.cameraModeLabel.textContent =
      state.phase === "battle" ? "Mouse Follow" : "Deploy View";
  }

  if (dom.toggleCameraBtn) {
    dom.toggleCameraBtn.textContent = "Reset Camera";
  }

  if (dom.attackBtn) {
    const canAttack = state.phase === "battle" && Boolean(controlledUnit);
    const cooldownRemaining = controlledUnit
      ? Math.max(0, controlledUnit.cooldown)
      : 0;
    dom.attackBtn.disabled = !canAttack;
    dom.attackBtn.classList.toggle("active", state.input.attack);
    dom.attackBtn.classList.toggle("cooling", canAttack && cooldownRemaining > 0);
    dom.attackBtn.title =
      canAttack && cooldownRemaining > 0
        ? `Cooldown ${cooldownRemaining.toFixed(1)}s`
        : "Serang manual";
  }

  if (dom.viewport) {
    dom.viewport.classList.toggle("battle-aim", state.phase === "battle");
    dom.viewport.classList.toggle("pointer-locked", state.input.pointerLocked);
    applyAimShapeClass();
  }
}

function clearRuntimeEntities() {
  state.units.forEach(removeUnitVisual);
  state.projectiles.forEach((projectile) => projectile.mesh.parent?.remove(projectile.mesh));
  state.sparks.forEach((spark) => spark.mesh.parent?.remove(spark.mesh));
  state.units = [];
  state.projectiles = [];
  state.sparks = [];
}

function deployEnemyPreset(randomize = false) {
  const activeScenario = scenario();
  const preset = activeScenario.enemyPreset.map((entry) => ({ ...entry }));

  if (randomize) {
    preset.forEach((entry) => {
      entry.x = clamp(entry.x + (Math.random() - 0.5) * 0.04, WORLD.enemyStart, 0.96);
      entry.z = clamp(entry.z + (Math.random() - 0.5) * 0.08, 0.14, 0.86);
    });
  }

  preset.forEach((entry) => {
    state.units.push(createUnit(entry.type, "enemy", worldX(entry.x), worldZ(entry.z)));
  });
}

function resetCameraToDeployment() {
  applyDeploymentCamera();
}

function resetScenario(randomizeEnemy) {
  exitBattlePointerLock();
  state.phase = "deployment";
  state.winner = null;
  state.controlledUnitId = null;
  state.cameraMode = "deployment";
  state.cameraOrbit.yaw = Math.PI / 2;
  state.cameraOrbit.pitch = CAMERA_TUNING.defaultPitch;
  state.input.up = false;
  state.input.down = false;
  state.input.left = false;
  state.input.right = false;
  state.input.sprint = false;
  state.input.attack = false;
  state.input.attackQueued = false;
  state.input.attackPointerHandled = false;
  state.input.pointerLocked = false;
  state.budgetRemaining = scenario().budget;
  clearRuntimeEntities();
  deployEnemyPreset(randomizeEnemy);
  resetCameraToDeployment();
  updateSummaryUI();
  renderRoster();
  renderScenarios();
  buildIntel();
  updateAliveLabels();
  setOverlay(
    "3D Battlefield Ready",
    scenario().name,
    "Deploy di zona biru, lalu mulai.",
    "Masuk Arena"
  );
  pushFeed(`Skenario ${scenario().name} dimuat di mode 3D.`, true);
}

function clearPlayerUnits() {
  const survivors = [];

  state.units.forEach((unit) => {
    if (unit.team === "player") {
      removeUnitVisual(unit);
      return;
    }
    survivors.push(unit);
  });

  state.units = survivors;
  state.controlledUnitId = null;
  state.projectiles.forEach((projectile) => projectile.mesh.parent?.remove(projectile.mesh));
  state.projectiles = [];
  state.budgetRemaining = scenario().budget;
  updateSummaryUI();
  updateAliveLabels();
}

function addPlayerUnitAt(x, z) {
  if (state.phase !== "deployment") {
    return;
  }

  const spec = UNIT_CATALOG[state.selectedUnitType];
  const limitX = worldX(WORLD.deploymentLimit);
  const clampedX = clamp(x, -WORLD.width / 2 + WORLD.padding, limitX - spec.radius * 0.4);
  const clampedZ = clamp(z, -WORLD.depth / 2 + WORLD.padding, WORLD.depth / 2 - WORLD.padding);

  if (state.budgetRemaining < spec.cost) {
    pushFeed(`Budget tidak cukup untuk ${spec.name}.`);
    return;
  }

  const overlap = state.units.some(
    (unit) =>
      unit.team === "player" &&
      distance2D(unit, { x: clampedX, z: clampedZ }) <
        UNIT_CATALOG[unit.type].radius + spec.radius + 0.8
  );

  if (overlap) {
    pushFeed("Posisi terlalu rapat. Geser sedikit formasi.");
    return;
  }

  const unit = createUnit(state.selectedUnitType, "player", clampedX, clampedZ);
  state.units.push(unit);
  if (!state.controlledUnitId) {
    assignControlledUnit(unit);
  }
  state.budgetRemaining -= spec.cost;
  updateSummaryUI();
  updateAliveLabels();
}

function removePlayerUnit(unit) {
  state.units = state.units.filter((entry) => entry.id !== unit.id);
  state.budgetRemaining += UNIT_CATALOG[unit.type].cost;
  removeUnitVisual(unit);
  if (state.controlledUnitId === unit.id) {
    state.controlledUnitId = null;
  }
  updateSummaryUI();
  updateAliveLabels();
}

function startBattle() {
  if (state.phase !== "deployment") {
    return;
  }

  const hasPlayerUnits = state.units.some((unit) => unit.team === "player");
  if (!hasPlayerUnits) {
    pushFeed("Kamu belum menaruh pasukan apa pun.", true);
    return;
  }

  assignControlledUnit(getControlledUnit() || state.units.find((unit) => unit.team === "player"), false);
  const controlledUnit = getControlledUnit();
  if (controlledUnit) {
    controlledUnit.cooldown = 0;
    syncCameraOrbitToUnit(controlledUnit, true);
  }
  state.cameraMode = "thirdPerson";
  state.phase = "battle";
  state.winner = null;
  hideOverlay();
  updateSummaryUI();
  updateControlHud();
  updateThirdPersonCamera(false);
  pushFeed("Pertempuran 3D dimulai!", true);
  pushFeed("Klik arena untuk mouse-look, arahkan dot ke target, lalu tekan Serang manual.", true);
}

function spawnProjectile(attacker, target, spec) {
  const mesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.1, 0.7, 4, 8),
    new THREE.MeshStandardMaterial({
      color: attacker.team === "player" ? 0xb7eeff : 0xffc2b5,
      emissive: attacker.team === "player" ? 0x234e5e : 0x5b2f2a,
      roughness: 0.4,
      metalness: 0.1,
    })
  );
  mesh.castShadow = true;
  three.projectileGroup.add(mesh);

  state.projectiles.push({
    mesh,
    team: attacker.team,
    targetId: target.id,
    ownerId: attacker.id,
    startX: attacker.x,
    startZ: attacker.z,
    endX: target.x,
    endZ: target.z,
    lastX: attacker.x,
    lastZ: attacker.z,
    progress: 0,
    duration: Math.max(0.25, distance2D(attacker, target) / spec.projectileSpeed),
    damage: spec.damage,
    arc: 4 + Math.random() * 2,
  });
}

function spawnAimedProjectile(attacker, spec, heading) {
  const distance = Math.min((spec.range || 18) + MANUAL_AIM_TUNING.rangedRangeBonus, 42);
  const target = {
    x: attacker.x + Math.sin(heading) * distance,
    z: attacker.z + Math.cos(heading) * distance,
  };
  const mesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.1, 0.7, 4, 8),
    new THREE.MeshStandardMaterial({
      color: attacker.team === "player" ? 0xb7eeff : 0xffc2b5,
      emissive: attacker.team === "player" ? 0x234e5e : 0x5b2f2a,
      roughness: 0.4,
      metalness: 0.1,
    })
  );
  mesh.castShadow = true;
  three.projectileGroup.add(mesh);

  state.projectiles.push({
    mesh,
    team: attacker.team,
    targetId: null,
    ownerId: attacker.id,
    startX: attacker.x,
    startZ: attacker.z,
    endX: target.x,
    endZ: target.z,
    lastX: attacker.x,
    lastZ: attacker.z,
    progress: 0,
    duration: Math.max(0.25, distance / (spec.projectileSpeed || 36)),
    damage: spec.damage,
    arc: 2.6,
  });
}

function spawnSpark(x, z, color) {
  for (let i = 0; i < 7; i += 1) {
    const mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.12 + Math.random() * 0.12, 0),
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.3,
        roughness: 0.7,
      })
    );
    three.sparkGroup.add(mesh);
    state.sparks.push({
      mesh,
      x,
      y: 1 + Math.random() * 1.4,
      z,
      vx: (Math.random() - 0.5) * 4,
      vy: 2 + Math.random() * 3,
      vz: (Math.random() - 0.5) * 4,
      life: 0.35 + Math.random() * 0.25,
      maxLife: 0.65,
    });
  }
}

function findNearestEnemy(unit, enemies) {
  let nearest = null;
  let nearestDistance = Infinity;

  enemies.forEach((enemy) => {
    if (enemy.dead) {
      return;
    }
    const currentDistance = distance2D(unit, enemy);
    if (currentDistance < nearestDistance) {
      nearestDistance = currentDistance;
      nearest = enemy;
    }
  });

  return nearest;
}

function getManualAttackRange(spec, enemySpec) {
  if (spec.attackType === "ranged") {
    return spec.range + MANUAL_AIM_TUNING.rangedRangeBonus + enemySpec.radius;
  }

  return spec.range + enemySpec.radius + MANUAL_AIM_TUNING.meleeRangeBonus;
}

function findUnitByMesh(object) {
  let parentGroup = object;
  while (parentGroup && !parentGroup.userData.unitId) {
    parentGroup = parentGroup.parent;
  }

  const unitId = parentGroup?.userData.unitId;
  return state.units.find((unit) => unit.id === unitId) || null;
}

function getCrosshairMeshTarget(unit, enemies, spec, origin, direction) {
  three.raycaster.ray.origin.copy(origin);
  three.raycaster.ray.direction.copy(direction);
  three.raycaster.near = 0;
  three.raycaster.far = CAMERA_TUNING.lookDistance + spec.range + MANUAL_AIM_TUNING.rangedRangeBonus + 20;

  const intersections = three.raycaster.intersectObjects(three.unitGroup.children, true);
  for (const intersection of intersections) {
    if (!intersection.object.userData.isUnitPiece) {
      continue;
    }

    const target = findUnitByMesh(intersection.object);
    if (!target || target.team === unit.team || target.dead) {
      continue;
    }

    const enemySpec = UNIT_CATALOG[target.type];
    if (distance2D(unit, target) <= getManualAttackRange(spec, enemySpec)) {
      return target;
    }
  }

  return null;
}

function findManualAimEnemy(unit, enemies, spec) {
  if (!three.camera) {
    return null;
  }

  const origin = three.camera.position.clone();
  const direction = getAimVector();
  const meshTarget = getCrosshairMeshTarget(unit, enemies, spec, origin, direction);
  if (meshTarget) {
    return meshTarget;
  }

  const effectiveRangePadding =
    spec.attackType === "ranged"
      ? MANUAL_AIM_TUNING.rangedAimPadding
      : MANUAL_AIM_TUNING.meleeAimPadding;
  let bestTarget = null;
  let bestScore = Infinity;

  enemies.forEach((enemy) => {
    if (enemy.dead) {
      return;
    }

    const enemySpec = UNIT_CATALOG[enemy.type];
    const unitDistance = distance2D(unit, enemy);
    const effectiveRange = getManualAttackRange(spec, enemySpec);
    if (unitDistance > effectiveRange) {
      return;
    }

    let bestRayDistance = Infinity;
    let bestAlongRay = 0;

    MANUAL_AIM_TUNING.rayHeightSamples.forEach((height) => {
      const targetCenter = new THREE.Vector3(enemy.x, height, enemy.z);
      const toTarget = targetCenter.sub(origin);
      const alongRay = toTarget.dot(direction);
      if (alongRay <= 0) {
        return;
      }

      const closestPoint = origin.clone().addScaledVector(direction, alongRay);
      const rayDistance = closestPoint.distanceTo(targetCenter);
      if (rayDistance < bestRayDistance) {
        bestRayDistance = rayDistance;
        bestAlongRay = alongRay;
      }
    });

    const alongRay = bestAlongRay;
    if (
      alongRay <= 0 ||
      alongRay > CAMERA_TUNING.lookDistance + spec.range + MANUAL_AIM_TUNING.rangedRangeBonus + 12
    ) {
      return;
    }

    const aimRadius = enemySpec.radius + effectiveRangePadding;
    if (bestRayDistance > aimRadius) {
      return;
    }

    const score = bestRayDistance + unitDistance * 0.012;
    if (score < bestScore) {
      bestScore = score;
      bestTarget = enemy;
    }
  });

  return bestTarget;
}

function getUnitHeading(unit) {
  const velocity = Math.hypot(unit.vx, unit.vz);
  return velocity > 0.15 ? Math.atan2(unit.vx, unit.vz) : unit.displayRotation;
}

function getCameraForward() {
  return {
    x: Math.sin(state.cameraOrbit.yaw),
    z: Math.cos(state.cameraOrbit.yaw),
  };
}

function getAimVector() {
  const horizontal = Math.cos(state.cameraOrbit.pitch);
  return new THREE.Vector3(
    Math.sin(state.cameraOrbit.yaw) * horizontal,
    Math.sin(state.cameraOrbit.pitch),
    Math.cos(state.cameraOrbit.yaw) * horizontal
  ).normalize();
}

function getAimHeading() {
  const aim = getAimVector();
  return Math.atan2(aim.x, aim.z);
}

function syncCameraOrbitToUnit(unit, resetPitch = false) {
  if (!unit) {
    return;
  }

  state.cameraOrbit.yaw = getUnitHeading(unit);
  if (resetPitch) {
    state.cameraOrbit.pitch = CAMERA_TUNING.defaultPitch;
  }
}

function rotateBattleCamera(dx, dy) {
  const sensitivity = state.settings.mouseSensitivity;
  state.cameraOrbit.yaw -= dx * CAMERA_TUNING.mouseYawSensitivity * sensitivity;
  state.cameraOrbit.pitch = clamp(
    state.cameraOrbit.pitch - dy * CAMERA_TUNING.mousePitchSensitivity * sensitivity,
    CAMERA_TUNING.minPitch,
    CAMERA_TUNING.maxPitch
  );
}

function lookBattleCamera(dx, dy) {
  const sensitivity = state.settings.mouseSensitivity;
  state.cameraOrbit.yaw -= dx * CAMERA_TUNING.pointerYawSensitivity * sensitivity;
  state.cameraOrbit.pitch = clamp(
    state.cameraOrbit.pitch - dy * CAMERA_TUNING.pointerPitchSensitivity * sensitivity,
    CAMERA_TUNING.minPitch,
    CAMERA_TUNING.maxPitch
  );
}

function startAttackAnimation(unit, spec) {
  unit.cooldown = spec.cooldown;
  unit.attackFlash = 1;
  unit.attackSide = (unit.attackSide || 1) * -1;
}

function applyDamage(target, amount, source, sparkColor) {
  if (!target || target.dead || amount <= 0) {
    return;
  }

  target.hp -= amount;
  target.hitFlash = 1;

  if (source) {
    const dx = target.x - source.x;
    const dz = target.z - source.z;
    const length = Math.hypot(dx, dz) || 1;
    target.hitDirX = dx / length;
    target.hitDirZ = dz / length;
  }

  spawnSpark(target.x, target.z, sparkColor || 0xff4a3d);
}

function executeAttack(unit, target, spec, sparkColor) {
  const dx = target.x - unit.x;
  const dz = target.z - unit.z;
  const angle = Math.atan2(dx, dz);

  unit.displayRotation = angle;
  startAttackAnimation(unit, spec);

  if (spec.attackType === "ranged") {
    spawnProjectile(unit, target, spec);
    return;
  }

  const velocity = Math.hypot(unit.vx, unit.vz);
  const damageScale = unit.type === "knight" ? 1 + velocity / 12 : 1;
  applyDamage(target, spec.damage * damageScale, unit, sparkColor);
  target.vx += Math.sin(angle) * (spec.knockback || 1.8);
  target.vz += Math.cos(angle) * (spec.knockback || 1.8);
}

function executeManualMiss(unit, spec) {
  const heading = getAimHeading();
  unit.displayRotation = heading;
  startAttackAnimation(unit, spec);

  if (spec.attackType === "ranged") {
    spawnAimedProjectile(unit, spec, heading);
  }
}

function resolveControlledUnit(unit, enemies, dt) {
  const spec = UNIT_CATALOG[unit.type];
  const forwardInput = Number(state.input.up) - Number(state.input.down);
  const sideInput = Number(state.input.left) - Number(state.input.right);
  const inputLength = Math.hypot(forwardInput, sideInput);
  const wantsAttack = state.input.attackQueued;

  unit.cooldown -= dt;
  unit.attackFlash = Math.max(0, unit.attackFlash - dt * ATTACK_ANIMATION_TUNING.flashDecay);

  if (inputLength > 0) {
    const forward = getCameraForward();
    const forwardX = forward.x;
    const forwardZ = forward.z;
    const rightX = Math.cos(state.cameraOrbit.yaw);
    const rightZ = -Math.sin(state.cameraOrbit.yaw);
    const moveX = (forwardX * forwardInput + rightX * sideInput) / inputLength;
    const moveZ = (forwardZ * forwardInput + rightZ * sideInput) / inputLength;
    const targetSpeed = spec.speed * (state.input.sprint ? CONTROL_TUNING.sprintMultiplier : 1);
    const blend = Math.min(1, CONTROL_TUNING.acceleration * dt);
    unit.vx = lerp(unit.vx, moveX * targetSpeed, blend);
    unit.vz = lerp(unit.vz, moveZ * targetSpeed, blend);
  } else {
    unit.vx *= CONTROL_TUNING.braking;
    unit.vz *= CONTROL_TUNING.braking;
  }

  if (!wantsAttack) {
    return;
  }

  if (unit.cooldown <= 0) {
    const target = findManualAimEnemy(unit, enemies, spec);
    state.input.attack = false;
    state.input.attackQueued = false;
    if (target) {
      executeAttack(unit, target, spec, 0x7de1ff);
    } else {
      executeManualMiss(unit, spec);
    }
  }
}

function resolveUnitAI(dt) {
  const livingUnits = state.units.filter((unit) => !unit.dead);
  const players = livingUnits.filter((unit) => unit.team === "player");
  const enemies = livingUnits.filter((unit) => unit.team === "enemy");

  livingUnits.forEach((unit) => {
    const spec = UNIT_CATALOG[unit.type];
    const opponents = unit.team === "player" ? enemies : players;

    if (isControlledUnit(unit)) {
      resolveControlledUnit(unit, enemies, dt);
      return;
    }

    const target = findNearestEnemy(unit, opponents);
    unit.cooldown -= dt;
    unit.attackFlash = Math.max(0, unit.attackFlash - dt * ATTACK_ANIMATION_TUNING.flashDecay);

    if (!target) {
      unit.vx *= MOVEMENT_TUNING.idleDamping;
      unit.vz *= MOVEMENT_TUNING.idleDamping;
      return;
    }

    const dx = target.x - unit.x;
    const dz = target.z - unit.z;
    const angle = Math.atan2(dx, dz);
    const distance = distance2D(unit, target);
    const effectiveRange = spec.range + UNIT_CATALOG[target.type].radius * 0.8;
    const speedBonus =
      unit.type === "knight" && distance > MOVEMENT_TUNING.knightChargeDistance
        ? 1 + (spec.chargeBonus || 0)
        : 1;
    const desiredSpeed = spec.speed * speedBonus;
    unit.displayRotation = lerp(unit.displayRotation, angle, 0.16);

    if (distance > effectiveRange * 0.92) {
      unit.vx += Math.sin(angle) * desiredSpeed * dt;
      unit.vz += Math.cos(angle) * desiredSpeed * dt;
    } else {
      unit.vx *= MOVEMENT_TUNING.combatDamping;
      unit.vz *= MOVEMENT_TUNING.combatDamping;
    }

    const velocity = Math.hypot(unit.vx, unit.vz);
    if (velocity > desiredSpeed) {
      unit.vx = (unit.vx / velocity) * desiredSpeed;
      unit.vz = (unit.vz / velocity) * desiredSpeed;
    }

    if (distance <= effectiveRange && unit.cooldown <= 0) {
      startAttackAnimation(unit, spec);

      if (spec.attackType === "ranged") {
        spawnProjectile(unit, target, spec);
      } else {
        const damageScale = unit.type === "knight" ? 1 + velocity / 12 : 1;
        applyDamage(
          target,
          spec.damage * damageScale,
          unit,
          unit.team === "player" ? 0x7de1ff : 0xff9c8a
        );
        target.vx += Math.sin(angle) * (spec.knockback || 1.8);
        target.vz += Math.cos(angle) * (spec.knockback || 1.8);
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

      const minDistance =
        UNIT_CATALOG[a.type].radius + UNIT_CATALOG[b.type].radius + MOVEMENT_TUNING.collisionGap;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const actualDistance = Math.hypot(dx, dz) || 0.0001;
      if (actualDistance >= minDistance) {
        continue;
      }

      const overlap = (minDistance - actualDistance) * 0.5;
      const nx = dx / actualDistance;
      const nz = dz / actualDistance;
      a.x -= nx * overlap;
      a.z -= nz * overlap;
      b.x += nx * overlap;
      b.z += nz * overlap;
    }
  }
}

function resolveMovement(dt) {
  state.units.forEach((unit) => {
    unit.hitFlash = Math.max(0, unit.hitFlash - dt * HIT_REACTION_TUNING.flashDecay);

    if (unit.dead) {
      unit.deathTimer -= dt;
      return;
    }

    unit.x += unit.vx * dt;
    unit.z += unit.vz * dt;
    unit.vx *= MOVEMENT_TUNING.travelDamping;
    unit.vz *= MOVEMENT_TUNING.travelDamping;
    unit.x = clamp(unit.x, -WORLD.width / 2 + WORLD.padding, WORLD.width / 2 - WORLD.padding);
    unit.z = clamp(unit.z, -WORLD.depth / 2 + WORLD.padding, WORLD.depth / 2 - WORLD.padding);

    if (unit.hp <= 0 && !unit.dead) {
      unit.dead = true;
      unit.deathTimer = 0.85;
      if (state.controlledUnitId === unit.id) {
        state.controlledUnitId = null;
      }
      spawnSpark(unit.x, unit.z, unit.team === "player" ? 0x8ae5ff : 0xff998b);
      pushFeed(
        unit.team === "player"
          ? `${UNIT_CATALOG[unit.type].name} gugur.`
          : `${UNIT_CATALOG[unit.type].name} musuh tumbang.`
      );
    }
  });

  state.units = state.units.filter((unit) => {
    if (!unit.dead || unit.deathTimer > 0) {
      return true;
    }
    removeUnitVisual(unit);
    return false;
  });
}

function getSegmentPointDistance2D(startX, startZ, endX, endZ, pointX, pointZ) {
  const dx = endX - startX;
  const dz = endZ - startZ;
  const lengthSq = dx * dx + dz * dz;

  if (lengthSq <= 0.0001) {
    return {
      distance: Math.hypot(pointX - startX, pointZ - startZ),
      t: 0,
    };
  }

  const t = clamp(((pointX - startX) * dx + (pointZ - startZ) * dz) / lengthSq, 0, 1);
  const closestX = startX + dx * t;
  const closestZ = startZ + dz * t;
  return {
    distance: Math.hypot(pointX - closestX, pointZ - closestZ),
    t,
  };
}

function findProjectileCollision(projectile, startX, startZ, endX, endZ) {
  let hitTarget = null;
  let bestT = Infinity;

  state.units.forEach((unit) => {
    if (unit.dead || unit.team === projectile.team || unit.id === projectile.ownerId) {
      return;
    }

    const unitSpec = UNIT_CATALOG[unit.type];
    const hitRadius = unitSpec.radius + MANUAL_AIM_TUNING.projectileHitPadding;
    const segmentHit = getSegmentPointDistance2D(startX, startZ, endX, endZ, unit.x, unit.z);
    if (segmentHit.distance > hitRadius || segmentHit.t < 0.04) {
      return;
    }

    if (segmentHit.t < bestT) {
      bestT = segmentHit.t;
      hitTarget = unit;
    }
  });

  return hitTarget;
}

function resolveProjectiles(dt) {
  state.projectiles.forEach((projectile) => {
    const previousX = projectile.lastX ?? projectile.startX;
    const previousZ = projectile.lastZ ?? projectile.startZ;
    projectile.progress += dt / projectile.duration;
    const t = clamp(projectile.progress, 0, 1);
    const x = lerp(projectile.startX, projectile.endX, t);
    const z = lerp(projectile.startZ, projectile.endZ, t);
    const y = 2.4 + Math.sin(t * Math.PI) * projectile.arc;
    projectile.mesh.position.set(x, y, z);

    const direction = new THREE.Vector3(
      projectile.endX - projectile.startX,
      0,
      projectile.endZ - projectile.startZ
    ).normalize();
    projectile.mesh.rotation.x = Math.PI / 2 - Math.sin(t * Math.PI) * 0.35;
    projectile.mesh.rotation.y = Math.atan2(direction.x, direction.z);

    const collisionTarget = findProjectileCollision(projectile, previousX, previousZ, x, z);
    projectile.lastX = x;
    projectile.lastZ = z;

    if (collisionTarget) {
      applyDamage(
        collisionTarget,
        projectile.damage,
        { x: previousX, z: previousZ },
        projectile.team === "player" ? 0xa3f0ff : 0xffb1a3
      );
      collisionTarget.vx += direction.x * 1.9;
      collisionTarget.vz += direction.z * 1.9;
      projectile.done = true;
      return;
    }

    if (projectile.progress < 1) {
      return;
    }

    const target = state.units.find((unit) => unit.id === projectile.targetId && !unit.dead);
    if (target && target.team !== projectile.team) {
      applyDamage(
        target,
        projectile.damage,
        { x: projectile.startX, z: projectile.startZ },
        projectile.team === "player" ? 0xa3f0ff : 0xffb1a3
      );
      target.vx += (projectile.endX - projectile.startX) * 0.02;
      target.vz += (projectile.endZ - projectile.startZ) * 0.02;
    }

    projectile.done = true;
  });

  state.projectiles = state.projectiles.filter((projectile) => {
    if (!projectile.done) {
      return true;
    }
    projectile.mesh.parent?.remove(projectile.mesh);
    return false;
  });
}

function resolveSparks(dt) {
  state.sparks.forEach((spark) => {
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
    spark.z += spark.vz * dt;
    spark.vx *= 0.92;
    spark.vz *= 0.92;
    spark.vy -= 7.8 * dt;
    spark.life -= dt;
    spark.mesh.position.set(spark.x, spark.y, spark.z);
    const alpha = clamp(spark.life / spark.maxLife, 0, 1);
    spark.mesh.scale.setScalar(alpha);
  });

  state.sparks = state.sparks.filter((spark) => {
    if (spark.life > 0) {
      return true;
    }
    spark.mesh.parent?.remove(spark.mesh);
    return false;
  });
}

function checkBattleEnd() {
  if (state.phase !== "battle") {
    return;
  }

  const playerAlive = state.units.some((unit) => unit.team === "player" && !unit.dead);
  const enemyAlive = state.units.some((unit) => unit.team === "enemy" && !unit.dead);

  if (playerAlive && enemyAlive) {
    return;
  }

  state.phase = "result";
  state.winner = playerAlive ? "player" : enemyAlive ? "enemy" : "draw";
  exitBattlePointerLock();
  updateSummaryUI();

  if (state.winner === "player") {
    if (state.scenarioIndex < SCENARIOS.length - 1) {
      state.unlockedScenario = Math.max(state.unlockedScenario, state.scenarioIndex + 1);
    }

    const lastStage = state.scenarioIndex === SCENARIOS.length - 1;
    setOverlay(
      lastStage ? "Campaign Complete" : "Victory",
      lastStage ? "Kerajaan Terselamatkan" : "Formasimu Menang",
      lastStage
        ? "Semua skenario selesai. Kamu bisa main ulang, acak musuh, atau lanjut menyempurnakan formasi."
        : "Kemenangan berhasil diamankan. Kamu bisa lanjut ke skenario berikutnya atau mengulang untuk eksperimen.",
      lastStage ? "Main Lagi" : "Lanjutkan"
    );
    renderScenarios();
    pushFeed("Pasukanmu menang!", true);
  } else if (state.winner === "draw") {
    setOverlay(
      "Draw",
      "Kedua Kubu Tumbang",
      "Pertarungan berakhir imbang. Coba ubah komposisi atau beri ruang lebih baik untuk archer.",
      "Ulangi"
    );
    pushFeed("Pertempuran berakhir imbang.", true);
  } else {
    setOverlay(
      "Defeat",
      "Formasi Runtuh",
      "Musuh masih berdiri. Tambah frontline, atur ulang flank, atau lindungi unit jarak jauhnya lebih lama.",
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
    resolveSparks(dt);
    checkBattleEnd();
  } else {
    resolveSparks(dt);
  }

  updateAliveLabels();
}

function applyDeploymentCamera() {
  if (!three.camera || !three.controls) {
    return;
  }

  const target = new THREE.Vector3(
    CAMERA_TUNING.deploymentTarget.x,
    CAMERA_TUNING.deploymentTarget.y,
    CAMERA_TUNING.deploymentTarget.z
  );
  three.controls.enabled = false;
  three.camera.up.set(0, 1, 0);
  three.camera.position.set(
    CAMERA_TUNING.deploymentPosition.x,
    CAMERA_TUNING.deploymentPosition.y,
    CAMERA_TUNING.deploymentPosition.z
  );
  three.controls.target.copy(target);
  three.camera.lookAt(target);
}

function updateThirdPersonCamera(instant = false) {
  const controlledUnit = getControlledUnit();
  if (!controlledUnit || !three.camera || !three.controls) {
    applyDeploymentCamera();
    return;
  }

  const forward = getCameraForward();
  const forwardX = forward.x;
  const forwardZ = forward.z;
  const rightX = -Math.cos(state.cameraOrbit.yaw);
  const rightZ = Math.sin(state.cameraOrbit.yaw);
  const aim = getAimVector();
  const desiredPosition = new THREE.Vector3(
    controlledUnit.x - forwardX * CAMERA_TUNING.orbitDistance + rightX * CAMERA_TUNING.shoulderOffset,
    CAMERA_TUNING.cameraHeight,
    controlledUnit.z - forwardZ * CAMERA_TUNING.orbitDistance + rightZ * CAMERA_TUNING.shoulderOffset
  );
  const target = new THREE.Vector3(
    desiredPosition.x + aim.x * CAMERA_TUNING.lookDistance,
    desiredPosition.y + aim.y * CAMERA_TUNING.lookDistance,
    desiredPosition.z + aim.z * CAMERA_TUNING.lookDistance
  );

  three.controls.enabled = false;
  three.camera.up.set(0, 1, 0);

  if (instant) {
    three.camera.position.copy(desiredPosition);
    three.controls.target.copy(target);
  } else {
    three.camera.position.lerp(desiredPosition, CAMERA_TUNING.followLerp);
    three.controls.target.lerp(target, CAMERA_TUNING.followLerp);
  }

  three.camera.lookAt(three.controls.target);
}

function updateCameraMode() {
  if (state.phase === "battle") {
    updateThirdPersonCamera(false);
    return;
  }

  applyDeploymentCamera();
}

function setCooldownMeter(unit, progress, visible, time) {
  if (!unit.cooldownBase || !unit.cooldownProgress || !unit.cooldownProgressMaterial) {
    return;
  }

  const clampedProgress = clamp(progress, 0, 1);
  const segmentCount = visible ? Math.round(clampedProgress * COOLDOWN_RING_SEGMENTS) : 0;
  unit.cooldownBase.visible = visible;
  unit.cooldownProgress.visible = visible && segmentCount > 0;

  if (unit.cooldownShownSegments !== segmentCount && segmentCount > 0) {
    unit.cooldownProgress.geometry.dispose();
    unit.cooldownProgress.geometry = new THREE.RingGeometry(
      unit.cooldownInnerRadius,
      unit.cooldownOuterRadius,
      COOLDOWN_RING_SEGMENTS,
      1,
      -Math.PI / 2,
      Math.min(Math.PI * 2, (segmentCount / COOLDOWN_RING_SEGMENTS) * Math.PI * 2)
    );
    unit.cooldownShownSegments = segmentCount;
  }

  if (segmentCount === 0) {
    unit.cooldownShownSegments = 0;
  }

  const ready = clampedProgress >= 0.995;
  unit.cooldownProgressMaterial.color.setHex(ready ? 0x9dffad : 0xffcf64);
  unit.cooldownProgressMaterial.opacity = ready
    ? 0.92 + Math.sin(time * 0.01) * 0.08
    : 0.9;
}

function resetUnitPose(unit) {
  Object.values(unit.parts || {}).forEach((part) => resetPartTransform(part));
  unit.attackFx?.traverse((child) => {
    if (child !== unit.attackFx) {
      resetPartTransform(child);
    }
  });
}

function getAttackMotion(unit, attackProgress, attackPulse) {
  if (unit.dead || unit.attackFlash <= 0) {
    return { lunge: 0, lift: 0, pitch: 0, roll: 0, yaw: 0 };
  }

  const side = unit.attackSide || 1;
  const snap = Math.sin(Math.min(1, attackProgress * 1.35) * Math.PI);
  const recover = Math.sin(Math.min(1, Math.max(0, attackProgress - 0.18) * 1.22) * Math.PI);

  if (unit.type === "spearman") {
    return {
      lunge: 1.05 * snap,
      lift: 0.02,
      pitch: -0.07 * snap,
      roll: side * 0.08 * recover,
      yaw: side * 0.04 * attackPulse,
    };
  }

  if (unit.type === "archer") {
    return {
      lunge: -0.28 * attackPulse,
      lift: 0.03 * attackPulse,
      pitch: 0.12 * attackPulse,
      roll: -side * 0.06 * attackPulse,
      yaw: side * 0.05 * recover,
    };
  }

  if (unit.type === "knight") {
    return {
      lunge: 0.92 * snap,
      lift: 0.1 * snap,
      pitch: -0.2 * snap,
      roll: side * 0.34 * recover,
      yaw: side * 0.12 * attackPulse,
    };
  }

  return {
    lunge: 0.58 * snap,
    lift: 0.05 * snap,
    pitch: -0.1 * snap,
    roll: side * 0.24 * recover,
    yaw: side * 0.08 * attackPulse,
  };
}

function applyUnitPartAnimation(unit, time, velocity, attackProgress, attackPulse) {
  const parts = unit.parts || {};
  const strideAmount = unit.dead ? 0 : Math.min(1, velocity / 5.4);
  const stride = Math.sin(time * 0.014 + unit.bobOffset) * strideAmount;
  const side = unit.attackSide || 1;

  posePart(parts.model, {
    y: unit.dead ? 0 : Math.abs(stride) * 0.035,
    rx: unit.dead ? 0 : Math.abs(stride) * 0.018,
  });
  posePart(parts.legLeft, { rx: stride * 0.34 });
  posePart(parts.legRight, { rx: -stride * 0.34 });
  posePart(parts.bootLeft, { z: stride * 0.08, rx: stride * 0.16 });
  posePart(parts.bootRight, { z: -stride * 0.08, rx: -stride * 0.16 });
  posePart(parts.armLeft, { rx: -stride * 0.18 });
  posePart(parts.armRight, { rx: stride * 0.18 });
  posePart(parts.gauntletLeft, { z: -stride * 0.04 });
  posePart(parts.gauntletRight, { z: stride * 0.04 });
  posePart(parts.cape, { rx: 0.04 + strideAmount * 0.12, y: -Math.abs(stride) * 0.03 });

  if (unit.dead || attackPulse <= 0) {
    return;
  }

  if (unit.type === "spearman") {
    const thrust = Math.sin(Math.min(1, attackProgress * 1.3) * Math.PI);
    const pull = Math.sin(Math.min(1, attackProgress * 0.9) * Math.PI) * 0.28;
    posePart(parts.armRight, { rx: -0.32 * thrust, ry: -0.08, z: 0.38 * thrust - pull });
    posePart(parts.gauntletRight, { z: 0.46 * thrust - pull, y: -0.04 * thrust });
    posePart(parts.armLeft, { rx: -0.18 * thrust, ry: 0.14, z: 0.24 * thrust });
    posePart(parts.weapon, { z: 0.95 * thrust - pull, rx: -0.06 * thrust });
    posePart(parts.weaponTip, { z: 0.95 * thrust - pull, rx: -0.06 * thrust });
    posePart(parts.guard, { z: 0.55 * thrust - pull, rx: -0.08 * thrust });
    return;
  }

  if (unit.type === "archer") {
    const draw = Math.sin(Math.min(1, attackProgress * 1.15) * Math.PI);
    const release = Math.sin(Math.min(1, Math.max(0, attackProgress - 0.32) * 1.7) * Math.PI);
    posePart(parts.armLeft, { rx: -0.16, ry: -0.28 * draw, z: 0.08 * draw });
    posePart(parts.armRight, { rx: -0.18 * draw, ry: 0.34 * draw, z: -0.52 * draw + 0.3 * release });
    posePart(parts.gauntletRight, { z: -0.54 * draw + 0.38 * release, y: 0.04 * draw });
    posePart(parts.weapon, { ry: -0.1 * draw, rz: -0.08 * draw });
    posePart(parts.bowString, { z: -0.42 * draw + 0.36 * release, sx: 1 + draw * 0.1 });
    posePart(parts.quiver, { rz: -0.08 * draw });
    return;
  }

  if (unit.type === "knight") {
    const smash = Math.sin(Math.min(1, attackProgress * 1.25) * Math.PI);
    posePart(parts.armRight, { rx: -0.84 * smash, ry: side * 0.16, rz: side * 0.28 * smash });
    posePart(parts.gauntletRight, { y: 0.14 * smash, z: 0.2 * smash, rz: side * 0.18 * smash });
    posePart(parts.weapon, { y: 0.26 * smash, z: 0.28 * smash, rx: -0.42 * smash, rz: side * 0.42 * smash });
    posePart(parts.offhand, { rx: -0.18 * smash, ry: -side * 0.1 });
    posePart(parts.crest, { rz: side * 0.08 * smash });
    return;
  }

  const slash = Math.sin(Math.min(1, attackProgress * 1.25) * Math.PI);
  posePart(parts.armRight, { rx: -0.42 * slash, ry: side * 0.26 * slash, rz: side * 0.36 * slash });
  posePart(parts.gauntletRight, { z: 0.18 * slash, rz: side * 0.24 * slash });
  posePart(parts.weapon, { z: 0.22 * slash, rx: -0.18 * slash, rz: side * 0.58 * slash });
  posePart(parts.guard, { z: 0.12 * slash, rz: side * 0.44 * slash });
  posePart(parts.offhand, { rx: -0.12 * slash, ry: -side * 0.12 * slash });
}

function updateAttackFx(unit, attackProgress, attackPulse) {
  if (!unit.attackFx || !unit.attackFxMaterials) {
    return;
  }

  const visible = !unit.dead && attackPulse > 0.08;
  unit.attackFx.visible = visible;
  unit.attackFx.children.forEach((child) => {
    child.visible = visible;
  });
  unit.attackFxMaterials.forEach((material) => {
    material.opacity = visible ? attackPulse * 0.78 : 0;
  });

  if (!visible) {
    return;
  }

  const side = unit.attackSide || 1;
  if (unit.type === "spearman") {
    unit.attackFx.children.forEach((child, index) => {
      posePart(child, {
        z: Math.sin(Math.min(1, attackProgress * 1.3) * Math.PI) * (0.5 + index * 0.22),
        sx: 1 + attackPulse * 0.2,
        sy: 1 + attackPulse * 0.38,
      });
    });
    return;
  }

  if (unit.type === "archer") {
    unit.attackFx.children.forEach((child, index) => {
      posePart(child, {
        z: index === 0 ? attackPulse * 0.18 : attackProgress * 1.6,
        sx: 0.75 + attackPulse * (index === 0 ? 1.1 : 0.35),
        sy: 0.75 + attackPulse * (index === 0 ? 1.1 : 0.35),
        sz: 1 + attackPulse * 0.7,
      });
    });
    return;
  }

  unit.attackFx.children.forEach((child) => {
    posePart(child, {
      rz: side * (-Math.PI * 0.62 + attackProgress * Math.PI * (unit.type === "knight" ? 1.12 : 0.95)),
      sx: 0.8 + attackPulse * (unit.type === "knight" ? 0.82 : 0.62),
      sy: 0.78 + attackPulse * (unit.type === "knight" ? 0.52 : 0.42),
    });
  });
}

function updateHealthBar(unit) {
  if (!unit.healthBar || !unit.healthFill || !unit.healthFillMaterial) {
    return;
  }

  const healthRatio = clamp(unit.hp / unit.maxHp, 0, 1);
  const visible = !unit.dead && state.phase === "battle" && (healthRatio < 0.995 || unit.hitFlash > 0);
  unit.healthBar.visible = visible;
  if (!visible) {
    return;
  }

  unit.healthFill.scale.x = Math.max(0.04, 1.72 * healthRatio);
  unit.healthFill.position.x = -((1.72 - unit.healthFill.scale.x) * 0.5);
  unit.healthFillMaterial.color.setHex(
    healthRatio > 0.55 ? 0x86ff9c : healthRatio > 0.28 ? 0xffcf64 : 0xff5a45
  );
  unit.healthFillMaterial.opacity = 0.82 + clamp(unit.hitFlash || 0, 0, 1) * 0.18;
}

function updateUnitMaterials(unit) {
  const hit = clamp(unit.hitFlash || 0, 0, 1);
  const teamEmissive = unit.team === "player" ? 0x0b1f2a : 0x28110e;

  unit.materials.forEach((material) => {
    if (!material.userData.baseColor) {
      material.userData.baseColor = material.color.clone();
    }

    material.color.copy(material.userData.baseColor).lerp(HIT_FLASH_COLOR, hit * 0.62);
    material.emissive.setHex(teamEmissive);
    material.emissive.lerp(HIT_EMISSIVE_COLOR, hit);
    material.emissiveIntensity = 0.08 + unit.attackFlash * 0.28 + hit * 1.25;
  });
}

function updateVisuals(time) {
  const selectedGhost = three.selectionGhost;

  if (selectedGhost) {
    if (state.phase === "deployment" && state.hoverPoint) {
      const limit = worldX(WORLD.deploymentLimit);
      selectedGhost.visible = state.hoverPoint.x <= limit;
      selectedGhost.position.set(
        clamp(state.hoverPoint.x, -WORLD.width / 2 + WORLD.padding, limit - 1),
        0,
        clamp(state.hoverPoint.z, -WORLD.depth / 2 + WORLD.padding, WORLD.depth / 2 - WORLD.padding)
      );
    } else {
      selectedGhost.visible = false;
    }
  }

  state.units.forEach((unit) => {
    const spec = UNIT_CATALOG[unit.type];
    const velocity = Math.hypot(unit.vx, unit.vz);
    resetUnitPose(unit);
    const bob = unit.dead ? 0 : Math.sin(time * 0.006 + unit.bobOffset) * Math.min(0.14, velocity * 0.01);
    const attackProgress = unit.attackFlash > 0 ? 1 - clamp(unit.attackFlash, 0, 1) : 1;
    const attackPulse = unit.dead || unit.attackFlash <= 0 ? 0 : Math.sin(attackProgress * Math.PI);
    const hit = unit.dead ? 0 : clamp(unit.hitFlash || 0, 0, 1);
    const attackMotion = getAttackMotion(unit, attackProgress, attackPulse);
    if (velocity > 0.05) {
      unit.displayRotation = lerp(unit.displayRotation, Math.atan2(unit.vx, unit.vz), 0.16);
    }

    const facingX = Math.sin(unit.displayRotation);
    const facingZ = Math.cos(unit.displayRotation);
    const hitShove = HIT_REACTION_TUNING.shoveDistance * hit;

    applyUnitPartAnimation(unit, time, velocity, attackProgress, attackPulse);

    unit.mesh.position.set(
      unit.x + facingX * attackMotion.lunge + unit.hitDirX * hitShove,
      unit.dead
        ? clamp(unit.deathTimer - 0.42, -0.65, 0.18)
        : bob + attackMotion.lift + hit * HIT_REACTION_TUNING.lift,
      unit.z + facingZ * attackMotion.lunge + unit.hitDirZ * hitShove
    );
    unit.mesh.rotation.x = unit.dead ? 0 : attackMotion.pitch - unit.hitDirZ * hit * 0.08;
    unit.mesh.rotation.y = unit.displayRotation + attackMotion.yaw;
    unit.mesh.rotation.z = unit.dead
      ? Math.min(1.2, 1.2 - unit.deathTimer)
      : attackMotion.roll - unit.hitDirX * hit * 0.18;
    const controlled = isControlledUnit(unit);
    unit.ring.material.color.setHex(
      hit > 0.05 ? 0xff3426 : controlled ? 0xf5a63c : unit.team === "player" ? 0x68cfff : 0xef7a63
    );
    unit.ring.scale.setScalar(
      controlled
        ? 1.26 + unit.attackFlash * 0.14 + hit * 0.12
        : 1 + unit.attackFlash * 0.12 + hit * 0.16
    );
    unit.ring.material.opacity = unit.dead
      ? unit.deathTimer * 0.2
      : controlled
        ? 0.68 + Math.sin(time * 0.006) * 0.08
        : 0.36 + unit.attackFlash * 0.2 + hit * 0.24;

    updateAttackFx(unit, attackProgress, attackPulse);

    if (unit.cooldownBase && unit.cooldownProgress) {
      const cooldownProgress = 1 - clamp(unit.cooldown, 0, spec.cooldown) / spec.cooldown;
      const meterVisible = state.phase === "battle" && !unit.dead;
      const meterScale = controlled ? 1.14 : 0.94;
      unit.cooldownBase.scale.setScalar(meterScale);
      unit.cooldownProgress.scale.setScalar(meterScale);
      setCooldownMeter(unit, cooldownProgress, meterVisible, time);
    }

    updateHealthBar(unit);
    updateUnitMaterials(unit);
  });

  updateCameraMode();
  three.renderer.render(three.scene, three.camera);
}

function onPointerMove(event) {
  if (state.phase === "battle" && document.pointerLockElement === dom.viewport) {
    return;
  }

  const rect = dom.viewport.getBoundingClientRect();
  state.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  state.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  three.raycaster.near = 0;
  three.raycaster.far = Infinity;

  if (event.buttons === 1) {
    const dx = event.clientX - state.pointerGesture.downX;
    const dy = event.clientY - state.pointerGesture.downY;
    if (Math.hypot(dx, dy) > CAMERA_TUNING.dragThreshold) {
      state.pointerGesture.dragging = true;
    }

    if (state.pointerGesture.dragging && state.phase === "battle" && getControlledUnit()) {
      rotateBattleCamera(
        event.clientX - state.pointerGesture.lastX,
        event.clientY - state.pointerGesture.lastY
      );
    }
  }

  state.pointerGesture.lastX = event.clientX;
  state.pointerGesture.lastY = event.clientY;

  three.raycaster.setFromCamera(state.pointer, three.camera);
  const hit = new THREE.Vector3();
  if (three.raycaster.ray.intersectPlane(three.groundPlane, hit)) {
    state.hoverPoint = { x: hit.x, z: hit.z };
  }
}

function onPointerLockMove(event) {
  if (state.phase !== "battle" || document.pointerLockElement !== dom.viewport) {
    return;
  }

  lookBattleCamera(event.movementX || 0, event.movementY || 0);
}

function onPointerDown(event) {
  state.pointerGesture.downX = event.clientX;
  state.pointerGesture.downY = event.clientY;
  state.pointerGesture.lastX = event.clientX;
  state.pointerGesture.lastY = event.clientY;
  state.pointerGesture.dragging = false;

  if (state.phase === "battle") {
    event.preventDefault();
    requestBattlePointerLock();
    dom.viewport.classList.add("camera-dragging");
  }
}

function onPointerUp() {
  state.pointerGesture.suppressClick =
    state.pointerGesture.suppressClick || state.pointerGesture.dragging;
  state.pointerGesture.dragging = false;
  dom.viewport.classList.remove("camera-dragging");
}

function pickUnit(event) {
  const rect = dom.viewport.getBoundingClientRect();
  state.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  state.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  three.raycaster.near = 0;
  three.raycaster.far = Infinity;
  three.raycaster.setFromCamera(state.pointer, three.camera);
  const intersections = three.raycaster.intersectObjects(three.unitGroup.children, true);
  const hitMesh = intersections.find((item) => item.object.userData.isUnitPiece);
  if (!hitMesh) {
    return null;
  }

  let parentGroup = hitMesh.object;
  while (parentGroup && !parentGroup.userData.unitId) {
    parentGroup = parentGroup.parent;
  }
  const unitId = parentGroup?.userData.unitId;
  return state.units.find((unit) => unit.id === unitId) || null;
}

function onViewportClick(event) {
  if (state.pointerGesture.suppressClick) {
    state.pointerGesture.suppressClick = false;
    return;
  }

  const clickedUnit = pickUnit(event);

  if (state.phase === "battle" && clickedUnit && clickedUnit.team === "player") {
    assignControlledUnit(clickedUnit, true);
    return;
  }

  if (state.phase === "deployment" && clickedUnit && clickedUnit.team === "player") {
    removePlayerUnit(clickedUnit);
    return;
  }

  if (!state.hoverPoint || state.phase !== "deployment") {
    return;
  }

  if (state.hoverPoint.x > worldX(WORLD.deploymentLimit)) {
    return;
  }

  addPlayerUnitAt(state.hoverPoint.x, state.hoverPoint.z);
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

function onResize() {
  if (!three.renderer) {
    return;
  }

  const width = dom.viewport.clientWidth;
  const height = dom.viewport.clientHeight;
  if (!width || !height) {
    return;
  }

  three.camera.aspect = width / height;
  three.camera.updateProjectionMatrix();
  three.renderer.setSize(width, height);
}

function requestBattlePointerLock() {
  if (state.phase !== "battle" || document.pointerLockElement === dom.viewport) {
    return;
  }

  dom.viewport.requestPointerLock?.();
}

function exitBattlePointerLock() {
  if (document.pointerLockElement === dom.viewport) {
    document.exitPointerLock?.();
  }
  state.input.pointerLocked = false;
  updateControlHud();
}

function onPointerLockChange() {
  state.input.pointerLocked = document.pointerLockElement === dom.viewport;
  updateControlHud();
}

function toggleCameraMode() {
  const controlledUnit = getControlledUnit();
  if (state.phase === "battle" && controlledUnit) {
    syncCameraOrbitToUnit(controlledUnit, true);
    updateThirdPersonCamera(false);
    pushFeed("Kamera dikembalikan ke belakang unit.", true);
  } else {
    applyDeploymentCamera();
    pushFeed("Kamera deployment di-reset.", true);
  }
  updateControlHud();
}

function setAttackInput(pressed) {
  if (!pressed) {
    state.input.attack = false;
    updateControlHud();
    return;
  }

  const controlledUnit = getControlledUnit();
  const ready = state.phase === "battle" && controlledUnit && controlledUnit.cooldown <= 0;
  state.input.attack = Boolean(ready);
  state.input.attackQueued = Boolean(ready);
  updateControlHud();
}

function setControlInput(event, pressed) {
  const keyMap = {
    KeyW: "up",
    ArrowUp: "up",
    KeyS: "down",
    ArrowDown: "down",
    KeyA: "left",
    ArrowLeft: "left",
    KeyD: "right",
    ArrowRight: "right",
  };
  const mapped = keyMap[event.code];

  if (mapped) {
    state.input[mapped] = pressed;
    if (state.phase === "battle") {
      event.preventDefault();
    }
    return true;
  }

  if (event.code === "ShiftLeft" || event.code === "ShiftRight") {
    state.input.sprint = pressed;
    return true;
  }

  if (event.code === "KeyJ" || event.code === "Enter") {
    if (pressed && event.repeat) {
      return true;
    }
    setAttackInput(pressed);
    if (state.phase === "battle") {
      event.preventDefault();
    }
    return true;
  }

  return false;
}

function bindEvents() {
  dom.viewport.addEventListener("mousedown", onPointerDown);
  dom.viewport.addEventListener("mouseup", onPointerUp);
  dom.viewport.addEventListener("mousemove", onPointerMove);
  dom.viewport.addEventListener("click", onViewportClick);
  dom.viewport.addEventListener("mouseleave", () => {
    state.hoverPoint = null;
  });

  dom.commandTabs.forEach((button) => {
    button.addEventListener("click", () => setActiveCommandTab(button.dataset.tab));
  });
  dom.sensitivityRange.addEventListener("input", () => {
    setMouseSensitivity(dom.sensitivityRange.value);
  });
  dom.aimShapeInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) {
        setAimShape(input.value);
      }
    });
  });

  dom.overlayButton.addEventListener("click", handleOverlayAction);
  dom.startBattleBtn.addEventListener("click", startBattle);
  dom.attackBtn.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (state.phase === "battle") {
      state.input.attackPointerHandled = true;
      setAttackInput(true);
    }
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach((eventName) => {
    dom.attackBtn.addEventListener(eventName, () => setAttackInput(false));
  });
  dom.attackBtn.addEventListener("click", (event) => {
    event.preventDefault();
    if (state.input.attackPointerHandled) {
      state.input.attackPointerHandled = false;
      return;
    }

    if (state.phase === "battle") {
      setAttackInput(true);
    }
  });
  dom.resetPlacementBtn.addEventListener("click", () => {
    if (state.phase !== "deployment") {
      resetScenario(false);
      return;
    }
    clearPlayerUnits();
    pushFeed("Formasi pemain di-reset.");
  });
  dom.clearUnitsBtn.addEventListener("click", () => {
    if (state.phase !== "deployment") {
      resetScenario(false);
      return;
    }
    clearPlayerUnits();
    pushFeed("Pasukanmu dikosongkan.");
  });
  dom.randomizeEnemyBtn.addEventListener("click", () => {
    resetScenario(true);
    pushFeed("Posisi musuh diacak ulang.", true);
  });
  dom.toggleCameraBtn.addEventListener("click", toggleCameraMode);
  dom.speedSelect.addEventListener("change", () => {
    state.battleSpeed = Number(dom.speedSelect.value);
  });

  dom.openHelpBtn.addEventListener("click", () => setHelpModal(true));
  dom.closeHelpBtn.addEventListener("click", () => setHelpModal(false));
  dom.helpModal.addEventListener("click", (event) => {
    if (event.target === dom.helpModal) {
      setHelpModal(false);
    }
  });

  window.addEventListener("keydown", (event) => {
    setControlInput(event, true);

    if (event.code === "Escape") {
      setHelpModal(false);
    }

    if (event.code === "KeyC" && !event.repeat) {
      toggleCameraMode();
    }

    if (event.code === "Space") {
      event.preventDefault();
      if (state.phase === "deployment") {
        startBattle();
      } else if (state.phase === "result") {
        handleOverlayAction();
      }
    }

    const number = Number(event.key);
    if (number >= 1 && number <= Object.keys(UNIT_CATALOG).length) {
      state.selectedUnitType = Object.keys(UNIT_CATALOG)[number - 1];
      renderRoster();
      syncGhostModel();
    }
  });

  window.addEventListener("keyup", (event) => {
    setControlInput(event, false);
  });

  document.addEventListener("pointerlockchange", onPointerLockChange);
  document.addEventListener("pointerlockerror", () => {
    state.input.pointerLocked = false;
    updateControlHud();
  });
  document.addEventListener("mousemove", onPointerLockMove);
  window.addEventListener("mouseup", onPointerUp);
  window.addEventListener("resize", onResize);
}

function animate(time = 0) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.033, three.clock ? three.clock.getDelta() : 0.016) * state.battleSpeed;
  updateSimulation(dt);
  updateVisuals(time);
}

function initClock() {
  three.clock = new THREE.Clock();
}

function init() {
  loadPlayerSettings();
  setupThree();
  initClock();
  bindEvents();
  updateSettingsUI();
  setActiveCommandTab("unit");
  renderRoster();
  renderBattleFeed();
  renderScenarios();
  resetScenario(false);
  animate();
}

init();
