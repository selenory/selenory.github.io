"use strict";

/* SÉLÉNORY – cache hors connexion.
   Augmenter CACHE_NAME lors de chaque nouvelle version. */

const CACHE_NAME = "selenory-pwa-1.0.0-r2";
const INDEX = new URL("index.html", self.registration.scope).href;
const ASTRONOMY =
    "https://cdn.jsdelivr.net/npm/astronomy-engine@2.1.19/astronomy.browser.min.js";

const LOCAL_FILES = [
    "./index.html",
    "./style.css?v=6",
    "./script.js?v=9",
    "./pwa.js?v=1",
    "./observatoire.js?v=1",
    "./observatoire.css?v=1",
    "./agenda.js?v=1",
    "./agenda.css?v=1",
    "./release.js?v=1",
    "./release.css?v=1",
    "./saints.js?v=1",
    "./saints.css?v=1",
    "./manifest.webmanifest",
    "./icon-192.png",
    "./icon-512.png"
];

self.addEventListener("install", event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_NAME);
        await cache.addAll([
            ...LOCAL_FILES.map(path => new Request(
                new URL(path, self.registration.scope), {cache: "reload"}
            )),
            new Request(ASTRONOMY, {mode: "cors", cache: "reload"})
        ]);
    })());
});

self.addEventListener("activate", event => {
    event.waitUntil((async () => {
        const names = await caches.keys();
        await Promise.all(names
            .filter(name => name.startsWith("selenory-pwa-") && name !== CACHE_NAME)
            .map(name => caches.delete(name)));
        await self.clients.claim();
    })());
});

self.addEventListener("fetch", event => {
    const request = event.request;
    if (request.method !== "GET") return;

    const url = new URL(request.url);
    const sameOrigin = url.origin === self.location.origin;

    if (request.url === ASTRONOMY) {
        event.respondWith((async () => {
            const cache = await caches.open(CACHE_NAME);
            const saved = await cache.match(ASTRONOMY);
            if (saved) return saved;
            return fetch(request);
        })());
        return;
    }

    if (!sameOrigin) return;

    if (request.mode === "navigate") {
        event.respondWith((async () => {
            const cache = await caches.open(CACHE_NAME);
            try {
                const response = await fetch(request);
                if (response.ok &&
                    (url.pathname === "/" || url.pathname === "/index.html")) {
                    await cache.put(INDEX, response.clone());
                }
                return response;
            } catch {
                return (await cache.match(INDEX)) ||
                    new Response("SÉLÉNORY : première connexion nécessaire.", {
                        status: 503,
                        headers: {"Content-Type": "text/plain; charset=UTF-8"}
                    });
            }
        })());
        return;
    }

    const knownPaths = [
        "/style.css", "/script.js", "/pwa.js",
        "/observatoire.js", "/observatoire.css", "/agenda.js", "/agenda.css", "/release.js", "/release.css", "/saints.js", "/saints.css",
        "/manifest.webmanifest", "/icon-192.png", "/icon-512.png"
    ];
    if (!knownPaths.includes(url.pathname)) return;

    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        try {
            const response = await fetch(request);
            if (response.ok) await cache.put(request, response.clone());
            return response;
        } catch {
            return (await cache.match(request)) ||
                new Response("Ressource hors connexion indisponible.", {status: 503});
        }
    })());
});


// Activation immédiate uniquement lorsque l’utilisateur choisit d’appliquer la mise à jour.
self.addEventListener("message", event => {
    if (event.data && event.data.type === "SELENORY_ACTIVATE_UPDATE") {
        event.waitUntil(self.skipWaiting());
    }
});
