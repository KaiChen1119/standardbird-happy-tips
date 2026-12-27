(()=>{var N=e=>typeof e=="string",p=e=>Array.isArray(e)&&e.every(N),y=e=>e==null||Array.isArray(e)&&e.every(t=>p(t)&&t.length===
2);function S(e){return e&&p([e.id,e.video,e.episode,e.episodeTitle,e.title,e.name,e.byline,e.category,e.text])&&/^sb\d+$/.
test(e.id)&&/^[\w-]{11}$/.test(e.video)&&Number.isSafeInteger(e.at)&&e.at>=0&&Number.isSafeInteger(e.no)&&e.no>0&&p(e.jobs)&&
y(e.links)&&y(e.places)}async function b(e){if(!e.ok)throw Error("Tips");let t=await e.text(),a=JSON.parse(t.replace(/^\s*window\.SB_TIPS\s*=\s*/,
"").replace(/;\s*$/,""));if(!Array.isArray(a)||!a.length||!a.every(S))throw Error("Tips");return a}var f="sb-happy-tips-",c="7",h=f+c,s=e=>new URL(e,self.registration.scope).href,v=s("./?v="+c),l=s("tips.js"),d=new Set(
[v,l,"style.css?v=7","app.js?v=7","goals.css?v=7","goals.js?v=7","bird-ui.woff2","bird-heavy.woff2?v=6","bird-extra.woff\
2","grain.png?v=6","burst.svg","kai-sm.webp","wei-sm.webp","mark.webp","manifest.webmanifest"].map(s)),k=new Set([...d].
filter(e=>/\.(js|css)\?v=\d+$/.test(e)).map(e=>e.replace(/\d+$/,String(Number(c)-1)))),w=new Map([[s("logo.jpg"),s("mark\
.webp")],[s("kai.webp"),s("kai-sm.webp")],[s("wei.webp"),s("wei-sm.webp")]]);self.addEventListener("install",e=>e.waitUntil(
(async()=>{let t=await caches.open(h);await t.addAll([...d].map(a=>new Request(a,{cache:"force-cache",redirect:"error"}))),
await Promise.all([...k].map(async a=>{let n=await caches.match(a,{cacheName:f+(Number(c)-1)});n&&await t.put(a,n)})),await self.
skipWaiting()})()));self.addEventListener("activate",e=>e.waitUntil((async()=>{await self.clients.claim();for(let t of await caches.
keys())t.startsWith(f)&&t!==h&&await caches.delete(t)})()));async function g(e,t){let a=await fetch(t,{cache:"no-cache",
redirect:"error"});return a.ok&&a.type==="basic"&&(t===l&&await b(a.clone()),await e.put(t,a.clone())),a}self.addEventListener(
"fetch",e=>{let t=e.request;if(t.method!=="GET")return;let a=new URL(t.url);a.hash="";let n=t.mode==="navigate"&&[s("./"),
s("index.html")].includes(a.origin+a.pathname);if(n&&a.search&&(!/^\?v=\d+$/.test(a.search)||Number(a.searchParams.get("\
v"))>Number(c)))return;let r=n?v:a.href;if(k.has(r)){e.respondWith(caches.match(r,{cacheName:h}).then(i=>i||fetch(t)));return}
if(!d.has(r)&&!w.has(r))return;let m=caches.open(h),o=r===l?m.then(i=>g(i,r)).catch(()=>null):null;o&&e.waitUntil(o),e.respondWith(
m.then(async i=>{let u=await i.match(r);if(u)return u;if(o)return await o||Response.error();try{return await g(i,r)}catch{
return w.has(r)&&await i.match(w.get(r))||Response.error()}}))});})();
