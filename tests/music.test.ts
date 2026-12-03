import { test } from "node:test";
import assert from "node:assert/strict";
import { FLUID_DEFAULTS, mergeFluidParams } from "@ricc-replica/music-webgl";

test("partial or invalid overrides cannot erase fluid defaults", () => {
  const params = mergeFluidParams({
    scale: undefined,
    yStretch: Number.NaN,
    hue: 210,
  });
  assert.equal(params.scale, FLUID_DEFAULTS.scale);
  assert.equal(params.yStretch, FLUID_DEFAULTS.yStretch);
  assert.equal(params.hue, 210);
  assert.equal(mergeFluidParams().hue, FLUID_DEFAULTS.hue);
});
