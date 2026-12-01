"use client";

import { useEffect } from "react";

export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (process.env.NODE_ENV !== "production") return;

    const registerServiceWorker = async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });

        await registration.update();

        registration.addEventListener("updatefound", () => {
          const installingWorker = registration.installing;

          if (!installingWorker) return;

          installingWorker.addEventListener("statechange", () => {
            if (
              installingWorker.state === "installed" &&
              navigator.serviceWorker.controller
            ) {
              console.info("A new Financial OS version is available.");
            }
          });
        });
      } catch (error: unknown) {
        console.error("Service worker registration failed:", error);
      }
    };

    void registerServiceWorker();
  }, []);

  return null;
}

// "use client";

// import { useEffect } from "react";

// export function ServiceWorkerRegistration() {
//   useEffect(() => {
//     if (!("serviceWorker" in navigator)) return;

//     if (process.env.NODE_ENV !== "production") return;

//     let refreshing = false;

//     const registerServiceWorker = async () => {
//       try {
//         const registration = await navigator.serviceWorker.register("/sw.js", {
//           scope: "/",
//           updateViaCache: "none",
//         });

//         // Check for application updates.
//         await registration.update();

//         // Handle a newly installed service worker.
//         registration.addEventListener("updatefound", () => {
//           const installingWorker = registration.installing;

//           if (!installingWorker) return;

//           installingWorker.addEventListener("statechange", () => {
//             if (
//               installingWorker.state === "installed" &&
//               navigator.serviceWorker.controller
//             ) {
//               console.info("A new Financial OS version is available.");
//             }
//           });
//         });

//         // Reload once when the new service worker takes control.
//         navigator.serviceWorker.addEventListener("controllerchange", () => {
//           if (refreshing) return;

//           refreshing = true;
//           window.location.reload();
//         });
//       } catch (error: unknown) {
//         console.error("Service worker registration failed:", error);
//       }
//     };

//     void registerServiceWorker();
//   }, []);

//   return null;
// }
