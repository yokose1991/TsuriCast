import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import { bunny } from 'laravel-vite-plugin/fonts';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.js'],
            refresh: true,
            fonts: [
                bunny('Instrument Sans', {
                    weights: [400, 500, 600],
                }),
            ],
        }),
        tailwindcss(),
    ],
    server: {
        // Docker の node コンテナ内で動かすとき（compose.yaml が VITE_DOCKER=1 を渡す）は、
        // コンテナ外から届くよう全インターフェースで待ち受け、ブラウザには localhost を案内する
        ...(process.env.VITE_DOCKER === '1' && {
            host: '0.0.0.0',
            port: Number(process.env.VITE_PORT ?? 5174),
            strictPort: true,
            hmr: { host: 'localhost' },
        }),
        watch: {
            ignored: ['**/storage/framework/views/**'],
        },
    },
});
