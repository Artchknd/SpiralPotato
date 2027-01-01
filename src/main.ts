import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import "./style.css";

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffffff);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
keyLight.position.set(-2.5, 3.5, 4);
scene.add(keyLight);

const camera = new THREE.PerspectiveCamera(
  41,
  window.innerWidth / window.innerHeight,
  0.1,
  50,
);

function fitCamera(): void {
  const aspect = window.innerWidth / window.innerHeight;
  camera.aspect = aspect;
  const halfFovTan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  // keep the whole potato in frame, portrait or landscape
  camera.position.z = Math.max(1.25 / halfFovTan, 1.65 / (halfFovTan * aspect));
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener("resize", fitCamera);
fitCamera();

// plain horizontal turntable spin, no tilt
const spin = new THREE.Group();
scene.add(spin);

new GLTFLoader().load(`${import.meta.env.BASE_URL}potato.glb`, (gltf) => {
  const model = gltf.scene;
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const scale = 2.0 / Math.max(size.x, size.y, size.z);
  model.scale.setScalar(scale);
  model.position.copy(center.multiplyScalar(-scale));
  spin.add(model);
  renderer.domElement.classList.add("ready");
});

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const t = clock.getElapsedTime();
  spin.rotation.y = t * 0.85;
  renderer.render(scene, camera);
});
