import * as THREE from "./vendor/three.module.js";
import { loadCityModels, cityModel, cityBuilding, cityFrostTree } from "./design/city-glb-scene.mjs?v=18";
import { villager } from "./town-scene.mjs";

const paint = (color, options = {}) => new THREE.MeshStandardMaterial({ color, roughness: .85, ...options });
const meadow = paint(0xb4df72);
const roadEdge = paint(0xcda96f);
const road = paint(0xf2d6a2);
const bank = paint(0xe3c890);
const water = paint(0x218bc1, { roughness: .25, metalness: .04, side: THREE.DoubleSide });
const ice = paint(0x98eaf4, { roughness: .22, emissive: 0x3599ac, emissiveIntensity: .18 });
const rock = paint(0xb4aa87);
const ripple = new THREE.MeshBasicMaterial({ color: 0xb5f3f0, transparent: true, opacity: .7, side: THREE.DoubleSide });
const safeRoute = new THREE.MeshBasicMaterial({ color: 0xffbd47, transparent: true, opacity: .9, side: THREE.DoubleSide });
const frozenWater = paint(0xa6eef7, { roughness: .2, emissive: 0x68bbce, emissiveIntensity: .22, transparent: true, opacity: .87, side: THREE.DoubleSide });

function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(x, y, z);
  object.castShadow = true;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}

function terrain(scene, geometries) {
  const geometry = new THREE.PlaneGeometry(180, 320, 48, 76);
  const positions = geometry.getAttribute("position");
  const colors = [];
  for (let index = 0; index < positions.count; index++) {
    const x = positions.getX(index);
    const z = -positions.getY(index);
    const edge = Math.max(0, Math.abs(x) - 49) / 28 + Math.max(0, Math.abs(z) - 36) / 22;
    positions.setZ(index, Math.min(edge, 2.6) ** 2 * 2.4 + Math.sin(x * .17) * Math.cos(z * .13) * .08);
    const shade = .92 + Math.sin(x * .23 + z * .17) * .035 + Math.cos(z * .36) * .025;
    const color = new THREE.Color(0x9ed65e).multiplyScalar(shade);
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  geometry.rotateX(-Math.PI / 2);
  geometries.push(geometry);
  const ground = mesh(scene, geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
  ground.castShadow = false;
}

function ribbon(parent, points, width, material, y, geometries) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const steps = Math.max(36, points.length * 12);
  const vertices = [];
  const indices = [];
  for (let index = 0; index <= steps; index++) {
    const position = curve.getPoint(index / steps);
    const tangent = curve.getTangent(index / steps);
    const length = Math.hypot(tangent.x, tangent.z) || 1;
    const dx = tangent.z / length * width / 2;
    const dz = -tangent.x / length * width / 2;
    vertices.push(position.x + dx, y, position.z + dz, position.x - dx, y, position.z - dz);
    if (index < steps) {
      const start = index * 2;
      indices.push(start, start + 1, start + 2, start + 1, start + 3, start + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometries.push(geometry);
  const object = mesh(parent, geometry, material);
  object.castShadow = false;
  object.receiveShadow = false;
  return object;
}

function path(scene, points, width, geometries) {
  ribbon(scene, points, width + .45, roadEdge, .065, geometries);
  ribbon(scene, points, width, road, .075, geometries);
}

function addModel(scene, models, name, width, x, z, rotation = 0, roofColor = null) {
  const object = cityModel(name, models, width, x, z, rotation, roofColor);
  scene.add(object);
  return object;
}

function addBuilding(scene, models, type, x, z, scale = 1, rotation = 0) {
  const object = cityBuilding(type, models);
  object.position.set(x, .08, z);
  object.rotation.y = rotation;
  object.scale.setScalar(scale);
  scene.add(object);
  return object;
}

function landscape(scene, models, geometries, mode) {
  terrain(scene, geometries);
  const riverLine = [[24, -160], [26, -88], [23, -37], [25, -21], [22, -5], [24, 9], [20, 26], [24, 48], [27, 90], [25, 160]];
  ribbon(scene, riverLine, 13.6, bank, .07, geometries);
  ribbon(scene, riverLine, 11.7, water, .09, geometries);
  for (let index = 0; index < 24; index++) {
    const z = -42 + index * 3.7;
    const x = 21.5 + Math.sin(z * .11) * 2.6 + (index % 3) * 1.1;
    const mark = mesh(scene, new THREE.PlaneGeometry(index % 3 ? 1.9 : 2.7, .08), ripple, x, .105, z);
    mark.rotation.x = -Math.PI / 2;
    mark.castShadow = false;
    geometries.push(mark.geometry);
  }

  path(scene, [[-15, 8], [-24, 7], [-34, 5], [-43, 5]], 2.5, geometries);
  path(scene, [[-13, 6], [-8, -4], [-5, -14], [-4, -25]], 2.35, geometries);
  path(scene, [[-14, 8], [-18, 14], [-22, 23], [-27, 31]], 2.25, geometries);
  path(scene, [[-9, 6], [0, 5], [10, 2], [21, 2], [34, 2]], 2.8, geometries);
  path(scene, [[-5, -14], [6, -15], [15, -16]], 1.8, geometries);
  path(scene, [[-39, 5], [-42, 11], [-43, 17]], 1.5, geometries);
  path(scene, [[-39, 5], [-45, -5], [-47, -15], [-44, -26]], 1.8, geometries);
  path(scene, [[-4, -24], [4, -28], [12, -27]], 1.6, geometries);

  addModel(scene, models, "bridge", mode === "chapter2" ? 15 : 12, 23.5, 2);
  for (const [x, z] of [[16, -11], [15, 12], [31, -15], [32, 16]]) addModel(scene, models, "lotus", 2.2, x, z);
  for (const [x, z] of [[14, -18], [16, -3], [17, 23], [34, -27], [34, 9]]) addModel(scene, models, "bamboo", 3.4, x, z);
  for (const x of [-54, -43, -31, -19, -7, 6, 14]) addModel(scene, models, "bamboo", 3.8, x, -41);
  for (const x of [-48, -36, -24, -11, 3]) addModel(scene, models, "blossom", 3.5, x, -38);
  addModel(scene, models, "pavilion", 3.5, -42, -40, .08, 0x2ca7ab);
  addModel(scene, models, "pavilion", 3.3, -34, -42, -.12, 0xe8a538);

  const clearings = [[-40, 6, 6], [-5, -23, 7], [-22, 25, 6], [-13, -1, 11]];
  for (const [x, z, size] of clearings) {
    const patch = mesh(scene, new THREE.CircleGeometry(size, 40), meadow, x, .035, z);
    patch.rotation.x = -Math.PI / 2;
    patch.scale.y = .75;
    patch.castShadow = false;
    geometries.push(patch.geometry);
  }

  for (const [x, z, scale] of [[-55, -17, 5], [-52, 24, 4], [4, 30, 3.8], [39, -5, 4.5]]) {
    const stone = mesh(scene, new THREE.DodecahedronGeometry(1, 0), rock, x, scale * .28, z);
    stone.scale.set(scale, scale * .48, scale * .8);
    geometries.push(stone.geometry);
  }
  for (const [x, z, size] of [[-19, 19, .58], [-3, 6, .48], [13, -8, .52]]) {
    const crystal = mesh(scene, new THREE.OctahedronGeometry(size, 0), ice, x, size + .12, z);
    crystal.rotation.z = .18;
    geometries.push(crystal.geometry);
  }
}

function city(scene, models) {
  for (const x of [-23, -18, -13, -8]) addModel(scene, models, "wall", 5.2, x, -13);
  for (const z of [-9, -4, 1, 6]) {
    addModel(scene, models, "wall", 5.2, -25, z, Math.PI / 2);
    addModel(scene, models, "wall", 5.2, -5.5, z, Math.PI / 2);
  }
  addModel(scene, models, "wall", 6, -23, 9);
  addModel(scene, models, "wall", 6, -6, 9);
  addBuilding(scene, models, "gate", -14, 9, 1);
  addBuilding(scene, models, "hall", -15, -5, 1.08);
  addBuilding(scene, models, "home", -20.5, 1.5, .93, .16);
  addBuilding(scene, models, "market", -9.2, -3, .9, -.13);
  addModel(scene, models, "gardenLantern", 1.7, -19, 6);
  addModel(scene, models, "gardenLantern", 1.7, -9, 5);
  for (const [x, z] of [[-22, -11], [-7, -12], [-24, 12], [-2, 10]]) {
    scene.add(x < -20 ? cityFrostTree(models, 3.5, x, z) : cityModel("blossom", models, 3.4, x, z));
  }
}

function village(scene, models) {
  for (const [x, z, color, angle] of [
    [-42, 1, 0x2ca7ab, .08], [-36, 0, 0xe6a537, -.14], [-44, 9, 0xe6a537, .18],
    [-37, 12, 0x30a6ad, -.18], [-31.5, 7, 0xe07742, .1],
  ]) addModel(scene, models, "pavilion", 4.1, x, z, angle, color);
  addBuilding(scene, models, "farm", -47, 14, 1.05);
  addModel(scene, models, "well", 1.8, -38, 5);
  addModel(scene, models, "table", 1.6, -34, 3);
  for (const [x, z] of [[-48, -2], [-32, -1], [-46, 18], [-30, 15]]) addModel(scene, models, "blossom", 3.6, x, z);
  for (const [x, z] of [[-41, 6], [-36, 6], [-33, 10]]) addModel(scene, models, "planter", 1.4, x, z);
}

function countryside(scene, models) {
  for (const [x, z, color] of [[-48, -25, 0x30a6ad], [-40, -28, 0xe8a538], [-52, -17, 0xe07742]]) {
    addModel(scene, models, "pavilion", 3.8, x, z, .08, color);
  }
  addBuilding(scene, models, "farm", -47, -12, 1.15);
  for (const [x, z] of [[-37, -19], [-34, -19], [-31, -19], [-37, -16], [-34, -16], [-31, -16]]) {
    addModel(scene, models, "planter", 1.5, x, z);
  }
  for (const [x, z] of [[-54, -32], [-47, -35], [-35, -33], [-27, -29], [-54, -8], [-28, -15]]) {
    addModel(scene, models, "blossom", 3.7, x, z);
  }
  for (const [x, z] of [[-55, -23], [-28, -33], [-26, -19]]) addModel(scene, models, "bamboo", 3.5, x, z);
  addModel(scene, models, "well", 1.8, -44, -20);
}

function camp(scene, models) {
  addModel(scene, models, "pavilion", 6, -4, -25, 0, 0xc95b3f);
  for (const [x, z, angle] of [[-12, -24, .2], [4, -25, -.2], [-8, -32, .35], [2, -32, -.35]]) {
    addModel(scene, models, "pavilion", 3.8, x, z, angle, 0xd48242);
  }
  addModel(scene, models, "gate", 3.9, -3.5, -16, 0, 0xf0b43d);
  for (const [x, z] of [[-15, -20], [7, -20], [-10, -34], [8, -33]]) addModel(scene, models, "banner", 2.3, x, z);
  addModel(scene, models, "table", 2.3, -3, -19);
  for (const [x, z] of [[-7, -20], [-4, -20], [-1, -20], [2, -20]]) addModel(scene, models, "chest", 1.2, x, z);
  for (const [x, z] of [[-17, -31], [11, -27], [-15, -17]]) addModel(scene, models, "bamboo", 3.8, x, z);
}

function forest(scene, models) {
  for (const [x, z] of [
    [-33, 17], [-27, 16], [-18, 15], [-12, 17], [-34, 24], [-27, 27],
    [-15, 28], [-8, 25], [-33, 35], [-24, 36], [-13, 34], [-7, 31],
  ]) addModel(scene, models, "bamboo", 3.8 + (Math.abs(x + z) % 3) * .4, x, z);
  for (const [x, z] of [[-36, 20], [-29, 31], [-19, 22], [-11, 36], [-5, 19]]) addModel(scene, models, "blossom", 4.1, x, z);
  for (const [x, z] of [[-27, 20], [-23, 22], [-19, 24], [-15, 22]]) addModel(scene, models, "planter", 1.5, x, z);
  addModel(scene, models, "bench", 2.5, -22, 28);
  addModel(scene, models, "gardenLantern", 1.6, -17, 19);
  addModel(scene, models, "chest", 1.7, -22, 18);
}

function ferry(scene, models) {
  addBuilding(scene, models, "dock", 16, -16, 1.6);
  addModel(scene, models, "chest", 1.25, 12, -14);
  addModel(scene, models, "pavilion", 4.1, 34, 4, 0, 0xe8a538);
  for (const [x, z] of [[10, -17], [11, 10], [34, -4]]) addModel(scene, models, "gardenLantern", 1.7, x, z);
  for (const [x, z] of [[11, -15], [10, 17], [36, 11]]) addModel(scene, models, "blossom", 3.5, x, z);
  addModel(scene, models, "bench", 2.2, 13, -12);
}

function residents(scene) {
  for (const [x, z, color] of [
    [-37, 5, 0xd17757], [-41, 12, 0x61a5ae], [-16, 4, 0xc68d42], [-11, -1, 0x9c74b4],
    [-4, -18, 0xd17b61], [2, -24, 0x5e9eac], [-22, 21, 0x956db1], [12, 5, 0xd08b53],
  ]) {
    const person = villager(color);
    person.position.set(x, .13, z);
    person.scale.setScalar(1.45);
    scene.add(person);
  }
}

function battleDetails(scene, models, game, geometries) {
  for (const [x, z] of [[6, -5], [9, 9], [13, -2]]) addModel(scene, models, "banner", 2.4, x, z);
  for (const [x, z] of [[6, 2], [9, 2], [12, 2]]) addModel(scene, models, "chest", 1.45, x, z);

  if (game.battle.choices.includes("evacuate")) {
    ribbon(scene, [[-38, 5], [-29, 7], [-20, 8], [-14, 8]], 1.45, safeRoute, .13, geometries);
    for (const [x, z, color] of [[-35, 5, 0xd28a5a], [-29, 7, 0x6caab6], [-22, 8, 0xb17bb4], [-8, 6, 0xd4ae62]]) {
      const person = villager(color);
      person.position.set(x, .13, z);
      person.scale.setScalar(1.45);
      scene.add(person);
    }
  }
  if (game.battle.choices.includes("fortify")) {
    for (const z of [-4, 7]) addModel(scene, models, "wall", 3.6, 11, z, Math.PI / 2);
  }
  const magic = game.battle.choices[1];
  if (magic === "shield" || magic === "freeze") {
    if (magic === "freeze") ribbon(scene, [[22, -7], [23, 1], [23, 9]], 8.8, frozenWater, .15, geometries);
    const positions = magic === "shield" ? [[-2, 5], [4, 4], [10, 4]] : [[18, -1], [21, 2], [19, 5]];
    for (const [x, z] of positions) {
      if (magic === "shield") {
        const ring = mesh(scene, new THREE.RingGeometry(1.35, 1.7, 32), ice, x, .16, z);
        ring.rotation.x = -Math.PI / 2;
        geometries.push(ring.geometry);
      }
      const crystal = mesh(scene, new THREE.OctahedronGeometry(1.35, 0), ice, x, 1.48, z);
      crystal.rotation.z = .18;
      geometries.push(crystal.geometry);
    }
  }
  if (game.battle.finished && game.city.damage) {
    for (const [x, z] of [[-19, 10], [-17, 11], [-14, 10]]) {
      const fragment = mesh(scene, new THREE.DodecahedronGeometry(.37, 0), rock, x, .25, z);
      geometries.push(fragment.geometry);
    }
  }
}

function chapterTwoBoat(scene, models, x, z, length, color, people, geometries) {
  const hull = paint(color, { roughness: .55 });
  const deck = paint(0xf4d49d);
  const trim = paint(people ? 0x2e8f9a : 0xb7732f);
  const sail = paint(people ? 0x59bfc5 : 0xf4c45d, { side: THREE.DoubleSide });
  const boat = new THREE.Group();
  boat.position.set(x, 0, z);
  boat.scale.setScalar(1.35);
  scene.add(boat);
  const width = people ? 4.5 : 3.5;
  const stations = [-.5, -.32, 0, .32, .5].map(value => value * length);
  const halfWidths = [.15, .44, .5, .44, .15].map(value => value * width);
  const sides = [];
  const floor = [];
  const quad = (target, a, b, c, d) => target.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let index = 0; index < stations.length - 1; index++) {
    const z1 = stations[index], z2 = stations[index + 1];
    const w1 = halfWidths[index], w2 = halfWidths[index + 1];
    quad(sides, [-w1, .82, z1], [-w1 * .6, .24, z1], [-w2 * .6, .24, z2], [-w2, .82, z2]);
    quad(sides, [w1, .82, z1], [w2, .82, z2], [w2 * .6, .24, z2], [w1 * .6, .24, z1]);
    quad(sides, [-w1 * .6, .24, z1], [-w2 * .6, .24, z2], [w2 * .6, .24, z2], [w1 * .6, .24, z1]);
    quad(floor, [-w1, .76, z1], [-w2, .76, z2], [w2, .76, z2], [w1, .76, z1]);
  }
  for (const [points, material] of [[sides, hull], [floor, deck]]) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    geometry.computeVertexNormals();
    mesh(boat, geometry, material);
    geometries.push(geometry);
  }
  for (const sign of [-1, 1]) {
    const rail = new THREE.CatmullRomCurve3(stations.map((at, index) => new THREE.Vector3(sign * halfWidths[index], .91, at)));
    const geometry = new THREE.TubeGeometry(rail, 20, .11, 6, false);
    mesh(boat, geometry, trim);
    geometries.push(geometry);
  }
  const mast = mesh(boat, new THREE.CylinderGeometry(.09, .11, people ? 4.2 : 3.5, 8), trim, 0, people ? 2.75 : 2.4, 0);
  geometries.push(mast.geometry);
  const cloth = mesh(boat, new THREE.PlaneGeometry(people ? 3.1 : 2.5, people ? 2.5 : 2), sail, .18, people ? 3.05 : 2.7, -.25);
  geometries.push(cloth.geometry);
  for (const offset of people ? [-2.8, 2.8] : [-1.9, 1.9]) {
    if (people) {
      const passenger = villager(offset < 0 ? 0xd17757 : 0x61a5ae);
      passenger.position.set(0, .78, offset);
      passenger.scale.setScalar(1.5);
      boat.add(passenger);
    } else boat.add(cityModel("chest", models, 1.4, 0, offset));
  }
  const wake = mesh(scene, new THREE.RingGeometry(width * .75, width * .9, 32), ripple, x, .16, z);
  wake.rotation.x = -Math.PI / 2;
  wake.scale.y = length / width * .62;
  geometries.push(wake.geometry);
}

function chapterTwoDetails(scene, models, game, geometries) {
  chapterTwoBoat(scene, models, 23, -22, 10, 0xa95b40, true, geometries);
  chapterTwoBoat(scene, models, 25, 18, 7.2, 0xc58b42, false, geometries);
  for (const [x, z] of [[17, 2], [30, 2]]) addModel(scene, models, "gardenLantern", 2, x, z);
  const chapter = game.chapter2;
  if (chapter?.method === "shield") {
    for (const [x, z] of [[19, -6], [22, -3], [25, 0]]) {
      const crystal = mesh(scene, new THREE.OctahedronGeometry(1.2, 0), ice, x, 1.3, z);
      geometries.push(crystal.geometry);
    }
  }
  if (chapter?.result?.routeOpen) ribbon(scene, [[-13, 7], [-2, 5], [10, 3], [18, 1]], 1.3, safeRoute, .14, geometries);
}

function mountLandscapeScene(container, mode, game) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.className = "world-canvas";
  renderer.domElement.style.visibility = "hidden";
  renderer.domElement.setAttribute("aria-hidden", "true");
  container.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xaee8f7);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8cba75, 1.35));
  const sun = new THREE.DirectionalLight(0xffe5ad, 2.05);
  sun.position.set(-30, 55, 24);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.camera.left = -70; sun.shadow.camera.right = 70;
  sun.shadow.camera.top = 70; sun.shadow.camera.bottom = -70;
  sun.shadow.normalBias = .03;
  scene.add(sun);
  const camera = new THREE.OrthographicCamera(-55, 55, 31, -31, .1, 250);
  camera.position.set(0, 68, 84);
  camera.lookAt(0, 0, 0);
  const geometries = [];
  let frame = 0;
  let disposed = false;

  const draw = () => {
    if (frame || disposed) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      renderer.render(scene, camera);
    });
  };
  const positionChapterTwoMarkers = () => {
    if (mode !== "chapter2" || !container.classList.contains("has-3d")) return;
    const markers = [[".c2-big-boat", 23, 1.2, -22], [".c2-small-boat", 25, 1.2, 18], [".c2-bridge-label", 23.5, 2, 2], [".realm-home", -15, 1, -5]];
    if (container.clientWidth < container.clientHeight) markers.push([".c2-village-label", -39, 1, 6]);
    else {
      container.querySelector(".c2-village-label")?.style.removeProperty("left");
      container.querySelector(".c2-village-label")?.style.removeProperty("top");
    }
    for (const [selector, x, y, z] of markers) {
      const marker = container.querySelector(selector);
      if (!marker) continue;
      const point = new THREE.Vector3(x, y, z).project(camera);
      marker.style.left = `${(point.x + 1) * container.clientWidth / 2}px`;
      marker.style.top = `${(1 - point.y) * container.clientHeight / 2}px`;
    }
  };
  const resize = () => {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const aspect = width / height;
    const widthSpan = mode === "chapter2" ? aspect < 1 ? 115 : 170 : aspect < 1 ? 100 : 160;
    const span = widthSpan / aspect;
    const focusZ = aspect < 1 ? mode === "chapter2" ? 45 : 28 : mode === "explore" ? 0 : 4;
    const panel = mode === "chapter2" && aspect >= 1 ? container.closest(".chapter-two-scene")?.querySelector(".quest-panel") : null;
    const visibleWidth = panel ? Math.min(width, panel.getBoundingClientRect().left - container.getBoundingClientRect().left) : width;
    const focusX = mode === "chapter2" ? aspect < 1 ? -10 : 2 + (width - visibleWidth) * widthSpan / (2 * width) : aspect < 1 ? 0 : 30;
    camera.position.set(focusX, 68, 84 + focusZ);
    camera.lookAt(focusX, 0, focusZ);
    camera.left = -widthSpan / 2; camera.right = widthSpan / 2;
    camera.top = span / 2; camera.bottom = -span / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    positionChapterTwoMarkers();
    draw();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  loadCityModels().then(models => {
    if (disposed) return;
    landscape(scene, models, geometries, mode);
    city(scene, models);
    village(scene, models);
    countryside(scene, models);
    camp(scene, models);
    forest(scene, models);
    ferry(scene, models);
    residents(scene);
    if (mode === "battle") battleDetails(scene, models, game, geometries);
    if (mode === "chapter2") chapterTwoDetails(scene, models, game, geometries);
    renderer.domElement.style.visibility = "visible";
    container.classList.add("has-3d");
    positionChapterTwoMarkers();
    draw();
  }).catch(error => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    geometries.forEach(geometry => geometry.dispose());
    renderer.dispose();
    console.error("城郊地图模型加载失败", error);
    renderer.domElement.remove();
  });

  return () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    geometries.forEach(geometry => geometry.dispose());
    renderer.dispose();
    renderer.domElement.remove();
    container.classList.remove("has-3d");
  };
}

export function mountExploreScene(container) { return mountLandscapeScene(container, "explore", null); }
export function mountBattleScene(container, game) { return mountLandscapeScene(container, "battle", game); }
export function mountChapterTwoScene(container, game) { return mountLandscapeScene(container, "chapter2", game); }
