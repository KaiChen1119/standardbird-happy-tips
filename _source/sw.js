import { readTips } from './data.js';
const prefix='sb-happy-tips-', version='6', cacheId=prefix+version;
const absolute=path=>new URL(path,self.registration.scope).href;
const home=absolute('./?v='+version), data=absolute('tips.js');
const files=new Set([home,data,'style.css?v=6','app.js?v=6','goals.css?v=6','goals.js?v=6',
  'bird-ui.woff2','bird-heavy.woff2?v=6','bird-extra.woff2','grain.png?v=6','burst.svg',
  'kai-sm.webp','wei-sm.webp','mark.webp','manifest.webmanifest'].map(absolute));
const large=new Map([[absolute('logo.jpg'),absolute('mark.webp')], [absolute('kai.webp'),absolute('kai-sm.webp')],
  [absolute('wei.webp'),absolute('wei-sm.webp')]]);

self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheId);
  // 唯一的發行版本網址搭配瀏覽器已有的副本，避免安裝時再下載一次。
  await cache.addAll([...files].map(url=>new Request(url,{cache:'force-cache',redirect:'error'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheId)await caches.delete(key);
  await self.clients.claim();
})()));

async function refresh(cache,url){
  const response=await fetch(url,{cache:'no-cache',redirect:'error'});
  if(response.ok && response.type==='basic'){
    if(url===data)await readTips(response.clone());
    await cache.put(url,response.clone());
  }
  return response;
}
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  url.hash='';
  const page=req.mode==='navigate' && [absolute('./'),absolute('index.html')].includes(url.origin+url.pathname);
  if(page && url.search && (!/^\?v=\d+$/.test(url.search)||Number(url.searchParams.get('v'))>Number(version)))return;
  const key=page?home:url.href;
  if(!files.has(key)&&!large.has(key))return;
  const cache=caches.open(cacheId);
  // 先顯示已收錄的卡片。只有節目資料會在相同程式版本下獨立更新。
  const update=key===data?cache.then(c=>refresh(c,key)).catch(()=>null):null;
  if(update)event.waitUntil(update);
  event.respondWith(cache.then(async c=>{
    const hit=await c.match(key);
    if(hit)return hit;
    if(update)return (await update)||Response.error();
    try{return await refresh(c,key)}
    catch{return (large.has(key)&&await c.match(large.get(key)))||Response.error()}
  }));
});
