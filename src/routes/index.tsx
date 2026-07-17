import { ToolcraftApp } from "@/toolcraft/runtime/react";

import { appSchema } from "../app/app-schema";
import {
  handleInfiniteChromePanelAction,
  InfiniteChromePlayground,
} from "../app/infinite-chrome-playground";

export function AppHome(): React.JSX.Element {
  return (
    <ToolcraftApp
      canvasContent={<InfiniteChromePlayground />}
      className="h-dvh min-h-dvh infinite-chrome-app"
      onPanelAction={handleInfiniteChromePanelAction}
      renderDefaultCanvasMedia={false}
      schema={appSchema}
    />
  );
}
