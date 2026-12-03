// Generate npm license files from installed dependencies into dist.
// The source repository keeps asset notices. Dependency license files belong to build output.
import { cp, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, resolve } from "node:path";

const root = fileURLToPath(new URL("../../", import.meta.url));
const outDir = resolve(root, "dist/licenses/npm");
await mkdir(outDir, { recursive: true });

// Collect runtime dependencies from the root and workspace packages.
const manifests = [join(root, "package.json")];
for (const scope of ["apps", "packages"]) {
  const dir = join(root, scope);
  if (!existsSync(dir)) continue;
  for (const entry of await readdir(dir)) {
    const manifest = join(dir, entry, "package.json");
    if (existsSync(manifest)) manifests.push(manifest);
  }
}

const deps = new Set();
for (const manifest of manifests) {
  const pkg = JSON.parse(await readFile(manifest, "utf8"));
  for (const name of Object.keys(pkg.dependencies ?? {})) {
    if (!name.startsWith("@ricc-replica/") && !name.startsWith("arknights-"))
      deps.add(name);
  }
}

const licenseFiles = [
  "LICENSE", "LICENSE.md", "LICENSE.txt", "LICENCE", "license", "license.md", "license.txt",
];
const index = [];
for (const name of [...deps].sort()) {
  // Dependencies may be hoisted to root node_modules or kept in the pnpm virtual store.
  let pkgDir = join(root, "node_modules", name);
  if (!existsSync(join(pkgDir, "package.json"))) {
    const store = join(root, "node_modules", ".pnpm");
    const encoded = name.replace("/", "+");
    const candidate = (await readdir(store).catch(() => [])).find((d) =>
      d.startsWith(`${encoded}@`),
    );
    if (candidate) pkgDir = join(store, candidate, "node_modules", name);
  }
  const pkgJsonPath = join(pkgDir, "package.json");
  if (!existsSync(pkgJsonPath)) {
    index.push(`- ${name}（许可文件未找到，包管理器链接结构待核）`);
    continue;
  }
  const pkg = JSON.parse(await readFile(pkgJsonPath, "utf8"));
  const file = licenseFiles.find((f) => existsSync(join(pkgDir, f)));
  const outName = `${name.replace(/[@/]/g, "")}-${pkg.version}.txt`;
  if (file) {
    await cp(join(pkgDir, file), join(outDir, outName));
    index.push(`- ${name}@${pkg.version}（${pkg.license ?? "许可类型未标注"}）：licenses/npm/${outName}`);
  } else {
    index.push(`- ${name}@${pkg.version}（${pkg.license ?? "许可类型未标注"}）：包内无许可文件`);
  }
}
await writeFile(
  join(outDir, "INDEX.md"),
  `# npm 依赖许可清单（构建时生成）\n\n${index.join("\n")}\n`,
);
console.log(`npm licenses generated: ${deps.size} deps`);
