import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      'zite-endpoints-sdk': path.resolve(__dirname, './src/mocks/zite-endpoints-sdk.ts'),
      'zite-integrations-backend-sdk': path.resolve(__dirname, './src/mocks/zite-integrations-backend-sdk.ts'),
    },
  },
});
