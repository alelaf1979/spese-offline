// App da campo: funziona senza rete.
// Con la rete prende sempre la versione più recente della pagina; senza rete usa la copia salvata.
const CACHE='spese-campo-v3';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>fetch(f,{cache:'reload'}).then(r=>{if(r.ok)return c.put(f,r)}).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const isPage=e.request.mode==='navigate'||/\/(index\.html)?$/.test(new URL(e.request.url).pathname);
  e.respondWith(caches.open(CACHE).then(async c=>{
    if(isPage){
      try{const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),4000);const r=await fetch(e.request,{cache:'no-store',signal:ctl.signal});clearTimeout(t);if(r&&r.ok){c.put('index.html',r.clone());return r}}catch(err){}
      return (await c.match('index.html'))||(await c.match('./'))||new Response('Senza rete',{status:503});
    }
    const hit=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r}).catch(()=>null);
    return hit||await net||new Response('Senza rete',{status:503});
  }));
});
