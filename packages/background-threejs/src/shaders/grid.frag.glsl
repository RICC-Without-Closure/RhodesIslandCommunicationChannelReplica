uniform vec3 uColor;
varying vec3 vBary;
varying float vAlpha;
varying float vDistance;

void main() {
  float distanceFade = smoothstep(8.0, 59.0, vDistance);
  vec3 edges = step(fwidth(vBary) * 0.5 * (1.0 - distanceFade * 0.8), vBary);
  float edge = 1.0 - min(min(edges.x, edges.y), edges.z);
  float opacity = 0.45 * vAlpha * edge * (1.0 - distanceFade * 0.5);
  if (opacity < 0.005) discard;
  gl_FragColor = vec4(uColor, opacity);
}
