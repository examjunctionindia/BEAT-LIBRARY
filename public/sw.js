const CACHE_PREFIX = "beat-library-shell-";

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX))
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Deliberately do not intercept document, Next.js RSC, or asset requests.
// The previous catch-all cache could replay a React Server Components
// response as a normal page navigation. Let Cloudflare Pages serve requests
// with the correct Next.js headers and content type.
