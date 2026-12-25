uniform sampler2D uScene;
uniform sampler2D uPrev;
uniform float uDecay;

varying vec2 vUv;

void main() {
  vec3 scene = texture2D(uScene, vUv).rgb;
  vec3 prev = texture2D(uPrev, vUv).rgb;
  gl_FragColor = vec4(scene + prev * uDecay, 1.0);
}
