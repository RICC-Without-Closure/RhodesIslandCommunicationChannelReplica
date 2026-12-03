#version 100
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
  vUv = 0.5 * (aPosition + 1.0);
}
