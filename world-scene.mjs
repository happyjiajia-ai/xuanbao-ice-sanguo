import * as THREE from "./vendor/three.module.js";
import { buildingFor, tree, villager } from "./town-scene.mjs";

const surface = (color, extras = {}) => new THREE.MeshStandardMaterial({ color, roughness: .78, ...extras });
const grass = surface(0x83c76f);
const meadow = surface(0xa4d68b);
const earth = surface(0x9c7656);
const road = surface(0xf0d4a4);
const stone = surface(0xbec6aa);
const blue = surface(0x47afd1, { roughness: .35 });
const ice = surface(0xb3eff5, { roughness: .18, metalness: .06, emissive: 0x4caabd, emissiveIntensity: .18 });
const dark = surface(0x658875);

function mesh(parent, shape, paint, x, y, z) {
  const item = new THREE.Mesh(shape, paint);
  item.position.set(x, y, z);
  item.castShadow = true;
  item.receiveShadow = true;
  parent.add(item);
  return item;
}

function box(parent, x, y, z, w, h, d, paint) {
  return mesh(parent, new THREE.BoxGeometry(w, h, d), paint, x, y, z);
}

function disc(parent, x, y, z, radius, paint) {
  const item = mesh(parent, new THREE.CircleGeometry(radius, 30), paint, x, y, z);
  item.rotation.x = -Math.PI / 2;
  return item;
}

function place(parent, item, x, z, scale = 1, rotation = 0) {
  item.position.set(x, .15, z);
  item.scale.setScalar(scale);
  item.rotation.y = rotation;
  parent.add(item);
  return item;
}

function riverStrip(parent) {
  const nodes = [
    [3.0, -6.5], [3.6, -4.3], [3.35, -2.3], [4.0, -.3],
    [3.55, 1.7], [4.1, 3.7], [3.55, 6.4],
  ];
  const vertices = [];
  const banks = [];
  for (let i = 0; i < nodes.length; i++) {
    const [x, z] = nodes[i];
    vertices.push(x - .7, .19, z, x + .7, .19, z);
    banks.push(x - .79, .205, z, x + .79, .205, z);
  }
  const indices = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    const n = i * 2;
    indices.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const river = mesh(parent, geometry, new THREE.MeshStandardMaterial({ color: 0x4eafd0, roughness: .34, side: THREE.DoubleSide }), 0, 0, 0);
  river.receiveShadow = false;
  for (const side of [-1, 1]) {
    const path = nodes.map(([x, z]) => new THREE.Vector3(x + side * .72, .22, z));
    mesh(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path), 42, .035, 5, false), ice, 0, 0, 0);
  }
  return river;
}

function path(parent, points, radius = .17) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, .22, z)));
  const line = mesh(parent, new THREE.TubeGeometry(curve, 28, radius, 7, false), road, 0, 0, 0);
  line.castShadow = false;
  return line;
}

function camp(parent, x, z) {
  const tent = new THREE.Group();
  const tentPaint = surface(0xc75e4d);
  const cream = surface(0xf6e0b1);
  mesh(tent, new THREE.ConeGeometry(.9, 1.25, 4), tentPaint, 0, .65, 0).rotation.y = Math.PI / 4;
  box(tent, 0, .13, 0, 1.6, .22, 1.5, cream);
  box(tent, 0, .56, .77, .33, .7, .06, surface(0x805344));
  place(parent, tent, x, z, .84);
  place(parent, buildingFor("flag"), x + 1.08, z - .55, .55);
}

function sceneContent(world, mode) {
  disc(world, 0, -.62, 0, 30, surface(0x8cc8d8, { roughness: .25 }));
  const base = mesh(world, new THREE.CylinderGeometry(8.7, 8.9, .76, 72), earth, 0, -.33, 0);
  base.scale.z = .73;
  const top = mesh(world, new THREE.CylinderGeometry(8.67, 8.67, .09, 72), grass, 0, .09, 0);
  top.scale.z = .73;
  for (const [x, z, r] of [[-5.7, -2.5, 1.5], [-1.8, 3.7, 1.4], [1.7, -4, 1.2], [5.1, 2.5, 1.4]]) {
    disc(world, x, .17, z, r, meadow);
  }
  riverStrip(world);
  path(world, [[-6, 2], [-3.8, 1.3], [-1.7, 0], [.4, -.4], [2.5, 0]]);
  path(world, [[-3.4, 1.4], [-2.2, 3], [.4, 3.9], [1.7, 3.5]]);
  path(world, [[-.2, -.3], [.2, -2.1], [1.4, -3.5], [2.6, -4.1]]);

  place(world, buildingFor("hall"), -1.15, .05, mode === "battle" ? 1.05 : 1.10);
  place(world, buildingFor("home"), -5.5, 1.85, .83, -.18);
  place(world, buildingFor("home"), -4.6, 2.35, .64, .2);
  place(world, buildingFor("farm"), -4.9, 3.6, .73);
  place(world, buildingFor("dock"), 3.25, -.2, .84, Math.PI / 2);
  place(world, buildingFor("market"), 2.15, -3.55, .7, -.1);
  camp(world, .3, -3.6);
  const bridge = box(world, 3.65, .31, 2.0, 2.25, .20, .80, surface(0x9f6849));
  bridge.rotation.y = -.12;
  for (const dx of [-.95, .95]) for (const dz of [-.32, .32]) {
    mesh(world, new THREE.CylinderGeometry(.055, .055, .45, 8), surface(0x8a5b43), 3.65 + dx, .55, 2 + dz);
  }

  const trees = [];
  for (const [x, z, scale, pink] of [
    [-6.5, -2.5, .88, true], [-5.6, -3.75, .95, true], [-4.0, -4.2, .75, false],
    [-4.35, -.7, .9, true], [-6, 3.6, .88, false], [-2.0, 4.9, .94, true],
    [.5, 4.5, .70, false], [1.2, 1.7, .87, true], [5.65, -2.3, .85, false],
    [6.2, 3.1, .91, true], [5.25, 4.45, .66, false],
  ]) trees.push(place(world, tree(pink, scale), x, z));

  for (const [x, z] of [[-6.1, .5], [-2.7, -1.7], [-3.4, 3.4], [.75, 2.9], [5.55, .25]]) {
    const rock = mesh(world, new THREE.DodecahedronGeometry(.35, 0), stone, x, .35, z);
    rock.scale.y = .56;
    disc(world, x + .32, .18, z + .1, .26, meadow);
  }
  for (const [x, z] of [[-4.6, 1.32], [-2.4, .72], [1.2, -2.52], [2.38, -3.72], [2.45, 1.6]]) {
    place(world, villager([0xe08b64, 0x6caab6, 0xa975ab][Math.abs(Math.floor(x)) % 3]), x, z, .67);
  }
  if (mode === "battle") {
    for (const [x, z] of [[-2.6, 2.5], [-1.7, 2.25], [-.7, 2.0]]) {
      place(world, buildingFor("flag"), x, z, .57);
    }
    for (const [x, z] of [[2.2, -1.7], [1.6, -2.2]]) {
      const crystal = mesh(world, new THREE.OctahedronGeometry(.35, 0), ice, x, .43, z);
      crystal.rotation.z = .21;
    }
  }
  return { trees };
}

export function mountWorldScene(container, mode = "explore") {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = "world-canvas";
  renderer.domElement.setAttribute("aria-hidden", "true");
  container.prepend(renderer.domElement);
  container.classList.add("has-3d");

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xaee6f0);
  const camera = new THREE.OrthographicCamera(-9, 9, 6, -6, .1, 100);
  camera.position.set(9, 14, 18);
  camera.lookAt(0, .1, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x78a880, 2));
  const sun = new THREE.DirectionalLight(0xffe8b3, 2.8);
  sun.position.set(-6, 14, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -12; sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 12; sun.shadow.camera.bottom = -12;
  scene.add(sun);

  const { trees } = sceneContent(scene, mode);
  const resize = () => {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const aspect = width / height;
    const span = Math.max(13, Math.min(19, 12.7 / Math.max(.8, aspect)));
    camera.left = -span * aspect / 2;
    camera.right = span * aspect / 2;
    camera.top = span / 2;
    camera.bottom = -span / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  let frame;
  const start = performance.now();
  function animate(now) {
    const elapsed = (now - start) / 1000;
    trees.forEach((plant, index) => { plant.rotation.z = Math.sin(elapsed * 1.1 + index) * .015; });
    renderer.render(scene, camera);
    frame = requestAnimationFrame(animate);
  }
  frame = requestAnimationFrame(animate);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    scene.traverse(item => { if (item.geometry) item.geometry.dispose(); });
    renderer.dispose();
    renderer.domElement.remove();
    container.classList.remove("has-3d");
  };
}
