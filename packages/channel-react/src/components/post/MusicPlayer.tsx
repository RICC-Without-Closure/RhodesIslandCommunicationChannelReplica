import { useEffect, useRef, useState } from "react";
import type { Post } from "@ricc-replica/channel-protocol";
import { useChannel } from "../../context/ChannelContext.tsx";
import { progressFill, musicMaskColor } from "@ricc-replica/music-webgl";
import { NoticeToast } from "../channel/NoticeToast.tsx";
import { FluidCover } from "./FluidCover.tsx";
import { useAudioOrchestration } from "../../features/audio/AudioContext.ts";

export function MusicPlayer({
  post,
  onPlayingChange,
  interactive = true,
  sourceFrameUrl,
}: {
  post: Post;
  onPlayingChange?: (playing: boolean) => void;
  interactive?: boolean;
  sourceFrameUrl?: string;
}) {
  const { label} = useChannel();
  const orchestration = useAudioOrchestration();
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (!post.music) return;
    return orchestration.registerPostElement(post.id, () => audio.current);
  }, [orchestration.registerPostElement, post.id, post.music?.url]);
  useEffect(() => {
    const manager = orchestration.manager;
    if (!manager || !post.music || !interactive) return;
    void manager.playPost(post.id);
    return () => {
      void manager.pausePost(post.id);
    };
  }, [orchestration.manager, post.id, post.music?.url, interactive]);
  const toggle = () => {
    const element = audio.current;
    const manager = orchestration.manager;
    if (!element || !post.music) return;
    if (manager) {
      if (element.paused) void manager.playPost(post.id).then((ok) => !ok && setFailed(true));
      else void manager.pausePost(post.id);
    } else if (element.paused) void element.play().catch(() => setFailed(true));
    else element.pause();
  };
  const hue = post.coverParams?.fluid?.hue;
  return (
    <div
      className={`music-player ${playing ? "is-playing" : ""}`}
      style={
        {
          "--progress-fill": progressFill(hue),
          "--music-mask-color": musicMaskColor(hue),
        } as React.CSSProperties
      }
    >
      <div className="music-disc">
        {(sourceFrameUrl || post.coverUrl) && (
          <img src={sourceFrameUrl || post.coverUrl} alt="" />
        )}
        {interactive && (
        <FluidCover
          params={post.coverParams?.fluid}
          playing={playing}
          detail
          className="detail-fluid"
        />
        )}
      </div>
      {post.music && (
        <audio
          ref={audio}
          src={post.music.url}
          preload="metadata"
          onPlaying={() => {
            setPlaying(true);
            setFailed(false);
            onPlayingChange?.(true);
          }}
          onPause={() => {
            setPlaying(false);
            onPlayingChange?.(false);
          }}
          onEnded={() => {
            setPlaying(false);
            onPlayingChange?.(false);
            void orchestration.manager?.pausePost(post.id);
          }}
          onError={() => setFailed(true)}
          onTimeUpdate={() => {
            const element = audio.current!;
            setProgress(
              Number.isFinite(element.duration) && element.duration > 0
                ? element.currentTime / element.duration
                : 0,
            );
          }}
        />
      )}
      <button
        className="music-hitarea"
        disabled={!post.music || !interactive}
        aria-label={playing ? label("pauseMusic") : label("playMusic")}
        onClick={toggle}
      >
        <span className={`music-toggle ${entered ? "is-entered" : ""}`}>
          <span className={`music-toggle-icon ${playing ? "is-stop" : ""}`} />
        </span>
      </button>
      <span className="music-progress-strip" aria-hidden="true">
        <span
          className="music-progress"
          style={{ transform: `scaleX(${progress})` }}
        />
      </span>
      {failed && (
        <NoticeToast
          text={label("musicLoadFailed")}
          onDone={() => setFailed(false)}
        />
      )}
    </div>
  );
}
