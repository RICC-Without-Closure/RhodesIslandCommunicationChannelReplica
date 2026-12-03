import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { channelAssets } from "@ricc-replica/channel-assets";

const packageRoot = new URL("../packages/channel-assets/", import.meta.url);

function assertAssets(directory: string, names: readonly string[]) {
  for (const name of names) {
    const file = new URL(`${directory}/${name}`, packageRoot);
    assert.equal(existsSync(fileURLToPath(file)), true, file.pathname);
  }
}

test("channel asset manifest matches packaged files", () => {
  assertAssets("assets/ui", Object.values(channelAssets.ui));
  assertAssets("assets/audio", Object.values(channelAssets.audio));
  assertAssets(
    "assets/background/threejs",
    Object.values(channelAssets.background.threejs),
  );
});
