import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  assetsInclude: ['**/*.glb', '**/*.gltf'],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/examples/')) return 'three-loaders';
          if (id.includes('/node_modules/three/')) return 'three';
          if (id.includes('/node_modules/postprocessing/')) return 'postprocessing';
          if (/\/node_modules\/(gsap|lenis|lil-gui)\//.test(id)) return 'motion-ui';
          return undefined;
        },
      },
    },
  },
});
