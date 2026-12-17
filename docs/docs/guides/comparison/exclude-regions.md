---
sidebar_label: "Exclude regions"
description: "Ignore parts of the screen that cannot be made stable, such as clocks or ads, when comparing screenshots."
---
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Exclude regions from the comparison

Some content can't be made stable: a clock, an advertisement, a randomly chosen image. You can define _exclusion rects_, regions of the screen which Testify ignores when comparing images. All pixels in these rectangles are ignored, and only the pixels outside them are compared.

:::warning

Exclusions switch Testify to a pixel-by-pixel comparison, which is slower than the default and needs more memory. See [Choose how screenshots are compared](how-comparison-works.md).

:::

<Tabs groupId="rule">
<TabItem value="scenario" label="ScreenshotScenarioRule">

```kotlin
@ScreenshotInstrumentation
@Test
fun default() {
    launchActivity<TestHarnessActivity>().use { scenario ->
        rule
            .withScenario(scenario)
            .configure {
                defineExclusionRects { rootView, exclusionRects ->
                    val card = rootView.findViewById<View>(R.id.info_card)
                    exclusionRects.add(card.boundingBox)
                }
            }
            .assertSame()
    }
}
```

</TabItem>
<TabItem value="rule" label="ScreenshotRule">

```kotlin
@ScreenshotInstrumentation
@Test
fun default() {
    rule
        .configure {
            defineExclusionRects { rootView, exclusionRects ->
                val card = rootView.findViewById<View>(R.id.info_card)
                exclusionRects.add(card.boundingBox)
            }
        }
        .assertSame()
}
```

</TabItem>
</Tabs>

You can combine exclusions with an [`exactness` tolerance](tolerance.md). In a [diff image](../../get-started/review-a-failure.md#diagnosing-differences), excluded pixels are drawn in grey.

## Exclude the system bars

With the [Fullscreen Capture Method](../../extensions/fullscreen/0-overview.md), you can also use `excludeStatusBar()`, `excludeNavigationBar()` and `excludeSystemUi()`. See [Write a full-screen test](../../extensions/fullscreen/2-test.md).
