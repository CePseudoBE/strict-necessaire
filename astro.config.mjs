// @ts-check
import { defineConfig } from "astro/config";

export default defineConfig({
  // Domaine personnalisé (DNS chez Hostinger : 4 enregistrements A vers GitHub Pages + CNAME www).
  site: "https://artemis-tech.be",
  i18n: {
    locales: ["fr", "en"],
    defaultLocale: "fr",
  },
});
