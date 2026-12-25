import * as THREE from "three";

export function createHDRTarget(w: number, h: number) {

  const options: THREE.RenderTargetOptions = {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    depthBuffer: false,
    stencilBuffer: false,
    generateMipmaps: false
  }

  return new THREE.WebGLRenderTarget(w, h, options);
}

export function createPingPong(w: number, h: number) {
  let current = createHDRTarget(w, h);
  let next = createHDRTarget(w, h);

  return {
    read: () => current,
    write: () => next,
    swap: () => { [current, next] = [next, current]; },
  };
}
