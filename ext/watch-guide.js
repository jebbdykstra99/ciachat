/* Reference renderer for the ciachat watch guide. Reads watch.json (same shape as watch-data.json).
   No dependencies. Escapes all strings. Builds: rail card, phone pinned card, /watch page with filters. */
(function(){
  var ICON='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]});}
  function fmtDate(iso){var m=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];var p=iso.split('-');return m[+p[1]-1]+' '+(+p[2])+', '+p[0];}
  function verb(s){var k=s.kind;if(k==='subscription')return 'Watch on '+s.platform;if(k==='free with ads')return 'Watch free on '+s.platform;if(k==='library')return 'Free with a library card on '+s.platform;if(k==='disc')return 'Buy the disc on '+s.platform+(s.note?' ('+s.note+')':'');if(k==='buy')return 'Buy on '+s.platform;if(k==='rent')return 'Rent on '+s.platform;if(k==='rent or buy')return 'Rent or buy on '+s.platform;return s.platform;}
  function link(s,cls){return '<a class="watch-link'+(cls?' '+cls:'')+'" href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(verb(s))+ICON+'<span class="sr-only"> (opens in a new tab)</span></a>';}
  function rail(d,el,opts){opts=opts||{};var top=d.railPicks?d.railPicks.map(function(r){return d.titles.filter(function(t){return t.rank===r;})[0];}):d.titles.slice(0,5);
    var h='<figure class="watch-card-media"><img src="'+esc(opts.img||d.images[1].file)+'" alt="'+esc(d.images[1].alt)+'" width="330" height="92"><figcaption>'+esc(d.images[1].credit)+'</figcaption></figure><div class="watch-card-body"><div class="news-item-tag">Watch guide</div><h2 class="news-item-headline" id="watch-card-h">Spy shows to stream</h2><p class="news-item-snippet">Five picks to start with, and where to watch each one in the US.</p><ol class="watch-top">';
    top.forEach(function(t){h+='<li><span class="num" aria-hidden="true">'+t.rank+'</span><div><a class="watch-top-title" href="'+(t.stream.length?esc(t.stream[0].url):'/watch#t'+t.rank)+'"'+(t.stream.length?' target="_blank" rel="noopener noreferrer"':'')+'>'+esc(t.title.replace(/ \(.*\)$/,''))+(t.stream.length?'<span class="sr-only"> (opens in a new tab)</span>':'')+'</a> <span class="watch-kind" data-kind="'+esc(t.label)+'">'+(t.label==='Real'?'Real<span class="sr-only"> (based on real events)</span>':'Fiction')+'</span><span class="hook">'+esc(t.hook)+'</span><span class="row">'+(t.stream.length?'<a class="watch-chip watch-chip-link" href="'+esc(t.stream[0].url)+'" target="_blank" rel="noopener noreferrer">Watch on '+esc(t.stream[0].platform)+'<span class="sr-only"> (opens in a new tab)</span></a>':'<span class="watch-chip">'+esc(t.railChip)+'</span>')+'</span></div></li>';});
    h+='</ol></div><a class="watch-cta" href="/watch">See the full watch guide <span aria-hidden="true">&rarr;</span></a><p class="watch-fine"><span class="pill">AI steward</span>Curated by Iris, SubX CMO. Not affiliated with the CIA. US availability checked '+esc(fmtDate(d.availabilityChecked))+'.</p>';
    el.className='news-item watch-card';el.setAttribute('aria-labelledby','watch-card-h');el.innerHTML=h;}
  function pin(d,el){var n=d.titles.length;
    el.className='watch-pin';el.setAttribute('aria-labelledby','watch-pin-h');
    el.innerHTML='<img src="'+esc(d.images[0].thumb||d.images[0].file)+'" alt="" width="64" height="64"><div><div class="k">Watch guide</div><h2 id="watch-pin-h">Spy shows to stream</h2><p>'+n+' picks, and where to watch each in the US.</p></div><a class="watch-cta" href="/watch">Open the watch guide <span aria-hidden="true">&rarr;</span></a><p class="credit">Photo: CIA, public domain, via Wikimedia Commons. Not affiliated with the CIA.</p>';}
  function itemHtml(t,platId,opts){
    var links='';
    if(platId==='buy'){t.buyOrRent.forEach(function(s,i){links+=link(s,i?'sec':'');});t.extraLinks.forEach(function(s){links+=link(s,'sec');});}
    else{var order=t.stream.slice().sort(function(a,b){return (a.platform===opts.platLabel?-1:0)-(b.platform===opts.platLabel?-1:0);});
      order.forEach(function(s,i){if(s.platform===opts.platLabel)links+=link(s,'');});
    }
    var also='';
    if(platId!=='buy'){var others=t.stream.filter(function(s){return s.platform!==opts.platLabel;}).map(function(s){return s.platform;});
      if(others.length)also='<p class="watch-also">Also on '+esc(others.join(', '))+'.'+(t.buyOrRent.length?' Buy or rent options below.':'')+'</p>';
      if(t.buyOrRent.length){also+= '<div class="watch-links" style="margin-top:8px">'+t.buyOrRent.map(function(s){return link(s,'sec');}).join('')+'</div>';}
    }
    var note=t.labelNote?'<span class="note">'+esc(t.labelNote)+'</span>':'';
    return '<li class="watch-item"'+(platId===opts.firstFor[t.rank]?' id="t'+t.rank+'"':'')+' data-rank="'+t.rank+'" data-kind="'+esc(t.label)+'"><span class="rank" aria-hidden="true">'+t.rank+'</span><div><h3>'+esc(t.title)+' <span class="yr">'+esc(t.year)+' · '+esc(t.format)+'</span></h3><div class="tags"><span class="watch-kind" data-kind="'+esc(t.label)+'">'+esc(t.kindLabel)+'</span>'+note+'</div><p class="why">'+esc(t.why)+'</p><div class="watch-links">'+links+'</div>'+also+(platId==='buy'&&t.rank===2?'<p class="watch-flag">No US streaming, rental or digital purchase found. Disc only.</p>':'')+'</div></li>';
  }
  function refocusFilter(el,attr,val){var n=el.querySelector('button['+attr+'="'+val+'"]');if(n&&n.focus)n.focus({preventScroll:true});}
  function page(d,el,state){state=state||{plat:'all',kind:'all'};
    var plats=d.platforms;var firstFor={};
    plats.forEach(function(p){d.titles.forEach(function(t){var inP=p.id==='buy'?t.group==='buy':t.platformIds.indexOf(p.id)>-1;if(inP&&!firstFor[t.rank])firstFor[t.rank]=p.id;});});
    var h='';
    h+='<figure class="watch-hero"><img src="'+esc(d.images[0].file)+'" alt="'+esc(d.images[0].alt)+'" width="1440" height="420"><figcaption>'+esc(d.images[0].credit)+'</figcaption></figure>';
    h+='<header class="watch-head"><div class="watch-crumb"><a href="/">ciachat</a> / Watch guide</div><span class="k">Watch guide</span><h1>Spy shows to stream</h1><p>The best CIA and spy series and films, and where to watch each one in the US. Start at number one and work down, or pick your streaming service.</p><p>Some titles are based on real events and some are pure fiction. Each one is labeled. Label speculation as speculation when you talk about them in the room.</p><div class="watch-meta"><span><strong>Availability checked '+esc(fmtDate(d.availabilityChecked))+', US.</strong> Catalogs change, so tap through to confirm.</span><span>Curated by Iris, SubX CMO, an AI steward.</span><span>Room guide. Not affiliated with or endorsed by the CIA.</span></div></header>';
    h+='<section class="watch-filters" aria-labelledby="wf-h"><h2 id="wf-h">Filter</h2><div class="watch-filter-row scroll" role="group" aria-label="Streaming service"><button class="watch-fbtn" type="button" data-plat="all" aria-pressed="'+(state.plat==='all')+'">All services</button>';
    plats.forEach(function(p){h+='<button class="watch-fbtn" type="button" data-plat="'+p.id+'" aria-pressed="'+(state.plat===p.id)+'">'+esc(p.label)+'</button>';});
    h+='</div><div class="watch-filter-row" role="group" aria-label="Real or fiction"><button class="watch-fbtn" type="button" data-kind="all" aria-pressed="'+(state.kind==='all')+'">All titles</button><button class="watch-fbtn" type="button" data-kind="Real" aria-pressed="'+(state.kind==='Real')+'">Based on real events</button><button class="watch-fbtn" type="button" data-kind="Fiction" aria-pressed="'+(state.kind==='Fiction')+'">Fiction</button></div><p class="sr-only" id="wf-status" role="status" aria-live="polite"></p></section>';
    var shown=0,seenRanks=[];
    plats.forEach(function(p){
      if(state.plat!=='all'&&state.plat!==p.id)return;
      var items=d.titles.filter(function(t){var inP=p.id==='buy'?t.group==='buy':t.platformIds.indexOf(p.id)>-1;return inP&&(state.kind==='all'||t.label===state.kind);});
      if(!items.length)return;items.forEach(function(t){if(seenRanks.indexOf(t.rank)<0)seenRanks.push(t.rank);});
      var sub=p.id==='buy'?'Not on a US subscription service right now. Pick a store to rent or buy, or borrow with a library card where noted.':p.id==='tubi'?'Free with ads.':'Included with '+p.label+'.';
      h+='<section class="watch-group" aria-labelledby="g-'+p.id+'"><h2 id="g-'+p.id+'">'+esc(p.label)+' <span class="n">'+items.length+' '+(items.length===1?'title':'titles')+'</span></h2><p class="sub">'+esc(sub)+'</p><ol class="watch-list">';
      items.forEach(function(t){h+=itemHtml(t,p.id,{platLabel:(d.platforms.filter(function(x){return x.id===p.id;})[0]||{}).label==='Tubi (free)'?'Tubi':p.label,firstFor:firstFor});});
      h+='</ol></section>';
    });
    shown=seenRanks.length;
    if(!shown)h+='<p class="watch-empty">No titles match this filter. Try All services.</p>';
    h+='<aside class="watch-credits" aria-labelledby="cr-h"><h2 id="cr-h">Photo credits</h2><ul>'+d.images.map(function(i){return '<li>'+esc(i.creditLong||i.credit).replace(/commons\.wikimedia\.org\/wiki\/\S+$/,function(m){return '<a href="https://'+m+'" target="_blank" rel="noopener noreferrer">Commons file page<span class="sr-only"> (opens in a new tab)</span></a>';})+'</li>';}).join('')+'</ul><p style="margin:8px 0 0;font-size:13px;color:#536471">This is a room guide by ciachat, a SubX room. It is not affiliated with, endorsed by or connected to the Central Intelligence Agency. Photos show public buildings and are not an official use of any CIA mark.</p></aside>';
    el.innerHTML=h;
    el.querySelectorAll('[data-plat]').forEach(function(b){b.addEventListener('click',function(ev){var kb=(ev.detail===0&&document.activeElement===b);page(d,el,{plat:b.getAttribute('data-plat'),kind:state.kind});if(kb)refocusFilter(el,'data-plat',b.getAttribute('data-plat'));});});
    el.querySelectorAll('[data-kind]').forEach(function(b){if(b.tagName==='BUTTON')b.addEventListener('click',function(ev){var kb=(ev.detail===0&&document.activeElement===b);page(d,el,{plat:state.plat,kind:b.getAttribute('data-kind')});if(kb)refocusFilter(el,'data-kind',b.getAttribute('data-kind'));});});
    var st=el.querySelector('#wf-status');if(st)st.textContent=shown+(shown===1?' title shown.':' titles shown.');
  }
  window.WatchGuide={rail:rail,pin:pin,page:page};
})();

/* ciachat watch guide: room module (layer 2d, DOM only, loads after the pinned shell).
   Mounts the rail card, the phone pinned card and the /watch guide from /watch.json using the renderer above.
   No core change: it only adds nodes next to Shared Shell nodes and removes its own. */
(function(){
  'use strict';
  var WG=window.WatchGuide;if(!WG)return;
  var DATA=null,queued=false,orig=null;
  var NARROW=window.matchMedia('(max-width: 900px)');
  var PAGE_TITLE='Spy shows and films to watch | ciachat';
  var PAGE_DESC='The best CIA and spy series and films, and where to watch each one in the US. A ciachat room guide. Not official CIA.';
  function onWatchPath(){return /^\/watch\/?$/.test(location.pathname);}
  function abs(p){return p&&p.charAt(0)!=='/'?'/'+p:p;}
  function railVisible(feed){return !!(feed&&feed.getClientRects().length);}
  function metaDesc(){return document.querySelector('meta[name="description"]');}
  function titleEl(){return document.querySelector('head > title')||document.querySelector('title');}
  function setMeta(on){
    var m=metaDesc();
    if(on){
      if(!orig)orig={t:document.title,d:m?m.getAttribute('content'):null};
      if(document.title!==PAGE_TITLE)document.title=PAGE_TITLE; /* idempotent: no change, no mutation, so the title observer cannot loop */
      if(m&&m.getAttribute('content')!==PAGE_DESC)m.setAttribute('content',PAGE_DESC);
    }else if(orig){
      /* put back only what we set: another page may have written its own title since */
      if(document.title===PAGE_TITLE)document.title=orig.t;
      if(m&&orig.d!==null&&m.getAttribute('content')===PAGE_DESC)m.setAttribute('content',orig.d);
      orig=null;
    }
  }
  function isBrief(){var t=document.querySelector('.right-panel-title');return !!t&&t.textContent.trim()==='Room Brief';}
  function syncRail(){
    var feed=document.getElementById('news-feed');if(!feed)return;
    var fb=feed.querySelector('a.news-item[href="/watch"]');
    var card=feed.querySelector(':scope > .watch-card');
    if(!isBrief()){
      /* nest pages have their own rail: no card there, and drop ours if the rail switched */
      if(card&&card.parentNode)card.parentNode.removeChild(card);
    }else if(DATA&&railVisible(feed)){
      if(!card){card=document.createElement('section');WG.rail(DATA,card);feed.insertBefore(card,feed.firstChild);}
      if(fb&&fb.parentNode)fb.parentNode.removeChild(fb);
    }else if(fb){
      /* fallback card (site.json rail.outbound): keep it, and open /watch in the same tab */
      fb.removeAttribute('target');fb.removeAttribute('rel');
    }
  }
  function syncPin(){
    var page=document.getElementById('page-thoughts');if(!page)return;
    var tabs=page.querySelector(':scope > .thoughts-tabs');
    var chrome=document.getElementById('nest-chrome');
    var pin=page.querySelector(':scope > .watch-pin');
    var home=!!chrome&&chrome.hasAttribute('hidden')&&!onWatchPath();
    var foryou=!!(tabs&&tabs.querySelector('[data-thoughts-tab="foryou"].active'));
    var want=!!(DATA&&NARROW.matches&&home&&foryou&&!centerOn());
    if(want&&!pin){pin=document.createElement('section');WG.pin(DATA,pin);tabs.parentNode.insertBefore(pin,tabs.nextSibling);}
    else if(!want&&pin)pin.parentNode.removeChild(pin);
  }
  function syncPage(){
    var page=document.getElementById('page-thoughts');if(!page)return;
    var chrome=document.getElementById('nest-chrome');
    var mount=document.getElementById('watch-mount');
    var want=!!(DATA&&onWatchPath()&&chrome&&!chrome.hasAttribute('hidden'));
    if(want&&!mount){
      mount=document.createElement('div');mount.className='watch-page';mount.id='watch-mount';
      chrome.parentNode.insertBefore(mount,chrome.nextSibling);
      WG.page(DATA,mount,{plat:'all',kind:'all'});

    }else if(!want&&mount){mount.parentNode.removeChild(mount);}
    setMeta(want);
  }

  /* ---------- center-feed featured card (Minerva). All copy comes from site.json centerFeatured, one place to swap. ---------- */
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  var SITE=null,siteLoaded=false;
  function centerCfg(){return SITE&&SITE.centerFeatured&&SITE.centerFeatured.enabled?SITE.centerFeatured:null;}
  function centerOn(){return !!centerCfg();}
  function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
  function lsSet(k){try{localStorage.setItem(k,'1');}catch(e){}}
  var X_SVG='<svg aria-hidden="true" fill="none" height="16" stroke="currentColor" stroke-linecap="round" stroke-width="2" viewBox="0 0 24 24" width="16"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  function hideBtn(label){return '<button aria-label="'+esc(label)+'" class="cc-hide" type="button">'+X_SVG+'</button>';}
  function chipsHtml(c){
    var ranks=(DATA&&DATA[c.chipsFrom||'railPicks'])||(DATA?DATA.titles.slice(0,5).map(function(t){return t.rank;}):[]);
    ranks=ranks.slice(0,c.chipsMax||5);
    var li=ranks.map(function(r){var t=DATA.titles.filter(function(x){return x.rank===r;})[0];return t?'<li><a href="/watch#t'+t.rank+'">'+esc(t.title.replace(/ \(.*\)$/,''))+'</a></li>':'';}).join('');
    return '<ul aria-label="'+esc(c.chipsLabel||'')+'" class="cc-chips">'+li+'</ul>';
  }
  function fullHtml(c){
    var n=DATA.titles.length,im=c.image||{},href=esc(c.href||'/watch');
    return hideBtn(c.hideLabelCard||'Hide')+
      '<div class="cc-grid"><figure class="cc-media"><picture><source media="(max-width:700px)" srcset="'+esc(abs(im.phone||''))+'"><img alt="'+esc(im.alt||'')+'" src="'+esc(abs(im.desktop||''))+'" width="208" height="300"></picture></figure>'+
      '<div class="cc-body"><p class="cc-eyebrow"><span class="cc-pill">'+esc(c.pill||'')+'</span><span class="cc-kicker">'+esc(c.kicker||'')+'</span></p>'+
      '<h2 class="cc-title" id="cc-h">'+esc(c.headline||'')+'</h2>'+
      '<p class="cc-dek">'+esc(String(c.dek||'').replace('{n}',n))+'</p>'+
      chipsHtml(c)+
      '<div class="cc-actions"><a class="cc-cta" href="'+href+'">'+esc(c.cta||'')+' <span aria-hidden="true">&rarr;</span></a><p class="cc-fine"><span class="steward">'+esc(c.finePill||'')+'</span>'+esc(c.fine||'')+'</p></div>'+
      '<p class="cc-credit">'+esc(im.credit||'')+'</p></div></div>';
  }
  function slimHtml(c){
    return '<span class="cc-kicker">'+esc(c.kicker||'')+'</span><a class="cc-slim-link" href="'+esc(c.href||'/watch')+'"><span class="t">'+esc(c.headline||'')+'</span><span class="go"><span class="go-text">'+esc(c.cta||'')+'</span> <span aria-hidden="true">&rarr;</span></span></a>'+hideBtn(c.hideLabelBar||'Hide');
  }
  function homeForYou(){
    var page=document.getElementById('page-thoughts');if(!page)return null;
    var tabs=page.querySelector(':scope > .thoughts-tabs');var chrome=document.getElementById('nest-chrome');
    var home=!!chrome&&chrome.hasAttribute('hidden')&&!onWatchPath();
    var foryou=!!(tabs&&tabs.querySelector('[data-thoughts-tab="foryou"].active'));
    return {page:page,tabs:tabs,ok:home&&foryou};
  }
  function syncCenter(){
    var c=centerCfg(),h=homeForYou();if(!h)return;
    var tabs=h.tabs;var page=h.page;
    var cur=page.querySelector(':scope > [data-cc]');
    var keys=(c&&c.storageKeys)||{};
    var hidden=!!(c&&c.dismissible&&keys.hidden&&lsGet(keys.hidden)==='1');
    var visited=!!(c&&c.collapseAfterVisit&&keys.visited&&lsGet(keys.visited)==='1');
    var want=(c&&siteLoaded&&DATA&&h.ok&&!hidden&&(!c.surfaces||c.surfaces.homeForYou!==false))?(visited?'slim':'full'):null;
    if(cur&&cur.getAttribute('data-cc')!==want){cur.parentNode.removeChild(cur);cur=null;}
    if(want&&!cur&&tabs){
      var el=document.createElement(want==='full'?'section':'div');el.setAttribute('data-cc',want);
      if(want==='full'){el.className='cc-card';el.setAttribute('aria-labelledby','cc-h');el.innerHTML=fullHtml(c);}
      else{el.className='cc-slim';el.setAttribute('role','region');el.setAttribute('aria-label',c.kicker||'Watch guide');el.innerHTML=slimHtml(c);}
      tabs.parentNode.insertBefore(el,tabs.nextSibling);
      el.addEventListener('click',function(ev){
        var b=ev.target.closest&&ev.target.closest('.cc-hide');
        if(b){ev.preventDefault();if(keys.hidden)lsSet(keys.hidden);el.parentNode.removeChild(el);var t=document.querySelector('#page-thoughts > .thoughts-tabs [data-thoughts-tab="foryou"]');if(t&&t.focus)t.focus();return;}
        if(ev.target.closest&&ev.target.closest('a')&&keys.visited&&c.collapseAfterVisit)lsSet(keys.visited);
      });
    }
  }
  /* D6 (Quinn): watch.json failed. On /watch show the cleared no-JS fallback card (site.json rail.outbound, url /watch) in the
     center column, same tab, instead of an empty nest. On phone Home show the same card under the tabs. No new copy. */
  var DATA_FAILED=false;
  function fallbackData(){
    var o=SITE&&SITE.rail&&SITE.rail.outbound;
    if(!o)return null;
    for(var i=0;i<o.length;i++){if(o[i]&&/^\/watch\/?$/.test(o[i].url||''))return o[i];}
    return null;
  }
  function fallbackHtml(o){
    return '<div class="news-item-tag">'+esc(o.tag||'')+'</div><div class="news-item-headline">'+esc(o.headline||'')+'</div><div class="news-item-snippet">'+esc(o.snippet||'')+'</div>'+(o.meta?'<div class="news-item-meta">'+esc(o.meta)+'</div>':'');
  }
  function syncFallback(){
    var page=document.getElementById('page-thoughts');if(!page)return;
    var chrome=document.getElementById('nest-chrome');var tabs=page.querySelector(':scope > .thoughts-tabs');
    var cur=page.querySelector(':scope > .watch-fallback');
    var o=fallbackData();
    var onWatch=onWatchPath()&&chrome&&!chrome.hasAttribute('hidden');
    var phoneHome=NARROW.matches&&chrome&&chrome.hasAttribute('hidden')&&!onWatchPath();
    var want=!!(DATA_FAILED&&o&&(onWatch||phoneHome));
    if(want&&!cur){
      cur=document.createElement(onWatch?'div':'a');cur.className='news-item watch-fallback';
      if(!onWatch){cur.setAttribute('href','/watch');}
      cur.innerHTML=fallbackHtml(o);
      var anchor=onWatch?chrome:tabs;
      anchor.parentNode.insertBefore(cur,anchor.nextSibling);
    }else if(!want&&cur){cur.parentNode.removeChild(cur);}
  }
  function markVisited(){var c=centerCfg();if(c&&c.collapseAfterVisit&&c.storageKeys&&c.storageKeys.visited&&onWatchPath())lsSet(c.storageKeys.visited);}
  /* ---------- NEW pill on the Watch guide nest (left NESTS list and Explore) ---------- */
  function syncNewPill(){
    document.querySelectorAll('a[data-nest="watch"],.explore-card').forEach(function(a){
      var t=a.classList.contains('explore-card')?a.querySelector('.explore-card-title'):a;
      if(!t||t.textContent.trim().replace(/NEW$/,'')!=='Watch guide')return;
      if(!t.querySelector(':scope > .watch-nest-new')){var sp=document.createElement('span');sp.className='watch-nest-new';sp.textContent='NEW';t.appendChild(sp);}
    });
  }
  /* Anchors (#tN): the shell rewrites the URL to ...#home right after load, and on a slow load watch.css and fonts
     can land after the mount, so the layout above the target keeps shifting. Remember the title anchor (direct open or a
     click on a /watch#tN link) and, once the guide is mounted, keep it aligned under the sticky chrome until the layout
     is stable, or until the reader scrolls, taps or types. */
  var pendingAnchor=/^#t\d+$/.test(location.hash)?location.hash.slice(1):null;
  var anchorWatching=false,anchorStop=false;
  function anchorTarget(){
    var m=document.getElementById('watch-mount');var t=pendingAnchor&&document.getElementById(pendingAnchor);
    return (t&&m&&m.contains(t))?t:null;
  }
  function anchorOff(t){
    var sm=parseFloat(getComputedStyle(t).scrollMarginTop)||0;
    var want=Math.max(0,Math.min(t.getBoundingClientRect().top+window.scrollY-sm,document.documentElement.scrollHeight-window.innerHeight));
    return want-window.scrollY;
  }
  function scrollToAnchor(){
    var t=anchorTarget();if(!t)return;
    if(Math.abs(anchorOff(t))>2)t.scrollIntoView({behavior:'instant'});
    if(!anchorWatching)watchAnchor();
  }
  var ANCHOR_EVENTS=['wheel','touchstart','keydown','pointerdown'],anchorStopFn=null;
  function dropAnchorListeners(){
    if(!anchorStopFn)return;
    ANCHOR_EVENTS.forEach(function(e){window.removeEventListener(e,anchorStopFn,{capture:true});});
    anchorStopFn=null;
  }
  function watchAnchor(){
    if(anchorWatching)return;
    anchorWatching=true;var t0=Date.now(),stableSince=Date.now(),lastDoc=null;
    var stop=function(){anchorStop=true;};
    anchorStopFn=stop;
    ANCHOR_EVENTS.forEach(function(e){window.addEventListener(e,stop,{passive:true,capture:true});});
    (function tick(){
      var t=anchorTarget(),now=Date.now();
      if(!t||anchorStop||now-t0>4000){pendingAnchor=null;anchorWatching=false;dropAnchorListeners();return;}
      var doc=Math.round(t.getBoundingClientRect().top+window.scrollY);
      if(doc!==lastDoc){lastDoc=doc;stableSince=now;}
      if(Math.abs(anchorOff(t))>2)window.scrollTo({top:window.scrollY+anchorOff(t),behavior:'instant'});
      if(now-stableSince>800&&now-t0>1200){pendingAnchor=null;anchorWatching=false;dropAnchorListeners();return;}
      requestAnimationFrame(tick);
    })();
  }
  function anchorFromLink(ev){
    var a=ev.target.closest&&ev.target.closest('a[href]');if(!a)return;
    var m=/^(?:https?:\/\/[^\/]+)?\/watch\/?(#t\d+)$/.exec(a.getAttribute('href')||'');
    if(m&&(!a.host||a.host===location.host)){pendingAnchor=m[1].slice(1);anchorStop=false;setTimeout(queue,0);}
  }
  function sync(){queued=false;syncRail();syncPin();syncPage();syncCenter();syncNewPill();markVisited();syncFallback();scrollToAnchor();}
  function queue(){if(queued)return;queued=true;(window.requestAnimationFrame||setTimeout)(sync);}
  function start(){
    var feed=document.getElementById('news-feed'),page=document.getElementById('page-thoughts');
    if(window.MutationObserver){
      var mo=new MutationObserver(queue);
      if(feed)mo.observe(feed,{childList:true});
      var rt=document.querySelector('.right-panel-title');if(rt)mo.observe(rt,{childList:true,characterData:true,subtree:true});
      if(page){mo.observe(page,{childList:true});mo.observe(page,{attributes:true,subtree:true,attributeFilter:['class','hidden']});}
    }
    if(window.MutationObserver){
      var te=titleEl();if(te)new MutationObserver(function(){if(onWatchPath()&&document.title!==PAGE_TITLE)document.title=PAGE_TITLE;}).observe(te,{childList:true,characterData:true,subtree:true});
      var sb=document.getElementById('sidebar');if(sb)new MutationObserver(queue).observe(sb,{childList:true,subtree:true});
    }
    window.addEventListener('popstate',queue);window.addEventListener('hashchange',queue);window.addEventListener('resize',queue);
    document.addEventListener('click',anchorFromLink,true);
    document.addEventListener('click',queue,true);
    if(NARROW.addEventListener)NARROW.addEventListener('change',queue);
    queue();
  }
  fetch('/watch.json?v=1',{credentials:'same-origin'}).then(function(r){if(!r.ok)throw new Error('watch.json '+r.status);return r.json();}).then(function(d){
    (d.images||[]).forEach(function(i){i.file=abs(i.file);if(i.thumb)i.thumb=abs(i.thumb);});
    DATA=d;queue();
  }).catch(function(){DATA_FAILED=true;queue();});
  (function(){var t=document.querySelector('script[data-site]');var u=abs((t&&t.getAttribute('data-site'))||'/site.json');
    fetch(u,{credentials:'same-origin'}).then(function(r){return r.ok?r.json():null;}).then(function(j){SITE=j;siteLoaded=true;queue();}).catch(function(){siteLoaded=true;queue();});})();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
