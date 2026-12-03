import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ChannelProvider } from "@ricc-replica/channel-react";
import { loadExampleConfig } from "../example.config.ts";
import { App } from "./app/App.tsx";
import "@ricc-replica/channel-styles/main.css";
import "@ricc-replica/channel-styles/background.css";
import "@ricc-replica/channel-styles/loading.css";
import "@ricc-replica/channel-styles/viewer.css";
import "@ricc-replica/channel-styles/media.css";
import "@ricc-replica/channel-styles/gallery.css";
import "@fontsource/noto-sans-sc/500.css";
import "@fontsource/noto-sans-sc/700.css";
import "@fontsource/source-code-pro/500.css";
import "../../../.cache/fonts/fonts.css";
import "./shell.css";

async function bootstrap() {
  const config = await loadExampleConfig();
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <ChannelProvider text={config.text}>
        <App config={config} />
      </ChannelProvider>
    </StrictMode>,
  );
}

void bootstrap().catch((error: unknown) => {
  console.error(error);
  document.getElementById("root")!.textContent = "示例数据加载失败";
});
