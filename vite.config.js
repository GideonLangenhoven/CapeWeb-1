import { defineConfig, transformWithEsbuild } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

const treatJsFilesAsJsx = {
    name: 'treat-js-files-as-jsx',
    async transform(code, id) {
        if (!/\/src\/.*\.js$/.test(id)) {
            return null;
        }

        return transformWithEsbuild(code, id, {
            loader: 'jsx',
            jsx: 'automatic',
        });
    },
};

export default defineConfig({
    plugins: [treatJsFilesAsJsx, react()],
    resolve: {
        alias: [
            {
                find: /^react$/,
                replacement: fileURLToPath(new URL('./node_modules/react/index.js', import.meta.url)),
            },
            {
                find: /^react-dom$/,
                replacement: fileURLToPath(new URL('./node_modules/react-dom/index.js', import.meta.url)),
            },
            {
                find: /^react-dom\/client$/,
                replacement: fileURLToPath(new URL('./node_modules/react-dom/client.js', import.meta.url)),
            },
            {
                find: /^react\/jsx-runtime$/,
                replacement: fileURLToPath(new URL('./node_modules/react/jsx-runtime.js', import.meta.url)),
            },
            {
                find: /^react\/jsx-dev-runtime$/,
                replacement: fileURLToPath(new URL('./node_modules/react/jsx-dev-runtime.js', import.meta.url)),
            },
        ],
        dedupe: ['react', 'react-dom', 'gsap'],
    },
    optimizeDeps: {
        force: true,
        include: [
            'react',
            'react-dom',
            'react/jsx-runtime',
            'react/jsx-dev-runtime',
            'gsap',
            'gsap/ScrollTrigger',
            'gsap/CustomEase',
            'gsap/Draggable',
            'gsap/Flip'
        ],
    },
    server: {
        host: '127.0.0.1',
        port: 3000,
        strictPort: true,
        hmr: {
            host: '127.0.0.1',
            port: 3000,
            clientPort: 3000,
            protocol: 'ws',
        },
        open: true,
    },
    build: {
        outDir: 'build',
        chunkSizeWarningLimit: 700,
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (!id.includes('node_modules')) {
                        const m = id.match(/CapeWebPillar(\d+)/);
                        if (m) {
                            const n = parseInt(m[1], 10);
                            if (n <= 5) return 'pillars-1-5';
                            if (n <= 10) return 'pillars-6-10';
                            if (n <= 15) return 'pillars-11-15';
                            return 'pillars-16-19';
                        }
                        return undefined;
                    }
                    if (id.includes('gsap')) return 'vendor-gsap';
                    if (id.includes('locomotive-scroll')) return 'vendor-locomotive';
                    if (id.includes('framer-motion')) return 'vendor-framer';
                    if (id.includes('swiper')) return 'vendor-swiper';
                    if (id.includes('threejs-components') || id.includes('three')) return 'vendor-three';
                    if (id.includes('shopify')) return 'vendor-shopify';
                    if (id.includes('react-router')) return 'vendor-router';
                    if (id.includes('react-dom') || id.includes('react/jsx')) return 'vendor-react';
                    return undefined;
                }
            }
        }
    },
});
