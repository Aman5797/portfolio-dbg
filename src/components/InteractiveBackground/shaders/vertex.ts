/**
 * Vertex shader that pre-calculates texture coordinate offsets for neighbors (left, right, top, bottom).
 * This makes normal mapping and pressure calculations extremely efficient.
 */
export const vertex = /* glsl */ `
  precision highp float;
  attribute vec2 aPosition;
  varying   vec2 vUv;
  varying   vec2 vL;
  varying   vec2 vR;
  varying   vec2 vT;
  varying   vec2 vB;

  uniform vec2 texelSize;

  void main () {
    vUv         = aPosition * 0.5 + 0.5;
    vL          = vUv - vec2(texelSize.x, 0.0);
    vR          = vUv + vec2(texelSize.x, 0.0);
    vT          = vUv + vec2(0.0, texelSize.y);
    vB          = vUv - vec2(0.0, texelSize.y);
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;
