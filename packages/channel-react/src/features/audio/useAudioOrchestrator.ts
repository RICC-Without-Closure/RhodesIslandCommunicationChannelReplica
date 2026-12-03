import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AudioManager, audioContext, createElementPlayer } from "@ricc-replica/channel-audio";

export function useAudioOrchestrator(bgmUrl?: string) {
  const [manager, setManager] = useState<AudioManager | null>(null);
  const factories = useRef(new Map<string, () => HTMLAudioElement | null>());
  const current = useRef<AudioManager | null>(null);

  useEffect(() => {
    if (!bgmUrl) return;
    const element = document.createElement("audio");
    element.src = bgmUrl;
    element.loop = true;
    element.preload = "auto";
    const instance = new AudioManager(createElementPlayer(element, true), {
      createPostPlayer(key) {
        const audio = factories.current.get(key)?.();
        if (!audio) throw Error(`No audio element registered for ${key}`);
        return createElementPlayer(audio);
      },
    });
    current.current = instance;
    setManager(instance);
    // Official lY retries on every gesture, including after autoplay denial.
    const kick = () => {
      void audioContext().resume().catch(() => {});
      void instance.start();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") instance.suspend();
      else void instance.resume();
    };
    window.addEventListener("pointerdown", kick);
    window.addEventListener("keydown", kick);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pointerdown", kick);
      window.removeEventListener("keydown", kick);
      document.removeEventListener("visibilitychange", onVisibility);
      if (current.current === instance) current.current = null;
      void instance.dispose();
    };
  }, [bgmUrl]);

  const registerPostElement = useCallback(
    (key: string, factory: () => HTMLAudioElement | null) => {
      factories.current.set(key, factory);
      return () => {
        if (factories.current.get(key) !== factory) return;
        factories.current.delete(key);
        current.current?.releasePostPlayer(key);
      };
    },
    [],
  );
  return useMemo(() => ({ manager, registerPostElement }), [manager, registerPostElement]);
}
