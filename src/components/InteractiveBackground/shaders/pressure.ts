/**
 * Pressure solver shader.
 */
export const pressure = /* glsl */ `
  precision mediump float;
  precision mediump sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;

  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;

  void main () {
    float L   = texture2D(uPressure, vL).x;
    float R   = texture2D(uPressure, vR).x;
    float T   = texture2D(uPressure, vT).x;
    float B   = texture2D(uPressure, vB).x;
    float div = texture2D(uDivergence, vUv).x;
    float p   = (L + R + B + T - div) * 0.25;
    gl_FragColor = vec4(p, 0.0, 0.0, 1.0);
  }
`;
