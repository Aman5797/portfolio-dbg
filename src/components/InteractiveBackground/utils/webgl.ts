/**
 * WebGL utility types and helpers used by FluidRenderer.
 * Pure functions — no React dependencies.
 */

/* ── Types ──────────────────────────────────────────────────────────────── */

export interface GLProgram {
  program: WebGLProgram;
  /** Cached uniform locations keyed by name */
  uniforms: Record<string, WebGLUniformLocation | null>;
  bind(): void;
}

export interface FBO {
  texture:    WebGLTexture;
  fbo:        WebGLFramebuffer;
  width:      number;
  height:     number;
  texelSizeX: number;
  texelSizeY: number;
  /** Bind this texture to the given texture unit and return the unit index */
  attach(id: number): number;
}

export interface DoubleFBO {
  width:      number;
  height:     number;
  texelSizeX: number;
  texelSizeY: number;
  readonly read:  FBO;
  readonly write: FBO;
  swap(): void;
}

/* ── Shader compilation ─────────────────────────────────────────────────── */

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (process.env.NODE_ENV !== 'production') {
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('[FluidSim] Shader compile error:\n', gl.getShaderInfoLog(shader));
    }
  }
  return shader;
}

export function makeProgram(
  gl: WebGLRenderingContext,
  vs: string,
  fs: string,
): GLProgram {
  const program = gl.createProgram()!;
  gl.attachShader(program, compileShader(gl, gl.VERTEX_SHADER, vs));
  gl.attachShader(program, compileShader(gl, gl.FRAGMENT_SHADER, fs));
  gl.bindAttribLocation(program, 0, 'aPosition'); // Bind aPosition to attribute index 0
  gl.linkProgram(program);

  if (process.env.NODE_ENV !== 'production') {
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('[FluidSim] Program link error:\n', gl.getProgramInfoLog(program));
    }
  }

  /* Cache every active uniform location once at compile time */
  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name);
  }

  return {
    program,
    uniforms,
    bind() { gl.useProgram(program); },
  };
}

/* ── FBO creation ───────────────────────────────────────────────────────── */

export function makeFBO(
  gl: WebGLRenderingContext,
  w: number, h: number,
  internalFormat: number, format: number,
  type: number, filter: number,
): FBO {
  gl.activeTexture(gl.TEXTURE0);
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);

  const fbo = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  gl.viewport(0, 0, w, h);
  gl.clear(gl.COLOR_BUFFER_BIT);

  return {
    texture, fbo,
    width: w, height: h,
    texelSizeX: 1 / w, texelSizeY: 1 / h,
    attach(id: number) {
      gl.activeTexture(gl.TEXTURE0 + id);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      return id;
    },
  };
}

export function makeDoubleFBO(
  gl: WebGLRenderingContext,
  w: number, h: number,
  internalFormat: number, format: number,
  type: number, filter: number,
): DoubleFBO {
  let a = makeFBO(gl, w, h, internalFormat, format, type, filter);
  let b = makeFBO(gl, w, h, internalFormat, format, type, filter);
  return {
    width: w, height: h,
    texelSizeX: a.texelSizeX, texelSizeY: a.texelSizeY,
    get read()  { return a; },
    get write() { return b; },
    swap()      { [a, b] = [b, a]; },
  };
}

/* ── Context setup helpers ──────────────────────────────────────────────── */

export interface GLContext {
  gl:                 WebGLRenderingContext;
  isWebGL2:           boolean;
  halfFloatType:      number;
  supportLinear:      boolean;
  RGBA: { i: number; f: number };
  RG:   { i: number; f: number };
  R:    { i: number; f: number };
}

export function initGL(canvas: HTMLCanvasElement): GLContext | null {
  const opts: WebGLContextAttributes = {
    alpha: true, depth: false, stencil: false,
    antialias: false, preserveDrawingBuffer: false,
  };
  const raw =
    canvas.getContext('webgl2', opts) ??
    canvas.getContext('webgl',  opts) ??
    canvas.getContext('experimental-webgl', opts);
  if (!raw) return null;

  const gl = raw as WebGLRenderingContext;
  const isWebGL2 =
    typeof WebGL2RenderingContext !== 'undefined' &&
    gl instanceof WebGL2RenderingContext;

  let halfFloatType: number;
  let supportLinear: boolean;

  if (isWebGL2) {
    (gl as WebGL2RenderingContext).getExtension('EXT_color_buffer_float');
    supportLinear  = !!(gl as WebGL2RenderingContext).getExtension('OES_texture_float_linear');
    halfFloatType  = (gl as WebGL2RenderingContext).HALF_FLOAT;
  } else {
    const hf       = gl.getExtension('OES_texture_half_float');
    supportLinear  = !!gl.getExtension('OES_texture_half_float_linear');
    halfFloatType  = hf ? hf.HALF_FLOAT_OES : gl.UNSIGNED_BYTE;
  }

  let RGBA: { i: number; f: number };
  let RG:   { i: number; f: number };
  let R:    { i: number; f: number };

  if (isWebGL2) {
    const g2 = gl as WebGL2RenderingContext;
    RGBA = { i: g2.RGBA16F, f: g2.RGBA };
    RG   = { i: g2.RG16F,   f: g2.RG   };
    R    = { i: g2.R16F,    f: g2.RED   };
  } else {
    /* WebGL1 fallback — only RGBA available */
    RGBA = { i: gl.RGBA, f: gl.RGBA };
    RG   = { i: gl.RGBA, f: gl.RGBA };
    R    = { i: gl.RGBA, f: gl.RGBA };
  }

  gl.clearColor(0, 0, 0, 0);

  return { gl, isWebGL2, halfFloatType, supportLinear, RGBA, RG, R };
}
