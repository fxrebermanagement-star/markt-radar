(function(){
  var root=document.documentElement,KEY="mr-lang";
  var titles={de:"Rolf Reber · Markt-Radar – Kontext statt Signale",en:"Rolf Reber · Markt-Radar – Context, not signals"};
  var descs={de:"Rolf Reber · Markt-Radar: Tägliche Maps auf X, das freie TradingView-Werkzeug Session Windows und der Indikator Markt-Radar · RR25. Kontext statt Signale.",en:"Rolf Reber · Markt-Radar: daily maps on X, the free TradingView tool Session Windows and the Markt-Radar · RR25 indicator. Context, not signals."};
  var pt=root.getAttribute("data-title-de");if(pt)titles={de:pt,en:root.getAttribute("data-title-en")||pt};
  var pd=root.getAttribute("data-desc-de");if(pd)descs={de:pd,en:root.getAttribute("data-desc-en")||pd};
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
    advanced:{js:"advanced-chart",cfg:function(l,s){return {autosize:true,symbol:s.getAttribute("data-sym")||"FX:EURUSD",interval:"D",timezone:"Europe/Zurich",theme:"dark",style:"1",locale:loc(l),backgroundColor:"rgba(11, 15, 20, 1)",gridColor:"rgba(255, 255, 255, 0.05)",hide_top_toolbar:false,hide_legend:false,allow_symbol_change:false,save_image:false,calendar:false,hide_volume:false,support_host:"https://www.tradingview.com"};}},
    mini:{js:"mini-symbol-overview",cfg:function(l,s){return {symbol:s.getAttribute("data-sym"),width:"100%",height:"100%",locale:loc(l),dateRange:"1M",colorTheme:"dark",isTransparent:true,autosize:true,largeChartUrl:""};}}
  };
  window.mrMountOne=function(s){
      var l=lang();
      s.innerHTML="";
      var d=T[s.getAttribute("data-tv-widget")];if(!d)return;
      var c=document.createElement("div");c.className="tradingview-widget-container";c.style.width="100%";c.style.height="100%";
      var w=document.createElement("div");w.className="tradingview-widget-container__widget";w.style.width="100%";w.style.height="100%";c.appendChild(w);
      var sc=document.createElement("script");sc.type="text/javascript";sc.async=true;
      sc.src="https://s3.tradingview.com/external-embedding/embed-widget-"+d.js+".js";
      sc.text=JSON.stringify(d.cfg(l,s));
      c.appendChild(sc);s.appendChild(c);
  }
  function mountAll(){
    document.querySelectorAll("[data-tv-widget]").forEach(function(s){window.mrMountOne(s);});
    rendered=lang();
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

/* Header dropdowns (Angebot, Daten): click/keyboard toggle (hover is CSS) */
(function(){
  var all=[].slice.call(document.querySelectorAll(".nav-dd"));
  all.forEach(function(dd){
    var btn=dd.querySelector(".nav-dd-btn");
    function set(o){dd.classList.toggle("open",o);btn.setAttribute("aria-expanded",o?"true":"false");}
    dd._set=set;
    btn.addEventListener("click",function(e){e.stopPropagation();var o=!dd.classList.contains("open");all.forEach(function(x){if(x!==dd&&x._set)x._set(false);});set(o);});
    btn.addEventListener("keydown",function(e){if(e.key==="ArrowDown"){e.preventDefault();set(true);var a=dd.querySelector(".nav-dd-menu a");if(a)a.focus();}});
    dd.addEventListener("keydown",function(e){if(e.key==="Escape"){set(false);dd.classList.add("dd-lock");btn.focus();}});
    dd.addEventListener("mouseleave",function(){dd.classList.remove("dd-lock");});
    btn.addEventListener("click",function(){dd.classList.remove("dd-lock");});
    dd.querySelectorAll(".nav-dd-menu a").forEach(function(a){a.addEventListener("click",function(){set(false);dd.classList.add("dd-lock");a.blur();});});
    document.addEventListener("click",function(e){if(!dd.contains(e.target))set(false);});
    dd.addEventListener("focusout",function(e){if(!dd.contains(e.relatedTarget))set(false);});
  });
})();

/* Mobile dropdown panels (Angebot, Daten) */
(function(){
  var btns=[].slice.call(document.querySelectorAll(".mnav-dd-btn"));
  var pairs=btns.map(function(b){return [b,document.getElementById(b.getAttribute("aria-controls"))];}).filter(function(p){return p[1];});
  function set(p,o){p[1].hidden=!o;p[0].setAttribute("aria-expanded",o?"true":"false");}
  pairs.forEach(function(p){
    p[0].addEventListener("click",function(e){e.stopPropagation();var o=p[1].hidden;pairs.forEach(function(q){if(q!==p)set(q,false);});set(p,o);});
    p[1].querySelectorAll("a").forEach(function(a){a.addEventListener("click",function(){set(p,false);});});
  });
  document.addEventListener("click",function(e){pairs.forEach(function(p){if(!p[1].hidden&&!p[1].contains(e.target)&&!p[0].contains(e.target))set(p,false);});});
  document.addEventListener("keydown",function(e){if(e.key!=="Escape")return;pairs.forEach(function(p){if(!p[1].hidden){set(p,false);p[0].focus();}});});
  window.addEventListener("resize",function(){if(innerWidth>1060)pairs.forEach(function(p){if(!p[1].hidden)set(p,false);});});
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

/* Daten section: tabs + renderers for data/markets.json, data/rates.json, data/meetings.json (all served from this site) */
(function(){
  var sec=document.getElementById("daten");if(!sec)return;
  var root=document.documentElement;
  var tabs=[].slice.call(sec.querySelectorAll(".dt-tab"));
  var ids=tabs.map(function(t){return t.getAttribute("data-tab");});
  var D={},shown={};
  function lg(){return root.getAttribute("data-lang")==="en"?"en":"de";}
  function loc(){return lg()==="en"?"en-GB":"de-CH";}
  function nf(d,min){return new Intl.NumberFormat(loc(),{minimumFractionDigits:min==null?d:min,maximumFractionDigits:d});}
  function pd(s){var p=s.split("-");return new Date(Date.UTC(+p[0],+p[1]-1,+(p[2]||1)));}
  function fd(s){return pd(s).toLocaleDateString(loc(),{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});}
  function fm(s){return pd(s).toLocaleDateString(loc(),{month:"long",year:"numeric",timeZone:"UTC"});}
  function sgn(v,d){var r=+(+v).toFixed(d);return (r>0?"+":r<0?"\u2212":"\u00b1")+nf(d).format(Math.abs(r));}
  function today(){return new Date().toLocaleDateString("en-CA",{timeZone:"Europe/Zurich"});}
  function E(de,en){return lg()==="en"?en:de;}
  function wait(id,msg){var el=document.getElementById(id);if(el)el.innerHTML='<p class="cot-wait muted">'+msg+'</p>';}
  function activate(id,focus){
    if(ids.indexOf(id)<0)id="cot";
    tabs.forEach(function(t){var on=t.getAttribute("data-tab")===id;t.setAttribute("aria-selected",on?"true":"false");t.tabIndex=on?0:-1;if(on&&focus)t.focus();
      var p=document.getElementById(t.getAttribute("data-tab"));if(p)p.hidden=!on;});
    var a=sec.querySelector('.dt-tab[aria-selected="true"]');if(a&&a.scrollIntoView){var bar=a.parentNode;bar.scrollLeft=Math.max(0,a.offsetLeft-bar.clientWidth/2+a.offsetWidth/2);}
    render(id);
  }
  tabs.forEach(function(t,i){
    t.addEventListener("click",function(){var id=t.getAttribute("data-tab");activate(id);try{history.replaceState(null,"","#"+id);}catch(e){}});
    t.addEventListener("keydown",function(e){var k=e.key,n=null;if(k==="ArrowRight")n=(i+1)%tabs.length;else if(k==="ArrowLeft")n=(i-1+tabs.length)%tabs.length;else if(k==="Home")n=0;else if(k==="End")n=tabs.length-1;
      if(n!==null){e.preventDefault();activate(tabs[n].getAttribute("data-tab"),true);}});
  });
  function fromHash(scroll){var h=(location.hash||"").slice(1);if(ids.indexOf(h)>=0){activate(h);if(scroll){var y=sec.getBoundingClientRect().top+window.scrollY-80;window.scrollTo(0,y);}return true;}return false;}
  window.addEventListener("hashchange",function(){fromHash(true);});
  document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href^='#']");if(!a)return;var h=a.getAttribute("href").slice(1);
    if(h==="daten"||ids.indexOf(h)<0)return;e.preventDefault();activate(h);try{history.replaceState(null,"","#"+h);}catch(x){}
    var y=sec.getBoundingClientRect().top+window.scrollY-(innerWidth<1061?126:80);window.scrollTo({top:y,behavior:"smooth"});});
  function load(name){if(!D[name])D[name]=fetch("data/"+name+".json",{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.json();});return D[name];}
  function fail(id){wait(id,E("Diese Daten konnten nicht geladen werden.","This data could not be loaded."));}
  function render(id){
    var l=lg();if(shown[id]===l)return;
    if(id==="zinsen")Promise.all([load("rates"),load("meetings").catch(function(){return null;})]).then(function(x){rates(x[0],x[1]);shown[id]=l;}).catch(function(){fail("dt-rates");});
    else if(id==="volatilitaet")load("markets").then(function(d){vol(d);shown[id]=l;}).catch(function(){fail("dt-vol");});
    else if(id==="saisonalitaet")load("markets").then(function(d){season(d);shown[id]=l;}).catch(function(){fail("dt-season");});
    else if(id==="korrelationen")load("markets").then(function(d){corr(d);shown[id]=l;}).catch(function(){fail("dt-corr");});
    else if(id==="zyklen"){cycle();shown[id]=l;}
  }
  function pct(v){return nf(2).format(v)+" %";}
  function nextMeet(m){if(!m||!m.dates)return null;var t=today();for(var i=0;i<m.dates.length;i++){if(m.dates[i]>=t)return m.dates[i];}return null;}
  function line(pts,W,H,cls){
    var vs=pts.map(function(p){return p[1];}),mn=Math.min.apply(null,vs),mx=Math.max.apply(null,vs),pad=(mx-mn)*.12||.1;mn-=pad;mx+=pad;
    var d=pts.map(function(p,i){return (i?"L":"M")+(i/(pts.length-1)*W).toFixed(1)+" "+(H-(p[1]-mn)/(mx-mn)*H).toFixed(1);}).join(" ");
    return {d:d,mn:mn,mx:mx,y:function(v){return H-(v-mn)/(mx-mn)*H;}};
  }
  function rates(d,m){
    var el=document.getElementById("dt-rates");if(!el)return;var P=d.policy;
    var banks=[["fed",E("US-Notenbank (Fed)","US Federal Reserve (Fed)"),E("Zielband Federal Funds","Federal funds target range")],
               ["ecb",E("Europäische Zentralbank (EZB)","European Central Bank (ECB)"),E("Einlagesatz","Deposit facility rate")],
               ["snb",E("Schweizerische Nationalbank (SNB)","Swiss National Bank (SNB)"),E("SNB-Leitzins","SNB policy rate")],
               ["boe",E("Bank of England (BoE)","Bank of England (BoE)"),"Bank Rate"]];
    var h='<div class="dt-cards">';
    banks.forEach(function(b){var p=P[b[0]];if(!p)return;
      var val=b[0]==="fed"?nf(2).format(p.lower)+"\u2013"+pct(p.value):pct(p.value);
      var prev=p.prev==null?"":(b[0]==="fed"&&p.prev_lower!=null?nf(2).format(p.prev_lower)+"\u2013"+pct(p.prev):pct(p.prev));
      var since=p.monthly?E("seit ","since ")+fm(p.since+"-01"):E("gültig seit ","effective since ")+fd(p.since);
      var nm=nextMeet(m&&m[b[0]]);
      h+='<article class="cot-card dt-rate"><header><h4>'+b[1]+'</h4></header><p class="dt-k">'+b[2]+'</p><p class="dt-big">'+val+'</p>'+
        '<p class="dt-s">'+since+(prev?' · '+E("vorher ","previously ")+prev:'')+'</p>'+
        (nm?'<p class="dt-s">'+E("Nächster Entscheid: ","Next decision: ")+'<b>'+fd(nm)+'</b></p>':'')+
        (p.monthly?'<p class="dt-s dt-dim">'+E("Monatswert, Stand ","Monthly value, as of ")+fm(p.date+"-01")+'</p>':'')+'</article>';});
    h+='</div>';
    var y=d.yields,s=d.spread_last;
    h+='<div class="dt-two"><div class="cot-card"><h4>'+E("Staatsanleihen-Renditen","Government bond yields")+'</h4><table class="dt-tbl"><thead><tr><th></th><th>'+E("2 Jahre","2 years")+'</th><th>'+E("10 Jahre","10 years")+'</th></tr></thead><tbody>'+
      '<tr><th>'+E("USA","US")+'</th><td>'+pct(y.us2.v)+'</td><td>'+pct(y.us10.v)+'</td></tr>'+
      '<tr><th>'+E("Deutschland","Germany")+'</th><td>'+pct(y.de2.v)+'</td><td>'+pct(y.de10.v)+'</td></tr>'+
      '<tr class="dt-sum"><th>'+E("Differenz USA \u2212 DE","Spread US \u2212 DE")+'</th><td>'+sgn(s.s2,2)+' '+E("Pp.","pp")+'</td><td>'+sgn(s.s10,2)+' '+E("Pp.","pp")+'</td></tr></tbody></table>'+
      '<p class="dt-s dt-dim">'+E("Stand USA ","US as of ")+fd(y.us2.date)+' · '+E("Deutschland ","Germany ")+fd(y.de2.date)+'</p></div>';
    var pts=d.spread2,W=600,H=150,L=line(pts,W,H);
    var last=pts[pts.length-1];
    h+='<div class="cot-card"><h4>'+E("Zinsdifferenz 2 Jahre, USA \u2212 Deutschland","2-year spread, US \u2212 Germany")+'</h4>'+
      '<svg class="dt-chart" viewBox="0 0 '+W+' '+(H+22)+'" preserveAspectRatio="none" role="img" aria-label="'+E("Verlauf der Zinsdifferenz","Spread history")+'">'+
      '<line class="g" x1="0" x2="'+W+'" y1="'+L.y(L.mx-(L.mx-L.mn)/2).toFixed(1)+'" y2="'+L.y(L.mx-(L.mx-L.mn)/2).toFixed(1)+'"/>'+
      '<path class="ln" d="'+L.d+'"/><circle cx="'+W+'" cy="'+L.y(last[1]).toFixed(1)+'" r="3.5"/></svg>'+
      '<p class="dt-axis"><span>'+fm(pts[0][0])+'</span><span>'+E("Hoch ","High ")+nf(2).format(Math.max.apply(null,pts.map(function(p){return p[1];})))+' · '+E("Tief ","Low ")+nf(2).format(Math.min.apply(null,pts.map(function(p){return p[1];})))+' · '+E("aktuell ","now ")+'<b>'+nf(2).format(last[1])+'</b> '+E("Pp.","pp")+'</span><span>'+fm(last[0])+'</span></p></div></div>';
    el.innerHTML=h;
  }
  function unitFmt(m,v){return m.key==="BTCUSD"?nf(0).format(v)+" USD":nf(1).format(v)+" pips";}
  function vol(d){
    var el=document.getElementById("dt-vol");if(!el)return;var v=d.vix;
    var W=600,H=90,L=line(v.series,W,H);
    var h='<div class="cot-card dt-vix"><div class="dt-vix-l"><h4>VIX</h4><p class="dt-big">'+nf(2).format(v.last)+'</p><p class="dt-s">'+E("Stand ","As of ")+fd(v.date)+'</p>'+
      '<p class="dt-s">'+E("Jahresmittel ","1-year average ")+nf(2).format(v.avg1y)+' · '+E("Spanne ","range ")+nf(2).format(v.min1y)+'\u2013'+nf(2).format(v.max1y)+'</p></div>'+
      '<div class="dt-vix-r"><svg class="dt-chart" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true"><line class="g" x1="0" x2="'+W+'" y1="'+L.y(v.avg1y).toFixed(1)+'" y2="'+L.y(v.avg1y).toFixed(1)+'"/><path class="ln" d="'+L.d+'"/></svg>'+
      '<p class="dt-axis"><span>'+fm(v.series[0][0])+'</span><span>'+E("Linie: Jahresmittel","Line: 1-year average")+'</span><span>'+fm(v.series[v.series.length-1][0])+'</span></p></div></div>';
    h+='<div class="dt-cards dt-cards3">';
    d.markets.forEach(function(m){var x=m.vol,ratio=x.move14p/x.move1yp,w=Math.min(100,ratio/2*100);
      h+='<article class="cot-card"><header><h4>'+(lg()==="en"?m.en:m.de)+'</h4><span>'+fd(x.date)+'</span></header><dl class="dt-dl">'+
        '<div><dt>'+E("Ø Tagesbewegung 14 Tage","Avg daily move 14 days")+'</dt><dd><b>'+unitFmt(m,x.move14)+'</b><small>'+nf(2).format(x.move14p)+' %</small></dd></div>'+
        '<div><dt>'+E("Ø Tagesbewegung 1 Jahr","Avg daily move 1 year")+'</dt><dd><b>'+unitFmt(m,x.move1y)+'</b><small>'+nf(2).format(x.move1yp)+' %</small></dd></div>'+
        '<div><dt>'+E("Historische Volatilität 20 Tage","Historical volatility 20 days")+'</dt><dd><b>'+nf(1).format(x.rv20)+' %</b><small>'+E("1 Jahr ","1 year ")+nf(1).format(x.rv1y)+' %</small></dd></div></dl>'+
        '<div class="dt-ratio"><div class="dt-ratio-bar"><i style="width:'+w.toFixed(1)+'%"></i><em></em></div><p>'+E("14 Tage im Verhältnis zum Jahresmittel","14 days relative to the 1-year average")+' <span>'+nf(2).format(ratio)+'\u00d7</span></p></div></article>';});
    h+='</div>';el.innerHTML=h;
  }
  var smode="mean",cmode="c60";
  function season(d){
    var el=document.getElementById("dt-season");if(!el)return;
    var cur=+today().slice(5,7),mn=[];for(var i=0;i<12;i++)mn.push(new Date(Date.UTC(2020,i,1)).toLocaleDateString(loc(),{month:"short",timeZone:"UTC"}).replace(".",""));
    var modes=[["mean",E("Ø Veränderung","Avg change")],["med",E("Median","Median")],["pos",E("Anteil positiv","Share positive")]];
    var h='<div class="dt-seg" role="group">'+modes.map(function(x){return '<button type="button" data-sm="'+x[0]+'" aria-pressed="'+(smode===x[0])+'">'+x[1]+'</button>';}).join("")+'</div>';
    h+='<div class="dt-scroll"><table class="dt-heat"><thead><tr><th>'+E("Markt","Market")+'</th>'+mn.map(function(x,i){return '<th'+(i+1===cur?' class="cur"':'')+'>'+x+'</th>';}).join("")+'</tr></thead><tbody>';
    d.markets.forEach(function(m){var s=m.season;
      h+='<tr><th>'+(lg()==="en"?m.en:m.de)+'<small>'+s.from+'\u2013'+s.to+'</small></th>';
      s.months.forEach(function(q,i){var v=q[smode],c="",txt="\u2013",a=0;
        if(v!=null){if(smode==="pos"){a=Math.min(1,Math.abs(v-50)/40);c=v>=50?"p":"n";txt=nf(0).format(v)+" %";}
          else{var sc=m.key==="BTCUSD"?20:2;a=Math.min(1,Math.abs(v)/sc);c=v>=0?"p":"n";txt=sgn(v,1);}}
        h+='<td class="'+c+(i+1===cur?' cur':'')+'" style="--a:'+a.toFixed(2)+'" title="n = '+q.n+'">'+txt+'</td>';});
      h+='</tr>';});
    h+='</tbody></table></div><p class="dt-s dt-dim">'+E("Monatsveränderung in %, aus Monatsendkursen. Die Farbstärke zeigt die Grösse des Werts. Markierte Spalte: laufender Monat.","Monthly change in %, from month-end prices. Colour strength shows the size of the value. Marked column: current month.")+'</p>';
    el.innerHTML=h;
    var sc=el.querySelector(".dt-scroll"),ch=el.querySelector("th.cur");if(sc&&ch&&sc.scrollWidth>sc.clientWidth)sc.scrollLeft=Math.max(0,ch.offsetLeft+ch.offsetWidth+8-sc.clientWidth);
    [].forEach.call(el.querySelectorAll("[data-sm]"),function(b){b.addEventListener("click",function(){smode=b.getAttribute("data-sm");season(d);});});
  }
  function corr(d){
    var el=document.getElementById("dt-corr");if(!el)return;var c=d.corr,names={};d.markets.forEach(function(m){names[m.key]=lg()==="en"?m.en:m.de;});
    var M=c[cmode];
    var h='<div class="dt-seg" role="group"><button type="button" data-cm="c60" aria-pressed="'+(cmode==="c60")+'">'+E("60 Tage","60 days")+'</button><button type="button" data-cm="c20" aria-pressed="'+(cmode==="c20")+'">'+E("20 Tage","20 days")+'</button></div>';
    h+='<div class="dt-scroll"><table class="dt-heat dt-corr"><thead><tr><th></th>'+c.keys.map(function(k){return '<th>'+names[k]+'</th>';}).join("")+'</tr></thead><tbody>';
    c.keys.forEach(function(a,i){h+='<tr><th>'+names[a]+'</th>';c.keys.forEach(function(b,j){var v=M[i][j];
      h+='<td class="'+(i===j?"diag":v>=0?"p":"n")+'" style="--a:'+(i===j?0:Math.min(1,Math.abs(v))).toFixed(2)+'">'+(i===j?"1":sgn(v,2))+'</td>';});h+='</tr>';});
    h+='</tbody></table></div><p class="dt-s dt-dim">'+E("Zeitraum ","Period ")+fd(cmode==="c60"?c.from60:c.from20)+' \u2013 '+fd(c.to)+'</p>';
    el.innerHTML=h;
    [].forEach.call(el.querySelectorAll("[data-cm]"),function(b){b.addEventListener("click",function(){cmode=b.getAttribute("data-cm");corr(d);});});
  }
  var BEN={A:[1927,1945,1965,1981,1999,2019,2035,2053],B:[1926,1935,1945,1953,1962,1972,1980,1989,1999,2007,2016,2026,2034,2043,2053],C:[1924,1931,1942,1951,1958,1969,1978,1985,1996,2005,2012,2023,2032,2039,2050,2059]};
  function cycle(){
    var el=document.getElementById("dt-cycle");if(!el)return;
    var Y0=1924,Y1=2059,W=1080,X0=40,X1=W-20,cy=+today().slice(0,4);
    function x(y){return X0+(y-Y0)/(Y1-Y0)*(X1-X0);}
    var rows=[["A",E("«Jahre, in denen Paniken aufgetreten sind und wieder auftreten werden»","“Years in which panics have occurred and will occur again”"),"a"],
              ["B",E("«Jahre guter Zeiten, hoher Preise und der Zeit zum Verkaufen»","“Years of good times, high prices and the time to sell”"),"b"],
              ["C",E("«Jahre harter Zeiten, tiefer Preise und einer guten Zeit zum Kaufen»","“Years of hard times, low prices and a good time to buy”"),"c"]];
    var RY={A:70,B:170,C:270},H=330;
    var s='<svg class="dt-ben" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+E("Benner-Zyklus 1924 bis 2059","Benner cycle 1924 to 2059")+'">';
    for(var y=1930;y<=2050;y+=10)s+='<line class="g" x1="'+x(y).toFixed(1)+'" x2="'+x(y).toFixed(1)+'" y1="30" y2="300"/><text class="ax" x="'+x(y).toFixed(1)+'" y="320">'+y+'</text>';
    if(cy>=Y0&&cy<=Y1)s+='<line class="now" x1="'+x(cy).toFixed(1)+'" x2="'+x(cy).toFixed(1)+'" y1="22" y2="300"/><text class="nowt" x="'+x(cy).toFixed(1)+'" y="16">'+cy+'</text>';
    rows.forEach(function(r){var k=r[0],ry=RY[k],ys=BEN[k];
      s+='<text class="rl" x="'+X0+'" y="'+(ry-34)+'">'+k+'</text><line class="base" x1="'+X0+'" x2="'+X1+'" y1="'+ry+'" y2="'+ry+'"/>';
      ys.forEach(function(y,i){var px=x(y).toFixed(1);s+='<circle class="d '+r[2]+(y===cy?' cur':'')+'" cx="'+px+'" cy="'+ry+'" r="'+(y===cy?7:5)+'"/><text class="yl'+(y===cy?' cur':'')+'" x="'+px+'" y="'+(ry+(i%2?24:-12))+'">'+y+'</text>';});
      for(var i=1;i<ys.length;i++){var mid=x((ys[i]+ys[i-1])/2).toFixed(1);if(k==="A")s+='<text class="gap" x="'+mid+'" y="'+(ry+24)+'">'+(ys[i]-ys[i-1])+'</text>';}
    });
    s+='</svg>';
    var h='<div class="cot-card dt-ben-card"><div class="dt-scroll">'+s+'</div>';
    h+='<ul class="dt-ben-leg">'+rows.map(function(r){return '<li><i class="'+r[2]+'"></i><span><b>'+r[0]+'</b> '+r[1]+'<small>'+BEN[r[0]].join(" · ")+'</small></span></li>';}).join("")+'</ul>';
    h+='<p class="dt-s">'+E("Die Zeilennamen sind Benners Bezeichnungen von 1875, sinngemäss übersetzt. Zeile A folgt dem Rhythmus 18, 20 und 16 Jahre. Die Linie markiert das laufende Jahr.","The row names are Benner’s 1875 labels. Row A follows a rhythm of 18, 20 and 16 years. The line marks the current year.")+'</p>';
    h+='<p class="dt-s">'+E("Ein historisches Rhythmusbild: Manche Jahre trafen ungefähr zu, etwa um 1999/2000 und 2007, andere lagen ein bis zwei Jahre daneben, etwa die Krisen von 1929 und 2020. Keine Prognose und keine Anlageberatung.","A historical rhythm picture: some years roughly matched, such as around 1999/2000 and 2007, others were off by one or two years, such as the crises of 1929 and 2020. Not a forecast and no investment advice.")+'</p></div>';
    el.innerHTML=h;
    var sc=el.querySelector(".dt-scroll"),nw=el.querySelector(".dt-ben .now");
    if(sc&&nw&&sc.scrollWidth>sc.clientWidth){var f=function(){var svg=el.querySelector(".dt-ben"),k=svg.getBoundingClientRect().width/W;sc.scrollLeft=Math.max(0,x(cy)*k-sc.clientWidth/2);};f();requestAnimationFrame(f);}
  }
  new MutationObserver(function(){var a=sec.querySelector('.dt-tab[aria-selected="true"]');if(a)render(a.getAttribute("data-tab"));}).observe(root,{attributes:true,attributeFilter:["data-lang"]});
  if(!fromHash(false))activate("cot");
  if(location.hash&&ids.indexOf(location.hash.slice(1))>=0)setTimeout(function(){fromHash(true);},60);
})();

/* Nach oben: erscheint nach etwas Scrollen */
(function(){
  var b=document.getElementById("to-top");if(!b)return;
  var ck=document.getElementById("cookie-banner");
  function upd(){var on=window.scrollY>600&&(!ck||ck.hidden);if(b.hidden===on)b.hidden=!on;}
  window.addEventListener("scroll",upd,{passive:true});window.addEventListener("resize",upd);upd();
  b.addEventListener("click",function(){var r=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;window.scrollTo({top:0,behavior:r?"auto":"smooth"});b.blur();});
})();

/* Mobile Leiste: Wisch-Hinweis (Verlauf + Pfeil) nur solange rechts noch Einträge verborgen sind */
(function(){
  var n=document.querySelector(".mnav"),s=n&&n.querySelector(".mnav-in");if(!s)return;
  function upd(){n.classList.toggle("has-more",s.scrollWidth-s.clientWidth-s.scrollLeft>6);}
  s.addEventListener("scroll",upd,{passive:true});window.addEventListener("resize",upd);
  var c=s.querySelector('[aria-current="page"],.is-current');
  if(c&&s.scrollWidth>s.clientWidth){s.scrollLeft=Math.max(0,c.offsetLeft-(s.clientWidth-c.offsetWidth)/2);}
  upd();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(upd);
})();

/* Charts-Seite: Markt wählen (Gruppen Devisen, Indizes, Rohstoffe, Krypto) */
(function(){
  var pick=document.getElementById("ch-picker"),chart=document.querySelector('.ch-chart[data-tv-widget="advanced"]');
  if(!pick||!chart)return;
  var btns=[].slice.call(pick.querySelectorAll(".ch-sym"));
  function select(sym,push){
    var b=null;btns.forEach(function(x){if(x.getAttribute("data-sym")===sym)b=x;});
    if(!b)return false;
    btns.forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false");});
    if(chart.getAttribute("data-sym")!==sym){
      chart.setAttribute("data-sym",sym);
      var on=document.documentElement.getAttribute("data-tv")==="on";
      if(on){chart.innerHTML="";window.mrMountOne(chart);}
    }
    if(push){try{history.replaceState(null,"","#"+sym);}catch(e){}}
    return true;
  }
  btns.forEach(function(b){b.addEventListener("click",function(){select(b.getAttribute("data-sym"),true);});});
  function fromHash(){var h=decodeURIComponent(location.hash.slice(1));if(h)select(h,false);}
  window.addEventListener("hashchange",fromHash);fromHash();
})();
