import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// BASE_PATH permite publicar em subpasta (ex.: GitHub Pages → /nr-12/)
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['logo-mr.png'],
      manifest: {
        name: 'Análise de Risco NR-12 – MR Engenharia',
        short_name: 'NR-12 MR',
        description: 'Apreciação de riscos de máquinas conforme a NR-12',
        lang: 'pt-BR',
        theme_color: '#053C66',
        background_color: '#F4F6F9',
        display: 'standalone',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,png,svg}'], maximumFileSizeToCacheInBytes: 5 * 1024 * 1024 },
    }),
  ],
  test: { environment: 'node' },
});
