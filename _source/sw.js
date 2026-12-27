import { readTips } from './data.js';
const prefix='sb-happy-tips-', version='8', cacheId=prefix+version;
const absolute=path=>new URL(path,self.registration.scope).href;
const home=absolute('./'), data=absolute('tips.js');
const files=new Set([home,data,'style.css?v=8','app.js?v=8','goals.css?v=8','goals.js?v=8',
  'bird-ui.woff2','bird-heavy.woff2?v=6','bird-extra.woff2','grain.png?v=6','burst.svg',
  'kai-sm.webp','wei-sm.webp','mark.webp','manifest.webmanifest'].map(absolute));
const previous=new Set([...files].filter(url=>/\.(js|css)\?v=\d+$/.test(url))
  .map(url=>url.replace(/\d+$/,String(Number(version)-1))));
const large=new Map([[absolute('logo.jpg'),absolute('mark.webp')], [absolute('kai.webp'),absolute('kai-sm.webp')],
  [absolute('wei.webp'),absolute('wei-sm.webp')]]);

self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheId);
  // 首頁始終使用原址。更新時向主機確認入口，其他資源沿用版本化檔案。
  await cache.addAll([...files].map(url=>new Request(url,{cache:url===home?'no-cache':'force-cache',redirect:'error'})));
  // 若舊頁剛載入，仍須以舊版檔案通過完整性校驗。只沿用上一版已存的程式和樣式。
  await Promise.all([...previous].map(async url=>{
    const hit=await caches.match(url,{cacheName:prefix+(Number(version)-1)});
    if(hit)await cache.put(url,hit);
  }));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  // 先接手頁面再清理，避免舊入口在切換時讀到新版樣式與程式。
  await self.clients.claim();
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheId)await caches.delete(key);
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
  if(previous.has(key)){
    event.respondWith(caches.match(key,{cacheName:cacheId}).then(hit=>hit||fetch(req)));
    return;
  }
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
