import { useCallback, useEffect, useRef, useState } from "react";
import { channelAssets } from "@ricc-replica/channel-assets";
import {
  Artwork,
  CategoryPicker,
  ChannelFooter,
  ChannelHeader,
  PostCard,
  PostDetail,
  RefreshFeedback,
  StartupLoading,
  prepareEntry,
  useChannel,
  useEntryMotion,
  useFeedInteraction,
  useMasonry,
  usePullRefresh,
  loadPreferences,
  savePreferences,
  useAudioOrchestrator,
  AudioOrchestrationContext,
  viewportRect,
} from "@ricc-replica/channel-react";
import type { Feedback, Selection } from "@ricc-replica/channel-react";
import type { ExampleConfig } from "../../example.config.ts";
import { Background } from "../components/background/Background.tsx";
import { useChannelFonts } from "./useChannelFonts.ts";
import { useDesignScale } from "./useDesignScale.ts";

export function App({ config }: { config: ExampleConfig }) {
  const { label } = useChannel();
  const startupError = config.startupFailureDemo?.enabled
    ? label("startupNetworkError", { code: config.startupFailureDemo.code })
    : undefined;
  const orchestration = useAudioOrchestrator(config.bgmUrl);
  const [favorites, setFavorites] = useState<string[]>(
    () => loadPreferences().favorites,
  );
  useEffect(() => {
    savePreferences({ favorites, read: loadPreferences().read });
  }, [favorites]);
  const [selection, setSelection] = useState<Selection>();
  const [filter, setFilter] = useState("all");
  useEffect(() => {
    const manager = orchestration.manager;
    if (!manager) return;
    void manager.openDetail(selection?.post.type === "music");
  }, [orchestration.manager, selection]);
  const [boot, setBoot] = useState<"loading" | "leaving" | "done">("loading");
  const [backgroundReady, setBackgroundReady] = useState(false);
  const scroll = useRef<HTMLDivElement>(null);
  const suppressClick = useFeedInteraction(scroll, true);
  const [refreshing, setRefreshing] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>();
  const refresh = useCallback(() => {
    setRefreshing(true);
    window.setTimeout(() => {
      setRefreshing(false);
      setFeedback({ type: "latest" });
    }, 600);
  }, []);
  const { distance: pullDistance, onClickCapture: suppressPullClick } =
    usePullRefresh(scroll, !selection, refresh);
  const fontsReady = useChannelFonts();
  const onBackgroundReady = useCallback(() => setBackgroundReady(true), []);
  const [entryProgress, setEntryProgress] = useState(15);
  const [entryPrepared, setEntryPrepared] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      setEntryProgress(45);
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
      await prepareEntry(
        [
          ...document.querySelectorAll<HTMLImageElement>(
            ".feed-item:nth-child(-n+3) img",
          ),
        ],
        controller.signal,
        (value) => setEntryProgress(45 + value * 35),
      );
      if (!controller.signal.aborted) setEntryPrepared(true);
    })();
    return () => controller.abort();
  }, []);
  const bootProgress = entryPrepared
    ? fontsReady && backgroundReady
      ? 100
      : 85 + (fontsReady ? 7 : 0) + (backgroundReady ? 8 : 0)
    : entryProgress;
  useDesignScale();
  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(undefined), 3000);
    return () => window.clearTimeout(timer);
  }, [feedback]);
  const posts = config.feed.posts.filter(
    (post) =>
      filter === "all" ||
      (filter === "favorites"
        ? favorites.includes(post.id)
        : post.categories.includes(Number(filter))),
  );
  const postIds = posts.map((post) => post.id);
  const masonry = useMasonry(postIds.join(","));
  const entry = useEntryMotion(masonry.root, postIds, boot !== "loading");
  const toggleFavorite = (id: string) =>
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id],
    );
  return (
    <AudioOrchestrationContext.Provider value={orchestration}>
      {boot !== "done" && (
        <StartupLoading
          progress={bootProgress}
          error={startupError}
          assetsUrl={config.assetsUrl}
          leaving={boot === "leaving"}
          onComplete={() => setBoot("leaving")}
          onExited={() => setBoot("done")}
        />
      )}
      <Background
        config={config.background}
        paused={!!selection}
        onReady={onBackgroundReady}
      />
      <ChannelHeader
        assetsUrl={config.assetsUrl}
        onBack={() => setSelection(undefined)}
      />
      <ChannelFooter />
      <CategoryPicker
        assetsUrl={config.assetsUrl}
        categories={config.feed.categories}
        value={filter}
        disabled={!!selection}
        onChange={(value) => {
          setFilter(value);
          scroll.current?.scrollTo({ top: 0 });
        }}
      />
      <div
        ref={scroll}
        className="feed-scroll"
        onClickCapture={(event) => {
          suppressClick(event);
          if (!event.isPropagationStopped()) suppressPullClick(event);
        }}
        aria-hidden={!!selection}
      >
        <main className="feed-main">
          {(refreshing || pullDistance > 0) && (
            <div
              className="refresh-indicator"
              role="status"
              aria-label={label("loading")}
              style={{
                transform: `translate(-50%, ${refreshing ? "calc(3.75 * var(--ricc-unit, 16px))" : `${pullDistance}px`})`,
              }}
            >
              <span className="refresh-spinner">
                <span>
                  <Artwork
                    base={config.assetsUrl}
                    name={channelAssets.ui.circularSpinner}
                    fallback={<i className="spinner-fallback" />}
                  />
                </span>
              </span>
            </div>
          )}
          {!posts.length && <div className="empty-state">{label("empty")}</div>}
          <div
            className="feed-stage"
            style={{ transform: `translate3d(0, ${pullDistance}px, 0)` }}
          >
            <div
              ref={masonry.root}
              className="feed-grid"
              aria-label={label("posts")}
              style={{ height: masonry.height }}
            >
              {posts.map((post, index) => (
                <div
                  key={post.id}
                  className="feed-item"
                  data-entry-id={post.id}
                  data-entry-state={entry.state(post.id)}
                  data-entry-side={
                    masonry.positions[index]?.x === 0 ? "left" : "right"
                  }
                  style={{
                    width:
                      masonry.width ||
                      "calc((100% - 3.75 * var(--ricc-unit, 16px)) / 2)",
                    transform: `translate(${masonry.positions[index]?.x ?? 0}px, ${masonry.positions[index]?.y ?? 0}px)`,
                  }}
                >
                  <PostCard
                    post={post}
                    index={index}
                    emojis={config.emojis}
                    assetsUrl={config.assetsUrl}
                    favorite={favorites.includes(post.id)}
                    onFavorite={toggleFavorite}
                    onOpen={(selected, trigger) =>
                      setSelection({
                        post: selected,
                        trigger,
                        origin: viewportRect(
                          trigger
                            .closest("article")!
                            .querySelector(".post-cover")!
                            .getBoundingClientRect(),
                        ),
                        musicFrameUrl:
                          selected.type === "music"
                            ? trigger
                                .closest("article")
                                ?.querySelector<HTMLImageElement>(
                                  ".post-cover .media-image",
                                )?.currentSrc
                            : undefined,
                      })
                    }
                  />
                </div>
              ))}
            </div>
            {posts.length > 0 && (
              <div className="feed-end">{label("feedEnd")}</div>
            )}
          </div>
        </main>
      </div>
      {feedback && (
        <RefreshFeedback feedback={feedback} assetsUrl={config.assetsUrl} />
      )}
      {selection && (
        <PostDetail
          selection={selection}
          assetsUrl={config.assetsUrl}
          emojis={config.emojis}
          favorite={favorites.includes(selection.post.id)}
          onFavorite={() => toggleFavorite(selection.post.id)}
          onClose={() => setSelection(undefined)}
        />
      )}
    </AudioOrchestrationContext.Provider>
  );
}
