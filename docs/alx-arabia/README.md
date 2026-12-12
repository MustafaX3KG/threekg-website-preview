# ALX Arabia — Chapter 01: Market Launch (preview)

Status: **preview, awaiting Ayman's approval of the creative direction.** Nothing in the production CMS
was changed, the homepage does not link to the page yet, and the page is `noindex` until approved.

## Where it lives

| | |
|---|---|
| Route | `work/alx-arabia/` — a real HTML entry (`react-site/work/alx-arabia/index.html`), so the URL is permanent and crawlable with its own title, description and Open Graph tags |
| Page code | `react-site/src/components/case-study/` (`CaseStudyPage`, `sections.tsx`, `immersive.tsx`, `shared.tsx`) |
| Content | `react-site/src/data/caseStudies/alxArabia.ts` (local fixture, same shape as the CMS query) |
| Data layer | `react-site/src/data/caseStudy.ts` — types, GROQ query, `useCaseStudy()` |
| Assets | `react-site/public/assets/alx/` — see `asset-inventory.md` |
| Local preview | `cd react-site && npm run build && npx vite preview` → `/work/alx-arabia/` |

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

The page asks Sanity for the `caseStudy` with its slug and falls back to the fixture while none is
published (`?source=fixture` forces the fixture).

## Safe migration (after approval)

1. Deploy the Studio/schema: `cd sanity-studio && npm run deploy-schema` (adds types, changes no documents).
2. Dry run: `npx sanity exec scripts/seedAlxCaseStudy.ts -- --dry` prints the document, uploads nothing.
3. Import as a **draft**: `npx sanity exec scripts/seedAlxCaseStudy.ts --with-user-token` uploads the
   assets and writes `drafts.caseStudy-alx-arabia`. Drafts are invisible to the public site.
4. Review in the Studio, set Approval to `approved`, publish. The page switches from the fixture to
   the CMS automatically.
5. Then: add the page to the ALX Work card / modal, rebuild and redeploy the static site.
