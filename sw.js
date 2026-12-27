(()=>{var k=e=>typeof e=="string",c=e=>Array.isArray(e)&&e.every(k),u=e=>e==null||Array.isArray(e)&&e.every(s=>c(s)&&s.length===
2);function x(e){return e&&c([e.id,e.video,e.episode,e.episodeTitle,e.title,e.name,e.byline,e.category,e.text])&&/^sb\d+$/.
test(e.id)&&/^[\w-]{11}$/.test(e.video)&&Number.isSafeInteger(e.at)&&e.at>=0&&Number.isSafeInteger(e.no)&&e.no>0&&c(e.jobs)&&
u(e.links)&&u(e.places)}async function m(e){if(!e.ok)throw Error("Tips");let s=await e.text(),a=JSON.parse(s.replace(/^\s*window\.SB_TIPS\s*=\s*/,
"").replace(/;\s*$/,""));if(!Array.isArray(a)||!a.length||!a.every(x))throw Error("Tips");return a}var b="sb-happy-tips-",p="6",h=b+p,t=e=>new URL(e,self.registration.scope).href,g=t("./?v="+p),w=t("tips.js"),v=new Set(
[g,w,"style.css?v=6","app.js?v=6","goals.css?v=6","goals.js?v=6","bird-ui.woff2","bird-heavy.woff2?v=6","bird-extra.woff\
2","grain.png?v=6","burst.svg","kai-sm.webp","wei-sm.webp","mark.webp","manifest.webmanifest"].map(t)),o=new Map([[t("lo\
go.jpg"),t("mark.webp")],[t("kai.webp"),t("kai-sm.webp")],[t("wei.webp"),t("wei-sm.webp")]]);self.addEventListener("inst\
all",e=>e.waitUntil((async()=>{await(await caches.open(h)).addAll([...v].map(a=>new Request(a,{cache:"force-cache",redirect:"\
error"}))),await self.skipWaiting()})()));self.addEventListener("activate",e=>e.waitUntil((async()=>{for(let s of await caches.
keys())s.startsWith(b)&&s!==h&&await caches.delete(s);await self.clients.claim()})()));async function y(e,s){let a=await fetch(
s,{cache:"no-cache",redirect:"error"});return a.ok&&a.type==="basic"&&(s===w&&await m(a.clone()),await e.put(s,a.clone())),
a}self.addEventListener("fetch",e=>{let s=e.request;if(s.method!=="GET")return;let a=new URL(s.url);a.hash="";let f=s.mode===
"navigate"&&[t("./"),t("index.html")].includes(a.origin+a.pathname);if(f&&a.search&&(!/^\?v=\d+$/.test(a.search)||Number(
a.searchParams.get("v"))>Number(p)))return;let r=f?g:a.href;if(!v.has(r)&&!o.has(r))return;let l=caches.open(h),n=r===w?
l.then(i=>y(i,r)).catch(()=>null):null;n&&e.waitUntil(n),e.respondWith(l.then(async i=>{let d=await i.match(r);if(d)return d;
if(n)return await n||Response.error();try{return await y(i,r)}catch{return o.has(r)&&await i.match(o.get(r))||Response.error()}}))});})();
