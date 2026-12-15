#!/usr/bin/env python3
# fetch_data.py - market data for the "Daten" section -> data/markets.json, data/rates.json
# Sources (free, attribution): ECB euro foreign exchange reference rates; FRED (St. Louis Fed):
# CBBTCUSD (Coinbase, citation required), VIXCLS (Cboe, citation required), DGS2, DGS10, DFEDTARU, DFEDTARL, ECBDFR;
# Bank of England (IUDBEDR); SNB data portal (snboffzisa, LZ); Deutsche Bundesbank (BBSIS yields).
import csv, io, json, math, os, sys, zipfile, datetime, statistics, urllib.request
UA = {"User-Agent": "markt-radar-data/1.0 (+https://fxrebermanagement-star.github.io/markt-radar/)"}
def get(url, tries=3):
    for i in range(tries):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90).read()
        except Exception as e:
            err = e
    raise err
TODAY = datetime.date.today()
def fred(sid, start):
    raw = get("https://fred.stlouisfed.org/graph/fredgraph.csv?id=%s&cosd=%s" % (sid, start)).decode()
    out = []
    for r in list(csv.reader(io.StringIO(raw)))[1:]:
        if len(r) > 1 and r[1] not in ("", "."):
            out.append((r[0], float(r[1])))
    return out
# ---------- prices ----------
def ecb_fx():
    z = zipfile.ZipFile(io.BytesIO(get("https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist.zip")))
    rows = list(csv.DictReader(io.StringIO(z.read(z.namelist()[0]).decode())))
    s = {k: [] for k in ("EURUSD", "USDCHF", "EURCHF", "GBPUSD", "USDJPY")}
    for r in rows:
        try:
            usd, chf, gbp, jpy = (float(r[k]) for k in ("USD", "CHF", "GBP", "JPY"))
        except (ValueError, KeyError):
            continue
        d = r["Date"]
        s["EURUSD"].append((d, usd)); s["EURCHF"].append((d, chf))
        s["USDCHF"].append((d, chf / usd)); s["GBPUSD"].append((d, usd / gbp)); s["USDJPY"].append((d, jpy / usd))
    for k in s: s[k].sort()
    return s
MK = [  # key, de, en, unit factor for "pips/points", unit label, decimals, annualisation days
    ("EURUSD", "EUR/USD", "EUR/USD", 10000, "pips", 4, 252),
    ("USDCHF", "USD/CHF", "USD/CHF", 10000, "pips", 4, 252),
    ("EURCHF", "EUR/CHF", "EUR/CHF", 10000, "pips", 4, 252),
    ("GBPUSD", "GBP/USD", "GBP/USD", 10000, "pips", 4, 252),
    ("USDJPY", "USD/JPY", "USD/JPY", 100, "pips", 2, 252),
    ("BTCUSD", "Bitcoin", "Bitcoin", 1, "USD", 0, 365),
]
def rets(ser):
    return [(ser[i][0], math.log(ser[i][1] / ser[i - 1][1])) for i in range(1, len(ser))]
def vol_block(key, ser, fac, ann):
    last = ser[-1]; one_y = (TODAY - datetime.timedelta(days=365)).isoformat()
    ch = [(ser[i][0], abs(ser[i][1] - ser[i - 1][1]), abs(ser[i][1] / ser[i - 1][1] - 1)) for i in range(1, len(ser))]
    y = [c for c in ch if c[0] >= one_y]; c14 = ch[-14:]
    r = [x[1] for x in rets(ser)]; ry = [x[1] for x in rets([p for p in ser if p[0] >= one_y])]
    rv20 = statistics.pstdev(r[-20:]) * math.sqrt(ann) * 100
    rvy = statistics.pstdev(ry) * math.sqrt(ann) * 100
    return {"last": round(last[1], 6), "date": last[0],
            "move14": round(statistics.mean(c[1] for c in c14) * fac, 2), "move14p": round(statistics.mean(c[2] for c in c14) * 100, 3),
            "move1y": round(statistics.mean(c[1] for c in y) * fac, 2), "move1yp": round(statistics.mean(c[2] for c in y) * 100, 3),
            "rv20": round(rv20, 2), "rv1y": round(rvy, 2)}
def corr(a, b):
    ma, mb = statistics.mean(a), statistics.mean(b)
    sa = math.sqrt(sum((x - ma) ** 2 for x in a)); sb = math.sqrt(sum((x - mb) ** 2 for x in b))
    return sum((x - ma) * (y - mb) for x, y in zip(a, b)) / (sa * sb) if sa and sb else 0.0
def month_ends(ser):
    me = {}
    for d, v in ser: me[d[:7]] = v
    return sorted(me.items())
def seasonality(ser, years=20):
    me = month_ends(ser); cur = TODAY.strftime("%Y-%m")
    first_year = TODAY.year - years
    by = {m: [] for m in range(1, 13)}
    for i in range(1, len(me)):
        ym, v = me[i]
        if ym >= cur or int(ym[:4]) < first_year: continue
        if me[i - 1][0] != prev_month(ym): continue
        by[int(ym[5:])].append((v / me[i - 1][1] - 1) * 100)
    out = []
    for m in range(1, 13):
        x = by[m]
        out.append({"m": m, "n": len(x), "mean": round(statistics.mean(x), 2) if x else None,
                    "med": round(statistics.median(x), 2) if x else None,
                    "pos": round(sum(1 for v in x if v > 0) / len(x) * 100) if x else None})
    yrs = sorted({int(me[i][0][:4]) for i in range(1, len(me)) if me[i][0] < cur and int(me[i][0][:4]) >= first_year})
    return {"from": yrs[0] if yrs else None, "to": yrs[-1] if yrs else None, "months": out}
def prev_month(ym):
    y, m = int(ym[:4]), int(ym[5:])
    return "%04d-%02d" % ((y, m - 1) if m > 1 else (y - 1, 12))
def markets():
    fx = ecb_fx()
    fx["BTCUSD"] = fred("CBBTCUSD", "2014-12-01")
    vix = fred("VIXCLS", (TODAY - datetime.timedelta(days=800)).isoformat())
    res = {"generated": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "markets": []}
    for key, de, en, fac, unit, dec, ann in MK:
        ser = fx[key]
        res["markets"].append({"key": key, "de": de, "en": en, "unit": unit, "dec": dec,
                               "vol": vol_block(key, ser, fac, ann), "season": seasonality(ser)})
    # correlations on common dates (ECB fixing days; Bitcoin close of the same calendar day)
    maps = {k: dict(fx[k]) for k, *_ in MK}
    common = sorted(set.intersection(*(set(m) for m in maps.values())))
    common = common[-61:]
    R = {k: [math.log(maps[k][common[i]] / maps[k][common[i - 1]]) for i in range(1, len(common))] for k in maps}
    keys = [k for k, *_ in MK]
    res["corr"] = {"keys": keys, "to": common[-1], "from60": common[-61], "from20": common[-21],
                   "c60": [[round(corr(R[a], R[b]), 2) for b in keys] for a in keys],
                   "c20": [[round(corr(R[a][-20:], R[b][-20:]), 2) for b in keys] for a in keys]}
    one_y = (TODAY - datetime.timedelta(days=365)).isoformat()
    vy = [v for d, v in vix if d >= one_y]
    wk = [p for p in vix if p[0] >= one_y][::5]
    res["vix"] = {"last": vix[-1][1], "date": vix[-1][0], "avg1y": round(statistics.mean(vy), 2), "min1y": min(vy), "max1y": max(vy),
                  "series": [[d, v] for d, v in wk] + ([[vix[-1][0], vix[-1][1]]] if wk and wk[-1][0] != vix[-1][0] else [])}
    return res
# ---------- rates ----------
def last_change(ser):
    cur = ser[-1][1]; i = len(ser) - 1
    while i > 0 and ser[i - 1][1] == cur: i -= 1
    return {"value": cur, "since": ser[i][0], "prev": ser[i - 1][1] if i > 0 else None, "date": ser[-1][0]}
def boe():
    raw = get("https://www.bankofengland.co.uk/boeapps/database/_iadb-fromshowcolumns.asp?csv.x=yes&Datefrom=01/Jan/2000&Dateto=now&SeriesCodes=IUDBEDR&CSVF=TN&UsingCodes=Y").decode()
    out = []
    for r in list(csv.reader(io.StringIO(raw)))[1:]:
        if len(r) > 1 and r[1].strip():
            out.append((datetime.datetime.strptime(r[0].strip(), "%d %b %Y").date().isoformat(), float(r[1])))
    return sorted(out)
def snb():
    raw = get("https://data.snb.ch/api/cube/snboffzisa/data/csv/en").decode("utf-8-sig")
    out = []
    for line in raw.splitlines():
        p = [x.strip('"\r ') for x in line.split(";")]
        if len(p) == 3 and p[1] == "LZ" and p[2] != "":
            out.append((p[0], float(p[2])))
    return sorted(out)
def buba(code, start):
    url = ("https://api.statistiken.bundesbank.de/rest/data/BBSIS/D.I.ZAR.ZI.EUR.S1311.B.A604.%s.R.A.A._Z._Z.A?format=csv&startPeriod=%s" % (code, start))
    out = []
    for line in get(url).decode("utf-8-sig").splitlines():
        p = line.split(";")
        if len(p) >= 2 and len(p[0]) == 10 and p[0][:2] in ("19", "20") and p[1] not in (".", ""):
            out.append((p[0], float(p[1].replace(",", "."))))
    return out
def rates():
    start = (TODAY - datetime.timedelta(days=760)).isoformat()
    up, lo = fred("DFEDTARU", "2008-12-16"), fred("DFEDTARL", "2008-12-16")
    fed = last_change(up); fed["lower"] = lo[-1][1]; fed["prev_lower"] = None
    lc = last_change(lo); fed["prev_lower"] = lc["prev"]
    res = {"generated": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
           "policy": {"fed": fed, "ecb": last_change(fred("ECBDFR", "1999-01-01")), "boe": last_change(boe())}}
    s = snb(); sl = last_change(s); sl["monthly"] = True
    res["policy"]["snb"] = sl
    us2, us10 = dict(fred("DGS2", start)), dict(fred("DGS10", start))
    de2, de10 = dict(buba("R02XX", start)), dict(buba("R10XX", start))
    def latest(d): k = max(d); return {"v": d[k], "date": k}
    res["yields"] = {"us2": latest(us2), "us10": latest(us10), "de2": latest(de2), "de10": latest(de10)}
    common = sorted(set(us2) & set(de2))
    pts = [[d, round(us2[d] - de2[d], 2)] for d in common]
    res["spread2"] = pts[::3] + ([pts[-1]] if pts and (len(pts) - 1) % 3 else [])
    c10 = sorted(set(us10) & set(de10)); c2 = common
    res["spread_last"] = {"s2": round(us2[c2[-1]] - de2[c2[-1]], 2), "d2": c2[-1], "s10": round(us10[c10[-1]] - de10[c10[-1]], 2), "d10": c10[-1]}
    return res
def dump(obj, path):
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    with open(path, "w", encoding="utf-8") as f: json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))
    print("wrote", path)
if __name__ == "__main__":
    outdir = sys.argv[1] if len(sys.argv) > 1 else "data"
    dump(markets(), os.path.join(outdir, "markets.json"))
    dump(rates(), os.path.join(outdir, "rates.json"))
