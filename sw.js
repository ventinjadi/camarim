// Fresh app shell on every online navigation; exact versioned assets prevent stale catalogs.
const CACHE='camarim-shell-v17';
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
  "./assets/provador/kimono-thumb.webp",
  "./assets/provador/kimono-solto-0.webp",
  "./assets/provador/kimono-solto-1.webp",
  "./assets/provador/kimono-solto-2.webp",
  "./assets/provador/kimono-solto-3.webp",
  "./assets/provador/kimono-dentro-0.webp",
  "./assets/provador/kimono-dentro-1.webp",
  "./assets/provador/kimono-dentro-2.webp",
  "./assets/provador/kimono-dentro-3.webp",
  "./cores.js?v=17",
  "./looks.js?v=17",
  "./recorte.js?v=17",
  "./acervo.js?v=17",
  "./numeros.js?v=17",
  "./provador.css?v=17",
  "./provador-catalogo.js?v=17",
  "./provador.js?v=17",
  "./assets/provador/alcinha-offwhite-atlas.webp",
  "./assets/provador/alcinha-offwhite-thumb.webp",
  "./assets/provador/alcinha-preta-atlas.webp",
  "./assets/provador/alcinha-preta-thumb.webp",
  "./assets/provador/all-star-amarelo-atlas.webp",
  "./assets/provador/blusa-tropical-atlas.webp",
  "./assets/provador/blusa-tropical-thumb.webp",
  "./assets/provador/body-listrado-atlas.webp",
  "./assets/provador/body-listrado-thumb.webp",
  "./assets/provador/calca-fenda-atlas.webp",
  "./assets/provador/calca-fenda-thumb.webp",
  "./assets/provador/camiseta-running-atlas.webp",
  "./assets/provador/camiseta-running-thumb.webp",
  "./assets/provador/camiseta-samurai-atlas.webp",
  "./assets/provador/camiseta-samurai-thumb.webp",
  "./assets/provador/camisola-atlas.webp",
  "./assets/provador/camisola-thumb.webp",
  "./assets/provador/canga-geometrica-atlas.webp",
  "./assets/provador/canga-geometrica-thumb.webp",
  "./assets/provador/canga-sol-atlas.webp",
  "./assets/provador/canga-sol-thumb.webp",
  "./assets/provador/jardineira-atlas.webp",
  "./assets/provador/jardineira-thumb.webp",
  "./assets/provador/jeans-escuro-atlas.webp",
  "./assets/provador/jeans-escuro-thumb.webp",
  "./assets/provador/pantalona-1-atlas.webp",
  "./assets/provador/pantalona-1-thumb.webp",
  "./assets/provador/pantalona-2-atlas.webp",
  "./assets/provador/pantalona-2-thumb.webp",
  "./assets/provador/regata-preta-atlas.webp",
  "./assets/provador/regata-preta-thumb.webp",
  "./assets/provador/saia-preta-atlas.webp",
  "./assets/provador/saia-preta-thumb.webp",
  "./assets/provador/short-jump-atlas.webp",
  "./assets/provador/short-jump-thumb.webp",
  "./assets/provador/short-paete-atlas.webp",
  "./assets/provador/short-paete-thumb.webp",
  "./assets/provador/vestido-tropical-atlas.webp",
  "./assets/provador/vestido-tropical-thumb.webp",
  "./assets/provador/vestido-vermelho-atlas.webp",
  "./assets/provador/vestido-vermelho-thumb.webp",
  "./assets/provador/cabelo-costas.webp",
  "./assets/provador/calca-fenda-cintura.webp",
  "./assets/provador/canga-geometrica-braco-pose.webp",
  "./assets/provador/canga-sol-braco-pose.webp",
  "./assets/provador/jeans-azul-cintura.webp",
  "./assets/provador/jeans-escuro-cintura.webp",
  "./assets/provador/pantalona-1-cintura.webp",
  "./assets/provador/pantalona-2-cintura.webp",
  "./assets/provador/saia-preta-cintura.webp",
  "./assets/provador/short-jump-cintura.webp",
  "./assets/provador/short-paete-cintura.webp"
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
