#!/usr/bin/env python3
"""Fail the build when an internal link resolves to nothing, or to a noindex stub.

Run after `astro build`:   python3 seo-audit/check-links.py
Exit 1 on broken links. Use --warn-stubs to also fail on redirect-stub links.
"""
import os,re,sys,json,collections
from html.parser import HTMLParser

DIST="dist"

class P(HTMLParser):
    def __init__(s):
        super().__init__(); s.links=[]; s.robots=""; s.canon=""; s.n_chars=0; s.skip=0
    def handle_starttag(s,t,a):
        d=dict(a)
        if t=="a" and d.get("href"): s.links.append(d["href"])
        elif t=="meta" and d.get("name")=="robots": s.robots=d.get("content","")
        elif t=="link" and d.get("rel")=="canonical": s.canon=d.get("href","")
        elif t in ("script","style"): s.skip+=1
    def handle_endtag(s,t):
        if t in ("script","style") and s.skip: s.skip-=1
    def handle_data(s,d):
        if not s.skip: s.n_chars+=len(d.strip())

def norm(h):
    h=h.split("#")[0].split("?")[0]
    h=re.sub(r"^https?://(www\.)?nishaana\.com","",h)
    if not h.startswith("/"): return None
    if not h.endswith("/"): h+="/"
    return re.sub(r"/+","/",h)

def main():
    pages={}
    for dp,_,fns in os.walk(DIST):
        for fn in fns:
            if not fn.endswith(".html"): continue
            p=os.path.join(dp,fn); rel=os.path.relpath(p,DIST)
            url="/"+rel[:-len("index.html")] if rel.endswith("index.html") else "/"+rel[:-5]+"/"
            url=re.sub(r"/+","/",url)
            pr=P(); pr.feed(open(p,encoding="utf-8",errors="ignore").read())
            pages[url]=pr
    known=set(pages)
    stubs={u for u,pr in pages.items() if "noindex" in pr.robots and pr.n_chars<400}
    # static assets that exist on disk but aren't html pages
    assets={"/"+os.path.relpath(os.path.join(dp,f),DIST) for dp,_,fs in os.walk(DIST) for f in fs}
    broken=collections.defaultdict(list); stubbed=collections.defaultdict(list)
    for u,pr in pages.items():
        for h in set(pr.links):
            n=norm(h)
            if not n or n in known: 
                if n in stubs: stubbed[n].append(u)
                continue
            if n.rstrip("/") in assets or n in assets: continue
            broken[n].append(u)
    print("pages: %d | broken targets: %d (%d links) | stub targets linked: %d (%d links)"
          % (len(pages),len(broken),sum(len(v) for v in broken.values()),
             len(stubbed),sum(len(v) for v in stubbed.values())))
    for t,srcs in sorted(broken.items(),key=lambda x:-len(x[1]))[:40]:
        print("  BROKEN %4d links -> %s   e.g. %s" % (len(srcs),t,srcs[0]))
    for t,srcs in sorted(stubbed.items(),key=lambda x:-len(x[1]))[:20]:
        print("  STUB   %4d links -> %s   e.g. %s" % (len(srcs),t,srcs[0]))
    # Baseline-aware gate: fail only on NEW breakage, so the 424 pages that were
    # already missing don't block every build while they're being written.
    BASE="seo-audit/broken-baseline.json"
    if "--update-baseline" in sys.argv:
        json.dump(sorted(broken),open(BASE,"w"),indent=1)
        print("baseline updated: %d known-missing targets" % len(broken)); return 0
    base=set(json.load(open(BASE))) if os.path.exists(BASE) else set()
    new_broken=sorted(set(broken)-base)
    fixed=sorted(base-set(broken))
    if fixed: print("\n%d baseline target(s) now resolved - run --update-baseline to lock it in" % len(fixed))
    if new_broken:
        print("\nFAIL: %d NEW broken target(s) introduced:" % len(new_broken))
        for t in new_broken[:20]: print("   %s   e.g. %s" % (t,broken[t][0]))
        return 1
    if len(stubbed) and "--warn-stubs" in sys.argv:
        print("\nFAIL: links into noindex stubs (--warn-stubs)"); return 1
    print("\nOK: no new broken links (%d known-missing targets in baseline)" % len(base))
    return 0

if __name__=="__main__": sys.exit(main())
