import { test } from "node:test";
import assert from "node:assert/strict";
import { entrancePose } from "@ricc-replica/background-threejs";

test("camera entrance settles exactly", () => {
  assert.equal(entrancePose(0).zoom, 1.9);
  assert.deepEqual(entrancePose(2200), { yaw: -0, zoom: 1, lift: 0 });
  assert.deepEqual(entrancePose(5000), entrancePose(2200));
});
