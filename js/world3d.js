/* ============================================================================
   BAGIAN 5 & 6: DUNIA 3D THREE.JS, KARAKTER, KAMERA, & KONTROL
   ============================================================================ */
let scene, camera, renderer, clock;
let playerGroup, playerParts = {};
let cameraYaw = Math.PI;
let cameraPitch = 0.34;
let cameraDistance = 7.5;
let transitionProgress = 0;
const interactables = [];
const colliders = [];
const animatedProps = [];
const driftingClouds = [];

const keys = {};
const touchMove = { x: 0, y: 0 };
let touchRunning = false;
let isPointerDragging = false;
let prevPointer = { x: 0, y: 0 };
let cameraTouchId = null;
let prevCamTouch = { x: 0, y: 0 };
let initialPinchDist = null;
let initialPinchCamDist = 7.5;

function createSmoothCapsule(radius, length, material, radialSegs = 16) {
  const group = new THREE.Group();
  const cyl = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 0.92, length, radialSegs),
    material
  );
  cyl.castShadow = true;
  group.add(cyl);

  const topSphere = new THREE.Mesh(new THREE.SphereGeometry(radius, radialSegs, 12), material);
  topSphere.position.y = length / 2;
  topSphere.castShadow = true;
  group.add(topSphere);

  const botSphere = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.92, radialSegs, 12), material);
  botSphere.position.y = -length / 2;
  botSphere.castShadow = true;
  group.add(botSphere);

  return group;
}

function createTurnedPillar(height, baseRadius, woodMat, accentMat) {
  const group = new THREE.Group();

  const stoneBase = new THREE.Mesh(
    new THREE.CylinderGeometry(baseRadius * 1.45, baseRadius * 1.75, 0.28, 16),
    new THREE.MeshStandardMaterial({ color: '#78716c', roughness: 0.85 })
  );
  stoneBase.position.y = 0.14;
  stoneBase.castShadow = true;
  stoneBase.receiveShadow = true;
  group.add(stoneBase);

  const lathePoints = [
    new THREE.Vector2(baseRadius * 1.15, 0.28),
    new THREE.Vector2(baseRadius * 0.85, 0.45),
    new THREE.Vector2(baseRadius * 1.05, 0.65),
    new THREE.Vector2(baseRadius * 0.82, 0.85),
    new THREE.Vector2(baseRadius * 0.72, height - 0.55),
    new THREE.Vector2(baseRadius * 1.05, height - 0.35),
    new THREE.Vector2(baseRadius * 0.88, height - 0.18),
    new THREE.Vector2(baseRadius * 1.25, height)
  ];
  const shaft = new THREE.Mesh(new THREE.LatheGeometry(lathePoints, 18), woodMat);
  shaft.castShadow = true;
  group.add(shaft);

  if (accentMat) {
    const ringMid = new THREE.Mesh(new THREE.TorusGeometry(baseRadius * 0.86, 0.035, 10, 20), accentMat);
    ringMid.rotation.x = Math.PI / 2;
    ringMid.position.y = height * 0.5;
    group.add(ringMid);

    const ringTop = new THREE.Mesh(new THREE.TorusGeometry(baseRadius * 1.06, 0.04, 10, 20), accentMat);
    ringTop.rotation.x = Math.PI / 2;
    ringTop.position.y = height - 0.35;
    group.add(ringTop);
  }

  return group;
}

function createProceduralTexture(type) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (type === 'ground') {
    const grad = ctx.createRadialGradient(128, 128, 20, 128, 128, 180);
    grad.addColorStop(0, '#d6a874');
    grad.addColorStop(1, '#b88652');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(120, 72, 32, 0.18)' : 'rgba(255, 236, 200, 0.22)';
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 256, Math.random() * 2.2 + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'wood') {
    ctx.fillStyle = '#63371a';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#42220d';
    ctx.lineWidth = 2.5;
    for (let y = 0; y < 256; y += 10) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(85, y + 5, 170, y - 5, 256, y);
      ctx.stroke();
    }
  } else if (type === 'roof') {
    ctx.fillStyle = '#9a3412';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 22) {
      ctx.fillStyle = y % 44 === 0 ? '#7c2d12' : '#b45309';
      ctx.fillRect(0, y, 256, 18);
      for (let x = 0; x < 256; x += 22) {
        ctx.beginPath();
        ctx.arc(x + 11, y + 16, 11, 0, Math.PI);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.14)';
        ctx.fill();
      }
    }
  } else if (type === 'loreng') {
    for (let y = 0; y < 256; y += 32) {
      ctx.fillStyle = (y / 32) % 2 === 0 ? '#dc2626' : '#f8fafc';
      ctx.fillRect(0, y, 256, 16);
    }
  } else if (type === 'batik') {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    for (let x = 16; x < 256; x += 32) {
      for (let y = 16; y < 256; y += 32) {
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#dc2626';
        ctx.fill();
      }
    }
  } else if (type === 'sky') {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 256);
    skyGrad.addColorStop(0.0, '#1e40af');
    skyGrad.addColorStop(0.45, '#3b82f6');
    skyGrad.addColorStop(0.78, '#f59e0b');
    skyGrad.addColorStop(1.0, '#fde68a');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 256, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createSignSprite(text, subtext = '', accentColor = '#fbbf24') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(28, 16, 10, 0.9)';
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(10, 10, 492, 140, 28);
  } else {
    ctx.rect(10, 10, 492, 140);
  }
  ctx.fill();

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 256, subtext ? 72 : 90);

  if (subtext) {
    ctx.fillStyle = accentColor;
    ctx.font = '600 20px sans-serif';
    ctx.fillText(subtext, 256, 115);
  }

  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(4.6, 1.45, 1);
  return sprite;
}

function init3DWorld() {
  const container = document.getElementById('game-canvas-container');
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#e8a86b', 0.0085);

  camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 260);
  camera.position.set(0, 18, 36);

  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  const maxDpr = isTouchDevice() ? 1.5 : 2;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  container.appendChild(renderer.domElement);

  clock = new THREE.Clock();

  const skyTex = createProceduralTexture('sky');
  skyTex.wrapS = THREE.ClampToEdgeWrapping;
  skyTex.wrapT = THREE.ClampToEdgeWrapping;
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(180, 32, 24),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
  );
  scene.add(skyDome);
  buildFluffyClouds();

  const hemiLight = new THREE.HemisphereLight('#fff4d4', '#6b4226', 0.92);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#ffd584', 1.25);
  sunLight.position.set(28, 44, 24);
  sunLight.castShadow = true;
  const shadowRes = isTouchDevice() ? 1024 : 2048;
  sunLight.shadow.mapSize.width = shadowRes;
  sunLight.shadow.mapSize.height = shadowRes;
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 115;
  const d = 40;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  scene.add(sunLight);

  const texGround = createProceduralTexture('ground');
  texGround.repeat.set(16, 16);
  const texWood = createProceduralTexture('wood');
  const texRoof = createProceduralTexture('roof');
  texRoof.repeat.set(4, 3);
  const texLoreng = createProceduralTexture('loreng');
  const texBatik = createProceduralTexture('batik');

  const outerGround = new THREE.Mesh(
    new THREE.CircleGeometry(170, 48),
    new THREE.MeshStandardMaterial({ color: '#5c832f', roughness: 0.95 })
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.06;
  outerGround.receiveShadow = true;
  scene.add(outerGround);

  buildRollingHillsAndFoliage();

  const yardShape = new THREE.Shape();
  const yw = 23, yh = 32, yr = 3.5;
  yardShape.moveTo(-yw + yr, -yh);
  yardShape.lineTo(yw - yr, -yh);
  yardShape.quadraticCurveTo(yw, -yh, yw, -yh + yr);
  yardShape.lineTo(yw, yh - yr);
  yardShape.quadraticCurveTo(yw, yh, yw - yr, yh);
  yardShape.lineTo(-yw + yr, yh);
  yardShape.quadraticCurveTo(-yw, yh, -yw, yh - yr);
  yardShape.lineTo(-yw, -yh + yr);
  yardShape.quadraticCurveTo(-yw, -yh, -yw + yr, -yh);

  const courtyard = new THREE.Mesh(
    new THREE.ExtrudeGeometry(yardShape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.25, bevelSegments: 3 }),
    new THREE.MeshStandardMaterial({ map: texGround, roughness: 0.9 })
  );
  courtyard.rotation.x = Math.PI / 2;
  courtyard.position.set(0, 0.06, 4);
  courtyard.receiveShadow = true;
  scene.add(courtyard);

  const stoneMat = new THREE.MeshStandardMaterial({ color: '#a8a29e', roughness: 0.85 });
  const stoneDarkMat = new THREE.MeshStandardMaterial({ color: '#8c857e', roughness: 0.9 });
  for (let z = -15; z <= 31; z += 1.65) {
    const offset = Math.sin(z * 0.35) * 0.35;
    const mainStone = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.2, 0.14, 16), stoneMat);
    mainStone.scale.set(1.25, 1, 0.78);
    mainStone.rotation.y = Math.sin(z) * 0.4;
    mainStone.position.set(offset, 0.04, z);
    mainStone.receiveShadow = true;
    scene.add(mainStone);

    const sideStone = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), stoneDarkMat);
    sideStone.scale.set(1.2, 0.25, 1.0);
    sideStone.position.set(offset + (z % 3 === 0 ? 1.15 : -1.15), 0.03, z + 0.5);
    sideStone.receiveShadow = true;
    scene.add(sideStone);
  }

  buildCompoundPerimeter(texWood);
  buildCourtyardLanterns(texWood);
  buildSiwalanTrees(texWood);
  buildMainAncestralHouse(texWood, texRoof);
  buildHeritageAltar(texWood, texBatik);
  buildTetuaAdatNPC(texBatik);

  HERITAGE_ROOMS.forEach(room => {
    buildCulturalRoomPavilion(room, texWood, texRoof, texLoreng, texBatik);
  });

  window._texBatik = texBatik;
  window._texLoreng = texLoreng;
  buildExplorerCharacter(texBatik, texLoreng);
  setupEventListeners();
}

function buildFluffyClouds() {
  const cloudMat = new THREE.MeshStandardMaterial({
    color: '#fffbeb',
    emissive: '#fde68a',
    emissiveIntensity: 0.18,
    roughness: 0.9
  });
  const cloudPositions = [
    [-45, 36, -55, 1.3],
    [35, 42, -65, 1.5],
    [-60, 38, 25, 1.2],
    [55, 34, 30, 1.4],
    [0, 46, -80, 1.6]
  ];
  cloudPositions.forEach(([cx, cy, cz, scale]) => {
    const cGroup = new THREE.Group();
    cGroup.position.set(cx, cy, cz);
    cGroup.scale.setScalar(scale);

    const puffs = [
      [0, 0, 0, 4.2],
      [-3.4, -0.5, 0.4, 3.1],
      [3.5, -0.4, -0.3, 3.3],
      [-1.6, 1.4, -0.5, 2.8],
      [1.8, 1.2, 0.5, 2.9]
    ];
    puffs.forEach(([px, py, pz, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), cloudMat);
      puff.position.set(px, py, pz);
      cGroup.add(puff);
    });
    scene.add(cGroup);
    driftingClouds.push({ group: cGroup, speed: 0.35 + Math.random() * 0.25 });
  });
}

function buildRollingHillsAndFoliage() {
  const hillMat = new THREE.MeshStandardMaterial({ color: '#4d7c2b', roughness: 0.95 });
  const hillCoords = [
    [-65, -75, 28, 11], [0, -88, 36, 14], [68, -72, 30, 12],
    [-78, 10, 26, 9], [78, 15, 28, 10], [-60, 82, 32, 11], [62, 80, 30, 10]
  ];
  hillCoords.forEach(([hx, hz, radius, height]) => {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 16), hillMat);
    hill.scale.set(1.3, height / radius, 1.1);
    hill.position.set(hx, -1.5, hz);
    hill.receiveShadow = true;
    scene.add(hill);
  });

  const bushGreen = new THREE.MeshStandardMaterial({ color: '#2d6a4f', roughness: 0.85 });
  const flowerPink = new THREE.MeshStandardMaterial({ color: '#e11d48', roughness: 0.7 });
  const rockMat = new THREE.MeshStandardMaterial({ color: '#78716c', roughness: 0.9 });

  const shrubSpots = [
    [-21, -24], [21, -24], [-21, 32], [21, 32],
    [-6, 33], [6, 33], [-10, -24], [10, -24],
    [-22, -4], [22, -4], [-22, 12], [22, 12]
  ];
  shrubSpots.forEach(([sx, sz]) => {
    const bush = new THREE.Group();
    bush.position.set(sx, 0, sz);

    for (let i = 0; i < 4; i++) {
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.65 + (i % 2) * 0.2, 12, 10), bushGreen);
      lobe.position.set(Math.cos(i * 1.6) * 0.45, 0.45, Math.sin(i * 1.6) * 0.45);
      lobe.castShadow = true;
      bush.add(lobe);
    }
    for (let f = 0; f < 5; f++) {
      const blossom = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), flowerPink);
      blossom.position.set(Math.cos(f * 1.25) * 0.75, 0.75 + (f % 2) * 0.2, Math.sin(f * 1.25) * 0.75);
      bush.add(blossom);
    }
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 1), rockMat);
    rock.scale.set(1.2, 0.7, 1.0);
    rock.position.set(0.8, 0.25, 0.5);
    rock.castShadow = true;
    bush.add(rock);

    scene.add(bush);
  });
}

function buildCourtyardLanterns(texWood) {
  const woodMat = new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.75 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: '#fef3c7',
    emissive: '#f59e0b',
    emissiveIntensity: 0.9,
    roughness: 0.2
  });
  const capMat = new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.6 });

  const lanternCoords = [[-4.5, 25], [4.5, 25], [-4.5, 8], [4.5, 8], [-4.5, -10], [4.5, -10]];
  lanternCoords.forEach(([lx, lz]) => {
    const post = createTurnedPillar(2.2, 0.14, woodMat, null);
    post.position.set(lx, 0, lz);

    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), glowMat);
    globe.position.y = 2.42;
    post.add(globe);

    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.35, 12), capMat);
    hood.position.y = 2.75;
    post.add(hood);

    scene.add(post);
  });
}

function buildCompoundPerimeter(texWood) {
  const fenceMat = new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.85 });
  for (let x = -22; x <= 22; x += 2.2) {
    const postN = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 1.35, 12), fenceMat);
    postN.position.set(x, 0.675, -27);
    postN.castShadow = true;
    scene.add(postN);

    const finialN = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), fenceMat);
    finialN.position.set(x, 1.38, -27);
    scene.add(finialN);

    if (Math.abs(x) > 3.6) {
      const postS = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 1.35, 12), fenceMat);
      postS.position.set(x, 0.675, 35);
      postS.castShadow = true;
      scene.add(postS);

      const finialS = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), fenceMat);
      finialS.position.set(x, 1.38, 35);
      scene.add(finialS);
    }
  }

  const railN = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 44, 12), fenceMat);
  railN.rotation.z = Math.PI / 2;
  railN.position.set(0, 1.0, -27);
  scene.add(railN);

  const railSL = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 18.5, 12), fenceMat);
  railSL.rotation.z = Math.PI / 2;
  railSL.position.set(-13.2, 1.0, 35);
  scene.add(railSL);

  const railSR = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 18.5, 12), fenceMat);
  railSR.rotation.z = Math.PI / 2;
  railSR.position.set(13.2, 1.0, 35);
  scene.add(railSR);

  const pillarMat = new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.65 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.55, roughness: 0.3 });

  [-3.7, 3.7].forEach(gx => {
    const col = createTurnedPillar(4.3, 0.42, pillarMat, goldMat);
    col.position.set(gx, 0, 35);
    scene.add(col);

    const lotusFinial = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), goldMat);
    lotusFinial.scale.set(1, 1.35, 1);
    lotusFinial.position.set(gx, 4.65, 35);
    scene.add(lotusFinial);
  });

  const arch = new THREE.Mesh(new THREE.TorusGeometry(3.7, 0.24, 12, 32, Math.PI), pillarMat);
  arch.position.set(0, 4.1, 35);
  arch.castShadow = true;
  scene.add(arch);

  const gateSign = createSignSprite('TANEAN LANJHANG', 'Kawasan Warisan Budaya Madura');
  gateSign.position.set(0, 5.4, 35);
  scene.add(gateSign);
}

function buildSiwalanTrees(texWood) {
  const trunkMat = new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.88 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#2d6a4f', roughness: 0.72, side: THREE.DoubleSide });
  const fruitMat = new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.5 });

  const treeCoords = [
    [-7.5, -18], [7.5, -18], [-7.5, 12], [7.5, 12], [-25, -5], [25, -5], [-25, 18], [25, 18]
  ];

  treeCoords.forEach(([tx, tz], idx) => {
    const treeGroup = new THREE.Group();
    treeGroup.position.set(tx, 0, tz);

    const bendX = (idx % 2 === 0 ? 1 : -1) * 0.75;
    const bendZ = ((idx % 3) - 1) * 0.55;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(bendX * 0.35, 2.6, bendZ * 0.35),
      new THREE.Vector3(bendX * 0.85, 5.2, bendZ * 0.85),
      new THREE.Vector3(bendX, 7.8, bendZ)
    ]);
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.28, 12, false), trunkMat);
    trunk.castShadow = true;
    treeGroup.add(trunk);

    const crownPos = new THREE.Vector3(bendX, 7.8, bendZ);
    for (let b = 0; b < 5; b++) {
      const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), fruitMat);
      const a = (b / 5) * Math.PI * 2;
      fruit.position.set(crownPos.x + Math.cos(a) * 0.38, crownPos.y - 0.35, crownPos.z + Math.sin(a) * 0.38);
      treeGroup.add(fruit);
    }

    for (let i = 0; i < 10; i++) {
      const frondPivot = new THREE.Group();
      frondPivot.position.copy(crownPos);
      frondPivot.rotation.y = (i / 10) * Math.PI * 2 + idx * 0.4;
      frondPivot.rotation.z = 0.55 + (i % 3) * 0.18;

      const leafBlade = new THREE.Mesh(new THREE.SphereGeometry(1.35, 12, 8), leafMat);
      leafBlade.scale.set(1.5, 0.12, 0.65);
      leafBlade.position.set(1.5, 0.15, 0);
      leafBlade.castShadow = true;
      frondPivot.add(leafBlade);
      treeGroup.add(frondPivot);
    }

    scene.add(treeGroup);
    colliders.push({ minX: tx - 0.5, maxX: tx + 0.5, minZ: tz - 0.5, maxZ: tz + 0.5 });
  });
}

function buildMainAncestralHouse(texWood, texRoof) {
  const houseGroup = new THREE.Group();
  houseGroup.position.set(0, 0, -21);

  const woodMat = new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.78 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.6, roughness: 0.25 });
  const redTrimMat = new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.6 });

  const terrace = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 8.1, 0.45, 24), woodMat);
  terrace.scale.set(1.05, 1, 0.55);
  terrace.position.y = 0.225;
  terrace.receiveShadow = true;
  houseGroup.add(terrace);

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 3.4, 3.2),
    new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.8 })
  );
  backWall.position.set(0, 2.0, -1.5);
  backWall.castShadow = true;
  houseGroup.add(backWall);

  const doorArch = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.14, 10, 24, Math.PI), goldMat);
  doorArch.position.set(0, 2.2, 0.15);
  houseGroup.add(doorArch);

  [-5.8, -2.2, 2.2, 5.8].forEach(px => {
    const pFront = createTurnedPillar(3.6, 0.22, woodMat, goldMat);
    pFront.position.set(px, 0.35, 2.7);
    houseGroup.add(pFront);
  });

  [-4.0, 4.0].forEach(bx => {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.3, 10), redTrimMat);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(bx, 1.15, 2.7);
    houseGroup.add(rail);
  });

  const roofMat = new THREE.MeshStandardMaterial({ map: texRoof, roughness: 0.72 });
  const lowerRoof = new THREE.Mesh(new THREE.ConeGeometry(9.6, 3.0, 16), roofMat);
  lowerRoof.position.set(0, 5.1, 0.2);
  lowerRoof.scale.set(1.22, 1, 0.68);
  lowerRoof.castShadow = true;
  houseGroup.add(lowerRoof);

  const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.3, 16), roofMat);
  upperRoof.position.set(0, 6.95, 0.2);
  upperRoof.scale.set(1.3, 1, 0.62);
  upperRoof.castShadow = true;
  houseGroup.add(upperRoof);

  [-1, 1].forEach(dir => {
    const hornCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dir * 1.1, 7.8, 0.2),
      new THREE.Vector3(dir * 2.2, 8.35, 0.2),
      new THREE.Vector3(dir * 2.75, 9.15, 0.2)
    ]);
    const horn = new THREE.Mesh(new THREE.TubeGeometry(hornCurve, 14, 0.14, 10, false), goldMat);
    houseGroup.add(horn);

    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), goldMat);
    tip.position.set(dir * 2.75, 9.15, 0.2);
    houseGroup.add(tip);
  });

  const label = createSignSprite('ROMAH ADAT UTAMA', 'Pusat Keluarga Besar Tanean Lanjhang', '#fbbf24');
  label.position.set(0, 4.7, 3.6);
  houseGroup.add(label);

  scene.add(houseGroup);
  colliders.push({ minX: -6.8, maxX: 6.8, minZ: -24.3, maxZ: -17.8 });
}

function buildHeritageAltar(texWood, texBatik) {
  const altarGroup = new THREE.Group();
  altarGroup.position.set(0, 0, -6);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(2.3, 2.75, 0.42, 28),
    new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.7 })
  );
  base.position.y = 0.21;
  base.receiveShadow = true;
  altarGroup.add(base);

  const pedPoints = [
    new THREE.Vector2(0.85, 0.42),
    new THREE.Vector2(0.62, 0.75),
    new THREE.Vector2(0.75, 1.25),
    new THREE.Vector2(0.58, 1.65),
    new THREE.Vector2(0.92, 1.85)
  ];
  const pedestal = new THREE.Mesh(
    new THREE.LatheGeometry(pedPoints, 24),
    new THREE.MeshStandardMaterial({ map: texBatik, roughness: 0.48 })
  );
  pedestal.castShadow = true;
  altarGroup.add(pedestal);

  const goldMat = new THREE.MeshStandardMaterial({
    color: '#fbbf24',
    emissive: '#d97706',
    emissiveIntensity: 0.65,
    metalness: 0.8,
    roughness: 0.15
  });
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.52, 1), goldMat);
  crystal.position.y = 2.55;
  altarGroup.add(crystal);

  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.04, 12, 28), goldMat);
  haloRing.rotation.x = Math.PI / 3;
  haloRing.position.y = 2.55;
  altarGroup.add(haloRing);

  animatedProps.push({ mesh: crystal, baseY: 2.55, speed: 2.2, rotSpeed: 1.4 });
  animatedProps.push({ mesh: haloRing, baseY: 2.55, speed: 2.2, rotSpeed: -1.8 });

  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.5, 16, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: '#fbbf24', transparent: true, opacity: 0.24, side: THREE.DoubleSide })
  );
  beacon.position.y = 8;
  beacon.visible = false;
  window.altarBeacon = beacon;
  altarGroup.add(beacon);

  const sign = createSignSprite('ALTAR WARISAN MADURA', 'Misi Akhir: Penjaga Warisan', '#f59e0b');
  sign.position.set(0, 3.85, 0);
  altarGroup.add(sign);

  scene.add(altarGroup);
  colliders.push({ minX: -1.3, maxX: 1.3, minZ: -7.3, maxZ: -4.7 });

  interactables.push({
    id: 'altar_pusaka',
    type: 'altar',
    label: 'Periksa Altar Warisan Madura (Misi Akhir)',
    pos: new THREE.Vector3(0, 0, -6),
    radius: 3.4,
    onInteract: () => {
      if (GameState.inventory.length < 6) {
        playSfx('chime');
        showInteractionModal({
          icon: '🔱',
          category: 'Segel Pusaka Terkunci',
          title: 'Altar Warisan Madura',
          algoBadge: 'Mekanika: IF-ELSE + FOR Audit',
          bodyHTML: `
            <p>Altar ini memancarkan energi leluhur, namun segel utamanya baru terbuka setelah keenam artefak budaya dikumpulkan dari 6 paviliun di sekeliling Tanean Lanjhang.</p>
            <div class="p-3.5 rounded-xl bg-amber-950/50 border border-amber-500/30 font-semibold text-amber-300">
              Artefak Terkumpul: ${GameState.inventory.length} / 6
            </div>
          `
        });
      } else {
        openFinalMissionModal();
      }
    }
  });
}

function buildTetuaAdatNPC(texBatik) {
  const npcGroup = new THREE.Group();
  npcGroup.position.set(3.4, 0, -3.5);
  npcGroup.rotation.y = -0.5;

  const skinMat = new THREE.MeshStandardMaterial({ color: '#d49a6a', roughness: 0.65 });
  const robeMat = new THREE.MeshStandardMaterial({ map: texBatik, roughness: 0.65 });
  const pesaMat = new THREE.MeshStandardMaterial({ color: '#1c1917', roughness: 0.7 });
  const odhengMat = new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.55 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', roughness: 0.35 });

  const robePoints = [
    new THREE.Vector2(0.46, 0.05),
    new THREE.Vector2(0.42, 0.75),
    new THREE.Vector2(0.36, 1.38),
    new THREE.Vector2(0.18, 1.48)
  ];
  const robe = new THREE.Mesh(new THREE.LatheGeometry(robePoints, 20), robeMat);
  robe.castShadow = true;
  npcGroup.add(robe);

  const armL = createSmoothCapsule(0.1, 0.52, pesaMat, 12);
  armL.position.set(-0.42, 1.12, 0.08);
  armL.rotation.z = 0.25;
  npcGroup.add(armL);

  const armR = createSmoothCapsule(0.1, 0.52, pesaMat, 12);
  armR.position.set(0.42, 1.12, 0.12);
  armR.rotation.z = -0.25;
  armR.rotation.x = -0.35;
  npcGroup.add(armR);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 20), skinMat);
  head.position.y = 1.72;
  head.castShadow = true;
  npcGroup.add(head);

  const beard = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.24, 12),
    new THREE.MeshStandardMaterial({ color: '#f5f5f4', roughness: 0.8 })
  );
  beard.rotation.x = Math.PI;
  beard.position.set(0, 1.48, 0.22);
  npcGroup.add(beard);

  const eyeMat = new THREE.MeshStandardMaterial({ color: '#1c1917' });
  [-0.09, 0.09].forEach(ex => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), eyeMat);
    eye.position.set(ex, 1.75, 0.25);
    npcGroup.add(eye);
  });

  const odhengBase = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.09, 12, 24), odhengMat);
  odhengBase.rotation.x = Math.PI / 2 - 0.15;
  odhengBase.position.set(0, 1.9, 0);
  npcGroup.add(odhengBase);

  const odhengCrest = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.28, 12), goldMat);
  odhengCrest.position.set(0, 2.02, -0.05);
  odhengCrest.rotation.x = -0.25;
  npcGroup.add(odhengCrest);

  const sign = createSignSprite('KIAI R. AHMAD', 'Tetua Adat • Tekan [E] Bicara', '#34d399');
  sign.scale.set(3.6, 1.15, 1);
  sign.position.y = 2.75;
  npcGroup.add(sign);

  scene.add(npcGroup);
  colliders.push({ minX: 2.8, maxX: 4.0, minZ: -4.1, maxZ: -2.9 });

  interactables.push({
    id: 'tetua_adat',
    type: 'npc',
    label: 'Bicara dengan Tetua Adat (Kiai R. Ahmad)',
    pos: new THREE.Vector3(3.4, 0, -3.5),
    radius: 3.0,
    onInteract: () => def_interactNPC('tetua_adat')
  });
}

function buildCulturalRoomPavilion(room, texWood, texRoof, texLoreng, texBatik) {
  const group = new THREE.Group();
  group.position.set(room.pos.x, 0, room.pos.z);

  const isLeftSide = room.pos.x < 0;
  group.rotation.y = isLeftSide ? Math.PI / 2 : -Math.PI / 2;

  const width = 10;
  const depth = 9;

  const floorShape = new THREE.Shape();
  const fw = width / 2, fd = depth / 2, fr = 0.8;
  floorShape.moveTo(-fw + fr, -fd);
  floorShape.lineTo(fw - fr, -fd);
  floorShape.quadraticCurveTo(fw, -fd, fw, -fd + fr);
  floorShape.lineTo(fw, fd - fr);
  floorShape.quadraticCurveTo(fw, fd, fw - fr, fd);
  floorShape.lineTo(-fw + fr, fd);
  floorShape.quadraticCurveTo(-fw, fd, -fw, fd - fr);
  floorShape.lineTo(-fw, -fd + fr);
  floorShape.quadraticCurveTo(-fw, -fd, -fw + fr, -fd);

  const floor = new THREE.Mesh(
    new THREE.ExtrudeGeometry(floorShape, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.15, bevelSegments: 3 }),
    new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.78 })
  );
  floor.rotation.x = Math.PI / 2;
  floor.position.y = 0.22;
  floor.receiveShadow = true;
  group.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.88 });
  const trimMat = new THREE.MeshStandardMaterial({ color: room.color, roughness: 0.55 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.55, roughness: 0.3 });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(width - 0.6, 3.3, 0.28), wallMat);
  backWall.position.set(0, 1.85, -depth / 2 + 0.25);
  backWall.castShadow = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.3, depth - 0.6), wallMat);
  leftWall.position.set(-width / 2 + 0.25, 1.85, 0);
  leftWall.castShadow = true;
  group.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.3, depth - 0.6), wallMat);
  rightWall.position.set(width / 2 - 0.25, 1.85, 0);
  rightWall.castShadow = true;
  group.add(rightWall);

  [[-4.5, 4.1], [4.5, 4.1], [-4.5, -4.1], [4.5, -4.1]].forEach(([px, pz]) => {
    const pillar = createTurnedPillar(3.6, 0.24, trimMat, goldMat);
    pillar.position.set(px, 0.2, pz);
    group.add(pillar);
  });

  const entranceArch = new THREE.Mesh(new THREE.TorusGeometry(4.5, 0.18, 12, 32, Math.PI), trimMat);
  entranceArch.scale.set(1, 0.28, 1);
  entranceArch.position.set(0, 3.55, 4.1);
  group.add(entranceArch);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(7.5, 2.6, 20),
    new THREE.MeshStandardMaterial({ map: texRoof, roughness: 0.72 })
  );
  roof.position.set(0, 4.85, 0);
  roof.scale.set(1.08, 1, 0.98);
  roof.castShadow = true;
  group.add(roof);

  const roofFinial = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), goldMat);
  roofFinial.scale.set(1, 1.4, 1);
  roofFinial.position.set(0, 6.2, 0);
  group.add(roofFinial);

  const sign = createSignSprite(room.name, `Artefak: ${room.artifact.name}`, '#fbbf24');
  sign.position.set(0, 4.35, depth / 2 + 0.3);
  group.add(sign);

  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 1.75, 0.85, 28),
    new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.68 })
  );
  pedestal.scale.set(1.25, 1, 0.75);
  pedestal.position.set(0, 0.62, -1.1);
  pedestal.castShadow = true;
  group.add(pedestal);

  const pedRim = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.04, 10, 32), goldMat);
  pedRim.rotation.x = Math.PI / 2;
  pedRim.scale.set(1.25, 0.75, 1);
  pedRim.position.set(0, 1.04, -1.1);
  group.add(pedRim);

  buildRoomSpecific3DProps(room.id, group, texLoreng, texBatik, texWood, texRoof);
  scene.add(group);

  if (isLeftSide) {
    colliders.push({ minX: room.pos.x - 4.8, maxX: room.pos.x - 4.1, minZ: room.pos.z - 5, maxZ: room.pos.z + 5 });
    colliders.push({ minX: room.pos.x - 4.8, maxX: room.pos.x + 4.5, minZ: room.pos.z - 5.1, maxZ: room.pos.z - 4.5 });
    colliders.push({ minX: room.pos.x - 4.8, maxX: room.pos.x + 4.5, minZ: room.pos.z + 4.5, maxZ: room.pos.z + 5.1 });
  } else {
    colliders.push({ minX: room.pos.x + 4.1, maxX: room.pos.x + 4.8, minZ: room.pos.z - 5, maxZ: room.pos.z + 5 });
    colliders.push({ minX: room.pos.x - 4.5, maxX: room.pos.x + 4.8, minZ: room.pos.z - 5.1, maxZ: room.pos.z - 4.5 });
    colliders.push({ minX: room.pos.x - 4.5, maxX: room.pos.x + 4.8, minZ: room.pos.z + 4.5, maxZ: room.pos.z + 5.1 });
  }

  interactables.push({
    id: room.id,
    type: 'room',
    label: `Jelajahi ${room.name}`,
    pos: new THREE.Vector3(room.pos.x, 0, room.pos.z),
    radius: 4.3,
    onInteract: () => openRoomActivity(room.id)
  });
}

function buildRoomSpecific3DProps(roomId, group, texLoreng, texBatik, texWood, texRoof) {
  const goldMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.65, roughness: 0.25 });

  if (roomId === 'room1') {
    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.36, 0.95, 20),
      new THREE.MeshStandardMaterial({ map: texLoreng })
    );
    torso.position.set(-0.95, 1.58, -1.1);
    group.add(torso);

    const shoulders = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 16, 12),
      new THREE.MeshStandardMaterial({ color: '#171717' })
    );
    shoulders.scale.set(1.2, 0.6, 0.85);
    shoulders.position.set(-0.95, 2.02, -1.1);
    group.add(shoulders);

    const jacket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.33, 0.4, 0.92, 20, 1, true, 0.45, Math.PI * 1.72),
      new THREE.MeshStandardMaterial({ color: '#171717', side: THREE.DoubleSide })
    );
    jacket.position.set(-0.95, 1.58, -1.1);
    group.add(jacket);

    const odhengGroup = new THREE.Group();
    odhengGroup.position.set(0, 1.32, -1.1);
    const odhengRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.11, 14, 24),
      new THREE.MeshStandardMaterial({ map: texBatik })
    );
    odhengRing.rotation.x = Math.PI / 2;
    odhengGroup.add(odhengRing);
    const odhengPeak = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.26, 12), goldMat);
    odhengPeak.position.y = 0.14;
    odhengGroup.add(odhengPeak);
    group.add(odhengGroup);
    animatedProps.push({ mesh: odhengGroup, baseY: 1.32, speed: 2, rotSpeed: 1.1 });

    const kebayaPoints = [
      new THREE.Vector2(0.42, 0), new THREE.Vector2(0.32, 0.55),
      new THREE.Vector2(0.22, 0.85), new THREE.Vector2(0.28, 1.15), new THREE.Vector2(0.14, 1.25)
    ];
    const kebaya = new THREE.Mesh(
      new THREE.LatheGeometry(kebayaPoints, 20),
      new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.4 })
    );
    kebaya.position.set(0.95, 1.06, -1.1);
    group.add(kebaya);

  } else if (roomId === 'room2') {
    const baseMini = new THREE.Mesh(
      new THREE.CylinderGeometry(1.35, 1.45, 0.12, 24),
      new THREE.MeshStandardMaterial({ color: '#d97706' })
    );
    baseMini.scale.set(1.2, 1, 0.72);
    baseMini.position.set(0, 1.1, -1.1);
    group.add(baseMini);

    [-0.78, 0, 0.78].forEach((mx, idx) => {
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.38, 0.36, 16),
        new THREE.MeshStandardMaterial({ map: texWood })
      );
      body.position.set(mx, 1.32, -1.1);
      group.add(body);

      const mRoof = new THREE.Mesh(
        new THREE.ConeGeometry(0.46, 0.42, 16),
        new THREE.MeshStandardMaterial({ map: idx === 0 ? texBatik : texRoof })
      );
      mRoof.position.set(mx, 1.7, -1.1);
      group.add(mRoof);
    });

  } else if (roomId === 'room3') {
    const gateMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.42 });
    const greenAccent = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.48 });

    [-0.55, 0.55].forEach(gx => {
      const tower = createTurnedPillar(1.25, 0.18, gateMat, greenAccent);
      tower.position.set(gx, 1.05, -1.1);
      group.add(tower);
    });
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.12, 10, 24, Math.PI), greenAccent);
    arch.position.set(0, 2.25, -1.1);
    group.add(arch);

    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), goldMat);
    dome.scale.set(1.2, 1.3, 1.2);
    dome.position.set(0, 2.85, -1.1);
    group.add(dome);

  } else if (roomId === 'room4') {
    const saronenPoints = [
      new THREE.Vector2(0.03, 0), new THREE.Vector2(0.05, 0.5),
      new THREE.Vector2(0.09, 0.85), new THREE.Vector2(0.24, 1.15)
    ];
    const saronenBody = new THREE.Mesh(new THREE.LatheGeometry(saronenPoints, 18), goldMat);
    saronenBody.position.set(-0.75, 1.22, -1.1);
    saronenBody.rotation.z = -0.35;
    group.add(saronenBody);
    animatedProps.push({ mesh: saronenBody, baseY: 1.22, speed: 2.5, rotSpeed: 0.9 });

    const bullMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.55 });
    [-0.32, 0.32].forEach(offset => {
      const bullGroup = new THREE.Group();
      bullGroup.position.set(0.65 + offset, 1.32, -1.1);

      const body = createSmoothCapsule(0.18, 0.48, bullMat, 14);
      body.rotation.x = Math.PI / 2;
      bullGroup.add(body);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), bullMat);
      head.position.set(0, 0.14, 0.34);
      bullGroup.add(head);

      [-1, 1].forEach(hDir => {
        const hCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(hDir * 0.08, 0.22, 0.34),
          new THREE.Vector3(hDir * 0.22, 0.32, 0.36),
          new THREE.Vector3(hDir * 0.18, 0.44, 0.38)
        ]);
        const horn = new THREE.Mesh(new THREE.TubeGeometry(hCurve, 8, 0.025, 8, false), goldMat);
        bullGroup.add(horn);
      });
      group.add(bullGroup);
    });
    const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.04, 8, 20, Math.PI), goldMat);
    yoke.position.set(0.65, 1.56, -0.82);
    group.add(yoke);

  } else if (roomId === 'room5') {
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.38, 0.09, 24),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.3 })
    );
    plate.position.set(-0.75, 1.09, -1.1);
    group.add(plate);

    for (let s = -0.22; s <= 0.22; s += 0.11) {
      const skewer = createSmoothCapsule(0.035, 0.55, new THREE.MeshStandardMaterial({ color: '#7c2d12' }), 10);
      skewer.rotation.z = Math.PI / 2;
      skewer.position.set(-0.75, 1.16, -1.1 + s);
      group.add(skewer);
    }

    const kendilPoints = [
      new THREE.Vector2(0.22, 0), new THREE.Vector2(0.42, 0.28),
      new THREE.Vector2(0.38, 0.52), new THREE.Vector2(0.24, 0.64), new THREE.Vector2(0.3, 0.72)
    ];
    const kendil = new THREE.Mesh(
      new THREE.LatheGeometry(kendilPoints, 22),
      new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.5 })
    );
    kendil.position.set(0.65, 1.05, -1.1);
    group.add(kendil);

  } else if (roomId === 'room6') {
    const rekalCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.55, 1.38, -1.1),
      new THREE.Vector3(0, 1.12, -1.1),
      new THREE.Vector3(0.55, 1.38, -1.1)
    ]);
    const rekal = new THREE.Mesh(new THREE.TubeGeometry(rekalCurve, 14, 0.18, 10, false), goldMat);
    group.add(rekal);

    const scroll = createSmoothCapsule(0.11, 1.15, new THREE.MeshStandardMaterial({ color: '#fef3c7' }), 16);
    scroll.rotation.z = Math.PI / 2;
    scroll.position.set(0, 1.42, -1.1);
    group.add(scroll);
    animatedProps.push({ mesh: scroll, baseY: 1.42, speed: 1.8, rotSpeed: 0.7 });
  }
}

function buildExplorerCharacter(texBatik, texLoreng) {
  if (!playerGroup) {
    playerGroup = new THREE.Group();
    playerGroup.position.set(0, 0, 29);
    scene.add(playerGroup);
  }
  rebuildExplorerMesh(GameState.gender, texBatik || window._texBatik, texLoreng || window._texLoreng);
}

function rebuildExplorerMesh(gender, texBatik, texLoreng) {
  if (!playerGroup) return;
  while (playerGroup.children.length > 0) {
    playerGroup.remove(playerGroup.children[0]);
  }

  const isMarlena = gender === 'marlena';
  const skinMat = new THREE.MeshStandardMaterial({ color: isMarlena ? '#eab68a' : '#e0a476', roughness: 0.58 });
  const blackPesanMat = new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.68 });
  const lorengMat = new THREE.MeshStandardMaterial({ map: texLoreng, roughness: 0.55 });
  const kebayaRedMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.45 });
  const batikMat = new THREE.MeshStandardMaterial({ map: texBatik, roughness: 0.52 });
  const bootMat = new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.72 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.55, roughness: 0.3 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#1c1917', roughness: 0.78 });

  let torsoMesh;

  if (!isMarlena) {
    const torsoPoints = [
      new THREE.Vector2(0.24, 0.74), new THREE.Vector2(0.28, 1.05),
      new THREE.Vector2(0.32, 1.38), new THREE.Vector2(0.16, 1.52)
    ];
    torsoMesh = new THREE.Mesh(new THREE.LatheGeometry(torsoPoints, 20), lorengMat);
    torsoMesh.scale.set(1.04, 1, 0.78);
    torsoMesh.castShadow = true;
    playerGroup.add(torsoMesh);

    const pesanOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.33, 0.37, 0.72, 22, 1, true, 0.48, Math.PI * 1.7),
      new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.68, side: THREE.DoubleSide })
    );
    pesanOuter.scale.set(1.08, 1, 0.84);
    pesanOuter.position.y = 1.12;
    pesanOuter.castShadow = true;
    playerGroup.add(pesanOuter);

    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.042, 10, 22), bootMat);
    belt.rotation.x = Math.PI / 2;
    belt.scale.set(1.08, 0.84, 1);
    belt.position.y = 0.8;
    playerGroup.add(belt);

    const buckle = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), goldMat);
    buckle.scale.set(1.2, 0.9, 0.5);
    buckle.position.set(0, 0.8, 0.23);
    playerGroup.add(buckle);
  } else {
    const kebayaPoints = [
      new THREE.Vector2(0.26, 0.76), new THREE.Vector2(0.21, 1.04),
      new THREE.Vector2(0.27, 1.36), new THREE.Vector2(0.14, 1.5)
    ];
    torsoMesh = new THREE.Mesh(new THREE.LatheGeometry(kebayaPoints, 22), kebayaRedMat);
    torsoMesh.scale.set(1.0, 1, 0.76);
    torsoMesh.castShadow = true;
    playerGroup.add(torsoMesh);

    const sash = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.048, 10, 24), batikMat);
    sash.rotation.set(0.55, 0.35, 0.45);
    sash.position.set(0, 1.16, 0);
    playerGroup.add(sash);

    const waistGold = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.036, 10, 22), goldMat);
    waistGold.rotation.x = Math.PI / 2;
    waistGold.scale.set(1.04, 0.8, 1);
    waistGold.position.y = 0.82;
    playerGroup.add(waistGold);

    const samperPoints = [
      new THREE.Vector2(0.32, 0.14), new THREE.Vector2(0.29, 0.48), new THREE.Vector2(0.25, 0.8)
    ];
    const samperSkirt = new THREE.Mesh(new THREE.LatheGeometry(samperPoints, 24), batikMat);
    samperSkirt.scale.set(1.05, 1, 0.84);
    samperSkirt.castShadow = true;
    playerGroup.add(samperSkirt);
  }

  const backpack = createSmoothCapsule(0.19, 0.32, bootMat, 14);
  backpack.scale.set(1.05, 1, 0.72);
  backpack.position.set(0, 1.16, -0.26);
  playerGroup.add(backpack);

  const headGroup = new THREE.Group();
  headGroup.position.y = 1.78;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.265, 24, 22), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  [-0.255, 0.255].forEach(earX => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), skinMat);
    ear.position.set(earX, -0.02, 0);
    headGroup.add(ear);

    if (isMarlena) {
      const earring = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), goldMat);
      earring.position.set(earX * 1.04, -0.08, 0.02);
      headGroup.add(earring);
    }
  });

  const eyeDarkMat = new THREE.MeshStandardMaterial({ color: '#1c1917', roughness: 0.2 });
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  [-0.088, 0.088].forEach(ex => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.033, 12, 12), eyeDarkMat);
    eye.position.set(ex, 0.02, 0.24);
    headGroup.add(eye);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), eyeWhiteMat);
    glint.position.set(ex + 0.01, 0.032, 0.267);
    headGroup.add(glint);
  });

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), skinMat);
  nose.position.set(0, -0.03, 0.263);
  headGroup.add(nose);

  if (!isMarlena) {
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.275, 20, 18, 0, Math.PI * 2, 0, Math.PI * 0.54),
      hairMat
    );
    hairCap.rotation.x = -0.25;
    headGroup.add(hairCap);

    const odhengBand = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.068, 12, 24), batikMat);
    odhengBand.rotation.x = Math.PI / 2 - 0.14;
    odhengBand.position.set(0, 0.14, 0);
    headGroup.add(odhengBand);

    const odhengCrest = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.24, 12), kebayaRedMat);
    odhengCrest.position.set(0, 0.26, -0.04);
    odhengCrest.rotation.x = -0.25;
    headGroup.add(odhengCrest);
  } else {
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.278, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.62),
      hairMat
    );
    hairCap.rotation.x = -0.32;
    headGroup.add(hairCap);

    const sanggul = createSmoothCapsule(0.11, 0.26, hairMat, 14);
    sanggul.rotation.z = Math.PI / 2;
    sanggul.position.set(0, 0.06, -0.27);
    headGroup.add(sanggul);

    const cucukGold = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 10, 20, Math.PI), goldMat);
    cucukGold.position.set(0, 0.22, -0.08);
    cucukGold.rotation.x = -0.25;
    headGroup.add(cucukGold);
  }

  playerGroup.add(headGroup);

  const sleeveMat = isMarlena ? kebayaRedMat : blackPesanMat;
  function buildArticulatedArm(sideSign) {
    const armPivot = new THREE.Group();
    armPivot.position.set(sideSign * (isMarlena ? 0.34 : 0.38), 1.38, 0);
    armPivot.add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), sleeveMat));

    const upperSleeve = createSmoothCapsule(0.085, 0.26, sleeveMat, 14);
    upperSleeve.position.y = -0.16;
    armPivot.add(upperSleeve);

    const forearm = createSmoothCapsule(0.075, 0.22, isMarlena ? sleeveMat : skinMat, 14);
    forearm.position.y = -0.36;
    armPivot.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), skinMat);
    hand.position.y = -0.5;
    armPivot.add(hand);
    return armPivot;
  }

  const leftArm = buildArticulatedArm(-1);
  const rightArm = buildArticulatedArm(1);
  playerGroup.add(leftArm);
  playerGroup.add(rightArm);

  const legMat = isMarlena ? skinMat : blackPesanMat;
  const shoeMat = isMarlena ? goldMat : bootMat;
  function buildArticulatedLeg(sideSign) {
    const legPivot = new THREE.Group();
    legPivot.position.set(sideSign * (isMarlena ? 0.12 : 0.15), 0.76, 0);

    const legLimb = createSmoothCapsule(isMarlena ? 0.085 : 0.12, 0.52, legMat, 14);
    legLimb.position.y = -0.3;
    legPivot.add(legLimb);

    const shoe = createSmoothCapsule(0.105, 0.16, shoeMat, 14);
    shoe.rotation.x = Math.PI / 2;
    shoe.position.set(0, -0.66, 0.05);
    legPivot.add(shoe);
    return legPivot;
  }

  const leftLeg = buildArticulatedLeg(-1);
  const rightLeg = buildArticulatedLeg(1);
  playerGroup.add(leftLeg);
  playerGroup.add(rightLeg);

  playerParts = { torso: torsoMesh, head: headGroup, leftArm, rightArm, leftLeg, rightLeg };
}

function selectCharacterGender(gender) {
  GameState.gender = gender;
  GameState.playerName = gender === 'marlena' ? 'Marlena' : 'Sakera';
  rebuildExplorerMesh(gender, window._texBatik, window._texLoreng);
  updateCharacterSelectorUI();
  updateHUD();
  playSfx('chime');
  if (GameState.mode === 'PLAYING' || GameState.mode === 'MODAL') {
    showToast(
      gender === 'marlena'
        ? '👩🏽 Karakter berganti menjadi Marlena (Kebaya Rancongan & Samper)!'
        : "🧔🏽 Karakter berganti menjadi Sakera (Baju Pesa'an, Loreng & Odheng)!"
    );
  }
}

function toggleCharacterGenderQuick() {
  selectCharacterGender(GameState.gender === 'sakera' ? 'marlena' : 'sakera');
}

function updateCharacterSelectorUI() {
  const isSakera = GameState.gender === 'sakera';
  const mSak = document.getElementById('menu-char-sakera');
  const mMar = document.getElementById('menu-char-marlena');
  if (mSak && mMar) {
    mSak.className = `p-2.5 rounded-2xl text-left flex items-center gap-2.5 transition-all cursor-pointer ${
      isSakera ? 'border-2 border-amber-400 bg-red-950/80 shadow-lg' : 'border border-amber-500/35 bg-stone-900/75 hover:border-amber-400'
    }`;
    mMar.className = `p-2.5 rounded-2xl text-left flex items-center gap-2.5 transition-all cursor-pointer ${
      !isSakera ? 'border-2 border-amber-400 bg-red-950/80 shadow-lg' : 'border border-amber-500/35 bg-stone-900/75 hover:border-amber-400'
    }`;
  }

  const sSak = document.getElementById('set-char-sakera');
  const sMar = document.getElementById('set-char-marlena');
  if (sSak && sMar) {
    sSak.className = `p-2.5 rounded-xl text-xs font-bold text-amber-200 cursor-pointer ${
      isSakera ? 'border-2 border-amber-400 bg-red-950/75' : 'border border-amber-500/30 bg-stone-900'
    }`;
    sMar.className = `p-2.5 rounded-xl text-xs font-bold text-amber-200 cursor-pointer ${
      !isSakera ? 'border-2 border-amber-400 bg-red-950/75' : 'border border-amber-500/30 bg-stone-900'
    }`;
  }
}

function isTouchDevice() {
  const hasCoarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  const canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
  if (canHover && !hasCoarsePointer) return false;
  return hasCoarsePointer && (('ontouchstart' in window) || (navigator.maxTouchPoints > 0));
}

function detectDeviceCategory() {
  const w = window.innerWidth;
  const touch = isTouchDevice();
  if (touch && w < 640) return 'HP / Ponsel';
  if (touch && w <= 1280) return 'Tablet / iPad';
  if (touch) return 'Layar Sentuh';
  return 'PC / Laptop';
}

function resetAllMovementInputs() {
  for (const k in keys) keys[k] = false;
  touchMove.x = 0;
  touchMove.y = 0;
  touchRunning = false;
  const knob = document.getElementById('joy-move-knob');
  if (knob) knob.style.transform = 'translate(-50%, -50%)';
}

function applyResponsiveControlVisibility() {
  const left = document.getElementById('touch-controls-left');
  const right = document.getElementById('touch-controls-right');
  const hintBar = document.getElementById('controls-hint-bar');
  const badge = document.getElementById('device-mode-badge');
  const isMobileOrTablet = isTouchDevice();
  if (badge) badge.textContent = detectDeviceCategory();

  const showTouch = GameState.forceVirtualJoysticks || isMobileOrTablet;
  if (showTouch) {
    left.classList.remove('hidden'); left.classList.add('flex');
    right.classList.remove('hidden'); right.classList.add('flex');
    if (hintBar) { hintBar.classList.add('hidden'); hintBar.classList.remove('flex'); }
  } else {
    left.classList.add('hidden'); left.classList.remove('flex');
    right.classList.add('hidden'); right.classList.remove('flex');
    resetAllMovementInputs();
    if (hintBar) { hintBar.classList.remove('hidden'); hintBar.classList.add('flex'); }
  }
}

function setupEventListeners() {
  window.addEventListener('resize', () => { onWindowResize(); applyResponsiveControlVisibility(); });
  window.addEventListener('orientationchange', () => {
    setTimeout(() => { onWindowResize(); applyResponsiveControlVisibility(); }, 150);
  });

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (e.code === 'KeyE' && GameState.mode === 'PLAYING') triggerInteraction();
    if (e.code === 'Escape' && GameState.mode === 'MODAL') closeInteractionModal();
  });

  window.addEventListener('keyup', (e) => { keys[e.code] = false; });
  window.addEventListener('blur', resetAllMovementInputs);
  document.addEventListener('visibilitychange', () => { if (document.hidden) resetAllMovementInputs(); });

  const canvas = renderer.domElement;
  canvas.addEventListener('mousedown', (e) => {
    if (GameState.mode !== 'PLAYING') return;
    isPointerDragging = true;
    prevPointer = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener('mousemove', (e) => {
    if (!isPointerDragging || GameState.mode !== 'PLAYING') return;
    const dx = e.clientX - prevPointer.x;
    const dy = e.clientY - prevPointer.y;
    prevPointer = { x: e.clientX, y: e.clientY };
    cameraYaw -= dx * 0.0065;
    cameraPitch = Math.max(0.12, Math.min(0.95, cameraPitch + dy * 0.005));
  });

  window.addEventListener('mouseup', () => { isPointerDragging = false; });

  canvas.addEventListener('touchstart', (e) => {
    if (GameState.mode !== 'PLAYING') return;
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      initialPinchDist = Math.hypot(dx, dy);
      initialPinchCamDist = cameraDistance;
      cameraTouchId = null;
    } else if (cameraTouchId === null && e.changedTouches.length > 0) {
      const t = e.changedTouches[0];
      cameraTouchId = t.identifier;
      prevCamTouch = { x: t.clientX, y: t.clientY };
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    if (GameState.mode !== 'PLAYING') return;
    if (e.touches.length === 2 && initialPinchDist !== null) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const scaleFactor = initialPinchDist / Math.max(10, Math.hypot(dx, dy));
      cameraDistance = Math.max(4.5, Math.min(13.5, initialPinchCamDist * scaleFactor));
      return;
    }
    if (cameraTouchId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === cameraTouchId) {
        const dx = t.clientX - prevCamTouch.x;
        const dy = t.clientY - prevCamTouch.y;
        prevCamTouch = { x: t.clientX, y: t.clientY };
        cameraYaw -= dx * 0.0075;
        cameraPitch = Math.max(0.12, Math.min(0.95, cameraPitch + dy * 0.006));
        break;
      }
    }
  }, { passive: true });

  const releaseCamTouch = (e) => {
    if (e.touches.length < 2) initialPinchDist = null;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === cameraTouchId) {
        cameraTouchId = null;
        break;
      }
    }
  };
  canvas.addEventListener('touchend', releaseCamTouch, { passive: true });
  canvas.addEventListener('touchcancel', releaseCamTouch, { passive: true });

  canvas.addEventListener('wheel', (e) => {
    if (GameState.mode !== 'PLAYING') return;
    cameraDistance = Math.max(4.5, Math.min(13.5, cameraDistance + e.deltaY * 0.005));
  }, { passive: true });

  bindVirtualJoystick('joy-move', 'joy-move-knob', (nx, ny) => {
    touchMove.x = nx;
    touchMove.y = ny;
  });

  applyResponsiveControlVisibility();
}

function bindVirtualJoystick(zoneId, knobId, onChange) {
  const zone = document.getElementById(zoneId);
  const knob = document.getElementById(knobId);
  if (!zone || !knob) return;
  let activeTouchId = null;

  const updateStick = (clientX, clientY) => {
    const rect = zone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    onChange(dx / maxR, dy / maxR);
  };

  const resetStick = () => {
    activeTouchId = null;
    knob.style.transform = 'translate(-50%, -50%)';
    onChange(0, 0);
  };

  zone.addEventListener('touchstart', (e) => {
    e.preventDefault(); e.stopPropagation();
    const t = e.changedTouches[0];
    activeTouchId = t.identifier;
    updateStick(t.clientX, t.clientY);
  }, { passive: false });

  zone.addEventListener('touchmove', (e) => {
    e.preventDefault(); e.stopPropagation();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === activeTouchId) updateStick(t.clientX, t.clientY);
    }
  }, { passive: false });

  const onStickEnd = (e) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === activeTouchId) resetStick();
    }
  };
  zone.addEventListener('touchend', onStickEnd);
  zone.addEventListener('touchcancel', onStickEnd);
}

function setTouchRun(state) { touchRunning = state; }

function onWindowResize() {
  if (!camera || !renderer) return;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function checkCollision(nx, nz) {
  if (nx < -21.5 || nx > 21.5 || nz < -25.5 || nz > 34.0) return true;
  const r = 0.42;
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (nx + r > c.minX && nx - r < c.maxX && nz + r > c.minZ && nz - r < c.maxZ) return true;
  }
  return false;
}

function updatePlayerAndCamera(dt, elapsed) {
  driftingClouds.forEach(c => {
    c.group.position.x += c.speed * dt;
    if (c.group.position.x > 95) c.group.position.x = -95;
  });

  animatedProps.forEach(item => {
    item.mesh.position.y = item.baseY + Math.sin(elapsed * item.speed) * 0.08;
    item.mesh.rotation.y += dt * item.rotSpeed;
  });

  if (GameState.mode === 'MENU') {
    const orbitAngle = elapsed * 0.14;
    camera.position.set(
      Math.sin(orbitAngle) * 26,
      12.5 + Math.sin(elapsed * 0.3) * 1.5,
      Math.cos(orbitAngle) * 28 + 4
    );
    camera.lookAt(0, 2.5, -6);
    return;
  }

  if (GameState.mode === 'TRANSITION') {
    transitionProgress += dt * 1.65;
    const t = Math.min(1, transitionProgress);
    const ease = 1 - Math.pow(1 - t, 3);
    const targetCamPos = new THREE.Vector3(
      playerGroup.position.x - Math.sin(cameraYaw) * cameraDistance,
      playerGroup.position.y + 3.4,
      playerGroup.position.z - Math.cos(cameraYaw) * cameraDistance
    );
    camera.position.lerp(targetCamPos, ease * 0.2 + 0.06);
    camera.lookAt(playerGroup.position.x, playerGroup.position.y + 1.5, playerGroup.position.z);

    if (t >= 1) {
      GameState.mode = 'PLAYING';
      const hud = document.getElementById('game-hud');
      hud.classList.remove('hidden');
      hud.classList.add('flex');
      applyResponsiveControlVisibility();
      showToast('Selamat datang di Tanean Lanjhang! Jelajahi 6 Paviliun Budaya.');
    }
    return;
  }

  if (GameState.mode === 'PLAYING') {
    let forwardInput = 0;
    let rightInput = 0;

    if (keys['KeyW'] || keys['ArrowUp']) forwardInput += 1;
    if (keys['KeyS'] || keys['ArrowDown']) forwardInput -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) rightInput += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) rightInput -= 1;

    const touchActive = GameState.forceVirtualJoysticks || isTouchDevice();
    if (touchActive) {
      if (Math.abs(touchMove.y) > 0.16) forwardInput -= touchMove.y;
      if (Math.abs(touchMove.x) > 0.16) rightInput += touchMove.x;
    }

    const isRunning = keys['ShiftLeft'] || keys['ShiftRight'] || (touchActive && touchRunning);
    const speed = isRunning ? 9.5 : 5.4;

    const moveMag = Math.hypot(forwardInput, rightInput);
    if (moveMag > 0.05) {
      const normF = forwardInput / Math.max(1, moveMag);
      const normR = rightInput / Math.max(1, moveMag);

      const moveX = (Math.sin(cameraYaw) * normF - Math.cos(cameraYaw) * normR) * speed * dt;
      const moveZ = (Math.cos(cameraYaw) * normF + Math.sin(cameraYaw) * normR) * speed * dt;

      if (!checkCollision(playerGroup.position.x + moveX, playerGroup.position.z)) playerGroup.position.x += moveX;
      if (!checkCollision(playerGroup.position.x, playerGroup.position.z + moveZ)) playerGroup.position.z += moveZ;

      const targetRot = Math.atan2(moveX, moveZ);
      let rotDiff = targetRot - playerGroup.rotation.y;
      while (rotDiff > Math.PI) rotDiff -= Math.PI * 2;
      while (rotDiff < -Math.PI) rotDiff += Math.PI * 2;
      playerGroup.rotation.y += rotDiff * Math.min(1, dt * 12);

      const strideFreq = isRunning ? 14 : 9;
      const strideAmp = isRunning ? 0.85 : 0.55;
      const swing = Math.sin(elapsed * strideFreq) * strideAmp;
      playerParts.leftLeg.rotation.x = swing;
      playerParts.rightLeg.rotation.x = -swing;
      playerParts.leftArm.rotation.x = -swing * 0.8;
      playerParts.rightArm.rotation.x = swing * 0.8;
      playerGroup.position.y = Math.abs(Math.cos(elapsed * strideFreq)) * (isRunning ? 0.12 : 0.06);

      stepCooldown -= dt;
      if (stepCooldown <= 0) {
        playSfx('step');
        stepCooldown = isRunning ? 0.26 : 0.4;
      }
    } else {
      playerParts.leftLeg.rotation.x *= 0.85;
      playerParts.rightLeg.rotation.x *= 0.85;
      playerParts.leftArm.rotation.x *= 0.85;
      playerParts.rightArm.rotation.x *= 0.85;
      playerGroup.position.y = Math.sin(elapsed * 2.5) * 0.025;
    }

    detectLocationAndInteractables();
  }

  const horizDist = Math.cos(cameraPitch) * cameraDistance;
  const vertDist = Math.sin(cameraPitch) * cameraDistance + 1.4;
  const desiredCamPos = new THREE.Vector3(
    playerGroup.position.x - Math.sin(cameraYaw) * horizDist,
    playerGroup.position.y + vertDist,
    playerGroup.position.z - Math.cos(cameraYaw) * horizDist
  );
  camera.position.lerp(desiredCamPos, Math.min(1, dt * 10));
  camera.lookAt(playerGroup.position.x, playerGroup.position.y + 1.5, playerGroup.position.z);
}

function detectLocationAndInteractables() {
  const pPos = playerGroup.position;
  let foundRoom = null;
  let closestObj = null;
  let minDist = Infinity;

  for (let i = 0; i < HERITAGE_ROOMS.length; i++) {
    const r = HERITAGE_ROOMS[i];
    if (Math.abs(pPos.x - r.pos.x) < 4.8 && Math.abs(pPos.z - r.pos.z) < 4.6) {
      foundRoom = r;
      if (!GameState.visitedRooms.has(r.id)) {
        GameState.visitedRooms.add(r.id);
        playSfx('unlock');
        showToast(`🚪 Memasuki ${r.name}`);
      }
      break;
    }
  }

  const locText = foundRoom ? foundRoom.name : 'Halaman Tanean Lanjhang';
  if (GameState.currentRoomId !== locText) {
    GameState.currentRoomId = locText;
    document.getElementById('hud-location').textContent = locText;
  }

  for (let i = 0; i < interactables.length; i++) {
    const obj = interactables[i];
    const dist = pPos.distanceTo(obj.pos);
    if (dist <= obj.radius && dist < minDist) {
      minDist = dist;
      closestObj = obj;
    }
  }

  const promptEl = document.getElementById('interaction-prompt');
  if (closestObj) {
    GameState.nearbyInteractable = closestObj;
    document.getElementById('interaction-label').textContent = closestObj.label;
    promptEl.classList.remove('hidden');
  } else {
    GameState.nearbyInteractable = null;
    promptEl.classList.add('hidden');
  }
}

function triggerInteraction() {
  if (GameState.mode !== 'PLAYING') return;
  if (GameState.nearbyInteractable && GameState.nearbyInteractable.onInteract) {
    playerParts.rightArm.rotation.x = -1.2;
    setTimeout(() => { if (playerParts.rightArm) playerParts.rightArm.rotation.x = 0; }, 350);
    GameState.nearbyInteractable.onInteract();
  } else {
    showToast('Dekati objek budaya, ruangan, atau Tetua Adat terlebih dahulu.');
  }
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();
  updatePlayerAndCamera(dt, elapsed);
  renderer.render(scene, camera);
}