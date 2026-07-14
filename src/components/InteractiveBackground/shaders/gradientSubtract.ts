/**
 * Gradient Subtract fragment shader.
 */
export const gradientSubtract = /* glsl */ `
  precision mediump float;
  precision mediump sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;

  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;

  void main () {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    vec2  v = texture2D(uVelocity, vUv).xy;
    v      -= vec2(R - L, T - B);
    gl_FragColor = vec4(v, 0.0, 1.0);
  }
`;
