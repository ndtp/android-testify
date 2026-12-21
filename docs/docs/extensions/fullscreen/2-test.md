---
description: "Write a screenshot test that captures the whole device screen, and exclude the system bars."
---
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Write a full-screen test

In order to capture the full device screen, you must set the capture method on `ScreenshotRule` to `fullscreenCapture()`.
You can do this with either `setCaptureMethod(::fullscreenCapture)` or the helper extension method `captureFullscreen()`.

Additonal examples can be found in [FullscreenCaptureExampleTest.kt](https://github.com/ndtp/android-testify/blob/main/Samples/Legacy/src/androidTest/java/dev/testify/sample/FullscreenCaptureExampleTests.kt).

:::tip
The Fullscreen Capture Method will capture system UI, which can include changes out of your control. This includes system notifications, the current time and the network strength indicator.
It is frequently desirable to exclude these elements from the comparison. Testify can ignore differences in those elements through the use of the `excludeStatusBar()`, `excludeNavigationBar()`, or `excludeSystemUi()` methods. These are `TestifyConfiguration` extensions, so call them inside `configure { }` rather than chaining them on the rule.
:::

## Example

<Tabs groupId="rule">
<TabItem value="scenario" label="ScreenshotScenarioRule">

```kotlin
class FullscreenCaptureTest {

    @get:Rule
    val rule = ScreenshotScenarioRule(
        configuration = TestifyConfiguration(exactness = 0.95f) // Allow a 5% variation in color
    )

    @ScreenshotInstrumentation
    @Test
    fun fullscreen() {
        launchActivity<MainActivity>().use { scenario ->
            rule
                .withScenario(scenario)
                .captureFullscreen()  // Set the fullscreen capture method
                .configure {
                    excludeSystemUi() // Exclude the navigation bar and status bar areas from the comparison
                }
                .assertSame()
            }
    }
}
```

</TabItem>
<TabItem value="rule" label="ScreenshotRule">

```kotlin
class FullscreenCaptureTest {

    @get:Rule
    val rule = ScreenshotRule(MainActivity::class.java)

    @ScreenshotInstrumentation
    @Test
    fun fullscreen() {
        rule
            .captureFullscreen()        // Set the fullscreen capture method
            .configure {
                excludeSystemUi()       // Exclude the navigation bar and status bar areas from the comparison
            }
            .setExactness(0.95f)        // Allow a 5% variation in color
            .assertSame()
    }
}
```

</TabItem>
</Tabs>

:::tip

To compare the status bar instead of excluding it, run the [`enableDemoMode`](../../reference/gradle-tasks.md#enabledemomode) task before your tests. It fixes the clock, Wi-Fi and battery icons, and hides the mobile signal and notification icons, so the status bar is the same on every run.

:::
