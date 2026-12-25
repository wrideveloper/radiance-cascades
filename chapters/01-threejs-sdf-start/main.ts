import * as THREE from "three";
import "../../src/style.css";

import { FullScreenPass } from "../../src/core/FullScreenPass";
import { createHDRTarget, createPingPong } from "../../src/core/renderTargets";

import commonGlsl from "../../src/shaders/common/common.glsl?raw";
import sceneGlsl from "./shaders/sdf/scene.glsl?raw";
import sdfDebugFrag from "./shaders/passes/sdf_debug.frag.glsl?raw";
import presentFrag from "./shaders/passes/present.frag.glsl?raw";
import trailFrag from "./shaders/passes/trail.frag.glsl?raw";

import spaceGlsl from "../../src/shaders/common/space.glsl?raw";
import { DebugRegistry } from "../../src/core/debug";

const debugModes = ["scene", "grid", "both"];
let debugIndex = 2; // inital value to grid

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// concate in order
const sdfFragmentShader = [commonGlsl, spaceGlsl, sceneGlsl, sdfDebugFrag].join("\n");
const presentFragmentShader = [commonGlsl, spaceGlsl, presentFrag].join("\n");

const bufferSize = new THREE.Vector2();
function getBufferSize() {
  renderer.getDrawingBufferSize(bufferSize);
  return {
    width: Math.max(1, bufferSize.x),
    height: Math.max(1, bufferSize.y)
  };
}

let { width, height } = getBufferSize();
let sceneTarget = createHDRTarget(width, height);

let pingPong = createPingPong(width, height);

function clearTarget(t: THREE.WebGLRenderTarget) {
  const prev = renderer.getRenderTarget();
  renderer.setRenderTarget(t);
  renderer.setClearColor(0x000000, 1);
  renderer.clear();
  renderer.setRenderTarget(prev);
}

clearTarget(pingPong.read());
clearTarget(pingPong.write());

const registry = new DebugRegistry();
registry.register("final", () => pingPong.read().texture);
registry.register("scene", () => sceneTarget.texture);
registry.register("read", () => pingPong.read().texture);
registry.register("write", () => pingPong.write().texture);

const sdfPass = new FullScreenPass(sdfFragmentShader, {
  uResolution: { value: new THREE.Vector2(width, height) },
  uRadius: { value: 0.3 },
  uTime: { value: 0 },
  uDebugMode: { value: 2 },
  uGridSpacing: { value: 0.01 }
});

const steps = [1.0, 0.5, 0.25, 0.1, 0.05, 0.02, 0.01];
// let stepIndex = 0;
let stepIndex = steps.length - 1; // matches uGridSpacing = 0.01
window.addEventListener("keydown", (e) => {
  if (e.key !== "g") return;
  stepIndex = (stepIndex + 1) % steps.length;
  sdfPass.material.uniforms.uGridSpacing.value = steps[stepIndex];
});

const presentPass = new FullScreenPass(presentFragmentShader, {
  uInput: { value: null as THREE.Texture | null }
});
registry.applyTo(presentPass);

const trailPass = new FullScreenPass([commonGlsl, trailFrag].join("\n"), {
  uScene: { value: null as THREE.Texture | null },
  uPrev: { value: null as THREE.Texture | null },
  uDecay: { value: 0 }
});

let lastTime = 0;
function animate(time: number) {
  const seconds = time / 1000;
  const dt = Math.min(seconds - lastTime, 0.1);
  lastTime = seconds;

  sdfPass.material.uniforms.uTime.value = seconds;
  // sdfPass.material.uniforms.uRadius.value = 0.1 + 0.15 * (1 + Math.sin(seconds))
  sdfPass.material.uniforms.uRadius.value = 0.45 + 0.15 * Math.sin(seconds); // range 0.3..0.6


  // frame-rate independent
  trailPass.material.uniforms.uDecay.value = Math.pow(0.9, dt * 60);

  sdfPass.render(renderer, sceneTarget); // scene -> HDR texture

  trailPass.material.uniforms.uScene.value = sceneTarget.texture;
  trailPass.material.uniforms.uPrev.value = pingPong.read().texture;
  trailPass.render(renderer, pingPong.write());
  pingPong.swap();

  registry.bind(presentPass);
  presentPass.render(renderer, null); // texture -> canvas
}

renderer.setAnimationLoop(animate);

window.addEventListener("resize", () => {
  renderer.setSize(window.innerWidth, window.innerHeight);

  const size = getBufferSize();
  width = size.width;
  height = size.height;

  sceneTarget.dispose();
  sceneTarget = createHDRTarget(width, height);

  pingPong.read().dispose();
  pingPong.write().dispose();
  pingPong = createPingPong(width, height);
  clearTarget(pingPong.read());
  clearTarget(pingPong.write());

  // presentPass.material.uniforms.uInput.value = sceneTarget.texture;
  registry.applyTo(presentPass);
  sdfPass.material.uniforms.uResolution.value.set(width, height);
})

window.addEventListener("keydown", (e) => {
  if (e.key !== "m") return;
  debugIndex = (debugIndex + 1) % debugModes.length;
  sdfPass.material.uniforms.uDebugMode.value = debugIndex;
})

window.addEventListener("keydown", (e) => {
  if (e.key !== "`") return;
  registry.cycle();
  registry.applyTo(presentPass);
});
