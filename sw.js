// Fresh app shell on every online navigation; exact versioned assets prevent stale catalogs.
const CACHE='camarim-shell-v14';
const SHELL=[
  "./",
  "./index.html",
  "./cores.js",
  "./looks.js",
  "./recorte.js",
  "./acervo.js",
  "./numeros.js",
  "./icon.svg",
  "./manifest.webmanifest",
  "./pinterest-preview.html",
  "./provador.css",
  "./provador-catalogo.js",
  "./provador.js",
  "./assets/provador/base-0.webp",
  "./assets/provador/base-1.webp",
  "./assets/provador/base-2.webp",
  "./assets/provador/base-3.webp",
  "./assets/provador/look-casual-0.webp",
  "./assets/provador/look-casual-1.webp",
  "./assets/provador/look-casual-2.webp",
  "./assets/provador/look-casual-3.webp",
  "./assets/provador/shirt.webp",
  "./assets/provador/jeans.webp",
  "./assets/provador/shoes.webp",
  "./assets/provador/bolero-thumb.webp",
  "./assets/provador/bolero-0.webp",
  "./assets/provador/bolero-1.webp",
  "./assets/provador/bolero-2.webp",
  "./assets/provador/bolero-3.webp",
  "./cores.js?v=14",
  "./looks.js?v=14",
  "./recorte.js?v=14",
  "./acervo.js?v=14",
  "./numeros.js?v=14",
  "./provador.css?v=14",
  "./provador-catalogo.js?v=14",
  "./provador.js?v=14"
];
const absolute=path=>new URL(path,self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil(
  caches.open(CACHE).then(cache=>cache.addAll(SHELL.map(path=>new Request(absolute(path),{cache:'reload'})))).then(()=>self.skipWaiting())
));
self.addEventListener('activate',event=>event.waitUntil(
  caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('camarim-shell-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())
));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
  const url=new URL(request.url);
  const shell= request.mode==='navigate'||SHELL.some(path=>new URL(absolute(path)).pathname===url.pathname);
  if(!shell)return;
  event.respondWith(fetch(request,{cache:'no-cache'}).catch(async()=>{
    const cache=await caches.open(CACHE);
    return await cache.match(request)||await cache.match(request,{ignoreSearch:true})||
      (request.mode==='navigate'?await cache.match(absolute('./index.html')):undefined)||Response.error();
  }));
});
