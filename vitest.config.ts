import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    coverage: { provider: 'v8', include: ['components/Gallery.tsx', 'components/ImageCard.tsx', 'components/ImageForm.tsx', 'lib/catalog.ts', 'lib/store.ts', 'lib/schema.ts'], reporter: ['text', 'html'] },
  },
});
