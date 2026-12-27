(()=>{var ne=t=>typeof t=="string",j=t=>Array.isArray(t)&&t.every(ne),W=t=>t==null||Array.isArray(t)&&t.every(i=>j(i)&&i.length===
2);function ae(t){return t&&j([t.id,t.video,t.episode,t.episodeTitle,t.title,t.name,t.byline,t.category,t.text])&&/^sb\d+$/.
test(t.id)&&/^[\w-]{11}$/.test(t.video)&&Number.isSafeInteger(t.at)&&t.at>=0&&Number.isSafeInteger(t.no)&&t.no>0&&j(t.jobs)&&
W(t.links)&&W(t.places)}async function G(t){if(!t.ok)throw Error("Tips");let i=await t.text(),p=JSON.parse(i.replace(/^\s*window\.SB_TIPS\s*=\s*/,
"").replace(/;\s*$/,""));if(!Array.isArray(p)||!p.length||!p.every(ae))throw Error("Tips");return p}(async()=>{"use strict";let t=e=>document.querySelector(e),i=t("#main"),p=t(".draw"),K=t("#drawn"),E=t("#roll"),v=t(".vi\
ewport"),L=t("nav"),T=matchMedia("(max-width:820px)"),f=window.visualViewport,q="#query, #g-title, #g-text",I,N;function z(){
let e=document.body;if(!T.matches||!f||Math.abs(f.scale-1)>=.01||f.height<=0){e.style.removeProperty("--visible-height"),
e.style.removeProperty("--visible-top"),e.removeAttribute("data-keyboard");return}let o=document.documentElement.clientHeight-
f.height,n=Math.max(0,Math.min(o,f.pageTop));e.style.setProperty("--visible-height",f.height+"px"),e.style.setProperty("\
--visible-top",n+"px");let r=document.activeElement,d=r?.matches(q);if(e.toggleAttribute("data-keyboard",d&&o>100),!d)return;
let u=r.getBoundingClientRect(),x=v.getBoundingClientRect(),k=14;u.bottom>x.bottom-k?v.scrollTop+=u.bottom-x.bottom+k:u.
top<x.top+k&&(v.scrollTop+=u.top-x.top-k)}function y(){cancelAnimationFrame(I),I=requestAnimationFrame(z)}function H(e){
e.target.matches(q)&&(y(),clearTimeout(N),N=setTimeout(y,400))}function P(){T.matches?document.body.prepend(L):t("#saved").
before(L),z()}P(),T.addEventListener("change",P);for(let e of[window,f])e?.addEventListener("resize",y),e?.addEventListener(
"scroll",y,{passive:!0});document.addEventListener("focusin",H),document.addEventListener("focusout",H),window.addEventListener(
"pageshow",y);let X={save:'<path d="M5.5 21V5Q5.5 3 8 3h8q2.5 0 2.5 2v16L12 16.8Z"/>',shuffle:'<path d="M3 6h2c6 0 7 12 \
13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 4.2-2.9m5.5-7.8Q16 6 18 6h3m-3-3 3 3-3 3"/>',library:'<rect x="3" y="3" width="7" he\
ight="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><\
rect x="14" y="14" width="7" height="7" rx="1.6"/>',flag:'<path d="M5 22V4c6-4 8 3 15-1v11c-7 4-9-3-15 1"/>',play:'<rect\
 x="1" y="4.4" width="22" height="15.2" rx="4.5" fill="currentColor" stroke="none"/><path d="M10 8.6v6.8l6-3.4Z" fill="v\
ar(--cut,#fffaf0)" stroke="none"/>',help:'<circle cx="12" cy="12" r="9.3"/><path d="M9 9a3 3 0 1 1 4 2.8q-1 .4-1 1.8M12 \
17v.1"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',out:'<path d="M5 19 18 6M6.5 6H18v11.5"/>',search:'<circle cx="10" cy\
="10" r="7"/><path d="m15 15 6 6"/>',pin:'<path d="M19.5 10C19.5 16 12 22 12 22S4.5 16 4.5 10a7.5 7.5 0 0 1 15 0Z"/><cir\
cle cx="12" cy="10" r="2.5"/>',dice:'<g transform="rotate(-14 12 12)"><rect x="2.5" y="2.5" width="19" height="19" rx="4\
" fill="currentColor" stroke="none"/><path d="M7.6 7.6h.1m8.7 8.8h.1M7.6 16.4h.1m8.7-8.8h.1M12 12h.1" stroke="var(--ink)\
" stroke-width="3.2"/></g>'},h=e=>'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentC\
olor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">'+X[e]+"</svg>";document.querySelectorAll("[data\
-icon]").forEach(e=>e.insertAdjacentHTML("afterbegin",h(e.dataset.icon)));let s=e=>String(e).replace(/[&<>"']/g,o=>({"&":"\
&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[o]),M="standardbird.happytips.saved.v1",c=window.SB_TIPS=await fetch(
"tips.js",{redirect:"error"}).then(G).catch(()=>[]),Y=new Set(c.map(e=>e.id));function O(){try{let e=JSON.parse(localStorage.
getItem(M));if(Array.isArray(e))return new Set(e.filter(o=>Y.has(o)))}catch{}return new Set}let l=O();t("#saved").disabled=
!c.length,t("#saved b").textContent=l.size;let B;function V(e){t(".notice").textContent=e,clearTimeout(B),B=setTimeout(()=>t(
".notice").textContent="",2200)}function m(e){t("#saved b").textContent=l.size,(e?[e]:i.querySelectorAll("[data-save]")).
forEach(n=>{let r=l.has(n.dataset.save);n.setAttribute("aria-pressed",String(r)),n.setAttribute("aria-label",r?"移除收藏":
"加入收藏"),n.title=n.getAttribute("aria-label")})}window.addEventListener("storage",e=>{(e.key===M||!e.key)&&(l=O(),
t("#results")&&a.only?g():m())});function F(){let e=window.goalsDueCount();t("#due").hidden=!e,t("#due").textContent=e,t(
"#due").setAttribute("aria-label",e+" 個目標即將到期或已到期")}window.addEventListener("goalschange",F),F();function S(e){
let o=t("dialog");t("#about-title").textContent=e?"隱私與資料安全":"收錄與使用說明",t("#guide").hidden=e,t(
"#privacy-info").hidden=!e,o.showModal(),o.scrollTop=0}t("#about").onclick=()=>S(!1),t("#privacy").onclick=()=>S(!0),t("\
#coverage").textContent="目前收錄 "+new Set(c.map(e=>e.video)).size+" 集、"+c.length+" 則分享。全系列正在逐集整理，只有核對過講者、內容與影片\
時間的分享會放進來。";let R=e=>String(e).padStart(2,"0"),ee=e=>(e>=3600?Math.floor(e/3600)+":":"")+R(Math.floor(
e/60)%60)+":"+R(e%60);function _([e,o],n=!1){try{if(!o.trim())return"";let r=n?"https://www.google.com/maps/search/?api=\
1&query="+encodeURIComponent(o):o,d=new URL(r);return d.protocol!=="https:"||d.username||d.password?"":`<a class="relate\
d" target="_blank" rel="noopener noreferrer" href="${s(d.href)}">${n?h("pin"):""}${s(e)}${h("out")}</a>`}catch{return""}}
function J(e,o=!1){let n="https://www.youtube.com/watch?v="+e.video+"&amp;t="+e.at+"s",r=String(e.no).padStart(3,"0"),d=(e.
places||[]).map(u=>_(u,!0)).concat((e.links||[]).map(u=>_(u))).join("");return`<article class="ticket ${o?"picked":""}">\

      <div class="ticket-head"><span class="tag">${s(e.category)}</span><span class="number">TIP NO. ${r}</span>
      <button type="button" data-save="${e.id}" aria-label="加入收藏">${h("save")}</button></div>
      <div class="tip-body"><h2>${s(e.title)}</h2>
      ${e.category==="書籍"?"":"<p>"+s(e.text)+"</p>"}
      ${d?'<div class="places">'+d+"</div>":""}</div>
      <div class="speaker"><b>${s(e.name)}</b><span>${s(e.byline)}</span></div>
      <div class="cut" aria-hidden="true"></div>
      <div class="episode"><b>${s(e.episode)}</b><span>${s(e.episodeTitle)}</span></div>
      <a class="listen" href="${n}" target="_blank" rel="noopener noreferrer">${h("play")}想要聽原檔<time>${ee(e.at)}\
</time>${h("out")}</a>
    </article>`}let b=[],w;function Z(){b.length||(b=c.filter(e=>e!==w||c.length===1)),w=b.splice(Math.floor(Math.random()*
b.length),1)[0],K.innerHTML=J(w,!0),m()}function te(){p.isConnected||i.replaceChildren(p),w?m():Z()}E.disabled=!c.length,
E.onclick=()=>{Z(),!matchMedia("(prefers-reduced-motion: reduce)").matches&&p.querySelectorAll("img").forEach((e,o)=>{e.
getAnimations().forEach(n=>n.cancel()),e.animate([{translate:"0 0"},{translate:"0 -6%",rotate:(o?4:-4)+"deg",offset:.4},
{translate:"0 0"}],{duration:340,delay:o*55,easing:"ease-out"})})};let $=()=>({q:"",category:"",job:"",only:!1}),a=$(),D=e=>e.
normalize("NFKC").replaceAll("臺","台").replace(/\s/g,"").toLowerCase(),A=new Map;function oe(e,o){return o?(A.has(e)||
A.set(e,D([e.name,e.byline,e.episode,e.episodeTitle,e.title,e.text,e.category,...e.jobs,...(e.places||[]).flat(),...(e.links||
[]).map(n=>n[0])].join(" "))),A.get(e).includes(o)):!0}function g(){let e=D(a.q),o=c.filter(n=>(!a.only||l.has(n.id))&&(!a.
job||n.jobs.includes(a.job))&&(!a.category||n.category===a.category)&&oe(n,e));t("#found").textContent="共 "+o.length+"\
 則",t("#only").setAttribute("aria-pressed",String(a.only)),t("#results").innerHTML=o.length?o.map(n=>J(n)).join(""):'<\
div class="empty"><h2>'+(a.only&&!l.size?"還沒有收藏":"找不到這樣的 Tips")+"</h2><p>"+(a.only&&!l.size?"點卡片右上\
角的書籤，就能留住喜歡的分享。":"換個關鍵字，或清除篩選再試一次。")+'</p><button type="bu\
tton" data-reset>看全部 Tips</button></div>',m()}function Q(){let e=(o,n)=>[...new Set(o)].map(r=>"<option "+(n===r?"\
selected":"")+">"+s(r)+"</option>").join("");i.innerHTML=`<section class="library">
      <div class="lib-top mast"><h1>翻找 <i>Tips</i></h1><span id="found" aria-live="polite"></span><img src="wei-sm.webp"\
 width="576" height="576" alt=""></div>
      <div class="tools">
        <label class="search">${h("search")}<input type="search" placeholder="找人名、集數或關鍵字" aria-label="搜尋 Tips" id="query\
" value="${s(a.q)}"></label>
        <label><span>分享者職業</span><select id="job"><option value="">全部職業</option>${e(c.flatMap(o=>o.jobs),
a.job)}</select></label>
        <label><span>Tips 類別</span><select id="category"><option value="">全部類別</option>${e(c.map(o=>o.category),
a.category)}</select></label>
        <button id="only" type="button">${h("save")}只看收藏</button>
        <button type="button" data-reset>清除篩選</button>
      </div>
      <div id="results"></div>
    </section>`,t("#only").onclick=()=>{a.only=!a.only,g()},t("#query").oninput=o=>{a.q=o.target.value,g()};for(let o of[
"job","category"])t("#"+o).onchange=n=>{a[o]=n.target.value,g()};g()}i.addEventListener("click",e=>{if(e.target.closest(
"[data-privacy]"))return S(!0);if(e.target.closest("[data-reset]")){a=$(),Q();return}let o=e.target.closest("[data-save]");
if(!o)return;let n=o.dataset.save,r=!l.has(n);r?l.add(n):l.delete(n);try{localStorage.setItem(M,JSON.stringify([...l])),
V(r?"已加入收藏":"已移除收藏")}catch{V("無法寫入裝置，這次變更只保留到關閉頁面。")}a.only&&
t("#results")?g():m(o)});let U={draw:te,library:Q,goals:()=>window.renderGoals(i)};function C(){let e=Object.hasOwn(U,location.
hash.slice(1))?location.hash.slice(1):"draw";document.body.dataset.screen=e,document.querySelectorAll("nav a").forEach(o=>{
o.hash==="#"+e?o.setAttribute("aria-current","page"):o.removeAttribute("aria-current")}),document.title={draw:"快樂 Tips",
library:"翻找 Tips",goals:"長期目標與日誌"}[e]+"｜標準鳥生活",c.length||e==="goals"?U[e]():i.innerHTML='<\
div class="empty"><h2>暫時無法載入分享</h2><p>請確認網路後重新整理。目標和日誌仍可使用。</p></div>',
v.scrollTop=0,window.scrollTo(0,0)}t("#saved").onclick=()=>{a={...$(),only:!0},location.hash==="#library"?C():location.hash=
"library"},window.addEventListener("hashchange",C),C(),"serviceWorker"in navigator&&location.protocol!=="file:"&&navigator.
serviceWorker.register("./sw.js").catch(()=>{})})();})();
