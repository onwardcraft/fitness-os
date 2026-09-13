#!/usr/bin/env python3
"""Repoint internal links that resolve to redirect stubs or non-existent routes."""
import re,os,sys,collections

ROOT="src"
SKIP=(".bak",)
SKIPDIR=("seo-audit",)

# (regex, replacement) — order matters; all are boundary-safe
RULES=[
 # /programs/push-pull-legs -> -guide, but NEVER touch the already-correct -guide URL
 (re.compile(r"/programs/push-pull-legs(?!-guide)(?![a-z-])"), "/programs/push-pull-legs-guide"),
 # /calculators/* is not a real route; the calculators live at /tools/*
 (re.compile(r"/calculators/tdee-calculator(?![a-z-])"), "/tools/tdee-calculator"),
 (re.compile(r"/calculators/tdee(?![a-z-])"), "/tools/tdee-calculator"),
 (re.compile(r"/calculators/macronutrient-calculator(?![a-z-])"), "/tools/macro-calculator"),
 (re.compile(r"/calculators/macro-calculator(?![a-z-])"), "/tools/macro-calculator"),
 (re.compile(r"/calculators/protein(?![a-z-])"), "/tools/protein-calculator"),
 (re.compile(r"/calculators/carbohydrate(?![a-z-])"), "/tools/macro-calculator"),
 # true-duplicate glossary aliases -> canonical term
 (re.compile(r"/glossary/amrap-2(?![a-z-])"), "/glossary/amrap"),
 (re.compile(r"/glossary/pistol-squat-2(?![a-z-])"), "/glossary/pistol-squat"),
 (re.compile(r'"amrap-2"'), '"amrap"'),
 (re.compile(r'"pistol-squat-2"'), '"pistol-squat"'),
 # genuinely distinct terms wrongly aliased -> restored canonical slugs
 (re.compile(r"/glossary/muscle-up-2(?![a-z-])"), "/glossary/bar-muscle-up"),
 (re.compile(r'"muscle-up-2"'), '"bar-muscle-up"'),
 (re.compile(r"/glossary/conditioning-2(?![a-z-])"), "/glossary/conditioning-bodybuilding"),
 (re.compile(r'"conditioning-2"'), '"conditioning-bodybuilding"'),
]

def main():
    apply="--apply" in sys.argv
    tally=collections.Counter(); files=0
    for dp,dns,fns in os.walk(ROOT):
        dns[:]=[d for d in dns if d not in SKIPDIR]
        for fn in fns:
            if fn.endswith(SKIP): continue
            p=os.path.join(dp,fn)
            try: s=open(p,encoding="utf-8").read()
            except (UnicodeDecodeError,IsADirectoryError): continue
            o=s
            for rx,rep in RULES:
                s,n=rx.subn(rep,s)
                if n: tally[rx.pattern]+=n
            if s!=o:
                files+=1
                if apply: open(p,"w",encoding="utf-8").write(s)
    print(f"{'APPLIED' if apply else 'DRY RUN'}: {sum(tally.values())} replacements across {files} files")
    for k,v in tally.most_common(): print(f"  {v:4d}  {k}")

if __name__=="__main__": main()
