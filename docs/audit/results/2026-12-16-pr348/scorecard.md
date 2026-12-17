# Docs audit scorecard, 2026-12-16

Rubric v1 · commit `a01fbdb3` (uncommitted changes) on `348-docs-getting-started` · site http://127.0.0.1:3217/android-testify · Docusaurus 3.10.2

**Total: 90.8 / 100**

| Dimension | Weight | Points | Score /5 | Weighted |
|---|---|---|---|---|
| Structure | 12 | 10/10 | 5 | 12 |
| Navigation | 10 | 12/12 | 5 | 10 |
| Findability | 10 | 9/10 | 4.5 | 9 |
| First-time experience | 12 | 14/14 | 5 | 12 |
| Layout and readability | 10 | 7/8 | 4.4 | 8.8 |
| Visual design | 10 | 10/10 | 5 | 10 |
| Consistency | 10 | 7/10 | 3.5 | 7 |
| Style | 8 | 7/8 | 4.4 | 7 |
| Accuracy and trust | 10 | 14/14 | 5 | 10 |
| Accessibility | 8 | 5/8 | 3.1 | 5 |
| **Total** | 100 | | | **90.8** |

## Structure (weight 12)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| S1 | Sections match reader intent | judged | Top-level sections each hold one kind: Overview; Get started (5-step tutorial only); Guides (how-tos in 5 task groups); Troubleshooting; Extensions; Reference (settings, Gradle tasks, IDE plugin); Releases (changelogs, versioning, migration). The Gradle task reference and IDE plugin page moved out of Get started. | 2 |
| S2 | Largest flat sidebar group | auto | 9 items in "Guides › Writing tests" | 2 |
| S3 | One home per topic | judged | The four duplicates in the baseline now have one home each: SD card merged into Choose where screenshots are stored (the SD card page is a redirect); tolerance and exclusions live only in their guides, and Review a failure and Choose how screenshots are compared link to them; Gradle settings live only in Settings reference (#350). | 2 |
| S4 | Meaningful order | judged | An explicit sidebars.js replaces filename numbers. Get started is in learning order (install, emulator, write, record, review). Each guide group goes from the common case to the specialised one (e.g. how comparison works, tolerance, exclusions, custom compare, then capture). Top level runs from learning to reference to releases. | 2 |
| S5 | Legacy content placed out of the way | judged | Migrate to Testify 2.0 and the 2.0.0/1.x changelogs sit under Releases (older ones in an Older changelogs group). The deprecated ScreenshotRule examples stay labelled and second on Write a test (#348 relabels them). | 2 |

## Navigation (weight 10)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| N1 | Short sidebar labels | auto | 0 of 66 labels over 32 characters; longest 31 | 2 |
| N2 | Versions in the version menu | auto | 3 versions | 2 |
| N3 | Top bar matches the structure | judged | Top bar: Get started, Guides, Extensions, Reference, Blog. Reaches the tutorial, guides and reference, in sidebar order, with 5 items on the left. Changelog moved to the footer and the Releases section. | 2 |
| N4 | No very long pages | auto | none | 2 |
| N5 | Useful footer | auto | 10 links | 2 |
| N6 | Wayfinding on every page | auto | 70 of 70 pages (100%) | 2 |

## Findability (weight 10)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| F1 | Homepage description | auto | 128 characters | 2 |
| F2 | Link-preview image | auto | homepage yes, doc pages yes | 2 |
| F3 | Page descriptions | auto | 70 of 70 (100%) | 2 |
| F4 | Readable index cards | auto | 0 of 63 card titles cut off | 2 |
| F5 | Search finds the right page | auto | 4 of 6 | 1 |

## First-time experience (weight 12)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| O1 | Homepage shows the product | auto | code yes, raster images 2 | 2 |
| O2 | One quickstart path | judged | Get started is one linear path of 5 pages: Install, Configure an emulator, Write a test, Record a baseline, Review a failure. The IDE plugin and Gradle tasks pages moved to Reference. | 2 |
| O3 | Current build setup | auto | Kotlin DSL yes, version catalog yes | 2 |
| O4 | Requirements stated | auto | minSdk, AGP, JDK, Kotlin | 2 |
| O5 | First test covers current toolkits | judged | Write a test shows both toolkits in linked tabs, Jetpack Compose first (ComposableScreenshotScenarioRule with launchComposableTestActivity) and Views second (ScreenshotScenarioRule with launchActivity). ScreenshotRule follows in a separate section marked as the older ActivityTestRule API. | 2 |
| O6 | Overview has a picture | auto | 4 figures | 2 |
| O7 | Core loop explained | judged | Record a baseline covers screenshotRecord, pulling and record-mode options. Review a failure covers the failing run, screenshotPull, the diff-image colours and what to do next, and links to Choose how screenshots are compared for the comparison rules. | 2 |

## Layout and readability (weight 10)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| L1 | Line length | auto | 78 characters | 2 |
| L2 | Code blocks name their file | auto | 33 titled blocks, 0 bold file-name lines | 2 |
| L3 | No long console dumps | auto | 0 blocks | 2 |
| L4 | Works on a phone | auto | 0 pages scroll sideways; 5 pages with wide tables | 1 |

## Visual design (weight 10)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| V1 | One colour scale | auto | largest hue gap 1° light, 1° dark | 2 |
| V2 | Homepage design | judged | Custom layout: two-column hero with headline, Get started and GitHub buttons, a copyable install snippet and a real baseline/diff pair from the Legacy sample; a 3-step How it works strip with real code; a 6-tile feature grid with line icons linking into the docs. Screenshot: shots/home-desktop-full.png. | 2 |
| V3 | Dark mode | judged | The hero is the same dark violet in both modes, so its text (10:1 and above) and images read the same. The illustrations that lost their outlines in dark mode are gone; feature tiles and step numbers use theme colours. Doc pages were already fine. Screenshot: shots/home-desktop-dark.png. | 2 |
| V4 | No visible template leftovers | auto | none | 2 |
| V5 | Doc page polish | judged | Tuned beyond stock Infima: JetBrains Mono for code, 17px body text with prose capped at 58ch (77 characters a line), bordered code blocks, line-icon index cards with a hover border, hairline navbar, rounder cards and inline-code chips. Admonitions, tabs and tables are still the theme defaults. | 2 |

## Consistency (weight 10)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| C1 | Terminology | auto | 2 uses | 1 |
| C2 | One title convention | auto | 100% imperative (imperative 40, gerund 0, noun 0) | 2 |
| C3 | Linked tabs | auto | 38 of 38 recurring tab sets | 2 |
| C4 | Kotlin DSL alongside Groovy | auto | 11 of 11 pages | 2 |
| C5 | External links marked one way | auto | 16 of 39 pages use the external-link icon | 0 |

## Style (weight 8)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| Y1 | No known misspellings | auto | 0 found | 2 |
| Y2 | Little filler | auto | 7 in 11544 words (0.61 per 1,000) | 1 |
| Y3 | Pages open with the task | judged | Same 5 sample pages. intro ('This page explains what Testify does and how a screenshot test works': yes), get-started/install ('Add the Testify Gradle plugin to your app module': yes), get-started/write-a-test ('In this step you'll write a screenshot test for one screen of your app': yes), guides/writing-tests/view-provider (yes, unchanged), extensions/fullscreen/0-overview ('Use the fullscreen capture method to screenshot the whole device screen': yes). 5 of 5. | 2 |
| Y4 | Sentence length | auto | 13 words | 2 |

## Accuracy and trust (weight 10)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| T1 | Edit links work | auto | branch "main" exists, file exists | 2 |
| T2 | No broken images | auto | 0 broken on 145 pages | 2 |
| T3 | No stale content markers | auto | none | 2 |
| T4 | Settings match the code | auto | all match | 2 |
| T5 | Migration guides | judged | The last 3 major releases each have a section in releases/upgrade ('Upgrade to Testify 4, 5 and 6'): 3.x to 4.0 (toolchain table), 4.x to 5.0 (AGP 9, use 5.0.2+, flavor application IDs) and 5.x to 6.0 (moved and newly public APIs, with Java names). Migrate to Testify 2.0 covers 1.x. | 2 |
| T6 | Current Docusaurus | auto | 3.10.2 installed, 3.10.2 latest | 2 |
| T7 | "Last updated" dates | auto | on | 2 |

## Accessibility (weight 8)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| A1 | Link contrast | auto | 6.45:1 light, 5.07:1 dark | 2 |
| A2 | Homepage banner contrast | auto | light 10.72:1 / 16.22:1 / 13.28:1, dark 10.72:1 / 16.22:1 / 13.28:1 | 2 |
| A3 | No skipped heading levels | auto | 9 pages | 0 |
| A4 | Images have alt text | auto | 1 missing | 1 |

## Details

### Largest sidebar groups

- Guides › Writing tests: 9
- top level: 7
- Guides › Comparison and capture: 7
- Guides: 5
- Releases: 5

### Sidebar labels over 32 characters

- none

### Avoided terms

- Gradle managed device (1), use "Gradle Managed Device": guides/ci-and-devices/gmd.md
- gradle (lower case, in prose) (1), use "Gradle": reference/gradle-tasks.md

### Stale markers

- none

### Misspellings

- none

### Settings mismatches

- none

### Broken images

- none

### Console output over 40 lines

- none

### Pages that skip a heading level

- /docs/extensions/accessibility/test
- /docs/extensions/compose/compose-test-rule
- /docs/extensions/fullscreen/test
- /docs/guides/ci-and-devices/gmd
- /docs/guides/comparison/custom-bitmap
- /docs/guides/comparison/custom-compare
- /docs/guides/project-setup/library-projects
- /docs/releases/changelog-1-0
- /docs/releases/migrate-to-2

### Admonition titles rendered as headings (theme, not scored)

- none

### Search probes

- fail "exactness": /android-testify/blog/platform-differences#enable-delta-e-comparison-with-an-exactness-value-of-less-than-1, /android-testify/blog/platform-differences#before-each-test, /android-testify/blog/platform-differences#for-one-test-case
- pass "record a new baseline": /android-testify/docs/get-started/update-baseline#from-an-instrumentation-argument, /android-testify/docs/get-started/update-baseline#record-a-new-baseline, /android-testify/docs/get-started/update-baseline#pull-images-from-the-device
- pass "jetpack compose": /android-testify/docs/category/jetpack-compose, /android-testify/docs/extensions/compose/test, /android-testify/docs/extensions/compose/setup
- pass "sd card": /android-testify/docs/recipes/sdcard, /android-testify/docs/recipes/sdcard#configuring-the-gradle-plugin-to-write-to-the-sdcard, /android-testify/docs/recipes/sdcard#configuring-the-testify-library-to-write-to-the-sdcard
- pass "ScreenshotIsDifferentException": /android-testify/docs/errors#screenshotisdifferentexception, /android-testify/docs/migration#class-mappings, /android-testify/docs/get-started/verify-tests#how-screenshots-are-compared
- fail "change the locale": /android-testify/docs/changelog#added-6, /android-testify/docs/changelog#new-2, /android-testify/docs/changelog#bug-fixes-10

### Housekeeping (not scored)

- 6 code blocks have no language

Screenshots are in `shots/` next to this file; they are not committed.
