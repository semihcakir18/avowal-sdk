import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';

export default defineConfig({
  build: {
    lib: {
      
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'AvowalSDK', 
      fileName: (format) => `avowal-sdk.${format}.js`,
    },
    rollupOptions: {
      external: [], 
      output: {
        globals: {},
      },
    },
  },
  plugins: [
    dts({ insertTypesEntry: true }), 
  ],
  worker: {
    format: 'es', 
  }
});