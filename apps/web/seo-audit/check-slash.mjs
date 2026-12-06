// Usage: node seo-audit/check-slash.mjs <base-url> [sample-size]
// Every non-slash URL must answer exactly one 301 to its slash twin, which answers 200.
// Every sitemap URL must end in "/" and answer 200 with a self-referencing canonical.
const base = (process.argv[2] || 'https://nishaana.com').replace(/\/$/, '');
const n = Number(process.argv[3] || 60);
const priority = ['/exercises/hammer-curl/','/exercises/incline-dumbbell-press/','/exercises/concentration-curl/','/exercises/decline-barbell-bench-press/','/blog/lean-bulk-vs-dirty-bulk/','/influencers/fitness/india/','/exercises/step-up/','/exercises/cable-rope-hammer-curl/','/exercises/jm-press/','/exercises/kettlebell-clean-and-press/','/exercises/kettlebell-overhead-press/','/exercises/alternating-dumbbell-curl/','/blog/bcaa-worth-it/','/glossary/wilks-score/','/gyms/new-york/','/blog/powerlifting-vs-bodybuilding/','/exercises/t-bar-row/','/blog/bulking-meal-plan/'];
let calls = 0;
const get = async (u) => { calls++; let r; for (let i = 0; ; i++) { try { r = await fetch(u, { redirect: 'manual' }); break; } catch (e) { if (i === 2) throw new Error(`${u} after ${calls} calls: ${e.cause?.code}`); } } const t = await r.text(); return { status: r.status, headers: r.headers, text: async () => t }; };
const sm = await (await fetch(base + '/sitemap-0.xml')).text();
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const sample = [...new Set([...priority, ...locs.filter((_, i) => i % Math.max(1, Math.floor(locs.length / n)) === 0)])];
let fail = 0;
const bad = (m) => { fail++; console.log('FAIL', m); };
for (const p of sample) {
  if (p === '/') continue;
  const r1 = await get(base + p.replace(/\/$/, ''));
  const loc = r1.headers.get('location') || '';
  if (r1.status !== 301 || new URL(loc, base).pathname !== p) { bad(`${p.replace(/\/$/, '')} -> ${r1.status} ${loc}`); continue; }
  const r2 = await get(base + new URL(loc, base).pathname);
  if (r2.status !== 200) bad(`${p} hop 2 -> ${r2.status} (chain or broken)`);
}
for (const p of locs) {
  if (!p.endsWith('/')) { bad(`sitemap non-slash ${p}`); continue; }
  const r = await get(base + p);
  if (r.status !== 200) { bad(`sitemap ${p} -> ${r.status}`); continue; }
  const h = await r.text();
  const c = h.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!c || new URL(c).pathname !== p) bad(`canonical ${p} -> ${c}`);
  if (/<meta name="robots" content="[^"]*noindex/.test(h)) bad(`sitemap noindex ${p}`);
}
console.log(`${sample.length} non-slash checked, ${locs.length} sitemap URLs checked, ${fail} failures`);
process.exit(fail ? 1 : 0);
