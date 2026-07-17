import { Outlet, createRootRoute, createRoute } from "@tanstack/react-router";

import { AppHome } from "./index";
import { InfiniteChromeLibraryShowcase } from "../app/infinite-chrome-library-showcase";

function RootLayout(): React.JSX.Element {
  return <Outlet />;
}

const rootRoute = createRootRoute({
  component: RootLayout,
});

const indexRoute = createRoute({
  component: AppHome,
  getParentRoute: () => rootRoute,
  path: "/",
});

const libraryRoute = createRoute({
  component: InfiniteChromeLibraryShowcase,
  getParentRoute: () => rootRoute,
  path: "/library",
});

export const routeTree = rootRoute.addChildren([indexRoute, libraryRoute]);
