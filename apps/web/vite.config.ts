import { cloudflare } from "@cloudflare/vite-plugin";
import stylex from "@stylexjs/unplugin/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import type { Plugin } from "vite";

/**
 * Keeps the web worker and its engines out of the server build. Vite copies
 * them into every build, and the deploy would upload 13 MB nothing there uses.
 */
const browserOnlyWorker = (): Plugin => ({
  applyToEnvironment: ({ name }) => name === "ssr",
  enforce: "post",
  generateBundle: (_options, bundle) => {
    for (const file of Object.keys(bundle)) {
      if (file.endsWith(".wasm") || file.includes("sandbox-worker")) {
        // oxlint-disable-next-line typescript/no-dynamic-delete -- how a bundle drops a file
        delete bundle[file];
      }
    }
  },
  name: "browser-only-worker",
});

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    stylex({ useCSSLayers: true }),
    tanstackStart(),
    viteReact(),
    browserOnlyWorker(),
  ],
});
