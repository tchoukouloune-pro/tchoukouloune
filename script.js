import * as THREE from "three";

const assetVersion = "20261228-1301";
const canvas = document.querySelector("#scene");
const entryScreen = document.querySelector("#entry-screen");
const enterButton = document.querySelector("#enter-button");
const interfaceElement = document.querySelector("#interface");
const titleCard = document.querySelector("#title-card");
const settingsButton = document.querySelector("#settings-button");
const settingsPanel = document.querySelector("#settings-panel");
const closeSettings = document.querySelector("#close-settings");
const musicVolume = document.querySelector("#music-volume");
const ambientVolume = document.querySelector("#ambient-volume");
const musicOutput = document.querySelector("#music-output");
const ambientOutput = document.querySelector("#ambient-output");
const muteButton = document.querySelector("#mute-button");

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: window.devicePixelRatio < 2,
  powerPreference: "high-performance",
  alpha: true
});
renderer.setClearColor(0x000000, 0);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.82;
renderer.shadowMap.enabled = window.innerWidth > 700;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = null;
scene.fog = new THREE.FogExp2(0x09111f, 0.0015);

const camera = new THREE.PerspectiveCamera(
  46,
  window.innerWidth / window.innerHeight,
  0.1,
  1400
);
const cameraInitialPosition = new THREE.Vector3(0, 42, 115);
const cameraInitialTarget = new THREE.Vector3(0, 32, -310);
const cameraRevealPosition = new THREE.Vector3(0, 51, 115);
const cameraRevealTarget = new THREE.Vector3(0, 10, -340);
camera.position.copy(cameraInitialPosition);
camera.lookAt(cameraInitialTarget);

// Soft moonlit illumination.
scene.add(new THREE.HemisphereLight(0x8398c0, 0x11131a, 0.92));
scene.add(new THREE.AmbientLight(0x465575, 0.34));
const moonLight = new THREE.DirectionalLight(0x9fb8df, 1.25);
moonLight.position.set(-90, 130, 40);
moonLight.castShadow = renderer.shadowMap.enabled;
moonLight.shadow.mapSize.set(1024, 1024);
scene.add(moonLight);

// Rocky ridge and foreground silhouettes.
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(360, 140, 1, 1),
  new THREE.MeshStandardMaterial({
    color: 0x10151a,
    roughness: 1,
    metalness: 0
  })
);
ground.rotation.x = -Math.PI / 2;
ground.position.set(0, -5, 155);
ground.receiveShadow = true;
scene.add(ground);

const valleyFloor = new THREE.Mesh(
  new THREE.PlaneGeometry(560, 410),
  new THREE.MeshStandardMaterial({
    color: 0x151a22,
    roughness: 1,
    metalness: 0
  })
);
valleyFloor.rotation.x = -Math.PI / 2;
valleyFloor.position.set(0, -15, -330);
valleyFloor.receiveShadow = true;
scene.add(valleyFloor);

const rockMaterial = new THREE.MeshStandardMaterial({
  color: 0x17191c,
  roughness: 0.96
});
const ridgeGroup = new THREE.Group();
for (let i = 0; i < 22; i += 1) {
  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(3 + Math.random() * 7, 0),
    rockMaterial
  );
  rock.position.set(
    (Math.random() - 0.5) * 210,
    2 + Math.random() * 8,
    82 + Math.random() * 42
  );
  rock.scale.y = 0.45 + Math.random() * 0.9;
  rock.rotation.set(Math.random(), Math.random(), Math.random());
  rock.castShadow = renderer.shadowMap.enabled;
  ridgeGroup.add(rock);
}
scene.add(ridgeGroup);

// Lean silhouettes at the front edge.
const branchMaterial = new THREE.MeshStandardMaterial({
  color: 0x090b0c,
  roughness: 1
});
for (let i = 0; i < 12; i += 1) {
  const branch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.26, 6 + Math.random() * 6, 5),
    branchMaterial
  );
  branch.position.set(-92 + i * 17 + Math.random() * 5, 1, 92 + Math.random() * 14);
  branch.rotation.z = (Math.random() - 0.5) * 0.28;
  branch.rotation.x = (Math.random() - 0.5) * 0.12;
  scene.add(branch);
}

// City and roads.
const city = new THREE.Group();
city.position.z = -330;
const buildingMaterial = new THREE.MeshStandardMaterial({
  color: 0x40536c,
  emissive: 0x152030,
  emissiveIntensity: 0.8,
  roughness: 0.82,
  metalness: 0.12
});
const litMaterial = new THREE.MeshBasicMaterial({ color: 0x89baff });
const warmWindowMaterial = new THREE.MeshBasicMaterial({ color: 0xffc36a });
const streetMaterials = [0x202833, 0x252d38, 0x1a202a];
const buildingRecords = [];
const buildingInstances = new THREE.InstancedMesh(
  new THREE.BoxGeometry(1, 1, 1),
  buildingMaterial,
  450
);
buildingInstances.castShadow = renderer.shadowMap.enabled;
buildingInstances.receiveShadow = true;
const buildingTransform = new THREE.Object3D();
const litWindowMatrices = [];
const warmWindowMatrices = [];
const roofTrimMatrices = [];
const facadeColumnMatrices = [];
const rooftopEquipmentMatrices = [];
const facadeBandMatrices = [];
const balconyMatrices = [];
const windowFrameMatrices = [];
let buildingIndex = 0;

for (let x = -180; x <= 180; x += 16) {
  for (let z = -150; z <= 150; z += 18) {
    if (Math.abs(x) < 14 && Math.abs(z) < 12) continue;
    if (Math.abs(x) % 48 < 5 && Math.abs(z) % 54 < 5) continue;
    const width = 7 + Math.random() * 6;
    const depth = 7 + Math.random() * 7;
    const height = 8 + Math.random() * 35;
    const buildingX = x + (Math.random() - 0.5) * 3;
    const buildingTop = height - 14;
    buildingRecords.push({ x: buildingX, z, width, depth, height, top: buildingTop });
    buildingTransform.position.set(buildingX, height / 2 - 14, z);
    buildingTransform.scale.set(width, height, depth);
    buildingTransform.updateMatrix();
    buildingInstances.setMatrixAt(buildingIndex, buildingTransform.matrix);
    buildingInstances.setColorAt(
      buildingIndex,
      buildingMaterial.color.clone().offsetHSL(
        (Math.random() - 0.5) * 0.025,
        (Math.random() - 0.5) * 0.12,
        (Math.random() - 0.5) * 0.2
      )
    );
    buildingIndex += 1;

    buildingTransform.position.set(buildingX, buildingTop - 0.45, z);
    buildingTransform.scale.set(width + 1.4, 0.9, depth + 1.4);
    buildingTransform.updateMatrix();
    roofTrimMatrices.push(buildingTransform.matrix.clone());

    if (height > 18) {
      for (const side of [-1, 1]) {
        buildingTransform.position.set(
          buildingX + side * (width / 2 - 0.65),
          height / 2 - 14,
          z + depth / 2 + 0.16
        );
        buildingTransform.scale.set(0.55, height * 0.78, 0.35);
        buildingTransform.updateMatrix();
        facadeColumnMatrices.push(buildingTransform.matrix.clone());
      }
    }

    if (Math.random() > 0.52 && height > 14) {
      const equipmentHeight = 1.8 + Math.random() * 3.2;
      buildingTransform.position.set(
        buildingX + (Math.random() - 0.5) * width * 0.42,
        buildingTop + equipmentHeight / 2,
        z + (Math.random() - 0.5) * depth * 0.42
      );
      buildingTransform.scale.set(2 + Math.random() * 2.5, equipmentHeight, 2 + Math.random() * 2.5);
      buildingTransform.updateMatrix();
      rooftopEquipmentMatrices.push(buildingTransform.matrix.clone());
    }

    const floors = Math.floor(height / 5);
    for (let floor = 1; floor < floors; floor += 1) {
      const floorY = floor * 5 - 12;
      if (height > 18 && floor % 2 === 0) {
        buildingTransform.position.set(buildingX, floorY - 2.25, z + depth / 2 + 0.12);
        buildingTransform.scale.set(width * 0.94, 0.3, 0.24);
        buildingTransform.updateMatrix();
        facadeBandMatrices.push(buildingTransform.matrix.clone());
      }

      const windowCount = width > 10 ? 3 : 2;
      for (let window = 0; window < windowCount; window += 1) {
        const windowX = buildingX + (window - (windowCount - 1) / 2) * (width * 0.27);
        buildingTransform.position.set(windowX, floorY, z + depth / 2 + 0.25);
        buildingTransform.scale.set(1.25, 1.65, 1);
        buildingTransform.updateMatrix();
        const target = Math.random() > 0.68 ? warmWindowMatrices : litWindowMatrices;
        if (Math.random() > 0.1) target.push(buildingTransform.matrix.clone());

        buildingTransform.position.set(windowX, floorY, z + depth / 2 + 0.13);
        buildingTransform.scale.set(1.55, 1.95, 0.18);
        buildingTransform.updateMatrix();
        windowFrameMatrices.push(buildingTransform.matrix.clone());

        if (floor === 1 || Math.random() > 0.72) {
          buildingTransform.position.set(windowX, floorY - 1.05, z + depth / 2 + 0.55);
          buildingTransform.scale.set(1.8, 0.18, 1.05);
          buildingTransform.updateMatrix();
          balconyMatrices.push(buildingTransform.matrix.clone());
        }
      }

      if (Math.random() > 0.35) {
        buildingTransform.position.set(
          buildingX + width / 2 + 0.02,
          floorY,
          z + (Math.random() - 0.5) * depth * 0.45
        );
        buildingTransform.rotation.set(0, Math.PI / 2, 0);
        buildingTransform.scale.set(1.1, 1.55, 1);
        buildingTransform.updateMatrix();
        const target = Math.random() > 0.7 ? warmWindowMatrices : litWindowMatrices;
        if (Math.random() > 0.2) target.push(buildingTransform.matrix.clone());
        buildingTransform.rotation.set(0, 0, 0);
      }
    }
  }
}
buildingInstances.count = buildingIndex;
buildingInstances.instanceMatrix.needsUpdate = true;
if (buildingInstances.instanceColor) buildingInstances.instanceColor.needsUpdate = true;
city.add(buildingInstances);

function addWindowInstances(material, matrices) {
  if (matrices.length === 0) return;
  const windows = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 1),
    material,
    matrices.length
  );
  matrices.forEach((matrix, index) => windows.setMatrixAt(index, matrix));
  windows.instanceMatrix.needsUpdate = true;
  city.add(windows);
}

addWindowInstances(litMaterial, litWindowMatrices);
addWindowInstances(warmWindowMaterial, warmWindowMatrices);

function addBuildingDetails(matrices, material, geometry, castShadow = false) {
  if (!matrices.length) return;
  const details = new THREE.InstancedMesh(geometry, material, matrices.length);
  matrices.forEach((matrix, index) => details.setMatrixAt(index, matrix));
  details.instanceMatrix.needsUpdate = true;
  details.castShadow = renderer.shadowMap.enabled && castShadow;
  city.add(details);
}

const masonryDetailMaterial = new THREE.MeshStandardMaterial({
  color: 0x65738a,
  emissive: 0x131b29,
  emissiveIntensity: 0.55,
  roughness: 0.76,
  metalness: 0.18
});
const rooftopMaterial = new THREE.MeshStandardMaterial({
  color: 0x303847,
  roughness: 0.82,
  metalness: 0.2
});
const balconyMaterial = new THREE.MeshStandardMaterial({
  color: 0x202734,
  roughness: 0.88,
  metalness: 0.08
});
addBuildingDetails(roofTrimMatrices, masonryDetailMaterial, new THREE.BoxGeometry(1, 1, 1), true);
addBuildingDetails(facadeColumnMatrices, masonryDetailMaterial, new THREE.BoxGeometry(1, 1, 1), true);
addBuildingDetails(rooftopEquipmentMatrices, rooftopMaterial, new THREE.BoxGeometry(1, 1, 1), true);
addBuildingDetails(facadeBandMatrices, masonryDetailMaterial, new THREE.BoxGeometry(1, 1, 1));
addBuildingDetails(windowFrameMatrices, rooftopMaterial, new THREE.BoxGeometry(1, 1, 1));
addBuildingDetails(balconyMatrices, balconyMaterial, new THREE.BoxGeometry(1, 1, 1));

// Streets and bridges.
for (let z = -145; z <= 145; z += 54) {
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(380, 7),
    new THREE.MeshStandardMaterial({
      color: streetMaterials[Math.abs(Math.round(z / 54)) % streetMaterials.length],
      roughness: 0.9
    })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, -13.8, z);
  city.add(road);
}

for (let x = -145; x <= 145; x += 72) {
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 300),
    new THREE.MeshStandardMaterial({ color: 0x202733, roughness: 0.9 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(x, -13.7, 0);
  city.add(road);
}

const bridge = new THREE.Mesh(
  new THREE.BoxGeometry(260, 3, 18),
  new THREE.MeshStandardMaterial({ color: 0x313743, roughness: 0.8 })
);
bridge.position.set(0, 6, -112);
bridge.rotation.z = -0.05;
city.add(bridge);

scene.add(city);

// Burning tower at the city center.
const tower = new THREE.Group();
tower.position.set(0, -9, -8);
const towerCore = new THREE.Mesh(
  new THREE.BoxGeometry(19, 78, 19),
  new THREE.MeshStandardMaterial({
    color: 0x302c30,
    emissive: 0x1d0c06,
    emissiveIntensity: 0.8,
    roughness: 0.65,
    metalness: 0.22
  })
);
towerCore.position.y = 34;
towerCore.castShadow = true;
tower.add(towerCore);

for (let i = 0; i < 7; i += 1) {
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(21 + i * 0.3, 1.2, 21 + i * 0.3),
    new THREE.MeshStandardMaterial({ color: 0x343640, roughness: 0.75 })
  );
  floor.position.y = 8 + i * 9;
  tower.add(floor);
}

for (let i = 0; i < 5; i += 1) {
  const antenna = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.22, 11 + i * 2, 5),
    new THREE.MeshStandardMaterial({ color: 0x15171c, metalness: 0.5 })
  );
  antenna.position.set((i - 2) * 2.6, 78 + i * 0.7, 0);
  tower.add(antenna);
}
city.add(tower);

const fireLight = new THREE.PointLight(0xff6a25, 105, 260, 2);
fireLight.position.set(0, 36, -8);
city.add(fireLight);

const buildingFires = [...buildingRecords]
  .filter((building) => building.top > -6)
  .sort(() => Math.random() - 0.5)
  .slice(0, window.innerWidth < 700 ? 10 : 16);
const fireSources = [{ x: 0, y: 29, z: -8, spread: 10 }, ...buildingFires.map((building) => ({
  x: building.x,
  y: building.top,
  z: building.z,
  spread: Math.min(building.width, building.depth) * 0.42
}))];
const flameMeshes = [];
function createFlameMaterial(coreColor, edgeColor, glow) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uCore: { value: new THREE.Color(coreColor) },
      uEdge: { value: new THREE.Color(edgeColor) },
      uGlow: { value: glow }
    },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        float rise = clamp(uv.y, 0.0, 1.0);
        p.x += sin(uTime * 8.0 + position.y * 6.0) * 0.075 * rise * rise;
        p.z += cos(uTime * 6.5 + position.y * 5.0) * 0.055 * rise * rise;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uCore;
      uniform vec3 uEdge;
      uniform float uGlow;
      varying vec2 vUv;
      void main() {
        float turbulence = sin(vUv.x * 36.0 + sin(vUv.y * 14.0 + uTime * 4.0));
        float height = clamp(vUv.y + turbulence * 0.035, 0.0, 1.0);
        float body = 1.0 - smoothstep(0.78, 1.0, height);
        float base = smoothstep(0.0, 0.12, height);
        float flicker = 0.76 + 0.24 * sin(uTime * 12.0 + vUv.x * 28.0 + vUv.y * 17.0);
        vec3 color = mix(uCore, uEdge, smoothstep(0.12, 0.96, height));
        color += uCore * pow(1.0 - height, 3.0) * 0.7;
        gl_FragColor = vec4(color * uGlow * flicker, body * base * flicker);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false
  });
}
const outerFlameMaterial = createFlameMaterial(0xff9a22, 0xff2404, 1.55);
const innerFlameMaterial = createFlameMaterial(0xffffb0, 0xff870e, 2.1);
const flameGeometry = new THREE.ConeGeometry(0.5, 1, 7);
for (const building of buildingFires) {
  const fireCountOnBuilding = 2 + Math.floor(Math.random() * 2);
  for (let i = 0; i < fireCountOnBuilding; i += 1) {
    const height = 4 + Math.random() * 7;
    const radius = 0.7 + Math.random() * 1.1;
    const x = building.x + (Math.random() - 0.5) * building.width * 0.65;
    const z = building.z + (Math.random() - 0.5) * building.depth * 0.65;
    const outer = new THREE.Mesh(flameGeometry, outerFlameMaterial);
    outer.position.set(x, building.top + height / 2, z);
    outer.scale.set(radius * 2, height, radius * 2);
    outer.renderOrder = 5;
    city.add(outer);
    flameMeshes.push({
      mesh: outer,
      phase: Math.random() * Math.PI * 2,
      base: outer.scale.clone(),
      baseX: outer.position.x
    });

    const inner = new THREE.Mesh(flameGeometry, innerFlameMaterial);
    inner.position.set(x, building.top + height * 0.29, z + 0.32);
    inner.scale.set(radius * 0.72, height * 0.56, radius * 0.72);
    inner.renderOrder = 6;
    city.add(inner);
    flameMeshes.push({
      mesh: inner,
      phase: Math.random() * Math.PI * 2,
      base: inner.scale.clone(),
      baseX: inner.position.x
    });
  }
}

const buildingFireLights = [];
for (let i = 1; i < fireSources.length; i += Math.ceil((fireSources.length - 1) / 7)) {
  const source = fireSources[i];
  const light = new THREE.PointLight(0xff6424, 22, 72, 2);
  light.position.set(source.x, source.y + 3, source.z);
  city.add(light);
  buildingFireLights.push({ light, phase: Math.random() * Math.PI * 2 });
}

const fireCount = window.innerWidth < 700 ? 420 : 780;
const firePositions = new Float32Array(fireCount * 3);
const fireSeeds = new Float32Array(fireCount);
for (let i = 0; i < fireCount; i += 1) {
  const source = fireSources[Math.floor(Math.random() * fireSources.length)];
  firePositions[i * 3] = source.x + (Math.random() - 0.5) * source.spread;
  firePositions[i * 3 + 1] = source.y + Math.random() * 8;
  firePositions[i * 3 + 2] = source.z + (Math.random() - 0.5) * source.spread;
  fireSeeds[i] = Math.random();
}
const fireGeometry = new THREE.BufferGeometry();
fireGeometry.setAttribute("position", new THREE.BufferAttribute(firePositions, 3));
const fire = new THREE.Points(
  fireGeometry,
  new THREE.PointsMaterial({
    color: 0xff6a18,
    size: 3.1,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true
  })
);
city.add(fire);

const emberCount = window.innerWidth < 700 ? 100 : 170;
const emberPositions = new Float32Array(emberCount * 3);
for (let i = 0; i < emberCount; i += 1) {
  const source = fireSources[Math.floor(Math.random() * fireSources.length)];
  emberPositions[i * 3] = source.x + (Math.random() - 0.5) * source.spread;
  emberPositions[i * 3 + 1] = source.y + Math.random() * 16;
  emberPositions[i * 3 + 2] = source.z + (Math.random() - 0.5) * source.spread;
}
const emberGeometry = new THREE.BufferGeometry();
emberGeometry.setAttribute("position", new THREE.BufferAttribute(emberPositions, 3));
const embers = new THREE.Points(
  emberGeometry,
  new THREE.PointsMaterial({
    color: 0xffa75a,
    size: 0.45,
    transparent: true,
    opacity: 0.86,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
);
city.add(embers);

const smokeCount = window.innerWidth < 700 ? 160 : 280;
const smokePositions = new Float32Array(smokeCount * 3);
const smokeHomes = [];
for (let i = 0; i < smokeCount; i += 1) {
  const source = fireSources[Math.floor(Math.random() * fireSources.length)];
  smokeHomes.push(source);
  smokePositions[i * 3] = source.x + (Math.random() - 0.5) * source.spread;
  smokePositions[i * 3 + 1] = source.y + Math.random() * 38;
  smokePositions[i * 3 + 2] = source.z + (Math.random() - 0.5) * source.spread;
}
const smokeGeometry = new THREE.BufferGeometry();
smokeGeometry.setAttribute("position", new THREE.BufferAttribute(smokePositions, 3));
const smoke = new THREE.Points(
  smokeGeometry,
  new THREE.PointsMaterial({
    color: 0x42454b,
    size: 6.4,
    transparent: true,
    opacity: 0.3,
    depthWrite: false
  })
);
city.add(smoke);

// Dense fine rain.
const rainCount = window.innerWidth < 700 ? 2300 : 5600;
const rainPositions = new Float32Array(rainCount * 2 * 3);
const rainColors = new Float32Array(rainCount * 2 * 3);
const rainLengths = new Float32Array(rainCount);
for (let i = 0; i < rainCount; i += 1) {
  const offset = i * 6;
  rainPositions[offset] = (Math.random() - 0.5) * 540;
  rainPositions[offset + 1] = Math.random() * 250 - 20;
  rainPositions[offset + 2] = Math.random() * 590 - 410;
  rainLengths[i] = 2.8 + Math.random() * 4.5;
  rainPositions[offset + 3] = rainPositions[offset] + 1.6;
  rainPositions[offset + 4] = rainPositions[offset + 1] - rainLengths[i];
  rainPositions[offset + 5] = rainPositions[offset + 2] + 0.45;
  const brightness = 0.42 + Math.random() * 0.42;
  rainColors.set([brightness * 0.72, brightness * 0.83, brightness, brightness * 0.72, brightness * 0.83, brightness], offset);
}
const rainGeometry = new THREE.BufferGeometry();
rainGeometry.setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
rainGeometry.setAttribute("color", new THREE.BufferAttribute(rainColors, 3));
const rain = new THREE.LineSegments(
  rainGeometry,
  new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.58,
    depthWrite: false
  })
);
scene.add(rain);

// Storm clouds.
const cloudGroup = new THREE.Group();
const cloudMaterial = new THREE.MeshBasicMaterial({
  color: 0x111827,
  transparent: true,
  opacity: 0.28,
  depthWrite: false
});
for (let i = 0; i < 28; i += 1) {
  const cloud = new THREE.Mesh(
    new THREE.SphereGeometry(24 + Math.random() * 34, 12, 8),
    cloudMaterial
  );
  cloud.position.set(
    (Math.random() - 0.5) * 560,
    150 + Math.random() * 55,
    -180 - Math.random() * 350
  );
  cloud.scale.y = 0.32;
  cloudGroup.add(cloud);
}
scene.add(cloudGroup);

const lightningLight = new THREE.PointLight(0x789fff, 0, 560, 1.5);
scene.add(lightningLight);
const activeLightning = [];

// Audio: local music plus synthesized atmosphere.
let audioContext = null;
let musicAudio = null;
let musicGain = null;
let ambientGain = null;
let soundEffectsGain = null;
let reverbSend = null;
let echoSend = null;
let shotBuffers = [];
let shotBufferGains = [];
let explosionBuffer = null;
let soundEffectsLoading = null;
let masterMuted = false;
let sceneStartedAt = 0;
let cameraRevealStarted = false;
let cameraRevealStart = 0;
let titleShown = false;
let nextLightning = 12;
let nextGunshot = 4;
let nextExplosion = 9;
let nextArtillery = 13;

function createAmbientSound() {
  audioContext = new (window.AudioContext || window.webkitAudioContext)();
  ambientGain = audioContext.createGain();
  ambientGain.gain.value = Number(ambientVolume.value) / 100;
  ambientGain.connect(audioContext.destination);
  soundEffectsGain = audioContext.createGain();
  const effectsCompressor = audioContext.createDynamicsCompressor();
  effectsCompressor.threshold.value = -20;
  effectsCompressor.knee.value = 12;
  effectsCompressor.ratio.value = 8;
  effectsCompressor.attack.value = 0.004;
  effectsCompressor.release.value = 0.24;
  soundEffectsGain.connect(effectsCompressor);
  effectsCompressor.connect(ambientGain);

  const reverb = audioContext.createConvolver();
  const reverbLength = Math.floor(audioContext.sampleRate * 2.8);
  const reverbImpulse = audioContext.createBuffer(2, reverbLength, audioContext.sampleRate);
  for (let channel = 0; channel < reverbImpulse.numberOfChannels; channel += 1) {
    const impulseSamples = reverbImpulse.getChannelData(channel);
    for (let i = 0; i < impulseSamples.length; i += 1) {
      const decay = 1 - i / impulseSamples.length;
      impulseSamples[i] = (Math.random() * 2 - 1) * Math.pow(decay, 3.2) * 0.015;
    }
  }
  reverb.buffer = reverbImpulse;
  reverb.normalize = false;
  reverbSend = audioContext.createGain();
  reverbSend.gain.value = 0.22;
  const reverbReturn = audioContext.createGain();
  reverbReturn.gain.value = 0.27;
  reverbSend.connect(reverb);
  reverb.connect(reverbReturn);
  reverbReturn.connect(soundEffectsGain);

  const echoDelay = audioContext.createDelay(1);
  echoDelay.delayTime.value = 0.31;
  const echoFeedback = audioContext.createGain();
  echoFeedback.gain.value = 0.32;
  const echoFilter = audioContext.createBiquadFilter();
  echoFilter.type = "lowpass";
  echoFilter.frequency.value = 1900;
  echoSend = audioContext.createGain();
  echoSend.gain.value = 0.22;
  const echoReturn = audioContext.createGain();
  echoReturn.gain.value = 0.45;
  echoSend.connect(echoDelay);
  echoDelay.connect(echoFilter);
  echoFilter.connect(echoReturn);
  echoReturn.connect(soundEffectsGain);
  echoDelay.connect(echoFeedback);
  echoFeedback.connect(echoDelay);

  // Soft rain noise through a low-pass filter.
  const noiseBuffer = audioContext.createBuffer(
    1,
    audioContext.sampleRate * 2,
    audioContext.sampleRate
  );
  const noiseData = noiseBuffer.getChannelData(0);
  for (let i = 0; i < noiseData.length; i += 1) {
    noiseData[i] = (Math.random() * 2 - 1) * 0.22;
  }
  const rainSource = audioContext.createBufferSource();
  rainSource.buffer = noiseBuffer;
  rainSource.loop = true;
  const rainFilter = audioContext.createBiquadFilter();
  rainFilter.type = "lowpass";
  rainFilter.frequency.value = 2800;
  rainSource.connect(rainFilter);
  rainFilter.connect(ambientGain);
  rainSource.start();

  musicAudio = new Audio(`./musique.mp3?v=${assetVersion}`);
  musicAudio.loop = true;
  musicAudio.preload = "auto";
  const musicSource = audioContext.createMediaElementSource(musicAudio);
  musicGain = audioContext.createGain();
  musicGain.gain.value = 0;
  musicSource.connect(musicGain);
  musicGain.connect(audioContext.destination);
}

function connectSoundEffect(node) {
  node.connect(soundEffectsGain);
  node.connect(reverbSend);
  node.connect(echoSend);
}

function smoothSoundTail(buffer) {
  const fadeFrames = Math.min(Math.floor(buffer.sampleRate * 0.09), buffer.length);
  const smoothed = audioContext.createBuffer(
    buffer.numberOfChannels,
    buffer.length,
    buffer.sampleRate
  );
  for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
    const input = buffer.getChannelData(channel);
    const output = smoothed.getChannelData(channel);
    output.set(input);
    for (let i = 0; i < fadeFrames; i += 1) {
      const index = buffer.length - fadeFrames + i;
      output[index] *= 1 - (i + 1) / fadeFrames;
    }
  }
  return smoothed;
}

function preloadSoundEffects() {
  if (soundEffectsLoading) return soundEffectsLoading;
  soundEffectsLoading = Promise.all(
    ["distant-shot-1.mp3", "distant-shot-2.mp3", "distant-explosion.mp3"].map(async (file) => {
      try {
        const response = await fetch(`./${file}?v=${assetVersion}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return smoothSoundTail(await audioContext.decodeAudioData(await response.arrayBuffer()));
      } catch (error) {
        console.error(`Could not load sound effect ${file}:`, error);
        return null;
      }
    })
  ).then(([shotOne, shotTwo, explosion]) => {
    shotBuffers = [shotOne, shotTwo].filter(Boolean);
    shotBufferGains = shotBuffers.map((buffer) => {
      let peak = 0;
      let sumSquares = 0;
      let sampleCount = 0;
      for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
        const samples = buffer.getChannelData(channel);
        for (let i = 0; i < samples.length; i += 1) {
          const sample = Math.abs(samples[i]);
          peak = Math.max(peak, sample);
          sumSquares += sample * sample;
          sampleCount += 1;
        }
      }
      const rms = Math.sqrt(sumSquares / sampleCount);
      return peak > 0 && rms > 0 ? Math.min(24, 0.11 / rms, 3 / peak) : 1;
    });
    explosionBuffer = explosion;
  });
  return soundEffectsLoading;
}

async function startExperience() {
  if (!audioContext) createAmbientSound();
  await audioContext.resume();
  preloadSoundEffects();
  musicAudio.play().catch((error) => {
    console.error("Could not start the background music:", error);
  });
  musicGain.gain.cancelScheduledValues(audioContext.currentTime);
  musicGain.gain.setValueAtTime(0, audioContext.currentTime);
  musicGain.gain.linearRampToValueAtTime(
    (Number(musicVolume.value) / 100) * 0.72,
    audioContext.currentTime + 3.5
  );
  sceneStartedAt = performance.now();
  nextGunshot = 3 + Math.random() * 2;
  nextExplosion = 7 + Math.random() * 3;
  nextArtillery = 11 + Math.random() * 3;
  entryScreen.classList.add("hidden");
  interfaceElement.classList.add("visible");
}

function thunder() {
  if (!audioContext) return;
  const duration = 2.2;
  const buffer = audioContext.createBuffer(
    1,
    audioContext.sampleRate * duration,
    audioContext.sampleRate
  );
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) {
    const fade = 1 - i / data.length;
    data[i] = (Math.random() * 2 - 1) * fade * fade * 0.5;
  }
  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  const filter = audioContext.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 180;
  const gain = audioContext.createGain();
  gain.gain.setValueAtTime(0.32, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  source.connect(filter);
  filter.connect(gain);
  connectSoundEffect(gain);
  source.start();
}

function playSoundBuffer(buffer, level = 1) {
  if (!buffer || !audioContext || audioContext.state !== "running") return false;
  const source = audioContext.createBufferSource();
  const gain = audioContext.createGain();
  source.buffer = buffer;
  gain.gain.value = level;
  source.connect(gain);
  connectSoundEffect(gain);
  source.start();
  return true;
}

function playSyntheticImpact(isExplosion) {
  if (!audioContext || audioContext.state !== "running") return;
  const duration = isExplosion ? 2.2 : 0.38;
  const buffer = audioContext.createBuffer(
    1,
    Math.ceil(audioContext.sampleRate * duration),
    audioContext.sampleRate
  );
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i += 1) {
    samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) ** (isExplosion ? 1.6 : 3);
  }
  const noise = audioContext.createBufferSource();
  noise.buffer = buffer;
  const filter = audioContext.createBiquadFilter();
  filter.type = isExplosion ? "lowpass" : "bandpass";
  filter.frequency.setValueAtTime(isExplosion ? 220 : 1050, audioContext.currentTime);
  if (!isExplosion) {
    filter.frequency.exponentialRampToValueAtTime(380, audioContext.currentTime + duration);
  }
  const noiseGain = audioContext.createGain();
  noiseGain.gain.setValueAtTime(isExplosion ? 0.95 : 0.62, audioContext.currentTime);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  noise.connect(filter);
  filter.connect(noiseGain);
  connectSoundEffect(noiseGain);
  noise.start();

  if (isExplosion) {
    const thump = audioContext.createOscillator();
    const thumpGain = audioContext.createGain();
    thump.type = "sine";
    thump.frequency.setValueAtTime(74, audioContext.currentTime);
    thump.frequency.exponentialRampToValueAtTime(28, audioContext.currentTime + 1.2);
    thumpGain.gain.setValueAtTime(0.8, audioContext.currentTime);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 1.2);
    thump.connect(thumpGain);
    connectSoundEffect(thumpGain);
    thump.start();
    thump.stop(audioContext.currentTime + 1.25);
  }
}

function playArtilleryWhistle() {
  if (!audioContext || audioContext.state !== "running") return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(1150, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(460, audioContext.currentTime + 2.4);
  gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
  gain.gain.linearRampToValueAtTime(0.18, audioContext.currentTime + 0.22);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 2.4);
  oscillator.connect(gain);
  connectSoundEffect(gain);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + 2.45);
}

function distantShot() {
  const index = Math.floor(Math.random() * shotBuffers.length);
  const buffer = shotBuffers[index];
  if (!playSoundBuffer(buffer, shotBufferGains[index] || 1)) playSyntheticImpact(false);
}

function distantExplosion(position = null) {
  if (!buildingRecords.length) return;
  if (!position) {
    const building = buildingRecords[Math.floor(Math.random() * buildingRecords.length)];
    position = new THREE.Vector3(
      building.x + (Math.random() - 0.5) * building.width * 0.65,
      Math.max(-8, building.top - 2),
      city.position.z + building.z + (Math.random() - 0.5) * building.depth * 0.6
    );
  }
  if (!playSoundBuffer(explosionBuffer, 1.5)) playSyntheticImpact(true);
  createSmokePuff(position);
  createExplosionBurst(position);
}

const artilleryShells = [];
function launchArtilleryShell() {
  const targetBuilding = buildingRecords[Math.floor(Math.random() * buildingRecords.length)];
  const target = new THREE.Vector3(
    targetBuilding.x,
    Math.max(-8, targetBuilding.top - 1),
    city.position.z + targetBuilding.z
  );
  const start = new THREE.Vector3(
    target.x + (Math.random() - 0.5) * 260,
    104 + Math.random() * 26,
    142 + Math.random() * 36
  );
  const shell = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.8, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffc15b, toneMapped: false })
  );
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(2.4, 8, 6),
    new THREE.MeshBasicMaterial({
      color: 0xff571c,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    })
  );
  const light = new THREE.PointLight(0xff6a28, 16, 54, 2);
  shell.add(core, glow, light);
  shell.position.copy(start);

  const trailPositions = new Float32Array(14 * 3);
  for (let i = 0; i < 14; i += 1) {
    trailPositions[i * 3] = start.x;
    trailPositions[i * 3 + 1] = start.y;
    trailPositions[i * 3 + 2] = start.z;
  }
  const trailGeometry = new THREE.BufferGeometry();
  trailGeometry.setAttribute("position", new THREE.BufferAttribute(trailPositions, 3));
  const trail = new THREE.Line(
    trailGeometry,
    new THREE.LineBasicMaterial({
      color: 0xff8a3c,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  scene.add(shell, trail);
  artilleryShells.push({
    shell,
    trail,
    start,
    target,
    age: 0,
    duration: 3.1 + Math.random() * 0.8
  });
  distantShot();
  playArtilleryWhistle();
}

const smokePuffs = [];
const explosionBursts = [];
function createSmokePuff(position) {
  const puff = new THREE.Mesh(
    new THREE.SphereGeometry(8, 10, 8),
    new THREE.MeshBasicMaterial({
      color: 0x252a31,
      transparent: true,
      opacity: 0.28,
      depthWrite: false
    })
  );
  puff.position.copy(position);
  puff.position.y += 4;
  puff.scale.setScalar(1);
  scene.add(puff);
  smokePuffs.push({ mesh: puff, age: 0 });
}

function createExplosionBurst(position) {
  const count = 110;
  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const direction = new THREE.Vector3(
      Math.random() * 2 - 1,
      Math.random() * 1.7 - 0.35,
      Math.random() * 2 - 1
    ).normalize();
    const speed = 18 + Math.random() * 55;
    velocities[i * 3] = direction.x * speed;
    velocities[i * 3 + 1] = direction.y * speed;
    velocities[i * 3 + 2] = direction.z * speed;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      color: 0xffa454,
      size: 2.8,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  particles.position.copy(position);
  scene.add(particles);

  const flashSphere = new THREE.Mesh(
    new THREE.SphereGeometry(1, 12, 10),
    new THREE.MeshBasicMaterial({
      color: 0xffa145,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  flashSphere.position.copy(position);
  scene.add(flashSphere);
  const light = new THREE.PointLight(0xff762e, 180, 280, 1.8);
  light.position.copy(position);
  scene.add(light);
  explosionBursts.push({ particles, velocities, flashSphere, light, age: 0 });
}

function createLightning() {
  const x = (Math.random() - 0.5) * 300;
  const z = -210 - Math.random() * 170;
  let previous = new THREE.Vector3(x, 170, z);
  const mainBolt = [previous.clone()];

  for (let i = 0; i < 9; i += 1) {
    const next = new THREE.Vector3(
      previous.x + (Math.random() - 0.5) * 30,
      previous.y - 13 - Math.random() * 8,
      previous.z + (Math.random() - 0.5) * 16
    );
    previous = next;
    mainBolt.push(next.clone());
  }

  const paths = [mainBolt];
  for (let branch = 2; branch < 8; branch += 2) {
    const branchPoints = [mainBolt[branch].clone()];
    let branchPoint = branchPoints[0];
    for (let segment = 0; segment < 3; segment += 1) {
      branchPoint = branchPoint.clone().add(new THREE.Vector3(
        (Math.random() - 0.5) * 26,
        -8 - Math.random() * 9,
        (Math.random() - 0.5) * 14
      ));
      branchPoints.push(branchPoint);
    }
    paths.push(branchPoints);
  }

  const bolt = new THREE.Group();
  for (const path of paths) {
    const curve = new THREE.CatmullRomCurve3(path);
    const glow = new THREE.Mesh(
      new THREE.TubeGeometry(curve, path.length * 5, 1.7, 5, false),
      new THREE.MeshBasicMaterial({
        color: 0x608cff,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
        toneMapped: false
      })
    );
    const core = new THREE.Mesh(
      new THREE.TubeGeometry(curve, path.length * 5, 0.48, 5, false),
      new THREE.MeshBasicMaterial({
        color: 0xd8e8ff,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
        toneMapped: false
      })
    );
    glow.renderOrder = 10;
    core.renderOrder = 11;
    bolt.add(glow, core);
  }
  scene.add(bolt);
  lightningLight.position.set(x, 110, z);
  lightningLight.intensity = 360;
  activeLightning.push({ bolt, remaining: 0.42 });
  thunder();
}

function updateRain(delta) {
  const positions = rainGeometry.attributes.position.array;
  for (let i = 0; i < rainCount; i += 1) {
    const offset = i * 6;
    positions[offset + 1] -= delta * (125 + (i % 13) * 5.2);
    positions[offset] -= delta * (15 + (i % 7) * 1.4);
    if (positions[offset + 1] < -18) {
      positions[offset] = (Math.random() - 0.5) * 540;
      positions[offset + 1] = 210 + Math.random() * 60;
      positions[offset + 2] = Math.random() * 620 - 460;
      rainLengths[i] = 2.8 + Math.random() * 4.5;
    }
    positions[offset + 3] = positions[offset] + 1.6;
    positions[offset + 4] = positions[offset + 1] - rainLengths[i];
    positions[offset + 5] = positions[offset + 2] + 0.45;
  }
  rainGeometry.attributes.position.needsUpdate = true;
}

function resetFireParticle(index) {
  const source = fireSources[Math.floor(Math.random() * fireSources.length)];
  firePositions[index * 3] = source.x + (Math.random() - 0.5) * source.spread;
  firePositions[index * 3 + 1] = source.y + Math.random() * 5;
  firePositions[index * 3 + 2] = source.z + (Math.random() - 0.5) * source.spread;
}

function resetEmber(index) {
  const source = fireSources[Math.floor(Math.random() * fireSources.length)];
  emberPositions[index * 3] = source.x + (Math.random() - 0.5) * source.spread;
  emberPositions[index * 3 + 1] = source.y + 5 + Math.random() * 8;
  emberPositions[index * 3 + 2] = source.z + (Math.random() - 0.5) * source.spread;
}

function updateParticles(elapsed) {
  const firePositionsArray = fireGeometry.attributes.position.array;
  for (let i = 0; i < fireCount; i += 1) {
    const seed = fireSeeds[i];
    firePositionsArray[i * 3] += Math.sin(elapsed * 1.8 + seed * 20) * 0.018;
    firePositionsArray[i * 3 + 1] += 0.055 + seed * 0.11;
    if (firePositionsArray[i * 3 + 1] > 90) {
      resetFireParticle(i);
    }
  }
  fireGeometry.attributes.position.needsUpdate = true;

  const emberPositionsArray = emberGeometry.attributes.position.array;
  for (let i = 0; i < emberCount; i += 1) {
    emberPositionsArray[i * 3] += Math.sin(elapsed * 0.8 + i) * 0.018;
    emberPositionsArray[i * 3 + 1] += 0.075 + (i % 5) * 0.012;
    if (emberPositionsArray[i * 3 + 1] > 125) {
      resetEmber(i);
    }
  }
  emberGeometry.attributes.position.needsUpdate = true;

  const smokePositionsArray = smokeGeometry.attributes.position.array;
  for (let i = 0; i < smokeCount; i += 1) {
    const source = smokeHomes[i];
    smokePositionsArray[i * 3] += Math.sin(elapsed * 0.22 + i) * 0.012;
    smokePositionsArray[i * 3 + 1] += 0.016 + (i % 4) * 0.004;
    smokePositionsArray[i * 3 + 2] += Math.cos(elapsed * 0.17 + i) * 0.009;
    if (smokePositionsArray[i * 3 + 1] > source.y + 46) {
      smokePositionsArray[i * 3] = source.x + (Math.random() - 0.5) * source.spread;
      smokePositionsArray[i * 3 + 1] = source.y + Math.random() * 5;
      smokePositionsArray[i * 3 + 2] = source.z + (Math.random() - 0.5) * source.spread;
    }
  }
  smokeGeometry.attributes.position.needsUpdate = true;

  fireLight.intensity = 110 + Math.sin(elapsed * 9.2) * 18 + Math.sin(elapsed * 17.1) * 11;
  fire.material.opacity = 0.72 + Math.sin(elapsed * 4.1) * 0.12;
  for (const flame of flameMeshes) {
    const flicker = 0.82 + Math.sin(elapsed * 13 + flame.phase) * 0.18;
    flame.mesh.scale.set(
      flame.base.x * (0.9 + Math.sin(elapsed * 8 + flame.phase) * 0.08),
      flame.base.y * flicker,
      flame.base.z * (0.9 + Math.cos(elapsed * 9 + flame.phase) * 0.08)
    );
    flame.mesh.position.x = flame.baseX + Math.sin(elapsed * 4 + flame.phase) * 0.24;
  }
  outerFlameMaterial.uniforms.uTime.value = elapsed;
  innerFlameMaterial.uniforms.uTime.value = elapsed;
  for (const source of buildingFireLights) {
    source.light.intensity = 18 + Math.sin(elapsed * 8 + source.phase) * 5;
  }
}

function updateSmokePuffs(delta) {
  for (let i = smokePuffs.length - 1; i >= 0; i -= 1) {
    const puff = smokePuffs[i];
    puff.age += delta;
    puff.mesh.position.y += delta * 3.2;
    puff.mesh.position.x += Math.sin(puff.age) * delta * 1.2;
    const scale = 1 + puff.age * 0.34;
    puff.mesh.scale.setScalar(scale);
    puff.mesh.material.opacity = Math.max(0, 0.28 - puff.age * 0.025);
    if (puff.age > 11) {
      scene.remove(puff.mesh);
      puff.mesh.geometry.dispose();
      puff.mesh.material.dispose();
      smokePuffs.splice(i, 1);
    }
  }
}

function updateTransientEffects(delta) {
  for (let i = activeLightning.length - 1; i >= 0; i -= 1) {
    const effect = activeLightning[i];
    effect.remaining -= delta;
    effect.bolt.children.forEach((mesh) => {
      mesh.material.opacity = Math.max(0, effect.remaining / 0.42);
    });
    if (effect.remaining <= 0) {
      scene.remove(effect.bolt);
      effect.bolt.traverse((object) => {
        if (object.isMesh) {
          object.geometry.dispose();
          object.material.dispose();
        }
      });
      activeLightning.splice(i, 1);
    }
  }
  lightningLight.intensity = activeLightning.length
    ? 360 * Math.max(0, activeLightning[0].remaining / 0.42)
    : 0;

  for (let i = artilleryShells.length - 1; i >= 0; i -= 1) {
    const shell = artilleryShells[i];
    shell.age += delta;
    const progress = Math.min(shell.age / shell.duration, 1);
    shell.shell.position.lerpVectors(shell.start, shell.target, progress);
    shell.shell.position.y += Math.sin(progress * Math.PI) * 54;
    const positions = shell.trail.geometry.attributes.position.array;
    for (let point = 13; point > 0; point -= 1) {
      positions[point * 3] = positions[(point - 1) * 3];
      positions[point * 3 + 1] = positions[(point - 1) * 3 + 1];
      positions[point * 3 + 2] = positions[(point - 1) * 3 + 2];
    }
    positions[0] = shell.shell.position.x;
    positions[1] = shell.shell.position.y;
    positions[2] = shell.shell.position.z;
    shell.trail.geometry.attributes.position.needsUpdate = true;
    if (progress >= 1) {
      scene.remove(shell.shell, shell.trail);
      shell.shell.traverse((object) => {
        if (object.isMesh) {
          object.geometry.dispose();
          object.material.dispose();
        }
      });
      shell.trail.geometry.dispose();
      shell.trail.material.dispose();
      artilleryShells.splice(i, 1);
      distantExplosion(shell.target.clone());
    }
  }

  for (let i = explosionBursts.length - 1; i >= 0; i -= 1) {
    const burst = explosionBursts[i];
    burst.age += delta;
    const positions = burst.particles.geometry.attributes.position.array;
    for (let particle = 0; particle < burst.velocities.length / 3; particle += 1) {
      const index = particle * 3;
      positions[index] += burst.velocities[index] * delta;
      positions[index + 1] += burst.velocities[index + 1] * delta;
      positions[index + 2] += burst.velocities[index + 2] * delta;
      burst.velocities[index + 1] -= 32 * delta;
    }
    burst.particles.geometry.attributes.position.needsUpdate = true;
    burst.particles.material.opacity = Math.max(0, 1 - burst.age / 1.35);
    burst.flashSphere.scale.setScalar(2 + burst.age * 42);
    burst.flashSphere.material.opacity = Math.max(0, 0.8 - burst.age * 2.2);
    burst.light.intensity = Math.max(0, 180 * (1 - burst.age / 0.7));
    if (burst.age > 1.5) {
      scene.remove(burst.particles, burst.flashSphere, burst.light);
      burst.particles.geometry.dispose();
      burst.particles.material.dispose();
      burst.flashSphere.geometry.dispose();
      burst.flashSphere.material.dispose();
      explosionBursts.splice(i, 1);
    }
  }
}

enterButton.addEventListener("click", startExperience);

settingsButton.addEventListener("click", () => {
  const open = !settingsPanel.classList.contains("open");
  settingsPanel.classList.toggle("open", open);
  settingsButton.classList.toggle("open", open);
  settingsPanel.setAttribute("aria-hidden", String(!open));
  settingsButton.setAttribute("aria-expanded", String(open));
});

closeSettings.addEventListener("click", () => {
  settingsPanel.classList.remove("open");
  settingsButton.classList.remove("open");
  settingsPanel.setAttribute("aria-hidden", "true");
  settingsButton.setAttribute("aria-expanded", "false");
});

musicVolume.addEventListener("input", () => {
  const value = Number(musicVolume.value);
  musicOutput.value = `${value}%`;
  if (musicGain && !masterMuted) {
    musicGain.gain.setTargetAtTime(value / 100 * 0.72, audioContext.currentTime, 0.08);
  }
});

ambientVolume.addEventListener("input", () => {
  const value = Number(ambientVolume.value);
  ambientOutput.value = `${value}%`;
  if (ambientGain && !masterMuted) {
    ambientGain.gain.setTargetAtTime(value / 100, audioContext.currentTime, 0.08);
  }
});

muteButton.addEventListener("click", () => {
  masterMuted = !masterMuted;
  muteButton.textContent = masterMuted ? "Activer le son" : "Muet";
  if (musicGain) {
    musicGain.gain.setTargetAtTime(
      masterMuted ? 0 : Number(musicVolume.value) / 100 * 0.72,
      audioContext.currentTime,
      0.06
    );
  }
  if (ambientGain) {
    ambientGain.gain.setTargetAtTime(
      masterMuted ? 0 : Number(ambientVolume.value) / 100,
      audioContext.currentTime,
      0.06
    );
  }
});

const pointer = { x: 0, y: 0 };
window.addEventListener("pointermove", (event) => {
  pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
  pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
});

const clock = new THREE.Clock();
let rendererReady = false;
function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.033);
  const elapsed = clock.elapsedTime;

  updateRain(delta);
  updateParticles(elapsed);
  updateSmokePuffs(delta);
  updateTransientEffects(delta);
  cloudGroup.rotation.y = elapsed * 0.002;

  if (sceneStartedAt) {
    const sceneTime = (performance.now() - sceneStartedAt) / 1000;

    if (sceneTime >= 7 && !cameraRevealStarted) {
      cameraRevealStarted = true;
      cameraRevealStart = performance.now();
      createLightning();
    }

    let revealT = 0;
    if (cameraRevealStarted) {
      const revealElapsed = (performance.now() - cameraRevealStart) / 1000;
      revealT = Math.min(revealElapsed / 4.2, 1);
    }

    const easedReveal = revealT * revealT * (3 - 2 * revealT);
    const breath = Math.sin(performance.now() * 0.00018) * (sceneStartedAt ? 0.24 : 0);
    camera.position.copy(cameraInitialPosition).lerp(cameraRevealPosition, easedReveal);
    camera.position.x += pointer.x * 2.8;
    camera.position.y += breath + pointer.y * -1.3;
    const cameraTarget = cameraInitialTarget.clone().lerp(cameraRevealTarget, easedReveal);
    cameraTarget.x -= pointer.x * 5;
    cameraTarget.y += breath * 0.3 + pointer.y * 2.2;
    camera.lookAt(cameraTarget);

    if (sceneTime >= 20 && !titleShown) {
      titleShown = true;
      titleCard.classList.add("visible");
    }

    if (sceneTime > nextLightning) {
      createLightning();
      nextLightning = sceneTime + 9 + Math.random() * 15;
    }

    if (sceneTime > nextGunshot) {
      distantShot();
      nextGunshot = sceneTime + 6 + Math.random() * 10;
    }

    if (sceneTime > nextExplosion) {
      distantExplosion();
      nextExplosion = sceneTime + 9 + Math.random() * 17;
    }

    if (sceneTime > nextArtillery) {
      launchArtilleryShell();
      nextArtillery = sceneTime + 13 + Math.random() * 13;
    }
  }

  renderer.render(scene, camera);
  if (!rendererReady) {
    rendererReady = true;
    document.body.classList.add("webgl-ready");
  }
}

animate();
