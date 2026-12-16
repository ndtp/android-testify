---
description: "Tolerate small color differences between a screenshot and its baseline with the exactness setting."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Set a matching tolerance

By default, Testify uses a strict comparison: any difference in any pixel fails the test. See [Choose how screenshots are compared](how-comparison-works.md).

Hardware-accelerated rendering can make the same UI produce slightly different pixel values on different machines. Anti-aliasing, shadows and alpha blending are the usual causes. The [_Accounting for platform differences_](/blog/platform-differences) blog post explains why, and [Force software rendering](software-rendering.md) can remove some of these differences. `exactness` lets a test tolerate differences too small to see.

`exactness` is a number from `0.0` to `1.0`. When it's set above `0.0`, Testify measures the difference between each pair of pixels with the CIEDE2000 [Delta E](https://en.wikipedia.org/wiki/Color_difference#CIEDE2000) formula. Delta E is a measure of color difference designed to match human perception, where `0` means identical and black against white measures about `100`. A pixel matches when:

```text
Delta E ≤ 100 × (1 − exactness)
```

The test passes only if every pixel matches.

| `exactness` | Largest Delta E allowed per pixel | In practice |
|---|---|---|
| `1.0` | 0 | Colors must be identical |
| `0.99` | 1 | Differences below the threshold most people can see |
| `0.95` | 5 | Small color shifts from rendering differences |
| `0.9` | 10 | Noticeable color changes |
| `0.8` | 20 | Large color changes |

Exactness only tolerates differences in _color_. If an element moves, changes size, or its text changes, the pixels it covers change completely, and the test still fails, unless `exactness` is `0.0`, which turns the comparison off. Start high, around `0.95` or above, and lower it only as far as you need.

To adjust the tolerance, configure the `exactness` value on the rule or use the `@BitmapComparisonExactness` annotation.

<Tabs>
<TabItem value="setExactness" label="configure">


```kotlin
@ScreenshotInstrumentation
@Test
fun setExactness() {
    rule
        .configure { exactness = 0.95f }
        .assertSame()
}
```

</TabItem>
<TabItem value="bitmapComparisonExactness" label="@BitmapComparisonExactness">

```kotlin
import dev.testify.annotation.BitmapComparisonExactness

@ScreenshotInstrumentation
@BitmapComparisonExactness(exactness = 0.95f)
@Test
fun setExactness() {
    rule.assertSame()
}
```

</TabItem>
</Tabs>

A value set in `configure { }` takes priority over the annotation. To apply the same exactness to every test in a class, pass a configuration to the rule's constructor, for example `ScreenshotScenarioRule(configuration = TestifyConfiguration(exactness = 0.95f))`.

A pixel-by-pixel comparison needs much more memory than a strict one. If a test fails with `LowMemoryException`, give your emulator at least 2 GB of RAM.

## Turn the comparison off

An `exactness` of `0.0` turns the comparison off. Testify doesn't load the baseline or compare anything, and the test passes whatever was captured: a change of size or color, or a missing baseline, doesn't fail it. It overrides a custom `compareMethod`, and the test logs "Skipping comparison" instead.

The test still fails with `UnexpectedDeviceException` if a baseline exists for another device but not for this one. Use a value above `0.0` if you want a lenient comparison rather than none.
