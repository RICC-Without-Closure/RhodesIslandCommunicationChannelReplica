import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import ts from "typescript";
import { test, expect } from "@playwright/test";
import {
  FLUID_DEFAULTS,
  FLUID_VERTEX,
  FLUID_FRAGMENT,
  parseColorOverride,
} from "@ricc-replica/music-webgl";
import type { FluidParams } from "@ricc-replica/music-webgl";

const referencePath = process.env.RICC_REFERENCE_SCRIPT;
test.skip(
  !referencePath,
  "Set RICC_REFERENCE_SCRIPT to a local captured script; reference code is not bundled.",
);

function referenceFragment(script: string): string {
  const ast = ts.createSourceFile(
    "reference.js",
    script,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.JS,
  );
  const candidates: string[] = [];
  function visit(node: ts.Node) {
    if (
      ts.isStringLiteralLike(node) &&
      node.text.includes("float snoise(") &&
      node.text.includes("u_maskRadius")
    )
      candidates.push(node.text);
    ts.forEachChild(node, visit);
  }
  visit(ast);
  expect(candidates).toHaveLength(1);
  return candidates[0];
}

test("fluid matches the captured mathematical flow at fixed parameters and times", async ({
  page,
}, testInfo) => {
  const script = readFileSync(referencePath!, "utf8");
  const reference = referenceFragment(script);
  const presets: Record<string, Partial<FluidParams>> = {
    defaults: {},
    officialPost: {
      scale: 1,
      yStretch: 3.2,
      warp: 0.25,
      edgePos: 0.41,
      edgeWidth: 0.2,
      speed: 0.062,
      windSpeed: 0,
      colorOverrides: { shadowGray: "#d7d7d7", accentGlow: "#47d5d9" },
    },
    hueAndOverrides: {
      hue: 320,
      scale: 1.4,
      octaves: 4,
      warp: 0.8,
      colorOverrides: { bgWhite: "hsl(320, 30%, 95%)", accentGlow: "#e8a" },
    },
    sixOctaves: { octaves: 6, scale: 1.8, yStretch: 5.4, warp: 1 },
  };
  const size = 360;
  const cases = Object.entries(presets).flatMap(([name, overrides]) =>
    [0, 7.5, 60].map((time) => {
      const params = { ...FLUID_DEFAULTS, ...overrides };
      const uniforms: Record<string, number | number[]> = {
        u_time: time,
        u_contentScale: name === "sixOctaves" ? 0.52 : 1.03,
        u_maskRadius: name === "sixOctaves" ? 0.25 : 0.4944,
        u_maskSoftness: 0.5 / size,
      };
      for (const [key, value] of Object.entries(params))
        if (typeof value === "number")
          uniforms[key === "hue" ? "u_hueBase" : `u_${key}`] = value;
      for (const key of ["bgWhite", "shadowGray", "accentGlow"]) {
        const color = parseColorOverride(params.colorOverrides?.[key]);
        uniforms[`u_${key}`] = color ?? [0, 0, 0];
        uniforms[`u_use${key[0].toUpperCase()}${key.slice(1)}Override`] = color
          ? 1
          : 0;
      }
      return { name: `${name}-${time}s`, uniforms };
    }),
  );
  await page.setViewportSize({ width: 752, height: 410 });
  await page.setContent(
    '<body style="margin:0;padding:8px;background:#eee;display:flex;gap:16px"></body>',
  );
  const results = await page.evaluate(
    ({ vertex, reference, current, cases, size }) => {
      function renderer(title: string, fragment: string) {
        const panel = document.createElement("div");
        panel.textContent = title;
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = size;
        panel.append(canvas);
        document.body.append(panel);
        const gl = canvas.getContext("webgl", { preserveDrawingBuffer: true })!;
        if (!gl) throw Error("WebGL unavailable for reference comparison");
        const program = gl.createProgram()!;
        for (const [type, source] of [
          [gl.VERTEX_SHADER, vertex],
          [gl.FRAGMENT_SHADER, fragment],
        ] as const) {
          const shader = gl.createShader(type)!;
          gl.shaderSource(shader, source);
          gl.compileShader(shader);
          if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
            throw Error(gl.getShaderInfoLog(shader)!);
          gl.attachShader(program, shader);
          gl.deleteShader(shader);
        }
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS))
          throw Error(gl.getProgramInfoLog(program)!);
        gl.useProgram(program);
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
          gl.STATIC_DRAW,
        );
        const attribute = gl.getAttribLocation(program, "aPosition");
        gl.enableVertexAttribArray(attribute);
        gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
        const debug = gl.getExtension("WEBGL_debug_renderer_info");
        return {
          gpu: String(
            gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER),
          ),
          draw(uniforms: Record<string, number | number[]>) {
            for (const [name, value] of Object.entries(uniforms)) {
              const location = gl.getUniformLocation(program, name);
              if (typeof value === "number") gl.uniform1f(location, value);
              else gl.uniform3fv(location, value);
            }
            gl.drawArrays(gl.TRIANGLES, 0, 6);
            const pixels = new Uint8Array(size * size * 4);
            gl.readPixels(0, 0, size, size, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
            return pixels;
          },
          release() {
            gl.deleteBuffer(buffer);
            gl.deleteProgram(program);
          },
        };
      }
      const expected = renderer("Captured reference", reference);
      const actual = renderer("Reimplemented GLSL", current);
      const results = cases.map(({ name, uniforms }) => {
        const a = expected.draw(uniforms),
          b = actual.draw(uniforms);
        let total = 0,
          max = 0,
          overTwo = 0;
        for (let i = 0; i < a.length; i++) {
          if (i % 4 === 3) continue;
          const difference = Math.abs(a[i] - b[i]);
          total += difference;
          max = Math.max(max, difference);
          if (difference > 2) overTwo++;
        }
        const channels = size * size * 3;
        return {
          name,
          meanAbsoluteError: total / channels,
          max,
          overTwoRatio: overTwo / channels,
          gpu: actual.gpu,
        };
      });
      // Leave the real post at a fixed time visible for the side-by-side capture.
      const post = cases.find((entry) => entry.name === "officialPost-7.5s")!;
      expected.draw(post.uniforms);
      actual.draw(post.uniforms);
      expected.release();
      actual.release();
      return results;
    },
    { vertex: FLUID_VERTEX, reference, current: FLUID_FRAGMENT, cases, size },
  );
  await testInfo.attach("fixed-time-pixel-comparison", {
    body: JSON.stringify(
      {
        referenceSha256: createHash("sha256").update(script).digest("hex"),
        results,
      },
      null,
      2,
    ),
    contentType: "application/json",
  });
  await page.screenshot({
    path: testInfo.outputPath("reference-and-reimplementation.png"),
  });
  for (const result of results) {
    expect(result.meanAbsoluteError, result.name).toBeLessThan(0.1);
    expect(result.overTwoRatio, result.name).toBeLessThan(0.001);
  }
});
