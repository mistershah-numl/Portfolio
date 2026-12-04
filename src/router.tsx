import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // A fresh QueryClient per request on the server, one per tab in the browser.
  const queryClient = new QueryClient({
    // Data fetched during server rendering is reused by the browser instead of
    // being re-downloaded immediately. Admin edits still refresh via invalidation.
    defaultOptions: { queries: { staleTime: 30_000 } },
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  // Sends server-fetched query data to the browser along with the HTML,
  // so search engines and visitors get the full content on first load.
  // (QueryClientProvider is already set up in __root.tsx.)
  setupRouterSsrQueryIntegration({ router, queryClient, wrapQueryClient: false });

  return router;
};
