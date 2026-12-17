---
sidebar_label: "How comparison works"
description: "How Testify compares a screenshot with its baseline, and which comparison each setting turns on."
keywords: [comparison, compare, exactness, tolerance, threshold, fuzzy, strict, pixel by pixel, exclusion, compareMethod]
---

# Choose how screenshots are compared

Every time `assertSame()` runs, Testify captures a screenshot and compares it with the baseline recorded for the same test on the same device configuration:

1. Testify captures the screen as a bitmap. See [Choose a capture method](capture-method.md).
2. It loads the baseline for this test from the device's folder in your `androidTest` assets. See [Record a baseline](../../get-started/record-a-baseline.md).
3. It compares the two bitmaps.
4. If they match, the test passes and the captured image is deleted from the device.
5. If they don't match, the captured image is kept on the device, and so is a diff image if [diffs are enabled](../../get-started/review-a-failure.md#diagnosing-differences). The test fails with `ScreenshotIsDifferentException`. Run `./gradlew app:screenshotPull` to copy the images to your project.

Steps 2 and 3 are skipped in two cases. In [record mode](../../get-started/record-a-baseline.md), the captured image is always kept as the new baseline. With an `exactness` of `0.0`, the test passes whatever was captured, and the captured image is deleted.

Unless you provide your own [`compareMethod`](custom-compare.md) or set `exactness` to `0.0`, two images of different sizes never match, whatever other settings you use.

## Which comparison runs

By default, Testify uses a strict comparison: any difference in the value of any pixel is a failure. Other tools let you relax this with a _tolerance_, a _threshold_ or _fuzzy matching_. In Testify, you can set an [`exactness` tolerance](tolerance.md), [exclude regions](exclude-regions.md) of the screen, or [provide your own comparison](custom-compare.md).

Testify chooses the comparison from your test's configuration:

| Configuration | Comparison |
|---|---|
| Nothing set | **Strict.** Every pixel must be identical. |
| `exactness` set, or exclusion regions defined, or both | **Pixel by pixel.** Excluded pixels are ignored. The remaining pixels are allowed a color difference set by `exactness`, or must match exactly if `exactness` isn't set. |
| `compareMethod` set | **Your function.** `exactness` and exclusion regions are ignored for deciding pass or fail, unless `exactness` is `0.0`. |
| `exactness` set to `0.0` | **None.** The baseline isn't loaded and the test passes. This overrides `compareMethod`. |

:::note

The Compose extension's `ComposableScreenshotRule` and `ComposableScreenshotScenarioRule` set `exactness` to `0.9` by default. Views tests use a strict comparison unless you set it.

:::

A pixel-by-pixel comparison needs much more memory than a strict one. If a test fails with `LowMemoryException`, give your emulator at least 2 GB of RAM.
