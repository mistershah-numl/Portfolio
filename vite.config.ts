import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

export default defineConfig(({ command, mode }) => {
  // Expose VITE_* variables to both the browser and the server (SSR) bundle.
  // Only VITE_-prefixed (public) values are inlined — secrets stay in process.env.
  const publicEnv = loadEnv(mode, process.cwd(), "VITE_");
  // Fail a Vercel deploy loudly if the browser-side Supabase settings are missing,
  // instead of shipping a site whose admin panel can't connect.
  if (command === "build" && process.env.VERCEL) {
    const missing = ["VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY"].filter((k) => !publicEnv[k]?.trim());
    if (missing.length) {
      throw new Error(
        `Missing ${missing.join(", ")} at build time. Add them in Vercel → Settings → Environment Variables ` +
          `(tick Production + Preview), then redeploy without build cache.`,
      );
    }
  }

  const define = Object.fromEntries(
    Object.entries(publicEnv).map(([key, value]) => [`import.meta.env.${key}`, JSON.stringify(value)]),
  );

  return {
    define,
    server: { port: 3000 },
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
      dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
    },
    plugins: [
      tailwindcss(),
      tsConfigPaths({ projects: ["./tsconfig.json"] }),
      tanstackStart({
        // src/server.ts wraps the SSR handler with a friendly error page.
        server: { entry: "server" },
        importProtection: {
          behavior: "error",
          client: { files: ["**/server/**"], specifiers: ["server-only"] },
        },
      }),
      // Nitro packages the server for deployment. On Vercel it auto-detects
      // the platform and emits .vercel/output; locally it builds a Node server in .output/.
      ...(command === "build" ? [nitro()] : []),
      viteReact(),
    ],
  };
});
