import { spawnSync } from "node:child_process";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const cwd = fileURLToPath(new URL("../", import.meta.url));
async function emitShaders(directory, sourceDirectory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await emitShaders(path, join(sourceDirectory, entry.name));
    } else if (entry.name.endsWith(".js")) {
      const source = await readFile(path, "utf8");
      const imports = [...source.matchAll(/from "(\.[^"]+\.glsl)\?raw"/g)];
      for (const [, relative] of imports) {
        const shaderPath = join(directory, relative);
        const shader = await readFile(join(sourceDirectory, relative), "utf8");
        // JS wrappers keep the package usable in Node and non-Vite hosts.
        await mkdir(dirname(shaderPath), { recursive: true });
        await writeFile(
          `${shaderPath}.js`,
          `export default ${JSON.stringify(shader)};\n`,
        );
      }
      if (imports.length) {
        await writeFile(
          path,
          source.replace(/(from "\.[^"]+\.glsl)\?raw"/g, '$1.js"'),
        );
      }
    }
  }
}
for (const name of [
  "channel-assets",
  "channel-protocol",
  "channel-text",
  "music-webgl",
  "channel-audio",
  "background-threejs",
  "channel-react",
]) {
  const result = spawnSync(
    process.execPath,
    ["node_modules/typescript/bin/tsc", "-p", `packages/${name}/tsconfig.json`],
    { cwd, stdio: "inherit" },
  );
  if (result.status !== 0) process.exit(result.status ?? 1);
  await emitShaders(
    join(cwd, "packages", name, "dist"),
    join(cwd, "packages", name, "src"),
  );
}
