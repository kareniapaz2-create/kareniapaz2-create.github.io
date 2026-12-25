// Visa con Karenia — funciona sin internet y se actualiza sola cuando hay conexión
const CACHE="visa-v3";
const BASE=["./","./index.html","./manifest.json","./icono-192.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("visa-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
function conTiempo(p,ms){return new Promise((ok,mal)=>{const t=setTimeout(()=>mal(new Error("lento")),ms);p.then(r=>{clearTimeout(t);ok(r);},e=>{clearTimeout(t);mal(e);});});}
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  if(r.mode==="navigate"){ // la página: primero internet; si no hay o está lento (más de 4 segundos), la guardada
    e.respondWith(conTiempo(fetch(r),4000).then(res=>{const c=res.clone();caches.open(CACHE).then(ca=>ca.put("./index.html",c));return res;})
      .catch(()=>caches.match("./index.html").then(x=>x||caches.match("./"))));
    return;
  }
  e.respondWith(caches.match(r).then(x=>x||fetch(r).then(res=>{const c=res.clone();caches.open(CACHE).then(ca=>ca.put(r,c));return res;})));
});
