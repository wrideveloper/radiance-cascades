import { resolve } from "node:path";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: "serve",
  },
  appType: "mpa",
  build: {
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, "index.html"),
        "01-threejs-sdf-start": resolve(
          import.meta.dirname,
          "chapters/01-threejs-sdf-start/index.html",
        ),
        "02-threejs-raymarch": resolve(
          import.meta.dirname,
          "chapters/02-threejs-raymarch/index.html",
        ),
      },
    },
  },
});
