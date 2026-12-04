import { useEffect, useRef, useState } from "react";
import type { Post } from "@ricc-replica/channel-protocol";
import type { AssetBase } from "../../features/assets.ts";
import type { ReactNode } from "react";
import { RichText } from "./RichText.tsx";
import { TextCover } from "./TextCover.tsx";
import { MusicPlayer } from "./MusicPlayer.tsx";
import { useChannel } from "../../context/ChannelContext.tsx";
import { PictureViewer } from "./PictureViewer.tsx";
import { PictureGallery } from "./PictureGallery.tsx";
import { CoverTransition, useCoverTransition } from "./CoverTransition.tsx";
import { PostDetailContent } from "./PostDetailContent.tsx";
import { useId } from "react";

export interface Selection {
  post: Post;
  origin: DOMRect;
  trigger: HTMLElement;
  musicFrameUrl?: string;
}

export function PostDetail({
  selection,
  assetsUrl,
  emojis,
  favorite,
  onFavorite,
  onClose,
  media,
  className = "",
}: {
  selection: Selection;
  assetsUrl?: AssetBase;
  emojis?: Record<string, string>;
  favorite: boolean;
  onFavorite: () => void;
  onClose: () => void;
  media?: ReactNode;
  className?: string;
}) {
  const { label} = useChannel();
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const [image, setImage] = useState(0);
  const [lightbox, setLightbox] = useState<HTMLImageElement>();
  const [musicPlaying, setMusicPlaying] = useState(false);
  const {
    phase: coverPhase,
    layout: coverLayout,
    mode: coverMode,
    requestClose: requestCoverClose,
    finishMove,
  } = useCoverTransition({
    post: selection.post,
    panel,
    origin: selection.origin,
    getReturnSource: () =>
      selection.trigger.closest("article")?.querySelector(".post-cover") ??
      null,
    onExited: onClose,
  });
  const { post } = selection;
  const assets = post.assets.length
    ? post.assets
    : post.coverUrl
      ? [{ type: "image" as const, url: post.coverUrl }]
      : [];
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    // Establish the hidden backdrop before the cross-fade mode opens.
    void getComputedStyle(element, "::backdrop").opacity;
    element
      .querySelector<HTMLButtonElement>(".close-detail")
      ?.focus({ preventScroll: true });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      panel.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 360,
        easing: "cubic-bezier(.16,1,.3,1)",
      });
    }
    return () => {
      element.close();
      closing.current = false;
      selection.trigger.focus({ preventScroll: true });
    };
  }, [selection]);
  const close = () => {
    if (lightbox) {
      setLightbox(undefined);
      return;
    }
    if (closing.current) return;
    closing.current = true;
    requestCoverClose();
  };
  return (
    <dialog
      ref={dialog}
      className={`post-detail ${className}`}
      data-cover-phase={coverPhase}
      data-handoff={
        coverMode === "crossFade"
          ? undefined
            : coverPhase === "measuring" || coverPhase === "moving"
            ? "active"
            : coverPhase === "handoff"
              ? "fading-in"
              : coverPhase === "handback"
                ? "fading-out"
                : coverPhase === "returning"
                  ? "leaving"
                  : undefined
      }
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        void close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) void close();
      }}
    >
      <div ref={panel} className="detail-panel">
        <header className="detail-header">
          <span>
            {post.type === "pic"
              ? label("pictureType")
              : post.type === "text"
                ? label("textType")
                : label("musicType")}
          </span>
          <button
            className="close-detail"
            onClick={() => void close()}
            aria-label={label("closeDetail")}
          >
            <span />
          </button>
        </header>
        <div className="detail-body">
          {media !== undefined ? (
            media
          ) : (
            <div className="detail-media">
              <div className="detail-image-stage">
                {post.type === "music" ? (
                  <MusicPlayer post={post} interactive={coverPhase === "open"}
                    sourceFrameUrl={selection.musicFrameUrl}
                    onPlayingChange={setMusicPlaying} />
                ) : post.type === "text" ? (
                  <div className="detail-text-cover">
                    <TextCover
                      post={post}
                      assetsUrl={assetsUrl}
                      emojis={emojis}
                    />
                  </div>
                ) : assets.length > 0 ? (
                  <PictureGallery
                    assetsUrl={assetsUrl}
                    assets={assets}
                    index={image}
                    onChange={setImage}
                    onOpen={setLightbox}
                    author={post.author.name}
                    enabled={!lightbox}
                  />
                ) : (
                  <div className="detail-text-cover">
                    <RichText
                      content={post.title ?? post.content}
                      emojis={emojis}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
          <PostDetailContent
            post={post}
            assetsUrl={assetsUrl}
            emojis={emojis}
            favorite={favorite}
            onFavorite={onFavorite}
            musicPlaying={musicPlaying}
            titleId={titleId}
          />
        </div>
      </div>
      {coverLayout &&
        (coverPhase === "measuring" ||
          coverPhase === "moving" ||
          coverPhase === "handoff" ||
          coverPhase === "unsettling" ||
          coverPhase === "handback" ||
          coverPhase === "returning") && (
          <CoverTransition
            phase={coverPhase}
            layout={coverLayout}
            post={post}
            assetsUrl={assetsUrl}
            emojis={emojis}
            musicFrameUrl={selection.musicFrameUrl}
            mode={coverMode}
            onMotionEnd={finishMove}
          />
        )}
      {lightbox && (
        <PictureViewer
          assets={assets}
          index={image}
          onIndexChange={setImage}
          source={lightbox}
          assetsUrl={assetsUrl}
          author={post.author.name}
          getReturnSource={() =>
            panel.current?.querySelector<HTMLImageElement>(
              ".detail-gallery-slide[data-active] .media-image",
            ) ?? null
          }
          onClose={() => setLightbox(undefined)}
        />
      )}
    </dialog>
  );
}
