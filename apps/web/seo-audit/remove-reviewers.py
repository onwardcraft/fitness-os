#!/usr/bin/env python3
"""Remove fabricated individual reviewers and the "Expert reviewed" badge.

Data-driven routes (glossary/exercises) clear themselves once the `reviewer`
key is dropped, because their render + schema sites are already guarded.
Per-page .astro files need the const, the byline block and the schema node removed.
"""
import json,re,os,sys,collections

DATA=["src/data/glossary-content.json","src/data/exercises-content.json"]
RX_CONST=re.compile(r"[ \t]*const reviewer = \{[^}]*\};\n")
RX_BLOCK=re.compile(r"[ \t]*<div class=\"cred-row rev\">.*?</div>\n",re.S)
RX_SCHEMA=re.compile(r"[ \t]*reviewedBy: \{[^{}]*(?:\{[^{}]*\}[^{}]*)*\},?\n")
RX_SCHEMA_INLINE=re.compile(r"\s*\.\.\.\((?:rich|c)\.reviewer \? \{ reviewedBy:.*?\} : \{\}\),")

def main():
    apply="--apply" in sys.argv
    t=collections.Counter()
    for f in DATA:
        D=json.load(open(f,encoding="utf-8"))
        for k,v in D.items():
            if isinstance(v,dict) and "reviewer" in v:
                v.pop("reviewer"); t[os.path.basename(f)]+=1
        if apply: json.dump(D,open(f,"w",encoding="utf-8"),ensure_ascii=False,indent=1)
    for dp,dns,fns in os.walk("src"):
        dns[:]=[d for d in dns if "backup" not in d]
        for fn in fns:
            if not fn.endswith(".astro"): continue
            p=os.path.join(dp,fn); s=open(p,encoding="utf-8").read(); o=s
            s=RX_CONST.sub("",s)
            s=RX_BLOCK.sub("",s)
            s=RX_SCHEMA_INLINE.sub("",s)
            if "reviewer" in s:
                s=RX_SCHEMA.sub("",s)
            if s!=o:
                if "reviewer" in s:
                    t["STILL REFERENCES reviewer"]+=1
                    print("  !! leftover reviewer ref:",p)
                else:
                    t["astro cleaned"]+=1
                if apply: open(p,"w",encoding="utf-8").write(s)
    print(("APPLIED" if apply else "DRY RUN"),dict(t))

if __name__=="__main__": main()
