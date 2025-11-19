// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
// Config file excluded from type-aware parsing; project references disabled.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// Conditional config so dev (serve) uses preserveSymlinks, while build/preview do not (avoids duplicate React in preview)
export default defineConfig(({ command, isPreview }) => {
  const isDev = command === 'serve' && !isPreview;
  return {
    plugins: [react()],
    resolve: {
      preserveSymlinks: isDev,
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  };
});
