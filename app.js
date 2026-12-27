(()=>{var F=t=>typeof t=="string",$=t=>Array.isArray(t)&&t.every(F),B=t=>t==null||Array.isArray(t)&&t.every(s=>$(s)&&s.length===
2);function G(t){return t&&$([t.id,t.video,t.episode,t.episodeTitle,t.title,t.name,t.byline,t.category,t.text])&&/^sb\d+$/.
test(t.id)&&/^[\w-]{11}$/.test(t.video)&&Number.isSafeInteger(t.at)&&t.at>=0&&Number.isSafeInteger(t.no)&&t.no>0&&$(t.jobs)&&
B(t.links)&&B(t.places)}async function J(t){if(!t.ok)throw Error("Tips");let s=await t.text(),d=JSON.parse(s.replace(/^\s*window\.SB_TIPS\s*=\s*/,
"").replace(/;\s*$/,""));if(!Array.isArray(d)||!d.length||!d.every(G))throw Error("Tips");return d}(async()=>{"use strict";let t=e=>document.querySelector(e),s=t("#main"),d=t(".draw"),V=t("#drawn"),T=t("#roll"),Z=t(".vi\
ewport"),A=t("nav"),b=matchMedia("(max-width:820px)"),y=window.visualViewport;function w(){b.matches&&y&&Math.abs(y.scale-
1)<.01&&y.height>0?document.body.style.setProperty("--visible-height",y.height+"px"):document.body.style.removeProperty(
"--visible-height")}function j(){b.matches?document.body.prepend(A):t("#saved").before(A),w()}j(),b.addEventListener("ch\
ange",j),y?.addEventListener("resize",w),window.addEventListener("pageshow",w);let D={save:'<path d="M5.5 21V5Q5.5 3 8 3\
h8q2.5 0 2.5 2v16L12 16.8Z"/>',shuffle:'<path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 4.2-2.9m5.5-7.8Q16 \
6 18 6h3m-3-3 3 3-3 3"/>',library:'<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height=\
"7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',flag:'\
<path d="M5 22V4c6-4 8 3 15-1v11c-7 4-9-3-15 1"/>',play:'<rect x="1" y="4.4" width="22" height="15.2" rx="4.5" fill="cur\
rentColor" stroke="none"/><path d="M10 8.6v6.8l6-3.4Z" fill="var(--cut,#fffaf0)" stroke="none"/>',help:'<circle cx="12" \
cy="12" r="9.3"/><path d="M9 9a3 3 0 1 1 4 2.8q-1 .4-1 1.8M12 17v.1"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',out:'<p\
ath d="M5 19 18 6M6.5 6H18v11.5"/>',search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',pin:'<path d="M19.5 1\
0C19.5 16 12 22 12 22S4.5 16 4.5 10a7.5 7.5 0 0 1 15 0Z"/><circle cx="12" cy="10" r="2.5"/>',dice:'<g transform="rotate(\
-14 12 12)"><rect x="2.5" y="2.5" width="19" height="19" rx="4" fill="currentColor" stroke="none"/><path d="M7.6 7.6h.1m\
8.7 8.8h.1M7.6 16.4h.1m8.7-8.8h.1M12 12h.1" stroke="var(--ink)" stroke-width="3.2"/></g>'},h=e=>'<svg aria-hidden="true"\
 class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-li\
necap="round">'+D[e]+"</svg>";document.querySelectorAll("[data-icon]").forEach(e=>e.insertAdjacentHTML("afterbegin",h(e.
dataset.icon)));let i=e=>String(e).replace(/[&<>"']/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[a]),
m="standardbird.happytips.saved.v1",c=window.SB_TIPS=await fetch("tips.js",{redirect:"error"}).then(J).catch(()=>[]),Q=new Set(
c.map(e=>e.id));function C(){try{let e=JSON.parse(localStorage.getItem(m));if(Array.isArray(e))return new Set(e.filter(a=>Q.
has(a)))}catch{}return new Set}let l=C();t("#saved").disabled=!c.length,t("#saved b").textContent=l.size;let q;function L(e){
t(".notice").textContent=e,clearTimeout(q),q=setTimeout(()=>t(".notice").textContent="",2200)}function f(e){t("#saved b").
textContent=l.size,(e?[e]:s.querySelectorAll("[data-save]")).forEach(o=>{let r=l.has(o.dataset.save);o.setAttribute("ari\
a-pressed",String(r)),o.setAttribute("aria-label",r?"移除收藏":"加入收藏"),o.title=o.getAttribute("aria-label")})}
window.addEventListener("storage",e=>{(e.key===m||!e.key)&&(l=C(),t("#results")&&n.only?u():f())});function E(){let e=window.
goalsDueCount();t("#due").hidden=!e,t("#due").textContent=e,t("#due").setAttribute("aria-label",e+" 個目標即將到期或已到期")}
window.addEventListener("goalschange",E),E(),t("#about").onclick=()=>t("dialog").showModal(),t("#coverage").textContent=
"目前收錄 "+new Set(c.map(e=>e.video)).size+" 集、"+c.length+" 則分享。全系列正在逐集整理，只有核對過講者、內容與影片時間的分享會放進來。";
let I=e=>String(e).padStart(2,"0"),R=e=>(e>=3600?Math.floor(e/3600)+":":"")+I(Math.floor(e/60)%60)+":"+I(e%60);function N([
e,a],o=!1){try{if(!a.trim())return"";let r=o?"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(a):a,
p=new URL(r);return p.protocol!=="https:"||p.username||p.password?"":`<a class="related" target="_blank" rel="noopener n\
oreferrer" href="${i(p.href)}">${o?h("pin"):""}${i(e)}${h("out")}</a>`}catch{return""}}function z(e,a=!1){let o="https:/\
/www.youtube.com/watch?v="+e.video+"&amp;t="+e.at+"s",r=String(e.no).padStart(3,"0"),p=(e.places||[]).map(M=>N(M,!0)).concat(
(e.links||[]).map(M=>N(M))).join("");return`<article class="ticket ${a?"picked":""}">
      <div class="ticket-head"><span class="tag">${i(e.category)}</span><span class="number">TIP NO. ${r}</span>
      <button type="button" data-save="${e.id}" aria-label="加入收藏">${h("save")}</button></div>
      <div class="tip-body"><h2>${i(e.title)}</h2>
      ${e.category==="書籍"?"":"<p>"+i(e.text)+"</p>"}
      ${p?'<div class="places">'+p+"</div>":""}</div>
      <div class="speaker"><b>${i(e.name)}</b><span>${i(e.byline)}</span></div>
      <div class="cut" aria-hidden="true"></div>
      <div class="episode"><b>${i(e.episode)}</b><span>${i(e.episodeTitle)}</span></div>
      <a class="listen" href="${o}" target="_blank" rel="noopener noreferrer">${h("play")}想要聽原檔<time>${R(e.at)}\
</time>${h("out")}</a>
    </article>`}let g=[],v;function H(){g.length||(g=c.filter(e=>e!==v||c.length===1)),v=g.splice(Math.floor(Math.random()*
g.length),1)[0],V.innerHTML=z(v,!0),f()}function U(){d.isConnected||s.replaceChildren(d),v?f():H()}T.disabled=!c.length,
T.onclick=()=>{H(),!matchMedia("(prefers-reduced-motion: reduce)").matches&&d.querySelectorAll("img").forEach((e,a)=>{e.
getAnimations().forEach(o=>o.cancel()),e.animate([{translate:"0 0"},{translate:"0 -6%",rotate:(a?4:-4)+"deg",offset:.4},
{translate:"0 0"}],{duration:340,delay:a*55,easing:"ease-out"})})};let x=()=>({q:"",category:"",job:"",only:!1}),n=x(),O=e=>e.
normalize("NFKC").replaceAll("臺","台").replace(/\s/g,"").toLowerCase(),k=new Map;function W(e,a){return a?(k.has(e)||
k.set(e,O([e.name,e.byline,e.episode,e.episodeTitle,e.title,e.text,e.category,...e.jobs,...(e.places||[]).flat(),...(e.links||
[]).map(o=>o[0])].join(" "))),k.get(e).includes(a)):!0}function u(){let e=O(n.q),a=c.filter(o=>(!n.only||l.has(o.id))&&(!n.
job||o.jobs.includes(n.job))&&(!n.category||o.category===n.category)&&W(o,e));t("#found").textContent="共 "+a.length+" \
則",t("#only").setAttribute("aria-pressed",String(n.only)),t("#results").innerHTML=a.length?a.map(o=>z(o)).join(""):'<d\
iv class="empty"><h2>'+(n.only&&!l.size?"還沒有收藏":"找不到這樣的 Tips")+"</h2><p>"+(n.only&&!l.size?"點卡片右上角\
的書籤，就能留住喜歡的分享。":"換個關鍵字，或清除篩選再試一次。")+'</p><button type="butto\
n" data-reset>看全部 Tips</button></div>',f()}function P(){let e=(a,o)=>[...new Set(a)].map(r=>"<option "+(o===r?"sel\
ected":"")+">"+i(r)+"</option>").join("");s.innerHTML=`<section class="library">
      <div class="lib-top mast"><h1>翻找 <i>Tips</i></h1><span id="found" aria-live="polite"></span><img src="wei-sm.webp"\
 width="576" height="576" alt=""></div>
      <div class="tools">
        <label class="search">${h("search")}<input type="search" placeholder="找人名、集數或關鍵字" aria-label="搜尋 Tips" id="query\
" value="${i(n.q)}"></label>
        <label><span>分享者職業</span><select id="job"><option value="">全部職業</option>${e(c.flatMap(a=>a.jobs),
n.job)}</select></label>
        <label><span>Tips 類別</span><select id="category"><option value="">全部類別</option>${e(c.map(a=>a.category),
n.category)}</select></label>
        <button id="only" type="button">${h("save")}只看收藏</button>
        <button type="button" data-reset>清除篩選</button>
      </div>
      <div id="results"></div>
    </section>`,t("#only").onclick=()=>{n.only=!n.only,u()},t("#query").oninput=a=>{n.q=a.target.value,u()};for(let a of[
"job","category"])t("#"+a).onchange=o=>{n[a]=o.target.value,u()};u()}s.addEventListener("click",e=>{if(e.target.closest(
"[data-reset]")){n=x(),P();return}let a=e.target.closest("[data-save]");if(!a)return;let o=a.dataset.save,r=!l.has(o);r?
l.add(o):l.delete(o);try{localStorage.setItem(m,JSON.stringify([...l])),L(r?"已加入收藏":"已移除收藏")}catch{L(
"無法寫入裝置，這次變更只保留到關閉頁面。")}n.only&&t("#results")?u():f(a)});let _={draw:U,library:P,
goals:()=>window.renderGoals(s)};function S(){let e=Object.hasOwn(_,location.hash.slice(1))?location.hash.slice(1):"draw";
document.body.dataset.screen=e,document.querySelectorAll("nav a").forEach(a=>{a.hash==="#"+e?a.setAttribute("aria-curren\
t","page"):a.removeAttribute("aria-current")}),document.title={draw:"快樂 Tips",library:"翻找 Tips",goals:"長期目標與日誌"}[e]+
"｜標準鳥生活",c.length||e==="goals"?_[e]():s.innerHTML='<div class="empty"><h2>暫時無法載入分享</h2><p>請確認網路後重新整理。目標和日誌仍可\
使用。</p></div>',Z.scrollTop=0,window.scrollTo(0,0)}t("#saved").onclick=()=>{n={...x(),only:!0},location.hash==="#li\
brary"?S():location.hash="library"},window.addEventListener("hashchange",S),S(),"serviceWorker"in navigator&&location.protocol!==
"file:"&&navigator.serviceWorker.register("./sw.js").catch(()=>{})})();})();
