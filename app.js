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
