// @ts-check
import { defineConfig, fontProviders } from "astro/config";

export default defineConfig({
  // Domaine personnalisé (DNS chez Hostinger : 4 enregistrements A vers GitHub Pages + CNAME www).
  site: "https://artemis-tech.be",
  build: {
    inlineStylesheets: "always",
  },
  i18n: {
    locales: ["fr", "en"],
    defaultLocale: "fr",
  },
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Barlow Condensed",
      cssVariable: "--font-display",
      weights: [500, 600, 700],
      fallbacks: ["Arial Narrow", "Arial", "sans-serif"],
    },
    {
      provider: fontProviders.google(),
      name: "Barlow",
      cssVariable: "--font-body",
      weights: [400, 500, 600],
      fallbacks: ["system-ui", "sans-serif"],
    },
    {
      provider: fontProviders.google(),
      name: "IBM Plex Mono",
      cssVariable: "--font-mono",
      weights: [400, 500],
      fallbacks: ["ui-monospace", "monospace"],
    },
  ],
});
