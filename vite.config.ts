
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

const base = "/houvast/";

export default defineConfig({
  base,

  plugins: [
    react(),

    VitePWA({
      registerType: "prompt",
      strategies: "generateSW",
      injectRegister: "auto",

      includeAssets: [
        "houvast-icon.svg",
        "favicon.ico",
        "apple-touch-icon-180x180.png",
      ],

      manifest: {
        id: base,
        name: "Houvast — Mijn signaleringsplan",
        short_name: "Houvast",

        description:
          "Mijn persoonlijke signaleringsplan en toolbox.",

        lang: "nl-BE",

        theme_color: "#153f43",
        background_color: "#f6f7f2",

        display: "standalone",
        orientation: "any",

        start_url: base,
        scope: base,

        icons: [
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "maskable-icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },

      workbox: {
        globPatterns: [
          "**/*.{js,css,html,ico,png,svg,jpg,jpeg,webp,woff,woff2}",
        ],

        maximumFileSizeToCacheInBytes:
          5 * 1024 * 1024,

        cleanupOutdatedCaches: true,
        navigateFallback: "index.html",
      },
    }),
  ],
});
