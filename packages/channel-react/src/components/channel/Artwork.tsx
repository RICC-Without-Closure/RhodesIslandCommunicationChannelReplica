import { useState } from "react";
import type { ReactNode } from "react";
import { resolveAsset } from "../../features/assets.ts";
import type { AssetBase } from "../../features/assets.ts";

export type { AssetBase } from "../../features/assets.ts";

export function Artwork({
  base,
  name,
  className = "",
  fallback,
}: {
  base?: AssetBase;
  name: string;
  className?: string;
  fallback?: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  const src = resolveAsset(base, name);
  return failed || !src ? (
    <span className={className} aria-hidden="true">
      {fallback}
    </span>
  ) : (
    <img
      className={className}
      src={src}
      alt=""
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}
