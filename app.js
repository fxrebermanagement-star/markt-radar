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
    ticker:{js:"ticker-tape",cfg:function(l){return {symbols:[sy("FX:EURUSD","EUR/USD"),sy("FX:USDCHF","USD/CHF"),sy("CAPITALCOM:DE40","DAX"),sy("FOREXCOM:SPXUSD","S&P 500"),sy("SIX:SMI","SMI"),sy("OANDA:XAUUSD","Gold"),sy("BITSTAMP:BTCUSD","Bitcoin")],showSymbolLogo:false,isTransparent:true,displayMode:"adaptive",colorTheme:"dark",locale:loc(l)};}},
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
