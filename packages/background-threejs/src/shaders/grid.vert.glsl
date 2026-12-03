#ifndef SHADER_TYPE
// ShaderMaterial injects these declarations; standalone validators do not.
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
attribute vec3 position;
#endif

attribute vec3 barycentric;
attribute float alpha;
varying vec3 vBary;
varying float vAlpha;
varying float vDistance;

void main() {
  vBary = barycentric;
  vAlpha = alpha;
  vec4 p = modelViewMatrix * vec4(position, 1.0);
  vDistance = -p.z;
  gl_Position = projectionMatrix * p;
}
