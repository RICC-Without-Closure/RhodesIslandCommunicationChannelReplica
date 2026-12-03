import { createContext, useContext } from "react";
import type { AudioManager } from "@ricc-replica/channel-audio";

export interface AudioOrchestration {
  manager: AudioManager | null;
  registerPostElement(
    key: string,
    factory: () => HTMLAudioElement | null,
  ): () => void;
}

export const AudioOrchestrationContext = createContext<AudioOrchestration>({
  manager: null,
  registerPostElement: () => () => {},
});

export function useAudioOrchestration(): AudioOrchestration {
  return useContext(AudioOrchestrationContext);
}
