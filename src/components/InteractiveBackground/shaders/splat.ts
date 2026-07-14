/**
 * Splat fragment shader.
 */
export const splat = /* glsl */ `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;

  uniform sampler2D uTarget;
  uniform float     aspectRatio;
  uniform vec2      point;
  uniform vec3      color;
  uniform float     radius;
  uniform vec2      velocityDir;
  uniform float     speed;

  void main () {
    vec2 p  = vUv - point;
    p.x    *= aspectRatio;

    float d;
    if (speed > 0.001) {
      vec2  dir        = normalize(velocityDir);
      float para       = dot(p, dir);
      vec2  perp       = p - para * dir;
      float elongation = 1.0 + clamp(speed * 80.0, 0.0, 12.0);
      float rPara      = radius * elongation;
      float rPerp      = radius * 0.35;
      d                = (para * para) / rPara + dot(perp, perp) / rPerp;
    } else {
      d = dot(p, p) / radius;
    }

    float w      = exp(-d);
    vec3  base   = texture2D(uTarget, vUv).xyz;
    gl_FragColor = vec4(base + w * color, 1.0);
  }
`;
