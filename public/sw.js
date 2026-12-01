const CACHE_NAME = "financial-os-v4";
const OFFLINE_URL = "/offline.html";

const APP_SHELL = [
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-192.png",
  "/icons/icon-maskable-512.png",
];

const APP_ROUTES = ["/", "/transactions", "/budget", "/goals", "/settings"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(APP_SHELL);

      // Cache the application routes while online.
      await Promise.all(
        APP_ROUTES.map(async (route) => {
          try {
            const response = await fetch(route, {
              credentials: "same-origin",
            });

            if (response.ok) {
              await cache.put(route, response);
            }
          } catch {
            // A route failing to cache should not prevent
            // the service worker from installing.
          }
        }),
      );
    }),
  );

  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) => key.startsWith("financial-os-") && key !== CACHE_NAME,
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Only handle same-origin GET requests.
  if (request.method !== "GET" || url.origin !== self.location.origin) {
    return;
  }

  /*
   * Navigation requests:
   *
   * Online:
   *   Network first, then update the cached route.
   *
   * Offline:
   *   Return the cached route.
   *   If it isn't cached, return offline.html.
   */
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          if (response.ok) {
            const cache = await caches.open(CACHE_NAME);

            await cache.put(request, response.clone());
          }

          return response;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);

          const cachedRoute = await cache.match(request);

          if (cachedRoute) {
            return cachedRoute;
          }

          return cache.match(OFFLINE_URL);
        }),
    );

    return;
  }

  /*
   * Next.js static assets:
   *
   * These files are hashed/immutable in production, so
   * cache-first is appropriate.
   */
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(request).then(async (cached) => {
        if (cached) {
          return cached;
        }

        try {
          const response = await fetch(request);

          if (response.ok) {
            const cache = await caches.open(CACHE_NAME);

            await cache.put(request, response.clone());
          }

          return response;
        } catch {
          return Response.error();
        }
      }),
    );

    return;
  }

  if (url.pathname === "/manifest.webmanifest") {
    event.respondWith(
      caches.match(request).then(async (cached) => {
        if (cached) return cached;

        try {
          const response = await fetch(request);

          if (response.ok) {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(request, response.clone());
          }

          return response;
        } catch {
          return Response.error();
        }
      }),
    );

    return;
  }

  /*
   * Icons and other public static assets.
   */
  if (url.pathname.startsWith("/icons/")) {
    event.respondWith(
      caches.match(request).then(async (cached) => {
        if (cached) {
          return cached;
        }

        try {
          const response = await fetch(request);

          if (response.ok) {
            const cache = await caches.open(CACHE_NAME);

            await cache.put(request, response.clone());
          }

          return response;
        } catch {
          return Response.error();
        }
      }),
    );
  }
});

// const CACHE_NAME = "financial-os-v3";
// const OFFLINE_URL = "/offline.html";

// const APP_ASSETS = [
//   OFFLINE_URL,
//   "/icons/icon-192.png",
//   "/icons/icon-512.png",
//   "/icons/icon-maskable-192.png",
//   "/icons/icon-maskable-512.png",
// ];

// const STATIC_ASSETS = ["/_next/static/", "/icons/"];

// self.addEventListener("install", (event) => {
//   event.waitUntil(
//     caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_ASSETS)),
//   );

//   self.skipWaiting();
// });

// self.addEventListener("activate", (event) => {
//   event.waitUntil(
//     caches
//       .keys()
//       .then((keys) =>
//         Promise.all(
//           keys
//             .filter((key) => key !== CACHE_NAME)
//             .map((key) => caches.delete(key)),
//         ),
//       ),
//   );

//   self.clients.claim();
// });

// self.addEventListener("fetch", (event) => {
//   const request = event.request;
//   const url = new URL(request.url);

//   if (request.method !== "GET" || url.origin !== self.location.origin) {
//     return;
//   }

//   // Navigation requests: Network first, then cached page,
//   // then the offline fallback.
//   if (request.mode === "navigate") {
//     event.respondWith(
//       fetch(request)
//         .then(async (response) => {
//           if (response.ok) {
//             const cache = await caches.open(CACHE_NAME);

//             await cache.put(request, response.clone());
//           }

//           return response;
//         })
//         .catch(async () => {
//           const cachedPage = await caches.match(request);

//           if (cachedPage) {
//             return cachedPage;
//           }

//           return (await caches.match(OFFLINE_URL)) || Response.error();
//         }),
//     );

//     return;
//   }

//   // Next.js static assets and application icons:
//   // Cache first, then network.
//   if (STATIC_ASSETS.some((path) => url.pathname.startsWith(path))) {
//     event.respondWith(
//       caches.match(request).then(async (cached) => {
//         if (cached) {
//           return cached;
//         }

//         const response = await fetch(request);

//         if (response.ok) {
//           const cache = await caches.open(CACHE_NAME);

//           await cache.put(request, response.clone());
//         }

//         return response;
//       }),
//     );
//   }
// });

// const CACHE_NAME = "financial-os-v3";
// const OFFLINE_URL = "/offline.html";
// const APP_ASSETS = [
//   OFFLINE_URL,
//   "/icons/icon-192.png",
//   "/icons/icon-512.png",
//   "/icons/icon-maskable-192.png",
//   "/icons/icon-maskable-512.png",
// ];

// self.addEventListener("install", (event) => {
//   event.waitUntil(
//     caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_ASSETS)),
//   );

//   self.skipWaiting();
// });

// self.addEventListener("activate", (event) => {
//   event.waitUntil(
//     caches
//       .keys()
//       .then((keys) =>
//         Promise.all(
//           keys
//             .filter((key) => key !== CACHE_NAME)
//             .map((key) => caches.delete(key)),
//         ),
//       ),
//   );

//   self.clients.claim();
// });

// self.addEventListener("fetch", (event) => {
//   const request = event.request;
//   const url = new URL(request.url);

//   if (request.method !== "GET" || url.origin !== self.location.origin) {
//     return;
//   }

//   if (request.mode === "navigate") {
//     event.respondWith(
//       fetch(request)
//         .then((response) => {
//           if (response.ok) {
//             const copy = response.clone();

//             caches.open(CACHE_NAME).then((cache) => {
//               cache.put(request, copy);
//             });
//           }

//           return response;
//         })
//         .catch(async () => {
//           return (
//             (await caches.match(request)) || (await caches.match(OFFLINE_URL))
//           );
//         }),
//     );

//     return;
//   }

//   if (
//     url.pathname.startsWith("/_next/static/") ||
//     url.pathname.startsWith("/icons/")
//   ) {
//     event.respondWith(
//       caches.match(request).then(
//         (cached) =>
//           cached ||
//           fetch(request).then((response) => {
//             if (response.ok) {
//               const copy = response.clone();

//               caches.open(CACHE_NAME).then((cache) => {
//                 cache.put(request, copy);
//               });
//             }

//             return response;
//           }),
//       ),
//     );
//   }
// });
