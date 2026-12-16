# Docs audit scorecard, 2026-12-16

Rubric v1 · commit `b4e35ac6` (uncommitted changes) on `347-docs-homepage` · site http://127.0.0.1:3217/android-testify · Docusaurus 3.10.2

**Total: 72.6 / 100**

| Dimension | Weight | Points | Score /5 | Weighted |
|---|---|---|---|---|
| Structure | 12 | 10/10 | 5 | 12 |
| Navigation | 10 | 11/12 | 4.6 | 9.2 |
| Findability | 10 | 9/10 | 4.5 | 9 |
| First-time experience | 12 | 7/14 | 2.5 | 6 |
| Layout and readability | 10 | 5/8 | 3.1 | 6.3 |
| Visual design | 10 | 10/10 | 5 | 10 |
| Consistency | 10 | 3/10 | 1.5 | 3 |
| Style | 8 | 5/8 | 3.1 | 5 |
| Accuracy and trust | 10 | 10/14 | 3.6 | 7.1 |
| Accessibility | 8 | 5/8 | 3.1 | 5 |
| **Total** | 100 | | | **72.6** |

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
| N1 | Short sidebar labels | auto | 0 of 65 labels over 32 characters; longest 31 | 2 |
| N2 | Versions in the version menu | auto | 3 versions | 2 |
| N3 | Top bar matches the structure | judged | Top bar: Get started, Guides, Extensions, Reference, Blog. Reaches the tutorial, guides and reference, in sidebar order, with 5 items on the left. Changelog moved to the footer and the Releases section. | 2 |
| N4 | No very long pages | auto | /docs/reference/gradle-tasks (14447 px) | 1 |
| N5 | Useful footer | auto | 10 links | 2 |
| N6 | Wayfinding on every page | auto | 69 of 69 pages (100%) | 2 |

## Findability (weight 10)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| F1 | Homepage description | auto | 128 characters | 2 |
| F2 | Link-preview image | auto | homepage yes, doc pages yes | 2 |
| F3 | Page descriptions | auto | 69 of 69 (100%) | 2 |
| F4 | Readable index cards | auto | 0 of 62 card titles cut off | 2 |
| F5 | Search finds the right page | auto | 4 of 6 | 1 |

## First-time experience (weight 12)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| O1 | Homepage shows the product | auto | code yes, raster images 2 | 2 |
| O2 | One quickstart path | judged | Get started is one linear path of 5 pages: Install, Configure an emulator, Write a test, Record a baseline, Review a failure. The IDE plugin and Gradle tasks pages moved to Reference. | 2 |
| O3 | Current build setup | auto | Kotlin DSL no, version catalog no | 0 |
| O4 | Requirements stated | auto | none | 0 |
| O5 | First test covers current toolkits | judged | Write a test shows ScreenshotScenarioRule first, then the deprecated ScreenshotRule. Compose appears only as a link to the extension at the bottom. | 1 |
| O6 | Overview has a picture | auto | 0 figures | 0 |
| O7 | Core loop explained | judged | Record a baseline covers screenshotRecord, pulling and record-mode options. Review a failure covers the failing run, screenshotPull, the diff-image colours and what to do next, and links to Choose how screenshots are compared for the comparison rules. | 2 |

## Layout and readability (weight 10)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| L1 | Line length | auto | 77 characters | 2 |
| L2 | Code blocks name their file | auto | 8 titled blocks, 4 bold file-name lines | 1 |
| L3 | No long console dumps | auto | 3 blocks | 1 |
| L4 | Works on a phone | auto | 0 pages scroll sideways; 4 pages with wide tables | 1 |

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
| C1 | Terminology | auto | 5 uses | 1 |
| C2 | One title convention | auto | 100% imperative (imperative 40, gerund 0, noun 0) | 2 |
| C3 | Linked tabs | auto | 0 of 25 recurring tab sets | 0 |
| C4 | Kotlin DSL alongside Groovy | auto | 4 of 10 pages | 0 |
| C5 | External links marked one way | auto | 16 of 38 pages use the external-link icon | 0 |

## Style (weight 8)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| Y1 | No known misspellings | auto | 0 found | 2 |
| Y2 | Little filler | auto | 14 in 11060 words (1.27 per 1,000) | 1 |
| Y3 | Pages open with the task | judged | Same 5 sample pages, at their new paths; their openings are unchanged by the restructure. intro (product pitch: no), get-started/install ('make sure to set a dependency reference': yes), get-started/write-a-test (opens describing two TestRule classes: no), guides/writing-tests/view-provider (says what to use and why: yes), extensions/fullscreen/0-overview (no). 2 of 5. | 0 |
| Y4 | Sentence length | auto | 13.2 words | 2 |

## Accuracy and trust (weight 10)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| T1 | Edit links work | auto | branch "main" exists, file exists | 2 |
| T2 | No broken images | auto | 0 broken on 144 pages | 2 |
| T3 | No stale content markers | auto | Gradle 7 console output; Testify 1.x version in sample output; Device key below minSdk 26; Android Studio Flamingo; "Apple M1" instead of Apple silicon; Says tests extend ActivityTestRule | 0 |
| T4 | Settings match the code | auto | all match | 2 |
| T5 | Migration guides | judged | Only 'Migrate to Testify 2.0' exists. 4.0.0 (Kotlin 2.2, minSdk 26, Java 21), 5.0.0 (AGP 9) and 6.0.0 (moved and newly public APIs) have changelog entries only. | 0 |
| T6 | Current Docusaurus | auto | 3.10.2 installed, 3.10.2 latest | 2 |
| T7 | "Last updated" dates | auto | on | 2 |

## Accessibility (weight 8)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| A1 | Link contrast | auto | 6.45:1 light, 5.07:1 dark | 2 |
| A2 | Homepage banner contrast | auto | light 10.72:1 / 16.22:1 / 13.28:1, dark 10.72:1 / 16.22:1 / 13.28:1 | 2 |
| A3 | No skipped heading levels | auto | 13 pages | 0 |
| A4 | Images have alt text | auto | 1 missing | 1 |

## Details

### Largest sidebar groups

- Guides › Writing tests: 9
- top level: 7
- Guides › Comparison and capture: 7
- Guides: 5
- Get started: 5

### Sidebar labels over 32 characters

- none

### Avoided terms

- Gradle managed device (2), use "Gradle Managed Device": guides/ci-and-devices/gmd.md
- Intellij (2), use "IntelliJ": reference/ide-plugin.md
- gradle (lower case, in prose) (1), use "Gradle": reference/gradle-tasks.md

### Stale markers

- Gradle 7 console output: reference/gradle-tasks.md
- Testify 1.x version in sample output: reference/gradle-tasks.md
- Device key below minSdk 26: reference/gradle-tasks.md
- Android Studio Flamingo: reference/ide-plugin.md
- "Apple M1" instead of Apple silicon: get-started/emulator.md
- Says tests extend ActivityTestRule: reference/ide-plugin.md

### Misspellings

- none

### Settings mismatches

- none

### Broken images

- none

### Console output over 40 lines

- reference/gradle-tasks.md (shell-session, 75 lines)
- reference/gradle-tasks.md (shell-session, 161 lines)
- reference/gradle-tasks.md (shell-session, 46 lines)

### Pages that skip a heading level

- /docs/extensions/accessibility/setup
- /docs/extensions/accessibility/test
- /docs/extensions/compose/compose-test-rule
- /docs/extensions/compose/setup
- /docs/extensions/fullscreen/overview
- /docs/extensions/fullscreen/setup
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
