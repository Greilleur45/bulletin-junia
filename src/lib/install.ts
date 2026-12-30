import { useSyncExternalStore } from "react";

interface PromptEvent extends Event { prompt: () => Promise<unknown> }

export const isInstalled = () => matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
const isIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

let deferred: PromptEvent | null = null;
const listeners = new Set<() => void>();
const set = (e: PromptEvent | null) => { deferred = e; listeners.forEach((l) => l()); };

/** À appeler au démarrage : le navigateur peut proposer l'installation avant l'affichage. */
export function setupApp() {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); set(e as PromptEvent); });
  window.addEventListener("appinstalled", () => set(null));
  if (!location.protocol.startsWith("http")) return;
  navigator.serviceWorker?.register("./sw.js").catch((e) => console.warn("Mode hors ligne indisponible", e));
  // Installée, l'app demande au navigateur de ne pas effacer ses données pour faire de la place.
  if (isInstalled()) navigator.storage?.persist?.().catch(() => {});
}

/** "prompt" : le navigateur sait installer. "ios" : il faut passer par le menu Partager. null : rien à proposer. */
export function useInstall(): "prompt" | "ios" | null {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); },
    () => (isInstalled() ? null : deferred ? "prompt" : isIos() && location.protocol.startsWith("http") ? "ios" : null));
}
export function promptInstall() { const e = deferred; set(null); void e?.prompt(); }
