#!/usr/bin/env python3
"""Download the latest driving test figures from CSO and save them in data/cso/.

    python3 _agent/fetch_cso_stats.py            # newest month CSO has published
    python3 _agent/fetch_cso_stats.py 2026-11    # a particular month

Then set PERIOD in compile_cso_stats.py and run it. Uses only the standard library.
"""
import csv
import io
import sys
import urllib.request
from pathlib import Path

API = "https://ws.cso.ie/public/api.restful/PxStat.Data.Cube_API.ReadDataset/{}/CSV/1.0/en"
OUT = Path(__file__).resolve().parent / "data" / "cso"
FILES = [  # (table, statistic, file name)
    ("ROA30", "Driving Test Pass Rate", "ROA30-pass-rates"),
    ("ROA30", "Driving Tests Not Conducted / Abandoned", "ROA30-abandoned"),
    ("ROA36", "Estimated Time to Driving Test Invite at Month End", "ROA36-waiting-times"),
]
CAR = "Category B (Car or light van)"


def download(table: str) -> list[dict]:
    with urllib.request.urlopen(API.format(table), timeout=120) as res:
        return list(csv.DictReader(io.StringIO(res.read().decode("utf-8-sig"))))


def main() -> None:
    tables = {t: download(t) for t in ("ROA30", "ROA36")}
    wanted = sys.argv[1].replace("-", "") if len(sys.argv) > 1 else min(
        max(r["TLIST(M1)"] for r in rows) for rows in tables.values())
    period = f"{wanted[:4]}-{wanted[4:]}"
    for table, statistic, name in FILES:
        rows = [r for r in tables[table]
                if r["TLIST(M1)"] == wanted and r["Statistic Label"] == statistic
                and r.get("Driving Test Categories", CAR) == CAR]
        if not rows:
            raise SystemExit(f"CSO has no {statistic} for {period}")
        columns = [c for c in ("Statistic Label", "Month", "Driving Test Categories",
                               "Driving Test Centre", "UNIT", "VALUE") if c in rows[0]]
        with (OUT / f"{name}-{period}.csv").open("w", newline="", encoding="utf-8") as fh:
            writer = csv.DictWriter(fh, columns, extrasaction="ignore", quoting=csv.QUOTE_ALL)
            writer.writeheader()
            writer.writerows(rows)
        print(f"{name}-{period}.csv: {len(rows)} rows")


if __name__ == "__main__":
    main()
