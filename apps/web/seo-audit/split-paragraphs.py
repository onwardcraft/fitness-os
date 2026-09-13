#!/usr/bin/env python3
"""Split over-long single-paragraph prose fields into readable paragraphs.

Deterministic and lossless: inserts blank-line breaks at SENTENCE boundaries only.
No word is added, removed, or reordered. Verified by an exact token-sequence assert.

Usage:  python3 split-paragraphs.py --dry-run     (preview)
        python3 split-paragraphs.py --apply       (writes, after .bak backup)
"""
import json,re,sys,shutil,os

TARGETS={"src/data/glossary-content.json":["whatIs","howItWorks"],
         "src/data/exercises-content.json":["intro","musclesNote","answer","programmingNote",
                                            "rom","warmup","movementStandard","whoShouldDoIt",
                                            "breathingTempo","rpe"]}
MAX_PARA_WORDS=55      # start a new paragraph once this is exceeded
MIN_PARA_SENTS=2       # never leave a 1-sentence orphan paragraph

def sentences(t):
    # protect common abbreviations and decimals from the splitter
    p=re.sub(r"\b(e\.g|i\.e|vs|approx|Dr|Mr|Mrs|St|etc)\.",r"\1<DOT>",t)
    p=re.sub(r"(\d)\.(\d)",r"\1<DOT>\2",p)
    out=[s.replace("<DOT>",".").strip() for s in re.split(r"(?<=[.!?])\s+",p) if s.strip()]
    return out

def split_block(text):
    if "\n\n" in text: return text            # already paragraphed
    ss=sentences(text)
    if len(ss)<3: return text
    paras,cur,n=[],[],0
    for s in ss:
        cur.append(s); n+=len(s.split())
        if n>=MAX_PARA_WORDS and len(cur)>=MIN_PARA_SENTS:
            paras.append(" ".join(cur)); cur,n=[],0
    if cur:
        if len(cur)<MIN_PARA_SENTS and paras: paras[-1]+=" "+" ".join(cur)
        else: paras.append(" ".join(cur))
    return "\n\n".join(paras)

def main():
    apply="--apply" in sys.argv
    changed=tot=0
    for fn,fields in TARGETS.items():
        if not os.path.exists(fn): continue
        D=json.load(open(fn))
        for slug,rec in D.items():
            if not isinstance(rec,dict): continue
            for f in fields:
                v=rec.get(f)
                if not isinstance(v,str) or len(v.split())<=90: continue
                tot+=1
                new=split_block(v)
                if new==v: continue
                # losslessness guarantee
                assert new.split()==v.split(), f"token drift in {slug}.{f}"
                rec[f]=new; changed+=1
        if apply:
            shutil.copy(fn,fn+".bak")
            json.dump(D,open(fn,"w"),ensure_ascii=False,indent=1)
    print(f"{'APPLIED' if apply else 'DRY RUN'}: {changed} of {tot} long blocks split"
          f"{' (originals saved as .bak)' if apply else ''}")

if __name__=="__main__": main()
