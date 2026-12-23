// Service worker de Siete Olas: guarda el menú (/menu) y sus fotos para que se
// pueda ver sin señal. Solo actúa sobre /menu y los archivos de /assets/.
// Para forzar que todos los teléfonos lo renueven, cambia VERSION.
const VERSION = "menu-v1";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.add("/menu")).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Página del menú: primero la red (precios al día); sin señal, la copia guardada
  if (req.mode === "navigate" && url.pathname === "/menu") {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copia = res.clone();
          caches.open(VERSION).then((c) => c.put("/menu", copia));
          return res;
        })
        .catch(() => caches.match("/menu").then((r) => r || Response.error())),
    );
    return;
  }

  // Archivos con huella (/assets/…): no cambian nunca, primero la copia guardada
  if (url.pathname.startsWith("/assets/")) {
    e.respondWith(
      caches.match(req).then(
        (r) =>
          r ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copia = res.clone();
              caches.open(VERSION).then((c) => c.put(req, copia));
            }
            return res;
          }),
      ),
    );
  }
});
