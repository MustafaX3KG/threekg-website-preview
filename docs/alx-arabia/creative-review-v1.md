# ALX Arabia, Chapter 01: creative review notes on baseline v1

**Baseline:** commit `a95a140`, tag `alx-ch01-review-v1` (local tag, not pushed), and the private preview artifact v1.
Nothing in this note has been implemented. It records what the baseline does today and proposes
directions for the review. Design changes wait for Ayman's call.

**Visuals:** `review/alx-ch01-v1/` (git-excluded, sent in chat).
`01-desktop-overview.jpg` (25 screens at 1440×900), `02-mobile-overview.jpg` (23 screens at 390×844),
and `03…27` are individual compositions and scroll frames.

## How the page spends its scroll (desktop, 25 screens)

| Content | Screens | Share |
|---|---|---|
| Type only: brief, market facts, personas, field, plan, impact | ≈ 9 | 36 % |
| 3KG campaign artwork: concept art, hero, gallery wall, localization, social | ≈ 10 | 40 % |
| ALX's own pan-African page, read in the browser frame | 3 | 12 % |
| Opening and transition | 2 | 8 % |

On mobile, 6 of the first 7 screens are text. The first piece of campaign artwork appears on screen 8.

## 1. Strategic context vs. visual storytelling

- **The strategy is credible but front-loaded.** The brief, four market figures, four personas, the
  competitive field, four phases and three principles all come before any work is shown. They read as
  a research appendix, not as a story beat. AMAN and Nuxera both open on the work itself and let the
  thinking come through captions.
- **Direction:** keep one insight-led screen (for example 24.8 median age, 71.9 % online, and one
  persona line) and fold the rest into an expandable "Strategy notes" drawer or a side rail. Each
  remaining fact should earn its place by setting up the concept reveal: market, then tension, then
  "A step closer".
- Impact (screens 23–24) is also all type. The figures are strong, but they would land harder beside
  the creative that produced them (for example 472,181 video views next to a frame of the influencer
  video).

## 2. Opening and the "A step closer" reveal

- **Opening (03, 20).** The video and title are clean, but the opening is generic: any project could
  open like this. It does not use ALX's strongest visual asset, the X and chevron system.
  Nuxera opens on its signature wave and AMAN on its letterforms, so ALX has no equivalent "signature" moment.
- **Reveal (05–07, 21–22).** The idea works: the two lines converge "a step closer". There are three
  problems:
  1. The start frame crops both lines at the viewport edges (05). It reads as a layout bug, not intent.
  2. Once the lines meet, the artwork fades in small and low on the screen, and the body text sits at
     roughly 40 % contrast (07). The payoff is weaker than the setup.
  3. **On mobile there is a dead frame**: an almost empty navy screen between the lockup and the
     artwork (21).
- **Direction:** make the reveal the opening. Start on the X/chevron, let the chevron "step" pull the
  English and Arabic lines together, and resolve on the January Arabic key visual at full height. Then
  cut to the title and credits. The brief and market move after it.

## 3. Pacing and composition of the campaign gallery

- **This is the strongest section (11–14, 24).** The horizontal wall with dated group labels reads as
  an archive, and the purple Women-in-Tech run gives welcome contrast.
- Weaknesses:
  - 23 pieces at one rhythm: the wall never pauses on a hero piece.
  - Banners stacked three high become thumbnails.
  - The group labels are small, and the "23 pieces" header line is cut at the top of the pinned frame (13).
  - On mobile it becomes long swipe rows with no sense of the system.
- **Direction:** run three beats, not one continuous scroll:
  1. a single full-bleed hero piece per group: the Arabic launch, then programmes, then motion;
  2. then its variants at reduced scale;
  3. then a short "system" moment where one piece breaks down into X, chevron, navy, gold and
     photography (built from the artwork itself, nothing redrawn).

  Cap the wall at about 15 pieces and move the rest into a "view all formats" grid.

## 4. Landing page: 3KG's contribution vs. ALX's website

- **Today, the journey section gives three full screens to ALX's own pan-African page (08–10).**
  It is correctly labelled "Starting point", but visually it is the hero of the section. 3KG's
  contribution is a list of seven grey "proposed" lines and two small hero frames.
- **What exists in the archive** (found this round; not yet pulled):
  - `ALX | SE Landing Page` deck (Nov 2022, 3KG): the restructuring proposal itself.
  - `ALX SE-reel.mp4` (Mar 2023, 72 MB, 3KG): the video that replaced "Young Leaders" on the
    SE page (task "Add video in the SE LP", 13 Mar 2023).
  - Women-in-Tech LP hero shoot folder (Feb 2023, `IMG_6077.JPG`).
  - Thank-you page screenshot.
  - LP image folders. These are mostly Shutterstock, so they are licensed stock and not 3KG artwork.
- **Direction:** flip the hierarchy. Lead with 3KG's proposal and output: the deck's restructured flow,
  the hero from exploration to final, the SE reel playing in a device frame and the thank-you step.
  Shrink the ALX page to a small "before" thumbnail with the seven changes annotated on it.
- **New evidence of the final page (from the downloaded masters).** Mohamed Assal's video screen-records
  the live `lp.alxafrica.com/se-na` page in March 2023: "ALX Tech Programmes Egypt", the
  fully-sponsored hero and the programme cards. Malak Hatem's video shows the Cloud Computing page and
  the application step. Used as moving footage, these show the page doing its job inside the campaign:
  influencer, then landing page, then apply. That is also the best bridge between sections C and E.
  Confirm 3KG authorship of the final pages first.

## 5. Egypt and Morocco

- **Archive check (Sep 2022 – Apr 2023 only, later campaigns excluded).** No Moroccan campaign
  material from the launch window was found. Every Morocco item in the Drive dates from **May 2023
  or later**:
  - Casablanca photo (May 2023);
  - "Morocco Video" (June 2023 calendar);
  - Morocco infographics (July 2023);
  - Superheroes (July 2023);
  - Karibu ceremony (Oct 2023).

  Inside the launch window, Morocco appears only as audience data (one influencer's audience is about
  3 % Moroccan). "[FRAN] Q1 Performance Report" is not French or Moroccan: "Fran" is the ALX-side
  reviewer named in the content calendars.
- **Implication:** Chapter 01 is honestly an Egypt launch. The page already says "Egypt, North
  Africa", and "North Africa" is ALX's own page name, so it makes no Morocco claim. The Egypt and
  Morocco collaboration belongs in Chapter 02+ (June 2023 onward). The transition could name it as
  what comes next. Showing Moroccan material in Chapter 01 would mix in later campaigns.

## 6. Consistency with AMAN and Nuxera, and ALX's own personality

Shared language across the AMAN and Nuxera experiences, which ALX v1 lacks:

| Pattern | AMAN / Nuxera | ALX v1 |
|---|---|---|
| Signature opening built from the brand's own mark | AMAN: letterforms. Nuxera: waveform to wordmark | Generic video and title |
| Numbered scene labels (`01 · Signal`) | Yes | Section labels, not numbered as scenes |
| Provenance badges (Original / Exploration) and a closing key | Yes (Nuxera) | Status lives in captions; no visible badge or key |
| Review header ("3KG Creative Lab · … · R03.1 for review") | Yes | Standard site bar |
| One motif carried between chapters (Nuxera "thread") | Yes | None |

- **Direction for consistency:** adopt numbered scenes, Original/Exploration badges (the CMS already has
  `status` and `source` per media item) and the closing provenance key.
- **Direction for personality:** let the chevron be ALX's thread. It already "points forward" in every
  ad, so it can carry the reader between sections the way Nuxera's waveform does. Use the bilingual
  pairing as a structural device, with English and Arabic facing each other across the page. Keep
  ALX's navy and gold as the only colours, against the 3KG paper and ink.

## Influencer videos: retrieval without loss of quality

- **Done, 12 Dec 2026.** All three Q1 2023 masters were downloaded byte-for-byte from their share links
  on `drive.usercontent.google.com`. File sizes match Drive, each decodes with 0 errors, and the
  checksums are recorded. They are kept out of git in `review/masters/`. Specs are in
  `asset-inventory.md`.
- One master is 4K at 60 fps (`ALX.Campaign (2).mp4`), and its creator is **unconfirmed**. Please name
  them from the archive rather than by appearance.
- **Proposed web derivatives, after the design round:**
  - same frame rate;
  - 1080×1920 (the 4K master scaled once);
  - H.264 CRF ≈ 20, AAC 160 kbps, faststart;
  - a poster frame taken from the video itself;
  - muted with a sound-on control.

  No re-recorded, social-compressed or unrelated footage is used.

## Decisions for Ayman

1. Insight-first opening (concept as the opener) vs. the current brief-first order.
2. Gallery: three beats with hero pieces and about 15 on the wall vs. the full 23 in one run.
3. Landing page: lead with 3KG's deck and SE reel, with the ALX page as a "before" thumbnail.
4. Adopt the AMAN/Nuxera conventions (numbered scenes, provenance badges, review header).
5. Use the influencer videos (and their landing-page moments) in Channels and Journey once talent and ALX rights are signed off (`publication-checklist.md` rows 1 and 3).
