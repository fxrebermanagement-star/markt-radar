#!/usr/bin/env python3
# fetch_data.py - market data for the "Daten" section -> data/markets.json, data/rates.json
# Sources (free, attribution): ECB euro foreign exchange reference rates; FRED (St. Louis Fed):
# CBBTCUSD (Coinbase, citation required), VIXCLS (Cboe, citation required), DGS2, DGS10, DFEDTARU, DFEDTARL, ECBDFR;
# Bank of England (IUDBEDR); SNB data portal (snboffzisa, LZ); Deutsche Bundesbank (BBSIS yields).
# If FRED is unavailable (e.g. HTTP 403), each FRED series is taken from a free fallback source instead:
# CBBTCUSD -> Coinbase Exchange daily candles; VIXCLS -> Cboe VIX history CSV; DGS2/DGS10 -> US Treasury
# daily par yield curve CSV; DFEDTARU/DFEDTARL -> New York Fed EFFR target range; ECBDFR -> ECB Data Portal
# (FM.D.U2.EUR.4F.KR.DFR.LEV). If FRED and the fallback both fail, the affected values are kept from the
# existing JSON file, and the rest is still updated.
import csv, io, json, math, os, sys, zipfile, datetime, statistics, urllib.request
UA = {"User-Agent": "markt-radar-data/1.0 (+https://rolfreber.com/)"}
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

def log(msg):
    print(msg, file=sys.stderr)
def fred_series(sid, start):
    """FRED first; returns (series, "fred"). Raises if FRED fails or returns no data."""
    out = fred(sid, start)
    if not out:
        raise ValueError("FRED %s: no data" % sid)
    return out
def _utc_today():
    return datetime.datetime.now(datetime.timezone.utc).date()
def coinbase_btc(start):
    """Coinbase Exchange BTC-USD daily candles (UTC days). FRED CBBTCUSD dated D is the Coinbase close of the
    UTC day D+1 (00:00 UTC on D+2), so each candle is dated one day earlier. Only finished UTC days are used.
    Coinbase candles start on 2015-07-20."""
    today = _utc_today()
    d = max(datetime.date.fromisoformat(start), datetime.date(2015, 7, 1))
    closes = {}
    while d <= today:
        e = min(d + datetime.timedelta(days=299), today + datetime.timedelta(days=1))
        url = ("https://api.exchange.coinbase.com/products/BTC-USD/candles?granularity=86400&start=%sT00:00:00Z&end=%sT00:00:00Z"
               % (d.isoformat(), e.isoformat()))
        for x in json.loads(get(url)):
            cd = datetime.datetime.fromtimestamp(x[0], datetime.timezone.utc).date()
            if cd < today:  # finished UTC day only
                closes[cd] = float(x[4])
        d = e
    return sorted(((c - datetime.timedelta(days=1)).isoformat(), v) for c, v in closes.items()
                  if (c - datetime.timedelta(days=1)).isoformat() >= start)
def cboe_vix(start):
    """Cboe VIX daily history (close), same values as FRED VIXCLS."""
    raw = get("https://cdn.cboe.com/api/global/us_indices/daily_prices/VIX_History.csv").decode("utf-8-sig")
    out = []
    for r in csv.DictReader(io.StringIO(raw)):
        try:
            d = datetime.datetime.strptime(r["DATE"].strip(), "%m/%d/%Y").date().isoformat()
            v = float(r["CLOSE"])
        except (ValueError, KeyError, AttributeError):
            continue
        if d >= start:
            out.append((d, v))
    return sorted(out)
def treasury_yields(start):
    """US Treasury daily par yield curve, columns '2 Yr' and '10 Yr' (source of FRED DGS2/DGS10)."""
    s2, s10 = [], []
    for y in range(int(start[:4]), _utc_today().year + 1):
        url = ("https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/"
               "%d/all?type=daily_treasury_yield_curve&field_tdr_date_value=%d&page&_format=csv" % (y, y))
        for r in csv.DictReader(io.StringIO(get(url).decode("utf-8-sig"))):
            try:
                d = datetime.datetime.strptime(r["Date"].strip(), "%m/%d/%Y").date().isoformat()
            except (ValueError, KeyError, AttributeError):
                continue
            if d < start:
                continue
            for col, s in (("2 Yr", s2), ("10 Yr", s10)):
                try:
                    s.append((d, float(r[col])))
                except (ValueError, KeyError, TypeError):
                    pass
    return sorted(set(s2)), sorted(set(s10))
_UST = {}
def treasury_2y(start):
    if start not in _UST: _UST[start] = treasury_yields(start)
    return _UST[start][0]
def treasury_10y(start):
    if start not in _UST: _UST[start] = treasury_yields(start)
    return _UST[start][1]
_NYFED = {}
def nyfed_targets(start):
    """New York Fed EFFR data: target range (targetRateFrom = lower, targetRateTo = upper), business days."""
    if start not in _NYFED:
        url = ("https://markets.newyorkfed.org/api/rates/unsecured/effr/search.json?startDate=%s&endDate=%s"
               % (start, _utc_today().isoformat()))
        rows = json.loads(get(url))["refRates"]
        up, lo = [], []
        for r in rows:
            try:
                d = r["effectiveDate"]
                lo.append((d, float(r["targetRateFrom"]))); up.append((d, float(r["targetRateTo"])))
            except (KeyError, TypeError, ValueError):
                continue
        _NYFED[start] = (sorted(up), sorted(lo))
    return _NYFED[start]
def nyfed_upper(start):
    return nyfed_targets(start)[0]
def nyfed_lower(start):
    return nyfed_targets(start)[1]
def ecb_dfr(start):
    """ECB Data Portal: deposit facility rate, level, daily (same series as FRED ECBDFR)."""
    url = "https://data-api.ecb.europa.eu/service/data/FM/D.U2.EUR.4F.KR.DFR.LEV?format=csvdata&startPeriod=%s" % start
    out = []
    for r in csv.DictReader(io.StringIO(get(url).decode("utf-8-sig"))):
        try:
            out.append((r["TIME_PERIOD"], float(r["OBS_VALUE"])))
        except (KeyError, TypeError, ValueError):
            continue
    return sorted(out)
SOURCE = {}  # series id -> "fred", "fallback" or "none"
def load_series(sid, start, fallback):
    """FRED, then fallback. Returns None if both fail (caller keeps previous values)."""
    try:
        s = fred_series(sid, start)
        SOURCE[sid] = "fred"
        return s
    except Exception as e:
        log("%s: FRED failed (%s), trying fallback" % (sid, e))
    try:
        s = fallback(start)
        if not s:
            raise ValueError("no data")
        SOURCE[sid] = "fallback"
        log("%s: fallback used (%d values, last %s %s)" % (sid, len(s), s[-1][0], s[-1][1]))
        return s
    except Exception as e:
        SOURCE[sid] = "none"
        log("%s: fallback failed too (%s), keeping previous values" % (sid, e))
        return None
def read_prev(path):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return None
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
def markets(prev=None):
    """prev: existing markets.json (kept in parts whose source failed). Returns None if nothing can be written."""
    prev = prev or {}
    prev_mk = {m.get("key"): m for m in prev.get("markets", []) if isinstance(m, dict)}
    try:
        fx = ecb_fx()
    except Exception as e:
        log("ECB FX failed (%s)" % e)
        fx = None
    fx_ok = fx is not None
    if not fx_ok:
        if not prev_mk:
            log("markets.json: no previous file, nothing written")
            return None
        fx = {}
    btc = load_series("CBBTCUSD", "2014-12-01", coinbase_btc) if fx_ok else None
    vix = load_series("VIXCLS", (TODAY - datetime.timedelta(days=800)).isoformat(), cboe_vix)
    if fx_ok:
        fx["BTCUSD"] = btc
    res = {"generated": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "markets": []}
    for key, de, en, fac, unit, dec, ann in MK:
        ser = fx.get(key)
        if ser:
            entry = {"key": key, "de": de, "en": en, "unit": unit, "dec": dec,
                     "vol": vol_block(key, ser, fac, ann), "season": seasonality(ser)}
            # Coinbase candles only start in July 2015: keep the stored Bitcoin seasonality (from 2015) instead
            if key == "BTCUSD" and SOURCE.get("CBBTCUSD") == "fallback" and ser[0][0] > "2015-01-31" \
                    and prev_mk.get("BTCUSD", {}).get("season"):
                entry["season"] = prev_mk["BTCUSD"]["season"]
                log("BTCUSD: seasonality kept from previous markets.json (fallback history starts %s)" % ser[0][0])
            res["markets"].append(entry)
        elif key in prev_mk:
            res["markets"].append(prev_mk[key])
            log("%s: kept previous values" % key)
        else:
            log("markets.json: %s unavailable and no previous file, nothing written" % key)
            return None
    # correlations on common dates (ECB fixing days; Bitcoin close of the same calendar day)
    if fx_ok and btc:
        maps = {k: dict(fx[k]) for k, *_ in MK}
        common = sorted(set.intersection(*(set(m) for m in maps.values())))
        common = common[-61:]
        R = {k: [math.log(maps[k][common[i]] / maps[k][common[i - 1]]) for i in range(1, len(common))] for k in maps}
        keys = [k for k, *_ in MK]
        res["corr"] = {"keys": keys, "to": common[-1], "from60": common[-61], "from20": common[-21],
                       "c60": [[round(corr(R[a], R[b]), 2) for b in keys] for a in keys],
                       "c20": [[round(corr(R[a][-20:], R[b][-20:]), 2) for b in keys] for a in keys]}
    elif "corr" in prev:
        res["corr"] = prev["corr"]
        log("corr: kept previous values")
    else:
        log("markets.json: correlations unavailable and no previous file, nothing written")
        return None
    if vix:
        one_y = (TODAY - datetime.timedelta(days=365)).isoformat()
        vy = [v for d, v in vix if d >= one_y]
        wk = [p for p in vix if p[0] >= one_y][::5]
        res["vix"] = {"last": vix[-1][1], "date": vix[-1][0], "avg1y": round(statistics.mean(vy), 2), "min1y": min(vy), "max1y": max(vy),
                      "series": [[d, v] for d, v in wk] + ([[vix[-1][0], vix[-1][1]]] if wk and wk[-1][0] != vix[-1][0] else [])}
    elif "vix" in prev:
        res["vix"] = prev["vix"]
        log("vix: kept previous values")
    else:
        log("markets.json: VIX unavailable and no previous file, nothing written")
        return None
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
def safe(name, fn, *a):
    try:
        return fn(*a)
    except Exception as e:
        log("%s failed (%s)" % (name, e))
        return None
def rates(prev=None):
    """prev: existing rates.json (kept in parts whose source failed). Returns None if nothing can be written."""
    prev = prev or {}
    pp = prev.get("policy", {}) if isinstance(prev.get("policy", {}), dict) else {}
    py = prev.get("yields", {}) if isinstance(prev.get("yields", {}), dict) else {}
    start = (TODAY - datetime.timedelta(days=760)).isoformat()
    res = {"generated": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "policy": {}}
    # Fed target range: both bounds from FRED, otherwise both from the New York Fed fallback
    fed = None
    try:
        up, lo = fred_series("DFEDTARU", "2008-12-16"), fred_series("DFEDTARL", "2008-12-16")
        SOURCE["DFEDTARU"] = SOURCE["DFEDTARL"] = "fred"
    except Exception as e:
        log("DFEDTARU/DFEDTARL: FRED failed (%s), trying fallback" % e)
        up = lo = None
        try:
            up, lo = nyfed_targets("2008-12-16")
            if not up or not lo:
                raise ValueError("no data")
            SOURCE["DFEDTARU"] = SOURCE["DFEDTARL"] = "fallback"
            log("DFEDTARU/DFEDTARL: fallback used (last %s %s-%s)" % (up[-1][0], lo[-1][1], up[-1][1]))
        except Exception as e2:
            SOURCE["DFEDTARU"] = SOURCE["DFEDTARL"] = "none"
            log("DFEDTARU/DFEDTARL: fallback failed too (%s), keeping previous values" % e2)
            up = lo = None
    if up and lo:
        fed = last_change(up); fed["lower"] = lo[-1][1]; fed["prev_lower"] = None
        lc = last_change(lo); fed["prev_lower"] = lc["prev"]
    policy = {"fed": fed, "ecb": None, "boe": None, "snb": None}
    ecb = load_series("ECBDFR", "1999-01-01", ecb_dfr)
    if ecb:
        policy["ecb"] = last_change(ecb)
    b = safe("Bank of England", boe)
    if b:
        policy["boe"] = last_change(b)
    s = safe("SNB", snb)
    if s:
        sl = last_change(s); sl["monthly"] = True
        policy["snb"] = sl
    for k in ("fed", "ecb", "boe", "snb"):
        if policy[k] is None:
            if k in pp:
                policy[k] = pp[k]
                log("policy.%s: kept previous values" % k)
            else:
                log("rates.json: policy.%s unavailable and no previous file, nothing written" % k)
                return None
        res["policy"][k] = policy[k]
    us2 = load_series("DGS2", start, treasury_2y)
    us10 = load_series("DGS10", start, treasury_10y)
    de2 = safe("Bundesbank R02XX", buba, "R02XX", start)
    de10 = safe("Bundesbank R10XX", buba, "R10XX", start)
    us2, us10 = (dict(us2) if us2 else None), (dict(us10) if us10 else None)
    de2, de10 = (dict(de2) if de2 else None), (dict(de10) if de10 else None)
    def latest(d): k = max(d); return {"v": d[k], "date": k}
    y = {"us2": latest(us2) if us2 else None, "us10": latest(us10) if us10 else None,
         "de2": latest(de2) if de2 else None, "de10": latest(de10) if de10 else None}
    for k in y:
        if y[k] is None:
            if k in py:
                y[k] = py[k]
                log("yields.%s: kept previous values" % k)
            else:
                log("rates.json: yields.%s unavailable and no previous file, nothing written" % k)
                return None
    res["yields"] = y
    if us2 and de2:
        common = sorted(set(us2) & set(de2))
        pts = [[d, round(us2[d] - de2[d], 2)] for d in common]
        res["spread2"] = pts[::3] + ([pts[-1]] if pts and (len(pts) - 1) % 3 else [])
    elif "spread2" in prev:
        res["spread2"] = prev["spread2"]
        log("spread2: kept previous values")
    else:
        log("rates.json: spread2 unavailable and no previous file, nothing written")
        return None
    psl = prev.get("spread_last", {}) if isinstance(prev.get("spread_last", {}), dict) else {}
    sl = dict(psl)
    if us2 and de2:
        c2 = sorted(set(us2) & set(de2))
        sl["s2"] = round(us2[c2[-1]] - de2[c2[-1]], 2); sl["d2"] = c2[-1]
    if us10 and de10:
        c10 = sorted(set(us10) & set(de10))
        sl["s10"] = round(us10[c10[-1]] - de10[c10[-1]], 2); sl["d10"] = c10[-1]
    if not all(k in sl for k in ("s2", "d2", "s10", "d10")):
        log("rates.json: spread_last unavailable and no previous file, nothing written")
        return None
    res["spread_last"] = {k: sl[k] for k in ("s2", "d2", "s10", "d10")}
    return res
def dump(obj, path):
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    with open(path, "w", encoding="utf-8") as f: json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))
    print("wrote", path)
if __name__ == "__main__":
    outdir = sys.argv[1] if len(sys.argv) > 1 else "data"
    pm, pr = os.path.join(outdir, "markets.json"), os.path.join(outdir, "rates.json")
    ok = True
    try:
        m = markets(read_prev(pm))
    except Exception as e:
        log("markets failed (%s)" % e); m = None
    if m is None:
        log("markets.json unchanged"); ok = False
    else:
        dump(m, pm)
    try:
        r = rates(read_prev(pr))
    except Exception as e:
        log("rates failed (%s)" % e); r = None
    if r is None:
        log("rates.json unchanged"); ok = False
    else:
        dump(r, pr)
    log("sources: " + ", ".join("%s=%s" % kv for kv in sorted(SOURCE.items())))
    sys.exit(0 if ok else 1)
