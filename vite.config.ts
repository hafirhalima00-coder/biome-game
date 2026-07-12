import { defineConfig } from 'vite';
import { devvit } from '@devvit/start/vite';
import path from 'path';

export default defineConfig({
  plugins: [devvit()],
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, './src/shared'),
    },
  },
  build: {
    outDir: 'dist/client',
    emptyOutDir: true,
  },
});
