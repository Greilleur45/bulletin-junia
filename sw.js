// Hors ligne : on sert la version du réseau quand il répond, sinon la dernière copie.
const CACHE = "bulletin-junia-1";
const FILES = ["./", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  // Le domaine peut héberger d'autres sites : ne toucher qu'à nos caches.
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("bulletin-junia-") && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  // Seule la page du site remplace la copie de la page : une image ouverte dans un onglet, non.
  const page = request.mode === "navigate" && /\/(index\.html)?$/.test(new URL(request.url).pathname);
  const key = page ? "./" : request;
  const network = fetch(request.mode === "navigate" ? request.url : request, { cache: "no-cache" }).then(async (res) => {
    if (res.ok) await (await caches.open(CACHE)).put(key, res.clone());
    return res;
  });
  const saved = () => caches.open(CACHE).then((c) => c.match(key));
  // Réseau trop lent : la copie s'affiche, la nouvelle version servira à la prochaine ouverture.
  const slow = new Promise((ok) => setTimeout(ok, 4000)).then(saved).then((hit) => hit || network);
  e.respondWith(Promise.race([network, slow]).catch(async () => (await saved()) || Response.error()));
  e.waitUntil(network.catch(() => {}));
});
