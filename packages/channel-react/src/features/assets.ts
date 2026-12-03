// Asset base: a URL prefix string, or a map from file names to hashed build URLs.
export type AssetBase = string | Record<string, string>;

export function resolveAsset(base: AssetBase | undefined, name: string) {
  if (!base) return undefined;
  if (typeof base === "string") return new URL(name, base).href;
  return base[name];
}
