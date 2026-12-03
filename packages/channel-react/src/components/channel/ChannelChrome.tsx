import { useEffect, useRef, useState } from "react";
import { channelAssets } from "@ricc-replica/channel-assets";
import { Artwork } from "./Artwork.tsx";
import type { AssetBase } from "../../features/assets.ts";
import { useChannel } from "../../context/ChannelContext.tsx";
import { useTypewriter } from "../../features/feed/useTypewriter.ts";

export function ChannelHeader({
  assetsUrl,
  onBack,
}: {
  assetsUrl?: AssetBase;
  onBack: () => void;
}) {
  const { label } = useChannel();
  return (
    <header className="channel-header">
      <button
        className="channel-back"
        onClick={onBack}
        aria-label={label("back")}
      >
        <Artwork
          base={assetsUrl}
          name={channelAssets.ui.back}
          fallback={
            <svg viewBox="0 0 81 52">
              <path
                d="M24 3 1 26l23 23M2 26h76"
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </svg>
          }
        />
      </button>
      <Artwork
        base={assetsUrl}
        name={channelAssets.ui.logo}
        className="channel-logo"
      />
      <span className="channel-slash">{label("headerMark")}</span>
      <span className="channel-title">{label("channelTitle")}</span>
    </header>
  );
}

export function CategoryPicker({
  assetsUrl,
  categories,
  value,
  disabled,
  onChange,
}: {
  assetsUrl?: AssetBase;
  categories: { id: number; name: string }[];
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  const { label } = useChannel();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const options = [
    {
      id: "favorites",
      name: label("myLikes"),
      icon: channelAssets.ui.categoryFavorites,
    },
    { id: "all", name: label("all"), icon: channelAssets.ui.categoryAll },
    ...categories.map((c) => ({
      id: String(c.id),
      name: c.name,
      icon: channelAssets.ui.categoryButton,
    })),
  ];
  const triggerLabel = useTypewriter(
    options.find((option) => option.id === value)?.name ?? label("all"),
  );
  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", keyboard);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", keyboard);
    };
  }, [open]);
  return (
    <div ref={root} className="category-picker">
      <div
        className={`category-menu ${open && !disabled ? "is-open" : ""}`}
        role="group"
        aria-label={label("categories")}
        aria-hidden={!(open && !disabled)}
      >
        <span
          className="category-indicator"
          aria-hidden="true"
          style={{
            transform: `translateY(calc(${
              2.5 +
              Math.max(
                0,
                options.findIndex((o) => o.id === value),
              ) *
                6 +
              0.75
            } * var(--ricc-unit, 16px)))`,
          }}
        />
        {options.map((option) => (
          <button
            key={option.id}
            className={`category-option ${value === option.id ? "selected" : ""}`}
            tabIndex={open && !disabled ? 0 : -1}
            onClick={() => {
              onChange(option.id);
              setOpen(false);
            }}
            aria-pressed={value === option.id}
          >
            <Artwork
              base={assetsUrl}
              name={option.icon}
              className="category-option-icon"
            />
            <span>{option.name}</span>
          </button>
        ))}
      </div>
      <button
        className={`category-trigger ${open && !disabled ? "is-open" : ""}`}
        aria-label={label("chooseCategory")}
        aria-expanded={open && !disabled}
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
      >
        <Artwork
          base={assetsUrl}
          name={
            options.find((option) => option.id === value)?.icon ??
            channelAssets.ui.categoryAll
          }
          className="category-art"
          fallback="●"
        />
        <span className="category-label">{triggerLabel}</span>
      </button>
    </div>
  );
}

export function ChannelFooter() {
  const { label } = useChannel();
  return (
    <div className="channel-footer" aria-hidden="true">
      <div>{label("footerTitle")}</div>
      <div>{label("footerBody")}</div>
      <div>{label("footerAction")}</div>
    </div>
  );
}
