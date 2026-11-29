#!/usr/bin/env python3
"""Check internal links in a built site (default _site/).

Understands Firebase cleanUrls (/foo serves foo.html, /dir/ serves dir/index.html)
and the redirect sources in firebase.json. Links to pages that exist in the old site
(~/code/motorballoon-old/motorballoon.com, the wget mirror) but aren't ported yet are listed separately and don't fail the check.

Usage: python3 -I scripts/linkcheck.py [_site] [--legacy ~/code/motorballoon-old/motorballoon.com]
Exit status 1 if any link is broken.
"""
import html, json, os, re, sys
from fnmatch import fnmatch
from urllib.parse import unquote, urlsplit

args = [a for a in sys.argv[1:] if not a.startswith("--")]
root = os.path.abspath(args[0] if args else "_site")
legacy = os.path.abspath(sys.argv[sys.argv.index("--legacy") + 1]) if "--legacy" in sys.argv else os.path.expanduser("~/code/motorballoon-old/motorballoon.com")
if "--legacy" in sys.argv:
    args = [a for a in args if os.path.abspath(a) != legacy]

ATTR = re.compile(r"""(?:href|src|srcset|background|action)\s*=\s*(["'])(.*?)\1""", re.I | re.S)
COMMENT = re.compile(r"<!--.*?-->|<link[^>]+rel=\"canonical\"[^>]*>", re.S | re.I)
SITE_HOSTS = {"motorballoon.com", "www.motorballoon.com"}

def redirect_globs():
    """Redirect sources from firebase.json as fnmatch globs, and regex sources compiled."""
    try:
        with open("firebase.json") as f:
            rules = json.load(f)["hosting"].get("redirects", [])
    except (OSError, KeyError, ValueError):
        return [], []
    srcs = [r["source"] for r in rules if "source" in r]
    regexes = [re.compile(r["regex"]) for r in rules if "regex" in r]
    out = []
    for s in srcs:  # expand {a,b} alternation; ** matches like *
        m = re.search(r"\{([^}]*)\}", s)
        alts = [s[: m.start()] + a + s[m.end():] for a in m.group(1).split(",")] if m else [s]
        out += [a.replace("**", "*") for a in alts]
    return out, regexes

GLOBS, REGEXES = redirect_globs()

def served(base, path):
    """True if Firebase (cleanUrls) would serve something at path from base."""
    rel = path.lstrip("/")
    f = os.path.join(base, rel)
    cands = [f, f + ".html", os.path.join(f, "index.html")]
    if rel.endswith(".html"):
        cands.append(f)
    return any(os.path.isfile(c) for c in cands)

def target(page, raw):
    u = urlsplit(html.unescape(raw.strip()))
    if u.scheme in ("http", "https"):
        if u.netloc.lower() not in SITE_HOSTS:
            return None
        path = u.path or "/"
    elif u.scheme or raw.startswith("//") or raw.startswith("#"):
        return None
    else:
        path = u.path
        if not path:
            return None
        if not path.startswith("/"):
            path = "/" + os.path.relpath(os.path.join(os.path.dirname(page), unquote(path)), root)
    path = unquote(path)
    trailing = path.endswith("/")
    path = os.path.normpath(path).replace(os.sep, "/")
    return path + ("/" if trailing and path != "/" else "")

broken, unported, absolute = {}, {}, set()
for d, _, files in os.walk(root):
    for fn in files:
        if not fn.endswith(".html"):
            continue
        page = os.path.join(d, fn)
        rel_page = os.path.relpath(page, root)
        text = COMMENT.sub("", open(page, encoding="utf-8", errors="replace").read())
        for m in ATTR.finditer(text):
            for raw in ([p.split()[0] for p in m.group(2).split(",") if p.strip()] if "srcset" in m.group(0).lower()[:7] else [m.group(2)]):
                if re.match(r"https?://(www\.)?motorballoon\.com", raw, re.I):
                    absolute.add((rel_page, raw))
                t = target(page, raw)
                if t is None or served(root, t) or any(fnmatch(t, g) for g in GLOBS) or any(r.search(t) for r in REGEXES):
                    continue
                bucket = unported if os.path.isdir(legacy) and served(legacy, t) else broken
                bucket.setdefault(t, set()).add(rel_page)

def show(title, d):
    print(f"{title}: {len(d)}")
    for t, pages in sorted(d.items()):
        print(f"  {t}  <- {', '.join(sorted(pages))[:160]}")

show("Not yet ported (exists in the old site)", unported)
show("Broken", broken)
print(f"Absolute links to motorballoon.com: {len(absolute)}")
sys.exit(1 if broken else 0)
