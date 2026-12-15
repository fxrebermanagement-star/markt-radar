#!/usr/bin/env python3
# fetch_cot.py - weekly CFTC Commitments of Traders (Legacy, futures only) -> data/cot.json
# Source: CFTC Public Reporting Environment, dataset 6dca-aqww (https://publicreporting.cftc.gov)
import json, urllib.request, urllib.parse, datetime, os, sys
MARKETS = [
  # FX / currencies
  ("eur","099741","Euro (EUR)","Euro (EUR)","CME"),
  ("chf","092741","Schweizer Franken (CHF)","Swiss franc (CHF)","CME"),
  ("jpy","097741","Japanischer Yen (JPY)","Japanese yen (JPY)","CME"),
  ("gbp","096742","Britisches Pfund (GBP)","British pound (GBP)","CME"),
  ("dxy","098662","US-Dollar-Index (DXY)","US dollar index (DXY)","ICE"),
  # Equity indices / volatility
  ("es","13874A","S&P 500 E-mini","S&P 500 E-mini","CME"),
  ("nq","209742","Nasdaq 100 E-mini","Nasdaq 100 E-mini","CME"),
  ("dj","124603","Dow Jones (DJIA x $5)","Dow Jones (DJIA x $5)","CBOT"),
  ("nky","240743","Nikkei 225 (Yen)","Nikkei 225 (yen)","CME"),
  ("vix","1170E1","VIX-Futures","VIX futures","CFE"),
  # Commodities
  ("gold","088691","Gold","Gold","COMEX"),
  ("silver","084691","Silber","Silver","COMEX"),
  ("hg","085692","Kupfer","Copper","COMEX"),
  ("wti","067651","Rohöl WTI","Crude oil WTI","NYMEX"),
  ("brent","06765T","Rohöl Brent (Last Day)","Crude oil Brent (last day)","NYMEX"),
  # Rates
  ("zn","043602","US-Staatsanleihe 10 J. (T-Note)","10-year T-note","CBOT"),
  # Crypto
  ("btc","133741","Bitcoin (CME)","Bitcoin (CME)","CME"),
  ("eth","146021","Ether (CME)","Ether (CME)","CME"),
  ("xrp","176740","XRP (CME)","XRP (CME)","CME"),
  ("doge","168LM2","Dogecoin (Perp-Style)","Dogecoin (perp-style)","Coinbase"),
]
WEEKS = 27
FIELDS = ["report_date_as_yyyy_mm_dd","cftc_contract_market_code","open_interest_all",
          "noncomm_positions_long_all","noncomm_positions_short_all",
          "comm_positions_long_all","comm_positions_short_all",
          "noncomm_postions_spread_all","nonrept_positions_long_all","nonrept_positions_short_all"]
def main(out):
    since = (datetime.date.today() - datetime.timedelta(weeks=WEEKS+3)).isoformat()
    codes = ",".join("'%s'" % m[1] for m in MARKETS)
    q = {"$select": ",".join(FIELDS),
         "$where": "cftc_contract_market_code in(%s) AND report_date_as_yyyy_mm_dd >= '%s'" % (codes, since),
         "$order": "report_date_as_yyyy_mm_dd ASC", "$limit": "5000"}
    url = "https://publicreporting.cftc.gov/resource/6dca-aqww.json?" + urllib.parse.urlencode(q)
    req = urllib.request.Request(url, headers={"User-Agent": "markt-radar-cot/1.0"})
    rows = json.load(urllib.request.urlopen(req, timeout=60))
    by = {}
    for r in rows:
        by.setdefault(r["cftc_contract_market_code"], []).append(r)
    res = []
    for key, code, de, en, ex in MARKETS:
        h = []
        for r in by.get(code, []):
            h.append([r["report_date_as_yyyy_mm_dd"][:10]] + [int(float(r.get(k) or 0)) for k in FIELDS[2:]])
        h = h[-WEEKS:]
        if len(h) < 2:
            sys.exit("too little data for %s" % code)
        res.append({"key": key, "code": code, "de": de, "en": en, "ex": ex, "h": h})
    latest = max(m["h"][-1][0] for m in res)
    data = {"source": "CFTC Commitments of Traders, Legacy Report, Futures only (dataset 6dca-aqww)",
            "fields": ["date","open_interest","noncomm_long","noncomm_short","comm_long","comm_short","noncomm_spread","nonrept_long","nonrept_short"],
            "report_date": latest,
            "fetched": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "markets": res}
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    print("wrote", out, "report_date", latest, "markets", len(res))
if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "data/cot.json")
