import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/**
 * A static single-page app. Every route is rendered on the client; the host
 * serves index.html for paths it does not know (Cloudflare Pages does this
 * by default when the build has no 404.html).
 */
export default defineConfig({
  plugins: [react()],
  build: {
    target: "es2022",
  },
});
