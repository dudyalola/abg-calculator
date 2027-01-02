#!/usr/bin/env python3
"""Inject the shared theme into every IM Tools page.

Each page must stay one self-contained file (the vault copies open from disk),
so the theme is inlined between <!--THEME--> markers instead of linked. Edit
the files in theme/, then run:  python3 theme/build.py   (or: build.py learn, for one page)
"""
import pathlib, re, sys
T = pathlib.Path(__file__).resolve().parent
ROOT = T.parent
PAGES = {
    "abg":   (ROOT / "abg/index.html",   ["shared.css", "legacy.css", "depth.css", "motion.css"]),
    "liver": (ROOT / "liver/index.html", ["shared.css", "legacy.css", "depth.css", "motion.css"]),
    "abx":   (ROOT / "abx/index.html",   ["shared.css", "legacy.css", "abx.css", "depth.css", "motion.css"]),
    "preop": (ROOT / "preop/index.html", ["shared.css", "preop.css", "depth.css", "motion.css"]),
    "learn": (ROOT / "learn/index.html", ["shared.css", "depth.css", "motion.css"]),
    "cal":   (ROOT.parent / "opd-calendar/index.html", ["shared.css", "cal.css", "depth.css", "motion.css"]),
}
read = lambda n: (T / n).read_text(encoding="utf-8")
for tool, (page, css) in PAGES.items():
    if sys.argv[1:] and tool not in sys.argv[1:]:
        continue
    block = ("<!--THEME-->\n<script>\nwindow.IM_TOOL=%r;\n" % tool + read("shared.js") + read("hero.js") + "</script>\n<style>\n"
             + "".join(map(read, css)) + "</style>\n<!--/THEME-->")
    src = page.read_text(encoding="utf-8")
    out, n = re.subn(r"<!--THEME-->.*?<!--/THEME-->", lambda m: block, src, flags=re.S)
    if n != 1:
        sys.exit(f"{page}: expected one THEME block, found {n}")
    page.write_text(out, encoding="utf-8")
    print("built", tool)
