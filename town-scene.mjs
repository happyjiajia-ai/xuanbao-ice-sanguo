import * as THREE from "./vendor/three.module.js";
import { BUILDINGS, canPlace } from "./game-core.mjs";

const colors = {
  grass: 0x8ac16a, meadow: 0xa8d685, path: 0xe8cb92, earth: 0x896c52,
  wood: 0x8c553e, plaster: 0xf7e7c6, roof: 0x24777d, roofLight: 0x58aaa7,
  ice: 0x8bd8ec, iceLight: 0xe2fcff, gold: 0xe7bd68, river: 0x4fa7cc,
  pink: 0xf19bc4, pinkLight: 0xffc0d7, leaf: 0x5ba763, leafLight: 0x86c76a,
};

function material(color, options = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: .8, metalness: 0, ...options });
}

const paint = Object.fromEntries(Object.entries(colors).map(([key, value]) => [key, material(value)]));
const icePaint = material(colors.ice, { roughness: .24, metalness: .05, transparent: true, opacity: .88, emissive: 0x1b697f, emissiveIntensity: .17 });

function mesh(geometry, surface, parent, x = 0, y = 0, z = 0) {
  const object = new THREE.Mesh(geometry, surface);
  object.position.set(x, y, z);
  object.castShadow = true;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}

function box(parent, x, y, z, width, height, depth, surface) {
  return mesh(new THREE.BoxGeometry(width, height, depth), surface, parent, x, y, z);
}

function sphere(parent, x, y, z, radius, surface, segments = 12) {
  return mesh(new THREE.SphereGeometry(radius, segments, 8), surface, parent, x, y, z);
}

function roof(parent, width, depth, y, surface = paint.roof) {
  const profile = new THREE.Shape();
  profile.moveTo(-width / 2 - .22, .07);
  profile.quadraticCurveTo(-width / 2 - .06, -.04, -width / 2 + .08, .02);
  profile.lineTo(0, .54);
  profile.lineTo(width / 2 - .08, .02);
  profile.quadraticCurveTo(width / 2 + .06, -.04, width / 2 + .22, .07);
  profile.lineTo(width / 2 + .22, -.10);
  profile.lineTo(-width / 2 - .22, -.10);
  profile.closePath();
  const geometry = new THREE.ExtrudeGeometry(profile, {
    depth: depth + .3, bevelEnabled: true, bevelThickness: .035,
    bevelSize: .025, bevelSegments: 1, curveSegments: 5,
  });
  const top = mesh(geometry, surface, parent, 0, y, -(depth + .3) / 2);
  box(parent, 0, y - .07, depth / 2 + .17, width + .45, .055, .07, paint.roofLight);
  box(parent, 0, y - .07, -depth / 2 - .17, width + .45, .055, .07, paint.roofLight);
  return top;
}

function snowTrim(parent, width, depth, y) {
  const snow = material(0xe9faff, { roughness: .52 });
  box(parent, 0, y + .18, depth / 2 + .22, width + .4, .055, .08, snow);
  box(parent, 0, y + .18, -depth / 2 - .22, width + .4, .055, .08, snow);
  for (const x of [-width / 2, width / 2]) {
    mesh(new THREE.ConeGeometry(.13, .33, 5), icePaint, parent, x, y + .29, depth / 2 + .21);
  }
}

function house(type) {
  const group = new THREE.Group();
  const isHall = type === "hall";
  const isTower = type === "tower";
  const width = isHall ? 1.85 : isTower ? .98 : 1.3;
  const depth = isHall ? 1.45 : isTower ? .85 : 1.1;
  const height = isHall ? 1.25 : isTower ? 1.7 : .95;
  const body = type === "clinic" ? material(0xf1ead4) : paint.plaster;
  box(group, 0, .11, 0, width + .28, .24, depth + .27, paint.earth);
  box(group, 0, .2 + height / 2, 0, width, height, depth, body);
  for (const x of [-width / 2 + .08, width / 2 - .08]) {
    for (const z of [-depth / 2 + .08, depth / 2 - .08]) {
      box(group, x, .3 + height / 2, z, .12, height + .2, .12, paint.wood);
    }
  }
  box(group, 0, .34 + height / 2, depth / 2 + .015, width * .25, height * .66, .035, type === "clinic" ? paint.leaf : paint.wood);
  for (const x of [-width * .34, width * .34]) {
    box(group, x, .3 + height / 2, depth / 2 + .03, .2, .24, .04, paint.roofLight);
  }
  const roofY = .23 + height;
  roof(group, width + .12, depth + .1, roofY, type === "market" ? material(0xb45942) : paint.roof);
  if (isHall) {
    box(group, 0, roofY + .48, 0, width * .62, .42, depth * .6, paint.plaster);
    roof(group, width * .74, depth * .68, roofY + .71, paint.roof);
    snowTrim(group, width * .74, depth * .68, roofY + .71);
    const crystal = mesh(new THREE.OctahedronGeometry(.22, 0), icePaint, group, 0, roofY + 1.32, 0);
    crystal.rotation.z = .18;
    for (const x of [-.68, .68]) {
      box(group, x, .48, 0, .25, .52, .25, paint.earth);
      roof(group, .48, .48, .79, paint.roof);
      mesh(new THREE.ConeGeometry(.06, .22, 5), icePaint, group, x, 1.13, 0);
    }
    box(group, 0, .24, depth / 2 + .4, .54, .08, .84, paint.gold);
    for (let x = -.21; x <= .21; x += .21) box(group, x, .34, depth / 2 + .4, .06, .14, .06, paint.wood);
  } else if (type === "clinic" || type === "granary") {
    snowTrim(group, width + .12, depth + .1, roofY);
    if (type === "clinic") {
      box(group, 0, roofY + .25, depth / 2 + .02, .2, .2, .04, paint.wood);
      box(group, 0, roofY + .25, depth / 2 + .05, .05, .24, .03, paint.gold);
    }
    if (type === "granary") {
      const sack = material(0xd8b36b);
      for (const x of [-.32, 0, .32]) sphere(group, x, .43, depth / 2 + .19, .15, sack, 8);
    }
  }
  if (type === "market") {
    for (const x of [-.4, .4]) {
      sphere(group, x, .53, depth / 2 + .29, .11, paint.gold, 10);
    }
    box(group, 0, .64, depth / 2 + .24, width * .8, .06, .35, material(0xe0b04f));
    for (const x of [-width * .34, width * .34]) mesh(new THREE.CylinderGeometry(.035, .035, .72, 7), paint.wood, group, x, .39, depth / 2 + .24);
  }
  if (isTower) {
    box(group, 0, 1.7, depth / 2 + .05, .45, .13, .05, paint.wood);
    box(group, 0, 1.42, depth / 2 + .05, .45, .13, .05, paint.wood);
  }
  return group;
}

function farm() {
  const group = new THREE.Group();
  box(group, 0, .11, 0, 1.8, .18, 1.5, paint.earth);
  for (let row = -2; row <= 2; row++) {
    box(group, row * .32, .24, 0, .20, .09, 1.31, paint.path);
    for (let col = -3; col <= 3; col++) {
      const stem = mesh(new THREE.CylinderGeometry(.025, .035, .25, 5), paint.leaf, group, row * .32, .39, col * .18);
      stem.rotation.z = row % 2 ? .12 : -.12;
      sphere(group, row * .32, .52, col * .18, .08, paint.gold, 6);
    }
  }
  return group;
}

function gate() {
  const group = new THREE.Group();
  for (const x of [-.72, .72]) {
    box(group, x, .8, 0, .5, 1.6, .75, paint.earth);
    box(group, x, 1.64, 0, .68, .17, .92, paint.plaster);
  }
  box(group, 0, 1.66, 0, 2.12, .34, .89, paint.plaster);
  roof(group, 2.3, 1.02, 1.92, paint.roof);
  snowTrim(group, 2.3, 1.02, 1.92);
  box(group, 0, .46, .06, .92, .91, .09, paint.wood);
  box(group, 0, .48, .12, .05, .82, .02, paint.gold);
  return group;
}

function dock() {
  const group = new THREE.Group();
  box(group, 0, .17, 0, 1.8, .19, 1.5, paint.wood);
  for (let x = -.8; x < .9; x += .22) box(group, x, .29, 0, .035, .02, 1.4, paint.gold);
  for (const x of [-.7, .7]) for (const z of [-.55, .55]) {
    mesh(new THREE.CylinderGeometry(.07, .07, .64, 8), paint.wood, group, x, .13, z);
  }
  return group;
}

function iceGarden() {
  const group = new THREE.Group();
  mesh(new THREE.CylinderGeometry(.73, .78, .15, 24), paint.plaster, group, 0, .09, 0);
  mesh(new THREE.CylinderGeometry(.60, .66, .09, 24), paint.roofLight, group, 0, .18, 0);
  for (const [x, z, size] of [[0, 0, .52], [-.34, .2, .31], [.35, -.14, .4]]) {
    const crystal = mesh(new THREE.OctahedronGeometry(size, 0), icePaint, group, x, size + .1, z);
    crystal.rotation.y = x * 2;
  }
  for (const [x, z] of [[-.5, -.37], [.52, .38], [-.48, .43]]) sphere(group, x, .24, z, .12, paint.pink, 8);
  return group;
}

function iceLamp() {
  const group = new THREE.Group();
  mesh(new THREE.CylinderGeometry(.04, .06, .88, 8), paint.wood, group, 0, .47, 0);
  mesh(new THREE.OctahedronGeometry(.28, 0), material(0xb6f0f0, { emissive: 0x54c8dd, emissiveIntensity: .45, roughness: .18 }), group, 0, 1.01, 0);
  return group;
}

function flag() {
  const group = new THREE.Group();
  mesh(new THREE.CylinderGeometry(.045, .055, 1.63, 8), paint.wood, group, -.2, .85, 0);
  const cloth = box(group, .18, 1.29, 0, .76, .56, .035, material(0xc9544a, { side: THREE.DoubleSide }));
  cloth.rotation.y = -.15;
  mesh(new THREE.OctahedronGeometry(.12, 0), icePaint, group, .21, 1.3, .04);
  sphere(group, -.2, 1.72, 0, .11, paint.gold);
  return group;
}

export function buildingFor(type) {
  if (["hall", "home", "granary", "clinic", "market", "tower"].includes(type)) return house(type);
  if (type === "farm") return farm();
  if (type === "gate") return gate();
  if (type === "dock") return dock();
  if (type === "garden") return iceGarden();
  if (type === "lamp") return iceLamp();
  return flag();
}

export function tree(pink = true, scale = 1) {
  const group = new THREE.Group();
  const leaves = pink ? [paint.pink, paint.pinkLight, material(0xe478aa)] : [paint.leaf, paint.leafLight, material(0x3a965f)];
  mesh(new THREE.CylinderGeometry(.13, .18, 1.18, 7), paint.wood, group, 0, .61, 0);
  for (const [x, y, z, radius, color] of [
    [-.36, 1.43, 0, .49, 0], [.32, 1.49, -.14, .51, 1], [0, 1.76, .14, .55, 0],
    [-.09, 1.39, .34, .43, 2], [.38, 1.67, .29, .35, 1],
  ]) sphere(group, x, y, z, radius, leaves[color], 11);
  group.scale.setScalar(scale);
  return group;
}

export function villager(color = 0xd37559) {
  const group = new THREE.Group();
  mesh(new THREE.ConeGeometry(.17, .50, 8), material(color), group, 0, .28, 0);
  sphere(group, 0, .67, 0, .19, material(0xf6c79e));
  sphere(group, 0, .80, -.03, .21, paint.wood);
  sphere(group, -.055, .69, .16, .016, paint.wood, 6);
  sphere(group, .055, .69, .16, .016, paint.wood, 6);
  return group;
}

function spot(slot) {
  const col = slot % 6;
  const row = Math.floor(slot / 6);
  return new THREE.Vector3((col - 2.15) * 2.05, .10, (row - 1.55) * 2.05);
}

function backdrop(scene) {
  const mountainPaints = [material(0x9cc7bd), material(0x79aa9e), material(0x6c978f)];
  for (const [x, z, sx, sy, paintIndex] of [
    [-8.5, -7.2, 1.9, 3.0, 0], [-4.2, -8.0, 1.5, 2.5, 1], [0.2, -8.3, 2.0, 3.2, 0],
    [5.1, -8.0, 1.7, 2.8, 2], [8.5, -7.3, 2.1, 3.2, 1],
  ]) {
    const mountain = mesh(new THREE.ConeGeometry(1, 2.8, 7), mountainPaints[paintIndex], scene, x, 1.1, z);
    mountain.scale.set(sx, sy, 1.2);
    mountain.rotation.y = .3;
  }
  const cloudPaint = material(0xf7fbf0, { transparent: true, opacity: .72 });
  for (const [x, y, z, scale] of [[-6, 5, -5, 1.3], [2.4, 5.6, -6.1, 1.05], [7, 4.4, -5.4, 1.25]]) {
    const cloud = new THREE.Group();
    for (const [dx, dy, dz, size] of [[0, 0, 0, .6], [.52, .08, .04, .46], [-.47, .03, -.02, .42], [.1, .25, .05, .38]]) {
      sphere(cloud, dx, dy, dz, size, cloudPaint, 12);
    }
    cloud.position.set(x, y, z);
    cloud.scale.setScalar(scale);
    scene.add(cloud);
  }
}

function perimeterWall(scene) {
  const wallPaint = material(0xd3c8a7);
  const capPaint = material(0xb7aa8b);
  const segments = [
    [-5.9, .34, 3.8, .28, 6.0], [5.9, .34, 3.8, .28, 6.0],
    [-1.8, .34, 5.5, 6.2, .28], [4.2, .34, -4.0, 2.1, .28],
  ];
  for (const [x, y, z, w, d] of segments) {
    box(scene, x, y, z, w, .48, d, wallPaint);
    box(scene, x, y + .29, z, w + .05, .07, d + .05, capPaint);
  }
  for (const [x, z] of [[-5.9, -2.6], [-5.9, 2.7], [5.9, -2.5], [5.9, 2.7], [4.2, -4.0]]) {
    const tower = buildingFor("tower");
    tower.scale.setScalar(.36);
    tower.position.set(x, .35, z);
    scene.add(tower);
  }
}

export function mountTownScene(container, game, options) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = "town-canvas";
  renderer.domElement.setAttribute("aria-label", "阳光下的冰雪汉风小城，点击空地建造或点击建筑查看");
  container.prepend(renderer.domElement);
  container.classList.add("has-3d");

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xa8e6f5);
  const camera = new THREE.OrthographicCamera(-8, 8, 6, -6, .1, 100);
  camera.position.set(11, 14.5, 18);
  camera.lookAt(0, .15, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x679b73, 1.8));
  const sun = new THREE.DirectionalLight(0xffe4aa, 3.1);
  sun.position.set(-6, 14, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -12; sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 12; sun.shadow.camera.bottom = -12;
  sun.shadow.normalBias = .035;
  scene.add(sun);

  backdrop(scene);

  const water = mesh(new THREE.CircleGeometry(30, 72), material(0x6bc5d7, { roughness: .25, metalness: .05 }), scene, 0, -.62, 0);
  water.rotation.x = -Math.PI / 2;
  const island = mesh(new THREE.CylinderGeometry(7.55, 7.8, .78, 72), paint.earth, scene, 0, -.35, 0);
  island.scale.z = .80;
  const lawn = mesh(new THREE.CylinderGeometry(7.53, 7.53, .10, 72), paint.grass, scene, 0, .085, 0);
  lawn.scale.z = .80;
  perimeterWall(scene);
  for (const [x, z, size] of [[-5.0, -2.2, 1.6], [3.6, 2.7, 1.4], [-1.9, 3.1, 1.2]]) {
    const patch = mesh(new THREE.CircleGeometry(size, 24), paint.meadow, scene, x, .145, z);
    patch.rotation.x = -Math.PI / 2;
  }
  box(scene, -.15, .17, -.25, 12.8, .055, .59, paint.path);
  box(scene, -1.3, .17, 2.35, .68, .055, 5.4, paint.path);
  box(scene, 2.8, .17, -1.8, .62, .055, 4.4, paint.path);
  const river = box(scene, 5.55, .20, .1, 1.35, .04, 10.3, material(colors.river, { roughness: .23, metalness: .07 }));
  river.receiveShadow = false;
  box(scene, 4.78, .19, .1, .08, .055, 10.3, paint.iceLight);
  box(scene, 6.32, .19, .1, .08, .055, 10.3, paint.iceLight);
  box(scene, 5.55, .30, 1.62, 2.10, .16, .87, paint.wood);
  for (const x of [4.58, 6.53]) {
    for (const z of [1.2, 2.03]) mesh(new THREE.CylinderGeometry(.07, .07, .52, 8), paint.wood, scene, x, .54, z);
  }
  for (let x = -5.4; x <= 3.75; x += 1.55) {
    if (Math.abs(x + .2) < 1.1) continue;
    box(scene, x, .72, -4.93, 1.55, 1.1, .43, paint.plaster);
    box(scene, x, 1.28, -4.93, 1.67, .15, .55, paint.earth);
  }

  const treePositions = [
    [-5.85, -3.47, 1.05, true], [-4.6, 2.35, .95, true], [-5.35, 3.75, .73, false],
    [-2.55, -4.2, .85, true], [1.8, -4.14, 1.03, true], [3.73, -3.67, .89, false],
    [4.02, 3.78, .94, true], [1.32, 4.56, .74, false], [-3.06, 4.26, .67, true],
  ];
  const swayingTrees = [];
  for (const [x, z, size, pink] of treePositions) {
    const plant = tree(pink, size);
    plant.position.set(x, .18, z);
    scene.add(plant);
    swayingTrees.push(plant);
  }
  for (const [x, z] of [[-6.3, -.8], [-4.65, -.6], [.85, -2.15], [3.45, .85], [-.1, 4.35], [4.7, 3.1]]) {
    sphere(scene, x, .22, z, .15, paint.pinkLight, 8);
    sphere(scene, x + .19, .21, z + .12, .1, paint.gold, 8);
  }
  for (const [x, z] of [[-5.25, .8], [-3.9, -2.9], [-.2, -3.45], [2.25, 3.3]]) {
    box(scene, x, .29, z, .30, .27, .29, paint.wood);
    box(scene, x, .47, z, .35, .055, .34, paint.gold);
  }
  for (const [x, z] of [[-4.8, 1.65], [-3.25, 2.5], [1.55, -2.52], [3.2, 3.25]]) {
    const banner = flag();
    banner.scale.setScalar(.48);
    banner.position.set(x, .18, z);
    scene.add(banner);
  }
  const petals = [];
  for (let i = 0; i < 12; i++) {
    const x = -5.9 + (i * 1.83) % 11;
    const z = -3.8 + (i * 2.61) % 7.8;
    const petal = sphere(scene, x, .85 + (i % 3) * .2, z, .045, i % 3 ? paint.pinkLight : paint.pink, 6);
    petals.push({ mesh: petal, base: petal.position.clone() });
  }

  const people = [];
  for (const [x, z, color] of [[-3.6, -.48, 0xce6a51], [-1.2, -.42, 0x6d9dbe], [1.5, -.55, 0x9a74b8], [3.1, 1.48, 0xd7a64d]]) {
    const person = villager(color);
    person.position.set(x, .18, z);
    scene.add(person);
    people.push({ mesh: person, base: person.position.clone() });
  }

  const hitTargets = [];
  for (let slot = 0; slot < 24; slot++) {
    if (slot % 6 === 5) continue;
    const position = spot(slot);
    const occupied = game.buildings.find(item => item.slot === slot);
    if (occupied) {
      const building = buildingFor(occupied.type);
      building.position.copy(position);
      if (["garden", "lamp", "flag"].includes(occupied.type)) building.scale.setScalar(.88);
      scene.add(building);
    }
    const placing = options.selectedType || options.movingId;
    const moving = game.buildings.find(item => item.id === options.movingId);
    const allowed = options.selectedType ? canPlace(game, options.selectedType, slot) : moving ? canPlace(game, moving.type, slot, moving.id) : false;
    if (placing && allowed && !occupied) {
      const marker = mesh(new THREE.RingGeometry(.35, .45, 24), material(0xd7fff7, { emissive: 0x65bdd5, emissiveIntensity: .5, side: THREE.DoubleSide }), scene, position.x, .22, position.z);
      marker.rotation.x = -Math.PI / 2;
    }
    const hit = mesh(new THREE.PlaneGeometry(1.82, 1.82), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), scene, position.x, .24, position.z);
    hit.rotation.x = -Math.PI / 2;
    hit.userData.slot = slot;
    hitTargets.push(hit);
  }

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerStart = null;
  const onPointerDown = event => { pointerStart = [event.clientX, event.clientY]; };
  const onPointerUp = event => {
    if (!pointerStart || Math.hypot(event.clientX - pointerStart[0], event.clientY - pointerStart[1]) > 12) return;
    pointerStart = null;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(hitTargets, false)[0];
    if (!hit) return;
    const slot = hit.object.userData.slot;
    const building = game.buildings.find(item => item.slot === slot);
    if (building) options.onBuilding(building.id);
    else options.onSlot(slot);
  };
  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  renderer.domElement.addEventListener("pointerup", onPointerUp);

  const resize = () => {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const aspect = width / height;
    const panel = container.closest(".city-scene")?.querySelector(".city-panel");
    const overlayWidth = panel && getComputedStyle(panel).position === "absolute"
      ? panel.getBoundingClientRect().width + 34 : 0;
    const playableWidth = Math.max(width - overlayWidth, width * .48);
    const span = Math.max(11.8, Math.min(15.2, height * 11.5 / (playableWidth * .86)));
    camera.left = -span * aspect / 2;
    camera.right = span * aspect / 2;
    camera.top = span / 2;
    camera.bottom = -span / 2;
    const shift = overlayWidth ? (overlayWidth / 2) / ((height / span) * .85) : 0;
    camera.position.set(11 + shift, 14.5, 18);
    camera.lookAt(shift, .15, 0);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  let frame;
  const start = performance.now();
  const animate = now => {
    const time = (now - start) / 1000;
    river.position.y = .20 + Math.sin(time * 1.5) * .012;
    swayingTrees.forEach((plant, index) => { plant.rotation.z = Math.sin(time * 1.2 + index) * .015; });
    people.forEach(({ mesh: person, base }, index) => {
      person.position.x = base.x + Math.sin(time * .65 + index) * .20;
      person.position.z = base.z + Math.cos(time * .65 + index) * .09;
      person.rotation.y = Math.sin(time * .5 + index) * .12;
    });
    petals.forEach(({ mesh: petal, base }, index) => {
      petal.position.y = base.y + Math.sin(time * 1.5 + index) * .13;
      petal.position.x = base.x + Math.cos(time * .6 + index) * .10;
    });
    renderer.render(scene, camera);
    frame = requestAnimationFrame(animate);
  };
  frame = requestAnimationFrame(animate);

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    renderer.domElement.removeEventListener("pointerdown", onPointerDown);
    renderer.domElement.removeEventListener("pointerup", onPointerUp);
    scene.traverse(object => { if (object.geometry) object.geometry.dispose(); });
    renderer.dispose();
    renderer.domElement.remove();
    container.classList.remove("has-3d");
  };
}
