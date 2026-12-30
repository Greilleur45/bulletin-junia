import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// Entrée : src/index.html. Le build copie son unique fichier autonome à la racine du
// dépôt, là où GitHub Pages le sert déjà. Ne jamais éditer ce fichier à la main.
export default defineConfig({
  root: "src",
  base: "./",
  plugins: [react(), viteSingleFile()],
  build: { outDir: "../dist", emptyOutDir: true },
});
