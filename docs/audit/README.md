# Docs audit

A repeatable score, out of 100, for the documentation site in `docs/`. Each run measures the same criteria the same way, so you can compare runs over time.

Most criteria are measured by `measure.mjs`. The rest are judged by a person against fixed anchors, and the evidence for each judgement is kept with the run.

## Score history

| Date | Rubric | Commit | Total | Notes |
|---|---|---|---|---|
| 2026-12-16 | v1 | `5c251e54` | 24.7 | Baseline. Docusaurus 2.0.0-beta.21. See [results/2026-12-16](results/2026-12-16/scorecard.md). |
| 2026-12-16 | v1 | #350 branch | 38.3 | Fixes from #350: edit links, metadata, social card, colour scale, broken images, typos, settings duplication. See [results/2026-12-16-pr350](results/2026-12-16-pr350/scorecard.md). |
| 2026-12-16 | v1 | #345 branch | 44.1 | Docusaurus 3.10.2, 2 versions kept, last-updated dates, code block titles. The F4 card check now looks inside the card heading, where Docusaurus 3 puts the ellipsis. See [results/2026-12-16-pr345](results/2026-12-16-pr345/scorecard.md). |
| 2026-12-16 | v1 | #346 branch | 64.3 | Restructure by reader task: explicit sidebar, guides in 5 groups, Reference and Releases sections, 4 duplicate topics merged, changelog split, footer. `CONFIG`, `SEARCH_PROBES` and the Y3 sample paths updated for the moved pages. See [results/2026-12-16-pr346](results/2026-12-16-pr346/scorecard.md). |
| 2026-12-16 | v1 | #347 branch | 72.6 | New homepage (hero with install snippet and real baseline/diff, How it works, feature grid), line-icon index cards, JetBrains Mono, 17px prose capped at 58ch. See [results/2026-12-16-pr347](results/2026-12-16-pr347/scorecard.md). |
| 2026-12-16 | v1 | #348 branch | 90.8 | Get started rewritten: requirements table, Kotlin DSL and version catalog tabs, Compose and Views first test, emulator tabs for Intel and Apple silicon, real Gradle task output, upgrade guide for 4, 5 and 6, linked tabs everywhere. O5, Y3 and T5 re-judged. O4 now reads requirement table cells as text, so 'Java \| 21' counts as 'Java 21'. See [results/2026-12-16-pr348](results/2026-12-16-pr348/scorecard.md). |
| 2026-12-16 | v1 | #349 branch | 99 | Style guide (`docs/STYLE.md`) and `yarn lint`, run on pull requests. Avoided terms and filler removed, heading levels fixed, one external-link style set in CSS, table code wraps on phones, missing alt text added. Terms, misspellings, filler and title verbs moved to `docs/scripts/style-rules.mjs`, shared with `yarn lint`; the measurements didn't change. F5 waits on the next deploy. See [results/2026-12-16-pr349](results/2026-12-16-pr349/scorecard.md). |

The first audit, on 2026-12-16, gave the site 49 by judging each dimension as a whole. This rubric uses the same dimensions and weights, but splits each one into fixed criteria with strict thresholds, so the same site scores 24.7. Compare runs with each other, not with 49.

## How to run it

You need Node 22 or later and Google Chrome (or Chromium). The script uses no npm packages.

1. Build and serve the commit you want to score:

   ```shell-session
   $ cd docs
   $ npx docusaurus build
   $ npx docusaurus serve --port 3217 --no-open
   ```

2. In another terminal, from the repository root, measure it:

   ```shell-session
   $ node docs/audit/measure.mjs --out docs/audit/results/2027-03-01 --search
   ```

   This takes about a minute. It writes these files to the `--out` folder:

   - `metrics.json`: everything it measured
   - `scorecard.md`: the scores
   - `shots/`: screenshots (ignored by git)
   - `judgements.json`: an empty template for the judged criteria

3. Copy the previous run's `judgements.json` over the empty template. Then review every judged criterion against its anchors below and today's site. Update the score and the evidence, even when the score doesn't change. Use the screenshots in `shots/`, and follow the notes in [Judged criteria](#judged-criteria).

4. Score the run again with your judgements:

   ```shell-session
   $ node docs/audit/measure.mjs --out docs/audit/results/2027-03-01 --score-only
   ```

5. Add a row to [Score history](#score-history), and commit the run's folder.

### Notes

- Score a local build, not the live site. The live site is deployed by hand when a release ships, so it is expected to lag `main`.
- The search probes (F5) are the exception. They query the published search index, so they describe the live site.
- Without `--search`, F5 has no score and the total is marked incomplete. Don't record incomplete totals in the history.
- `--base <url>` measures a site served somewhere else. The source checks always read this checkout.
- `--chrome <path>`, or the `CHROME_PATH` environment variable, points the script at a browser it can't find.

## How the score works

- There are 10 dimensions, each with a weight. The weights add up to 100.
- Each criterion scores 0, 1 or 2 against the anchors in the tables below.
  - **auto** criteria are scored by `measure.mjs`.
  - **judged** criteria are scored by a person, who records the evidence in `judgements.json`.
- A dimension's score out of 5 is 5 × points ÷ maximum points.
- A dimension's weighted score is its weight × points ÷ maximum points.
- The total is the sum of the weighted scores.

## The rubric (v1)

### Structure (weight 12)

| ID | Criterion | How | 2 · 1 · 0 |
|---|---|---|---|
| S1 | Sections match reader intent | judged | 2: each top-level section holds one kind of content (overview, tutorial, guides, reference, extensions, releases) · 1: one or two sections mix kinds · 0: most do |
| S2 | Largest flat sidebar group | auto | 2: ≤ 12 items · 1: 13–20 · 0: > 20 |
| S3 | One home per topic | judged | 2: no topic is explained in full on two pages · 1: one or two are · 0: three or more |
| S4 | Meaningful order | judged | 2: every group follows a clear logic (learning order, task area, A–Z) · 1: some groups do · 0: order mostly reflects when pages were written |
| S5 | Legacy content placed out of the way | judged | 2: pages about releases two or more majors old, or deprecated APIs, sit under Releases or Legacy · 1: one exception · 0: more |

### Navigation (weight 10)

| ID | Criterion | How | 2 · 1 · 0 |
|---|---|---|---|
| N1 | Short sidebar labels | auto | 2: no label over 32 characters · 1: 1–5 · 0: > 5 |
| N2 | Versions in the version menu | auto | 2: ≤ 3 · 1: 4–5 · 0: ≥ 6 |
| N3 | Top bar matches the structure | judged | 2: reaches tutorial, guides and reference, in sidebar order, ≤ 6 items on the left · 1: one gap · 0: two or more |
| N4 | No very long pages | auto | 2: no doc page taller than 10,000 px at 1440 px wide · 1: 1–2 · 0: ≥ 3 |
| N5 | Useful footer | auto | 2: ≥ 8 links · 1: 4–7 · 0: ≤ 3 |
| N6 | Wayfinding on every page | auto | 2: ≥ 95% of doc pages have breadcrumbs, previous/next, and a contents list when they have ≥ 3 H2s · 1: ≥ 80% · 0: less |

### Findability (weight 10)

| ID | Criterion | How | 2 · 1 · 0 |
|---|---|---|---|
| F1 | Homepage description | auto | 2: real text, 50–160 characters · 1: real but too short or long · 0: template text or missing |
| F2 | Link-preview image | auto | 2: og:image on the homepage and doc pages · 1: on one of them · 0: none |
| F3 | Page descriptions | auto | 2: ≥ 90% of doc pages have a description of ≥ 50 characters · 1: ≥ 70% · 0: less |
| F4 | Readable index cards | auto | 2: no card title cut off · 1: ≤ 20% cut off · 0: more |
| F5 | Search finds the right page | auto, `--search` | 2: 6 of 6 probe queries have the expected page in the top 3 · 1: 4–5 · 0: ≤ 3 |

### First-time experience (weight 12)

| ID | Criterion | How | 2 · 1 · 0 |
|---|---|---|---|
| O1 | Homepage shows the product | auto | 2: a code sample and a real screenshot or diff image · 1: one of them · 0: neither |
| O2 | One quickstart path | judged | 2: one linear path from nothing to a recorded and verified baseline in ≤ 6 pages, no reference detours · 1: a path with detours or gaps · 0: no clear path |
| O3 | Current build setup | auto | 2: setup shows the Kotlin DSL and a version catalog · 1: Kotlin DSL only · 0: Groovy only |
| O4 | Requirements stated | auto | 2: ≥ 3 of minSdk, AGP, JDK and Kotlin versions on the overview or setup page · 1: 1–2 · 0: none |
| O5 | First test covers current toolkits | judged | 2: Compose and Views both in the first test, current rule first · 1: one inline, the other linked · 0: deprecated API first |
| O6 | Overview has a picture | auto | 2: an image or diagram on the overview page · 0: none |
| O7 | Core loop explained | judged | 2: recording, verifying and diagnosing a failure each covered with commands and expected results · 1: one or two · 0: none |

### Layout and readability (weight 10)

| ID | Criterion | How | 2 · 1 · 0 |
|---|---|---|---|
| L1 | Line length | auto | 2: median 60–80 characters per line at 1440 px · 1: 45–59 or 81–95 · 0: otherwise |
| L2 | Code blocks name their file | auto | 2: code block titles used, no bold file-name lines above code · 1: titles used, some bold lines remain · 0: no titles |
| L3 | No long console dumps | auto | 2: no console-output block over 40 lines (changelog excluded) · 1: 1–3 · 0: > 3 |
| L4 | Works on a phone | auto | 2: at 390 px no page scrolls sideways and ≤ 2 pages have tables that do · 1: no page scrolls sideways · 0: some do |

### Visual design (weight 10)

| ID | Criterion | How | 2 · 1 · 0 |
|---|---|---|---|
| V1 | One colour scale | auto | 2: every shade of the main colour within 20° of its hue, in both modes · 1: one mode · 0: neither |
| V2 | Homepage design | judged | 2: custom layout that shows the product · 1: starter layout with custom content and images · 0: starter layout and copy |
| V3 | Dark mode | judged | 2: all text and images legible and intended · 1: minor issues · 0: broken |
| V4 | No visible template leftovers | auto | 2: none · 1: one · 0: two or more (template pages reachable, default emoji card icons) |
| V5 | Doc page polish | judged | 2: typography, spacing and components tuned for the brand · 1: stock theme · 0: broken or inconsistent |

### Consistency (weight 10)

| ID | Criterion | How | 2 · 1 · 0 |
|---|---|---|---|
| C1 | Terminology | auto | 2: no uses of avoided terms · 1: 1–10 · 0: > 10 |
| C2 | One title convention | auto | 2: ≥ 90% of task-page titles use the most common form (imperative, gerund or noun) · 1: ≥ 70% · 0: less |
| C3 | Linked tabs | auto | 2: ≥ 90% of recurring tab sets use groupId (or none recur) · 1: some · 0: none |
| C4 | Kotlin DSL alongside Groovy | auto | 2: ≥ 90% of pages with Groovy build snippets also show the Kotlin DSL · 1: ≥ 50% · 0: less |
| C5 | External links marked one way | auto | 2: ≥ 90% of pages with external links follow the majority style · 1: ≥ 70% · 0: less |

### Style (weight 8)

| ID | Criterion | How | 2 · 1 · 0 |
|---|---|---|---|
| Y1 | No known misspellings | auto | 2: 0 · 1: 1–3 · 0: > 3 |
| Y2 | Little filler | auto | 2: < 0.5 filler words per 1,000 words · 1: 0.5–1.5 · 0: > 1.5 |
| Y3 | Pages open with the task | judged | 2: on all 5 sample pages the first two sentences say what the reader will do or learn · 1: 3–4 · 0: ≤ 2 |
| Y4 | Sentence length | auto | 2: average ≤ 20 words · 1: 21–25 · 0: > 25 |

### Accuracy and trust (weight 10)

| ID | Criterion | How | 2 · 1 · 0 |
|---|---|---|---|
| T1 | Edit links work | auto | 2: the branch exists on origin and the file exists · 0: otherwise |
| T2 | No broken images | auto | 2: none on any published page, old versions included · 1: 1–2 · 0: > 2 |
| T3 | No stale content markers | auto | 2: none of the listed markers · 1: 1–2 kinds · 0: ≥ 3 kinds |
| T4 | Settings match the code | auto | 2: every Gradle extension property is in the settings reference and every documented name exists · 1: 1–2 mismatches · 0: > 2 |
| T5 | Migration guides | judged | 2: every major release with breaking changes among the last 3 has a guide · 1: some · 0: none |
| T6 | Current Docusaurus | auto | 2: latest major, stable release · 1: previous major, stable · 0: older or a pre-release |
| T7 | "Last updated" dates | auto | 2: shown on doc pages · 0: not shown |

### Accessibility (weight 8)

| ID | Criterion | How | 2 · 1 · 0 |
|---|---|---|---|
| A1 | Link contrast | auto | 2: body links ≥ 4.5:1 in light and dark mode · 1: one mode · 0: neither |
| A2 | Homepage banner contrast | auto | 2: banner text ≥ 4.5:1 (3:1 if large) in both modes · 1: one mode · 0: neither |
| A3 | No skipped heading levels | auto | 2: no page skips a level · 1: 1–3 pages · 0: > 3 |
| A4 | Images have alt text | auto | 2: none missing on doc pages · 1: 1–2 · 0: > 2 |

## What the script measures

- **Pages:** the doc pages of the current version, taken from the site's `sitemap.xml`. Older versions are only checked for broken images (T2).
- **Sizes:** desktop checks use a 1440 × 900 window. Phone checks (L4) use 390 × 844.
- **Line length (L1):** the characters on each rendered line of the first paragraph of 3 or more lines, on each page. The score uses the median across pages.
- **Headings (A3):** authored headings only. Docusaurus 2 renders admonition titles as `<h5>`; the scorecard reports that separately, and upgrading Docusaurus (T6) fixes it.
- **Terminology (C1), staleness (T3) and spelling (Y1):** checked against lists. Terms, misspellings, filler words (Y2) and title verbs (C2) are in `docs/scripts/style-rules.mjs`, shared with `yarn lint` and described in `docs/STYLE.md`; the stale markers are at the top of `measure.mjs`. The changelog and the migration guide are left out of the prose, term and staleness checks, because they record names and versions as they were.
- **Settings (T4):** the `var` properties of `TestifyExtension`, compared with:
  - the settings reference page;
  - assignments inside `testify { }` code blocks on any page;
  - names listed under any "Gradle extension" heading.

## Judged criteria

Judge from the site as built, and record what you looked at in the evidence. When a sample page has moved, use the page that replaced it and say so.

- **S1, S4:** go through the top level of the sidebar. For each section, decide what kind of content each page is: overview, tutorial, how-to guide, reference, extension or release notes. For S4, say what order each group follows.
- **S3:** check at least these topics, plus any new ones: screenshot storage and the SD card, tolerance (`exactness`), exclusion regions, and the Gradle extension settings. Count a topic when two pages each explain it in full, not when one page links to the other.
- **S5:** look for migration guides, and pages about deprecated rules or APIs, at the top level of the sidebar.
- **N3:** compare the navbar's left items with the top level of the sidebar, item by item.
- **O2:** follow Get Started from its first page. Count the pages until a baseline is recorded and verified, and note any page a newcomer wouldn't need.
- **O5:** look at the first page that shows a complete test.
- **O7:** check the pages that record a baseline, verify it, and explain a failure.
- **V2, V3, V5:** judge from `shots/home-desktop-full.png`, `shots/home-desktop-dark.png`, `shots/docs-intro-desktop.png` and `shots/docs-intro-desktop-dark.png`.
- **Y3:** use these 5 sample pages: the overview (`intro.md`), the setup page (`get-started/install.md`, formerly `get-started/1-setup.md`), the first test (`get-started/write-a-test.md`), the view provider guide (`guides/writing-tests/view-provider.md`, formerly `recipes/1-view-provider.md`) and the fullscreen overview (`extensions/fullscreen/0-overview.md`).
- **T5:** for each of the last 3 major versions in the changelog, decide whether it has breaking changes and whether it has a migration guide.

## Changing the rubric

- The criteria, anchors and weights are in two places: `DIMENSIONS` and `CRITERIA` in `measure.mjs`, and the tables above. Change both together.
- When you change a criterion, an anchor or a weight:
  1. Bump `RUBRIC_VERSION` in `measure.mjs`.
  2. Re-score the latest run with `--score-only`, so there is a comparison point on the new version.
  3. Note the change in the history table.
- Some lists grow without changing the rubric: `TERMS`, `MISSPELLINGS`, `FILLER` and `IMPERATIVE` in `docs/scripts/style-rules.mjs`, and `STALE_MARKERS` and `SEARCH_PROBES` in `measure.mjs`. Adding to them can still move a score, so note it in the history table. The style-rules lists also change what `yarn lint` reports: update `docs/STYLE.md` with them.
- When pages move, update `CONFIG` and the `expect` patterns of `SEARCH_PROBES` in `measure.mjs`.
