const prefix='sb-happy-tips-';
const cacheId=prefix+'v5-mobile-fields';
const files=['./','index.html','style.css?v=5','app.js?v=4','goals.css?v=5','goals.js?v=5','logo.jpg','kai.webp','wei.webp',
  'bird-heavy.woff2','burst.svg','grain.png','tips.js','manifest.webmanifest'];
const urls=new Set(files.map(f=>new URL(f,self.registration.scope).href));
self.addEventListener('install',ev=>ev.waitUntil(caches.open(cacheId)
  .then(c=>c.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'}))))
  .then(()=>self.skipWaiting())));
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{
  for(const id of await caches.keys())if(id.startsWith(prefix)&&id!==cacheId)await caches.delete(id);
  await self.clients.claim();
})()));
self.addEventListener('fetch',ev=>{
  const req=ev.request;
  const url=new URL(req.url);
  url.hash='';
  if(req.mode==='navigate'&&['?v=4','?v=5'].includes(url.search))url.search='';
  if(req.method!=='GET'||!urls.has(url.href))return;
  ev.respondWith((async()=>{
    const cache=await caches.open(cacheId);
    try{
      const response=await fetch(req,{cache:'no-cache'});
      if(response.ok){await cache.put(url.href,response.clone());return response;}
      return (await cache.match(url.href))||response;
    }catch{return (await cache.match(url.href))||Response.error();}
  })());
});
