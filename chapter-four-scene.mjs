import * as THREE from "./vendor/three.module.js";

const colors = {
  water: 0x277e9e, foam: 0xb6e8e4, shore: 0xcbb17c, earth: 0x7a9467,
  hull: 0x73442f, hullLight: 0xaf7249, deck: 0xd4a36e, rope: 0xd9c69a,
  straw: 0xdcc278, ice: 0x9df4ff, wu: 0xc84e37, liu: 0x54a696,
  xuan: 0x7ed9ed, cao: 0x51475c, gold: 0xf4c96b,
};

export function mountChapterFourScene(container, state) {
  if (!container) return null;
  const chapter = state.chapter4 || {};
  const battle = ["fire", "speak", "write", "outcome", "done"].includes(chapter.stage);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" }); }
  catch { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = battle ? 1.05 : 1.2;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.className = "c4-world-canvas";
  renderer.domElement.setAttribute("aria-hidden", "true");
  container.prepend(renderer.domElement);
  container.classList.add("has-3d");

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(battle ? 0x345376 : 0xb1dae6);
  scene.fog = new THREE.FogExp2(battle ? 0x57647a : 0xc5dde4, battle ? .003 : .004);
  const hemi = new THREE.HemisphereLight(battle ? 0xb5d1ed : 0xffffff, 0x537885, battle ? 1.4 : 1.9);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(battle ? 0xffb276 : 0xffe5af, battle ? 1.6 : 2);
  sun.position.set(-25, 46, -13);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -65; sun.shadow.camera.right = 65;
  sun.shadow.camera.top = 65; sun.shadow.camera.bottom = -65;
  scene.add(sun);
  if (battle) {
    const glow = new THREE.PointLight(0xff7133, 5, 31, 1.5);
    glow.position.set(20, 6, -7);
    scene.add(glow);
  }
  const camera = new THREE.OrthographicCamera(-45, 45, 30, -30, .1, 240);
  const geometries = [];
  const materials = [];
  const textures = [];
  const animated = [];
  const mesh = (geometry, color, position, parent = scene, options = {}) => {
    geometries.push(geometry);
    const finish = new THREE.MeshStandardMaterial({ color, roughness: options.roughness ?? .76,
      metalness: options.metalness ?? 0, transparent: Boolean(options.transparent),
      opacity: options.opacity ?? 1, emissive: options.emissive || 0x000000,
      emissiveIntensity: options.emissiveIntensity ?? 0, side: options.side ?? THREE.FrontSide });
    materials.push(finish);
    const object = new THREE.Mesh(geometry, finish);
    object.position.set(...position);
    object.castShadow = options.castShadow ?? true;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  };
  const box = (w, h, d, color, x, y, z, parent = scene, options) =>
    mesh(new THREE.BoxGeometry(w, h, d), color, [x, y, z], parent, options);
  const rod = (radius, length, color, x, y, z, parent = scene, options) =>
    mesh(new THREE.CylinderGeometry(radius, radius, length, 8), color, [x, y, z], parent, options);

  // Several moving wave lengths, bank shallows, and small light glints make the river read as water.
  const riverGeometry = new THREE.PlaneGeometry(112, 102, 72, 64);
  riverGeometry.rotateX(-Math.PI / 2);
  geometries.push(riverGeometry);
  const waterUniforms = { uTime: { value: 0 }, uNight: { value: battle ? 1 : 0 } };
  const waterMaterial = new THREE.ShaderMaterial({ uniforms: waterUniforms, side: THREE.DoubleSide,
    vertexShader: `
      uniform float uTime;
      varying vec2 vRiver;
      varying float vWave;
      void main() {
        vec3 p = position;
        float broad = sin(p.z * .34 + p.x * .13 - uTime * .72) * .16;
        float small = sin(p.z * 1.28 - p.x * .53 + uTime * 1.3) * .045;
        p.y += broad + small;
        vRiver = p.xz;
        vWave = broad + small;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uNight;
      varying vec2 vRiver;
      varying float vWave;
      float waterHash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float waterNoise(vec2 p) {
        vec2 cell = floor(p);
        vec2 blend = fract(p);
        blend = blend * blend * (3.0 - 2.0 * blend);
        return mix(mix(waterHash(cell), waterHash(cell + vec2(1.0, 0.0)), blend.x),
          mix(waterHash(cell + vec2(0.0, 1.0)), waterHash(cell + vec2(1.0, 1.0)), blend.x), blend.y);
      }
      void main() {
        vec2 p = vRiver;
        vec2 flow = vec2(uTime * .035, -uTime * .095);
        float broad = waterNoise(p * .095 + flow);
        float detail = waterNoise(p * .31 - flow * 1.5);
        float current = .16 + broad * .6 + detail * .17;
        vec3 dayDeep = vec3(.015, .15, .225);
        vec3 dayLight = vec3(.045, .34, .405);
        vec3 nightDeep = vec3(.015, .105, .17);
        vec3 nightLight = vec3(.045, .245, .31);
        vec3 color = mix(mix(dayDeep, dayLight, current), mix(nightDeep, nightLight, current), uNight);
        float shallows = smoothstep(30.0, 48.0, abs(p.y));
        color = mix(color, mix(vec3(.09, .38, .40), vec3(.04, .21, .25), uNight), shallows * .32);
        float sparkle = smoothstep(.91, .985, waterNoise(p * 1.7 + flow * 2.0));
        color += vec3(.035, .07, .075) * sparkle * (1.0 - uNight * .5);
        color += vec3(.014, .03, .034) * max(vWave, 0.0);
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    ` });
  materials.push(waterMaterial);
  const river = new THREE.Mesh(riverGeometry, waterMaterial);
  river.receiveShadow = true;
  scene.add(river);
  for (const side of [-1, 1]) {
    const points = [], shades = [], indices = [];
    for (let i = 0; i <= 40; i++) {
      const x = -62 + i * 3.1;
      const edge = side * (39.5 + Math.sin(x * .09) * 1.5 + Math.sin(x * .21) * .8);
      const middle = edge + side * 4.5;
      const outer = edge + side * 17;
      for (const [y, z, color] of [[.38, edge, 0xd2c398], [.57, middle, 0xc0b17e], [1.15, outer, battle ? 0x5a806b : 0x80ac78]]) {
        points.push(x, y, z);
        const shade = new THREE.Color(color);
        shades.push(shade.r, shade.g, shade.b);
      }
      if (i < 40) for (let row = 0; row < 2; row++) {
        const a = i * 3 + row, b = a + 3;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(shades, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    geometries.push(geometry);
    const landMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide });
    materials.push(landMaterial);
    const land = new THREE.Mesh(geometry, landMaterial);
    land.receiveShadow = true;
    scene.add(land);
    for (let i = 0; i < 8; i++) {
      const x = -52 + i * 15;
      const edge = side * (39.5 + Math.sin(x * .09) * 1.5 + Math.sin(x * .21) * .8);
      if (i % 3 === 0) mesh(new THREE.DodecahedronGeometry(.65 + i % 2 * .18), 0x9c9784,
        [x + 1.5, .72, edge + side * 2.8]);
      for (const offset of [-.4, .4]) {
        const grass = mesh(new THREE.ConeGeometry(.18, .8 + i % 2 * .15, 5), 0x789b6d,
          [x + offset, 1.05, edge + side * 7]);
        grass.rotation.z = offset * .25;
      }
    }
  }
  for (const side of [-1, 1]) {
    box(16, .7, 108, colors.shore, side * 61, .24, 0);
    box(15, .5, 108, colors.earth, side * 69, .76, 0);
    for (let i = 0; i < 7; i++) {
      const z = -44 + i * 15;
      const trunk = rod(.24, 3, 0x81553b, side * (63 + i % 2 * 3), 2.3, z);
      mesh(new THREE.ConeGeometry(1.7, 4.2, 7), battle ? 0x568b77 : 0x79b68a,
        [trunk.position.x, 5.3, z]);
      if (i % 2 === 0) mesh(new THREE.OctahedronGeometry(.85), colors.ice,
        [side * 58, 1.25, z + 4], scene, { roughness: .2, metalness: .13, emissive: 0x3eb2d0, emissiveIntensity: .22 });
    }
  }
  const fogCanvas = document.createElement("canvas");
  fogCanvas.width = 128; fogCanvas.height = 128;
  const fogContext = fogCanvas.getContext("2d");
  const fogGradient = fogContext.createRadialGradient(64, 64, 3, 64, 64, 64);
  fogGradient.addColorStop(0, "rgba(233,246,245,.56)");
  fogGradient.addColorStop(.5, "rgba(228,242,240,.26)");
  fogGradient.addColorStop(1, "rgba(228,242,240,0)");
  fogContext.fillStyle = fogGradient;
  fogContext.fillRect(0, 0, 128, 128);
  const fogTexture = new THREE.CanvasTexture(fogCanvas);
  textures.push(fogTexture);
  const labels = [];
  const addLabel = (name, x, z, kind = "") => {
    const element = document.createElement("span");
    element.className = `c4-scene-tag ${kind ? `is-${kind}` : ""}`;
    element.textContent = name;
    element.setAttribute("aria-hidden", "true");
    container.append(element);
    labels.push({ element, point: new THREE.Vector3(x, 7, z) });
  };
  const createBoat = (kind, x, z, scale = 1, face = 0) => {
    const shadow = mesh(new THREE.CircleGeometry(3.7, 30), 0x12394c, [x, .22, z], scene,
      { transparent: true, opacity: .14, side: THREE.DoubleSide, castShadow: false });
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.set(.8, 1.8, 1);
    const boat = new THREE.Group();
    boat.position.set(x, 0, z);
    boat.rotation.y = face;
    boat.scale.setScalar(scale);
    scene.add(boat);
    const hullShape = new THREE.Shape();
    hullShape.moveTo(0, -5.6);
    hullShape.bezierCurveTo(-1.5, -4.8, -2.1, -2.3, -2, 2.9);
    hullShape.bezierCurveTo(-1.9, 4.4, -.8, 5.5, 0, 6);
    hullShape.bezierCurveTo(.8, 5.5, 1.9, 4.4, 2, 2.9);
    hullShape.bezierCurveTo(2.1, -2.3, 1.5, -4.8, 0, -5.6);
    const hull = mesh(new THREE.ExtrudeGeometry(hullShape, { depth: 1, bevelEnabled: true,
      bevelThickness: .17, bevelSize: .18, bevelSegments: 2, steps: 1, curveSegments: 12 }),
      kind === "cao" ? 0x53414b : colors.hull, [0, .55, 0], boat);
    hull.rotation.x = -Math.PI / 2;
    hull.position.y = .55;
    box(3.1, .2, 9.6, colors.deck, 0, 1.58, .1, boat);
    for (let i = -4; i <= 4; i++) box(3.12, .035, .085, 0xe8bd80, 0, 1.7, i, boat);
    for (const sx of [-1, 1]) box(.12, .13, 9.7, kind === "xuan" ? colors.ice : colors.gold,
      sx * 1.6, 1.69, .1, boat);
    for (const sx of [-1, 1]) {
      for (let z = -3.6; z <= 3.6; z += 1.8) rod(.055, .65, colors.hullLight, sx * 1.54, 1.92, z, boat);
      box(.1, .09, 8.7, colors.hullLight, sx * 1.54, 2.25, 0, boat);
    }
    const bannerColor = kind === "xuan" ? colors.xuan : kind === "liu" ? colors.liu :
      kind === "cao" ? colors.cao : colors.wu;
    rod(.12, 5.8, 0x785136, 0, 4.6, -.8, boat);
    for (const sx of [-1, 1]) {
      const rigging = rod(.025, 6, colors.rope, sx * 1.2, 4.5, -.8, boat);
      rigging.rotation.z = sx * .38;
    }
    const sailShape = new THREE.Shape();
    sailShape.moveTo(-2.15, 0); sailShape.quadraticCurveTo(-1.8, 2.8, -1.9, 4.1);
    sailShape.lineTo(1.7, 4.1); sailShape.quadraticCurveTo(2, 2, 2.1, 0);
    sailShape.quadraticCurveTo(0, -.55, -2.15, 0);
    const sail = mesh(new THREE.ShapeGeometry(sailShape, 12),
      kind === "grass" ? 0xe8d6a2 : kind === "fire" ? 0xf1d49b : bannerColor,
      [0, 3.2, -.82], boat, { side: THREE.DoubleSide });
    sail.rotation.y = .09;
    for (let i = 0; i < 4; i++) box(3.65, .07, .08, kind === "grass" ? 0xbe9d65 : 0xf3dfb5,
      0, 3.56 + i * .8, -.75, boat);
    box(1.6, .8, 1.35, 0x92603f, 0, 2.13, 2.75, boat);
    mesh(new THREE.ConeGeometry(1.32, .9, 4), bannerColor, [0, 2.95, 2.75], boat).rotation.y = Math.PI / 4;
    rod(.08, 4.5, 0x7f553b, 1.55, 4.1, 3.5, boat);
    const flag = mesh(new THREE.PlaneGeometry(1.9, 1.25), bannerColor,
      [2.45, 5.5, 3.5], boat, { side: THREE.DoubleSide });
    flag.rotation.y = .2;
    rod(.35, .25, colors.gold, 1.55, 6.5, 3.5, boat);
    if (kind === "xuan") {
      mesh(new THREE.OctahedronGeometry(.75), colors.ice, [0, 2.35, -5], boat,
        { roughness: .18, metalness: .18, emissive: 0x38afcf, emissiveIntensity: .45 });
      for (const sx of [-1, 1]) mesh(new THREE.OctahedronGeometry(.3), colors.ice,
        [sx * 1.37, 2.43, -4.2], boat, { roughness: .2, emissive: 0x4dbad4, emissiveIntensity: .35 });
    }
    for (const sx of [-1, 1]) {
      const oar = rod(.09, 4.4, 0xb68c60, sx * 2.5, 1.8, -2.3, boat);
      oar.rotation.z = sx * .66;
      mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(x + sx * 1.2, .13, z + 5),
        new THREE.Vector3(x + sx * 3, .12, z + 8),
        new THREE.Vector3(x + sx * 5, .11, z + 10),
      ]), 12, .075, 5, false), colors.foam, [0, 0, 0], scene,
      { transparent: true, opacity: .58, castShadow: false });
    }
    if (kind === "grass") {
      for (const sx of [-1, 1]) {
        box(.28, 1.35, 8.2, 0xd7bb76, sx * 2.02, 2.55, 0, boat);
        for (let z = -3.4; z <= 3.4; z += 1.1) {
          const weaving = box(.34, .12, .16, 0xa78950, sx * 2.08, 2.27 + (z % 2) * .12, z, boat);
          weaving.rotation.z = sx * .12;
        }
      }
      for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) {
        const bundle = mesh(new THREE.ConeGeometry(.72, 2.3, 7), colors.straw,
          [sx * 2.17, 3.15, -3.6 + i * 1.5], boat);
        bundle.rotation.z = sx * -.32;
        const tie = rod(.045, 1.2, colors.rope, sx * 1.27, 2.72, -3.6 + i * 1.5, boat);
        tie.rotation.z = sx * .55;
      }
      const count = Math.max(0, chapter.arrows || 0);
      for (let i = 0; i < count * 5; i++) {
        const sx = i % 2 ? -1 : 1, z = -4.1 + (i * 13 % 9);
        const arrow = rod(.027, 1.7, 0x4d5b59, sx * 1.83, 2.7 + i % 3 * .15, z, boat);
        arrow.rotation.z = sx * (.37 + i % 3 * .1);
        mesh(new THREE.ConeGeometry(.13, .36, 5), 0xced9cf,
          [sx * 2.08, 3.45 + i % 3 * .15, z], boat);
      }
    }
    if (kind === "fire") {
      for (let i = 0; i < 7; i++) {
        const z = -3.8 + i * 1.25;
        box(1.4, .35, .8, 0xb7894a, i % 2 ? -.55 : .55, 2.18, z, boat);
        if (battle && chapter.fireStep >= 1 || chapter.stage === "speak" || chapter.stage === "write" || chapter.stage === "outcome" || chapter.stage === "done") {
          const flame = mesh(new THREE.ConeGeometry(.68 + i % 2 * .17, 2.4 + i % 3 * .4, 7), 0xff8a2d,
            [i % 2 ? -.55 : .55, 3.25, z], boat,
            { emissive: 0xf35b10, emissiveIntensity: 1.25, transparent: true, opacity: .98 });
          flame.rotation.z = i % 2 ? -.12 : .12;
          animated.push({ object: flame, type: "flame", phase: i });
          mesh(new THREE.ConeGeometry(.25, 1.1, 6), 0xffd15c,
            [i % 2 ? -.55 : .55, 3.3, z], boat,
            { emissive: 0xffa423, emissiveIntensity: .9 });
        }
      }
    }
    animated.push({ object: boat, type: "boat", phase: x * .15 + z * .2 });
    return boat;
  };

  if (!battle) {
    const chosenX = chapter.route === "left" ? -23 : chapter.route === "right" ? 13 : -13;
    const advanceZ = chapter.borrowStep >= 2 ? -5 : -23;
    const boatKind = chapter.shipsPrepared || chapter.stage === "borrow" ? "grass" : "wu";
    createBoat(boatKind, chosenX, advanceZ, 1.17, chapter.turned ? Math.PI : 0);
    createBoat(boatKind, chosenX + 11, advanceZ + 12, .87, chapter.turned ? Math.PI : 0);
    createBoat("xuan", chosenX - 12, advanceZ + 14, 1.05, -.22);
    createBoat("cao", 25, -30, .9, Math.PI);
    createBoat("cao", 38, -16, .78, Math.PI);
    addLabel(boatKind === "grass" ? "草船" : "江东普通船", chosenX, advanceZ, boatKind === "grass" ? "grass" : "");
    addLabel("瑄宝船队", chosenX - 12, advanceZ + 14, "xuan");
    addLabel("曹军警戒船", 25, -30, "cao");
    for (let i = 0; i < 9; i++) {
      const material = new THREE.SpriteMaterial({ map: fogTexture, transparent: true, opacity: .23, depthWrite: false });
      materials.push(material);
      const mist = new THREE.Sprite(material);
      mist.position.set(-36 + (i * 23 % 73), 2.6 + i % 2, -37 + (i * 19 % 68));
      mist.scale.set(22 + i % 3 * 5, 11 + i % 2 * 4, 1);
      scene.add(mist);
      animated.push({ object: mist, type: "mist", phase: i });
    }
  } else {
    createBoat("xuan", chapter.fireOrder === "flank" ? -24 : -7, 18, 1.16, -.24);
    createBoat("liu", -30, -4, .98, .12);
    createBoat("wu", -13, -28, 1, .18);
    createBoat("fire", chapter.fireStep >= 1 ? 10 : 1, chapter.fireStep >= 1 ? -4 : -28, 1.14, .08);
    createBoat("fire", 20, chapter.fireStep >= 1 ? 13 : -36, .88, -.1);
    createBoat("cao", 36, 0, 1.08, Math.PI);
    createBoat("cao", 43, -26, .85, Math.PI);
    addLabel("瑄宝船队", chapter.fireOrder === "flank" ? -24 : -7, 18, "xuan");
    addLabel("刘备队伍", -30, -4);
    addLabel("黄盖火船", chapter.fireStep >= 1 ? 10 : 1, chapter.fireStep >= 1 ? -4 : -28, "fire");
    addLabel("曹军船队", 36, 0, "cao");
    if (chapter.fireStep >= 1 || chapter.stage !== "fire") {
      for (let i = 0; i < 6; i++) {
        const smoke = mesh(new THREE.SphereGeometry(2.2 + i % 2, 10, 8), 0x566675,
          [11 + (i * 9 % 24), 7 + i % 3 * 2, -12 + (i * 11 % 28)], scene,
          { transparent: true, opacity: .25, castShadow: false });
        smoke.scale.set(1.15, .72, 1.25);
        animated.push({ object: smoke, type: "smoke", phase: i });
      }
    }
  }
  for (let i = 0; i < (chapter.iceUsed || chapter.fireFinish === "shield" ? 8 : 4); i++) {
    const x = -43 + i * 5, z = 12 + i % 2 * 5;
    const crystal = mesh(new THREE.OctahedronGeometry(.55 + i % 3 * .1), colors.ice,
      [x, .72, z], scene, { roughness: .18, metalness: .2, emissive: 0x52b9dc, emissiveIntensity: .35 });
    crystal.rotation.z = .2;
  }

  let disposed = false;
  const resize = () => {
    if (disposed) return;
    const width = Math.max(1, container.clientWidth), height = Math.max(1, container.clientHeight);
    const aspect = width / height;
    const span = aspect < 1 ? 82 : 84;
    camera.left = -span / 2;
    camera.right = span / 2;
    camera.top = span / aspect / 2;
    camera.bottom = -span / aspect / 2;
    camera.position.set(aspect < 1 ? -20 : 0, aspect < 1 ? 83 : 73, aspect < 1 ? 91 : 72);
    camera.lookAt(0, 0, battle ? -3 : -9);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    for (const label of labels) {
      const point = label.point.clone().project(camera);
      label.element.style.left = `${Math.min(width - 50, Math.max(50, (point.x + 1) * width / 2))}px`;
      label.element.style.top = `${Math.min(height - 20, Math.max(32, (1 - point.y) * height / 2))}px`;
      label.element.style.display = point.z > 1 || point.z < -1 ? "none" : "block";
    }
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();
  let frame = 0;
  const animate = time => {
    if (disposed) return;
    const t = time * .001;
    waterUniforms.uTime.value = t;
    for (const item of animated) {
      if (item.type === "boat") item.object.position.y = Math.sin(t * 1.2 + item.phase) * .12;
      if (item.type === "mist") item.object.position.x += Math.sin(t * .24 + item.phase) * .002;
      if (item.type === "flame") item.object.scale.y = 1 + Math.sin(t * 6 + item.phase) * .14;
      if (item.type === "smoke") item.object.position.y += .002;
    }
    renderer.render(scene, camera);
    frame = requestAnimationFrame(animate);
  };
  frame = requestAnimationFrame(animate);
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
    textures.forEach(texture => texture.dispose());
    labels.forEach(label => label.element.remove());
    renderer.dispose();
    renderer.domElement.remove();
    container.classList.remove("has-3d");
  };
}
