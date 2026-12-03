import fluidVertex from "./shaders/fluid.vert.glsl?raw";
import fluidFragment from "./shaders/fluid.frag.glsl?raw";

export const FLUID_VERTEX = fluidVertex;
export const FLUID_FRAGMENT = fluidFragment;

export interface FluidParams {
  scale: number;
  yStretch: number;
  octaves: number;
  warp: number;
  hue: number;
  edgePos: number;
  edgeWidth: number;
  glowIntensity: number;
  speed: number;
  windSpeed: number;
  colorOverrides?: Record<string, string>;
}

export const FLUID_DEFAULTS: FluidParams = {
  scale: 0.5,
  yStretch: 4.2,
  octaves: 2,
  warp: 0.5,
  hue: 170,
  edgePos: 0.4,
  edgeWidth: 0.15,
  glowIntensity: 0.7,
  speed: 0.048,
  windSpeed: 0.08,
};

const BLACK: [number, number, number] = [0, 0, 0];

function hslChannels(h: number, s: number, l: number): [number, number, number] {
  const a = s * Math.min(l, 1 - l);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [channel(0), channel(8), channel(4)];
}

// Color input belongs to the public cover parameters, not the shader.
export function parseColorOverride(
  input: string | undefined,
): [number, number, number] | null {
  if (!input) return null;
  const text = input.trim();
  const shortHex = /^#([0-9a-f]{3})$/i.exec(text);
  if (shortHex)
    return shortHex[1].split("").map((char) => {
      return parseInt(char + char, 16) / 255;
    }) as [number, number, number];
  const longHex = /^#([0-9a-f]{6})$/i.exec(text);
  if (longHex)
    return [
      parseInt(longHex[1].slice(0, 2), 16) / 255,
      parseInt(longHex[1].slice(2, 4), 16) / 255,
      parseInt(longHex[1].slice(4, 6), 16) / 255,
    ];
  const hsl = /^hsl\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%\s*\)$/i.exec(
    text,
  );
  if (hsl)
    return hslChannels(
      parseFloat(hsl[1]) % 360,
      parseFloat(hsl[2]) / 100,
      parseFloat(hsl[3]) / 100,
    );
  return null;
}

const UNIFORM_NAMES = [
  "u_time", "u_scale", "u_yStretch", "u_octaves", "u_warp", "u_hueBase",
  "u_contentScale", "u_maskRadius", "u_maskSoftness", "u_edgePos", "u_edgeWidth",
  "u_glowIntensity", "u_speed", "u_windSpeed", "u_useBgWhiteOverride",
  "u_useShadowGrayOverride", "u_useAccentGlowOverride", "u_bgWhite",
  "u_shadowGray", "u_accentGlow",
] as const;
type UniformName = (typeof UNIFORM_NAMES)[number];

interface ProgramInfo {
  program: WebGLProgram;
  buffer: WebGLBuffer;
  attribute: number;
  uniforms: Record<UniformName, WebGLUniformLocation | null>;
}

function compile(
  gl: WebGLRenderingContext,
  source: string,
  type: number,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  console.warn("fluid shader compile failed:", gl.getShaderInfoLog(shader));
  gl.deleteShader(shader);
  return null;
}

function createProgramInfo(gl: WebGLRenderingContext): ProgramInfo | null {
  const vertex = compile(gl, FLUID_VERTEX, gl.VERTEX_SHADER);
  const fragment = compile(gl, FLUID_FRAGMENT, gl.FRAGMENT_SHADER);
  if (!vertex || !fragment) {
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
    return null;
  }
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    return null;
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("fluid shader link failed:", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  const buffer = gl.createBuffer();
  if (!buffer) {
    gl.deleteProgram(program);
    return null;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );
  const uniforms = Object.fromEntries(
    UNIFORM_NAMES.map((name) => [name, gl.getUniformLocation(program, name)]),
  ) as Record<UniformName, WebGLUniformLocation | null>;
  return {
    program,
    buffer,
    attribute: gl.getAttribLocation(program, "aPosition"),
    uniforms,
  };
}

export interface FluidRenderer {
  render(
    params: FluidParams,
    time: number,
    contentScale: number,
    maskRadius: number,
  ): void;
  dispose(): void;
}

export function createFluidRenderer(
  canvas: HTMLCanvasElement,
): FluidRenderer | null {
  const gl = canvas.getContext("webgl", {
    antialias: false,
    premultipliedAlpha: false,
  });
  if (!gl) return null;
  const info = createProgramInfo(gl);
  if (!info) return null;
  let disposed = false;
  const setOverride = (
    flag: WebGLUniformLocation | null,
    color: WebGLUniformLocation | null,
    input: string | undefined,
  ) => {
    const parsed = parseColorOverride(input);
    gl.uniform1f(flag, parsed ? 1 : 0);
    gl.uniform3fv(color, parsed ?? BLACK);
  };
  return {
    render(params, time, contentScale, maskRadius) {
      if (disposed) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0.92, 0.96, 0.94, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(info.program);
      gl.enableVertexAttribArray(info.attribute);
      gl.bindBuffer(gl.ARRAY_BUFFER, info.buffer);
      gl.vertexAttribPointer(info.attribute, 2, gl.FLOAT, false, 0, 0);
      const min = Math.min(canvas.width, canvas.height);
      const softness = 0.5 / (Number.isFinite(min) && min > 0 ? min : 1);
      const u = info.uniforms;
      gl.uniform1f(u.u_time, time);
      gl.uniform1f(u.u_scale, params.scale);
      gl.uniform1f(u.u_yStretch, params.yStretch);
      gl.uniform1f(u.u_octaves, params.octaves);
      gl.uniform1f(u.u_warp, params.warp);
      gl.uniform1f(u.u_hueBase, params.hue);
      gl.uniform1f(u.u_contentScale, Math.max(contentScale, 0.01));
      gl.uniform1f(u.u_maskRadius, maskRadius);
      gl.uniform1f(u.u_maskSoftness, softness);
      gl.uniform1f(u.u_edgePos, params.edgePos);
      gl.uniform1f(u.u_edgeWidth, params.edgeWidth);
      gl.uniform1f(u.u_glowIntensity, params.glowIntensity);
      gl.uniform1f(u.u_speed, params.speed);
      gl.uniform1f(u.u_windSpeed, params.windSpeed);
      setOverride(u.u_useBgWhiteOverride, u.u_bgWhite, params.colorOverrides?.bgWhite);
      setOverride(
        u.u_useShadowGrayOverride,
        u.u_shadowGray,
        params.colorOverrides?.shadowGray,
      );
      setOverride(
        u.u_useAccentGlowOverride,
        u.u_accentGlow,
        params.colorOverrides?.accentGlow,
      );
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      gl.deleteBuffer(info.buffer);
      gl.deleteProgram(info.program);
    },
  };
}
