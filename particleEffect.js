// particleEffect.js
import * as THREE from "https://esm.sh/three@0.128.0";
import { EffectComposer } from "https://esm.sh/three@0.128.0/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "https://esm.sh/three@0.128.0/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "https://esm.sh/three@0.128.0/examples/jsm/postprocessing/UnrealBloomPass.js";
import { createNoise3D } from "https://esm.sh/simplex-noise";

export function createParticleEffect() {
  // --- Setup renderer, scene, and camera ---
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);

  const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.z = 4;

  // --- Create particle group ---
  const group = new THREE.Group();
  scene.add(group);

  const count = 3000;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);

  // Generate sphere-like particle positions
  const phi = Math.PI * (3 - Math.sqrt(5));
  const radius = 1.5;
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = phi * i;
    const x = Math.cos(theta) * r;
    const z = Math.sin(theta) * r;
    positions[i * 3] = x * radius;
    positions[i * 3 + 1] = y * radius;
    positions[i * 3 + 2] = z * radius;
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0x00aaff,
    size: 0.05,
    transparent: true,
    blending: THREE.AdditiveBlending,
  });

  const particles = new THREE.Points(geometry, material);
  group.add(particles);

  // --- Simplex noise animation ---
  const noise3D = createNoise3D();
  const originalPositions = positions.slice();
  const speed = 0.4; // speed factor
  const amplitude = 0.25; // motion amount

  function update(t) {
    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      const ox = originalPositions[ix];
      const oy = originalPositions[ix + 1];
      const oz = originalPositions[ix + 2];

      positions[ix] = ox + noise3D(ox + t * speed, oy, oz) * amplitude;
      positions[ix + 1] = oy + noise3D(ox, oy + t * speed, oz) * amplitude;
      positions[ix + 2] = oz + noise3D(ox, oy, oz + t * speed) * amplitude;
    }
    geometry.attributes.position.needsUpdate = true;
  }

  // --- Bloom effect setup ---
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.8, // strength
    0.4, // radius
    0.1  // threshold
  );
  composer.addPass(bloomPass);

  // --- Animation loop ---
  function animate(time) {
    requestAnimationFrame(animate);
    const t = time * 0.001;
    update(t);

    group.rotation.y += 0.002;
    composer.render();
  }

  animate();

  // --- Handle resize ---
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
  });
}

// ✅ Auto-run when imported
createParticleEffect();
