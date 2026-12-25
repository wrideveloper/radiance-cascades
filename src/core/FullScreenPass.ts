import * as THREE from "three";

import quadVert from '../shaders/common/quad.vert.glsl?raw';

// full clip space -1..1
const quadGeometry = new THREE.PlaneGeometry(2, 2);

export class FullScreenPass {
  readonly material: THREE.ShaderMaterial;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  constructor(fragmentShader: string, uniforms: Record<string, THREE.IUniform>) {
    this.material = new THREE.ShaderMaterial({
      vertexShader: quadVert,
      fragmentShader,
      uniforms,
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide,
    });


    const mesh = new THREE.Mesh(quadGeometry, this.material);
    mesh.frustumCulled = false;
    this.scene.add(mesh);
  }

  render(renderer: THREE.WebGLRenderer, target: THREE.WebGLRenderTarget | null) {
    const prev = renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    renderer.render(this.scene, this.camera);
    renderer.setRenderTarget(prev);
  }
}


