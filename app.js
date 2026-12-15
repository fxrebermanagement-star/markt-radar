(function(){
  var root=document.documentElement,KEY="mr-lang";
  var titles={de:"Rolf Reber · Markt-Radar – Kontext statt Signale",en:"Rolf Reber · Markt-Radar – Context, not signals"};
  var descs={de:"Rolf Reber · Markt-Radar: Tägliche Maps auf X, das freie TradingView-Werkzeug Session Windows und der Indikator Markt-Radar · RR25. Kontext statt Signale.",en:"Rolf Reber · Markt-Radar: daily maps on X, the free TradingView tool Session Windows and the Markt-Radar · RR25 indicator. Context, not signals."};
  function apply(l){
    root.lang=l;root.setAttribute("data-lang",l);document.title=titles[l];
    var m=document.querySelector('meta[name="description"]');if(m)m.setAttribute("content",descs[l]);
    document.querySelectorAll("[data-set-lang]").forEach(function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-set-lang")===l));});
    document.querySelectorAll("img[data-img-"+l+"]").forEach(function(i){i.src=i.getAttribute("data-img-"+l);i.alt=i.getAttribute("data-alt-"+l)||"";});
    document.querySelectorAll("img[data-alt-"+l+"]:not([data-img-"+l+"])").forEach(function(i){i.alt=i.getAttribute("data-alt-"+l)||"";});
    setVid(l);
  }
  var vid=document.getElementById("mr-video"),vlink=document.getElementById("mr-video-link"),vswap=document.getElementById("mr-video-swap"),vlang=null;
  var vlabels={de:"English version",en:"Deutsche Version"},varia={de:"Markt-Radar · RR25 – Erklärvideo",en:"Markt-Radar · RR25 – explainer video"};
  function setVid(l){
    if(!vid||vlang===l)return;
    var src=vid.getAttribute("data-src-"+l);if(!src)return;
    if(vlang!==null){try{vid.pause();}catch(e){}}
    vlang=l;
    vid.setAttribute("poster",vid.getAttribute("data-poster-"+l)||"");
    if(vid.getAttribute("src")!==src){vid.setAttribute("src",src);try{vid.load();}catch(e){}}
    vid.setAttribute("aria-label",varia[l]);
    if(vlink)vlink.href=vlink.getAttribute("data-href-"+l)||src;
    if(vswap){var lab=vswap.querySelector("[data-vid-label]");if(lab)lab.textContent=vlabels[l];vswap.setAttribute("lang",l==="de"?"en":"de");}
  }
  if(vswap)vswap.addEventListener("click",function(){setVid(vlang==="en"?"de":"en");});
  function set(l){try{localStorage.setItem(KEY,l);}catch(e){}apply(l);}
  document.querySelectorAll("[data-set-lang]").forEach(function(b){b.addEventListener("click",function(){set(b.getAttribute("data-set-lang"));});});
  apply(root.getAttribute("data-lang")||"de");
  var lb=document.getElementById("lb");
  if(lb&&lb.showModal){
    document.querySelectorAll("[data-zoom]").forEach(function(b){b.addEventListener("click",function(){var s=b.querySelector("img");var big=lb.querySelector("img");if(!big){big=document.createElement("img");lb.appendChild(big);}big.src=s.currentSrc||s.src;big.alt=s.alt;lb.showModal();});});
    lb.addEventListener("click",function(){lb.close();});
  }
})();

/* TradingView widgets: loaded only after consent (localStorage "mr-consent" = "all") */
(function(){
  var root=document.documentElement,KEY="mr-consent",rendered=null;
  function get(){try{return localStorage.getItem(KEY);}catch(e){return null;}}
  function put(v){try{localStorage.setItem(KEY,v);}catch(e){}}
  function lang(){return root.getAttribute("data-lang")==="en"?"en":"de";}
  function loc(l){return l==="en"?"en":"de_DE";}
  function sy(p,t){return {proName:p,title:t};}
  function pair(s,d){return {s:s,d:d};}
  var T={
    ticker:{js:"ticker-tape",cfg:function(l){return {symbols:[sy("FX:EURUSD","EUR/USD"),sy("FX:USDCHF","USD/CHF"),sy("CAPITALCOM:DE40","DAX"),sy("FOREXCOM:SPXUSD","S&P 500"),sy("SIX:SMI","SMI"),sy("OANDA:XAUUSD","Gold"),sy("BITSTAMP:BTCUSD","Bitcoin")],showSymbolLogo:false,isTransparent:true,displayMode:"regular",colorTheme:"dark",locale:loc(l)};}},
    calendar:{js:"events",cfg:function(l){return {colorTheme:"dark",isTransparent:true,locale:loc(l),countryFilter:"us,eu,ch,gb,de,jp",importanceFilter:"0,1",width:"100%",height:"100%"};}},
    overview:{js:"market-overview",cfg:function(l){var de=l==="de";return {colorTheme:"dark",dateRange:"12M",showChart:true,locale:loc(l),largeChartUrl:"",isTransparent:true,showSymbolLogo:false,showFloatingTooltip:false,width:"100%",height:"100%",plotLineColorGrowing:"rgba(54, 195, 178, 1)",plotLineColorFalling:"rgba(242, 150, 54, 1)",gridLineColor:"rgba(240, 243, 250, 0)",scaleFontColor:"rgba(219, 219, 219, 1)",belowLineFillColorGrowing:"rgba(54, 195, 178, 0.12)",belowLineFillColorFalling:"rgba(242, 150, 54, 0.12)",belowLineFillColorGrowingBottom:"rgba(54, 195, 178, 0)",belowLineFillColorFallingBottom:"rgba(242, 150, 54, 0)",symbolActiveColor:"rgba(54, 195, 178, 0.12)",tabs:[
      {title:de?"Devisen":"Forex",originalTitle:"Forex",symbols:[pair("FX:EURUSD","EUR/USD"),pair("FX:USDCHF","USD/CHF"),pair("FX:GBPUSD","GBP/USD"),pair("FX:USDJPY","USD/JPY"),pair("FX:EURCHF","EUR/CHF")]},
      {title:de?"Indizes":"Indices",originalTitle:"Indices",symbols:[pair("FOREXCOM:SPXUSD","S&P 500"),pair("CAPITALCOM:DE40","DAX"),pair("FOREXCOM:NSXUSD","Nasdaq 100"),pair("FOREXCOM:DJI","Dow Jones"),pair("SIX:SMI","SMI")]},
      {title:de?"Rohstoffe":"Commodities",originalTitle:"Commodities",symbols:[pair("OANDA:XAUUSD",de?"Gold":"Gold"),pair("OANDA:XAGUSD",de?"Silber":"Silver"),pair("OANDA:WTICOUSD",de?"Rohöl WTI":"Crude oil WTI"),pair("OANDA:BCOUSD",de?"Rohöl Brent":"Crude oil Brent")]},
      {title:de?"Krypto":"Crypto",originalTitle:"Crypto",symbols:[pair("BITSTAMP:BTCUSD","Bitcoin"),pair("BITSTAMP:ETHUSD","Ethereum"),pair("BITSTAMP:XRPUSD","XRP"),pair("COINBASE:SOLUSD","Solana")]}
    ]};}},
    mini:{js:"mini-symbol-overview",cfg:function(l,s){return {symbol:s.getAttribute("data-sym"),width:"100%",height:"100%",locale:loc(l),dateRange:"1M",colorTheme:"dark",isTransparent:true,autosize:true,largeChartUrl:""};}}
  };
  function mountAll(){
    var l=lang();
    document.querySelectorAll("[data-tv-widget]").forEach(function(s){
      s.innerHTML="";
      var d=T[s.getAttribute("data-tv-widget")];if(!d)return;
      var c=document.createElement("div");c.className="tradingview-widget-container";c.style.width="100%";c.style.height="100%";
      var w=document.createElement("div");w.className="tradingview-widget-container__widget";w.style.width="100%";w.style.height="100%";c.appendChild(w);
      var sc=document.createElement("script");sc.type="text/javascript";sc.async=true;
      sc.src="https://s3.tradingview.com/external-embedding/embed-widget-"+d.js+".js";
      sc.text=JSON.stringify(d.cfg(l,s));
      c.appendChild(sc);s.appendChild(c);
    });
    rendered=l;
  }
  function unmountAll(){document.querySelectorAll("[data-tv-widget]").forEach(function(s){s.innerHTML="";});rendered=null;}
  var banner=document.getElementById("cookie-banner");
  function apply(){
    var v=get();
    if(v==="all"){root.setAttribute("data-tv","on");if(rendered!==lang())mountAll();}
    else{root.removeAttribute("data-tv");if(rendered)unmountAll();}
    if(banner)banner.hidden=(v==="all"||v==="necessary");
  }
  function choose(v){put(v);apply();}
  document.querySelectorAll("[data-ck]").forEach(function(b){b.addEventListener("click",function(){choose(b.getAttribute("data-ck"));});});
  document.querySelectorAll("[data-tv-load]").forEach(function(b){b.addEventListener("click",function(){choose("all");});});
  document.querySelectorAll("[data-cookie-settings]").forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();if(banner){banner.hidden=false;var f=banner.querySelector("button");if(f)f.focus();}});});
  new MutationObserver(function(){if(get()==="all"&&rendered&&rendered!==lang())mountAll();}).observe(root,{attributes:true,attributeFilter:["lang","data-lang"]});
  apply();
})();

/* Indikatoren dropdown: click/keyboard toggle (hover is CSS) */
(function(){
  var dd=document.querySelector(".nav-dd"); if(!dd) return;
  var btn=dd.querySelector(".nav-dd-btn");
  function set(o){dd.classList.toggle("open",o);btn.setAttribute("aria-expanded",o?"true":"false");}
  btn.addEventListener("click",function(e){e.stopPropagation();set(!dd.classList.contains("open"));});
  btn.addEventListener("keydown",function(e){if(e.key==="ArrowDown"){e.preventDefault();set(true);var a=dd.querySelector(".nav-dd-menu a");if(a)a.focus();}});
  dd.addEventListener("keydown",function(e){if(e.key==="Escape"){set(false);dd.classList.add("dd-lock");btn.focus();}});
  dd.addEventListener("mouseleave",function(){dd.classList.remove("dd-lock");});
  btn.addEventListener("click",function(){dd.classList.remove("dd-lock");});
  dd.querySelectorAll(".nav-dd-menu a").forEach(function(a){a.addEventListener("click",function(){set(false);dd.classList.add("dd-lock");a.blur();});});
  document.addEventListener("click",function(e){if(!dd.contains(e.target))set(false);});
  dd.addEventListener("focusout",function(e){if(!dd.contains(e.relatedTarget))set(false);});
})();

/* Mobile Angebot panel */
(function(){
  var btn=document.querySelector(".mnav-dd-btn"); var panel=document.getElementById("mdd-panel"); if(!btn||!panel) return;
  function set(o){panel.hidden=!o;btn.setAttribute("aria-expanded",o?"true":"false");}
  btn.addEventListener("click",function(e){e.stopPropagation();set(panel.hidden);});
  panel.querySelectorAll("a").forEach(function(a){a.addEventListener("click",function(){set(false);});});
  document.addEventListener("click",function(e){if(!panel.hidden&&!panel.contains(e.target)&&e.target!==btn)set(false);});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!panel.hidden){set(false);btn.focus();}});
  window.addEventListener("resize",function(){if(innerWidth>1060&&!panel.hidden)set(false);});
})();

/* Anfrage dialog: mailto still fires; a dialog offers copy / Gmail / Outlook as fallback */
(function(){
  var ADDR="rolfreber25@mail.grokbot.com";
  var T={
    de:{title:"Anfrage senden",hint:"Falls sich keine Mail-App öffnet, kannst du die Anfrage hier mit Gmail oder Outlook senden oder die Angaben kopieren.",addr:"Adresse",subj:"Betreff",copyA:"Adresse kopieren",copyS:"Betreff kopieren",ok:"Kopiert",mail:"Mail-App öffnen",gmail:"In Gmail öffnen",outlook:"In Outlook öffnen",close:"Schliessen"},
    en:{title:"Send an enquiry",hint:"If no mail app opens, you can send the enquiry here with Gmail or Outlook, or copy the details.",addr:"Address",subj:"Subject",copyA:"Copy address",copyS:"Copy subject",ok:"Copied",mail:"Open mail app",gmail:"Open in Gmail",outlook:"Open in Outlook",close:"Close"}
  };
  var dlg=null,lastFocus=null,timer=null;
  function lg(){return document.documentElement.getAttribute("data-lang")==="en"?"en":"de";}
  function parse(href){
    var m=String(href||"").match(/^mailto:([^?]*)(?:\?(.*))?$/i); var o={to:ADDR,subject:"",body:""};
    if(!m) return o;
    try{o.to=decodeURIComponent(m[1])||ADDR;}catch(e){}
    (m[2]||"").split("&").forEach(function(p){var i=p.indexOf("=");if(i<0)return;var k=p.slice(0,i),v=p.slice(i+1);try{v=decodeURIComponent(v.replace(/\+/g,"%20"));}catch(e){}if(k==="subject")o.subject=v;if(k==="body")o.body=v;});
    return o;
  }
  function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
  function copy(text,btn,t){
    function done(){var st=dlg.querySelector(".mdlg-status");st.textContent=t.ok+" ✓";clearTimeout(timer);timer=setTimeout(function(){st.textContent="";},2200);}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done,function(){fallback();});}else fallback();
    function fallback(){var ta=document.createElement("textarea");ta.value=text;ta.setAttribute("readonly","");ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy");done();}catch(e){}document.body.removeChild(ta);}
  }
  function open(href,trigger){
    var t=T[lg()],d=parse(href),to=encodeURIComponent(d.to),su=encodeURIComponent(d.subject),bo=encodeURIComponent(d.body);
    if(!dlg){
      dlg=document.createElement("dialog");dlg.className="mdlg";dlg.setAttribute("aria-labelledby","mdlg-t");
      dlg.addEventListener("click",function(e){if(e.target===dlg)dlg.close();});
      dlg.addEventListener("close",function(){if(lastFocus&&lastFocus.focus){try{lastFocus.focus();}catch(e){}}});
      document.body.appendChild(dlg);
    }
    var gm="https://mail.google.com/mail/?view=cm&fs=1&to="+to+(d.subject?"&su="+su:"")+(d.body?"&body="+bo:"");
    var ol="https://outlook.live.com/mail/0/deeplink/compose?to="+to+(d.subject?"&subject="+su:"")+(d.body?"&body="+bo:"");
    dlg.setAttribute("lang",lg());
    dlg.innerHTML='<div class="mdlg-box"><button type="button" class="mdlg-x" aria-label="'+t.close+'">×</button>'+
      '<h2 id="mdlg-t">'+t.title+'</h2><p class="mdlg-hint">'+t.hint+'</p>'+
      '<div class="mdlg-row"><span class="mdlg-k">'+t.addr+'</span><p class="mdlg-v">'+esc(d.to)+'</p><button type="button" class="btn ghost" data-c="a">'+t.copyA+'</button></div>'+
      (d.subject?'<div class="mdlg-row"><span class="mdlg-k">'+t.subj+'</span><p class="mdlg-v">'+esc(d.subject)+'</p><button type="button" class="btn ghost" data-c="s">'+t.copyS+'</button></div>':'')+
      '<div class="mdlg-actions"><a class="btn primary" href="'+esc(href)+'">'+t.mail+'</a>'+
      '<a class="btn ghost" href="'+esc(gm)+'" target="_blank" rel="noopener noreferrer">'+t.gmail+' ↗</a>'+
      '<a class="btn ghost" href="'+esc(ol)+'" target="_blank" rel="noopener noreferrer">'+t.outlook+' ↗</a></div>'+
      '<p class="mdlg-status" role="status" aria-live="polite"></p></div>';
    dlg.querySelector(".mdlg-x").addEventListener("click",function(){dlg.close();});
    dlg.querySelectorAll("[data-c]").forEach(function(b){b.addEventListener("click",function(){copy(b.getAttribute("data-c")==="a"?d.to:d.subject,b,t);});});
    lastFocus=trigger;
    if(typeof dlg.showModal==="function"){if(!dlg.open)dlg.showModal();}else{dlg.setAttribute("open","");}
    var f=dlg.querySelector(".mdlg-actions .btn");if(f)f.focus();
  }
  document.addEventListener("keydown",function(e){
    if(e.key!=="Tab"||!dlg||!dlg.open)return;
    var f=[].slice.call(dlg.querySelectorAll("a[href],button:not([disabled])")).filter(function(x){return x.offsetParent!==null;});
    if(!f.length)return;
    var first=f[0],last=f[f.length-1],act=document.activeElement;
    if(!dlg.contains(act)){e.preventDefault();first.focus();return;}
    if(e.shiftKey&&act===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&act===last){e.preventDefault();first.focus();}
  });
  document.addEventListener("click",function(e){
    var a=e.target.closest&&e.target.closest('a[href^="mailto:"]');
    if(!a||a.closest(".mdlg"))return;
    open(a.getAttribute("href"),a); /* no preventDefault: the mailto link still fires */
  });
})();

/* cookie banner sits above the ticker placeholder only on the first screen; lower it once the page is scrolled */
(function(){
  var root=document.documentElement,t=false;
  function f(){t=false;root.classList.toggle("mr-scrolled",(window.pageYOffset||0)>60);}
  window.addEventListener("scroll",function(){if(!t){t=true;requestAnimationFrame(f);}},{passive:true});
  f();
})();

/* COT: weekly CFTC Commitments of Traders, served from data/cot.json (updated by a GitHub Action, no third-party request) */
(function(){
  var grid=document.getElementById("cot-grid");if(!grid)return;
  var root=document.documentElement,data=null,shown=null;
  function lg(){return root.getAttribute("data-lang")==="en"?"en":"de";}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  function nf(l){return new Intl.NumberFormat(l==="en"?"en-US":"de-CH");}
  function sg(n,f){return (n>0?"+":n<0?"\u2212":"\u00b1")+f.format(Math.abs(n));}
  function dt(s,l){var p=s.split("-");var d=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]));return d.toLocaleDateString(l==="en"?"en-GB":"de-CH",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});}
  function spark(nets){
    var W=260,H=46,n=nets.length,max=Math.max.apply(null,nets.map(Math.abs))||1,bw=W/n,mid=H/2,o="";
    nets.forEach(function(v,i){var h=Math.max(1,Math.abs(v)/max*(mid-2));var y=v>=0?mid-h:mid;o+='<rect x="'+(i*bw+1).toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+Math.max(1,bw-2).toFixed(1)+'" height="'+h.toFixed(1)+'" class="'+(v>=0?"p":"n")+(i===n-1?" last":"")+'"/>';});
    return '<svg class="cot-spark" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="'+W+'" y1="'+mid+'" y2="'+mid+'"/>'+o+'</svg>';
  }
  function render(){
    var l=lg(),f=nf(l),en=l==="en";
    var t=en?{spec:"Large speculators",comm:"Commercials",small:"Small speculators",net:"net",wk:"week",ls:"Large speculators long / short",bars:"Large speculators net, 26 weeks",asof:"Report date",oi:"Open interest"}
            :{spec:"Grosse Spekulanten",comm:"Kommerzielle",small:"Kleine Spekulanten",net:"netto",wk:"Woche",ls:"Grosse Spekulanten long / short",bars:"Grosse Spekulanten netto, 26 Wochen",asof:"Stand",oi:"Open Interest"};
    var html='<p class="cot-asof">'+t.asof+': <b>'+dt(data.report_date,l)+'</b></p>';
    data.markets.forEach(function(m){
      var h=m.h,a=h[h.length-1],b=h[h.length-2];
      var sn=a[2]-a[3],cn=a[4]-a[5],sd=sn-(b[2]-b[3]),cd=cn-(b[4]-b[5]);
      var hasNr=a.length>8&&b.length>8,nn=hasNr?a[7]-a[8]:0,nd=hasNr?nn-(b[7]-b[8]):0;
      function row(lbl,v,dv){return '<div><dt>'+lbl+' <i>'+t.net+'</i></dt><dd><b class="'+(v>=0?"p":"n")+'">'+sg(v,f)+'</b><small>'+t.wk+' '+sg(dv,f)+'</small></dd></div>';}
      var lp=a[2]+a[3]?Math.round(a[2]/(a[2]+a[3])*100):0;
      var nets=h.slice(-26).map(function(r){return r[2]-r[3];});
      html+='<article class="cot-card"><header><h3>'+esc(en?m.en:m.de)+'</h3><span>'+esc(m.ex)+(a[0]!==data.report_date?' · '+dt(a[0],l):'')+'</span></header>'+
        '<dl>'+row(t.spec,sn,sd)+row(t.comm,cn,cd)+(hasNr?row(t.small,nn,nd):'')+'</dl>'+
        '<div class="cot-ls"><div class="cot-ls-bar" role="img" aria-label="'+t.ls+': '+lp+' % / '+(100-lp)+' %"><i style="width:'+lp+'%"></i></div><p>'+t.ls+' <span>'+lp+' % / '+(100-lp)+' %</span></p></div>'+
        spark(nets)+'<p class="cot-cap">'+t.bars+' · '+t.oi+' '+f.format(a[1])+'</p></article>';
    });
    grid.innerHTML=html;shown=l;
  }
  function fail(){grid.innerHTML=lg()==="en"?'<p class="cot-wait muted">COT data could not be loaded. The current report is available directly from the <a href="https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm" target="_blank" rel="noopener">CFTC</a>.</p>':'<p class="cot-wait muted">Die COT-Daten konnten nicht geladen werden. Den aktuellen Bericht gibt es direkt bei der <a href="https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm" target="_blank" rel="noopener">CFTC</a>.</p>';shown=null;}
  fetch("data/cot.json",{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){if(!d||!d.markets||!d.markets.length)throw 0;data=d;render();}).catch(fail);
  new MutationObserver(function(){if(data&&shown!==lg())render();}).observe(root,{attributes:true,attributeFilter:["data-lang"]});
})();
