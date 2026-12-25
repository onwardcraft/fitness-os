# Where nishaana.com content lives

Site: `apps/web` (Astro). Build: `npm run build` in `apps/web`. A push to `master` that touches `apps/web` deploys it.

| Pages | Content | Template |
|---|---|---|
| `/exercises/<slug>/` | `src/data/exercises.json`, `exercises-content.json`, `exercise-terms.mjs` | `src/pages/exercises/[exercise].astro` |
| `/exercises/muscle/`, `/exercises/equipment/` | `exercises.json` | pages in those folders |
| `/glossary/<slug>/` | `src/data/glossary.json`, `glossary-content.json` | `src/pages/glossary/[term].astro` |
| `/glossary/` hypertrophy, progressive-overload, repetition, resistance-training, strength-training | in the page file | same name `.astro` |
| `/programs/<slug>/` | `src/data/programs.json` | `src/pages/programs/[program].astro` |
| `/programs/push-pull-legs-guide/` | in the page file | same name `.astro` |
| `/uses/<slug>/` | `src/data/uses.mjs` | `src/pages/uses/[slug].astro` |
| `/blog/`, `/tools/`, product and trust pages | in each `.astro` file | the file itself |

- Titles, robots and social tags: `src/layouts/Layout.astro`.
- Noindex and sitemap rules: `src/seo/prune.mjs`, `astro.config.mjs`.
- Redirects: `public/_redirects`.
- `before.csv`: title, description, H1 and robots of every page before the work of 25 December 2026.
