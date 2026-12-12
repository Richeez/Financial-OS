import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";

import { describe, expect, it, vi } from "vitest";

const serviceWorkerSource = readFileSync(
  resolve(process.cwd(), "public/sw.js"),
  "utf8",
);

const CACHE_NAME = "financial-os-v2";

class MockResponse {
  constructor(
    public body = "response",
    public ok = true,
    public status = 200,
  ) {}

  clone() {
    return new MockResponse(this.body, this.ok, this.status);
  }

  static error() {
    return new MockResponse("", false, 0);
  }
}

function getCacheKey(request: string | { url: string }) {
  const url = typeof request === "string" ? request : request.url;
  return new URL(url, "https://financial-os.test").pathname;
}

function createServiceWorker() {
  const listeners = new Map<string, (event: Record<string, unknown>) => void>();

  const fetchMock = vi.fn(
    async (_input: string | { url: string }) =>
      new MockResponse("network response"),
  );

  const cacheStorage = new Map<string, Map<string, MockResponse>>();

  const cacheObjects = new Map<
    string,
    {
      addAll: (urls: string[]) => Promise<void>;
      put: (
        request: string | { url: string },
        response: MockResponse,
      ) => Promise<void>;
      match: (
        request: string | { url: string },
      ) => Promise<MockResponse | undefined>;
    }
  >();

  const createCache = (name: string) => {
    const existingCache = cacheObjects.get(name);

    if (existingCache) {
      return existingCache;
    }

    const entries = cacheStorage.get(name) ?? new Map<string, MockResponse>();
    cacheStorage.set(name, entries);

    const cache = {
      addAll: async (urls: string[]) => {
        for (const url of urls) {
          const response = await fetchMock(url);

          if (!response.ok) {
            throw new Error(`Unable to cache ${url}`);
          }

          entries.set(getCacheKey(url), response.clone());
        }
      },

      put: async (
        request: string | { url: string },
        response: MockResponse,
      ) => {
        entries.set(getCacheKey(request), response);
      },

      match: async (request: string | { url: string }) =>
        entries.get(getCacheKey(request)),
    };

    cacheObjects.set(name, cache);

    return cache;
  };

  const caches = {
    open: vi.fn(async (name: string) => createCache(name)),

    keys: vi.fn(async () => [...cacheStorage.keys()]),

    delete: vi.fn(async (name: string) => {
      cacheObjects.delete(name);
      return cacheStorage.delete(name);
    }),

    match: vi.fn(async (request: string | { url: string }) => {
      for (const cache of cacheObjects.values()) {
        const response = await cache.match(request);

        if (response) return response;
      }

      return undefined;
    }),
  };

  const self = {
    location: {
      origin: "https://financial-os.test",
    },

    addEventListener: vi.fn(
      (
        eventName: string,
        callback: (event: Record<string, unknown>) => void,
      ) => {
        listeners.set(eventName, callback);
      },
    ),

    skipWaiting: vi.fn(),

    clients: {
      claim: vi.fn(),
    },
  };

  runInNewContext(serviceWorkerSource, {
    self,
    caches,
    fetch: fetchMock,
    URL,
    Promise,
    Response: MockResponse,
  });

  return {
    listeners,
    fetchMock,
    caches,
    cacheStorage,
    self,
  };
}

function createEvent(request?: {
  url: string;
  method?: string;
  mode?: string;
}) {
  let waitUntilPromise: Promise<unknown> | undefined;
  let responsePromise: Promise<unknown> | undefined;

  return {
    request,

    waitUntil(promise: Promise<unknown>) {
      waitUntilPromise = promise;
    },

    respondWith(promise: Promise<unknown>) {
      responsePromise = promise;
    },

    get waitUntilPromise() {
      return waitUntilPromise;
    },

    get responsePromise() {
      return responsePromise;
    },
  };
}

describe("Service worker", () => {
  it("registers install, activate and fetch event listeners", () => {
    const { listeners } = createServiceWorker();

    expect(listeners.has("install")).toBe(true);
    expect(listeners.has("activate")).toBe(true);
    expect(listeners.has("fetch")).toBe(true);
  });

  it("caches the app shell and attempts to cache application routes during installation", async () => {
    const { listeners, cacheStorage, fetchMock, self } = createServiceWorker();

    const event = createEvent();

    listeners.get("install")!(event);

    await event.waitUntilPromise;

    const cache = cacheStorage.get(CACHE_NAME);

    expect(cache).toBeDefined();

    expect(cache?.has("/offline.html")).toBe(true);
    expect(cache?.has("/manifest.webmanifest")).toBe(true);
    expect(cache?.has("/icons/icon-192.png")).toBe(true);
    expect(cache?.has("/icons/icon-512.png")).toBe(true);
    expect(cache?.has("/icons/icon-maskable-192.png")).toBe(true);
    expect(cache?.has("/icons/icon-maskable-512.png")).toBe(true);

    expect(cache?.has("/")).toBe(true);
    expect(cache?.has("/transactions")).toBe(true);
    expect(cache?.has("/budget")).toBe(true);
    expect(cache?.has("/goals")).toBe(true);
    expect(cache?.has("/commitments")).toBe(true);
    expect(cache?.has("/settings")).toBe(true);

    expect(fetchMock).toHaveBeenCalledWith("/", {
      credentials: "same-origin",
    });

    expect(self.skipWaiting).toHaveBeenCalledOnce();
  });

  it("continues installation when an application route cannot be cached", async () => {
    const { listeners, fetchMock, cacheStorage } = createServiceWorker();

    fetchMock.mockImplementation(async (url) => {
      if (url === "/transactions") {
        throw new Error("Network unavailable");
      }

      return new MockResponse();
    });

    const event = createEvent();

    listeners.get("install")!(event);

    await expect(event.waitUntilPromise).resolves.toBeUndefined();

    const cache = cacheStorage.get(CACHE_NAME);

    expect(cache?.has("/offline.html")).toBe(true);
    expect(cache?.has("/transactions")).toBe(false);
  });

  it("removes outdated Financial OS caches during activation", async () => {
    const { listeners, cacheStorage, caches, self } = createServiceWorker();

    cacheStorage.set("financial-os-v1", new Map());
    cacheStorage.set("financial-os-v2", new Map());
    cacheStorage.set("financial-os-v3", new Map());
    cacheStorage.set("financial-os-v4", new Map());
    cacheStorage.set("unrelated-cache", new Map());

    const event = createEvent();

    listeners.get("activate")!(event);

    await event.waitUntilPromise;

    expect(caches.delete).toHaveBeenCalledWith("financial-os-v1");
    expect(caches.delete).toHaveBeenCalledWith("financial-os-v3");
    expect(caches.delete).toHaveBeenCalledWith("financial-os-v4");

    expect(cacheStorage.has("financial-os-v1")).toBe(false);
    expect(cacheStorage.has("financial-os-v2")).toBe(true);
    expect(cacheStorage.has("financial-os-v3")).toBe(false);
    expect(cacheStorage.has("financial-os-v4")).toBe(false);
    expect(cacheStorage.has("unrelated-cache")).toBe(true);

    expect(self.clients.claim).toHaveBeenCalledOnce();
  });

  it("uses network-first strategy for successful navigation requests and updates the cache", async () => {
    const { listeners, fetchMock, cacheStorage } = createServiceWorker();

    fetchMock.mockResolvedValue(new MockResponse("fresh page"));

    const event = createEvent({
      url: "https://financial-os.test/transactions",
      method: "GET",
      mode: "navigate",
    });

    listeners.get("fetch")!(event);

    const response = (await event.responsePromise) as MockResponse;

    expect(response.body).toBe("fresh page");
    expect(fetchMock).toHaveBeenCalledOnce();

    expect(cacheStorage.get(CACHE_NAME)?.get("/transactions")?.body).toBe(
      "fresh page",
    );
  });

  it("serves a cached route when navigation fails offline", async () => {
    const { listeners, fetchMock, caches } = createServiceWorker();

    fetchMock.mockRejectedValue(new Error("Offline"));

    const cache = await caches.open(CACHE_NAME);

    await cache.put("/transactions", new MockResponse("cached transactions"));

    const event = createEvent({
      url: "https://financial-os.test/transactions",
      method: "GET",
      mode: "navigate",
    });

    listeners.get("fetch")!(event);

    const response = (await event.responsePromise) as MockResponse;

    expect(response.body).toBe("cached transactions");
  });

  it("serves the offline page when a requested route is not cached", async () => {
    const { listeners, fetchMock, caches } = createServiceWorker();

    fetchMock.mockRejectedValue(new Error("Offline"));

    const cache = await caches.open(CACHE_NAME);

    await cache.put("/offline.html", new MockResponse("offline fallback"));

    const event = createEvent({
      url: "https://financial-os.test/unknown-route",
      method: "GET",
      mode: "navigate",
    });

    listeners.get("fetch")!(event);

    const response = (await event.responsePromise) as MockResponse;

    expect(response.body).toBe("offline fallback");
  });

  it("uses cache-first strategy for Next.js static assets", async () => {
    const { listeners, fetchMock, caches } = createServiceWorker();

    const cache = await caches.open(CACHE_NAME);

    await cache.put(
      "https://financial-os.test/_next/static/chunks/app.js",
      new MockResponse("cached script"),
    );

    const event = createEvent({
      url: "https://financial-os.test/_next/static/chunks/app.js",
      method: "GET",
      mode: "cors",
    });

    listeners.get("fetch")!(event);

    const response = (await event.responsePromise) as MockResponse;

    expect(response.body).toBe("cached script");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fetches and caches a missing Next.js static asset", async () => {
    const { listeners, fetchMock, cacheStorage } = createServiceWorker();

    fetchMock.mockResolvedValue(new MockResponse("new script"));

    const event = createEvent({
      url: "https://financial-os.test/_next/static/chunks/new.js",
      method: "GET",
      mode: "cors",
    });

    listeners.get("fetch")!(event);

    const response = (await event.responsePromise) as MockResponse;

    expect(response.body).toBe("new script");

    expect(
      cacheStorage.get(CACHE_NAME)?.get("/_next/static/chunks/new.js")?.body,
    ).toBe("new script");
  });

  it("does not intercept non-GET requests", () => {
    const { listeners } = createServiceWorker();

    const event = createEvent({
      url: "https://financial-os.test/api/transactions",
      method: "POST",
      mode: "cors",
    });

    const respondWith = vi.fn();

    listeners.get("fetch")!({
      ...event,
      respondWith,
    });

    expect(respondWith).not.toHaveBeenCalled();
  });

  it("does not intercept cross-origin requests", () => {
    const { listeners } = createServiceWorker();

    const event = createEvent({
      url: "https://example.com/resource.js",
      method: "GET",
      mode: "cors",
    });

    const respondWith = vi.fn();

    listeners.get("fetch")!({
      ...event,
      respondWith,
    });

    expect(respondWith).not.toHaveBeenCalled();
  });
});

// import { readFileSync } from "node:fs";
// import { resolve } from "node:path";
// import { runInNewContext } from "node:vm";

// import { describe, expect, it, vi } from "vitest";

// const serviceWorkerSource = readFileSync(
//   resolve(process.cwd(), "public/sw.js"),
//   "utf8",
// );

// class MockResponse {
//   constructor(
//     public body = "response",
//     public ok = true,
//     public status = 200,
//   ) {}

//   clone() {
//     return new MockResponse(this.body, this.ok, this.status);
//   }

//   static error() {
//     return new MockResponse("", false, 0);
//   }
// }

// function getCacheKey(request: string | { url: string }) {
//   const url = typeof request === "string" ? request : request.url;
//   return new URL(url, "https://financial-os.test").pathname;
// }

// function createServiceWorker() {
//   const listeners = new Map<string, (event: Record<string, unknown>) => void>();

//   const fetchMock = vi.fn(
//     async (_input: string | { url: string }) =>
//       new MockResponse("network response"),
//   );

//   const cacheStorage = new Map<string, Map<string, MockResponse>>();

//   const cacheObjects = new Map<
//     string,
//     {
//       addAll: (urls: string[]) => Promise<void>;
//       put: (
//         request: string | { url: string },
//         response: MockResponse,
//       ) => Promise<void>;
//       match: (
//         request: string | { url: string },
//       ) => Promise<MockResponse | undefined>;
//     }
//   >();

//   const createCache = (name: string) => {
//     if (cacheObjects.has(name)) {
//       return cacheObjects.get(name)!;
//     }

//     const entries = cacheStorage.get(name) ?? new Map();
//     cacheStorage.set(name, entries);

//     const cache = {
//       addAll: async (urls: string[]) => {
//         for (const url of urls) {
//           const response = await fetchMock(url);

//           if (!response.ok) {
//             throw new Error(`Unable to cache ${url}`);
//           }

//           entries.set(getCacheKey(url), response.clone());
//         }
//       },

//       put: async (
//         request: string | { url: string },
//         response: MockResponse,
//       ) => {
//         entries.set(getCacheKey(request), response);
//       },

//       match: async (request: string | { url: string }) =>
//         entries.get(getCacheKey(request)),
//     };

//     cacheObjects.set(name, cache);

//     return cache;
//   };

//   const caches = {
//     open: vi.fn(async (name: string) => createCache(name)),

//     keys: vi.fn(async () => [...cacheStorage.keys()]),

//     delete: vi.fn(async (name: string) => {
//       cacheObjects.delete(name);
//       return cacheStorage.delete(name);
//     }),

//     match: vi.fn(async (request: string | { url: string }) => {
//       for (const cache of cacheObjects.values()) {
//         const response = await cache.match(request);

//         if (response) return response;
//       }

//       return undefined;
//     }),
//   };

//   const self = {
//     location: {
//       origin: "https://financial-os.test",
//     },

//     addEventListener: vi.fn(
//       (
//         eventName: string,
//         callback: (event: Record<string, unknown>) => void,
//       ) => {
//         listeners.set(eventName, callback);
//       },
//     ),

//     skipWaiting: vi.fn(),

//     clients: {
//       claim: vi.fn(),
//     },
//   };

//   runInNewContext(serviceWorkerSource, {
//     self,
//     caches,
//     fetch: fetchMock,
//     URL,
//     Promise,
//     Response: MockResponse,
//   });

//   return {
//     listeners,
//     fetchMock,
//     caches,
//     cacheStorage,
//     self,
//   };
// }

// function createEvent(request?: {
//   url: string;
//   method?: string;
//   mode?: string;
// }) {
//   let waitUntilPromise: Promise<unknown> | undefined;
//   let responsePromise: Promise<unknown> | undefined;

//   return {
//     request,

//     waitUntil(promise: Promise<unknown>) {
//       waitUntilPromise = promise;
//     },

//     respondWith(promise: Promise<unknown>) {
//       responsePromise = promise;
//     },

//     get waitUntilPromise() {
//       return waitUntilPromise;
//     },

//     get responsePromise() {
//       return responsePromise;
//     },
//   };
// }

// describe("Service worker", () => {
//   it("registers install, activate and fetch event listeners", () => {
//     const { listeners } = createServiceWorker();

//     expect(listeners.has("install")).toBe(true);
//     expect(listeners.has("activate")).toBe(true);
//     expect(listeners.has("fetch")).toBe(true);
//   });

//   it("caches the app shell and attempts to cache application routes during installation", async () => {
//     const { listeners, cacheStorage, fetchMock, self } = createServiceWorker();

//     const event = createEvent();

//     listeners.get("install")!(event);

//     await event.waitUntilPromise;

//     const cache = cacheStorage.get("financial-os-v4");

//     expect(cache).toBeDefined();

//     expect(cache?.has("/offline.html")).toBe(true);
//     expect(cache?.has("/manifest.webmanifest")).toBe(true);
//     expect(cache?.has("/icons/icon-192.png")).toBe(true);
//     expect(cache?.has("/icons/icon-512.png")).toBe(true);
//     expect(cache?.has("/icons/icon-maskable-192.png")).toBe(true);
//     expect(cache?.has("/icons/icon-maskable-512.png")).toBe(true);

//     expect(cache?.has("/")).toBe(true);
//     expect(cache?.has("/transactions")).toBe(true);
//     expect(cache?.has("/budget")).toBe(true);
//     expect(cache?.has("/goals")).toBe(true);
//     expect(cache?.has("/settings")).toBe(true);

//     expect(fetchMock).toHaveBeenCalledWith("/", {
//       credentials: "same-origin",
//     });

//     expect(self.skipWaiting).toHaveBeenCalledOnce();
//   });

//   it("continues installation when an application route cannot be cached", async () => {
//     const { listeners, fetchMock, cacheStorage } = createServiceWorker();

//     fetchMock.mockImplementation(async (url) => {
//       if (url === "/transactions") {
//         throw new Error("Network unavailable");
//       }

//       return new MockResponse();
//     });

//     const event = createEvent();

//     listeners.get("install")!(event);

//     await expect(event.waitUntilPromise).resolves.toBeUndefined();

//     const cache = cacheStorage.get("financial-os-v4");

//     expect(cache?.has("/offline.html")).toBe(true);
//     expect(cache?.has("/transactions")).toBe(false);
//   });

//   it("removes outdated Financial OS caches during activation", async () => {
//     const { listeners, cacheStorage, caches, self } = createServiceWorker();

//     cacheStorage.set("financial-os-v2", new Map());
//     cacheStorage.set("financial-os-v3", new Map());
//     cacheStorage.set("financial-os-v4", new Map());
//     cacheStorage.set("unrelated-cache", new Map());

//     const event = createEvent();

//     listeners.get("activate")!(event);

//     await event.waitUntilPromise;

//     expect(caches.delete).toHaveBeenCalledWith("financial-os-v2");
//     expect(caches.delete).toHaveBeenCalledWith("financial-os-v3");

//     expect(cacheStorage.has("financial-os-v2")).toBe(false);
//     expect(cacheStorage.has("financial-os-v3")).toBe(false);
//     expect(cacheStorage.has("financial-os-v4")).toBe(true);
//     expect(cacheStorage.has("unrelated-cache")).toBe(true);

//     expect(self.clients.claim).toHaveBeenCalledOnce();
//   });

//   it("uses network-first strategy for successful navigation requests and updates the cache", async () => {
//     const { listeners, fetchMock, cacheStorage } = createServiceWorker();

//     fetchMock.mockResolvedValue(new MockResponse("fresh page"));

//     const event = createEvent({
//       url: "https://financial-os.test/transactions",
//       method: "GET",
//       mode: "navigate",
//     });

//     listeners.get("fetch")!(event);

//     const response = (await event.responsePromise) as MockResponse;

//     expect(response.body).toBe("fresh page");
//     expect(fetchMock).toHaveBeenCalledOnce();

//     expect(
//       cacheStorage.get("financial-os-v4")?.get("/transactions")?.body,
//     ).toBe("fresh page");
//   });

//   it("serves a cached route when navigation fails offline", async () => {
//     const { listeners, fetchMock, cacheStorage } = createServiceWorker();

//     fetchMock.mockRejectedValue(new Error("Offline"));

//     const cache = new Map<string, MockResponse>();

//     cache.set("/transactions", new MockResponse("cached transactions"));

//     cacheStorage.set("financial-os-v4", cache);

//     const event = createEvent({
//       url: "https://financial-os.test/transactions",
//       method: "GET",
//       mode: "navigate",
//     });

//     listeners.get("fetch")!(event);

//     const response = (await event.responsePromise) as MockResponse;

//     expect(response.body).toBe("cached transactions");
//   });

//   it("serves the offline page when a requested route is not cached", async () => {
//     const { listeners, fetchMock, cacheStorage } = createServiceWorker();

//     fetchMock.mockRejectedValue(new Error("Offline"));

//     const cache = new Map<string, MockResponse>();

//     cache.set("/offline.html", new MockResponse("offline fallback"));

//     cacheStorage.set("financial-os-v4", cache);

//     const event = createEvent({
//       url: "https://financial-os.test/unknown-route",
//       method: "GET",
//       mode: "navigate",
//     });

//     listeners.get("fetch")!(event);

//     const response = (await event.responsePromise) as MockResponse;

//     expect(response.body).toBe("offline fallback");
//   });

//   it("uses cache-first strategy for Next.js static assets", async () => {
//     const { listeners, fetchMock, caches } = createServiceWorker();

//     const cache = await caches.open("financial-os-v4");

//     await cache.put(
//       "https://financial-os.test/_next/static/chunks/app.js",
//       new MockResponse("cached script"),
//     );

//     const event = createEvent({
//       url: "https://financial-os.test/_next/static/chunks/app.js",
//       method: "GET",
//       mode: "cors",
//     });

//     listeners.get("fetch")!(event);

//     const response = (await event.responsePromise) as MockResponse;

//     expect(response.body).toBe("cached script");
//     expect(fetchMock).not.toHaveBeenCalled();
//   });

//   it("fetches and caches a missing Next.js static asset", async () => {
//     const { listeners, fetchMock, cacheStorage } = createServiceWorker();

//     fetchMock.mockResolvedValue(new MockResponse("new script"));

//     const event = createEvent({
//       url: "https://financial-os.test/_next/static/chunks/new.js",
//       method: "GET",
//       mode: "cors",
//     });

//     listeners.get("fetch")!(event);

//     const response = (await event.responsePromise) as MockResponse;

//     expect(response.body).toBe("new script");

//     expect(
//       cacheStorage.get("financial-os-v4")?.get("/_next/static/chunks/new.js")
//         ?.body,
//     ).toBe("new script");
//   });

//   it("does not intercept non-GET requests", () => {
//     const { listeners } = createServiceWorker();

//     const event = createEvent({
//       url: "https://financial-os.test/api/transactions",
//       method: "POST",
//       mode: "cors",
//     });

//     const respondWith = vi.fn();

//     listeners.get("fetch")!({
//       ...event,
//       respondWith,
//     });

//     expect(respondWith).not.toHaveBeenCalled();
//   });

//   it("does not intercept cross-origin requests", () => {
//     const { listeners } = createServiceWorker();

//     const event = createEvent({
//       url: "https://example.com/resource.js",
//       method: "GET",
//       mode: "cors",
//     });

//     const respondWith = vi.fn();

//     listeners.get("fetch")!({
//       ...event,
//       respondWith,
//     });

//     expect(respondWith).not.toHaveBeenCalled();
//   });
// });
