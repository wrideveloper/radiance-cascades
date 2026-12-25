uniform sampler2D uInput;
varying vec2 vUv;

void main() {
  vec3 c = texture2D(uInput, vUv).rgb;
  // c = aces(c); // enable when radiance exceeds   .0

  // manual sRGB
  gl_FragColor = vec4(pow(c, vec3(1.0 / 2.2)), 1.0);
}
