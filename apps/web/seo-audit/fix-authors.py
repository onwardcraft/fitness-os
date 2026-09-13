#!/usr/bin/env python3
"""Normalise the site byline to a single team author and strip fabricated reviewers.

Pass 1 (--authors): every author becomes "Nishaana Research Team".
Pass 2 (--reviewers): removes the invented individual reviewers.
"""
import json,re,os,sys,collections

TEAM="Nishaana Research Team"
FAKE=["Dr. Priya Sharma","Dr. Marcus Hadley","Dr. Marcus Hale","Dr. Alex Mercer","Dr. [Placeholder]"]
OLD_AUTHORS=["Nishaana Coaching Team","Nishaana Editorial Team"]
DATA=["src/data/glossary-content.json","src/data/exercises-content.json"]

def walk_astro():
    for dp,dns,fns in os.walk("src"):
        dns[:]=[d for d in dns if "backup" not in d]
        for fn in fns:
            if fn.endswith(".astro"): yield os.path.join(dp,fn)

def do_authors(apply):
    t=collections.Counter()
    for f in DATA:
        D=json.load(open(f,encoding="utf-8"))
        for k,v in D.items():
            if not isinstance(v,dict): continue
            a=v.get("author")
            if isinstance(a,dict) and a.get("name")!=TEAM:
                a["name"]=TEAM; t[f]+=1
            elif a is None:
                v["author"]={"name":TEAM,"url":"/about"}; t[f]+=1
        if apply: json.dump(D,open(f,"w",encoding="utf-8"),ensure_ascii=False,indent=1)
    for p in walk_astro():
        s=open(p,encoding="utf-8").read(); o=s
        for old in OLD_AUTHORS:
            s=s.replace("'%s'"%old,"'%s'"%TEAM).replace('"%s"'%old,'"%s"'%TEAM)
        if s!=o:
            t["astro"]+=1
            if apply: open(p,"w",encoding="utf-8").write(s)
    print("authors -> %r: %s" % (TEAM,dict(t)))

def do_reviewers(apply):
    t=collections.Counter()
    for f in DATA:
        D=json.load(open(f,encoding="utf-8"))
        for k,v in D.items():
            if isinstance(v,dict) and "reviewer" in v:
                v.pop("reviewer"); t[f]+=1
        if apply: json.dump(D,open(f,"w",encoding="utf-8"),ensure_ascii=False,indent=1)
    # .astro: neutralise the reviewer object; render/schema sites are guarded separately
    rx=re.compile(r"const reviewer = \{[^}]*\};")
    for p in walk_astro():
        s=open(p,encoding="utf-8").read()
        if not rx.search(s): continue
        s2=rx.sub("const reviewer = null;",s)
        if s2!=s:
            t["astro"]+=1
            if apply: open(p,"w",encoding="utf-8").write(s2)
    print("reviewers removed: %s" % dict(t))

if __name__=="__main__":
    apply="--apply" in sys.argv
    if "--authors" in sys.argv: do_authors(apply)
    if "--reviewers" in sys.argv: do_reviewers(apply)
    print("APPLIED" if apply else "DRY RUN")
