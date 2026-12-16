# Docs audit scorecard, 2026-12-16

Rubric v1 · commit `a0456e8d` (uncommitted changes) on `350-docs-quick-fixes` · site http://127.0.0.1:3217/android-testify · Docusaurus 2.0.0-beta.21

**Total: 38.3 / 100**

| Dimension | Weight | Points | Score /5 | Weighted |
|---|---|---|---|---|
| Structure | 12 | 3/10 | 1.5 | 3.6 |
| Navigation | 10 | 3/12 | 1.3 | 2.5 |
| Findability | 10 | 6/10 | 3 | 6 |
| First-time experience | 12 | 4/14 | 1.4 | 3.4 |
| Layout and readability | 10 | 2/8 | 1.3 | 2.5 |
| Visual design | 10 | 6/10 | 3 | 6 |
| Consistency | 10 | 0/10 | 0 | 0 |
| Style | 8 | 5/8 | 3.1 | 5 |
| Accuracy and trust | 10 | 6/14 | 2.1 | 4.3 |
| Accessibility | 8 | 5/8 | 3.1 | 5 |
| **Total** | 100 | | | **38.3** |

## Structure (weight 12)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| S1 | Sections match reader intent | judged | Two sections mix kinds: Get Started holds the tutorial plus a 700-line Gradle task reference and the IDE plugin page; Recipes mixes how-tos, project setup (flavors, library modules), CI and devices (GMD, storage) and troubleshooting (blank screenshots, Layout Inspector). Extensions, Settings reference, Error reference, Change Log and Migrate are single-kind. | 1 |
| S2 | Largest flat sidebar group | auto | 27 items in "Recipes" | 0 |
| S3 | One home per topic | judged | Four topics are explained in full twice: SD card (recipes/18-sdcard, recipes/22-screenshot-storage); tolerance (recipes/4-tolerance, Verify the tests > Tolerance); exclusions (recipes/14-exclude-regions, Verify the tests > Exclusions); Gradle extension settings (Settings reference, Use the Gradle Plugin tasks > Gradle extension). | 0 |
| S4 | Meaningful order | judged | Get Started follows a learning order. Recipes follows filename numbers 1-27, the order pages were written. At the top level Extensions comes before Recipes, the reverse of the navbar. | 1 |
| S5 | Legacy content placed out of the way | judged | One exception: 'Migrate to Testify 2.0' (the 2022 Shopify-to-dev.testify guide) is a top-level sidebar item. Deprecated ScreenshotRule examples are labelled and shown second on Write a test. | 1 |

## Navigation (weight 10)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| N1 | Short sidebar labels | auto | 28 of 55 labels over 32 characters; longest 68 | 0 |
| N2 | Versions in the version menu | auto | 7 versions | 0 |
| N3 | Top bar matches the structure | judged | Top bar: Get Started, Recipes, Extensions, Change Log, Blog. Two gaps: Recipes/Extensions are in the reverse of sidebar order, and there is no entry for Settings or Error reference. | 0 |
| N4 | No very long pages | auto | /docs/changelog (27660 px), /docs/get-started/use-gradle-plugin (13927 px) | 1 |
| N5 | Useful footer | auto | 3 links | 0 |
| N6 | Wayfinding on every page | auto | 55 of 55 pages (100%) | 2 |

## Findability (weight 10)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| F1 | Homepage description | auto | 128 characters | 2 |
| F2 | Link-preview image | auto | homepage yes, doc pages yes | 2 |
| F3 | Page descriptions | auto | 42 of 55 (76%) | 1 |
| F4 | Readable index cards | auto | 25 of 47 card titles cut off | 0 |
| F5 | Search finds the right page | auto | 4 of 6 | 1 |

## First-time experience (weight 12)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| O1 | Homepage shows the product | auto | code no, raster images 0 | 0 |
| O2 | One quickstart path | judged | Get Started is linear (setup, emulator, write, update baseline, verify) but includes two detours: the IDE plugin page and the 700-line Use the Gradle Plugin tasks reference. Seven pages in all. | 1 |
| O3 | Current build setup | auto | Kotlin DSL no, version catalog no | 0 |
| O4 | Requirements stated | auto | none | 0 |
| O5 | First test covers current toolkits | judged | Write a test shows ScreenshotScenarioRule first, then the deprecated ScreenshotRule. Compose appears only as a link to the extension at the bottom. | 1 |
| O6 | Overview has a picture | auto | 0 figures | 0 |
| O7 | Core loop explained | judged | Update your baseline covers recording with screenshotRecord, pulling and record-mode options. Verify the tests covers the comparison steps, tolerance table, failure exceptions and the diff-image colours. | 2 |

## Layout and readability (weight 10)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| L1 | Line length | auto | 110 characters | 0 |
| L2 | Code blocks name their file | auto | 0 titled blocks, 12 bold file-name lines | 0 |
| L3 | No long console dumps | auto | 3 blocks | 1 |
| L4 | Works on a phone | auto | 0 pages scroll sideways; 4 pages with wide tables | 1 |

## Visual design (weight 10)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| V1 | One colour scale | auto | largest hue gap 1° light, 1° dark | 2 |
| V2 | Homepage design | judged | Starter layout: lavender banner with centred title and one button, three feature columns, sparse dark footer. Content is custom: tagline and three custom illustrations. Screenshot: shots/home-desktop-full.png. | 1 |
| V3 | Dark mode | judged | Doc pages are fine in dark mode. On the homepage the banner text turns black on lavender, and the illustrations' black outlines and the sync arrow disappear into the dark background. Screenshot: shots/home-desktop-dark.png. | 1 |
| V4 | No visible template leftovers | auto | 47 cards with emoji icons | 1 |
| V5 | Doc page polish | judged | Stock Infima typography, spacing, cards, tabs and admonitions; only --ifm-color-primary was changed. | 1 |

## Consistency (weight 10)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| C1 | Terminology | auto | 22 uses | 0 |
| C2 | One title convention | auto | 57% gerund (imperative 16, gerund 24, noun 2) | 0 |
| C3 | Linked tabs | auto | 0 of 26 recurring tab sets | 0 |
| C4 | Kotlin DSL alongside Groovy | auto | 4 of 11 pages | 0 |
| C5 | External links marked one way | auto | 18 of 35 pages use the external-link icon | 0 |

## Style (weight 8)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| Y1 | No known misspellings | auto | 0 found | 2 |
| Y2 | Little filler | auto | 14 in 11194 words (1.25 per 1,000) | 1 |
| Y3 | Pages open with the task | judged | Sample: intro (opens with product pitch: no), get-started/1-setup ('make sure to set a dependency reference': yes), get-started/3-write-a-test (opens describing two TestRule classes: no), recipes/1-view-provider (says what to use and why: yes), extensions/fullscreen/0-overview (three sentences starting 'A full-screen screenshot can': no). 2 of 5. | 0 |
| Y4 | Sentence length | auto | 13.3 words | 2 |

## Accuracy and trust (weight 10)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| T1 | Edit links work | auto | branch "main" exists, file exists | 2 |
| T2 | No broken images | auto | 0 broken on 328 pages | 2 |
| T3 | No stale content markers | auto | Gradle 7 console output; Testify 1.x version in sample output; Device key below minSdk 26; Android Studio Flamingo; "Apple M1" instead of Apple silicon; Says tests extend ActivityTestRule | 0 |
| T4 | Settings match the code | auto | all match | 2 |
| T5 | Migration guides | judged | Only 'Migrate to Testify 2.0' exists. 4.0.0 (Kotlin 2.2, minSdk 26, Java 21), 5.0.0 (AGP 9) and 6.0.0 (moved and newly public APIs) have changelog entries only. | 0 |
| T6 | Current Docusaurus | auto | 2.0.0-beta.21 installed, 3.10.2 latest | 0 |
| T7 | "Last updated" dates | auto | off | 0 |

## Accessibility (weight 8)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| A1 | Link contrast | auto | 6.45:1 light, 5.07:1 dark | 2 |
| A2 | Homepage banner contrast | auto | light 6.45:1 / 6.45:1, dark 6.19:1 / 6.19:1 | 2 |
| A3 | No skipped heading levels | auto | 14 pages | 0 |
| A4 | Images have alt text | auto | 1 missing | 1 |

## Details

### Largest sidebar groups

- Recipes: 27
- top level: 8
- Get Started: 7
- Extensions › Jetpack Compose: 4
- Extensions: 3

### Sidebar labels over 32 characters

- Capturing dialogs, menus and popups
- Changing the font scale in a test
- Changing the orientation of the screen
- Choosing where screenshots are stored
- Configure your emulator to run Testify tests
- Configuring Testify for Android Library Projects
- Configuring Testify to run on Gradle managed device
- Configuring Testify to write to the SDCard
- Debugging with the Layout Inspector
- Excluding a region from the comparison
- Fixing blank or incomplete screenshots
- Fullscreen Capture Method Overview
- Install and use the Android Studio Plugin
- Interoperability with ComposeTestRule
- Passing Intent extras to the Activity under test
- Perform accessibility-related checks
- Placing the keyboard focus on a specific view
- Providing a custom comparison method
- Selecting an alternative capture method
- Set up an Android application project to use Testify
- Specifying a layout resource programmatically
- Taking a screenshot of an area less than that of the entire Activity
- Testing composables that use Hilt
- Testing with different Locales and Font Scales
- Use Espresso UI tests with Testify
- Using @TestifyLayout with library projects
- Using custom build types and product flavors
- Write a full-screen screenshot test

### Avoided terms

- SDCard (11), use "SD card": recipes/18-sdcard.md, recipes/22-screenshot-storage.md, recipes/24-continuous-integration.md, settings.md
- Gradle managed device (5), use "Gradle Managed Device": get-started/5-update-baseline.md, recipes/20-gmd.md, settings.md
- Change Log (1), use "Changelog": docusaurus.config.js
- Intellij (2), use "IntelliJ": get-started/7-set-up-intellij-plugin.md
- gradle (lower case, in prose) (3), use "Gradle": get-started/6-verify-tests.md, get-started/8-use-gradle-plugin.md, recipes/18-sdcard.md

### Stale markers

- Gradle 7 console output: get-started/8-use-gradle-plugin.md
- Testify 1.x version in sample output: get-started/8-use-gradle-plugin.md
- Device key below minSdk 26: get-started/8-use-gradle-plugin.md
- Android Studio Flamingo: get-started/7-set-up-intellij-plugin.md
- "Apple M1" instead of Apple silicon: get-started/2-configuring-an-emulator.md
- Says tests extend ActivityTestRule: get-started/7-set-up-intellij-plugin.md

### Misspellings

- none

### Settings mismatches

- none

### Broken images

- none

### Console output over 40 lines

- get-started/8-use-gradle-plugin.md (shell-session, 75 lines)
- get-started/8-use-gradle-plugin.md (shell-session, 161 lines)
- get-started/8-use-gradle-plugin.md (shell-session, 46 lines)

### Pages that skip a heading level

- /docs/changelog
- /docs/extensions/accessibility/setup
- /docs/extensions/accessibility/test
- /docs/extensions/compose/compose-test-rule
- /docs/extensions/compose/setup
- /docs/extensions/fullscreen/overview
- /docs/extensions/fullscreen/setup
- /docs/extensions/fullscreen/test
- /docs/migration
- /docs/recipes/custom-bitmap
- /docs/recipes/custom-compare
- /docs/recipes/gmd
- /docs/recipes/library-projects
- /docs/recipes/sdcard

### Admonition titles rendered as headings (theme, not scored)

- 24 pages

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
