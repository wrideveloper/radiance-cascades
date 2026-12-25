uniform vec2 uResolution;
uniform float uRadius;
uniform float uTime;
uniform float uGridSpacing;
varying vec2 vUv;

uniform int uDebugMode; // 0 = scene, 1 = grid, 2 = both

void main() {
  vec2 p = worldFromUv(vUv, uResolution);

  // compute both unconditionally -- derivatives (fwidth) inside a branch
  // are technically undefined in GLSL ES
  float g = gridMask(p, uGridSpacing);
  float d = sdCircle(p, uRadius);
  float alpha = 1.0 - smoothstep(0.0, fwidth(d), d);

  float gridAmt = (uDebugMode == 1 || uDebugMode == 2) ? g : 0.0;
  float circAmt = (uDebugMode == 0 || uDebugMode == 2) ? alpha : 0.0;

  vec3 col = vec3(0.011);
  col = mix(col, vec3(0.35, 0.35, 0.42), gridAmt * 0.8);
  col = mix(col, vec3(0.2, 0.6, 1.0), circAmt);
  gl_FragColor = vec4(col, 1.0);
}
