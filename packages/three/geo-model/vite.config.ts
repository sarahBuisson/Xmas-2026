import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'GeoModel',
      formats: ['es'],
      fileName: () => 'index.js',
    },
    rollupOptions: {
      external: ['@electron-three-boiler/model-tableau', 'three'],
      output: {
        globals: {
          '@electron-three-boiler/model-tableau': 'ModelTableau',
          three: 'THREE',
        },
      },
    },
  },
})
