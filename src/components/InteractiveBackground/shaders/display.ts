/**
 * Display fragment shader with specular lighting, normal mapping,
 * and high opacity to make it look like thick glossy oil paint on glass.
 */
export const display = /* glsl */ `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;

  uniform sampler2D uTexture;     /* Dye texture */
  uniform vec2      texelSize;
  uniform float     uTime;

  /* Simple pseudo-random hash */
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  /* High frequency noise for paint micro-texture */
  float grainNoise(vec2 uv) {
    return hash(uv * 1024.0 + vec2(sin(uTime * 0.05)));
  }

  void main () {
    vec3 c = texture2D(uTexture, vUv).rgb;

    /* 
     * Compute a normal vector from the density gradients of the neighbors.
     * We use the maximum channel or the length of the color as a height field.
     */
    float hC = length(c);
    if (hC < 0.01) {
      discard; // Transparent, show white background
    }

    float hL = length(texture2D(uTexture, vL).rgb);
    float hR = length(texture2D(uTexture, vR).rgb);
    float hT = length(texture2D(uTexture, vT).rgb);
    float hB = length(texture2D(uTexture, vB).rgb);

    /* Gradients: height difference */
    float bumpFactor = 0.08; // Adjust for bump height intensity
    float dx = (hR - hL) * bumpFactor;
    float dy = (hT - hB) * bumpFactor;

    /* Construct normal vector. Small z value makes the bump steeper and glossier. */
    vec3 normal = normalize(vec3(dx, dy, 0.005));

    /* Light source coming from top-left (classic desktop light setup) */
    vec3 lightDir = normalize(vec3(-0.4, 0.4, 1.0));
    vec3 viewDir  = vec3(0.0, 0.0, 1.0);
    vec3 halfDir  = normalize(lightDir + viewDir);

    /* Diffuse lighting */
    float diffuse = clamp(dot(normal, lightDir) * 0.5 + 0.5, 0.65, 1.0);

    /* Specular highlight (glossy reflection) */
    float spec = pow(max(dot(normal, halfDir), 0.0), 32.0) * 0.8;

    /* Add micro-texture (paint grain/ridges) */
    float grain = grainNoise(vUv) * 0.02;

    /* Apply lighting and texture to color */
    vec3 finalColor = c * (diffuse + grain) + vec3(spec);

    /* Smooth filmic clamp to avoid harsh neon color burn-out */
    finalColor = finalColor / (finalColor + vec3(0.1));

    /* Oil paint is opaque, boost transparency to make it solid */
    float alpha = clamp(hC * 3.5, 0.0, 0.96);

    gl_FragColor = vec4(finalColor, alpha);
  }
`;
