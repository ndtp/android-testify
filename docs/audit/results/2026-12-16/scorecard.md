# Docs audit scorecard, 2026-12-16

Rubric v1 · commit `5c251e54` on `245-test-modules` · site http://127.0.0.1:3217/android-testify · Docusaurus 2.0.0-beta.21

**Total: 24.7 / 100**

| Dimension | Weight | Points | Score /5 | Weighted |
|---|---|---|---|---|
| Structure | 12 | 3/10 | 1.5 | 3.6 |
| Navigation | 10 | 3/12 | 1.3 | 2.5 |
| Findability | 10 | 2/10 | 1 | 2 |
| First-time experience | 12 | 4/14 | 1.4 | 3.4 |
| Layout and readability | 10 | 2/8 | 1.3 | 2.5 |
| Visual design | 10 | 3/10 | 1.5 | 3 |
| Consistency | 10 | 0/10 | 0 | 0 |
| Style | 8 | 3/8 | 1.9 | 3 |
| Accuracy and trust | 10 | 1/14 | 0.4 | 0.7 |
| Accessibility | 8 | 4/8 | 2.5 | 4 |
| **Total** | 100 | | | **24.7** |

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
| N4 | No very long pages | auto | /docs/changelog (27660 px), /docs/get-started/use-gradle-plugin (16136 px) | 1 |
| N5 | Useful footer | auto | 3 links | 0 |
| N6 | Wayfinding on every page | auto | 55 of 55 pages (100%) | 2 |

## Findability (weight 10)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| F1 | Homepage description | auto | "Description will go into a meta tag in <head />" | 0 |
| F2 | Link-preview image | auto | homepage no, doc pages no | 0 |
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
| V1 | One colour scale | auto | largest hue gap 126° light, 106° dark | 0 |
| V2 | Homepage design | judged | Starter layout: lavender banner with centred title and one button, three feature columns, sparse dark footer. Content is custom: tagline and three custom illustrations. Screenshot: shots/home-desktop-full.png. | 1 |
| V3 | Dark mode | judged | Doc pages are fine in dark mode. On the homepage the banner text turns black on lavender, and the illustrations' black outlines and the sync arrow disappear into the dark background. Screenshot: shots/home-desktop-dark.png. | 1 |
| V4 | No visible template leftovers | auto | /markdown-page is live; 47 cards with emoji icons | 0 |
| V5 | Doc page polish | judged | Stock Infima typography, spacing, cards, tabs and admonitions; only --ifm-color-primary was changed. | 1 |

## Consistency (weight 10)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| C1 | Terminology | auto | 46 uses | 0 |
| C2 | One title convention | auto | 57% gerund (imperative 16, gerund 24, noun 2) | 0 |
| C3 | Linked tabs | auto | 0 of 26 recurring tab sets | 0 |
| C4 | Kotlin DSL alongside Groovy | auto | 4 of 11 pages | 0 |
| C5 | External links marked one way | auto | 18 of 36 pages use the external-link icon | 0 |

## Style (weight 8)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| Y1 | No known misspellings | auto | 7 found | 0 |
| Y2 | Little filler | auto | 15 in 11745 words (1.28 per 1,000) | 1 |
| Y3 | Pages open with the task | judged | Sample: intro (opens with product pitch: no), get-started/1-setup ('make sure to set a dependency reference': yes), get-started/3-write-a-test (opens describing two TestRule classes: no), recipes/1-view-provider (says what to use and why: yes), extensions/fullscreen/0-overview (three sentences starting 'A full-screen screenshot can': no). 2 of 5. | 0 |
| Y4 | Sentence length | auto | 13.2 words | 2 |

## Accuracy and trust (weight 10)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| T1 | Edit links work | auto | branch "issue-12" missing, file missing | 0 |
| T2 | No broken images | auto | 12 broken on 329 pages | 0 |
| T3 | No stale content markers | auto | Gradle 7 console output; Testify 1.x version in sample output; Device key below minSdk 26; Android Studio Flamingo; "Apple M1" instead of Apple silicon; Says tests extend ActivityTestRule | 0 |
| T4 | Settings match the code | auto | unknown targetPackageId (get-started/8-use-gradle-plugin.md) | 1 |
| T5 | Migration guides | judged | Only 'Migrate to Testify 2.0' exists. 4.0.0 (Kotlin 2.2, minSdk 26, Java 21), 5.0.0 (AGP 9) and 6.0.0 (moved and newly public APIs) have changelog entries only. | 0 |
| T6 | Current Docusaurus | auto | 2.0.0-beta.21 installed, 3.10.2 latest | 0 |
| T7 | "Last updated" dates | auto | off | 0 |

## Accessibility (weight 8)

| ID | Criterion | How | Result | Score |
|---|---|---|---|---|
| A1 | Link contrast | auto | 3.39:1 light, 5.07:1 dark | 1 |
| A2 | Homepage banner contrast | auto | light 3.39:1 / 3.39:1, dark 6.19:1 / 6.19:1 | 2 |
| A3 | No skipped heading levels | auto | 14 pages | 0 |
| A4 | Images have alt text | auto | 2 missing | 1 |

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

- ScreenshotTestRule (23), use "ScreenshotRule": extensions/compose/2-test.md, get-started/3-write-a-test.md, recipes/1-view-provider.md, recipes/10-orientation.md, recipes/11-layout-inspector.md, recipes/12-capture-method.md, recipes/13-software-rendering.md, recipes/14-exclude-regions.md, recipes/15-keyboard-focus.md, recipes/16-custom-bitmap.md, recipes/17-custom-compare.md, recipes/2-locale.md, recipes/20-gmd.md, recipes/3-font-scale.md, recipes/4-tolerance.md, recipes/5-testify-layout-library.md, recipes/6-intents.md, recipes/7-layout-resource.md, recipes/8-espresso.md
- SDCard (11), use "SD card": recipes/18-sdcard.md, recipes/22-screenshot-storage.md, recipes/24-continuous-integration.md, settings.md
- SDCARD (1), use "SD card": get-started/8-use-gradle-plugin.md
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

- instantiatiation in extensions/compose/2-test.md
- scaneario in extensions/compose/2-test.md
- instantiatiation in get-started/3-write-a-test.md
- scaneario in get-started/3-write-a-test.md
- paramaters in get-started/8-use-gradle-plugin.md
- gralde in migration.md
- preferrable in recipes/18-sdcard.md

### Settings mismatches

- targetPackageId (get-started/8-use-gradle-plugin.md) is not a Gradle extension property

### Broken images

- ../../img/screenshot_19166.jpg on /docs/1.2.0-alpha01/get-started/set-up-intellij-plugin
- ../../img/get.png on /docs/1.2.0-alpha01/get-started/set-up-intellij-plugin
- ../../img/screenshot_19166.jpg on /docs/2.0.0/get-started/set-up-intellij-plugin
- ../../img/get.png on /docs/2.0.0/get-started/set-up-intellij-plugin
- ../../img/screenshot_19166.jpg on /docs/2.0.0-alpha01/get-started/set-up-intellij-plugin
- ../../img/get.png on /docs/2.0.0-alpha01/get-started/set-up-intellij-plugin
- ../../img/screenshot_19166.jpg on /docs/3.2.3/get-started/set-up-intellij-plugin
- ../../img/get.png on /docs/3.2.3/get-started/set-up-intellij-plugin
- ../../img/screenshot_19166.jpg on /docs/4.0.0/get-started/set-up-intellij-plugin
- ../../img/get.png on /docs/4.0.0/get-started/set-up-intellij-plugin
- ../../img/screenshot_19166.jpg on /docs/5.0.2/get-started/set-up-intellij-plugin
- ../../img/get.png on /docs/5.0.2/get-started/set-up-intellij-plugin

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

- versioned_sidebars/version-2.0.0-alpha02-sidebars.json has no entry in versions.json
- versioned_sidebars/version-2.0.0-beta03-sidebars.json has no entry in versions.json
- versioned_sidebars/version-2.0.0-rc02-sidebars.json has no entry in versions.json
- docs/_intro.md is the Docusaurus tutorial page
- docusaurus.config.js still has the template's "Please change this to your repo" comments
- 6 code blocks have no language

Screenshots are in `shots/` next to this file; they are not committed.
