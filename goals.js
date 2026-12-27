(()=>{(()=>{"use strict";let j="standardbird.happytips.goals.v1",O=()=>({format:"standardbird-goals",version:1,goals:[]}),B=t=>String(
t).padStart(2,"0"),H=(t,e,i)=>`${t}-${B(e)}-${B(i)}`,g=()=>{let t=new Date;return H(t.getFullYear(),t.getMonth()+1,t.getDate())},
E=t=>Date.parse(t+"T00:00:00Z")/864e5,Y=(t,e)=>new Date(Date.UTC(t,e,0)).getUTCDate();function h(t,e){let[i,s,n]=t.split(
"-").map(Number),c=i+Math.floor((s-1+e)/12),p=(s-1+e)%12+1;return H(c,p,Math.min(n,Y(c,p)))}function T(t){if(typeof t!="\
string"||!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(t))return!1;let[e,i,s]=t.split("-").map(Number);return i>=1&&i<=12&&s>=1&&s<=Y(
e,i)}let V=t=>t!==null&&typeof t=="object"&&!Array.isArray(t),J=t=>typeof t=="string"&&t.length<=80&&t.trim()&&!/[\u0000-\u001f\u007f]/.
test(t),Z=t=>typeof t=="string"&&t.length<=5e3&&t.trim(),A=t=>String(t).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;","\
>":"&gt;",'"':"&quot;","'":"&#39;"})[e]),w=t=>t.replaceAll("-","/");function z(t){if(!V(t)||t.format!=="standardbird-goa\
ls"||t.version!==1||!Array.isArray(t.goals))throw Error();let e=new Set,i=g(),s=O();for(let n of t.goals){if(!V(n)||typeof n.
id!="string"||!/^[a-f0-9]{32}$/.test(n.id)||e.has(n.id)||!J(n.title)||!T(n.start)||n.start>i||typeof n.done!="boolean"||
n.end!==null&&(!T(n.end)||n.end<h(n.start,3))||!V(n.entries))throw Error();e.add(n.id);for(let c of Object.keys(n.entries))
if(!T(c)||c<n.start||c>i||!Z(n.entries[c]))throw Error();s.goals.push({id:n.id,title:n.title,start:n.start,end:n.end,done:n.
done,entries:n.entries})}return s}let U=t=>t===null?O():z(JSON.parse(t)),at=()=>Array.from(crypto.getRandomValues(new Uint8Array(
16)),t=>t.toString(16).padStart(2,"0")).join(""),N=t=>t.end?E(t.end)-E(g()):1/0,q=t=>!t.done&&N(t)<=7,F=()=>window.dispatchEvent(
new Event("goalschange"));window.goalsDueCount=()=>{try{return U(localStorage.getItem(j)).goals.filter(q).length}catch{return 0}};
function W(t){let e=N(t);return t.done?"已完成":t.end?e<0?`已過期 ${-e} 天`:e===0?"今天到期":`剩 ${e} 天`:"\
不設期限"}function K(t,e,i){let s=document.createElement("a");s.href=URL.createObjectURL(new Blob([e],{type:i+";char\
set=utf-8"})),s.download=t,document.body.append(s),s.click(),s.remove(),setTimeout(()=>URL.revokeObjectURL(s.href),6e4)}
function rt(t){let e=new TextEncoder;function i(d){let m=0,l="";for(let $ of d){let u=e.encode($).length;m+u>75&&(l+=`\r
 `,m=1),l+=$,m+=u}return l}let s=t.title.replace(/[\\,;]/g,d=>"\\"+d),n=t.end.replaceAll("-",""),c=new Date().toISOString().
replace(/[-:]/g,"").replace(/\.\d{3}/,""),p=d=>["BEGIN:VALARM","ACTION:DISPLAY","TRIGGER:"+d,"DESCRIPTION:長期目標提醒｜"+
s,"END:VALARM"];return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Standard Goblin Mode//Happy Tips//ZH-TW","BEGIN:VEVENT",
"UID:"+t.id+"@standardbird.local","DTSTAMP:"+c,"DTSTART:"+n+"T090000","DTEND:"+n+"T093000","SUMMARY:目標到期｜"+s,...p(
"-P7D"),...p("-P1D"),...p("PT0S"),"END:VEVENT","END:VCALENDAR",""].map(i).join(`\r
`)}function ot(t){let e=t?t.start:g(),i=t?t.end:h(e,3);return`<form class="g-card g-editor" id="g-form" novalidate>
      <h2>${t?"編輯目標":"新增目標"}</h2>
      <label for="g-title">想完成什麼事？</label>
      <input id="g-title" name="title" maxlength="80" value="${A(t?.title||"")}" required
        placeholder="例如，每週跑步兩次" autocomplete="off" spellcheck="false">
      <p class="g-label">從 ${w(e)} 開始</p>
      <div class="g-presets" role="group" aria-label="設定期限">
        ${[[3,"3 個月"],[6,"6 個月"],[12,"1 年"],[0,"不設期限"]].map(([s,n])=>`<button type="button" data-month\
s="${s}" aria-pressed="${i===(s?h(e,s):null)}">${n}</button>`).join("")}
      </div>
      <label for="g-end">預計完成日</label>
      <div class="g-end-field">
        <input id="g-end" name="end" type="date" min="${h(e,3)}" value="${i||""}" ${i?"required":"disabled"}>
      </div>
      <p class="g-note" id="g-hint">${Q(!!i)}</p>
      <div class="g-actions">
        <button class="g-primary" type="submit">${t?"儲存變更":"建立目標"}</button>
        <button type="button" data-act="cancel">取消</button>
        ${t?'<button type="button" class="g-danger" data-act="delete">刪除目標</button>':""}
      </div></form>`}let Q=t=>t?"至少 3 個月，可自訂日期。到期前 7 天站內提醒。":"隨時都可以回來設定完成日。";
function it(t,e,i,s){let n=Object.keys(e.entries).sort().reverse(),c=e.entries[i],p=E(g())-E(e.start),d=e.end?E(e.end)-E(
e.start):0,m=t.filter(l=>l.id!==e.id&&q(l));return`<div class="g-bar">
        <select id="g-switch" aria-label="切換目標">${t.map(l=>`<option value="${l.id}" ${l===e?"selected":""}>${A(l.
title)} · ${W(l)}</option>`).join("")}</select>
        <button type="button" data-act="add">＋ 新增目標</button>
      </div>
      ${m.length?`<button type="button" class="g-alert" data-act="next-due" data-id="${m[0].id}">另有 ${m.length} 個目標即\
將到期或已過期，前往查看</button>`:""}
      <div class="g-grid">
        <section class="g-plan">
          <span class="g-tag" ${q(e)?'role="status"':""}>${W(e)}</span>
          <h2>${A(e.title)}</h2>
          <p class="g-note">${w(e.start)} ${e.end?"至 "+w(e.end):"開始"}</p>
          ${d&&!e.done?`<progress aria-label="已經過的天數" value="${Math.min(p,d)}" max="${d}"></progress>`:""}
          <p class="g-count">${n.length} 天日誌${e.done?"":"　·　第 "+(p+1)+" 天"}</p>
          <div class="g-actions"><button type="button" data-act="edit">編輯目標</button>
          <button type="button" data-act="done">${e.done?"重新開啟":"標記完成"}</button></div>
          ${!e.done&&e.end&&N(e)>=0?'<button type="button" class="g-calendar" data-act="ics">下載行事曆提醒</button><p class="g\
-note">匯入行事曆並開啟通知，設定到期前 7 天、前 1 天和當天上午 9 點提醒。更改目標後需手動更新行事曆。</p>':
""}
        </section>
        <div>
          <form class="g-card" id="g-journal">
            <div class="g-date"><h2><label for="g-day">每日日誌</label></h2>
              <input type="date" id="g-day" value="${i}" min="${e.start}" max="${g()}" required></div>
            <textarea id="g-text" aria-label="日誌內容" rows="5" maxlength="5000" placeholder="今天往目標靠近了哪一步？" autocomplete="o\
ff" spellcheck="false" required>${A(c||"")}</textarea>
            <div class="g-actions">
              <button class="g-primary" type="submit">${c?"更新日誌":"儲存日誌"}</button>
              ${i!==g()?'<button type="button" data-act="today">回到今天</button>':""}
              ${c?'<button type="button" class="g-danger" data-act="remove">刪除這篇</button>':""}
            </div>
          </form>
          ${n.length?`<section class="g-history">
            <h3>日誌回顧</h3>${n.slice(0,s).map(l=>`
              <button type="button" data-date="${l}" aria-label="查看或編輯 ${l} 的日誌">
                <time datetime="${l}">${w(l)}</time><span>${A(e.entries[l])}</span>
              </button>`).join("")}
            ${n.length>s?'<button type="button" data-act="more">顯示更多日誌</button>':""}
          </section>`:""}
        </div>
      </div>`}let L,X,D=!1,_=g(),x=()=>!D||confirm("有尚未儲存的內容，確定要捨棄嗎？");window.addEventListener(
"beforeunload",t=>{D&&(t.preventDefault(),t.returnValue=!0)});let tt=()=>{_=g(),L?.isConnected&&X(),F()};window.addEventListener(
"storage",t=>{(!t.key||t.key===j)&&tt()});let et=()=>{g()!==_&&tt()};document.addEventListener("visibilitychange",et),setInterval(
et,6e4),window.renderGoals=function(e){if(D&&L){e.replaceChildren(L);return}let i=document.createElement("section");i.className=
"goals",e.replaceChildren(i),L=i;let s,n,c,p,d,m,l,$,u=a=>i.querySelector(a),v=()=>n.find(a=>a.id===p);function y(a,r=!1){
let o=u("#g-message");o.textContent=a,o.classList.toggle("g-error",r),a&&o.scrollIntoView({block:"nearest"})}function I(a){
try{s=localStorage.getItem(j),n=U(s).goals,$=""}catch{n=[],$="無法讀取本機資料。請檢查瀏覽器儲存權限，或先匯出原檔，再從備份還原。"}
n.sort((r,o)=>Number(r.done)-Number(o.done)||N(r)-N(o)),p=n.find(r=>r.id===a)?.id||n[0]?.id,c=p?"journal":"add",d=g(),m=
5}function S(a=""){D=!1,l=c==="edit"?v().start:g(),i.innerHTML=`<div class="g-heading mast"><div><h1>長期目標</h1>
          <p>給自己一段時間，<span>記下每天的小進步。</span></p></div><img src="kai-sm.webp" width="576" height="576" alt=""></div>
        <p id="g-message" role="status" aria-live="polite"></p>
        ${$?"":c==="journal"?it(n,v(),d,m):ot(c==="edit"?v():null)}
        <footer class="g-backup"><p class="g-note">目標和日誌只存在這個瀏覽器。換機前請下載備份。檔案未加密，不含收藏，請妥善保管。</p>
          <div class="g-actions">
            ${s!=null?`<button type="button" data-act="export">${$?"匯出原檔":"下載備份"}</button>`:""}
            <button type="button" data-act="import">還原備份</button>
            <button type="button" data-privacy>隱私與安全</button>
            <input id="g-file" type="file" accept=".json,application/json" hidden>
          </div></footer>`,n.length||u('[data-act="cancel"]')?.remove(),y($||a,!!$)}function k(a,r,o,f=g()){try{if(localStorage.
getItem(j)!==s){y("其他分頁已更新資料。請先複製尚未儲存的文字，再重新整理。",!0);return}localStorage.
setItem(j,JSON.stringify(z({...O(),goals:a})))}catch{y("儲存失敗，請檢查日期、儲存權限與空間。原有資料已保留。",
!0);return}I(r),d=f,S(o),F()}let R=(a,r,o)=>k(n.map(f=>f.id===a.id?a:f),a.id,r,o);function G(a){if(!T(a)||a<v().start||a>
g()){u("#g-day").value=d,y("日誌日期需介於目標開始日與今天之間。",!0);return}if(!x()){u("#g-day").value=
d;return}d=a,S(),u("#g-text").focus()}async function st(a){let r=a.files[0];if(r){a.value="";try{if(r.size>20*1024*1024)
throw Error();let o=await r.arrayBuffer();if(!a.isConnected)return;let f=U(new TextDecoder("utf-8",{fatal:!0}).decode(o)).
goals,C=f.reduce((P,b)=>P+Object.keys(b.entries).length,0);x()&&confirm(`備份含 ${f.length} 個目標、${C} 篇日誌。還原會覆\
蓋目前資料，確定已另存需要的內容？`)&&k(f,null,"已還原備份。")}catch{a.isConnected&&y("備份格式或日期有誤，\
或檔案大於 20 MB。原有資料已保留。",!0)}}}function nt(a){let r=u("#g-end");a!=null&&(r.disabled=!a,r.required=
!!a,r.value=a?h(l,a):"",u("#g-hint").textContent=Q(!!a));for(let o of i.querySelectorAll("[data-months]")){let f=Number(
o.dataset.months);o.setAttribute("aria-pressed",f?r.value===h(l,f):r.disabled)}D=!0}i.addEventListener("input",a=>{["g-t\
ext","g-title","g-end"].includes(a.target.id)&&(D=!0),a.target.id==="g-end"&&nt()}),i.addEventListener("change",a=>{let r=a.
target;if(r.id==="g-day"&&G(r.value),r.id==="g-switch"){if(!x()){r.value=p;return}I(r.value),S()}r.id==="g-file"&&st(r)}),
i.addEventListener("submit",a=>{if(a.preventDefault(),a.target.id==="g-form"){let r=u("#g-title").value.trim(),o=u("#g-e\
nd").disabled?null:u("#g-end").value;if(!J(r)){y("請輸入 1 到 80 字的目標。",!0),u("#g-title").focus();return}if(o!==
null&&(!T(o)||o<h(l,3))){y(`請選擇 ${w(h(l,3))} 當天或之後，或選「不設期限」。`,!0);return}if(c==="edi\
t")R({...v(),title:r,end:o},"已更新目標。");else{let f=at();k([{id:f,title:r,start:l,end:o,done:!1,entries:{}},...n],
f,"目標已建立，寫下今天的第一步吧。")}}else if(a.target.id==="g-journal"){let r=u("#g-text").value.trim();
if(!Z(r)){y("請輸入 1 到 5,000 字的日誌。",!0);return}if(u("#g-day").value!==d){y("請重新選擇日誌日期。",
!0);return}R({...v(),entries:{...v().entries,[d]:r}},`已儲存 ${w(d)} 的日誌。`,d)}}),i.addEventListener("click",a=>{
let r=a.target.closest('button[type="button"]');if(!r)return;let{act:o,months:f,date:C,id:P}=r.dataset,b=v();if(f!=null)
return nt(Number(f));if(C)return G(C);if(o==="export")return K(`快樂日誌-${g()}.json`,s,"application/json");if(o==="\
import")return u("#g-file").click();if(o==="ics")return K(`目標提醒-${b.end}.ics`,rt(b),"text/calendar");if(o==="tod\
ay")return G(g());if(o==="remove"){if(!confirm(`確定刪除 ${w(d)} 的日誌？`))return;let M={...b.entries};return delete M[d],
R({...b,entries:M},"已刪除日誌。",d)}if(o==="delete"){confirm(`確定刪除「${b.title}」和其中 ${Object.keys(
b.entries).length} 篇日誌？刪除後無法復原。`)&&k(n.filter(M=>M.id!==p),null,"已刪除目標。");return}if(x()){
if(o==="done"){confirm(`確定${b.done?"重新開啟":"完成"}「${b.title}」？日誌會保留。`)&&R({...b,done:!b.
done},b.done?"已重新開啟目標。":"完成了！記得替自己慶祝。");return}o==="next-due"&&I(P),(o==="add"||
o==="edit")&&(c=o),o==="cancel"&&(c="journal"),o==="more"&&(m+=10),S(),c!=="journal"&&u("#g-title").focus()}}),X=()=>{if(D){
y("日期或其他分頁的資料有更新，請留意尚未儲存的內容。");return}I(p),S()},I(),S()}})();})();
