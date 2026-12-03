// One audio player: HTMLAudioElement -> MediaElementSource -> GainNode -> destination.
// Volume ramps use linearRampToValueAtTime and cancelAndHoldAtTime, matching the official behavior.
export interface ChannelPlayer {
  readonly isPlaying: boolean;
  play(): Promise<boolean>;
  pause(): Promise<void>;
  pauseImmediately(): void;
  setVolume(volume: number): void;
  dispose?(): void;
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

class GainRamp {
  private rampToken = 0;
  private rampEndsAt = 0;
  private rampingToZero = false;
  constructor(
    private readonly node: GainNode,
    private readonly context: AudioContext,
  ) {}
  private isRamping() {
    return this.context.currentTime < this.rampEndsAt;
  }
  private hold() {
    const gain = this.node.gain;
    const now = this.context.currentTime;
    if (typeof gain.cancelAndHoldAtTime === "function")
      return gain.cancelAndHoldAtTime(now).value;
    gain.cancelScheduledValues(now);
    return gain.value;
  }
  setValue(volume: number) {
    const target = clamp01(volume);
    if (this.rampingToZero && this.isRamping()) return;
    this.rampToken += 1;
    const now = this.context.currentTime;
    this.hold();
    this.node.gain.setValueAtTime(target, now);
    this.rampEndsAt = 0;
    this.rampingToZero = false;
  }
  rampTo(volume: number, durationMs: number): Promise<void> {
    const target = clamp01(volume);
    const token = ++this.rampToken;
    const from = this.hold();
    const now = this.context.currentTime;
    const seconds = durationMs / 1000;
    if (seconds <= 0 || target === from) {
      this.node.gain.setValueAtTime(target, now);
      this.rampEndsAt = 0;
      this.rampingToZero = false;
      return Promise.resolve();
    }
    this.node.gain.setValueAtTime(from, now);
    this.node.gain.linearRampToValueAtTime(target, now + seconds);
    this.rampEndsAt = now + seconds;
    this.rampingToZero = target === 0;
    return new Promise((resolve) => {
      globalThis.setTimeout(() => {
        if (token === this.rampToken) {
          this.rampEndsAt = 0;
          this.rampingToZero = false;
        }
        resolve();
      }, durationMs + 20);
    });
  }
}

const shared = { context: undefined as AudioContext | undefined };
const sources = new WeakMap<HTMLMediaElement, MediaElementAudioSourceNode>();

export function audioContext(): AudioContext {
  if (!shared.context) shared.context = new AudioContext();
  if (shared.context.state === "suspended") void shared.context.resume();
  return shared.context;
}

export function createElementPlayer(
  element: HTMLAudioElement,
  background = false,
): ChannelPlayer {
  const context = audioContext();
  let source = sources.get(element);
  if (!source) {
    source = context.createMediaElementSource(element);
    sources.set(element, source);
  }
  const gain = context.createGain();
  source.connect(gain);
  gain.connect(context.destination);
  const ramp = new GainRamp(gain, context);
  let operation = 0;
  let disposed = false;
  let started = false;
  let pausing: Promise<void> | null = null;
  let volumeLevel = 1;
  return {
    get isPlaying() {
      return !element.paused && !element.error;
    },
    async play() {
      if (disposed) return false;
      const token = ++operation;
      const wasPaused = element.paused;
      pausing = null;
      try {
        if (wasPaused) ramp.setValue(0);
        if (context.state !== "running") await context.resume();
        if (token !== operation) return false;
        await element.play();
        if (token !== operation || element.paused) return false;
        void ramp.rampTo(volumeLevel, background && !started ? 2000 : 1000);
        started = true;
        return !element.error;
      } catch {
        return false;
      }
    },
    pause() {
      if (pausing) return pausing;
      const token = ++operation;
      if (element.paused) return Promise.resolve();
      const pending = ramp.rampTo(0, 1000).then(() => {
        if (token === operation) element.pause();
        if (pausing === pending) pausing = null;
      });
      pausing = pending;
      return pending;
    },
    pauseImmediately() {
      operation += 1;
      pausing = null;
      element.pause();
      ramp.setValue(0);
    },
    setVolume(volume) {
      volumeLevel = volume;
      ramp.setValue(volume);
    },
    dispose() {
      disposed = true;
      operation += 1;
      element.pause();
      source.disconnect();
      gain.disconnect();
    },
  };
}
