/**
 * ============================================================================
 * RAJAB ALI — PWA SERVICE WORKER REGISTRATION & OFFLINE STATUS HELPER
 * ============================================================================
 * Works safely on HTTPS / localhost (registers sw.js for true offline caching)
 * AND gracefully falls back when opened directly via file:// locally.
 * ============================================================================
 */

(function () {
  "use strict";

  const isSecureHost =
    window.location.protocol === "https:" ||
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

  let swReady = false;

  function updateOfflineBadges() {
    const badges = document.querySelectorAll("[data-offline-badge]");
    if (!badges.length) return;

    const online = navigator.onLine;
    badges.forEach((badge) => {
      const textEl = badge.querySelector("[data-offline-text]") || badge;
      badge.classList.toggle("is-offline", !online);

      if (!online) {
        textEl.textContent = "Offline Mode · Still Working";
      } else if (swReady) {
        textEl.textContent = "Offline Ready (PWA)";
      } else if (window.location.protocol === "file:") {
        textEl.textContent = "100% Local Browser Engine";
      } else {
        textEl.textContent = "Zero-Upload Private Engine";
      }
    });
  }

  async function registerServiceWorker() {
    if (!("serviceWorker" in navigator) || !isSecureHost) {
      updateOfflineBadges();
      return;
    }

    try {
      const reg = await navigator.serviceWorker.register("./sw.js", { scope: "./" });
      if (reg.active || reg.waiting || reg.installing) {
        swReady = true;
      }
      navigator.serviceWorker.ready.then(() => {
        swReady = true;
        updateOfflineBadges();
      });
    } catch (_) {
      // Non-fatal: tool still runs 100% locally in browser
    } finally {
      updateOfflineBadges();
    }
  }

  window.addEventListener("online", updateOfflineBadges);
  window.addEventListener("offline", updateOfflineBadges);
  document.addEventListener("DOMContentLoaded", registerServiceWorker);
})();
