---
description: "Write your first screenshot test, for Jetpack Compose or Views, with a Testify scenario rule."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Write a test

In this step you'll write a screenshot test for one screen of your app. A Testify test is an ordinary instrumented test with a Testify rule: it launches the screen, and `assertSame()` captures a screenshot and compares it with the baseline.

Create the test in your app's `src/androidTest` source set, and choose the tab for your UI toolkit:

<Tabs groupId="toolkit">
<TabItem value="compose" label="Jetpack Compose">

Compose tests use the [Compose extension](../extensions/compose/1-setup.md). Add `dev.testify:testify-compose` to your `androidTestImplementation` dependencies and declare its `ComposableTestActivity` in your debug manifest, as described in [Set up testify-compose](../extensions/compose/1-setup.md).

```kotlin title="src/androidTest/java/com/example/GreetingScreenshotTest.kt"
import androidx.compose.material3.Text
import dev.testify.annotation.ScreenshotInstrumentation
import dev.testify.compose.scenario.ComposableScreenshotScenarioRule
import dev.testify.compose.scenario.launchComposableTestActivity
import org.junit.Rule
import org.junit.Test

class GreetingScreenshotTest {

    @get:Rule val rule = ComposableScreenshotScenarioRule()

    @ScreenshotInstrumentation
    @Test
    fun default() {
        launchComposableTestActivity().use { scenario ->
            rule
                .withScenario(scenario)
                .setCompose {
                    Text(text = "Hello, Testify!")
                }
                .assertSame()
        }
    }
}
```

`setCompose { }` renders your composable in `ComposableTestActivity`, and the screenshot is cropped to the composable's bounds. See [Test a composable](../extensions/compose/2-test.md) for more.

</TabItem>
<TabItem value="views" label="Views">

```kotlin title="src/androidTest/java/com/example/MainActivityScreenshotTest.kt"
import androidx.test.core.app.launchActivity
import dev.testify.annotation.ScreenshotInstrumentation
import dev.testify.scenario.ScreenshotScenarioRule
import org.junit.Rule
import org.junit.Test

class MainActivityScreenshotTest {

    @get:Rule val rule = ScreenshotScenarioRule()

    @ScreenshotInstrumentation
    @Test
    fun default() {
        launchActivity<MainActivity>().use { scenario ->
            rule.withScenario(scenario).assertSame()
        }
    }
}
```

`launchActivity` starts the activity with [`ActivityScenario`](https://developer.android.com/reference/androidx/test/core/app/ActivityScenario), and `withScenario()` hands it to Testify. Because the activity isn't tied to the rule, one test class can test several activities.

</TabItem>
</Tabs>

## How the test works

- **`@ScreenshotInstrumentation`** marks the test as a screenshot test. The Testify Gradle tasks and the [Android Studio plugin](../reference/ide-plugin.md) use it to find your screenshot tests.
- **The rule** launches nothing itself. You launch the screen with `launchActivity` or `launchComposableTestActivity`, inside `use { }` so the activity closes when the test ends, and pass the scenario to `withScenario()`.
- **`assertSame()`** waits for the screen to finish drawing, captures it and compares it with the baseline for this test and device. Call it last.

Each test method gets its own baseline, named after the test class and method, for example `MainActivityScreenshotTest_default.png`.

There's no baseline yet, so the test fails if you run it now. You'll record one in the [next step](record-a-baseline.md).

## Older tests: ScreenshotRule

:::caution Older API

`ScreenshotRule` is built on [`ActivityTestRule`](https://developer.android.com/reference/androidx/test/rule/ActivityTestRule), which Android has deprecated. Use `ScreenshotScenarioRule` for new tests. `ScreenshotRule` is still supported for existing tests.

:::

`ScreenshotRule` launches the activity you pass it before each test, and closes it afterwards:

```kotlin
@RunWith(AndroidJUnit4::class)
class MainActivityScreenshotTest {

    @get:Rule val rule = ScreenshotRule(MainActivity::class.java)

    @ScreenshotInstrumentation
    @Test
    fun default() {
        rule.assertSame()
    }
}
```

The Compose extension's equivalent is `ComposableScreenshotRule`. Throughout these docs, examples show the scenario rule first and `ScreenshotRule` in a second tab.
