import { test, expect } from "@playwright/test";
import { useControlledFeedFixture } from "./controlledFeedFixture.ts";

test.setTimeout(60000);

for (const viewport of [
  { width: 1440, height: 1000 },
  { width: 390, height: 844 },
]) {
  test(`external shaders link, draw pixels and animate at ${viewport.width}px`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize(viewport);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (
        message.type() === "error" ||
        /shader.*failed|VALIDATE_STATUS/i.test(message.text())
      )
        errors.push(message.text());
    });
    await page.addInitScript(() => {
      type Evidence = {
        linked: boolean;
        renderer: string;
        draws: number;
        changedPixels: number;
        hashes: number[];
      };
      const evidence: Record<string, Evidence> = {};
      Object.defineProperty(window, "__shaders", { value: evidence });
      for (const prototype of [
        WebGLRenderingContext.prototype,
        WebGL2RenderingContext.prototype,
      ]) {
        const kinds = new WeakMap<WebGLProgram, string>();
        const link = prototype.linkProgram;
        prototype.linkProgram = function (program: WebGLProgram) {
          link.call(this, program);
          const source = (this.getAttachedShaders(program) ?? [])
            .map((shader) => this.getShaderSource(shader))
            .join("\n");
          const kind = source.includes("uniform float u_maskRadius;")
            ? "fluid"
            : source.includes("float distanceFade")
              ? "grid"
              : null;
          if (!kind) return;
          kinds.set(program, kind);
          const debug = this.getExtension("WEBGL_debug_renderer_info");
          evidence[kind] = {
            linked: Boolean(
              this.getProgramParameter(program, this.LINK_STATUS),
            ),
            renderer: String(
              this.getParameter(
                debug?.UNMASKED_RENDERER_WEBGL ?? this.RENDERER,
              ),
            ),
            draws: 0,
            changedPixels: 0,
            hashes: [],
          };
        };
        const pixels = (gl: WebGLRenderingContext | WebGL2RenderingContext) => {
          const data = new Uint8Array(
            gl.drawingBufferWidth * gl.drawingBufferHeight * 4,
          );
          gl.readPixels(
            0,
            0,
            gl.drawingBufferWidth,
            gl.drawingBufferHeight,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            data,
          );
          return data;
        };
        const draw = (
          gl: WebGLRenderingContext | WebGL2RenderingContext,
          render: () => void,
        ) => {
          const program = gl.getParameter(
            gl.CURRENT_PROGRAM,
          ) as WebGLProgram | null;
          const kind = program ? kinds.get(program) : undefined;
          const result = kind ? evidence[kind] : undefined;
          const sample = result && result.hashes.length < 4;
          const before = sample ? pixels(gl) : null;
          render();
          if (!result) return;
          result.draws++;
          if (!before) return;
          const after = pixels(gl);
          let changed = 0,
            hash = 2166136261;
          for (let i = 0; i < after.length; i += 4) {
            if (
              after[i] !== before[i] ||
              after[i + 1] !== before[i + 1] ||
              after[i + 2] !== before[i + 2] ||
              after[i + 3] !== before[i + 3]
            )
              changed++;
            hash = Math.imul(hash ^ after[i], 16777619);
          }
          result.changedPixels = Math.max(result.changedPixels, changed);
          if (changed > 0) result.hashes.push(hash);
        };
        const arrays = prototype.drawArrays;
        prototype.drawArrays = function (
          mode: number,
          first: number,
          count: number,
        ) {
          draw(this, () => arrays.call(this, mode, first, count));
        };
        const elements = prototype.drawElements;
        prototype.drawElements = function (
          mode: number,
          count: number,
          type: number,
          offset: number,
        ) {
          draw(this, () => elements.call(this, mode, count, type, offset));
        };
      }
    });
    await useControlledFeedFixture(page);
    await page.goto("http://127.0.0.1:8794/", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByRole("progressbar")).toHaveCount(0, {
      timeout: 30000,
    });
    const read = () =>
      page.evaluate(
        () =>
          (
            window as unknown as {
              __shaders: Record<
                string,
                {
                  linked: boolean;
                  draws: number;
                  changedPixels: number;
                  hashes: number[];
                }
              >;
            }
          ).__shaders,
      );
    await expect
      .poll(async () => (await read()).grid?.changedPixels, { timeout: 15000 })
      .toBeGreaterThan(20);
    await page.screenshot({ path: testInfo.outputPath("background.png") });
    await page.locator('[data-post-type="music"] .open-post').click();
    await expect(page.locator(".post-detail")).toHaveAttribute(
      "data-cover-phase",
      "open",
    );
    await expect
      .poll(async () => (await read()).fluid?.changedPixels)
      .toBeGreaterThan(100);
    await expect
      .poll(async () => new Set((await read()).fluid?.hashes).size)
      .toBeGreaterThan(1);
    const result = await read();
    expect(result.grid.linked).toBe(true);
    expect(result.fluid.linked).toBe(true);
    expect(errors).toEqual([]);
    const geometry = () =>
      page.locator(".detail-fluid").evaluate((canvas: HTMLCanvasElement) => {
        const gl = canvas.getContext("webgl")!;
        const program = gl.getParameter(gl.CURRENT_PROGRAM) as WebGLProgram;
        const location = gl.getUniformLocation(program, "u_maskRadius");
        if (!location) throw Error("Music mask radius uniform is missing");
        const radius = gl.getUniform(program, location) as number;
        const bounds = canvas.getBoundingClientRect();
        const player = canvas.closest(".music-player")!;
        const stage = player.getBoundingClientRect();
        const fallback = player.querySelector("img")!;
        const fallbackRadius =
          parseFloat(
            getComputedStyle(fallback).clipPath.slice("circle(".length),
          ) / 100;
        return {
          canvas: bounds.toJSON(),
          stage: stage.toJSON(),
          diameter: 2 * radius * bounds.width,
          clippedDiameter:
            ((2 *
              parseFloat(
                getComputedStyle(canvas).clipPath.slice("circle(".length),
              )) /
              100) *
            bounds.width,
          fallbackDiameter:
            2 * fallbackRadius * fallback.getBoundingClientRect().width,
        };
      });
    const assertDiscFits = async () => {
      const { canvas, stage, diameter, clippedDiameter, fallbackDiameter } =
        await geometry();
      expect(canvas.width).toBeCloseTo(canvas.height, 1);
      expect(Math.abs(diameter - stage.width * 0.5)).toBeLessThan(1);
      expect(Math.abs(diameter - fallbackDiameter)).toBeLessThan(1);
      expect(Math.abs(diameter - clippedDiameter)).toBeLessThan(1);
      const x = canvas.x + canvas.width / 2;
      const y = canvas.y + canvas.height / 2;
      expect(x).toBeCloseTo(stage.x + stage.width / 2, 1);
      expect(y).toBeCloseTo(stage.y + stage.height / 2, 1);
      expect(x - diameter / 2).toBeGreaterThan(stage.x);
      expect(x + diameter / 2).toBeLessThan(stage.right);
      expect(y - diameter / 2).toBeGreaterThan(stage.y);
      expect(y + diameter / 2).toBeLessThan(stage.bottom);
    };
    await assertDiscFits();
    await testInfo.attach("disc-geometry", {
      body: JSON.stringify(await geometry(), null, 2),
      contentType: "application/json",
    });
    await testInfo.attach("shader-evidence", {
      body: JSON.stringify(result, null, 2),
      contentType: "application/json",
    });
    await page.screenshot({ path: testInfo.outputPath("music.png") });
    const audio = page.locator(".music-player audio");
    await expect
      .poll(() => audio.evaluate((element: HTMLAudioElement) => element.paused))
      .toBe(false);
    await page.locator(".music-hitarea").click();
    await expect
      .poll(() => audio.evaluate((element: HTMLAudioElement) => element.paused))
      .toBe(true);
    await assertDiscFits();
    await page.screenshot({ path: testInfo.outputPath("music-paused.png") });
    await page.setViewportSize({
      width: Math.round(viewport.width * 0.85),
      height: viewport.height,
    });
    await expect
      .poll(async () => {
        const { stage, diameter } = await geometry();
        return Math.abs(diameter - stage.width * 0.5);
      })
      .toBeLessThan(1);
    await assertDiscFits();
    await page.locator(".music-hitarea").click();
    await expect
      .poll(() => audio.evaluate((element: HTMLAudioElement) => element.paused))
      .toBe(false);
    await assertDiscFits();
  });
}
