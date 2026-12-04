import { spawnSync } from "node:child_process";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const cwd = fileURLToPath(new URL("../", import.meta.url));
async function writeChanged(path, value) {
  let previous;
  try {
    previous = await readFile(path, "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  if (previous !== value) await writeFile(path, value);
}
async function emitShaders(directory, sourceDirectory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await emitShaders(path, join(sourceDirectory, entry.name));
    } else if (entry.name.endsWith(".js")) {
      const source = await readFile(path, "utf8");
      const imports = [
        ...source.matchAll(/from "(\.[^"]+\.glsl)(?:\?raw|\.js)"/g),
      ];
      for (const [, relative] of imports) {
        const shaderPath = join(directory, relative);
        const shader = await readFile(join(sourceDirectory, relative), "utf8");
        // JS wrappers keep the package usable in Node and non-Vite hosts.
        await mkdir(dirname(shaderPath), { recursive: true });
        await writeChanged(
          `${shaderPath}.js`,
          `export default ${JSON.stringify(shader)};\n`,
        );
      }
      if (imports.length) {
        await writeChanged(
          path,
          source.replace(/(from "\.[^"]+\.glsl)\?raw"/g, '$1.js"'),
        );
      }
    }
  }
}
const packages = [
  "channel-assets",
  "channel-protocol",
  "channel-text",
  "music-webgl",
  "channel-audio",
  "background-threejs",
  "channel-react",
];
const result = spawnSync(
  process.execPath,
  [
    "node_modules/typescript/bin/tsc",
    "--build",
    ...packages.map((name) => `packages/${name}/tsconfig.json`),
    ...process.argv.slice(2),
  ],
  { cwd, stdio: "inherit" },
);
if (result.status !== 0) process.exit(result.status ?? 1);
for (const name of packages) {
  await emitShaders(
    join(cwd, "packages", name, "dist"),
    join(cwd, "packages", name, "src"),
  );
}
