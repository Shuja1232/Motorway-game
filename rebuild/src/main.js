import * as THREE from 'three';
import './style.css';

const canvas = document.querySelector('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9db6c1);
scene.fog = new THREE.Fog(0x9db6c1, 100, 650);

const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 1200);
camera.position.set(0, 5.2, 12);

scene.add(new THREE.HemisphereLight(0xe4f2ff, 0x64705a, 2.0));
const sun = new THREE.DirectionalLight(0xffedcf, 2.2);
sun.position.set(-35, 65, 20);
scene.add(sun);

function makeRoad() {
  const group = new THREE.Group();
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x343a3e, roughness: 0.94 });
  const shoulderMat = new THREE.MeshStandardMaterial({ color: 0x9a927f, roughness: 1 });
  const lineMat = new THREE.MeshStandardMaterial({ color: 0xe9e6d9, roughness: 1 });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(18, 900), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.z = -430;
  group.add(road);
  for (const x of [-10.2, 10.2]) {
    const shoulder = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 900), shoulderMat);
    shoulder.rotation.x = -Math.PI / 2;
    shoulder.position.set(x, 0.012, -430);
    group.add(shoulder);
  }
  for (const x of [-6, 6]) {
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.025, 900), lineMat);
    edge.position.set(x, 0.025, -430);
    group.add(edge);
  }
  const dashGeo = new THREE.BoxGeometry(0.12, 0.026, 5.5);
  for (const x of [-2, 2]) {
    for (let z = 12; z > -880; z -= 15) {
      const dash = new THREE.Mesh(dashGeo, lineMat);
      dash.position.set(x, 0.03, z);
      group.add(dash);
    }
  }
  return group;
}

function makeTerrain() {
  const group = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ color: 0x777e56, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.08, -420);
  group.add(ground);
  return group;
}

function makePlayerCar() {
  const car = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.62, 4.25), new THREE.MeshStandardMaterial({ color: 0xeeeeea, metalness: 0.35, roughness: 0.38 }));
  body.position.y = 0.82;
  car.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.72, 2.05), new THREE.MeshStandardMaterial({ color: 0x263a48, metalness: 0.2, roughness: 0.25 }));
  cabin.position.set(0, 1.47, -0.15);
  car.add(cabin);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x17191b, roughness: 1 });
  for (const x of [-1.04, 1.04]) for (const z of [-1.35, 1.35]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.22, 16), wheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, 0.42, z);
    car.add(wheel);
  }
  car.position.set(0, 0, 4);
  return car;
}

scene.add(makeTerrain(), makeRoad());
const player = makePlayerCar();
scene.add(player);

const input = { left: false, right: false, throttle: false, brake: false };
const held = new Map();
document.querySelectorAll('[data-control]').forEach(button => {
  const key = button.dataset.control;
  const down = event => { event.preventDefault(); button.setPointerCapture?.(event.pointerId); input[key] = true; };
  const up = event => { event.preventDefault(); input[key] = false; };
  button.addEventListener('pointerdown', down);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(type, up);
});
function releaseAll() { for (const key of Object.keys(input)) input[key] = false; }
window.addEventListener('blur', releaseAll);
document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });
window.addEventListener('orientationchange', releaseAll);

let paused = false;
let speed = 0;
let steer = 0;
const speedEl = document.querySelector('#speed');
const pausePanel = document.querySelector('#pausePanel');
function setPaused(value) {
  paused = value;
  pausePanel.hidden = !paused;
  releaseAll();
}
document.querySelector('#pause').addEventListener('click', () => setPaused(true));
document.querySelector('#resume').addEventListener('click', () => setPaused(false));

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.04);
  if (!paused) {
    const targetSpeed = input.throttle ? 115 : input.brake ? 0 : 62;
    speed += (targetSpeed - speed) * Math.min(1, dt * (input.brake ? 5 : 1.15));
    const steerTarget = (input.left ? -1 : 0) + (input.right ? 1 : 0);
    steer += (steerTarget - steer) * Math.min(1, dt * 5);
    player.position.x = THREE.MathUtils.clamp(player.position.x + steer * dt * (1.5 + speed * 0.025), -5.2, 5.2);
    player.rotation.z = -steer * 0.055;
    camera.position.x += (player.position.x * 0.42 - camera.position.x) * Math.min(1, dt * 2.4);
    camera.lookAt(player.position.x * 0.18, 1.1, -8);
    speedEl.textContent = Math.round(speed);
  }
  renderer.render(scene, camera);
}
animate();

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
}
window.addEventListener('resize', resize);
