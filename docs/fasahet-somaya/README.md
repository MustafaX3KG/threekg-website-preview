# Fasahet Somaya — case exhibition (creative review build)

**Status: preview for creative review. Not linked from the site, `noindex, nofollow`, nothing published to Sanity, nothing deployed.**

Route: `/work/fasahet-somaya/` (a separate Vite entry, so the existing homepage and work modal are unchanged).

```bash
cd react-site && npm ci && npm run dev
# open http://localhost:5173/work/fasahet-somaya/
```

| Query | Effect |
|---|---|
| `?source=fixture` | Use the bundled fixture even if a published Sanity document exists |
| `?review=0` | Hide the review chips (status of every image, film and claim) |
| `?reserve=1` | Also show the review-only reserve (anniversary newspaper) after the story |

Overviews: [desktop](overview/desktop.jpg), [mobile](overview/mobile.jpg), [reduced motion](overview/reduced-motion.jpg).

## Creative direction

The page is laid out as a **drawing set**. The brand began as a floor plan, so the case study is told as sheets: each section is a sheet with a title-block in the corner (project, sheet name, "Sheet 03 / 07") that opens an index of sheets. Limewash paper, ink, the brand's navy and sky, a drafting grid behind the pinned sequences, and the founder's red marker as the only accent. No cards, no bento, no mockups: the work is shown at its own aspect ratio.

Seven sheets:

1. **Opening** — the animated brand film, muted, full bleed, with a *Watch with sound* restart.
2. **The room** — 2011, three tables, two hours a day; figures set like dimensions on a plan, with drafting ticks. The macarona béchamel anecdote is told as our founder's story, in the third person.
3. **The plan becomes the mark** *(signature interaction)* — pinned. The original 2018 sketch scans are registered to one square; scroll crossfades plan → solid and void → study, then the **exact** square master draws in over the room and fills. "Solid" and "Void" leaders annotate it. A divider slider compares plan and mark; the brand film's own plan-view moment loops beside it.
4. **Plan to elevation** — pinned. The square master settles at the top as a plan; the **separate** extended master is revealed below it as an elevation with a dimension line, then flies onto the real sign above the blue door in the frontage photograph and hands over to the photo. The two masters never morph into each other or stretch: the change is staged as a designed reveal, as the brief asks.
5. **Graphic language** — a specimen sheet of the lettered proverbs and the hand and eye, then the room it furnished.
6. **The mural** — night. Sketchbook → illustration → elements → draft composition (marked draft, process only) beside the 3KG × Diwan Studios film, then the finished wall.
7. **A daily ritual / What it taught us** — the menu as a tablist (dishes revealed like plates), the 2022 and 2026 content strategies kept distinct with no metrics, then the closing lines, credits, timeline and a short, attributed list of independent coverage ("not commissioned by us").

Voice is the agency's *we*; founder events are third person; no invented quotes, results, awards or follower numbers.

## Accessibility and motion

- Every pinned sequence has a static layout used under `prefers-reduced-motion` or `motion.intensity = none` (see the reduced-motion overview).
- Films: autoplay only muted, only in view, never under reduced motion; play/pause and sound buttons; one film has sound at a time; posters; `preload="none"` below the fold.
- Keyboard: skip link, focusable controls, menu tabs with arrow keys, title-block index closes on Escape and returns focus. Compare slider is a native range input.
- The fixed bar and (on phones) the title block step aside while reading down and return on any upward scroll or focus.
- Checked in Chromium at 1440×900, 1280×720, iPhone 13 and with reduced motion: no console errors, no horizontal overflow, all fonts loaded. The only failed requests are normal media range aborts.

## Sanity architecture

- Document `caseExhibition` (`sanity-studio/schemaTypes/documents/caseExhibition.ts`): title, slug, **approval** (`preview` = noindex + review notes; `approved`), SEO (title, description, share image), title block, palette (hex-validated), and an ordered **sections** array.
- Sections (`schemaTypes/objects/exhibitionParts.ts`): `exOpening`, `exChapter`, `exRegisteredDrawing`, `exElevation`, `exSpecimen`, `exProcessFilm`, `exMenu`, `exCoda`, `exReserve`. Every section shares: internal title, heading, title-block name, anchor id, theme (limewash / night / navy), hide, hide on phones, private-review-only, and **motion** (intensity full / subtle / none, scroll length on desktop and phones).
- `exMedia` is used for every image, film and vector: kind, file or image (hotspot), poster, alt (required), caption, credit, original source, date, **status** + status note, sound, loop in/out points, focus point for desktop and phones. Vectors are the exact SVG exports of the masters.
- Registration and landing are editable data, not code: `registration` (share of each sketch the room fills) and `signBox` (where the sign sits in the frontage photo).
- Front end: `react-site/src/data/exhibition.ts` (types and GROQ), fixture `react-site/src/data/exhibitions/fasahetSomaya.ts` with the same shape. The page reads the **published** document from the public CDN, else the fixture. Build-time `<head>` (title, description, OG, robots) comes from the same data in `vite.config.ts`.
- Schema checked with `npx sanity schema validate` (0 errors, 0 warnings) and `tsc`. **Not deployed.**

### Safe draft import (not run)

`sanity-studio/scripts/importExhibitionDraft.ts`

```bash
cd sanity-studio
npx sanity exec scripts/importExhibitionDraft.ts --with-user-token -- fasahet-somaya          # dry run
npx sanity exec scripts/importExhibitionDraft.ts --with-user-token -- fasahet-somaya --write  # after approval
```

Dry run by default. It stops without changing anything if `caseExhibition-fasahet-somaya` exists as a draft or published document, writes only `drafts.caseExhibition-fasahet-somaya` with `createIfNotExists`, always as `approval: preview`, and never publishes. Tested offline against a stub client: 33 local files resolved, 9 sections mapped, every array item keyed. The schema must be deployed with the Studio before the import.

## Source, rights and status inventory

Generated from the fixture. Status meanings: approved = cleared original; review = in review; rights-check = permission unknown; draft = exploration, shown as process only; unverified = fact or credit to verify; reserve = never public.

| Sheet | Served file | Original | Credit | Status | Open question |
|---|---|---|---|---|---|
| Opening | `film/brand-film.mp4` | somaya final cut 30.mov · https://drive.google.com/file/d/1KQEgDNK1eYsOtMWzN8F_kFuJMVkmuHlx/view | — | **review** | Web review proxy. Confirm film credits; encode final from the original .mov. |
| The room | `space/earlier-entrance.webp` | Fasahet live photo 01.JPG · https://drive.google.com/file/d/1EEm6q48KBbTEtwM2ZdHbBK_EtVZRNHQ6/view | — | **unverified** | Archive photograph. Date and photographer to be confirmed. |
| The room | `film/brand-film-macarona.webp` | Still at 0:25 from somaya final cut 30.mov · https://drive.google.com/file/d/1KQEgDNK1eYsOtMWzN8F_kFuJMVkmuHlx/view | — | **review** | Frame grab from the review proxy; regrab from the original for release. |
| The room | `space/somaya-press-portrait.webp` | Fasahet live photo 02.jpg · https://drive.google.com/file/d/1MVbE-54dR4It5LbnWwUN7qSpVByDfEnu/view | Press archive | **rights-check** | Press photograph: photographer, publication and reuse permission to be confirmed. Low-resolution source. |
| The plan becomes the mark | `identity/sketch-01-floor-plan.webp` | Fasahet Logo Sketch 01.pdf · https://drive.google.com/file/d/1aA9uwzrrympnGIWmj0pi7F9fzJpqFhgW/view | — | **approved** | Original scan, cropped and registered to the mark frame. Not redrawn. |
| The plan becomes the mark | `identity/sketch-02-solid-void.webp` | Fasahet Logo Sketch 02.pdf · https://drive.google.com/file/d/1nUco97b4kSQLhVJ5ZHe6J89Y3hhF4BXA/view | — | **approved** |  |
| The plan becomes the mark | `identity/sketch-03-solid-void.webp` | Fasahet Logo Sketch 03.pdf · https://drive.google.com/file/d/1HM3VCXChiZ6EFQKlQnZ9hAgJP33-TngG/view | — | **approved** |  |
| The plan becomes the mark | `identity/logo-square-master.svg` | fasahet-somaya-logo-full-color-cmyk.pdf · https://drive.google.com/file/d/1KN8LxDaKbVj8EWoGci7m3PdH31geWzL-/view | — | **approved** | Paths converted 1:1 from the original master PDF; colours as in the file. |
| The plan becomes the mark | `film/brand-film.mp4` | somaya final cut 30.mov · https://drive.google.com/file/d/1KQEgDNK1eYsOtMWzN8F_kFuJMVkmuHlx/view | — | **review** | Web review proxy. Confirm film credits; encode final from the original .mov. |
| Plan to elevation | `identity/logo-extended-master.svg` | fasahet-somaya-extended-new-space-logo-full-color-cmyk.pdf · https://drive.google.com/file/d/1g_gn3sQ1HkWTsK6-DRUWc5Js-xEAcLqI/view | — | **review** | Original horizontal master. Confirm the date the extended version was introduced. |
| Plan to elevation | `space/facade.webp` | facade.png · https://drive.google.com/file/d/18OeGeoW0guuLYmbU1IOkA_tF1MvQw-4P/view | — | **unverified** | Photographer and date to be confirmed. |
| Graphic language | `identity/element-lettering-alghayeb.webp` | Somaya_branding elements.ai, artboard 1 · https://drive.google.com/file/d/1cS5buGpmvwWUz6IwEmjDNzjm5aTL9DA_/view | — | **approved** |  |
| Graphic language | `identity/element-cutlery-lockup.webp` | Somaya_branding elements.ai, artboard 2 · https://drive.google.com/file/d/1cS5buGpmvwWUz6IwEmjDNzjm5aTL9DA_/view | — | **approved** |  |
| Graphic language | `identity/element-hand-eye.webp` | Somaya_branding elements.ai, artboard 3 · https://drive.google.com/file/d/1cS5buGpmvwWUz6IwEmjDNzjm5aTL9DA_/view | — | **approved** |  |
| Graphic language | `film/vibes.mp4` | vibes hq.mp4 · https://drive.google.com/file/d/1BLthHuE6hi6mRT4qHh1vjJk3xXBkiUG4/view | — | **review** | From the 2025 archive folder. Confirm who filmed it. |
| Graphic language | `space/interior-02.webp` | Inside 02.png · https://drive.google.com/file/d/1bI8JtyLcjStUPaSMKJpufjro1YZE5XYz/view | — | **unverified** | Interior photograph; credit to be confirmed. |
| Graphic language | `space/interior-01.webp` | inside.png · https://drive.google.com/file/d/15ZSC934D2Se05wS6180-x_f8nnz8V4Yo/view | — | **unverified** | Interior photograph; credit to be confirmed. |
| Graphic language | `space/restaurant-archive.webp` | cover.jpg · https://drive.google.com/file/d/1SYu7Px9rmYaL4H-VKSEGesDdytyySs6K/view | — | **unverified** | Restaurant archive photo. Date and photographer to be confirmed. |
| The mural | `space/sketchbook-kitchen-elements.webp` | somaya mural.jpeg.jpg · https://drive.google.com/file/d/17D5vTcvTdKAzf0_i_x5slZu23SQPpp0I/view | — | **review** | Sketchbook scan. Confirm the artist credit. |
| The mural | `space/illustration-development.webp` | mural elements 1.png · https://drive.google.com/file/d/1k45dmWGXHOsP8ogCbbk2Lgyb6T2kCzc7/view | — | **review** | Illustration development. Confirm the artist credit. |
| The mural | `space/mural-items.webp` | mural items1.png · https://drive.google.com/file/d/1Fzb_5eR1seSLGKyCHxI3EaSIYYWFfEsB/view | — | **review** |  |
| The mural | `space/mural-draft-composition.webp` | draft1 mural.png · https://drive.google.com/file/d/1GRhgUXnoU5PB5GP2HhCd1hlHKMeYA_KT/view | — | **draft** | Draft composition. Not evidence of the installed mural. |
| The mural | `film/creation-of-molokhya.mp4` | Final The Creation of Molokhya.mp4 · https://drive.google.com/file/d/1LBZnFVjQ_CH2cyySy2TxsvbBj1flexwN/view | 3KG × Diwan Studios | **review** | Web review proxy. Keep the in-film collaboration titles; confirm painter and filmmaker credits. |
| The mural | `film/mural-lettering-still.webp` | Still at 0:53 from Final The Creation of Molokhya.mp4 · https://drive.google.com/file/d/1LBZnFVjQ_CH2cyySy2TxsvbBj1flexwN/view | — | **review** | Frame grab from the review proxy. |
| The mural | `film/mural-door-still.webp` | Still at 0:50 from Final The Creation of Molokhya.mp4 · https://drive.google.com/file/d/1LBZnFVjQ_CH2cyySy2TxsvbBj1flexwN/view | — | **review** |  |
| A daily ritual | `food/molokheya.webp` | Molokheya.jpg · https://drive.google.com/file/d/1esHh_o0lLXUdSlLi8JM-ItVT6wEZuy7C/view | — | **unverified** | Food photograph; photographer credit to be confirmed. |
| A daily ritual | `food/mahshi-waraa-enab.webp` | Mahshi Waraa enab.jpg · https://drive.google.com/file/d/1vqfcaTc9DFwDThXfFfnvXgEFWRU3Wubc/view | — | **unverified** | Food photograph; photographer credit to be confirmed. |
| A daily ritual | `food/duck-orange-sauce.webp` | Duck with Orange Sauce.jpg · https://drive.google.com/file/d/1qHC5Wy5eh0Tq4GfIJh0eN3PczZB_leZ-/view | — | **unverified** | Food photograph; photographer credit to be confirmed. |
| A daily ritual | `social/ramadan-post-v4.webp` | POST VERSION 4.jpg · https://drive.google.com/file/d/1vdfHi2eSGbFlBDF4BG8uYkwbshLSNtV2/view | — | **unverified** | Versioned file; publication date unverified. |
| Reserve | `reserve/anniversary-newspaper-preview.webp` | Fasahet Somaya - 2011 Newspaper - Full Preview.png · https://drive.google.com/file/d/1wjgkrSLUrRqv2HsaRNyTB6CBTJhtJ4Ei/view | — | **reserve** | Later review draft. NOT a historical 2011 newspaper. |

### Claims and credits

| Claim | Status | Open question |
|---|---|---|
| In 2020, CNN Travel named Fasahet Somaya’s molokheya the best in Egypt, as reported by Daily News Egypt and SceneEats. | **unverified** | Check the CNN source and date before publication. |
| 2022: Content strategy | **review** | From the 2022 strategy deck. Confirm which territories were published. |
| 2026: A second chapter | **review** | Strategy and a 90-day report (14 May to 11 Aug 2026) exist; metrics are screenshots and not yet verified, so none are cited. |
| 2011: The idea of Three Kilograms takes shape. | **unverified** | From the founder narrative. Verify before publication. |
| 2014: Three Kilograms is registered as a company. | **unverified** | Verify the registration date. |
| Credit, Our work: Brand identity, graphic language, interior design, signage, content strategy | **review** | |
| Credit, Brand film: Credits to be confirmed | **review** | |
| 12 press links (coda) | **unverified** | Links, dates and quoting permission not checked: hosts were outside this session's network. |

### Unresolved before publication

- **Timeline:** Sortlist copy says 3KG stepped in when Somaya expanded about six years in (c. 2017); the sketch scans are dated November 2018. Reconcile with the 2011 framing of the opening sheets.
- The extended-logo master PDF carries a 2026 date; confirm it is the master used on the 2018/19 frontage.
- Press portrait: low resolution and rights unknown.
- Brand film, interior and food photography credits.
- Proverb translations are our reading; confirm wording.
- The 50 Best Discovery calendar asset is in `public/assets/fasahet-somaya/social/` but deliberately **not** used: it is not evidence of an award.
- The 15th-anniversary newspaper and motion mockups stay review-only (`?reserve=1`).
- Missing originals that would improve the page (not substituted): full-resolution frontage and interior photos, the original brand-film .mov encode, a high-resolution portrait with permission.

## Asset preparation

Derivatives in `react-site/public/assets/fasahet-somaya/`; each lists its original in the fixture's `source` field.

- Logo masters: `pdftocairo -svg` of the master PDFs, unmodified paths and colours.
- Sketches: rasterised at 150 dpi, cropped so the room square fills 64% of each 1400 px crop (`registration: 0.64`), WebP. Not retouched or redrawn.
- Branding elements: artboards 1–3 of `Somaya_branding elements.ai`, transparent WebP.
- Films: H.264 MP4 review proxies with WebP posters and stills from the same files.
- IBM Plex Sans Arabic (OFL, licence file alongside) added as font files, not as a dependency.
