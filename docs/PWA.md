# Progressive Web App (PWA) Documentation

## 1. Overview

Financial OS is designed to support Progressive Web App (PWA) capabilities.

A Progressive Web App combines web technologies with selected native-app-like capabilities, allowing users to install and access an application through supported browsers.

The PWA implementation aims to provide:

- Installability.
- Offline access to previously cached application resources.
- Persistent local financial data.
- Application icons and metadata.
- Service worker support.
- Improved application loading.
- A consistent experience across supported devices.

Financial OS uses a local-first architecture, with IndexedDB providing persistent storage for financial records.

PWA functionality complements this architecture by improving application availability and accessibility.

## 2. PWA Architecture

The PWA architecture consists of four major components:

1. Web application.
2. Web app manifest.
3. Service worker.
4. IndexedDB.

### Architecture flow

```text
User
 |
 v
Browser / Installed PWA
 |
 +----------------------+
 |                      |
 v                      v
Next.js Application   Service Worker
 |                      |
 v                      v
React Components      Cache Storage
 |                      |
 v                      |
Dexie.js                |
 |                      |
 v                      |
IndexedDB               |
 |                      |
 +----------+-----------+
            |
            v
       Offline Access
```

The service worker handles supported caching and offline behaviour.

IndexedDB stores the application's financial records independently of the service worker's cache.

## 3. Technology

| Technology         | Responsibility                              |
| ------------------ | ------------------------------------------- |
| Next.js            | Application framework                       |
| Web App Manifest   | Installation metadata                       |
| Service Worker API | Background request interception and caching |
| Cache Storage API  | Cached application resources                |
| IndexedDB          | Persistent financial records                |
| Dexie.js           | IndexedDB abstraction                       |
| HTTPS              | Secure production delivery                  |

## 4. Web App Manifest

The manifest provides metadata that allows supported browsers to recognize and install Financial OS.

In Next.js App Router, the manifest can be defined at:

```text
src/app/manifest.ts
```

### Example manifest

```ts
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Financial OS",
    short_name: "Financial OS",
    description: "Personal finance management dashboard",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#6424a7",
    orientation: "portrait",
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icons/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
```

The icon paths must match actual files in the public directory.

### Manifest fields

| Field              | Purpose                            |
| ------------------ | ---------------------------------- |
| `name`             | Full application name              |
| `short_name`       | Short installation name            |
| `description`      | Application description            |
| `start_url`        | Initial application route          |
| `display`          | Installed application display mode |
| `background_color` | Launch background colour           |
| `theme_color`      | Browser theme colour               |
| `orientation`      | Preferred screen orientation       |
| `icons`            | Application icon definitions       |

## 5. Application Icons

PWA icons are used in installation interfaces, launchers, and supported operating-system surfaces.

Recommended icon sizes include:

- 192 × 192 pixels.
- 512 × 512 pixels.

A maskable icon should also be provided where possible.

### Recommended structure

```text
public/
└── icons/
    ├── icon-192x192.png
    ├── icon-512x512.png
    └── icon-maskable-512x512.png
```

### Icon requirements

- Use valid PNG image files.
- Ensure the image dimensions match their manifest declarations.
- Keep important visual elements inside the maskable safe area.
- Use consistent application branding.
- Avoid transparent backgrounds where an operating-system surface requires a solid background.

The favicon and PWA icons serve related but different purposes.

A valid favicon should be provided separately when required by the application.

## 6. Service Worker

The service worker is responsible for supported offline and caching behaviour.

The current service worker is located at:

```text
public/sw.js
```

It can intercept supported network requests and respond using cached resources when appropriate.

### Main responsibilities

- Cache selected static resources.
- Support offline fallback behaviour.
- Manage cache versions.
- Remove outdated caches.
- Improve repeat loading.
- Provide a foundation for offline application access.

A service worker does not automatically make every route or feature available offline.

## 7. Service Worker Registration

The application uses a client-side component to register the service worker.

Recommended location:

```text
src/components/pwa/ServiceWorkerRegistration.tsx
```

### Example registration component

```tsx
"use client";

import { useEffect } from "react";

export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) {
      return;
    }

    if (process.env.NODE_ENV !== "production") {
      return;
    }

    navigator.serviceWorker.register("/sw.js").catch((error: unknown) => {
      console.error("Service worker registration failed:", error);
    });
  }, []);

  return null;
}
```

This is an illustrative registration pattern. The component should match the application's actual registration and update strategy.

### Registration requirements

- Register only in a browser environment.
- Avoid accessing browser APIs during server rendering.
- Handle registration errors.
- Avoid unnecessary repeated registrations.
- Verify that the service worker is served from the expected origin and scope.

The registration component should be included in the appropriate application layout.

## 8. Cache Storage

The service worker uses the browser Cache Storage API to retain selected resources.

A cache name should include an application-specific version.

Example:

```js
const CACHE_NAME = "financial-os-v2";
```

The version should be changed when the cache strategy or cached application resources require an update.

### Cache categories

The application may use separate caches for:

- Application shell.
- Static assets.
- Images and icons.
- Offline fallback resources.

Separate caches make cache lifecycle management easier.

### Important distinction

Cache Storage is not the authoritative financial database.

Financial records belong in IndexedDB.

The application should not rely on service worker caches as the only location for financial information.

## 9. Caching Strategy

Different resource types require different caching strategies.

### 9.1 Cache First

The service worker checks the cache before requesting the network.

Useful for:

- Application icons.
- Versioned static assets.
- Stable images.
- Other resources that change infrequently.

### 9.2 Network First

The service worker attempts to retrieve the latest resource from the network.

If the request fails, it may fall back to a cached response.

Useful for:

- Resources that should remain relatively fresh.
- Selected non-sensitive application resources.

### 9.3 Stale While Revalidate

The service worker returns a cached resource immediately while attempting to retrieve an updated version.

Useful for:

- Selected static resources.
- Non-sensitive content where a slightly stale response is acceptable.

### 9.4 Network Only

The request always goes to the network.

Useful for:

- External services.
- Operations requiring current server responses.
- Sensitive future API requests that should not be cached.

### Strategy overview

| Resource                          | Suggested strategy     |
| --------------------------------- | ---------------------- |
| Application icons                 | Cache First            |
| Versioned static assets           | Cache First            |
| Offline fallback page             | Cache First            |
| Selected public resources         | Stale While Revalidate |
| Sensitive financial API responses | Network Only           |
| Banking-provider requests         | Network Only           |

The actual service worker should implement only the strategies required by the application's features.

## 10. Offline Fallback

Financial OS includes an offline fallback page:

```text
public/offline.html
```

The page provides a user-friendly response when a supported navigation request cannot be fulfilled because the network is unavailable and no suitable cached page exists.

### Offline fallback requirements

- Explain that the application is offline.
- Avoid displaying misleading financial information.
- Provide a way to retry.
- Keep the page lightweight.
- Cache the fallback page during service worker installation.

The offline page is a fallback experience, not a replacement for the full application.

## 11. Offline Data Access

Financial OS stores financial records in IndexedDB.

This allows the application to access previously stored records without depending on a remote database.

### Offline capabilities

Subject to the current service worker cache and browser behaviour, users should be able to:

- Open the application.
- Read locally stored transactions.
- Add transactions.
- Update budgets.
- Manage goals.
- View locally calculated summaries.

### Offline limitations

- Uncached application resources may be unavailable.
- External services require network connectivity.
- Banking synchronization is not implemented.
- Cloud synchronization is not implemented.
- Data is not automatically shared across devices.

The application must distinguish between a successful local database operation and a failed external network operation.

## 12. PWA Installation

Users may be able to install Financial OS through a supported browser.

The exact installation experience depends on the browser and operating system.

### Installation requirements

- Valid web app manifest.
- Appropriate application icons.
- Secure context, normally HTTPS.
- Service worker support where required by the browser.
- No blocking manifest or service worker errors.

### Installation behaviour

When installed, the application may open in standalone display mode.

The installed application still uses browser-managed storage and web technologies.

Installing Financial OS does not automatically create a cloud account or synchronize financial data.

## 13. Application Updates

Service workers have an independent update lifecycle.

When a new service worker is deployed, the browser may download and install it in the background.

The new worker may wait before activating if an older worker still controls open application pages.

### Update considerations

- Use versioned cache names.
- Remove obsolete caches.
- Avoid deleting resources still needed by active pages.
- Test updates with existing application data.
- Provide an update notification when appropriate.
- Avoid unexpectedly interrupting active financial operations.

### Cache cleanup example

```js
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((cacheName) => !cacheName.startsWith("financial-os-v2"))
          .map((cacheName) => caches.delete(cacheName)),
      );
    }),
  );
});
```

This example assumes the application's current cache naming convention. If multiple cache categories are used, the cleanup logic should preserve all current cache names rather than deleting valid caches.

## 14. Service Worker Lifecycle

A service worker generally follows these stages:

1. Registration.
2. Installation.
3. Waiting.
4. Activation.
5. Request interception.
6. Update and replacement.

### Installation

The browser downloads the service worker and runs its installation event.

Selected resources may be cached at this stage.

### Waiting

A newly installed worker may wait while an older worker still controls existing pages.

### Activation

The new worker becomes active and can manage supported requests.

### Fetch handling

The active worker may intercept network requests and apply the configured caching strategy.

## 15. IndexedDB and Service Worker Separation

Financial OS uses two separate browser storage mechanisms.

| Storage       | Responsibility                           |
| ------------- | ---------------------------------------- |
| IndexedDB     | Financial records                        |
| Cache Storage | Application resources and offline assets |

This separation is important.

The service worker should not become the authoritative source of transactions, budgets, goals, or financial settings.

Dexie.js remains responsible for application database operations.

## 16. PWA Security

PWA functionality introduces additional security considerations.

### Requirements

- Serve production application resources over HTTPS.
- Keep service worker scope restricted.
- Cache only necessary resources.
- Avoid caching sensitive financial responses.
- Remove obsolete caches safely.
- Validate data independently of cached application resources.
- Review service worker code when application routes change.

A compromised service worker can affect application requests within its scope.

Service worker changes should therefore be reviewed and tested carefully.

## 17. Browser Storage Limitations

IndexedDB and Cache Storage are controlled by the browser.

Their availability depends on browser storage policies, device resources, and operating-system behaviour.

Potential issues include:

- Storage quota limits.
- Browser data clearing.
- Private browsing restrictions.
- Storage eviction.
- Device migration.
- Browser-specific behaviour.

The application should not promise permanent data retention.

Important financial records should eventually have a reliable export and backup mechanism.

## 18. Testing PWA Functionality

PWA functionality should be tested in both development and production environments.

### Manifest tests

- Verify that the manifest loads.
- Confirm that all icon paths exist.
- Check declared image dimensions.
- Verify application metadata.
- Test standalone display behaviour where supported.

### Service worker tests

- Verify successful registration.
- Confirm installation and activation.
- Inspect cached resources.
- Test cache cleanup.
- Test service worker updates.
- Check request interception.

### Offline tests

- Open the application while online.
- Allow required resources to load.
- Disable network connectivity.
- Reload the application.
- Verify offline fallback behaviour.
- Test access to locally stored financial records.
- Confirm that failed external operations are reported correctly.

### Data integrity tests

- Create transactions while offline.
- Update a budget while offline.
- Update goal progress while offline.
- Reload the application.
- Verify that records remain available.

### Browser compatibility

Test supported browsers on:

- Desktop.
- Android.
- iOS where applicable.

PWA capabilities and installation experiences vary across browsers and operating systems.

## 19. Deployment Requirements

Production deployment should provide:

- HTTPS.
- Correct manifest routing.
- Public service worker access.
- Correct icon paths.
- Appropriate cache headers.
- Valid offline fallback resources.

The service worker should be served from the intended application origin.

When deploying updates, verify that old cached resources do not prevent users from receiving the latest application version.

## 20. Current Limitations

The PWA architecture has the following limitations:

- Offline access depends on which resources have been cached.
- Browser storage may be cleared.
- There is no automatic cloud backup.
- There is no multi-device synchronization.
- Banking integration is not implemented.
- External services are unavailable without connectivity.
- Installation support varies by browser and operating system.

PWA support should not be presented as equivalent to a fully native application.

## 21. Future Improvements

Potential enhancements include:

- Improved update notifications.
- More comprehensive offline navigation.
- Better cache observability.
- Storage usage monitoring.
- User-controlled data backup.
- Improved offline error handling.
- Optional background synchronization for suitable future services.
- More extensive automated PWA testing.

Background synchronization must not be assumed to work consistently across every browser.

## 22. PWA Development Checklist

### Configuration

- [ ] Define the application manifest.
- [ ] Provide valid application icons.
- [ ] Configure the service worker.
- [ ] Implement client-side registration.
- [ ] Create the offline fallback page.
- [ ] Define cache naming and versioning.

### Functionality

- [ ] Verify application installation.
- [ ] Verify offline navigation.
- [ ] Verify IndexedDB access offline.
- [ ] Test cache updates.
- [ ] Test cache cleanup.
- [ ] Test service worker lifecycle.

### Security and reliability

- [ ] Use HTTPS in production.
- [ ] Avoid caching sensitive responses.
- [ ] Keep service worker scope appropriate.
- [ ] Test application upgrades.
- [ ] Review storage limitations.
- [ ] Provide a backup strategy for financial records.

## 23. Conclusion

PWA functionality makes Financial OS more accessible by supporting installation and selected offline capabilities.

Combined with IndexedDB, it provides a foundation for a local-first financial application that can continue to operate when an internet connection is unavailable.

The implementation should prioritize reliable data access, careful caching, secure service worker behaviour, and predictable application updates.
