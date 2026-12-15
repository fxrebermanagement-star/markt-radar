#!/usr/bin/env python3
"""Erzeugt die 1200x630-Vorschaubilder (assets/og/og-<seite>.jpg) mit dem Foto aus dem Hero.
Braucht: python3, playwright (chromium), Pillow. Aufruf im Hauptordner: python3 tools/make_og.py"""
import os,html,threading,functools,http.server
from playwright.sync_api import sync_playwright
W=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.path.join(W,"assets","og"); os.makedirs(OUT,exist_ok=True)
PAGES=[("index","Markt-Radar","Kontext statt Signale"),("ueber-mich","Über mich","Trader seit rund 20 Jahren"),("maps","Tages-Maps","Sitzungen, Spannen und Marken"),("angebot","Angebot","Newsletter, Checks und Analysen"),("free-tool","Session Windows","Free Tool · Indikator für TradingView"),("rr25","Markt-Radar · RR25","Der Indikator für TradingView"),("maerkte","Märkte","Kurse im Überblick"),("daten","Daten","COT, Zinsen, Volatilität und mehr"),("fragen","FAQ","Häufige Fragen, kurz und sachlich"),("kontakt","Kontakt","X, TradingView oder E-Mail"),("impressum","Impressum","Rolf Reber · Markt-Radar"),("datenschutz","Datenschutz","Rolf Reber · Markt-Radar")]
TPL="""<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
@font-face{font-family:Inter;src:url("assets/fonts/inter-var.woff2") format("woff2");font-weight:100 900}
@font-face{font-family:JB;src:url("assets/fonts/jbmono.woff2") format("woff2");font-weight:100 800}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1200px;height:630px;background:#0b0f14;position:relative;overflow:hidden;font-family:Inter,sans-serif;color:#e9eef5}
.photo{position:absolute;right:0;top:0;width:660px;height:630px;background:url("assets/hero-foto.jpg") 50% 22%/auto 840px no-repeat}
.fade{position:absolute;right:0;top:0;width:700px;height:630px;background:linear-gradient(90deg,#0b0f14 0%,rgba(11,15,20,.88) 18%,rgba(11,15,20,.25) 52%,rgba(11,15,20,0) 100%)}
.glow{position:absolute;left:-200px;top:-200px;width:700px;height:700px;background:radial-gradient(closest-side,rgba(60,198,189,.16),rgba(60,198,189,0))}
.txt{position:absolute;left:72px;top:0;bottom:0;width:640px;display:flex;flex-direction:column;justify-content:center}
.brand{display:flex;align-items:center;gap:14px;margin-bottom:46px}
.brand img{width:44px;height:auto;border-radius:9px}
.brand span{font:500 20px/1 JB,monospace;letter-spacing:.18em;color:#f0a53f;text-transform:uppercase}
h1{font-weight:800;font-size:__FS__px;line-height:1.02;letter-spacing:-.035em}
h1 i{font-style:normal;color:#3cc6bd}
.sub{margin-top:26px;font-size:30px;color:#8f9cb0;font-weight:450;letter-spacing:-.005em}
.bar{position:absolute;left:0;right:0;bottom:0;height:8px;background:linear-gradient(90deg,#3cc6bd,#f0a53f)}
.url{position:absolute;left:72px;bottom:34px;font:500 17px/1 JB,monospace;letter-spacing:.12em;color:#56647a}
</style></head><body><div class="photo"></div><div class="fade"></div><div class="glow"></div>
<div class="txt"><div class="brand"><img src="assets/mark.png" alt=""><span>Rolf Reber · Markt-Radar</span></div><h1>__T__</h1><div class="sub">__S__</div></div>
<div class="url">fxrebermanagement-star.github.io/markt-radar</div><div class="bar"></div></body></html>"""
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=W)
s=http.server.ThreadingHTTPServer(("127.0.0.1",0),H); port=s.server_address[1]
threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=["--no-sandbox"])
    c=b.new_context(viewport={"width":1200,"height":630},device_scale_factor=1)
    pg=c.new_page()
    for slug,t,sub in PAGES:
        fs=104 if len(t)<=12 else (84 if len(t)<=16 else 70)
        t_html=html.escape(t)
        if slug=="index": t_html='Markt-<i>Radar</i>'
        h=TPL.replace("__T__",t_html).replace("__S__",html.escape(sub)).replace("__FS__",str(fs))
        open(W+"/_og.html","w").write(h)
        pg.goto(f"http://127.0.0.1:{port}/_og.html",wait_until="networkidle"); pg.wait_for_timeout(400)
        pg.screenshot(path=f"{OUT}/og-{slug}.png")
    os.remove(W+"/_og.html")
    b.close()
from PIL import Image
for slug,_,_ in PAGES:
    Image.open(f"{OUT}/og-{slug}.png").convert("RGB").save(f"{OUT}/og-{slug}.jpg",quality=84,optimize=True)
    os.remove(f"{OUT}/og-{slug}.png")
