import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The production bundle is served by the fabrica Go backend, which serves
// static assets under /static/ and renders index.html (which references
// /static/assets/...). Keep the dev server consistent with that layout.
export default defineConfig({
    plugins: [react()],
    base: '/static/',
    css: {
        preprocessorOptions: {
            scss: {
                // vanilla-framework 4 is still written with legacy @import
                // rules and a few global builtins; silence the upcoming
                // Dart Sass 3.0 deprecations they trigger.
                silenceDeprecations: ['import', 'global-builtin', 'if-function'],
                // do not re-report deprecations from framework files
                quietDeps: true,
            },
        },
    },
    server: {
        port: 5173,
        proxy: {
            // forward API calls to the fabrica backend during development
            '/v1': 'http://localhost:8000',
        },
    },
    preview: {
        port: 4173,
    },
    build: {
        outDir: 'dist',
        emptyOutDir: true,
    },
});
