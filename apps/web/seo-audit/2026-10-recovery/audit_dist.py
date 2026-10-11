#!/usr/bin/env python3
"""Audit the built Astro site (apps/web/dist) for technical SEO defects.

Usage: python3 audit_dist.py <dist_dir> <out_prefix>
Writes <out_prefix>.json (summary) and <out_prefix>-urls.csv (per-URL inventory).
"""
import csv, json, os, re, sys
from collections import Counter, defaultdict
from html.parser import HTMLParser

SITE = "https://nishaana.com"
dist, out = sys.argv[1], sys.argv[2]


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links, self.h1, self.jsonld, self.imgs_no_alt = [], 0, [], 0
        self.title, self.desc, self.canonical, self.robots = "", None, [], None
        self.og, self._in, self._buf, self.text = {}, None, "", []
        self._skip = 0

    def handle_starttag(self, tag, a):
        a = dict(a)
        if tag == "a" and a.get("href"):
            self.links.append(a["href"])
        elif tag == "h1":
            self.h1 += 1
        elif tag == "img" and "alt" not in a:
            self.imgs_no_alt += 1
        elif tag == "link" and a.get("rel") == "canonical":
            self.canonical.append(a.get("href"))
        elif tag == "meta":
            n = (a.get("name") or a.get("property") or "").lower()
            if n == "description":
                self.desc = a.get("content")
            elif n == "robots":
                self.robots = a.get("content")
            elif n.startswith("og:"):
                self.og[n] = a.get("content")
        if tag in ("title",) or (tag == "script" and a.get("type") == "application/ld+json"):
            self._in, self._buf = tag, ""
        if tag in ("script", "style", "nav", "header", "footer"):
            self._skip += 1

    def handle_endtag(self, tag):
        if self._in == tag:
            if tag == "title":
                self.title = self._buf.strip()
            else:
                self.jsonld.append(self._buf)
            self._in = None
        if tag in ("script", "style", "nav", "header", "footer"):
            self._skip = max(0, self._skip - 1)

    def handle_data(self, d):
        if self._in:
            self._buf += d
        elif not self._skip:
            self.text.append(d)


def url_for(path):
    rel = os.path.relpath(path, dist).replace(os.sep, "/")
    if rel == "index.html":
        return "/"
    if rel.endswith("/index.html"):
        return "/" + rel[: -len("index.html")]
    return "/" + rel


def page_type(u):
    seg = u.strip("/").split("/")
    if u == "/":
        return "homepage"
    if len(seg) == 1:
        return {"blog": "blog-archive", "glossary": "glossary-archive", "exercises": "exercise-archive",
                "programs": "program-archive", "compare": "compare-archive", "tools": "tools-archive",
                "gyms": "gyms-archive", "influencers": "influencer-archive",
                "privacy": "legal", "terms": "legal", "contact": "legal"}.get(seg[0], "product/feature")
    if "category" in seg:
        return seg[0] + "-category"
    return {"blog": "blog-article", "glossary": "glossary-term", "exercises": "exercise",
            "programs": "program", "compare": "comparison", "tools": "tool", "gyms": "gym-location",
            "influencers": "influencer", "community": "community"}.get(seg[0], seg[0])


def walk_jsonld(o, types, logos, key=None):
    if isinstance(o, dict):
        t = o.get("@type")
        for x in (t if isinstance(t, list) else [t]):
            if x:
                types[x] += 1
        # Logo is expected on the publisher and the top-level site Organization, not on authors.
        if (t == "Organization" or (isinstance(t, list) and "Organization" in t)) and key in (None, "publisher"):
            logos.append(bool(o.get("logo")))
        for k, v in o.items():
            walk_jsonld(v, types, logos, k)
    elif isinstance(o, list):
        for v in o:
            walk_jsonld(v, types, logos, key)


sitemap = set()
for f in os.listdir(dist):
    if re.match(r"sitemap-\d+\.xml$", f):
        sitemap |= set(re.findall(r"<loc>([^<]+)</loc>", open(os.path.join(dist, f)).read()))

pages = {}
for root, _, files in os.walk(dist):
    for f in files:
        if f.endswith(".html"):
            p = os.path.join(root, f)
            pg = Page()
            pg.feed(open(p, encoding="utf-8", errors="replace").read())
            pages[url_for(p)] = pg

existing = set(pages)
redirects = set()
rf = os.path.join(dist, "_redirects")
if os.path.exists(rf):
    for line in open(rf):
        parts = line.split()
        if len(parts) >= 2 and not line.startswith("#"):
            redirects.add(parts[0])

inbound = Counter()
broken = defaultdict(set)
redirected_links = defaultdict(set)
for u, pg in pages.items():
    for h in set(pg.links):
        if h.startswith(SITE):
            h = h[len(SITE):]
        if not h.startswith("/") or h.startswith("//"):
            continue
        h = h.split("#")[0].split("?")[0]
        if not h or re.search(r"\.(xml|txt|png|jpe?g|svg|webp|pdf|ico|json|css|js)$", h):
            continue
        if h in existing:
            if h != u:
                inbound[h] += 1
        elif h in redirects:
            redirected_links[h].add(u)
        elif h + "/" in existing:
            redirected_links[h].add(u)  # served via 307 slash redirect
        else:
            broken[h].add(u)

titles, descs = defaultdict(list), defaultdict(list)
rows, issues = [], Counter()
schema_types, bad_jsonld, org_logo_missing = Counter(), [], set()
for u, pg in sorted(pages.items()):
    if u.startswith("/404"):
        continue
    noindex = bool(pg.robots and "noindex" in pg.robots.lower())
    full = SITE + u
    canon = pg.canonical[0] if pg.canonical else ""
    in_sm = full in sitemap
    probs = []
    if len(pg.canonical) != 1:
        probs.append(f"canonical-count={len(pg.canonical)}")
    elif canon != full and not noindex:
        probs.append("canonical-mismatch")
    if not noindex and not in_sm:
        probs.append("indexable-not-in-sitemap")
    if noindex and in_sm:
        probs.append("noindex-in-sitemap")
    if pg.h1 != 1:
        probs.append(f"h1-count={pg.h1}")
    if not pg.title:
        probs.append("missing-title")
    if not pg.desc:
        probs.append("missing-description")
    if not noindex and inbound[u] == 0 and u != "/":
        probs.append("orphan")
    if pg.imgs_no_alt:
        probs.append(f"img-missing-alt={pg.imgs_no_alt}")
    for raw in pg.jsonld:
        try:
            data = json.loads(raw)
        except Exception as e:
            bad_jsonld.append((u, str(e)[:80]))
            probs.append("invalid-jsonld")
            continue
        logos = []
        walk_jsonld(data, schema_types, logos)
        if logos and not all(logos):
            org_logo_missing.add(u)
    if u in org_logo_missing:
        probs.append("org-schema-missing-logo")
    if not noindex:
        titles[pg.title].append(u)
        descs[pg.desc].append(u)
    for p in probs:
        issues[p.split("=")[0]] += 1
    words = len(" ".join(pg.text).split())
    rows.append([full, page_type(u), 200, "noindex" if noindex else "indexable", canon,
                 "yes" if in_sm else "no", inbound[u], words, ";".join(probs)])

dupe_titles = {t: us for t, us in titles.items() if len(us) > 1}
dupe_descs = {d: us for d, us in descs.items() if d and len(us) > 1}
for t, us in dupe_titles.items():
    for r in rows:
        if r[0][len(SITE):] in us:
            r[8] = (r[8] + ";duplicate-title").strip(";")
issues["duplicate-title-groups"] = len(dupe_titles)
issues["duplicate-description-groups"] = len(dupe_descs)

with open(out + "-urls.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["url", "page_type", "http_status_built", "indexability", "canonical", "in_sitemap",
                "internal_inbound_links", "main_text_words", "issues"])
    w.writerows(rows)

summary = {
    "pages_built": len(pages), "sitemap_urls": len(sitemap),
    "sitemap_urls_without_page": sorted(s for s in sitemap if s[len(SITE):] not in existing),
    "indexable": sum(r[3] == "indexable" for r in rows),
    "noindex_by_type": Counter(r[1] for r in rows if r[3] == "noindex"),
    "issues": issues, "schema_types": schema_types,
    "invalid_jsonld": bad_jsonld[:20], "org_logo_missing_pages": len(org_logo_missing),
    "org_logo_missing_sample": sorted(org_logo_missing)[:10],
    "broken_internal_links": {k: sorted(v)[:5] for k, v in sorted(broken.items())},
    "links_via_redirect": {k: sorted(v)[:5] for k, v in sorted(redirected_links.items())},
    "duplicate_titles": dict(list(dupe_titles.items())[:15]),
    "duplicate_descriptions": {k[:80]: v for k, v in list(dupe_descs.items())[:15]},
    "orphans": [r[0] for r in rows if "orphan" in r[8]][:50],
}
json.dump(summary, open(out + ".json", "w"), indent=1, default=dict)
print(json.dumps({k: summary[k] for k in ("pages_built", "sitemap_urls", "indexable", "issues",
                                          "noindex_by_type", "org_logo_missing_pages")}, indent=1, default=dict))
print("broken:", len(broken), "via-redirect:", len(redirected_links), "invalid jsonld:", len(bad_jsonld))
