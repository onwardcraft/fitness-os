#!/usr/bin/env python3
"""Insert contextual internal links into .astro prose, safely.

Wraps the FIRST qualifying occurrence of a phrase inside a <p>…</p> in an <a>.
Skips occurrences that are inside an attribute, inside an existing <a>, inside a
heading, or inside a JS expression — and never adds a second link to the same
target on the same page.
"""
import re,os,sys,json,collections

def qualifying_spans(s, phrase):
    """Yield (start,end) of phrase occurrences that sit in plain <p> prose."""
    # mask regions we must not touch: existing anchors, all tags, script/style, frontmatter
    mask=bytearray(len(s))
    def block(rx):
        for m in re.finditer(rx,s,re.S|re.I):
            for i in range(m.start(),m.end()): mask[i]=1
    if s.startswith("---"):
        e=s.find("\n---",3)
        if e>0:
            for i in range(0,e+4): mask[i]=1
    block(r"<a\b[^>]*>.*?</a>")
    block(r"<script\b.*?</script>")
    block(r"<style\b.*?</style>")
    block(r"<h[1-6]\b[^>]*>.*?</h[1-6]>")
    block(r"<[^>]+>")            # any tag (so attributes are safe)
    block(r"\{[^{}]*\}")         # simple JSX expressions
    # allowed regions: inside <p>...</p>
    ok=bytearray(len(s))
    for m in re.finditer(r"<p\b[^>]*>(.*?)</p>",s,re.S|re.I):
        for i in range(m.start(1),m.end(1)): ok[i]=1
    rx=re.compile(r"(?<![A-Za-z0-9])"+re.escape(phrase)+r"(?![A-Za-z0-9])",re.I)
    for m in rx.finditer(s):
        a,b=m.span()
        if all(ok[i] and not mask[i] for i in range(a,b)):
            yield a,b

def main():
    apply="--apply" in sys.argv
    plan=json.load(open(sys.argv[1]))
    done=skipped=0; log=collections.Counter()
    for item in plan:
        p=item["file"]; tgt=item["target"]; phrase=item["phrase"]
        if not os.path.exists(p): print("  missing file",p); skipped+=1; continue
        s=open(p,encoding="utf-8").read()
        if f'href="{tgt}"' in s or f"href='{tgt}'" in s or f'href="{tgt.rstrip("/")}"' in s:
            log["already linked"]+=1; skipped+=1; continue
        spans=list(qualifying_spans(s,phrase))
        if not spans:
            log["no safe placement"]+=1; skipped+=1
            print(f"  - {p}: no safe spot for {phrase!r}")
            continue
        a,b=spans[0]
        s2=s[:a]+f'<a href="{tgt}">'+s[a:b]+"</a>"+s[b:]
        if apply: open(p,"w",encoding="utf-8").write(s2)
        done+=1
        print(f"  + {os.path.basename(p):44s} {phrase!r} -> {tgt}")
    print(f"{'APPLIED' if apply else 'DRY RUN'}: {done} links inserted, {skipped} skipped {dict(log)}")

if __name__=="__main__": main()
