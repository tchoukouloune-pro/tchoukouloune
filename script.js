import * as THREE from "three";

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
const flashElement = document.querySelector("#flash");

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: window.devicePixelRatio < 2,
  powerPreference: "high-performance"
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.68;
renderer.shadowMap.enabled = window.innerWidth > 700;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050813);
scene.fog = new THREE.FogExp2(0x09111f, 0.0068);

const camera = new THREE.PerspectiveCamera(
  46,
  window.innerWidth / window.innerHeight,
  0.1,
  1400
);
camera.position.set(0, 42, 115);
camera.lookAt(0, 12, -210);

// Soft moonlit illumination.
scene.add(new THREE.HemisphereLight(0x7285ae, 0x080a0d, 0.72));
const moonLight = new THREE.DirectionalLight(0x9fb8df, 1.25);
moonLight.position.set(-90, 130, 40);
moonLight.castShadow = renderer.shadowMap.enabled;
moonLight.shadow.mapSize.set(1024, 1024);
scene.add(moonLight);

// Rocky ridge and foreground silhouettes.
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(1000, 1000, 1, 1),
  new THREE.MeshStandardMaterial({
    color: 0x10151a,
    roughness: 1,
    metalness: 0
  })
);
ground.rotation.x = -Math.PI / 2;
ground.position.set(0, -5, -260);
ground.receiveShadow = true;
scene.add(ground);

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
  color: 0x161c27,
  roughness: 0.82,
  metalness: 0.12
});
const litMaterial = new THREE.MeshBasicMaterial({ color: 0x607da0 });
const warmWindowMaterial = new THREE.MeshBasicMaterial({ color: 0xb58b50 });
const streetMaterials = [0x202833, 0x252d38, 0x1a202a];

for (let x = -180; x <= 180; x += 16) {
  for (let z = -150; z <= 150; z += 18) {
    if (Math.abs(x) < 14 && Math.abs(z) < 12) continue;
    if (Math.abs(x) % 48 < 5 && Math.abs(z) % 54 < 5) continue;
    const width = 7 + Math.random() * 6;
    const depth = 7 + Math.random() * 7;
    const height = 8 + Math.random() * 35;
    const building = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      buildingMaterial.clone()
    );
    building.material.color.offsetHSL(0, 0, (Math.random() - 0.5) * 0.025);
    building.position.set(x + (Math.random() - 0.5) * 3, height / 2 - 5, z);
    building.castShadow = renderer.shadowMap.enabled;
    building.receiveShadow = true;
    city.add(building);

    if (Math.random() > 0.38) {
      const floors = Math.floor(height / 5);
      for (let floor = 1; floor < floors; floor += 1) {
        if (Math.random() > 0.55) {
          const windowMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(1.25, 0.8),
            Math.random() > 0.72 ? warmWindowMaterial : litMaterial
          );
          windowMesh.position.set(
            building.position.x,
            floor * 5 - 3,
            building.position.z + depth / 2 + 0.02
          );
          city.add(windowMesh);
        }
      }
    }
  }
}

// Streets and bridges.
for (let z = -145; z <= 145; z += 54) {
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(380, 7),
    new THREE.MeshStandardMaterial({
      color: streetMaterials[Math.abs(z / 54) % streetMaterials.length],
      roughness: 0.9
    })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, -4.8, z);
  city.add(road);
}

for (let x = -145; x <= 145; x += 72) {
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 300),
    new THREE.MeshStandardMaterial({ color: 0x202733, roughness: 0.9 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(x, -4.7, 0);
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
tower.position.set(0, 0, -8);
const towerCore = new THREE.Mesh(
  new THREE.BoxGeometry(19, 78, 19),
  new THREE.MeshStandardMaterial({ color: 0x242731, roughness: 0.65, metalness: 0.22 })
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

const fireLight = new THREE.PointLight(0xff6a25, 70, 230, 2);
fireLight.position.set(0, 45, -8);
city.add(fireLight);

const fireCount = window.innerWidth < 700 ? 260 : 420;
const firePositions = new Float32Array(fireCount * 3);
const fireSeeds = new Float32Array(fireCount);
for (let i = 0; i < fireCount; i += 1) {
  firePositions[i * 3] = (Math.random() - 0.5) * 18;
  firePositions[i * 3 + 1] = 24 + Math.random() * 52;
  firePositions[i * 3 + 2] = -8 + (Math.random() - 0.5) * 18;
  fireSeeds[i] = Math.random();
}
const fireGeometry = new THREE.BufferGeometry();
fireGeometry.setAttribute("position", new THREE.BufferAttribute(firePositions, 3));
const fire = new THREE.Points(
  fireGeometry,
  new THREE.PointsMaterial({
    color: 0xff7b32,
    size: 2.2,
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
  emberPositions[i * 3] = (Math.random() - 0.5) * 38;
  emberPositions[i * 3 + 1] = 34 + Math.random() * 58;
  emberPositions[i * 3 + 2] = -8 + (Math.random() - 0.5) * 38;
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
for (let i = 0; i < smokeCount; i += 1) {
  smokePositions[i * 3] = (Math.random() - 0.5) * 28;
  smokePositions[i * 3 + 1] = 60 + Math.random() * 85;
  smokePositions[i * 3 + 2] = -8 + (Math.random() - 0.5) * 28;
}
const smokeGeometry = new THREE.BufferGeometry();
smokeGeometry.setAttribute("position", new THREE.BufferAttribute(smokePositions, 3));
const smoke = new THREE.Points(
  smokeGeometry,
  new THREE.PointsMaterial({
    color: 0x252933,
    size: 5.8,
    transparent: true,
    opacity: 0.25,
    depthWrite: false
  })
);
city.add(smoke);

// Dense fine rain.
const rainCount = window.innerWidth < 700 ? 1100 : 2200;
const rainPositions = new Float32Array(rainCount * 3);
for (let i = 0; i < rainCount; i += 1) {
  rainPositions[i * 3] = (Math.random() - 0.5) * 520;
  rainPositions[i * 3 + 1] = Math.random() * 260 - 20;
  rainPositions[i * 3 + 2] = Math.random() * 700 - 390;
}
const rainGeometry = new THREE.BufferGeometry();
rainGeometry.setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
const rain = new THREE.Points(
  rainGeometry,
  new THREE.PointsMaterial({
    color: 0xb7c6df,
    size: 0.48,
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

// Shell and shell trail.
const shell = new THREE.Mesh(
  new THREE.SphereGeometry(0.8, 8, 8),
  new THREE.MeshBasicMaterial({ color: 0xffd38a })
);
shell.visible = false;
scene.add(shell);
const shellGlow = new THREE.PointLight(0xff8a38, 0, 100);
shell.add(shellGlow);
const trailPositions = new Float32Array(18 * 3);
const trailGeometry = new THREE.BufferGeometry();
trailGeometry.setAttribute("position", new THREE.BufferAttribute(trailPositions, 3));
const trail = new THREE.Line(
  trailGeometry,
  new THREE.LineBasicMaterial({
    color: 0xffaa66,
    transparent: true,
    opacity: 0.7
  })
);
trail.visible = false;
scene.add(trail);

// Audio: local music plus synthesized atmosphere.
let audioContext = null;
let musicAudio = null;
let musicGain = null;
let ambientGain = null;
let masterMuted = false;
let sceneStartedAt = 0;
let shellActive = false;
let shellStart = 0;
let cameraRevealStarted = false;
let cameraRevealStart = 0;
let titleShown = false;
let nextLightning = 15;
let nextShell = 27;
let nextGunshot = 5;

function createAmbientSound() {
  audioContext = new (window.AudioContext || window.webkitAudioContext)();
  ambientGain = audioContext.createGain();
  ambientGain.gain.value = 0.35;
  ambientGain.connect(audioContext.destination);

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

  musicAudio = new Audio("./musique.mp3");
  musicAudio.loop = true;
  musicAudio.preload = "auto";
  const musicSource = audioContext.createMediaElementSource(musicAudio);
  musicGain = audioContext.createGain();
  musicGain.gain.value = 0;
  musicSource.connect(musicGain);
  musicGain.connect(audioContext.destination);
}

async function startExperience() {
  if (!audioContext) createAmbientSound();
  await audioContext.resume();
  musicAudio.play().catch(() => {});
  musicGain.gain.cancelScheduledValues(audioContext.currentTime);
  musicGain.gain.setValueAtTime(0, audioContext.currentTime);
  musicGain.gain.linearRampToValueAtTime(
    (Number(musicVolume.value) / 100) * 0.72,
    audioContext.currentTime + 3.5
  );
  sceneStartedAt = performance.now();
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
  gain.gain.setValueAtTime(0.16, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ambientGain);
  source.start();
}

function shellWhistle() {
  if (!audioContext) return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(780, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(145, audioContext.currentTime + 1.7);
  gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.04, audioContext.currentTime + 0.25);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 1.7);
  oscillator.connect(gain);
  gain.connect(ambientGain);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + 1.8);
}

function distantShot() {
  if (!audioContext) return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "triangle";
  oscillator.frequency.setValueAtTime(75, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(35, audioContext.currentTime + 0.18);
  gain.gain.setValueAtTime(0.025, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.22);
  oscillator.connect(gain);
  gain.connect(ambientGain);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.24);
}

function explosion() {
  if (!audioContext) return;
  thunder();
  triggerFlash(0.75);
  createSmokePuff();
}

const smokePuffs = [];
function createSmokePuff() {
  const puff = new THREE.Mesh(
    new THREE.SphereGeometry(8, 10, 8),
    new THREE.MeshBasicMaterial({
      color: 0x252a31,
      transparent: true,
      opacity: 0.28,
      depthWrite: false
    })
  );
  puff.position.set((Math.random() - 0.5) * 170, 2, city.position.z - 100 - Math.random() * 90);
  puff.scale.setScalar(1);
  scene.add(puff);
  smokePuffs.push({ mesh: puff, age: 0 });
}

function triggerFlash(strength = 1) {
  flashElement.classList.remove("active");
  void flashElement.offsetWidth;
  flashElement.style.opacity = String(strength);
  flashElement.classList.add("active");
}

function launchShell() {
  shellActive = true;
  shellStart = performance.now();
  shell.visible = true;
  trail.visible = true;
  shellGlow.intensity = 85;
  shellWhistle();
}

function updateShell(now) {
  if (!shellActive) return;
  const elapsed = (now - shellStart) / 1000;
  const duration = 1.55;
  const t = Math.min(elapsed / duration, 1);
  const start = new THREE.Vector3(-165, 118, 95);
  const end = new THREE.Vector3(
    (Math.random() - 0.5) * 90,
    8,
    city.position.z - 75
  );
  if (!updateShell.end) updateShell.end = end.clone();
  shell.position.lerpVectors(start, updateShell.end, t);
  shell.position.y += Math.sin(t * Math.PI) * 56;

  for (let i = 0; i < 18; i += 1) {
    const trailT = Math.max(0, t - i * 0.012);
    const position = new THREE.Vector3().lerpVectors(start, updateShell.end, trailT);
    position.y += Math.sin(trailT * Math.PI) * 56;
    trailPositions[i * 3] = position.x;
    trailPositions[i * 3 + 1] = position.y;
    trailPositions[i * 3 + 2] = position.z;
  }
  trailGeometry.attributes.position.needsUpdate = true;

  if (t >= 1) {
    shellActive = false;
    shell.visible = false;
    trail.visible = false;
    updateShell.end = null;
    explosion();
  }
}

function updateRain(delta) {
  const positions = rainGeometry.attributes.position.array;
  for (let i = 0; i < rainCount; i += 1) {
    positions[i * 3 + 1] -= delta * (115 + (i % 11) * 4);
    positions[i * 3] -= delta * 9;
    if (positions[i * 3 + 1] < -18) {
      positions[i * 3 + 1] = 240 + Math.random() * 40;
      positions[i * 3] = (Math.random() - 0.5) * 520;
      positions[i * 3 + 2] = Math.random() * 700 - 390;
    }
  }
  rainGeometry.attributes.position.needsUpdate = true;
}

function updateParticles(elapsed) {
  const firePositionsArray = fireGeometry.attributes.position.array;
  for (let i = 0; i < fireCount; i += 1) {
    const seed = fireSeeds[i];
    firePositionsArray[i * 3] += Math.sin(elapsed * 1.8 + seed * 20) * 0.012;
    firePositionsArray[i * 3 + 1] += 0.045 + seed * 0.085;
    if (firePositionsArray[i * 3 + 1] > 78) {
      firePositionsArray[i * 3] = (Math.random() - 0.5) * 18;
      firePositionsArray[i * 3 + 1] = 24 + Math.random() * 7;
      firePositionsArray[i * 3 + 2] = -8 + (Math.random() - 0.5) * 18;
    }
  }
  fireGeometry.attributes.position.needsUpdate = true;

  const emberPositionsArray = emberGeometry.attributes.position.array;
  for (let i = 0; i < emberCount; i += 1) {
    emberPositionsArray[i * 3] += Math.sin(elapsed * 0.8 + i) * 0.018;
    emberPositionsArray[i * 3 + 1] += 0.075 + (i % 5) * 0.012;
    if (emberPositionsArray[i * 3 + 1] > 112) {
      emberPositionsArray[i * 3] = (Math.random() - 0.5) * 38;
      emberPositionsArray[i * 3 + 1] = 32;
      emberPositionsArray[i * 3 + 2] = -8 + (Math.random() - 0.5) * 38;
    }
  }
  emberGeometry.attributes.position.needsUpdate = true;

  const smokePositionsArray = smokeGeometry.attributes.position.array;
  for (let i = 0; i < smokeCount; i += 1) {
    smokePositionsArray[i * 3] += Math.sin(elapsed * 0.22 + i) * 0.012;
    smokePositionsArray[i * 3 + 1] += 0.025 + (i % 4) * 0.006;
    if (smokePositionsArray[i * 3 + 1] > 165) {
      smokePositionsArray[i * 3] = (Math.random() - 0.5) * 28;
      smokePositionsArray[i * 3 + 1] = 57;
      smokePositionsArray[i * 3 + 2] = -8 + (Math.random() - 0.5) * 28;
    }
  }
  smokeGeometry.attributes.position.needsUpdate = true;

  fireLight.intensity = 55 + Math.sin(elapsed * 9.2) * 12 + Math.sin(elapsed * 17.1) * 7;
  fire.material.opacity = 0.72 + Math.sin(elapsed * 4.1) * 0.12;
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
function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.033);
  const elapsed = clock.elapsedTime;

  updateRain(delta);
  updateParticles(elapsed);
  updateSmokePuffs(delta);
  updateShell(performance.now());
  cloudGroup.rotation.y = elapsed * 0.002;

  if (sceneStartedAt) {
    const sceneTime = (performance.now() - sceneStartedAt) / 1000;

    if (sceneTime >= 7 && !cameraRevealStarted) {
      cameraRevealStarted = true;
      cameraRevealStart = performance.now();
      launchShell();
      triggerFlash(1);
      thunder();
    }

    if (cameraRevealStarted) {
      const revealElapsed = (performance.now() - cameraRevealStart) / 1000;
      const revealT = Math.min(revealElapsed / 4.2, 1);
      const eased = 1 - Math.pow(1 - revealT, 3);
      camera.position.y = 42 + eased * 9;
      camera.rotation.x = THREE.MathUtils.lerp(camera.rotation.x, -0.14, delta * 1.15);
      camera.lookAt(
        THREE.MathUtils.lerp(0, 0, eased),
        THREE.MathUtils.lerp(12, 16, eased),
        THREE.MathUtils.lerp(-210, -250, eased)
      );
    } else {
      camera.rotation.x = THREE.MathUtils.lerp(camera.rotation.x, -0.05, delta * 0.8);
      camera.lookAt(0, 28, -210);
    }

    if (sceneTime >= 20 && !titleShown) {
      titleShown = true;
      titleCard.classList.add("visible");
    }

    if (sceneTime > nextLightning) {
      triggerFlash(0.45 + Math.random() * 0.45);
      thunder();
      nextLightning = sceneTime + 14 + Math.random() * 25;
    }

    if (sceneTime > nextShell) {
      launchShell();
      nextShell = sceneTime + 12 + Math.random() * 18;
    }

    if (sceneTime > nextGunshot) {
      distantShot();
      nextGunshot = sceneTime + 4 + Math.random() * 9;
    }
  }

  // Minimal breathing movement and mouse parallax.
  const breath = sceneStartedAt ? Math.sin(performance.now() * 0.00018) * 0.24 : 0;
  camera.position.x += ((pointer.x * 2.8) - camera.position.x + (cameraRevealStarted ? 0 : 0)) * delta * 0.25;
  camera.position.y += (breath - (camera.position.y - camera.position.y)) * delta * 0.08;

  renderer.render(scene, camera);
}

animate();
