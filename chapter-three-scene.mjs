import * as THREE from "./vendor/three.module.js";
import { loadCityModels, cityModel, cityBuilding, cityFrostTree } from "./design/city-glb-scene.mjs?v=18";
import { villager } from "./town-scene.mjs";

const material = color => new THREE.MeshStandardMaterial({ color, roughness: .78 });

export function mountChapterThreeScene(container) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" }); }
  catch { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.domElement.className = "c3-world-canvas";
  renderer.domElement.style.visibility = "hidden";
  renderer.domElement.setAttribute("aria-hidden", "true");
  container.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xa9e5f3);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x80aa68, 1.45));
  const sun = new THREE.DirectionalLight(0xffe2a0, 2.2);
  sun.position.set(-30, 54, 35);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -70; sun.shadow.camera.right = 70;
  sun.shadow.camera.top = 70; sun.shadow.camera.bottom = -70;
  scene.add(sun);
  const camera = new THREE.OrthographicCamera(-60, 60, 40, -40, .1, 240);
  const geometries = [];
  const paintedMaterials = [];
  let disposed = false;
  let frame = 0;
  const paint = (geometry, color, x, y, z, parent = scene) => {
    geometries.push(geometry);
    const finish = material(color);
    paintedMaterials.push(finish);
    const object = new THREE.Mesh(geometry, finish);
    object.position.set(x, y, z);
    object.castShadow = true;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  };
  const model = (models, name, width, x, z, rotation = 0, roofColor = null) => {
    const object = cityModel(name, models, width, x, z, rotation, roofColor);
    scene.add(object);
    return object;
  };
  const draw = () => {
    if (disposed || frame) return;
    frame = requestAnimationFrame(() => { frame = 0; renderer.render(scene, camera); });
  };
  const resize = () => {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const aspect = width / height;
    const span = aspect < 1 ? 72 : 86;
    camera.left = -span / 2;
    camera.right = span / 2;
    camera.top = span / aspect / 2;
    camera.bottom = -span / aspect / 2;
    camera.position.set(aspect < 1 ? -2 : 0, 64, aspect < 1 ? 86 : 76);
    camera.lookAt(-11, 0, 0);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);

  loadCityModels().then(models => {
    if (disposed) return;
    const groundGeometry = new THREE.PlaneGeometry(120, 110, 48, 44);
    const groundPositions = groundGeometry.getAttribute("position");
    const grassColors = [];
    for (let index = 0; index < groundPositions.count; index++) {
      const x = groundPositions.getX(index);
      const z = groundPositions.getY(index);
      groundPositions.setZ(index, Math.sin(x * .14) * Math.cos(z * .12) * .02);
      const shade = .93 + Math.sin(x * .21 + z * .15) * .045 + Math.cos(z * .27) * .025;
      const color = new THREE.Color(0xb9df79).multiplyScalar(shade);
      grassColors.push(color.r, color.g, color.b);
    }
    groundGeometry.setAttribute("color", new THREE.Float32BufferAttribute(grassColors, 3));
    groundGeometry.computeVertexNormals();
    groundGeometry.rotateX(-Math.PI / 2);
    geometries.push(groundGeometry);
    const groundMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
    paintedMaterials.push(groundMaterial);
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.position.set(-20, -.05, 0);
    ground.castShadow = false;
    ground.receiveShadow = true;
    scene.add(ground);
    const riverGeometry = new THREE.PlaneGeometry(47, 115, 20, 48);
    const riverPositions = riverGeometry.getAttribute("position");
    const riverColors = [];
    for (let index = 0; index < riverPositions.count; index++) {
      const x = riverPositions.getX(index);
      const z = riverPositions.getY(index);
      const shade = .91 + Math.sin(x * .24 + z * .13) * .055 + Math.cos(z * .2) * .025;
      const color = new THREE.Color(0x268fc4).multiplyScalar(shade);
      riverColors.push(color.r, color.g, color.b);
    }
    riverGeometry.setAttribute("color", new THREE.Float32BufferAttribute(riverColors, 3));
    riverGeometry.rotateX(-Math.PI / 2);
    geometries.push(riverGeometry);
    const riverMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .04, side: THREE.DoubleSide });
    paintedMaterials.push(riverMaterial);
    const river = new THREE.Mesh(riverGeometry, riverMaterial);
    river.position.set(34, .01, 0);
    river.castShadow = false;
    scene.add(river);
    for (const x of [10, 57]) {
      const bank = paint(new THREE.PlaneGeometry(3, 115), 0xe9c98d, x, .02, 0);
      bank.rotation.x = -Math.PI / 2;
      bank.castShadow = false;
    }
    const ripples = new THREE.MeshBasicMaterial({ color: 0xc3f4ee, transparent: true, opacity: .7, side: THREE.DoubleSide });
    paintedMaterials.push(ripples);
    for (const [x, z, radius] of [[26, -30, 2.5], [38, -15, 3], [31, 9, 2], [44, 29, 3.2]]) {
      const geometry = new THREE.RingGeometry(radius, radius + .09, 32);
      geometries.push(geometry);
      const ring = new THREE.Mesh(geometry, ripples);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(x, .08, z);
      scene.add(ring);
    }
    for (const [x, z, w, h] of [[-16, 5, 70, 4], [-29, -13, 35, 3], [-27, 25, 39, 3], [1, 5, 25, 3]]) {
      const path = paint(new THREE.PlaneGeometry(w, h), 0xf4d7a1, x, .04, z);
      path.rotation.x = -Math.PI / 2;
      path.castShadow = false;
    }
    for (const [radius, color, y] of [[10, 0xc69965, .045], [9.2, 0xedd3a0, .055]]) {
      const terrace = paint(new THREE.CircleGeometry(radius, 48), color, -20, y, 3);
      terrace.rotation.x = -Math.PI / 2;
      terrace.castShadow = false;
    }
    for (const [x, z] of [[-27, -1], [-23, -5], [-16, -5], [-12, 1], [-13, 8], [-20, 12], [-28, 8]]) {
      const stone = paint(new THREE.CircleGeometry(.5, 8), 0xe4c48f, x, .061, z);
      stone.rotation.x = -Math.PI / 2;
      stone.castShadow = false;
    }
    for (const [x, z, width] of [[19, -34, 3], [26, -25, 4], [20, -5, 3.5], [28, 5, 4], [21, 23, 3], [27, 38, 3.7]]) {
      const wave = paint(new THREE.PlaneGeometry(width, .16), 0x73c9d8, x, .09, z);
      wave.rotation.x = -Math.PI / 2;
      wave.castShadow = false;
    }
    model(models, "pavilion", 8.5, -23, -8, 0, 0xd46242);
    model(models, "pavilion", 5.2, -41, -21, .12, 0xf0ae3c);
    model(models, "pavilion", 5.3, -39, 27, -.14, 0x2aa4a8);
    model(models, "pavilion", 4.4, -4, 27, .08, 0xf0af3e);
    const lookout = new THREE.Group();
    lookout.position.set(-7, .08, 9);
    lookout.rotation.y = -.12;
    scene.add(lookout);
    paint(new THREE.BoxGeometry(6.5, .65, 6.5), 0xb1a486, 0, .32, 0, lookout);
    for (const x of [-2, 2]) for (const z of [-2, 2]) {
      paint(new THREE.BoxGeometry(.42, 5.5, .42), 0x86583c, x, 3.35, z, lookout);
    }
    paint(new THREE.BoxGeometry(5.9, .35, 5.9), 0xc48a55, 0, 5.95, 0, lookout);
    for (const x of [-2.4, 2.4]) for (const z of [-2.4, 2.4]) {
      paint(new THREE.BoxGeometry(.18, 1.2, .18), 0x9d6542, x, 6.7, z, lookout);
    }
    for (const z of [-2.4, 2.4]) paint(new THREE.BoxGeometry(5, .15, .18), 0x9d6542, 0, 7.1, z, lookout);
    for (const x of [-2.4, 2.4]) paint(new THREE.BoxGeometry(.18, .15, 5), 0x9d6542, x, 7.1, 0, lookout);
    paint(new THREE.BoxGeometry(7.2, .22, 7.2), 0xe3b763, 0, 7.55, 0, lookout);
    const roof = paint(new THREE.ConeGeometry(5, 2.5, 4), 0x2b9da6, 0, 8.85, 0, lookout);
    roof.rotation.y = Math.PI / 4;
    paint(new THREE.SphereGeometry(.35, 12, 8), 0xf2c45a, 0, 10.2, 0, lookout);
    for (let step = 0; step < 6; step++) {
      paint(new THREE.BoxGeometry(2.1, .18, .52), 0xc9955f, 0, .85 + step * .83, 4.1 - step * .4, lookout);
    }
    const scope = paint(new THREE.CylinderGeometry(.3, .38, 2.1, 10), 0xd9a958, 2.6, 6.65, 0, lookout);
    scope.rotation.z = Math.PI / 2;
    const watcher = villager(0x577fa4);
    watcher.position.set(0, 6.1, .2);
    watcher.scale.setScalar(1.18);
    lookout.add(watcher);
    model(models, "gate", 4.2, -20, 19, 0, 0xe8a23b);
    model(models, "table", 4.1, -20, -1);
    const councilTable = paint(new THREE.CylinderGeometry(3.7, 3.9, .25, 10), 0x9f633f, -20, .8, 3);
    councilTable.castShadow = true;
    const mapPaper = paint(new THREE.PlaneGeometry(4.8, 3), 0xf6e7bf, -20, .94, 3);
    mapPaper.rotation.x = -Math.PI / 2;
    mapPaper.rotation.z = -.14;
    for (const [x, z, color] of [[-22, 2.1, 0xaf4f3e], [-18.4, 2.5, 0x4c9988], [-20.3, 4.1, 0x7ab8bf]]) {
      paint(new THREE.CylinderGeometry(.34, .34, .16, 16), color, x, 1.07, z);
    }
    model(models, "table", 2.1, -39, 20);
    model(models, "chest", 1.8, -34, 23);
    model(models, "chest", 1.8, -31, 23);
    model(models, "gardenLantern", 2, -28, 5);
    model(models, "gardenLantern", 2, 5, -17);
    for (const [x, z] of [[-42, 21], [-36, 30], [-33, 17]]) model(models, "chest", 1.3, x, z);
    model(models, "planter", 1.6, -45, 25);
    model(models, "planter", 1.6, -34, 30);
    const noticePosts = [[-38.6, 14], [-34.6, 14]];
    for (const [x, z] of noticePosts) paint(new THREE.CylinderGeometry(.11, .13, 2.8, 8), 0x875e3e, x, 1.4, z);
    const notice = paint(new THREE.BoxGeometry(4.5, 2.4, .2), 0xe8c78e, -36.6, 2.5, 14);
    notice.rotation.y = -.12;
    const paper = paint(new THREE.PlaneGeometry(3.5, 1.5), 0xfff5d6, -36.6, 2.5, 14.15);
    paper.rotation.y = -.12;
    for (const [x, z, color] of [[-29, -15, 0xd36948], [-13, -17, 0x2d9e9e], [-27, 12, 0xe9b14d]]) {
      paint(new THREE.CylinderGeometry(.08, .1, 4, 8), 0x8b6a46, x, 2.1, z);
      const flag = paint(new THREE.PlaneGeometry(2.5, 1.7), color, x + 1.2, 3.45, z);
      flag.material.side = THREE.DoubleSide;
      flag.rotation.y = .2;
    }
    for (const [x, z] of [[-34, -8], [-13, -8], [-48, -21], [-44, 29], [-7, 29], [2, -24]]) model(models, "banner", 3, x, z);
    for (const [x, z] of [[-50, -7], [-45, 11], [-42, -32], [-31, 34], [-5, 36], [0, -34]]) {
      scene.add(x % 2 ? cityFrostTree(models, 4, x, z) : cityModel("blossom", models, 4, x, z));
    }
    for (const [x, z] of [[-53, 4], [-37, 35], [-14, -25], [6, 15]]) model(models, "bamboo", 4, x, z);
    for (const [x, z] of [[8, -34], [8, -3], [10, 33]]) model(models, "lotus", 1.9, x, z);
    for (const [x, z, color] of [[-18, -5, 0xd68158], [-25, -4, 0x5c9daa], [-39, 26, 0xc18f4a], [-4, 25, 0x8b79b0]]) {
      const person = villager(color);
      person.position.set(x, .1, z);
      person.scale.setScalar(1.6);
      scene.add(person);
    }
    const dock = cityBuilding("dock", models);
    dock.position.set(8, .05, -13);
    dock.scale.setScalar(1.65);
    scene.add(dock);
    const northDock = cityBuilding("dock", models);
    northDock.position.set(9, .05, 20);
    northDock.rotation.y = Math.PI;
    northDock.scale.setScalar(1.12);
    scene.add(northDock);
    for (const [x, z] of [[10, -20], [12, -10], [11, 16], [13, 24]]) {
      paint(new THREE.CylinderGeometry(.11, .14, 1.75, 8), 0x805940, x, .9, z);
    }
    const boatAt = (x, z, clothColor, size) => {
      const boat = new THREE.Group();
      boat.position.set(x, 0, z);
      boat.scale.setScalar(size);
      scene.add(boat);
      const hull = paint(new THREE.CapsuleGeometry(1.45, 5.2, 4, 10), 0x9b5b3a, 0, .72, 0, boat);
      hull.rotation.x = Math.PI / 2;
      hull.scale.y = .8;
      paint(new THREE.BoxGeometry(2.35, .18, 6.5), 0xe1b981, 0, 1.1, 0, boat);
      paint(new THREE.CylinderGeometry(.09, .12, 5.3, 8), 0x835634, 0, 3.65, 0, boat);
      const sail = paint(new THREE.PlaneGeometry(3.3, 3.2), clothColor, .05, 3.9, -.15, boat);
      sail.material.side = THREE.DoubleSide;
      const band = paint(new THREE.PlaneGeometry(3.3, .34), 0xf1e5c4, .05, 4.5, -.12, boat);
      band.material.side = THREE.DoubleSide;
    };
    boatAt(22, -15, 0xe7aa46, 1);
    boatAt(24, 20, 0x45a9ad, .78);
    for (const [x, z] of [[5, 5], [2, -4], [7, 26]]) {
      const ice = paint(new THREE.OctahedronGeometry(1.2), 0x9be7f0, x, 1.4, z);
      ice.rotation.z = .18;
    }
    for (const [x, z, scale] of [[-26, 12, 1], [-5, 4, .85], [8, 16, 1.15], [4, -27, .9]]) {
      const crystal = paint(new THREE.OctahedronGeometry(scale), 0x9ceaf1, x, scale + .15, z);
      crystal.rotation.z = .22;
    }
    renderer.domElement.style.visibility = "visible";
    container.classList.add("has-3d");
    resize();
  }).catch(error => {
    if (disposed) return;
    console.error("江东水寨模型加载失败", error);
    renderer.domElement.remove();
  });

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    geometries.forEach(geometry => geometry.dispose());
    paintedMaterials.forEach(finish => finish.dispose());
    renderer.dispose();
    renderer.domElement.remove();
    container.classList.remove("has-3d");
  };
}
