

// uv (0..1, y up from PlaneGeometry) -> world, y [-1, 1]
vec2 worldFromUv(vec2 uv, vec2 resolution) {
  float aspect = resolution.x / resolution.y;
  vec2 p = (uv - 0.5) * 2.0; // both axes -> [-1, 1]
  p.x *= aspect; // x -> [-aspect, aspect]
  return p;
}
vec2 uvFromWorld(vec2 p, vec2 resolution) {
  float aspect = resolution.x / resolution.y;
  return p / vec2(aspect, 1.0) * 0.5 + 0.5;
}

float gridMask(vec2 p, float spacing) {
  vec2 g = p / spacing;
  vec2 q = abs(fract(g + 0.5) - 0.5);
  float d = min(q.x, q.y);

  float cellsperPixel = fwidth(g.x);
  float w = cellsperPixel * 1.5;
  float line = 1.0 - smoothstep(0.0, w, d);

  float fade = 1.0 - smoothstep(0.2, 1.0, cellsperPixel);
  return line * fade;
}
