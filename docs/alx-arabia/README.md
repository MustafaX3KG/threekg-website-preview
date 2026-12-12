# ALX Arabia — Chapter 01: Market Launch (preview)

Status: **preview, awaiting Ayman's approval of the creative direction.** Nothing in the production CMS
was changed, the homepage does not link to the page yet, and the page is `noindex` until approved.

## Where it lives

| | |
|---|---|
| Route | `work/alx-arabia/`. A real HTML entry (`react-site/work/alx-arabia/index.html`), so the URL is permanent and crawlable. Title, description, Open Graph and robots are written into the built HTML (see "SEO in the deployed HTML") |
| Page code | `react-site/src/components/case-study/` (`CaseStudyPage`, `sections.tsx`, `immersive.tsx`, `shared.tsx`) |
| Content | `react-site/src/data/caseStudies/alxArabia.ts` (local fixture, same shape as the CMS query); `caseStudies/index.ts` lists each page's chapters |
| Data layer | `react-site/src/data/caseStudy.ts` — types, GROQ query, `useCaseStudy()` |
| Assets | `react-site/public/assets/alx/` — see `asset-inventory.md` |
| Local preview | see "Reviewing locally" below |

The existing site is untouched apart from one Vite setting (a second build input). Built output stays in
`react-site/dist/`; the root GitHub Pages copy was **not** rebuilt.

## The chapter, section by section

A Opening (brand colour, ALX social motion behind the title) → Brief → B Market (facts, personas, field,
plan, proposed ratios) → B Concept (the English and Arabic lines move a step closer as you scroll, then
the January Arabic artwork) → C Journey (ALX's pan-African page read through a pinned browser frame
while the proposed changes highlight; then the North Africa hero, exploration → final) → D Ecosystem
(the campaign walked sideways as a gallery wall, 23 pieces) → D Localization (EN and mirrored AR
versions side by side) → E Channels (talent-led social, influencer partners, paid media) → F Impact
(four campaign-specific figures, per-influencer breakdown, footnote) → G Transition ("Build your career
with ALX. Grow with The Room." → Chapter 02).

Motion: every reveal and pinned sequence is driven by native scroll (no scroll hijacking), uses
`motion`, and turns off under `prefers-reduced-motion` (pinned sections become normal sections; the
landing page becomes an inner-scrolling frame; the wall becomes swipeable rows; videos stop
autoplaying and show play controls). Videos play only while on screen.

## Sanity configuration

New document type **Case study chapter** (`caseStudy`, listed as "Case Studies" in the Studio):

- **Page & SEO** — title, slug (→ `/work/<slug>/`), linked Work project, chapter number/title,
  approval stage (`preview` keeps the page `noindex`), SEO title/description/share image, top-bar
  label and back link.
- **Appearance** — client brand colours (background, text, accent, hex-validated). Paper and ink
  come from the 3KG tokens.
- **Sections** — a drag-to-reorder list of ten section types (`caseOpening`, `caseEditorial`,
  `caseMarket`, `caseConcept`, `caseJourney`, `caseEcosystem`, `caseLocalization`, `caseChannels`,
  `caseImpact`, `caseTransition`). Every section has: hide, hide on phones, anchor ID, background
  (paper / ink / brand), label, heading, intro, and **Animation** (intensity none / subtle /
  expressive, reveal duration, scroll length of pinned sequences).
- **Media** (`caseMedia`) — image or MP4 + poster, alt text, caption, format (square / story /
  landscape / banner / full page), sound toggle, hide on phones, and internal status / date / source
  fields so the asset record travels with the file.
- **Metrics** (`caseMetric`) — value, label, context, source; galleries, persona lists, phases,
  channels and breakdown rows are all editable arrays.

Files: `sanity-studio/schemaTypes/documents/caseStudy.ts`, `objects/caseStudyParts.ts`; registered in
`schemaTypes/index.ts` and `structure.ts`. `npx sanity schema validate`: 0 errors, 0 warnings. The
existing schemas were not modified.

The page asks Sanity for every published `caseStudy` with its slug, ordered by chapter number, and
falls back to the fixture while none is published (`?source=fixture` forces the fixture).

## Reviewing locally

```
git fetch origin claude/charming-cannon-v7yn6z && git checkout claude/charming-cannon-v7yn6z
cd react-site && npm ci
npm run dev          # http://localhost:5173/work/alx-arabia/   (homepage: http://localhost:5173/)
```

- Production-like build: `npm run build && npx vite preview`, then open `http://localhost:4173/work/alx-arabia/`.
- First review baseline: `git checkout alx-ch01-review-v1` (commit `a95a140`; the tag is local to the
  session, so use the commit if the tag is missing). The private preview artifact v1 is the same build.
- `localhost:5173` is on the Sanity CORS list, so `npm run dev` exercises the real CMS request. While no
  chapter is published, the request returns nothing and the page shows the fixture. `vite preview`
  (port 4173) is not on the list, so it always shows the fixture.
- The AMAN and Nuxera experiences live as Claude artifacts, not in this repo. Open them beside the ALX
  page:
  - *3KG R10 — integrated website (AMAN R08.2)*, which contains both `cases/aman/` and `cases/nuxera/`;
  - *Nuxera Case Study R03.1*;
  - *AMAN — Anatomy of Transformation*.

  Folding ALX into that integrated build is a separate step, after the creative direction is set.

## Chapters: one continuous project page

Each chapter is its own `caseStudy` document (own approval, own publish), and all chapters of a project
**share the page slug**. The Studio enforces uniqueness on slug + chapter number, and chapter numbers
are two digits.

The page query returns every published chapter in order. `CaseStudyPage` renders them one after another
inside `#chapter-01`, `#chapter-02` and so on, each with its own palette. Page title, SEO and the top-bar
label come from the first chapter. Chapter 02 therefore continues on `/work/alx-arabia/` the moment its
document is published, with no code change.

Limits:
- the top-bar label does not yet switch per chapter;
- an editor-set anchor ID must be unique across chapters.

## SEO in the deployed HTML

`vite.config.ts` (`caseStudyHead` plugin) writes title, description, `og:title`, `og:description`,
`og:image` and **robots** into each `work/<slug>/index.html` at build time. Crawlers that never run
JavaScript therefore see the approved values.

- Source: the published CMS chapters if any, otherwise the fixture.
- Robots: `index, follow` only when **every** chapter on the page is `approved`; otherwise
  `noindex, nofollow`.
- If the CMS cannot be reached during the build, it warns and falls back to the fixture, which stays
  noindex.
- Set `SITE_URL=https://<domain>` at build time to also emit `canonical`, `og:url` and an absolute
  `og:image`.
- The runtime page sets the same values, so the two cannot disagree.
- This also fixed a drift: the old static `og:description` differed from the fixture's.

## Verifying the CMS path (not just the fixture)

`cd sanity-studio && npx sanity exec scripts/verifyCaseStudyQuery.ts` runs offline and writes nothing.
It:
1. converts every fixture chapter into the document the migration would write, and checks that every
   key exists in the Studio schema with an allowed `_type`;
2. runs the site's real GROQ query (via `groq-js`) over those documents, mixed with an unrelated page
   and in reverse order;
3. checks that the result contains everything the fixture holds, in chapter order.

Current result: OK, with 1 chapter, 10 sections and 38 assets. Deliberately broken queries and schema
types fail it.

Also checked in a browser (session check, not committed): the built page was served a CMS response
produced by that query, with a mock second chapter. It made one CDN request, rendered both chapters
(10 + 2 sections), kept `noindex` and logged no errors.

CORS (read-only check): `https://mustafax3kg.github.io`, `localhost:3333`, `5173` and `5174` are allowed.
**Add the production domain before launch**; otherwise the live page silently shows the fixture.

## Safe migration (after approval)

1. Deploy the Studio/schema: `cd sanity-studio && npm run deploy-schema` (adds types, changes no documents).
2. Verify: `npx sanity exec scripts/verifyCaseStudyQuery.ts`.
3. Dry run: `npx sanity exec scripts/seedAlxCaseStudy.ts -- --dry` prints the documents and uploads nothing.
4. Import as a **draft**: `npx sanity exec scripts/seedAlxCaseStudy.ts --with-user-token` writes
   `drafts.caseStudy-alx-arabia-01`. Drafts are invisible to the public site.

   **Safe to rerun.** If the draft or the published document already exists, the chapter is skipped
   before any upload, and the write itself is `createIfNotExists`. Editorial changes are never
   overwritten. To re-import on purpose, delete the document in the Studio first.
5. Review in the Studio, set Approval to `approved`, publish. The page switches from the fixture to the
   CMS automatically.
6. Rebuild and redeploy the static site so the built HTML picks up the approved SEO and robots. Add the
   page to the ALX Work card / modal.

Before any public deployment, complete `publication-checklist.md`.
