import {
  initGL,
  makeProgram,
  makeDoubleFBO,
  makeFBO,
  GLContext,
  GLProgram,
  DoubleFBO,
  FBO
} from './utils/webgl';
import * as SHADERS from './shaders';
import {
  SIM_RESOLUTION,
  DYE_RESOLUTION,
  DENSITY_DISSIPATION,
  VELOCITY_DISSIPATION,
  PRESSURE_ITERATIONS,
  CURL,
  SPLAT_RADIUS,
  SPLAT_FORCE,
  PALETTE
} from './constants/config';

export class FluidRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: GLContext;
  private quadBuffer: WebGLBuffer;

  /* Programs */
  private curlProg: GLProgram;
  private vorticityProg: GLProgram;
  private divergenceProg: GLProgram;
  private pressureProg: GLProgram;
  private gradSubProg: GLProgram;
  private advectionProg: GLProgram;
  private splatProg: GLProgram;
  private displayProg: GLProgram;

  /* Buffers */
  private velocityFBO!: DoubleFBO;
  private dyeFBO!: DoubleFBO;
  private divergenceFBO!: FBO;
  private curlFBO!: FBO;
  private pressureFBO!: DoubleFBO;

  /* Pointer tracking */
  private lastX = -1;
  private lastY = -1;
  private colorIndex = 0;
  private startTime: number;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.startTime = performance.now();

    const ctx = initGL(canvas);
    if (!ctx) {
      throw new Error('[FluidSim] WebGL initialization failed');
    }
    this.ctx = ctx;

    const gl = ctx.gl;

    /* Fullscreen quad buffer */
    this.quadBuffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    /* Compile all shaders */
    const VS = SHADERS.vertex;
    this.curlProg = makeProgram(gl, VS, SHADERS.curl);
    this.vorticityProg = makeProgram(gl, VS, SHADERS.vorticity);
    this.divergenceProg = makeProgram(gl, VS, SHADERS.divergence);
    this.pressureProg = makeProgram(gl, VS, SHADERS.pressure);
    this.gradSubProg = makeProgram(gl, VS, SHADERS.gradientSubtract);
    this.advectionProg = makeProgram(gl, VS, SHADERS.advection);
    this.splatProg = makeProgram(gl, VS, SHADERS.splat);
    this.displayProg = makeProgram(gl, VS, SHADERS.display);

    this.resize();
  }

  public resize() {
    const gl = this.ctx.gl;
    const width = this.canvas.clientWidth || window.innerWidth;
    const height = this.canvas.clientHeight || window.innerHeight;

    this.canvas.width = width;
    this.canvas.height = height;

    const aspect = width / height;

    /* Compute resolution ratios maintaining aspect ratio */
    let simW = SIM_RESOLUTION;
    let simH = SIM_RESOLUTION;
    let dyeW = DYE_RESOLUTION;
    let dyeH = DYE_RESOLUTION;

    if (aspect > 1) {
      simW = Math.round(SIM_RESOLUTION * aspect);
      dyeW = Math.round(DYE_RESOLUTION * aspect);
    } else {
      simH = Math.round(SIM_RESOLUTION / aspect);
      dyeH = Math.round(DYE_RESOLUTION / aspect);
    }

    const filter = this.ctx.supportLinear ? gl.LINEAR : gl.NEAREST;

    this.velocityFBO = makeDoubleFBO(
      gl,
      simW,
      simH,
      this.ctx.RG.i,
      this.ctx.RG.f,
      this.ctx.halfFloatType,
      filter
    );
    this.dyeFBO = makeDoubleFBO(
      gl,
      dyeW,
      dyeH,
      this.ctx.RGBA.i,
      this.ctx.RGBA.f,
      this.ctx.halfFloatType,
      filter
    );
    this.divergenceFBO = makeFBO(
      gl,
      simW,
      simH,
      this.ctx.R.i,
      this.ctx.R.f,
      this.ctx.halfFloatType,
      gl.NEAREST
    );
    this.curlFBO = makeFBO(
      gl,
      simW,
      simH,
      this.ctx.R.i,
      this.ctx.R.f,
      this.ctx.halfFloatType,
      gl.NEAREST
    );
    this.pressureFBO = makeDoubleFBO(
      gl,
      simW,
      simH,
      this.ctx.R.i,
      this.ctx.R.f,
      this.ctx.halfFloatType,
      gl.NEAREST
    );
  }

  private blit(gl: WebGLRenderingContext, target: FBO | null) {
    if (target === null) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    } else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      gl.viewport(0, 0, target.width, target.height);
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  public step(dt: number) {
    const gl = this.ctx.gl;

    gl.disable(gl.BLEND);

    // 1. Curl pass
    this.curlProg.bind();
    gl.uniform2f(
      this.curlProg.uniforms.texelSize,
      this.velocityFBO.texelSizeX,
      this.velocityFBO.texelSizeY
    );
    gl.uniform1i(this.curlProg.uniforms.uVelocity, this.velocityFBO.read.attach(0));
    this.blit(gl, this.curlFBO);

    // 2. Vorticity Confinement
    this.vorticityProg.bind();
    gl.uniform2f(
      this.vorticityProg.uniforms.texelSize,
      this.velocityFBO.texelSizeX,
      this.velocityFBO.texelSizeY
    );
    gl.uniform1i(this.vorticityProg.uniforms.uVelocity, this.velocityFBO.read.attach(0));
    gl.uniform1i(this.vorticityProg.uniforms.uCurl, this.curlFBO.attach(1));
    gl.uniform1f(this.vorticityProg.uniforms.curl, CURL);
    gl.uniform1f(this.vorticityProg.uniforms.dt, dt);
    this.blit(gl, this.velocityFBO.write);
    this.velocityFBO.swap();

    // 3. Divergence pass
    this.divergenceProg.bind();
    gl.uniform2f(
      this.divergenceProg.uniforms.texelSize,
      this.velocityFBO.texelSizeX,
      this.velocityFBO.texelSizeY
    );
    gl.uniform1i(this.divergenceProg.uniforms.uVelocity, this.velocityFBO.read.attach(0));
    this.blit(gl, this.divergenceFBO);

    // 4. Pressure solving (Jacobi iteration)
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.pressureFBO.read.fbo);
    gl.viewport(0, 0, this.pressureFBO.read.width, this.pressureFBO.read.height);
    gl.clearColor(0.0, 0.0, 0.0, 0.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    this.pressureProg.bind();
    gl.uniform2f(
      this.pressureProg.uniforms.texelSize,
      this.velocityFBO.texelSizeX,
      this.velocityFBO.texelSizeY
    );
    gl.uniform1i(this.pressureProg.uniforms.uDivergence, this.divergenceFBO.attach(0));
    for (let i = 0; i < PRESSURE_ITERATIONS; i++) {
      gl.uniform1i(this.pressureProg.uniforms.uPressure, this.pressureFBO.read.attach(1));
      this.blit(gl, this.pressureFBO.write);
      this.pressureFBO.swap();
    }

    // 5. Gradient Subtract
    this.gradSubProg.bind();
    gl.uniform2f(
      this.gradSubProg.uniforms.texelSize,
      this.velocityFBO.texelSizeX,
      this.velocityFBO.texelSizeY
    );
    gl.uniform1i(this.gradSubProg.uniforms.uPressure, this.pressureFBO.read.attach(0));
    gl.uniform1i(this.gradSubProg.uniforms.uVelocity, this.velocityFBO.read.attach(1));
    this.blit(gl, this.velocityFBO.write);
    this.velocityFBO.swap();

    // 6. Advect Velocity
    this.advectionProg.bind();
    gl.uniform2f(
      this.advectionProg.uniforms.texelSize,
      this.velocityFBO.texelSizeX,
      this.velocityFBO.texelSizeY
    );
    gl.uniform2f(
      this.advectionProg.uniforms.dyeTexelSize,
      this.velocityFBO.texelSizeX,
      this.velocityFBO.texelSizeY
    );
    gl.uniform1i(this.advectionProg.uniforms.uVelocity, this.velocityFBO.read.attach(0));
    gl.uniform1i(this.advectionProg.uniforms.uSource, this.velocityFBO.read.attach(0));
    gl.uniform1f(this.advectionProg.uniforms.dt, dt);
    gl.uniform1f(this.advectionProg.uniforms.dissipation, VELOCITY_DISSIPATION);
    this.blit(gl, this.velocityFBO.write);
    this.velocityFBO.swap();

    // 7. Advect Dye (Color)
    gl.uniform2f(
      this.advectionProg.uniforms.dyeTexelSize,
      this.dyeFBO.texelSizeX,
      this.dyeFBO.texelSizeY
    );
    gl.uniform1i(this.advectionProg.uniforms.uVelocity, this.velocityFBO.read.attach(0));
    gl.uniform1i(this.advectionProg.uniforms.uSource, this.dyeFBO.read.attach(1));
    gl.uniform1f(this.advectionProg.uniforms.dissipation, DENSITY_DISSIPATION);
    this.blit(gl, this.dyeFBO.write);
    this.dyeFBO.swap();
  }

  public splat(clientX: number, clientY: number, dx: number, dy: number) {
    const gl = this.ctx.gl;
    const width = this.canvas.width;
    const height = this.canvas.height;
    const aspect = width / height;

    const nx = clientX / width;
    const ny = 1.0 - clientY / height;

    /* Normalised velocity vector */
    const speed = Math.hypot(dx / width, dy / height);

    this.splatProg.bind();
    gl.uniform1f(this.splatProg.uniforms.aspectRatio, aspect);
    gl.uniform2f(this.splatProg.uniforms.point, nx, ny);
    gl.uniform2f(this.splatProg.uniforms.velocityDir, dx / width, -dy / height);
    gl.uniform1f(this.splatProg.uniforms.speed, speed);

    const baseRadius = SPLAT_RADIUS / 100.0;
    gl.uniform1f(this.splatProg.uniforms.radius, baseRadius);

    // Splat velocity
    gl.uniform1i(this.splatProg.uniforms.uTarget, this.velocityFBO.read.attach(0));
    gl.uniform3f(
      this.splatProg.uniforms.color,
      (dx / width) * SPLAT_FORCE,
      -(dy / height) * SPLAT_FORCE,
      0.0
    );
    this.blit(gl, this.velocityFBO.write);
    this.velocityFBO.swap();

    // Splat dye
    const col = this.getNextColor();
    gl.uniform1f(this.splatProg.uniforms.radius, baseRadius * 1.5);
    gl.uniform1i(this.splatProg.uniforms.uTarget, this.dyeFBO.read.attach(0));
    gl.uniform3f(this.splatProg.uniforms.color, col.r, col.g, col.b);
    this.blit(gl, this.dyeFBO.write);
    this.dyeFBO.swap();
  }

  private getNextColor() {
    const col = PALETTE[this.colorIndex % PALETTE.length];
    /* Cycle slow color switches every 15 inputs for smoother gradients */
    if (Math.random() < 0.05) {
      this.colorIndex++;
    }
    return col;
  }

  public render() {
    const gl = this.ctx.gl;
    const time = (performance.now() - this.startTime) * 0.001;

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(0.0, 0.0, 0.0, 0.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    this.displayProg.bind();
    gl.uniform1i(this.displayProg.uniforms.uTexture, this.dyeFBO.read.attach(0));
    gl.uniform1f(this.displayProg.uniforms.uTime, time);
    gl.uniform2f(
      this.displayProg.uniforms.texelSize,
      this.dyeFBO.texelSizeX,
      this.dyeFBO.texelSizeY
    );

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  public handlePointerMove(clientX: number, clientY: number) {
    if (this.lastX < 0) {
      this.lastX = clientX;
      this.lastY = clientY;
      return;
    }

    const dx = clientX - this.lastX;
    const dy = clientY - this.lastY;

    if (Math.hypot(dx, dy) < 1.0) return; // Ignore micro jitter

    this.splat(clientX, clientY, dx, dy);

    this.lastX = clientX;
    this.lastY = clientY;
  }

  public resetLastPointer() {
    this.lastX = -1;
    this.lastY = -1;
  }

  public clean() {
    const gl = this.ctx.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    gl.deleteBuffer(this.quadBuffer);
  }
}
