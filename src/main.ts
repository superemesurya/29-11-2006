
import './style.css';

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ==========================================
// 01. SCENE CONFIGURATION
// ==========================================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x030308);
scene.fog = new THREE.FogExp2(0x030308, 0.018);

// ==========================================
// 02. CAMERA
// ==========================================

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

camera.position.set(0, 1.5, 9);

// ==========================================
// 03. RENDERER
// ==========================================

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance',
});

renderer.setSize(window.innerWidth, window.innerHeight);

renderer.setPixelRatio(
  Math.min(window.devicePixelRatio, 2)
);

renderer.outputColorSpace = THREE.SRGBColorSpace;

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

document.body.appendChild(renderer.domElement);

// ==========================================
// 04. ORBITAL CAMERA CONTROLS
// ==========================================

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 0.055;

controls.enablePan = false;
controls.enableZoom = true;

controls.minDistance = 3;
controls.maxDistance = 18;

controls.autoRotate = false;

// ==========================================
// 05. LIGHTING
// ==========================================

const ambientLight = new THREE.AmbientLight(
  0xffffff,
  0.35
);

scene.add(ambientLight);

const mainLight = new THREE.PointLight(
  0x8b7cff,
  35,
  20
);

mainLight.position.set(3, 4, 4);
scene.add(mainLight);

const secondaryLight = new THREE.PointLight(
  0x42dfff,
  20,
  15
);

secondaryLight.position.set(-4, -2, -3);
scene.add(secondaryLight);

// ==========================================
// 06. PROCEDURAL TEST OBJECT
// ==========================================

const core = new THREE.Group();

scene.add(core);

// Main geometric structure
const coreGeometry = new THREE.IcosahedronGeometry(
  1.15,
  2
);

const coreMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x101326,
  metalness: 0.65,
  roughness: 0.28,
  emissive: 0x21164d,
  emissiveIntensity: 1.2,
  flatShading: true,
});

const coreMesh = new THREE.Mesh(
  coreGeometry,
  coreMaterial
);

core.add(coreMesh);

// Wireframe structure
const wireGeometry = new THREE.EdgesGeometry(
  new THREE.IcosahedronGeometry(1.19, 2)
);

const wireMaterial = new THREE.LineBasicMaterial({
  color: 0x8b7cff,
  transparent: true,
  opacity: 0.65,
});

const wireframe = new THREE.LineSegments(
  wireGeometry,
  wireMaterial
);

core.add(wireframe);

// Inner luminous point
const innerGeometry = new THREE.SphereGeometry(
  0.16,
  24,
  24
);

const innerMaterial = new THREE.MeshBasicMaterial({
  color: 0x8ceaff,
});

const innerCore = new THREE.Mesh(
  innerGeometry,
  innerMaterial
);

core.add(innerCore);

// ==========================================
// 07. PROCEDURAL STAR FIELD
// ==========================================

const starCount = 2400;

const starPositions = new Float32Array(starCount * 3);
const starColors = new Float32Array(starCount * 3);

const random = (min: number, max: number) =>
  min + Math.random() * (max - min);

for (let i = 0; i < starCount; i++) {
  const radius = random(12, 65);

  const theta = random(0, Math.PI * 2);
  const phi = Math.acos(random(-1, 1));

  const x = radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.sin(phi) * Math.sin(theta);
  const z = radius * Math.cos(phi);

  starPositions[i * 3] = x;
  starPositions[i * 3 + 1] = y;
  starPositions[i * 3 + 2] = z;

  const color = new THREE.Color();

  const choice = Math.random();

  if (choice < 0.5) {
    color.setHex(0xffffff);
  } else if (choice < 0.75) {
    color.setHex(0x8b7cff);
  } else {
    color.setHex(0x59dfff);
  }

  starColors[i * 3] = color.r;
  starColors[i * 3 + 1] = color.g;
  starColors[i * 3 + 2] = color.b;
}

const starGeometry = new THREE.BufferGeometry();

starGeometry.setAttribute(
  'position',
  new THREE.BufferAttribute(starPositions, 3)
);

starGeometry.setAttribute(
  'color',
  new THREE.BufferAttribute(starColors, 3)
);

const starMaterial = new THREE.PointsMaterial({
  size: 0.075,
  vertexColors: true,
  transparent: true,
  opacity: 0.8,
  sizeAttenuation: true,
});

const stars = new THREE.Points(
  starGeometry,
  starMaterial
);

scene.add(stars);

// ==========================================
// 08. ANIMATION LOOP
// ==========================================

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const elapsed = clock.getElapsedTime();

  // Gentle object movement
  core.rotation.y = elapsed * 0.12;
  core.rotation.x = Math.sin(elapsed * 0.25) * 0.08;

  // Subtle floating movement
  core.position.y = Math.sin(elapsed * 0.7) * 0.12;

  // Slow star-field movement
  stars.rotation.y = elapsed * 0.008;

  // Camera damping
  controls.update();

  renderer.render(scene, camera);
}

animate();

// ==========================================
// 09. RESPONSIVE RESIZING
// ==========================================

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );
});
