---
keywords: [verify, failure, ScreenshotIsDifferentException, diff, diff image, GenerateDiffs, screenshotPull]
description: "Run your screenshot tests, pull the images from a failing test and read the diff."
---

# Review a failure

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

export const Swatch = ({children, color}) => (
  <span
    style={{
      backgroundColor: color,
      borderRadius: '2px',
      color: '#fff',
      padding: '0.2rem'
    }}>
    {children}
  </span>
);

Run all the screenshot tests in your app with the `screenshotTest` task. A test fails if its screenshot differs from the baseline you [recorded](record-a-baseline.md).

```shell-session
$ ./gradlew app:screenshotTest
```

You can also run the tests from Android Studio, with the [Testify plugin](../reference/ide-plugin.md) or the [built-in test runner](https://developer.android.com/studio/test), or from the [command line](https://developer.android.com/studio/test/command-line) like any other instrumented test.

## When a test fails

A test whose screenshot doesn't match its baseline fails with `ScreenshotIsDifferentException`. Testify keeps the new screenshot on the device, so you can compare it with the baseline. Copy it into your project with `screenshotPull`:

```shell-session
$ ./gradlew app:screenshotPull
```

The new screenshot replaces the baseline in your `androidTest` assets, so your version control shows the old and new images side by side.

By default, any difference in any pixel fails the test. To allow small color differences or ignore part of the screen, see [Choose how screenshots are compared](../guides/comparison/how-comparison-works.md).

## Diagnosing differences

When a test fails, it can sometimes be difficult to determine the cause. You can enable the _GenerateDiffs_ feature, which writes a companion `.diff.png` image next to the captured screenshot on the device. It helps you identify which areas of your test have triggered the screenshot failure. `./gradlew app:screenshotPull` copies it to your project along with the screenshot.

Each pixel in the diff image is one of four colors:

- <Swatch color="#000000">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</Swatch> **Black:** the same in the baseline and the new screenshot
- <Swatch color="#888888">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</Swatch> **Grey:** inside an exclusion region, and ignored
- <Swatch color="#FFFF00">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</Swatch> **Yellow:** different, but within the `exactness` tolerance
- <Swatch color="#FF0000">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</Swatch> **Red:** different, and outside the tolerance

:::warning

Yellow and red pixels only appear when `exactness` is set. Without it, every pixel outside an exclusion region is drawn in black, even the ones that changed. To see the changed pixels in red while keeping the comparison as strict as possible, set `exactness = 1.0f` while you investigate.

:::

This feature can be enabled by adding the `testify-generate-diffs` tag to the `AndroidManifest.xml` file in your `androidTest` target:

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application>
        <meta-data
            android:name="testify-generate-diffs"
            android:value="true" />
    </application>
</manifest>
```

Alternatively, you can enable/disable diffs programmatically:

<Tabs>
<TabItem value="TestifyFeatures" label="TestifyFeatures">

```kotlin
@ScreenshotInstrumentation
@Test
fun generateDiffs() {
    TestifyFeatures.GenerateDiffs.setEnabled(true)
    rule.assertSame()
}
```

</TabItem>
<TabItem value="withExperimentalFeatureEnabled" label="withExperimentalFeatureEnabled">

```kotlin
@ScreenshotInstrumentation
@Test
fun generateDiffs() {
    rule
        .withExperimentalFeatureEnabled(TestifyFeatures.GenerateDiffs)
        .assertSame()
}
```

</TabItem>
</Tabs>


## Next steps

Once you know why the screenshot changed:

- **If the change is a bug**, fix it, discard the pulled image and run the test again.
- **If the change is intended**, keep the pulled image as the new baseline and commit it, or [record a new baseline](record-a-baseline.md).

For more ways to write and configure tests, see the [guides](/docs/category/guides).
