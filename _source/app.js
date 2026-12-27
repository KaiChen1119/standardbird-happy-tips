import { readTips } from './data.js';
(async () => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const main = $('#main');
  const poster = $('.draw'), drawn = $('#drawn'), roll = $('#roll');
  const viewport = $('.viewport');
  const nav = $('nav');
  const mobile = matchMedia('(max-width:820px)');
  const visual = window.visualViewport;
  const textField='#query, #g-title, #g-text';
  // 鍵盤可能同時縮短並上推可見區域。導覽與內容一起對齊可見範圍。
  let frame, settle;
  function syncViewport(){
    const body=document.body;
    if(!mobile.matches || !visual || Math.abs(visual.scale-1)>=.01 || visual.height<=0){
      body.style.removeProperty('--visible-height');
      body.style.removeProperty('--visible-top');
      body.removeAttribute('data-keyboard');
      return;
    }
    const hidden=document.documentElement.clientHeight-visual.height;
    const top=Math.max(0,Math.min(hidden,visual.pageTop));
    body.style.setProperty('--visible-height',visual.height+'px');
    body.style.setProperty('--visible-top',top+'px');
    const field=document.activeElement;
    const typing=field?.matches(textField);
    body.toggleAttribute('data-keyboard',typing && hidden>100);
    if(!typing)return;
    // 只移動內層捲動區，不把整張網頁捲出鍵盤上方。
    const box=field.getBoundingClientRect(), area=viewport.getBoundingClientRect();
    const margin=14;
    if(box.bottom>area.bottom-margin) viewport.scrollTop+=box.bottom-area.bottom+margin;
    else if(box.top<area.top+margin) viewport.scrollTop+=box.top-area.top-margin;
  }
  function scheduleViewport(){
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(syncViewport);
  }
  function focusChanged(event){
    if(!event.target.matches(textField))return;
    scheduleViewport();
    clearTimeout(settle);
    settle=setTimeout(scheduleViewport,400);
  }
  // 保留同一份導覽與表單。手機導覽和可捲動區並列，桌機則放回頁首。
  function placeNav(){
    if(mobile.matches) document.body.prepend(nav);
    else $('#saved').before(nav);
    syncViewport();
  }
  placeNav();
  mobile.addEventListener('change',placeNav);
  for(const target of [window,visual]){
    target?.addEventListener('resize',scheduleViewport);
    target?.addEventListener('scroll',scheduleViewport,{passive:true});
  }
  document.addEventListener('focusin',focusChanged);
  document.addEventListener('focusout',focusChanged);
  window.addEventListener('pageshow',scheduleViewport);
  const icons = {
    save:'<path d="M5.5 21V5Q5.5 3 8 3h8q2.5 0 2.5 2v16L12 16.8Z"/>',
    shuffle:'<path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 4.2-2.9m5.5-7.8Q16 6 18 6h3m-3-3 3 3-3 3"/>',
    library:'<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
    flag:'<path d="M5 22V4c6-4 8 3 15-1v11c-7 4-9-3-15 1"/>',
    play:'<rect x="1" y="4.4" width="22" height="15.2" rx="4.5" fill="currentColor" stroke="none"/><path d="M10 8.6v6.8l6-3.4Z" fill="var(--cut,#fffaf0)" stroke="none"/>',
    help:'<circle cx="12" cy="12" r="9.3"/><path d="M9 9a3 3 0 1 1 4 2.8q-1 .4-1 1.8M12 17v.1"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    out:'<path d="M5 19 18 6M6.5 6H18v11.5"/>',
    search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
    pin:'<path d="M19.5 10C19.5 16 12 22 12 22S4.5 16 4.5 10a7.5 7.5 0 0 1 15 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    dice:'<g transform="rotate(-14 12 12)"><rect x="2.5" y="2.5" width="19" height="19" rx="4" fill="currentColor" stroke="none"/><path d="M7.6 7.6h.1m8.7 8.8h.1M7.6 16.4h.1m8.7-8.8h.1M12 12h.1" stroke="var(--ink)" stroke-width="3.2"/></g>',
  };
  const icon = name => '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">'+icons[name]+'</svg>';
  document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
  const escape = s => String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const key = 'standardbird.happytips.saved.v1';
  const tips=window.SB_TIPS=await fetch('tips.js',{redirect:'error'}).then(readTips).catch(()=>[]);
  const ids=new Set(tips.map(t=>t.id));
  function loadSaved(){
    try{
      const list=JSON.parse(localStorage.getItem(key));
      if(Array.isArray(list))return new Set(list.filter(id=>ids.has(id)));
    }catch{}
    return new Set();
  }
  let saved = loadSaved();
  $('#saved').disabled=!tips.length;
  $('#saved b').textContent = saved.size;
  let timeout;
  function notice(message){
    $('.notice').textContent = message;
    clearTimeout(timeout);
    timeout=setTimeout(()=>$('.notice').textContent='',2200);
  }
  function updateSaved(button){
    $('#saved b').textContent = saved.size;
    const buttons=button?[button]:main.querySelectorAll('[data-save]');
    buttons.forEach(btn=>{
      const on = saved.has(btn.dataset.save);
      btn.setAttribute('aria-pressed',String(on));
      btn.setAttribute('aria-label',on?'移除收藏':'加入收藏');
      btn.title=btn.getAttribute('aria-label');
    });
  }
  window.addEventListener('storage',ev=>{
    if(ev.key===key||!ev.key){saved=loadSaved(); if($('#results')&&filter.only)results();else updateSaved();}
  });
  function showDue(){
    const n = window.goalsDueCount();
    $('#due').hidden = !n;
    $('#due').textContent = n;
    $('#due').setAttribute('aria-label',n+' 個目標即將到期或已到期');
  }
  window.addEventListener('goalschange',showDue);
  showDue();
  function showInfo(privacy){
    const dialog=$('dialog');
    $('#about-title').textContent=privacy?'隱私與資料安全':'收錄與使用說明';
    $('#guide').hidden=privacy;
    $('#privacy-info').hidden=!privacy;
    dialog.showModal();
    dialog.scrollTop=0;
  }
  $('#about').onclick=()=>showInfo(false);
  $('#privacy').onclick=()=>showInfo(true);
  $('#coverage').textContent='目前收錄 '+new Set(tips.map(t=>t.video)).size+' 集、'+tips.length+' 則分享。全系列正在逐集整理，只有核對過講者、內容與影片時間的分享會放進來。';
  const two=n=>String(n).padStart(2,'0');
  const clock=t=>(t>=3600?Math.floor(t/3600)+':':'')+two(Math.floor(t/60)%60)+':'+two(t%60);
  function related([label,value],map=false){
    try{
      if(!value.trim())return '';
      const url=map?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(value):value;
      const u=new URL(url);
      if(u.protocol!=='https:'||u.username||u.password)return '';
      return `<a class="related" target="_blank" rel="noopener noreferrer" href="${escape(u.href)}">${map?icon('pin'):''}${escape(label)}${icon('out')}</a>`;
    }catch{return ''}
  }
  function card(t,hero=false){
    const href='https://www.youtube.com/watch?v='+t.video+'&amp;t='+t.at+'s';
    const no=String(t.no).padStart(3,'0');
    const links=(t.places||[]).map(p=>related(p,true)).concat((t.links||[]).map(p=>related(p))).join('');
    return `<article class="ticket ${hero?'picked':''}">
      <div class="ticket-head"><span class="tag">${escape(t.category)}</span><span class="number">TIP NO. ${no}</span>
      <button type="button" data-save="${t.id}" aria-label="加入收藏">${icon('save')}</button></div>
      <div class="tip-body"><h2>${escape(t.title)}</h2>
      ${t.category==='書籍'?'':'<p>'+escape(t.text)+'</p>'}
      ${links?'<div class="places">'+links+'</div>':''}</div>
      <div class="speaker"><b>${escape(t.name)}</b><span>${escape(t.byline)}</span></div>
      <div class="cut" aria-hidden="true"></div>
      <div class="episode"><b>${escape(t.episode)}</b><span>${escape(t.episodeTitle)}</span></div>
      <a class="listen" href="${href}" target="_blank" rel="noopener noreferrer">${icon('play')}想要聽原檔<time>${clock(t.at)}</time>${icon('out')}</a>
    </article>`;
  }
  let pool=[],current;
  function choose(){
    if(!pool.length)pool=tips.filter(t=>t!==current||tips.length===1);
    current=pool.splice(Math.floor(Math.random()*pool.length),1)[0];
    drawn.innerHTML=card(current,true);
    updateSaved();
  }
  function draw(){
    if(!poster.isConnected)main.replaceChildren(poster);
    if(current)updateSaved();else choose();
  }
  roll.disabled=!tips.length;
  roll.onclick=()=>{
    choose();
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    poster.querySelectorAll('img').forEach((img,i)=>{
      img.getAnimations().forEach(a=>a.cancel());
      img.animate([{translate:'0 0'},{translate:'0 -6%',rotate:(i?4:-4)+'deg',offset:.4},{translate:'0 0'}],
        {duration:340,delay:i*55,easing:'ease-out'});
    });
  };
  const defaults=()=>({q:'',category:'',job:'',only:false});
  let filter=defaults();
  const norm=s=>s.normalize('NFKC').replaceAll('臺','台').replace(/\s/g,'').toLowerCase();
  const searchText=new Map();
  function matches(t,q){
    if(!q)return true;
    if(!searchText.has(t))searchText.set(t,norm([t.name,t.byline,t.episode,t.episodeTitle,t.title,t.text,t.category,...t.jobs,
      ...(t.places||[]).flat(),...(t.links||[]).map(l=>l[0])].join(' ')));
    return searchText.get(t).includes(q);
  }
  function results(){
    const q=norm(filter.q);
    const rows=tips.filter(t=>(!filter.only||saved.has(t.id))&&(!filter.job||t.jobs.includes(filter.job))
      &&(!filter.category||t.category===filter.category)&&matches(t,q));
    $('#found').textContent='共 '+rows.length+' 則';
    $('#only').setAttribute('aria-pressed',String(filter.only));
    $('#results').innerHTML=rows.length ? rows.map(t=>card(t)).join('') : '<div class="empty"><h2>'+(filter.only&&!saved.size?'還沒有收藏':'找不到這樣的 Tips')+'</h2><p>'+(filter.only&&!saved.size?'點卡片右上角的書籤，就能留住喜歡的分享。':'換個關鍵字，或清除篩選再試一次。')+'</p><button type="button" data-reset>看全部 Tips</button></div>';
    updateSaved();
  }
  function library(){
    const options=(values,v)=>[...new Set(values)].map(s=>'<option '+(v===s?'selected':'')+'>'+escape(s)+'</option>').join('');
    main.innerHTML=`<section class="library">
      <div class="lib-top mast"><h1>翻找 <i>Tips</i></h1><span id="found" aria-live="polite"></span><img src="wei-sm.webp" width="576" height="576" alt=""></div>
      <div class="tools">
        <label class="search">${icon('search')}<input type="search" placeholder="找人名、集數或關鍵字" aria-label="搜尋 Tips" id="query" value="${escape(filter.q)}"></label>
        <label><span>分享者職業</span><select id="job"><option value="">全部職業</option>${options(tips.flatMap(t=>t.jobs),filter.job)}</select></label>
        <label><span>Tips 類別</span><select id="category"><option value="">全部類別</option>${options(tips.map(t=>t.category),filter.category)}</select></label>
        <button id="only" type="button">${icon('save')}只看收藏</button>
        <button type="button" data-reset>清除篩選</button>
      </div>
      <div id="results"></div>
    </section>`;
    $('#only').onclick=()=>{filter.only=!filter.only;results();};
    $('#query').oninput=e=>{filter.q=e.target.value;results();};
    for(const id of ['job','category'])$('#'+id).onchange=e=>{filter[id]=e.target.value;results();};
    results();
  }
  main.addEventListener('click',event=>{
    if(event.target.closest('[data-privacy]'))return showInfo(true);
    if(event.target.closest('[data-reset]')){filter=defaults();library();return}
    const btn=event.target.closest('[data-save]');
    if(!btn)return;
    const id=btn.dataset.save;
    const on=!saved.has(id);
    if(on)saved.add(id);else saved.delete(id);
    try{localStorage.setItem(key,JSON.stringify([...saved]));notice(on?'已加入收藏':'已移除收藏');}
    catch{notice('無法寫入裝置，這次變更只保留到關閉頁面。');}
    if(filter.only&&$('#results'))results();else updateSaved(btn);
  });
  const screens={draw,library,goals:()=>window.renderGoals(main)};
  function route(){
    const name=Object.hasOwn(screens,location.hash.slice(1))?location.hash.slice(1):'draw';
    document.body.dataset.screen=name;
    document.querySelectorAll('nav a').forEach(a=>{
      if(a.hash==='#'+name)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    });
    document.title=({draw:'快樂 Tips',library:'翻找 Tips',goals:'長期目標與日誌'})[name]+'｜標準鳥生活';
    if(tips.length||name==='goals')screens[name]();
    else main.innerHTML='<div class="empty"><h2>暫時無法載入分享</h2><p>請確認網路後重新整理。目標和日誌仍可使用。</p></div>';
    viewport.scrollTop=0;
    window.scrollTo(0,0);
  }
  $('#saved').onclick=()=>{
    filter={...defaults(),only:true};
    if(location.hash==='#library')route();else location.hash='library';
  };
  window.addEventListener('hashchange',route);
  route();
  if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
