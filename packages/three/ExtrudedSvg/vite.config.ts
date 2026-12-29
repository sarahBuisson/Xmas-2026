import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    lib: {
      entry: resolve(import.meta.dirname, 'src/ExtrudedSvg.tsx'),
      formats: ['es'],
      fileName: () => 'ExtrudedSvg.js',
    },
    rollupOptions: {
      external: (id) => id === 'react' || id.startsWith('react/') ||
        id === '@react-three/fiber' || id === 'three' || id.startsWith('three/'),
    },
  },
})
