
vec3 aces(vec3 x) {
  const float A = 2.51;
  const float B = 0.03;
  const float C = 2.43;
  const float D = 0.59;
  const float E = 0.14;
  return clamp((x * (A * x + B)) / (x * (C * x + D) + E), 0.0, 1.0);
}
