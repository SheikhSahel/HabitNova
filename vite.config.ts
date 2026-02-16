import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';

const shouldAnalyze = process.env.ANALYZE === 'true';

const plugins = [
  react({
    babel: {
      plugins: [['babel-plugin-react-compiler']],
    },
  }),
];

if (shouldAnalyze) {
  plugins.push(
    visualizer({
      filename: 'dist/bundle-report.html',
      gzipSize: true,
      brotliSize: true,
      open: true,
    }),
  );
}

// https://vite.dev/config/
export default defineConfig({
  plugins,
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version || '0.0.0'),
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks
          'vendor-react': ['react', 'react-dom'],
          'vendor-framer': ['framer-motion'],
          'vendor-recharts': ['recharts'],
          'vendor-lucide': ['lucide-react'],

          // Feature chunks
          'chunk-dashboard': ['./src/pages/Dashboard.tsx'],
          'chunk-analytics': ['./src/pages/Analytics.tsx'],
          'chunk-achievements': ['./src/pages/Achievements.tsx'],
          'chunk-gamification': ['./src/components/Leaderboard.tsx', './src/components/Challenges.tsx'],
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
});

