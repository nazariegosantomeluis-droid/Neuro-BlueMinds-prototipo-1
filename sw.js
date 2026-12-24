// Trabajador de servicio de la aplicación instalable (H6.1; RF-09, parte local; RNF-10).
// Al instalarse guarda todos los archivos de sw-archivos.json, así la aplicación arranca sin red.
// Después, cada pedido va primero a la red (para tener siempre la versión publicada) y, si no hay
// red o tarda más de 3 s, se sirve lo guardado. Nunca guarda datos de niños: esos viven cifrados
// en IndexedDB (src/almacen.js); aquí solo están los archivos de la aplicación.
// Huella de los archivos de la aplicación; la escribe tools/generar-sw.mjs (revisión integral, COD-02).
const VERSION = '3b5ff4ee83371fe6';
const CACHE = `autipal-archivos-${VERSION}`;
const ESPERA_MS = 3000;
// Lote L2 (etapa 3): se guardan por lotes para que la aplicación muestre el avance REAL de la
// preparación sin conexión. Si un lote falla, la instalación falla entera, como antes: nunca se
// activa una versión con archivos de menos (test/instalable.test.js lo comprueba ejecutando este archivo).
const LOTE = 25;

// Avisa a las ventanas abiertas (aunque todavía no las controle) cuántos archivos van guardados.
async function avisar(mensaje) {
  for (const c of await self.clients.matchAll({ includeUncontrolled: true, type: 'window' })) c.postMessage(mensaje);
}

self.addEventListener('install', (e) => {
  e.waitUntil(
    (async () => {
      const { archivos } = await (await fetch('sw-archivos.json', { cache: 'no-store' })).json();
      const cache = await caches.open(CACHE);
      for (let i = 0; i < archivos.length; i += LOTE) {
        await cache.addAll(archivos.slice(i, i + LOTE));
        await avisar({ tipo: 'sw-progreso', guardados: Math.min(i + LOTE, archivos.length), total: archivos.length });
      }
      await avisar({ tipo: 'sw-listo', total: archivos.length });
      await self.skipWaiting();
    })(),
  );
});

// Al activarse, borra las cachés de versiones anteriores.
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith('autipal-archivos') && k !== CACHE) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await Promise.race([fetch(req), new Promise((_, no) => setTimeout(() => no(new Error('lento')), ESPERA_MS))]);
        if (res.ok) await cache.put(req, res.clone());
        return res;
      } catch {
        return (await cache.match(req, { ignoreSearch: true })) ?? Response.error();
      }
    })(),
  );
});
