import * as THREE from "three";
import { GLTFLoader } from "../vendor/loaders/GLTFLoader.js";
import { BUILDINGS, canPlace } from "../game-core.mjs";
import { villager } from "../town-scene.mjs";

const MODEL_NAMES = [
  "hall", "gate", "wall", "pavilion", "bridge", "paving", "column", "roof",
  "lotus", "gardenLantern", "silkLantern", "bamboo", "blossom", "bench",
  "table", "planter", "well", "banner", "chest",
];
const X = [-18, -9, 0, 9, 18];
const Z = [-11, -3, 5, 13];
const groundPaint = new THREE.MeshStandardMaterial({ color: 0x9ed65e, roughness: 1 });
const waterPaint = new THREE.MeshStandardMaterial({ color: 0x218bc1, roughness: .30, metalness: .05 });
const stonePaint = new THREE.MeshStandardMaterial({ color: 0xf0cf9a, roughness: 1 });
const pathPaint = new THREE.MeshStandardMaterial({ color: 0xf2d6a2, roughness: 1 });
const icePaint = new THREE.MeshStandardMaterial({ color: 0x96ecfa, roughness: .2, metalness: .1, emissive: 0x2b97aa, emissiveIntensity: .25 });
const snowPaint = new THREE.MeshStandardMaterial({ color: 0xf3fdff, roughness: .42, emissive: 0xbcecf6, emissiveIntensity: .12 });
const frostPaint = new THREE.MeshStandardMaterial({ color: 0xbcecf3, roughness: .72, transparent: true, opacity: .78, side: THREE.DoubleSide });
const pierWood = new THREE.MeshStandardMaterial({ color: 0x875333, roughness: .85 });
const pierDeck = new THREE.MeshStandardMaterial({ color: 0xc88b4f, roughness: .82 });
const pierTrim = new THREE.MeshStandardMaterial({ color: 0xf0bb6a, roughness: .72 });
const ferryHull = new THREE.MeshStandardMaterial({ color: 0xb8683e, roughness: .62 });
const hitPaint = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
const ringGeometry = new THREE.RingGeometry(2.35, 2.65, 32);
const ringPaint = new THREE.MeshBasicMaterial({ color: 0xffad37, transparent: true, opacity: .95, side: THREE.DoubleSide, depthWrite: false });
const modelColors = { stone: 0xf2d6aa, lacquer: 0xc54c35, plaster: 0xffe7b8, paper: 0xfff3ca,
  timber: 0x68402d, wood: 0xb47843, glaze: 0xf2a92b, bronze: 0xc88535,
  leaf: 0x46a74e, blossom: 0xff7fb6, ink: 0x394951 };
const roofColors = { home: 0x32a8b0, clinic: 0x42a4c0, market: 0xe46d3b,
  granary: 0xe8a537, dock: 0x36aaa1, tower: 0xe5a42d, gate: 0xe9a52b, hall: 0xf2b12b };
const thumbnails = new Map();
let modelPromise;

export function cityThumbnail(type) { return thumbnails.get(type) || null; }

function loadModels() {
  modelPromise ||= Promise.all(MODEL_NAMES.map(async name => {
    const model = await new GLTFLoader().loadAsync(new URL(`../assets/imperial-china/models/${name}.glb`, import.meta.url).href);
    model.scene.traverse(object => {
      if (!object.isMesh) return;
      const surfaces = Array.isArray(object.material) ? object.material : [object.material];
      for (const surface of surfaces) {
        if (modelColors[surface.name]) surface.color.setHex(modelColors[surface.name]);
      }
    });
    return [name, model];
  })).then(entries => new Map(entries)).catch(error => { modelPromise = null; throw error; });
  return modelPromise;
}

function place(name, models, targetWidth, x = 0, z = 0, rotation = 0, roofColor = null) {
  const clone = models.get(name).scene.clone(true);
  const bounds = new THREE.Box3().setFromObject(clone);
  const size = bounds.getSize(new THREE.Vector3());
  const width = Math.max(size.x, size.z);
  const scale = targetWidth / width;
  clone.scale.setScalar(scale);
  const fitted = new THREE.Box3().setFromObject(clone);
  const center = fitted.getCenter(new THREE.Vector3());
  clone.position.set(x - center.x, -fitted.min.y, z - center.z);
  clone.rotation.y = rotation;
  clone.traverse(object => {
    if (object.isMesh) {
      if (name === "wall") {
        const tintWall = surface => {
          if (surface.name !== "plaster") return surface;
          const copy = surface.clone();
          copy.color.setHex(0xd96c4d);
          return copy;
        };
        object.material = Array.isArray(object.material) ? object.material.map(tintWall) : tintWall(object.material);
      }
      if (roofColor) {
        const recolor = surface => {
          if (surface.name !== "glaze") return surface;
          const copy = surface.clone();
          copy.color.setHex(roofColor);
          return copy;
        };
        object.material = Array.isArray(object.material) ? object.material.map(recolor) : recolor(object.material);
      }
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });
  return clone;
}

function tintModel(object, tones) {
  object.traverse(part => {
    if (!part.isMesh) return;
    const tint = surface => {
      if (!tones[surface.name]) return surface;
      const copy = surface.clone();
      copy.color.setHex(tones[surface.name]);
      return copy;
    };
    part.material = Array.isArray(part.material) ? part.material.map(tint) : tint(part.material);
  });
  return object;
}

function crystalCluster(parent, x, z, scale = 1) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.18, .12, 18), snowPaint);
  base.position.y = .08;
  group.add(base);
  for (const [dx, dz, size, surface] of [[0, 0, .86, icePaint], [-.58, .26, .54, snowPaint], [.55, -.24, .62, icePaint]]) {
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(size, 0), surface);
    crystal.position.set(dx, size + .12, dz);
    crystal.rotation.z = dx * .18;
    crystal.castShadow = true;
    group.add(crystal);
  }
  group.scale.setScalar(scale);
  parent.add(group);
  return group;
}

function snowflake(parent, x, y, z, scale = 1) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  for (const angle of [0, Math.PI / 3, -Math.PI / 3]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1.25, 6), snowPaint);
    arm.rotation.z = angle;
    group.add(arm);
  }
  group.scale.setScalar(scale);
  parent.add(group);
}

function frostPatch(parent, x, z, radius) {
  const patch = new THREE.Mesh(new THREE.CircleGeometry(radius, 32), frostPaint);
  patch.rotation.x = -Math.PI / 2;
  patch.position.set(x, .065, z);
  patch.receiveShadow = true;
  parent.add(patch);
}

function frostTree(models, targetWidth, x, z) {
  const plant = place("blossom", models, targetWidth, x, z);
  return tintModel(plant, { blossom: 0xe5f9ff, leaf: 0x86ced1 });
}

function woodenDock(models) {
  const group = new THREE.Group();
  const part = (geometry, material, x, y, z) => {
    const object = new THREE.Mesh(geometry, material);
    object.position.set(x, y, z);
    object.castShadow = true;
    object.receiveShadow = true;
    group.add(object);
    return object;
  };
  part(new THREE.BoxGeometry(3.1, .26, 3.2), pierWood, -1.15, .27, 0);
  part(new THREE.BoxGeometry(6.2, .24, 2.2), pierDeck, 2.1, .34, 0);
  for (let x = -.7; x < 5.25; x += .48) part(new THREE.BoxGeometry(.055, .035, 2.16), pierWood, x, .48, 0);
  for (const x of [-.45, 2.2, 4.9]) for (const z of [-.85, .85]) {
    part(new THREE.CylinderGeometry(.13, .16, .77, 8), pierWood, x, .04, z);
  }
  for (const z of [-1.13, 1.13]) {
    part(new THREE.CylinderGeometry(.12, .14, 1.35, 8), pierWood, 5.05, .85, z);
    part(new THREE.CylinderGeometry(.19, .19, .12, 8), pierTrim, 5.05, 1.5, z);
  }
  const boat = new THREE.Group();
  boat.position.set(4.45, 0, -2.7);
  boat.scale.setScalar(1.35);
  group.add(boat);
  const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), ferryHull);
  hull.position.y = .29;
  hull.scale.set(.86, .3, 1.85);
  hull.castShadow = true;
  boat.add(hull);
  const inside = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), pierWood);
  inside.position.y = .53;
  inside.scale.set(.7, .06, 1.65);
  boat.add(inside);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, .09, 6, 32), pierTrim);
  rim.rotation.x = -Math.PI / 2;
  rim.position.y = .55;
  rim.scale.set(.83, 1.73, 1);
  boat.add(rim);
  for (const z of [-.55, .55]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.45, .1, .23), pierDeck);
    seat.position.set(0, .64, z);
    boat.add(seat);
  }
  const rope = new THREE.CatmullRomCurve3([
    new THREE.Vector3(5.05, 1.3, -1.13), new THREE.Vector3(4.95, .68, -1.8), new THREE.Vector3(4.65, .58, -2.1),
  ]);
  part(new THREE.TubeGeometry(rope, 12, .04, 6, false), pierTrim, 0, 0, 0);
  group.add(place("chest", models, .9, -1.7, 1.1));
  group.add(place("banner", models, 1.8, -2, -1.3));
  crystalCluster(group, -1.8, -1.4, .28);
  return group;
}

function modelGroup(type, models) {
  if (type === "dock") return woodenDock(models);
  const group = new THREE.Group();
  const add = (name, width, x = 0, z = 0, angle = 0) => group.add(place(name, models, width, x, z, angle, roofColors[type]));
  if (type === "hall") { add("hall", 7.2); crystalCluster(group, -3.1, 1.6, .62); crystalCluster(group, 3.1, 1.6, .62); }
  if (type === "home") { add("pavilion", 4.1); add("planter", 1.25, -2.0, 1.8); }
  if (type === "farm") {
    for (const x of [-2.25, -.75, .75, 2.25]) add("planter", 1.35, x, 0);
    add("well", 1.4, 0, -1.6);
  }
  if (type === "gate") { add("gate", 7.0); crystalCluster(group, -2.7, .6, .52); crystalCluster(group, 2.7, .6, .52); }
  if (type === "granary") { add("pavilion", 3.7); for (const x of [-1.5, 0, 1.5]) add("chest", 1.0, x, 1.7); }
  if (type === "clinic") { add("pavilion", 4.2); add("gardenLantern", 1.1, -2.2, 1.6); add("gardenLantern", 1.1, 2.2, 1.6); }
  if (type === "market") { add("pavilion", 4.3); add("table", 1.7, 0, 1.9); add("silkLantern", 1.1, 2.15, 1.35); }
  if (type === "tower") add("gate", 3.4);
  if (type === "garden") { group.add(frostTree(models, 3.6, 0, 0)); add("planter", 1.2, -1.4, 1.4); add("lotus", 1.3, 1.5, 1.2); crystalCluster(group, 1.3, .6, .9); }
  if (type === "lamp") { group.add(tintModel(place("gardenLantern", models, 1.8), { glaze: 0x62bfd5, paper: 0xe8fbff })); crystalCluster(group, 0, .25, .43); }
  if (type === "flag") { group.add(tintModel(place("banner", models, 2.4), { lacquer: 0x3aabc9 })); snowflake(group, .65, 1.55, .12, .48); }
  return group;
}

export { loadModels as loadCityModels, place as cityModel, modelGroup as cityBuilding, frostTree as cityFrostTree };

function makeThumbnails(models) {
  if (thumbnails.size) return;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1.5);
  renderer.setSize(160, 120);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xa4b88b, 2));
  const sun = new THREE.DirectionalLight(0xffe0a1, 2);
  sun.position.set(-5, 12, 10);
  scene.add(sun);
  const camera = new THREE.OrthographicCamera(-5, 5, 3.75, -3.75, .1, 100);
  for (const type of Object.keys(BUILDINGS)) {
    const building = modelGroup(type, models);
    const bounds = new THREE.Box3().setFromObject(building);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    building.position.set(-center.x, -bounds.min.y, -center.z);
    scene.add(building);
    const span = Math.max(size.x, size.z, size.y * 1.8) * 1.55;
    camera.left = -span / 2; camera.right = span / 2;
    camera.top = span * .375; camera.bottom = -span * .375;
    camera.position.set(12, 13, 17);
    camera.lookAt(0, size.y * .42, 0);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    thumbnails.set(type, renderer.domElement.toDataURL("image/png"));
    scene.remove(building);
  }
  renderer.dispose();
}

function ground(scene, models) {
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(120, 110), groundPaint);
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = -.035;
  grass.receiveShadow = true;
  scene.add(grass);

  const river = new THREE.Mesh(new THREE.PlaneGeometry(10, 105), waterPaint);
  river.rotation.x = -Math.PI / 2;
  river.position.set(27.5, .02, 0);
  river.receiveShadow = true;
  scene.add(river);
  for (const x of [22.35, 32.65]) {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(.45, .28, 105), stonePaint);
    bank.position.set(x, .04, 0);
    bank.receiveShadow = true;
    scene.add(bank);
  }
  scene.add(place("bridge", models, 12, 27.5, -24));
  const plotPaints = [new THREE.MeshStandardMaterial({ color: 0xaee477, roughness: 1 }),
    new THREE.MeshStandardMaterial({ color: 0xb7df77, roughness: 1 })];
  for (const z of Z) for (const x of X) {
    const plot = new THREE.Mesh(new THREE.BoxGeometry(8.0, .08, 6.9), plotPaints[(x + z) % 2 ? 0 : 1]);
    plot.position.set(x, 0, z);
    plot.receiveShadow = true;
    scene.add(plot);
  }
  for (const z of [-15, -7, 1, 9, 17]) {
    const road = new THREE.Mesh(new THREE.BoxGeometry(45, .07, .9), pathPaint);
    road.position.set(0, .01, z);
    road.receiveShadow = true;
    scene.add(road);
  }
  for (const x of [-22.5, -13.5, -4.5, 4.5, 13.5, 22.5]) {
    const road = new THREE.Mesh(new THREE.BoxGeometry(.95, .07, 33), pathPaint);
    road.position.set(x, .01, 1);
    road.receiveShadow = true;
    scene.add(road);
  }
  for (const [x, z, radius] of [[-9, -3, 3.5], [9, 13, 3.2], [-24, 4, 2.6], [18, -11, 2.4]]) {
    frostPatch(scene, x, z, radius);
  }
  for (let x = -28; x <= 23; x += 4.2) scene.add(place("wall", models, 4.2, x, -20));
  for (const [x, z, width] of [[-28, -7, 4.5], [-28, 5, 4.1], [-27, 14, 4.4],
    [-18, -24, 4.1], [-7, -24, 3.8], [6, -24, 4.2], [18, -24, 3.7]]) {
    scene.add(place("pavilion", models, width, x, z, 0, x < -20 ? 0x2ca7ab : 0xe89d32));
  }
  for (const [x, z] of [[-25, -16], [-26, -2], [-25, 10], [-20, 21], [-10, 21],
    [1, 21], [11, 21], [19, 21], [-2, -25], [9, -25]]) {
    scene.add([[-26, -2], [-20, 21], [11, 21]].some(([fx, fz]) => fx === x && fz === z)
      ? frostTree(models, 3.8, x, z) : place("blossom", models, 3.6, x, z));
  }
  for (const [x, z, size] of [[-26, 4, .95], [18, 17, .85], [-18, -11, .78]]) {
    crystalCluster(scene, x, z, size);
  }
  for (const [x, z, name, width] of [
    [-26, -13, "blossom", 5.5], [-25, 2, "bamboo", 4.8],
    [-27, 17, "blossom", 5.3], [22, -14, "bamboo", 4.8],
    [23, 17, "blossom", 5.5], [13, -21, "bamboo", 4.3],
    [-4, -21, "blossom", 5.0], [-13, -20, "bamboo", 3.4],
  ]) scene.add(place(name, models, width, x, z));
  for (const [x, z] of [[-29, -3], [-29, 9]]) {
    scene.add(place("pavilion", models, 4.2, x, z));
    scene.add(place("table", models, 1.7, x, z + 2));
    scene.add(place("silkLantern", models, 1.3, x + 2.0, z + 1));
  }
  for (const [x, z] of [[-21, -6], [-4, 10], [12, -8], [19, 10]]) {
    scene.add(place("gardenLantern", models, 1.6, x, z));
  }
  for (const [x, z] of [[25.3, -12], [29.1, 16]]) scene.add(place("lotus", models, 2.4, x, z));
  const ripplePaint = new THREE.MeshBasicMaterial({ color: 0xa5f1f3, transparent: true, opacity: .67 });
  for (let index = 0; index < 19; index++) {
    const ripple = new THREE.Mesh(new THREE.PlaneGeometry(index % 3 ? 1.3 : 1.9, .075), ripplePaint);
    ripple.rotation.x = -Math.PI / 2;
    ripple.position.set(24.2 + index % 4 * 1.65, .045, -23 + index * 2.7);
    scene.add(ripple);
  }
  for (const [x, z] of [[-12, 17], [3, -14], [15, 2]]) scene.add(place("bench", models, 2.0, x, z));
  for (const [x, z, color] of [
    [-22, -7, 0xc36753], [-14, 4, 0x578d96], [-5, 11, 0xc8944f],
    [1, -9, 0x8f6aa7], [10, 8, 0xa24947], [20, 4, 0x5d96a1],
    [-2, 17, 0x7d9f64], [15, -13, 0xd78969],
  ]) {
    const person = villager(color);
    person.position.set(x, .1, z);
    person.scale.setScalar(1.4);
    scene.add(person);
  }
  for (const [x, z, scale] of [[-11, -5, .55], [4, 9, .38], [25, 4, .42]]) {
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(scale), icePaint);
    crystal.position.set(x, scale + .22, z);
    crystal.rotation.z = .18;
    scene.add(crystal);
  }
}

function positionFor(slot) {
  return new THREE.Vector3(X[slot % 6], 0, Z[Math.floor(slot / 6)]);
}

export function mountCityScene(container, callbacks) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch (error) {
    callbacks.onError(error);
    return { failed: true, update() {}, dispose() {} };
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.className = "town-canvas";
  renderer.domElement.setAttribute("aria-label", "可建造的瑄宝王国地图");
  container.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xaee8f7);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8cba75, 1.35));
  const sun = new THREE.DirectionalLight(0xffe5ad, 2.05);
  sun.position.set(-25, 48, 30);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -48;
  sun.shadow.camera.right = 48;
  sun.shadow.camera.top = 48;
  sun.shadow.camera.bottom = -48;
  sun.shadow.normalBias = .035;
  scene.add(sun);

  const camera = new THREE.OrthographicCamera(-25, 25, 19, -19, .1, 200);
  camera.position.set(37, 42, 58);
  camera.lookAt(3, 0, 2);
  const models = new Map();
  const dynamic = new THREE.Group();
  scene.add(dynamic);
  const hitTargets = [];
  for (let slot = 0; slot < 24; slot++) {
    if (slot % 6 === 5) continue;
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 7.0), hitPaint);
    hit.rotation.x = -Math.PI / 2;
    hit.position.copy(positionFor(slot));
    hit.position.y = .23;
    hit.userData.slot = slot;
    scene.add(hit);
    hitTargets.push(hit);
  }

  let current = null;
  let loaded = false;
  let frame = 0;
  let disposed = false;
  const draw = () => {
    if (frame || disposed) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      renderer.render(scene, camera);
    });
  };
  let pointerDown;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const projectSlot = slot => {
    const position = positionFor(slot);
    position.y = 1.5;
    position.project(camera);
    const rect = renderer.domElement.getBoundingClientRect();
    return { x: rect.left + (position.x + 1) * rect.width / 2,
      y: rect.top + (1 - position.y) * rect.height / 2 };
  };
  const onPointerDown = event => { pointerDown = [event.clientX, event.clientY]; };
  const onPointerUp = event => {
    if (!pointerDown || Math.hypot(event.clientX - pointerDown[0], event.clientY - pointerDown[1]) > 12) return;
    pointerDown = null;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(hitTargets, false)[0];
    if (!hit || !current) return;
    const slot = hit.object.userData.slot;
    const building = current.state.buildings.find(item => item.slot === slot);
    if (building) callbacks.onBuilding(building.id, projectSlot(slot));
    else callbacks.onSlot(slot);
  };
  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  renderer.domElement.addEventListener("pointerup", onPointerUp);

  function update(state, selectedType, movingId, selectedId) {
    current = { state, selectedType, movingId, selectedId };
    if (!loaded) return;
    dynamic.clear();
    for (const building of state.buildings) {
      const position = positionFor(building.slot);
      const group = modelGroup(building.type, models);
      group.position.copy(position);
      dynamic.add(group);
    }
    const moving = state.buildings.find(item => item.id === movingId);
    for (let slot = 0; slot < 24; slot++) {
      if (slot % 6 === 5) continue;
      const allowed = selectedType ? canPlace(state, selectedType, slot)
        : moving ? canPlace(state, moving.type, slot, moving.id) : false;
      if (!allowed) continue;
      const ring = new THREE.Mesh(ringGeometry, ringPaint);
      ring.rotation.x = -Math.PI / 2;
      ring.position.copy(positionFor(slot));
      ring.position.y = .24;
      dynamic.add(ring);
    }
    draw();
  }

  const resize = () => {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const aspect = width / height;
    const span = aspect < 1 ? 51 : 39;
    const panel = container.closest(".city-scene")?.querySelector(".city-panel");
    const shift = panel && getComputedStyle(panel).position === "absolute" ? 5 : 0;
    camera.position.set(37 + shift, 42, 58);
    camera.lookAt(3 + shift, 0, 2);
    camera.left = -span * aspect / 2;
    camera.right = span * aspect / 2;
    camera.top = span / 2;
    camera.bottom = -span / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    const active = current?.state.buildings.find(item => item.id === (current.selectedId || current.movingId));
    if (active) callbacks.onAnchor?.(projectSlot(active.slot));
    draw();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  loadModels().then(loadedModels => {
    if (disposed) return;
    for (const [name, model] of loadedModels) models.set(name, model);
    ground(scene, models);
    loaded = true;
    if (current) update(current.state, current.selectedType, current.movingId);
    try { makeThumbnails(models); } catch (error) { console.warn("建筑缩略图暂不可用", error); }
    callbacks.onReady();
  }).catch(error => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    renderer.dispose();
    renderer.domElement.remove();
    callbacks.onError(error);
  });

  return {
    update,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
