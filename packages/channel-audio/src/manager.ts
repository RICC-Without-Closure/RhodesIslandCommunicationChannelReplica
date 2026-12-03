import type { ChannelPlayer } from "./player.ts";

export interface AudioManagerOptions {
  createPostPlayer(postId: string): ChannelPlayer;
  musicVolume?: number;
  sfxVolume?: number;
  voiceVolume?: number;
  // Official default is 300 ms: the BGM resumes after post audio or detail close.
  resumeDelayMs?: number;
}

// Port of the official AudioManager behavior:
// - Detail views mute the BGM; post audio is exclusive.
// - Pause uses a volume ramp; suspend stops at once.
// - The operationId token prevents stale async operations.
export class AudioManager {
  private bgm: ChannelPlayer;
  private options: AudioManagerOptions;
  private activePost: { postId: string; player: ChannelPlayer } | null = null;
  private postPlayers = new Map<string, ChannelPlayer>();
  private operationId = 0;
  private postPauses = new Map<ChannelPlayer, Promise<void>>();
  private resumeTimeoutId: number | null = null;
  private detailOpen = false;
  private suspended = false;
  private disposed = false;
  readonly musicVolume: number;
  readonly sfxVolume: number;
  readonly voiceVolume: number;

  constructor(bgm: ChannelPlayer, options: AudioManagerOptions) {
    this.bgm = bgm;
    this.options = options;
    this.musicVolume = options.musicVolume ?? 1;
    this.sfxVolume = options.sfxVolume ?? 1;
    this.voiceVolume = options.voiceVolume ?? 1;
  }

  private isStale(token: number) {
    return this.disposed || token !== this.operationId;
  }

  private shouldSilenceBackground() {
    return (
      this.disposed || this.suspended || this.detailOpen || this.activePost !== null
    );
  }

  async start(): Promise<boolean> {
    if (
      this.disposed ||
      this.suspended ||
      this.detailOpen ||
      this.activePost ||
      this.postPauses.size > 0
    )
      return false;
    if (this.bgm.isPlaying) {
      return true;
    }
    const token = this.operationId;
    const played = await this.bgm.play();
    if (this.isStale(token) || this.shouldSilenceBackground()) {
      if (played && this.shouldSilenceBackground()) await this.silenceBgm();
      return false;
    }
    return played;
  }

  suspend() {
    if (this.disposed || this.suspended) return;
    this.suspended = true;
    this.cancelBackgroundResume();
    this.operationId += 1;
    const active = this.releaseActivePost();
    active?.player.pauseImmediately();
    this.bgm.pauseImmediately();
  }

  async resume(): Promise<boolean> {
    if (this.disposed || !this.suspended) return false;
    this.suspended = false;
    if (this.postPauses.size > 0) await Promise.all(this.postPauses.values());
    return this.start();
  }

  async openDetail(open: boolean) {
    if (this.disposed) return;
    if (!open) return this.closeDetail();
    if (this.detailOpen) return;
    this.detailOpen = true;
    this.cancelBackgroundResume();
    this.operationId += 1;
    const active = this.releaseActivePost();
    if (active) await this.pausePlayer(active.player);
    await this.bgm.pause();
  }

  async closeDetail() {
    if (this.disposed || (!this.detailOpen && !this.activePost)) return;
    this.detailOpen = false;
    this.cancelBackgroundResume();
    const token = ++this.operationId;
    const active = this.releaseActivePost();
    if (active) await this.pausePlayer(active.player);
    await this.restoreBackground(token);
  }

  async playPost(postId: string, playerKey?: string): Promise<boolean> {
    if (this.disposed || this.suspended) return false;
    this.cancelBackgroundResume();
    const token = ++this.operationId;
    const player = this.getPostPlayer(playerKey ?? postId);
    const previous = this.releaseActivePost();
    this.activePost = { postId, player };
    if (previous && previous.player !== player)
      await this.pausePlayer(previous.player);
    if (this.postPauses.size > 0)
      await Promise.all(this.postPauses.values());
    if (this.isStale(token)) return false;
    await this.bgm.pause();
    if (this.isStale(token)) return false;
    const played = await player.play();
    if (this.isStale(token)) {
      if (this.suspended) player.pauseImmediately();
      else if (this.activePost?.player !== player) await player.pause();
      return false;
    }
    if (!played) {
      this.releaseActivePost();
      this.scheduleBackgroundResume();
      return false;
    }
    return true;
  }

  async pausePost(postId: string) {
    const active = this.activePost;
    if (this.disposed || !active || active.postId !== postId) return;
    const token = ++this.operationId;
    this.releaseActivePost();
    await this.pausePlayer(active.player);
    if (!this.isStale(token)) this.scheduleBackgroundResume();
  }

  releasePostPlayer(key: string) {
    const player = this.postPlayers.get(key);
    if (!player) return;
    this.postPlayers.delete(key);
    if (this.activePost?.player === player) {
      this.operationId += 1;
      this.releaseActivePost();
    }
    player.pauseImmediately();
    player.dispose?.();
  }

  async dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.cancelBackgroundResume();
    this.operationId += 1;
    const active = this.releaseActivePost();
    active?.player.pauseImmediately();
    for (const player of this.postPlayers.values()) player.dispose?.();
    this.postPlayers.clear();
    this.bgm.pauseImmediately();
    this.bgm.dispose?.();
  }

  private pausePlayer(player: ChannelPlayer): Promise<void> {
    const existing = this.postPauses.get(player);
    if (existing) return existing;
    const promise = player.pause().then(
      () => {
        this.postPauses.delete(player);
      },
      (error) => {
        this.postPauses.delete(player);
        throw error;
      },
    );
    this.postPauses.set(player, promise);
    return promise;
  }

  private getPostPlayer(key: string): ChannelPlayer {
    const existing = this.postPlayers.get(key);
    if (existing) {
      existing.setVolume(this.musicVolume);
      return existing;
    }
    const player = this.options.createPostPlayer(key);
    player.setVolume(this.musicVolume);
    this.postPlayers.set(key, player);
    return player;
  }

  private releaseActivePost() {
    const active = this.activePost;
    this.activePost = null;
    return active;
  }

  private scheduleBackgroundResume() {
    this.cancelBackgroundResume();
    const token = this.operationId;
    this.resumeTimeoutId = globalThis.setTimeout(() => {
      this.resumeTimeoutId = null;
      void this.restoreBackground(token);
    }, this.options.resumeDelayMs ?? 300);
  }

  private async restoreBackground(token: number) {
    if (this.postPauses.size > 0)
      await Promise.all(this.postPauses.values());
    if (this.isStale(token) || this.activePost || this.suspended) return;
    const played = await this.bgm.play();
    if (this.isStale(token) || this.activePost) {
      if (played && this.shouldSilenceBackground()) await this.silenceBgm();
      return;
    }
  }

  private silenceBgm(): Promise<void> {
    if (this.suspended) {
      this.bgm.pauseImmediately();
      return Promise.resolve();
    }
    return this.bgm.pause();
  }

  private cancelBackgroundResume() {
    if (this.resumeTimeoutId !== null) {
      globalThis.clearTimeout(this.resumeTimeoutId);
      this.resumeTimeoutId = null;
    }
  }
}
