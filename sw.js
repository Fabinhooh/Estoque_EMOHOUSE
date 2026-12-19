// Estoque EMOHOUSE — service worker (exceção aprovada pelo Fábio em 2026-12-18)
// O app continua single-file (index.html); este arquivo é só a casca offline/PWA.
//
// Estratégia:
// - Navegações (abrir o app): network-first -> online sempre pega a versão nova;
//   offline, cai para o index.html em cache.
// - CDNs (Tailwind, FontAwesome, jsPDF): cache-first com preenchimento em runtime,
//   e pré-cache na instalação para o primeiro uso offline já abrir completo.
// - Arquivos próprios (manifest, ícones): stale-while-revalidate.
// - Caches antigos são apagados no activate. Para forçar atualização geral,
//   basta incrementar VERSION abaixo num próximo deploy.
const VERSION = "v5.3";
const SHELL_CACHE = 'emohouse-shell-' + VERSION;
const RUNTIME_CACHE = 'emohouse-runtime-' + VERSION;
const CURRENT_CACHES = [SHELL_CACHE, RUNTIME_CACHE];

const SHELL_URLS = [
    './',
    './index.html',
    './manifest.webmanifest',
    './icon-192.svg',
    './icon-512.svg',
    './icon-maskable.svg'
];

const CDN_URLS = [
    'https://cdn.tailwindcss.com',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/webfonts/fa-solid-900.woff2',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/webfonts/fa-regular-400.woff2',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/webfonts/fa-brands-400.woff2',
    'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.28/jspdf.plugin.autotable.min.js'
];

const CDN_HOSTS = ['cdn.tailwindcss.com', 'cdnjs.cloudflare.com'];

self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
        const shell = await caches.open(SHELL_CACHE);
        // Individual e tolerante a falha: um ícone fora do ar não pode
        // impedir a instalação do offline inteiro.
        await Promise.allSettled(SHELL_URLS.map((url) => shell.add(url)));
        const runtime = await caches.open(RUNTIME_CACHE);
        await Promise.allSettled(CDN_URLS.map((url) =>
            runtime.add(new Request(url, { mode: 'no-cors' }))
        ));
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const names = await caches.keys();
        await Promise.all(names
            .filter((name) => name.startsWith('emohouse-') && !CURRENT_CACHES.includes(name))
            .map((name) => caches.delete(name)));
        await self.clients.claim();
    })());
});

// Permite à página pedir ativação imediata de uma versão nova.
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET') return;

    const url = new URL(request.url);

    // Supabase (login/sincronização): sempre rede, nunca cache.
    if (url.hostname.endsWith('.supabase.co')) return;

    // Abrir o app: rede primeiro (versão nova online), cache como reserva offline.
    if (request.mode === 'navigate') {
        event.respondWith((async () => {
            try {
                const response = await fetch(request);
                const cache = await caches.open(SHELL_CACHE);
                cache.put('./index.html', response.clone());
                return response;
            } catch (err) {
                const cached = await caches.match('./index.html', { ignoreSearch: true })
                    || await caches.match('./', { ignoreSearch: true });
                if (cached) return cached;
                throw err;
            }
        })());
        return;
    }

    // CDNs: cache-first (são versionadas/estáveis), preenchendo em runtime.
    if (CDN_HOSTS.includes(url.hostname)) {
        event.respondWith((async () => {
            const cached = await caches.match(request, { ignoreSearch: true });
            if (cached) return cached;
            const response = await fetch(request);
            if (response && (response.ok || response.type === 'opaque')) {
                const cache = await caches.open(RUNTIME_CACHE);
                cache.put(request, response.clone());
            }
            return response;
        })());
        return;
    }

    // Arquivos próprios (manifest, ícones): responde do cache e atualiza atrás.
    if (url.origin === self.location.origin) {
        event.respondWith((async () => {
            const cache = await caches.open(SHELL_CACHE);
            const cached = await cache.match(request, { ignoreSearch: true });
            const network = fetch(request).then((response) => {
                if (response && response.ok) cache.put(request, response.clone());
                return response;
            }).catch(() => cached);
            return cached || network;
        })());
        return;
    }

    // Qualquer outra origem: rede, com cache como último recurso.
    event.respondWith(fetch(request).catch(() => caches.match(request)));
});
