// ==========================================================
// sw.js (DEBE estar en la RAÍZ del proyecto)
// ==========================================================
const CACHE_NAME = 'pwa-original-v1';
const API_URL_MATCH = 'http://localhost:3000/productos'; 

const urlsToCache = [
    '/',
    '/index.html',
    '/css/styles.css',
    '/js/app.js',
    '/manifest.json',
    '/images/icon-192x192.png',
    '/images/icon-512x512.png'
];

self.addEventListener('install', event => {
    console.log('SW: Evento Install - Cacheando App Shell');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                // Maneja errores individuales en la caché para evitar que todo falle.
                return Promise.all(
                    urlsToCache.map(url => {
                        return cache.add(url).catch(e => {
                            console.warn(`SW: Falló al cachear URL: ${url}`, e);
                        });
                    })
                );
            })
    );
});

self.addEventListener('activate', event => {
    console.log('SW: Evento Activate - Limpiando y tomando control');
    const cacheWhitelist = [CACHE_NAME];
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
        .then(() => self.clients.claim()) 
    );
});

self.addEventListener('fetch', event => {
    const requestUrl = new URL(event.request.url);

    if (event.request.method !== 'GET') {
        return;
    }

    // 🎯 ESTRATEGIA: Manejo de la Navegación (Index)
    if (event.request.mode === 'navigate') {
        event.respondWith(
            caches.match('/index.html')
                .then(response => {
                    return response || fetch(event.request); 
                })
        );
        return; 
    }
    
    // -----------------------------------------------------------
    // 🐛 CORRECCIÓN APLICADA AQUÍ: usar .href
    // -----------------------------------------------------------
    // ESTRATEGIA PARA LA API (Cache Falling Back to Network)
    if (requestUrl.href.includes(API_URL_MATCH)) { 
        event.respondWith(
            caches.match(event.request).then(response => {
                if (response) {
                    console.log('SW: API servida desde caché');
                    return response;
                }
                
                return fetch(event.request).then(networkResponse => {
                    return caches.open(CACHE_NAME).then(cache => {
                        if (networkResponse.status === 200) {
                             cache.put(event.request, networkResponse.clone());
                        }
                        return networkResponse;
                    });
                }).catch(() => {
                    // Fallback JSON vacío para evitar fallos en app.js
                    return new Response(JSON.stringify([]), {
                        headers: { 'Content-Type': 'application/json' }
                    });
                });
            })
        );
        return;
    }

    // ESTRATEGIA PARA OTROS RECURSOS (CSS, JS, Imágenes)
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // Cache First
                return response || fetch(event.request);
            })
    );
});