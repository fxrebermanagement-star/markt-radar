#!/usr/bin/env python3
"""Baut die festen Seiten der Website aus tools/src/ (Menü, Kopf, Fussleiste und Seiteninhalte).

Aufruf im Repo-Hauptordner:   python3 tools/build_pages.py
Schreibt die fertigen HTML-Seiten (index.html, maps.html, ..., 404.html) in den Hauptordner.
Quellen:  tools/src/head.html, top.html (Menü), tail.html (Fusszeile, Cookie-Hinweis, Skript)
          tools/src/pages/<seite>.html  (nur der Inhalt zwischen Menü und Fusszeile)
Menü oder Fusszeile ändern: Datei in tools/src/ bearbeiten und das Skript neu laufen lassen.
Cache-Hashes für styles.css und app.js werden automatisch gesetzt.
"""
import os,re,hashlib,html
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=os.path.join(ROOT,'tools','src')
BASE='https://rolfreber.com/'
def rd(p): return open(os.path.join(SRC,p),encoding='utf-8').read()
HEAD,TOP,TAIL=rd('head.html'),rd('top.html'),rd('tail.html')
IDX_DESC='Rolf Reber · Markt-Radar: Tägliche Maps auf X, Newsletter, Strategie-Check und Portfolio-Analyse, Session Windows (Free Tool) und der Indikator Markt-Radar RR25. Kontext statt Signale.'
# file, nav key, title DE, title EN, description DE, description EN, og image slug, page name (for og alt)
PAGES=[
 ('index.html',None,'Rolf Reber · Markt-Radar – Kontext statt Signale','Rolf Reber · Markt-Radar – Context, not signals',IDX_DESC,None,'index','Startseite'),
 ('ueber-mich.html','about','Über mich · Rolf Reber · Markt-Radar','About · Rolf Reber · Markt-Radar','Über Rolf Reber: Trader seit rund 20 Jahren, Markt-Radar und die Handschrift hinter den Tages-Maps.','About Rolf Reber: trader for about 20 years, Markt-Radar and the hand behind the daily maps.','ueber-mich','Über mich'),
 ('maps.html','maps','Tages-Maps · Rolf Reber · Markt-Radar','Daily maps · Rolf Reber · Markt-Radar','Die Tages-Maps von Rolf Reber auf X: Sitzungen, Spannen und Marken für EUR/USD, DAX, S&P, Gold und Bitcoin, dazu die wichtigsten Wirtschaftstermine.','The daily maps by Rolf Reber on X: sessions, ranges and levels for EUR/USD, DAX, S&P, gold and Bitcoin, plus the key economic events.','maps','Tages-Maps'),
 ('angebot.html','offer','Angebot · Rolf Reber · Markt-Radar','Offer · Rolf Reber · Markt-Radar','Newsletter, Strategie-Check, Portfolio-Analyse und Markt-Radar RR25 von Rolf Reber. Alle Angebote kundenspezifisch, mit Preisen. Keine Anlageberatung.','Newsletters, strategy check, portfolio review and Markt-Radar RR25 by Rolf Reber. All offers tailored, with prices. Not investment advice.','angebot','Angebot'),
 ('bestellen.html','offer','Bestellen auf Rechnung · Rolf Reber · Markt-Radar','Order by invoice · Rolf Reber · Markt-Radar','Bestellen auf Rechnung bei Rolf Reber · Markt-Radar: Produkt wählen, Bestellung senden, Rechnung per E-Mail erhalten, nach der Überweisung freigeschaltet bzw. zugestellt. Keine Anlageberatung.','Order by invoice from Rolf Reber · Markt-Radar: choose a product, send your order, receive the invoice by email, and access is activated or delivered after the bank transfer. Not investment advice.','angebot','Bestellen'),
 ('free-tool.html','offer','Session Windows · Free Tool · Rolf Reber · Markt-Radar','Session Windows · Free Tool · Rolf Reber · Markt-Radar','Kostenlose Open-Source-Indikatoren für TradingView: Session Windows mit den Handelssitzungen Asien, London und New York und Daily & Weekly Anchors mit Tages- und Wochenmarken. Kontext statt Signale.','Free open-source indicators for TradingView: Session Windows with the Asia, London and New York trading sessions, and Daily & Weekly Anchors with daily and weekly levels. Context, not signals.','free-tool','Session Windows · Free Tool'),
 ('rr25.html','offer','Markt-Radar · RR25 · Rolf Reber','Markt-Radar · RR25 · Rolf Reber','Markt-Radar · RR25: der Indikator für TradingView mit Sitzungsfenstern und Referenzmarken. Kontext statt Signale.','Markt-Radar · RR25: the TradingView indicator with session windows and reference levels. Context, not signals.','rr25','Markt-Radar · RR25'),
 ('maerkte.html','markets','Märkte · Rolf Reber · Markt-Radar','Markets · Rolf Reber · Markt-Radar','Kurse im Überblick: Devisen, Indizes, Rohstoffe und Krypto. Zur Orientierung, nicht als Handelsempfehlung.','Quotes at a glance: forex, indices, commodities and crypto. For orientation, not as trading advice.','maerkte','Märkte'),
 ('charts.html','markets','Charts · Rolf Reber · Markt-Radar','Charts · Rolf Reber · Markt-Radar','Kerzencharts von TradingView für Devisen, Indizes, Rohstoffe und Krypto. Zur Orientierung, keine Anlageberatung.','Candlestick charts from TradingView for forex, indices, commodities and crypto. For orientation, not investment advice.','maerkte','Charts'),
 ('daten.html','data','Daten · Rolf Reber · Markt-Radar','Data · Rolf Reber · Markt-Radar','Marktdaten im Überblick: COT, Zinsen, Volatilität, Saisonalität, Korrelationen und der Benner-Zyklus aus offiziellen und frei nutzbaren Quellen.','Market data at a glance: COT, rates, volatility, seasonality, correlations and the Benner cycle from official and freely usable sources.','daten','Daten'),
 ('fragen.html','faq','FAQ · Rolf Reber · Markt-Radar','FAQ · Rolf Reber · Markt-Radar','Häufige Fragen zu Markt-Radar, kurz und sachlich beantwortet.','Frequently asked questions about Markt-Radar, answered briefly and plainly.','fragen','FAQ'),
 ('kontakt.html','contact','Kontakt · Rolf Reber · Markt-Radar','Contact · Rolf Reber · Markt-Radar','Kontakt zu Rolf Reber: X, TradingView oder E-Mail.','Contact Rolf Reber: X, TradingView or email.','kontakt','Kontakt'),
 ('impressum.html',None,'Impressum · Rolf Reber · Markt-Radar','Imprint · Rolf Reber · Markt-Radar','Impressum von Rolf Reber · Markt-Radar.','Legal notice of Rolf Reber · Markt-Radar.','impressum','Impressum'),
 ('datenschutz.html',None,'Datenschutz · Rolf Reber · Markt-Radar','Privacy · Rolf Reber · Markt-Radar','Datenschutz auf der Seite von Rolf Reber · Markt-Radar.','Privacy on the Rolf Reber · Markt-Radar site.','datenschutz','Datenschutz'),
 ('404.html',None,'Seite nicht gefunden · Rolf Reber · Markt-Radar','Page not found · Rolf Reber · Markt-Radar','Diese Seite gibt es nicht. Zurück zur Startseite von Rolf Reber · Markt-Radar.','This page does not exist. Back to the start page of Rolf Reber · Markt-Radar.','index','Seite nicht gefunden'),
]
def esc(s): return html.escape(s,quote=True)
def meta(file,td,te,dd,slug,name):
    url=BASE+('' if file=='index.html' else file)
    img=BASE+'assets/og/og-%s.jpg'%slug
    alt='Rolf Reber im Anzug mit pinker Fliege, Sonnenbrille und Zigarre vor Bildschirmen im Handelssaal – '+name
    ogd='Tägliche Maps auf X, freie Werkzeuge auf TradingView, Kontext statt Signale.' if file=='index.html' else dd
    m=['<title>%s</title>'%esc(td),'<meta name="description" content="%s">'%esc(dd)]
    if file=='404.html': m.append('<meta name="robots" content="noindex">')
    else: m.append('<link rel="canonical" href="%s">'%url)
    m+=['<meta property="og:type" content="website">','<meta property="og:site_name" content="Rolf Reber · Markt-Radar">','<meta property="og:locale" content="de_CH">','<meta property="og:locale:alternate" content="en_US">',
        '<meta property="og:url" content="%s">'%url,'<meta property="og:title" content="%s">'%esc(td),'<meta property="og:description" content="%s">'%esc(ogd),
        '<meta property="og:image" content="%s">'%img,'<meta property="og:image:type" content="image/jpeg">','<meta property="og:image:width" content="1200">','<meta property="og:image:height" content="630">','<meta property="og:image:alt" content="%s">'%esc(alt),
        '<meta name="twitter:card" content="summary_large_image">','<meta name="twitter:site" content="@rolfreber25">','<meta name="twitter:creator" content="@rolfreber25">',
        '<meta name="twitter:title" content="%s">'%esc(td),'<meta name="twitter:description" content="%s">'%esc(ogd),'<meta name="twitter:image" content="%s">'%img,'<meta name="twitter:image:alt" content="%s">'%esc(alt)]
    return '\n'.join(m)
def mark_current(t,key,file):
    want={'about':'ueber-mich.html','maps':'maps.html','faq':'fragen.html','contact':'kontakt.html'}
    if key in want:
        a='<a href="%s">'%want[key]; assert a in t; t=t.replace(a,'<a href="%s" aria-current="page">'%want[key])
    if key in ('offer','data','markets'):
        for ctl,cls in ({'offer':('dd-ind','mdd-panel'),'data':('dd-daten','mdd-daten'),'markets':('dd-maerkte','mdd-maerkte')}[key][0:1]+('nav-dd-btn',),{'offer':('dd-ind','mdd-panel'),'data':('dd-daten','mdd-daten'),'markets':('dd-maerkte','mdd-maerkte')}[key][1:2]+('mnav-dd-btn',)):
            a='class="%s" aria-expanded="false" aria-controls="%s"'%(cls,ctl); assert t.count(a)==1
            t=t.replace(a,'class="%s is-current" aria-expanded="false" aria-controls="%s"'%(cls,ctl))
    if file in ('free-tool.html','rr25.html'):
        a='<a href="%s">'%file; assert a in t; t=t.replace(a,'<a href="%s" aria-current="page">'%file)
    return t
def absolute(t):
    # for 404.html: it is served from any depth, so use absolute site paths
    return re.sub(r'(href|src)="(?!https?:|mailto:|#|/|data:)([^"]*)"',lambda m:'%s="/%s"'%(m.group(1),m.group(2)),t)
def read_hash(p):
    return hashlib.sha1(open(os.path.join(ROOT,p),'rb').read()).hexdigest()[:10]
CSSV,JSV=read_hash('styles.css'),read_hash('app.js')
for file,key,td,te,dd,de_,slug,name in PAGES:
    body=rd('pages/'+file)
    attrs='' if file=='index.html' else ' data-title-de="%s" data-title-en="%s" data-desc-de="%s" data-desc-en="%s"'%(esc(td),esc(te),esc(dd),esc(de_))
    doc=HEAD.replace('{{HTMLATTRS}}',attrs).replace('{{META}}',meta(file,td,te,dd,slug,name))+mark_current(TOP,key,file)+'<main id="main">\n'+body.rstrip('\n')+'\n</main>'+TAIL
    doc=doc.replace('{{CSSV}}',CSSV).replace('{{JSV}}',JSV)
    if file=='404.html': doc=absolute(doc)
    open(os.path.join(ROOT,file),'w',encoding='utf-8').write(doc)
    print(file,len(doc))
