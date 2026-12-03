import { readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import ts from "typescript";

const root = fileURLToPath(new URL("../../", import.meta.url));
async function files(directory) {
  const result = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) result.push(...await files(path));
    else result.push(path);
  }
  return result;
}
for (const name of await readdir(resolve(root, "packages"))) {
  const directory = resolve(root, "packages", name);
  const manifest = JSON.parse(await readFile(resolve(directory, "package.json"), "utf8"));
  const dependencies = { ...manifest.dependencies, ...manifest.peerDependencies };
  for (const path of await files(resolve(directory, "src"))) {
    if (!/\.tsx?$/.test(path)) continue;
    const source = await readFile(path, "utf8");
    for (const { fileName } of ts.preProcessFile(source).importedFiles) {
      if (fileName.startsWith(".")) {
        assert(resolve(path, "..", fileName).startsWith(directory), `${name}: use a package entry`);
        continue;
      }
      const dependency = fileName.startsWith("@") ? fileName.split("/").slice(0, 2).join("/") : fileName.split("/")[0];
      assert(!fileName.startsWith("node:"), `${name}: browser code only`);
      assert(dependencies[dependency], `${name}: undeclared dependency ${dependency}`);
      if (name !== "channel-react") assert(!/^(react|react-dom|vue|react-i18next)$/.test(dependency), `${name}: keep framework code separate`);
    }
  }
}
console.log("Frontend package boundaries passed.");
