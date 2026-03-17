import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': decodeURIComponent(new URL('./src', import.meta.url).pathname),
      'zite-endpoints-sdk': decodeURIComponent(new URL('./src/mocks/zite-endpoints-sdk.ts', import.meta.url).pathname),
      'zite-integrations-backend-sdk': decodeURIComponent(new URL('./src/mocks/zite-integrations-backend-sdk.ts', import.meta.url).pathname),
    },
  },
});
