const C="fahrtnotiz-v5";
const FILES=["./","./index.html","./manifest.webmanifest","./icon-180.png","./icon-192.png","./icon-512.png","./icon-maskable-512.png"];
const CDN=["https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js","https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js","https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"];
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(C).then(c=>c.addAll(FILES).then(()=>Promise.all(CDN.map(u=>fetch(u,{mode:"no-cors"}).then(r=>c.put(u,r)).catch(()=>{}))))));
  self.skipWaiting();
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener("fetch",e=>{
  const rq=e.request;
  if(rq.method!=="GET")return;
  const u=new URL(rq.url),own=u.origin===location.origin;
  const page=rq.mode==="navigate"||(own&&/(\/|\.html|\.webmanifest)$/.test(u.pathname));
  if(page){
    e.respondWith(fetch(rq).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(rq,cp));return res}).catch(()=>caches.match(rq).then(r=>r||caches.match("./index.html"))));
    return;
  }
  e.respondWith(caches.match(rq).then(r=>r||fetch(rq).then(res=>{
    if(own||u.hostname==="cdnjs.cloudflare.com"){const cp=res.clone();caches.open(C).then(c=>c.put(rq,cp))}
    return res;
  })));
});
