import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  // Read .env so the dev port can be changed without editing package.json.
  // Useful when another project on the machine already holds port 3000.
  const env = loadEnv(mode, __dirname, '');
  const port = Number(env.VITE_DEV_PORT) || 3000;

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
        // The pages were authored against Next.js; these shims keep those imports working.
        'next/link': path.resolve(__dirname, 'src/components/NextLink.tsx'),
        'next/navigation': path.resolve(__dirname, 'src/components/NextNavigation.ts'),
      },
    },
    server: {
      port,
      // Fail loudly instead of silently moving to another port, which would
      // leave the backend's CORS allow-list pointing at the wrong origin.
      strictPort: true,
    },
    preview: {
      port,
      strictPort: true,
    },
    build: {
      // Split the heaviest dependencies out of the main bundle so the initial
      // page load is not blocked by the editor and animation libraries.
      rollupOptions: {
        output: {
          manualChunks: {
            animation: ['gsap', 'motion', 'lenis'],
            editor: ['@tiptap/react', '@tiptap/starter-kit'],
            table: ['@tanstack/react-table'],
          },
        },
      },
    },
  };
});
