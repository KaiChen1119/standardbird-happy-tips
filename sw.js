(()=>{var N=e=>typeof e=="string",p=e=>Array.isArray(e)&&e.every(N),b=e=>e==null||Array.isArray(e)&&e.every(t=>p(t)&&t.length===
2);function S(e){return e&&p([e.id,e.video,e.episode,e.episodeTitle,e.title,e.name,e.byline,e.category,e.text])&&/^sb\d+$/.
test(e.id)&&/^[\w-]{11}$/.test(e.video)&&Number.isSafeInteger(e.at)&&e.at>=0&&Number.isSafeInteger(e.no)&&e.no>0&&p(e.jobs)&&
b(e.links)&&b(e.places)}async function g(e){if(!e.ok)throw Error("Tips");let t=await e.text(),a=JSON.parse(t.replace(/^\s*window\.SB_TIPS\s*=\s*/,
"").replace(/;\s*$/,""));if(!Array.isArray(a)||!a.length||!a.every(S))throw Error("Tips");return a}var f="sb-happy-tips-",h="8",o=f+h,s=e=>new URL(e,self.registration.scope).href,l=s("./"),d=s("tips.js"),m=new Set([l,d,
"style.css?v=8","app.js?v=8","goals.css?v=8","goals.js?v=8","bird-ui.woff2","bird-heavy.woff2?v=6","bird-extra.woff2","g\
rain.png?v=6","burst.svg","kai-sm.webp","wei-sm.webp","mark.webp","manifest.webmanifest"].map(s)),k=new Set([...m].filter(
e=>/\.(js|css)\?v=\d+$/.test(e)).map(e=>e.replace(/\d+$/,String(Number(h)-1)))),w=new Map([[s("logo.jpg"),s("mark.webp")],
[s("kai.webp"),s("kai-sm.webp")],[s("wei.webp"),s("wei-sm.webp")]]);self.addEventListener("install",e=>e.waitUntil((async()=>{
let t=await caches.open(o);await t.addAll([...m].map(a=>new Request(a,{cache:a===l?"no-cache":"force-cache",redirect:"er\
ror"}))),await Promise.all([...k].map(async a=>{let n=await caches.match(a,{cacheName:f+(Number(h)-1)});n&&await t.put(a,
n)})),await self.skipWaiting()})()));self.addEventListener("activate",e=>e.waitUntil((async()=>{await self.clients.claim();
for(let t of await caches.keys())t.startsWith(f)&&t!==o&&await caches.delete(t)})()));async function v(e,t){let a=await fetch(
t,{cache:"no-cache",redirect:"error"});return a.ok&&a.type==="basic"&&(t===d&&await g(a.clone()),await e.put(t,a.clone())),
a}self.addEventListener("fetch",e=>{let t=e.request;if(t.method!=="GET")return;let a=new URL(t.url);a.hash="";let n=t.mode===
"navigate"&&[s("./"),s("index.html")].includes(a.origin+a.pathname);if(n&&a.search&&(!/^\?v=\d+$/.test(a.search)||Number(
a.searchParams.get("v"))>Number(h)))return;let r=n?l:a.href;if(k.has(r)){e.respondWith(caches.match(r,{cacheName:o}).then(
i=>i||fetch(t)));return}if(!m.has(r)&&!w.has(r))return;let u=caches.open(o),c=r===d?u.then(i=>v(i,r)).catch(()=>null):null;
c&&e.waitUntil(c),e.respondWith(u.then(async i=>{let y=await i.match(r);if(y)return y;if(c)return await c||Response.error();
try{return await v(i,r)}catch{return w.has(r)&&await i.match(w.get(r))||Response.error()}}))});})();
