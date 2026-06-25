# SEO + AIO + GEO Best Practices (2026)

**How to rank in Google AND get cited by AI answer engines** — Google AI Overviews, ChatGPT Search, Perplexity, Gemini, and Bing/Microsoft Copilot.

> **Last researched:** June 2026. Every non-obvious claim is sourced inline. Primary sources (Google Search Central, Pew Research, Ahrefs, Semrush, Princeton GEO paper, web.dev) are preferred; vendor "multiplier" stats are flagged as directional.

---

## TL;DR — the 2026 reality in five sentences

1. **Ranking #1 in Google no longer guarantees an AI Overview citation.** The overlap between top-10 organic results and AI Overview citations collapsed from **76% (July 2025) to 38% (Feb 2026)** after Gemini 3 became the default AIO model on Jan 27, 2026 ([Ahrefs](https://ahrefs.com/blog/ai-overview-citations-top-10/), [ALM](https://almcorp.com/blog/google-ai-overview-citations-drop-top-ranking-pages-2026/)).
2. **Clicks are collapsing.** Pew found users click a traditional result in only **8% of searches with an AI summary vs 15% without**, and only **1% click a link inside the summary** ([Pew Research, Jul 2025](https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/)).
3. **What gets you cited by LLMs is different from what ranks:** quotations (+~40%), statistics (+~34%), and citations to sources (+~30%) measurably lift AI visibility; keyword stuffing *reduces* it (−8%) ([Princeton GEO paper](https://arxiv.org/html/2311.09735v3)).
4. **Off-site brand presence beats backlinks ~3:1 for AI citation** — branded web mentions correlate **0.664** with AIO visibility vs **0.218** for backlinks, and YouTube mentions are the single strongest predictor (~0.74) ([Ahrefs](https://ahrefs.com/blog/ai-brand-visibility-correlations/)).
5. **Most AI crawlers don't run JavaScript** — if your content isn't in the server-rendered HTML, AI engines can't cite it ([Searchviu](https://www.searchviu.com/en/ai-crawlers-javascript-rendering/)).

---

## 1. Google Ranking in 2026

### 1.1 The Helpful Content System is now part of core

In **March 2024**, Google folded the standalone Helpful Content System into its **core ranking system** — it's now a continuous, real-time signal, not a periodic update. Google's stated goal was to **cut low-quality, unoriginal content by 45%**. There has been **no standalone "Helpful Content Update" since 2024** because the principles run inside every core update ([Google Search Central](https://developers.google.com/search/blog/2024/03/core-update-spam-policies)).

The operational test third parties use: **"Information Gain"** — how much unique value a page adds over the pages already ranking ([Saffron Edge](https://www.saffronedge.com/blog/google-seo-updates/)).

### 1.2 The three spam policies that drive enforcement

Announced March 5, 2024 and aggressively enforced through 2025–2026:

- **Scaled content abuse** — many pages generated mainly to manipulate rankings, *"no matter how it's created"* (explicitly covers AI content at scale) ([Google](https://developers.google.com/search/blog/2024/03/core-update-spam-policies), [SEJ](https://www.searchenginejournal.com/in-depth-look-at-google-spam-policies-updates/511005/)).
- **Expired domain abuse** — buying expired domains to exploit their past reputation. Detection refined in the March 2025 core update ([Google](https://developers.google.com/search/blog/2024/03/core-update-spam-policies)).
- **Site reputation abuse ("parasite SEO")** — third-party pages published with little/no first-party oversight to ride the host's authority. Policy live **May 5, 2024**; algorithmic enforcement expanded in early 2025 ([Userp](https://userp.io/news/google-cracks-down-on-parasite-seo-in-site-reputation-abuse-policy-update/)).

### 1.3 What recent core updates reward vs punish

- **March 2025 core update** — combined core + helpful-content + spam refinements; widespread de-indexing and manual actions ([The HOTH](https://www.thehoth.com/blog/googles-march-2025-core-update/)).
- **August 2025 spam update** — targeted link schemes, cloaking, scaled/thin content, expired-domain and site-reputation abuse — **penalized regardless of content quality**. Rewarded real authorship, expertise, sourcing ([Raptive](https://raptive.com/blog/heres-what-we-learned-from-googles-august-2025-spam-update/), [Sterling Sky](https://www.sterlingsky.ca/august-2025-spam-algorithm-update/)).
- **December 2025 core update** — systems got better at separating substantive content from generic repackaging. Key shift: **"lived experience is no longer secondary to formal credentials"** — Google rewards content showing the creator actually used the product / did the task ([ALM](https://almcorp.com/blog/google-december-2025-core-update-complete-analysis-recovery-guide/), [ThatWare](https://thatware.co/google-december-2025-core-update/)).

### 1.4 How AI Overviews reshaped the SERP and CTR

**Prevalence (varies 2–3× by tracker):** Semrush measured AIO triggering on **6.49% of queries (Jan 2025)**, peaking ~**24.6% (July 2025)**, settling ~**15.7% (Nov 2025)** ([Semrush](https://www.semrush.com/blog/semrush-ai-overviews-study/)). 2026 estimates range from ~21% to ~48% (BrightEdge, Mar 2026) depending on keyword set, geo, and device. Treat **~15–20% steady-state on informational queries** as the defensible planning number ([Search Engine Land](https://searchengineland.com/google-ai-overviews-surge-pullback-data-466314)).

**CTR collapse (primary sources):**

| Study | Finding |
|---|---|
| **Pew Research** (68,879 searches, Mar 2025) | Click on a result: **8% with AI summary vs 15% without**; only **1%** click a link *inside* the summary; **26%** of AI-summary visits end the session (vs 16%) ([Pew](https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/)) |
| **Ahrefs** (Apr 2025) | AIO reduced clicks to top content by **34.5%** ([Ahrefs](https://ahrefs.com/blog/ai-overviews-reduce-clicks/)) |
| **Ahrefs** (Dec 2025, 300K keywords) | Position #1 CTR **−58%** when an AIO is present; #2 −50.8%, #3 −46.4%, declining to #10 −19.4% ([Ahrefs](https://ahrefs.com/blog/ai-overviews-reduce-clicks-update/)) |
| **Authoritas** | Top organic CTR drops ~**79%** when an AIO appears ([Ideava](https://ideava.com/insights/ai-overviews-ctr-decline/)) |
| **Similarweb** (Jul 2025) | Zero-click Google searches rose from **56% → 69%** YoY; **83%** of AIO-triggering searches end without a click; AI Mode reaches **93%** zero-click ([Stan Ventures](https://www.stanventures.com/news/similarweb-zero-click-search-surge-google-ai-overviews-3562/)) |

**Implication:** rankings now produce fewer clicks per ranking. Visibility *inside* the AI answer — and brand recall that drives direct/branded search — matters more than ever.

### 1.5 How to win a citation INSIDE an AI Overview

- **Top organic still helps but is no longer decisive.** seoClarity (432K keywords): **97% of AIOs cite ≥1 source from the top 20**; position-1 pages appear in AIOs >50% of the time ([seoClarity](https://www.seoclarity.net/research/aio-rankings-overlap)). But the link is weakening fast: **76% of AIO-cited pages also ranked top-10 in July 2025; only 38% by Feb 2026** ([Ahrefs](https://ahrefs.com/blog/ai-overview-citations-top-10/)).
- **Brand mentions outweigh backlinks** for AIO visibility — **0.664 vs 0.218 correlation (~3×)**; **YouTube brand mentions** are the single strongest factor (~0.71–0.74) across a 75K-brand study ([The Digital Bloom](https://thedigitalbloom.com/learn/google-ai-overviews-top-cited-domains-2025/), [Ahrefs](https://ahrefs.com/blog/ai-brand-visibility-correlations/)).
- **Citation churn is high:** ~70% of AIO-cited pages change over a 2–3 month window, *not* tied to ranking changes — so passage relevance and freshness re-decide citations constantly ([Ahrefs](https://ahrefs.com/blog/ai-overviews-reduce-clicks-update/)).

---

## 2. AIO / AI Overviews — what format gets extracted

### 2.1 Extraction is passage-level, not page-level

AIOs lift **self-contained passages**, not whole pages. A 500-word article with a tight passage that directly answers a sub-query **outperforms** a 3,000-word guide that buries the answer mid-page ([Position Digital](https://www.position.digital/blog/optimize-content-for-ai-overviews/), [Hashmeta](https://hashmeta.com/blog/how-to-create-ai-readable-content-formats-complete-guide-for-geo-success/)).

### 2.2 Formats Google's AIO prefers to pull

- Short **definitions** and **direct first-sentence answers** after a question heading
- **Bulleted / numbered lists**
- **Tables** — models parse tables at up to **96% accuracy**, making tabular data highly extractable ([Hashmeta](https://hashmeta.com/blog/how-to-create-ai-readable-content-formats-complete-guide-for-geo-success/))
- **Step sequences** for procedures
- **Comparisons, alternatives, FAQs, original research, case studies, summaries** are the formats that align with both Google guidance and academic extraction evidence ([Ryan Tronier](https://ryantronier.com/resources/ai-friendly-content-formats/), [20North](https://www.20northmarketing.com/blog/optimize-content-ai-overviews/))

### 2.3 How many sources and from where

- **88% of AI summaries cite 3+ sources**; only 1% cite a single source ([Pew](https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/)).
- **~48% of AIO citations overlap the top-100 organic results** — meaning **~half come from outside the top 100**. Within the overlap, the #1 result has a ~**58%** chance of citation; top-30 accounts for ~90% of overlapping citations ([Originality.ai](https://originality.ai/blog/google-ranking-ai-citations-study)).
- **Citation concentration:** Wikipedia, YouTube, Reddit, Google properties, and Amazon together account for ~38% of all citations ([The Digital Bloom](https://thedigitalbloom.com/learn/google-ai-overviews-top-cited-domains-2025/)).

### 2.4 What gets buried

Answers embedded mid-article without a self-contained passage, long unstructured prose, and content lacking clear question→answer framing rarely get lifted ([Position Digital](https://www.position.digital/blog/optimize-content-for-ai-overviews/)).

---

## 3. GEO — getting cited by ChatGPT, Perplexity, Gemini, Copilot

### 3.1 The foundational study: Princeton/Georgia Tech/Ai2 GEO paper

Aggarwal et al., *"GEO: Generative Engine Optimization"* (arXiv 2311.09735, **ACM SIGKDD 2024**). Built **GEO-bench** (10,000 queries), tested tactics on a GPT-3.5 generative engine and on real-world **Perplexity** ([arXiv](https://arxiv.org/abs/2311.09735), [arXiv v3 full text](https://arxiv.org/html/2311.09735v3)).

**Headline:** GEO methods boost a source's visibility by **up to ~40%**.

**Measured uplift per tactic** (Position-Adjusted Word Count; from arXiv v3 Table 1):

| Tactic | Visibility change |
|---|---|
| **Quotation Addition** (relevant direct quotes) | **+44%** (top performer) |
| **Statistics Addition** (quantitative data) | **+34–37%** |
| **Fluency Optimization** (clearer prose) | **+30%** |
| **Cite Sources** (citations to credible sources) | **+29–30%** |
| Technical Terms | +20% |
| Easy-to-Understand | +15% |
| Authoritative tone | +13% |
| Unique Words | +7% (negligible) |
| **Keyword Stuffing** | **−8% (backfires)** |

**Two critical nuances:**
- **GEO lifts the underdog:** lower-ranked pages (~position 5) saw up to **+115%** visibility with the Cite Sources method — GEO is a bigger lever for sites that *don't* dominate the SERP ([arXiv v3](https://arxiv.org/html/2311.09735v3)).
- **Tactics are domain-specific:** authoritative tone + citations win in **Law/History**; statistics + cite-sources dominate **Science/Health**; quotes (reviews) + statistics (specs) win in **Shopping** ([arXiv v3](https://arxiv.org/html/2311.09735v3)).

> *Note: secondary sources quote slightly different numbers (e.g. "+41/+32/+30/+28") because they reference different paper versions/metrics; the arXiv v3 Table 1 values above are the primary figures.*

### 3.2 What correlates with citation (recent benchmarks)

**Ahrefs 75,000-brand correlation study** (Spearman, DR>40) — the dominant signals are **off-site, not on-site**:

| Factor | ChatGPT | AI Mode | AI Overviews |
|---|---|---|---|
| **YouTube mentions** | 0.737 | 0.740 | 0.712 |
| **Branded web mentions** | 0.664 | 0.709 | 0.656 |
| **Branded anchors** | 0.511 | 0.628 | 0.527 |
| **Branded search volume** | 0.352 | 0.466 | 0.392 |
| Domain Rating | 0.266 | 0.285 | 0.326 |
| Number of pages (content volume) | ~0.194 | — | — |

Conclusion: **branded mentions beat backlinks ~3:1**; classic authority metrics (DR, content volume) are weak predictors ([Ahrefs](https://ahrefs.com/blog/ai-brand-visibility-correlations/), [Ahrefs AIO correlation](https://ahrefs.com/blog/ai-overview-brand-correlation/)).

**Semrush most-cited domains** (100M+ citations, Jul–Oct 2025): top domains across engines were **Reddit ~40%, Wikipedia ~26%, YouTube ~23.5%** — community sources are cited *more than official brand marketing* ([Semrush](https://www.semrush.com/blog/most-cited-domains-ai/)). **Caveat:** these mixes are volatile — ChatGPT's Reddit share swung from ~60% (early Aug 2025) to ~10% (mid-Sep 2025) ([Semrush](https://www.semrush.com/blog/most-cited-domains-ai/)).

**Semrush "Ghost Citations"** (with Kevin Indig): **61.7% of AI citations are "ghost citations"** — the domain is sourced without the brand being named. Only **13.2%** of appearances had both a citation and a brand mention ([Semrush](https://www.semrush.com/blog/the-ghost-citations-study/)).

**Freshness, quantified:** AI-cited content is **~26% fresher** than organic-cited content; content within ~13 weeks accounts for ~half of AI-cited sources on commercial queries ([Ahrefs](https://ahrefs.com/blog/ai-seo-statistics/), [AuthorityTech](https://authoritytech.io/blog/content-freshness-seo-ai-2026)). Perplexity cites content updated within 30 days at ~82%, dropping to ~37% after 180 days ([Whitehat](https://whitehat-seo.co.uk/blog/ai-engines-comparison-citations)).

### 3.3 Platform-by-platform citation behavior

**Citations per answer** (Qwairy, Q3 2025): Perplexity **21.9**, Google AIO **17.9**, Gemini **17.1**, ChatGPT **7.9**, Copilot **2.5** ([Qwairy](https://www.qwairy.co/blog/provider-citation-behavior-q3-2025)).

| Engine | Source bias | Behavior |
|---|---|---|
| **ChatGPT** | Wikipedia (top source), Reddit, Forbes, G2 | Heavy parametric knowledge + selective retrieval; more forgiving of older "foundational" content |
| **Perplexity** | Reddit, YouTube, Gartner, Yelp; highest .edu share | Real-time search every query → **strongest freshness bias** |
| **Google AIO / AI Mode** | Reddit + YouTube + commercial sources; Wikipedia barely used | Balances social + professional; prioritizes commercial sources |
| **Gemini** | Regional/specialized; mentions brands 83.7% but cites only ~21% | Names brands, cites sparingly |
| **Copilot** | Editorial/tech journalism (PCMag, Forbes); highest diversity | Very few citations (2.5/answer) |

Cross-platform source overlap is only **~11%** (ChatGPT vs Perplexity), and engines disagree on which brand to recommend **~62%** of the time — so optimize per engine ([Profound](https://www.tryprofound.com/blog/ai-platform-citation-patterns), [Authority Tech](https://authoritytech.io/curated/ai-citation-11-percent-platform-overlap-per-engine-audit-2026)).

### 3.4 The off-site / entity-authority lever

- **~91% of AI responses cite third-party sources** (not the brand's own site) — a brand's own domain captures at most ~9% of citation opportunity ([LinkSurge](https://linksurge.jp/blog/en/offsite-seo-geo-2026/)).
- Brands present on **4+ platforms are 2.8× more likely** to appear in ChatGPT; heavy Reddit/Quora presence ~**4× higher** citation likelihood; G2/Capterra/Trustpilot profiles ~**3×** (directional vendor data) ([LinkSurge](https://linksurge.jp/blog/en/offsite-seo-geo-2026/)).
- **The action:** earn mentions on Reddit, Wikipedia (if notable), YouTube, and review sites; target *being the cited source*, not just being discussed.

---

## 4. Schema / Structured Data in 2026

### 4.1 FAQ and HowTo rich results are dead

- **HowTo** rich results were removed from mobile (Aug 2023) and desktop (~Sep 13, 2023) ([Google](https://developers.google.com/search/blog/2023/08/howto-faq-changes)).
- **FAQ** rich results stopped appearing in Google Search on **May 7, 2026**; Google drops the FAQ search-appearance filter and Search Console report in **June 2026**, and removes API support in **August 2026** — ending even the 2023 government/health carve-out ([SEJ](https://www.searchenginejournal.com/google-drops-faq-rich-results-from-search/574429/), [Search Engine Land](https://searchengineland.com/google-to-no-longer-support-faq-rich-results-476957)).
- **What it means:** `FAQPage` is still a valid Schema.org type and safe to keep, but produces **zero SERP enhancement** in Google now. Keep it only if it helps your own AI/structured purposes ([The HOTH](https://www.thehoth.com/blog/google-faq-rich-results-deprecated/)).

### 4.2 Schema that still matters

**Evergreen, still earns rich results / still parsed:** Article/NewsArticle, Product/Offer, Review/AggregateRating, Breadcrumb, Organization, Person, Recipe, Event, VideoObject ([Digital Applied](https://www.digitalapplied.com/blog/schema-markup-after-march-2026-structured-data-strategies)).

**Fading / no rich result:** HowTo, Dataset, and **Speakable** (still BETA, news-only, English-primarily) ([Google Speakable docs](https://developers.google.com/search/docs/appearance/structured-data/speakable), [Stan Ventures](https://www.stanventures.com/news/google-john-mueller-schema-update-2026-5719/)).

**For AI parsing (even without a rich result):** `Organization`, `Person`/author with **`sameAs`** (LinkedIn, Google Scholar, Wikipedia/Wikidata), and Article author markup help machines build the entity graph and disambiguate authors/brands ([Keywords Everywhere](https://keywordseverywhere.com/blog/google-e-e-a-t-guidelines-an-overview/)).

### 4.3 llms.txt — optional, not honored

A markdown file at `/llms.txt` proposed by Jeremy Howard ([llmstxt.org](https://ahrefs.com/blog/what-is-llms-txt/)) to give LLMs a curated content map. **Major AI players do not honor it:**

- **Google:** Gary Illyes confirmed Google does not support it and has no plans to, comparing it to the **keywords meta tag**. John Mueller: *"none of the AI services have said they're using llms.txt... they don't even check for it"* ([Search Engine Land](https://searchengineland.com/google-says-normal-seo-works-for-ranking-in-ai-overviews-and-llms-txt-wont-be-used-459422), [SEJ](https://www.searchenginejournal.com/google-says-llms-txt-comparable-to-keywords-meta-tag/544804/)).
- **Adoption is near-zero:** Ahrefs found **97% of llms.txt files are never read**; only 0.1% of AI-bot requests target it ([Ahrefs](https://ahrefs.com/blog/what-is-llms-txt/), [Presenc](https://presenc.ai/research/state-of-llms-txt-2026)).
- **Verdict:** low-cost to publish, no confirmed payoff. Do not prioritize it over real content/structure work.

---

## 5. E-E-A-T in 2026

- **E-E-A-T is a quality framework, not a direct score.** Quality raters (~176-page guidelines) tell engineers how well algorithms perform; Google then tunes algorithms to demote low-E-E-A-T patterns ([Keywords Everywhere](https://keywordseverywhere.com/blog/google-e-e-a-t-guidelines-an-overview/)).
- **Trust is the #1 component** — Experience, Expertise, and Authoritativeness all feed Trust ([Redot](https://redot.global/blog/eeat-authority-google-ai-trust-signals/)).
- **Experience is the differentiator in 2026** — "the hardest to fake." Content showing first-hand engagement (specific details, original outcomes/media, verifiable credentials) outranks comprehensive-but-impersonal pages ([SERoundtable](https://www.seroundtable.com/google-e-e-a-t-experience-search-quality-raters-guidelines-34576.html), [Digital Applied](https://www.digitalapplied.com/blog/e-e-a-t-march-2026-google-rewards-experience-content-guide)).

**Concrete signals to implement:**
- Named author with verifiable credentials + dedicated author bio page
- `Person` schema with `sameAs` chain (LinkedIn, Google Scholar, professional profiles)
- "Reviewed by [expert]" pattern — the only way AI-assisted content reliably satisfies E-E-A-T (expert review + original data + named accountable author)
- First-hand evidence: original photos, original data/measurements, first-person testing language ("we tested," "in our experience") ([SEO Kreativ](https://www.seo-kreativ.de/en/blog/e-e-a-t-guide-for-more-trust-and-top-rankings/))

---

## 6. Content Structure

### 6.1 Heading + answer-capsule pattern

- Use **question-style H2/H3 headings** containing the target query, then **answer the question in the first 1–3 sentences** (an "answer capsule" of ~40–60 words / ~134–167 word self-contained unit). This is the single most-extracted unit on a page ([Adobe](https://business.adobe.com/blog/seo-in-2026-fundamentals), [GenOptima](https://www.gen-optima.com/blog/aeo-techniques-2026-complete-guide/)).
- Each section should open with a direct answer, then expand with detail, examples, and data.

### 6.2 Use the extractable formats deliberately

- **Tables** for comparisons, specs, numbers (96% parse accuracy)
- **Numbered lists** for steps/processes; **bulleted lists** for criteria/options
- **Bolded key terms and one-sentence definitions** for glossary-style sub-answers
- A short **FAQ block** at the bottom (the markup no longer earns a rich result, but the Q→A passages remain highly citable)

### 6.3 Word count realities

Word count is not a ranking factor; **passage completeness is.** A focused page that fully answers the intent beats a padded long-form piece. Pillar pages can be long, but each section must stand alone as a citable answer ([Position Digital](https://www.position.digital/blog/optimize-content-for-ai-overviews/)).

### 6.4 Internal linking & topical authority

A **pillar-and-cluster architecture** with deliberate internal links outperforms many disconnected articles on the same topic. Link hub → spokes → hub to build topical authority and help both Google and AI crawlers map the entity relationships ([Adobe](https://business.adobe.com/blog/seo-in-2026-fundamentals)).

### 6.5 Freshness & update cadence

- AI-cited content is **~26% fresher** than organic-cited content; content within ~13 weeks accounts for ~half of AI citations on commercial queries ([AuthorityTech](https://authoritytech.io/blog/content-freshness-seo-ai-2026)).
- ChatGPT cites content updated ~3 weeks ago at **3.2×** the rate of older pieces ([Quattr](https://www.quattr.com/blog/content-freshness)).
- **Cadence:** review/refresh priority pages **quarterly**; add visible "Last updated" dates and real substantive updates (new data, new sections), not cosmetic edits.

---

## 7. Technical SEO for 2026

### 7.1 Core Web Vitals — INP replaced FID

**INP (Interaction to Next Paint) replaced FID on March 12, 2024.** Thresholds (75th percentile, field data):

| Metric | Good | Needs work | Poor |
|---|---|---|---|
| **INP** | ≤ 200 ms | 200–500 ms | > 500 ms |
| **LCP** | < 2.5 s | 2.5–4.0 s | > 4.0 s |
| **CLS** | < 0.1 | 0.1–0.25 | > 0.25 |

Sources: [web.dev INP](https://web.dev/blog/inp-cwv-march-12), [Cloudflare](https://blog.cloudflare.com/inp-get-ready-for-the-new-core-web-vital/), [web.dev LCP](https://web.dev/articles/lcp), [web.dev CLS](https://web.dev/articles/cls). CWV remain a lightweight page-experience signal / tiebreaker, not a dominant ranking driver.

### 7.2 AI crawler user-agents and robots.txt strategy

Each vendor runs a **fleet split by job** — a *training* bot, a *search/index* bot, and a *live user-fetch* bot. Key strings:

| Vendor | Training | Search/index (citations) | Live user-fetch |
|---|---|---|---|
| **OpenAI** | `GPTBot` | `OAI-SearchBot` | `ChatGPT-User` |
| **Anthropic** | `ClaudeBot`, `anthropic-ai` | `Claude-SearchBot` | `Claude-User` |
| **Perplexity** | — | `PerplexityBot` | `Perplexity-User` |
| **Google** | `Google-Extended` (token, not a crawler) | `Googlebot` | — |
| **Microsoft** | — | `Bingbot` | — |
| **Apple** | `Applebot-Extended` (token) | `Applebot` | — |
| **Common Crawl** | `CCBot` (feeds most LLM training) | — | — |

Source: [No Hacks](https://nohacks.co/blog/ai-user-agents-landscape-2026), [Anagram](https://www.anagram.ai/blog/ai-crawlers-explained-gptbot-claudebot-perplexitybot-and-how-to-let-them-in-2026).

**Critical facts:**
- **`Google-Extended` controls Gemini *training* only — it does NOT control AI Overviews.** AIOs use Googlebot, so blocking Google-Extended does **not** remove you from AI Overviews.
- **`Google-Extended` and `Applebot-Extended` are robots.txt *tokens*, not crawlers** — they make no HTTP requests.
- **Recommended policy for a brand that wants AI visibility:** **allow** all search/citation + user-fetch bots (`OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Bingbot`, `Googlebot`); optionally **block** training crawlers (`GPTBot`, `ClaudeBot`, `anthropic-ai`, `CCBot`, `Bytespider`, and the `Google-Extended`/`Applebot-Extended` tokens) if you don't want training use. Blocking training bots costs you **nothing** in AI-answer citations; blocking search bots **does** ([Anagram](https://www.anagram.ai/blog/ai-crawlers-explained-gptbot-claudebot-perplexitybot-and-how-to-let-them-in-2026)).
- Note: `Bytespider` (ByteDance) and xAI's Grok crawler reportedly **don't reliably obey robots.txt**.

### 7.3 SSR vs JS rendering — SSR wins for GEO

- **~69% of AI crawlers cannot execute JavaScript** — they fetch raw HTML and stop ([Searchviu](https://www.searchviu.com/en/ai-crawlers-javascript-rendering/), [Averi](https://www.averi.ai/guides/llms-pull-from-website-ignore)).
- **Googlebot renders JS** (two-wave), but most LLM crawlers do not — so client-side-injected content is invisible to them.
- **Action:** ship important content in the **server-rendered/static HTML** (SSR, SSG, pre-render, or hydration that includes content in the initial payload). Client-side-only SPAs risk being effectively blank to AI engines.

---

## 8. The Practical Checklist (apply to every page)

### Tier 1 — non-negotiable (do on every page)
1. **Answer the primary question in the first 40–60 words** below the H1, in a self-contained passage.
2. **Question-style H2/H3 headings**, each followed by a direct answer capsule, then detail.
3. **At least one table** (comparison/specs/data) and **one list** (steps or criteria) where the topic allows.
4. **Inject statistics, direct quotes, and named-source citations** into the body (the three biggest GEO levers: +34%, +44%, +30%).
5. **Named author with credentials + `Person` schema + `sameAs`**; add "Reviewed by [expert]" for YMYL.
6. **Server-render the content** so it's in the raw HTML (not JS-injected).
7. **Valid JSON-LD:** Article + Organization + Person/author + Breadcrumb (+ Product/Review/Recipe/Event/VideoObject as relevant).
8. **Visible "Last updated" date** and a real update cadence (quarterly for priority pages).

### Tier 2 — strong amplifiers
9. **First-hand experience signals:** original photos, original data/measurements, first-person testing language.
10. **Pillar-and-cluster internal linking** to build topical authority.
11. **Off-site brand presence:** earn YouTube mentions, Reddit/Quora discussion, review-site profiles (G2/Capterra/Trustpilot), Wikipedia if notable — the dominant AI-citation lever (~3× backlinks).
12. **FAQ block** at the bottom (no rich result, but highly citable Q→A passages).
13. **Core Web Vitals green:** INP ≤200ms, LCP <2.5s, CLS <0.1.
14. **robots.txt allows search/citation bots** (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, Bingbot, Googlebot).
15. **Match GEO tactics to domain:** authority/citations for YMYL/legal/history; statistics for science/health/fitness; quotes+specs for product/shopping.

### Tier 3 — measure & maintain
16. Track AI-citation share per engine (they overlap only ~11% — optimize per platform).
17. Re-measure quarterly; AI source mixes are volatile.
18. **Skip:** keyword stuffing (−8%), and don't over-invest in llms.txt (not honored) or FAQ/HowTo schema for rich results (deprecated).

---

## 9. What changed from 2023 → 2026

| 2023 | 2026 |
|---|---|
| Rank top-10 → reliable clicks | Rank top-10 → AI Overview may answer instead; **CTR down 34–58%** at #1 |
| Helpful Content was a separate update | Folded into **core** (Mar 2024); continuous signal |
| FAQ & HowTo schema → rich results + CTR | **Both deprecated** (HowTo 2023, FAQ fully gone by Aug 2026) |
| FID was the responsiveness Core Web Vital | **INP replaced FID** (Mar 12, 2024), threshold ≤200ms |
| Optimize the *page* for keywords | Optimize **passages** for extraction; keyword stuffing now *backfires* (−8%) |
| Backlinks = authority | **Brand mentions beat backlinks ~3:1** for AI citation; YouTube mentions strongest |
| E-A-T (three pillars) | **E-E-A-T** — Experience added and now the top differentiator; Trust is #1 |
| Google was the only answer surface | **5+ answer engines** (Google AIO, ChatGPT, Perplexity, Gemini, Copilot), each with different source biases and ~11% overlap |
| Crawl = Googlebot | A **fleet of AI bots** (training vs search vs user-fetch); most **don't run JS** → SSR required |
| Zero-click ~50% | **Zero-click ~69%**; 83% on AIO queries, 93% in AI Mode |

---

### Primary sources (most load-bearing)
- Pew Research (CTR/zero-click): https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/
- Ahrefs (CTR by position, citation overlap, brand correlation): https://ahrefs.com/blog/ai-overviews-reduce-clicks-update/ · https://ahrefs.com/blog/ai-overview-citations-top-10/ · https://ahrefs.com/blog/ai-brand-visibility-correlations/
- Princeton GEO paper: https://arxiv.org/html/2311.09735v3
- Semrush (AIO trigger %, most-cited domains, ghost citations): https://www.semrush.com/blog/semrush-ai-overviews-study/ · https://www.semrush.com/blog/most-cited-domains-ai/ · https://www.semrush.com/blog/the-ghost-citations-study/
- Google Search Central (core/spam policy, FAQ/HowTo, Speakable): https://developers.google.com/search/blog/2024/03/core-update-spam-policies · https://developers.google.com/search/blog/2023/08/howto-faq-changes
- web.dev / Cloudflare (Core Web Vitals/INP): https://web.dev/blog/inp-cwv-march-12 · https://blog.cloudflare.com/inp-get-ready-for-the-new-core-web-vital/
- AI crawler reference: https://nohacks.co/blog/ai-user-agents-landscape-2026 · https://www.anagram.ai/blog/ai-crawlers-explained-gptbot-claudebot-perplexitybot-and-how-to-let-them-in-2026
