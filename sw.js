// Codec Lab offline cache. Opens from cache instantly; fetches updates in the background.
// It also adds the two headers that let the app share memory between threads
// (GitHub Pages can't send them itself).
const CACHE = 'codeclab-v17';
const FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'fxenc.wasm', 'lame.wasm', 'twolame.wasm', 'blade.wasm', 'helix.wasm', 'shine.wasm', 'dist10.wasm', 'dist10-tables.zip', 'atracdenc.wasm', 'fdk.wasm', 'mpcenc.wasm', 'chimera.wasm', 'emulators.js', 'wdosbox.js', 'wdosbox.wasm', 'wlibzip.js', 'wlibzip.wasm', 'l3enc.exe', 'go32.exe', 'hdpmi32.exe', 'dpmild32.exe', 'dkrnl32.dll', 'duser32.dll', 'winmm.dll', 'dadvapi.dll', 'shell32.dll', 'xing-tompg.exe', 'blade060.exe', 'lame320.exe', 'mppenc090-v1.exe', 'mppenc090-v2.exe', 'mp3enc31demo.exe', 'tvq-testenc.exe', 'tvqenc.dll', 'pacdrv.exe', 'pac-ax0000tx.dll', 'pac-ax0000rx.dll', 'pac-msvcrt.dll', 'pac-ele_ax00.ini', 'mppenc115u.exe', 'ole32.dll', 'oleaut32.dll', 'mfc42.dll', 'xing-msvcrt.dll', 'xing-xmeenc.dll', 'xing-xmeprog.dll', 'xing-x3enc.exe'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
function isolate(r) {
  if (!r || r.status === 0 || r.type === 'opaque') return r;
  const h = new Headers(r.headers);
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  h.set('Cross-Origin-Embedder-Policy', 'require-corp');
  h.set('Cross-Origin-Resource-Policy', 'same-origin');
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => null);
    return isolate(hit || (await net) || await c.match('index.html'));
  }));
});
