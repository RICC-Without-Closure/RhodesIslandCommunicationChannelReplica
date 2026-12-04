import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { inflateRawSync } from "node:zlib";

const root = fileURLToPath(new URL("../../", import.meta.url));
const destination = resolve(root, ".cache/fonts");
await mkdir(destination, { recursive: true });
const source =
  "https://www.gust.org.pl/projects/e-foundry/tex-gyre/heros/tg_heros-otf-2_609-31_03_2026.zip";
const expected =
  "a5803bb6211202b0e52447bbcbd41a209716b0952224c1116a28b6d342225abe";
const archive = resolve(destination, "heros-2.609.zip");
const fontPath = resolve(destination, "texgyreheros-regular.otf");
const cssPath = resolve(destination, "fonts.css");
const expectedFont =
  "4e2bc789165e68f18215ea77c1531ad0bf3a4912e8d8671b8ff7dd5558a809b5";
const css =
  '@font-face { font-family: "TeX Gyre Heros"; font-style: normal; font-weight: 400; font-display: swap; src: url("./texgyreheros-regular.otf") format("opentype"); }\n';
async function readCached(path) {
  try {
    return await readFile(path);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return undefined;
  }
}
async function writeChanged(path, value) {
  const bytes = Buffer.from(value);
  if (!(await readCached(path))?.equals(bytes)) await writeFile(path, bytes);
}
if (process.argv.includes("--if-needed")) {
  const [font, cachedCss] = await Promise.all([
    readCached(fontPath),
    readCached(cssPath),
  ]);
  if (
    font &&
    createHash("sha256").update(font).digest("hex") === expectedFont &&
    cachedCss?.equals(Buffer.from(css))
  ) {
    console.log("Fonts cached; preparation skipped.");
    process.exit(0);
  }
}
let bytes;
try {
  bytes = await readFile(archive);
} catch {
  const response = await fetch(source, { signal: AbortSignal.timeout(60000) });
  if (!response.ok) throw Error(`Font download failed: ${response.status}`);
  bytes = Buffer.from(await response.arrayBuffer());
}
if (createHash("sha256").update(bytes).digest("hex") !== expected)
  throw Error("TeX Gyre Heros archive SHA-256 mismatch");
await writeChanged(archive, bytes);
let cursor = 0;
let font;
// Read the central directory, then extract only the named file, never arbitrary ZIP paths.
while (
  (cursor = bytes.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02]), cursor)) >= 0
) {
  const nameLength = bytes.readUInt16LE(cursor + 28);
  const name = bytes.toString("utf8", cursor + 46, cursor + 46 + nameLength);
  if (name.split("/").at(-1) === "texgyreheros-regular.otf") {
    const method = bytes.readUInt16LE(cursor + 10);
    const size = bytes.readUInt32LE(cursor + 20);
    const local = bytes.readUInt32LE(cursor + 42);
    const offset =
      local +
      30 +
      bytes.readUInt16LE(local + 26) +
      bytes.readUInt16LE(local + 28);
    const compressed = bytes.subarray(offset, offset + size);
    if (![0, 8].includes(method))
      throw Error("Unsupported font archive compression");
    font = method === 8 ? inflateRawSync(compressed) : compressed;
    break;
  }
  cursor +=
    46 +
    nameLength +
    bytes.readUInt16LE(cursor + 30) +
    bytes.readUInt16LE(cursor + 32);
}
if (
  !font ||
  createHash("sha256").update(font).digest("hex") !== expectedFont
)
  throw Error("TeX Gyre Heros regular font missing or unexpected");
await writeChanged(fontPath, font);
await writeChanged(cssPath, css);
console.log("Verified TeX Gyre Heros 2.609 from GUST official release.");
