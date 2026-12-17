---
description: "Run Testify screenshot tests on emulators that the Android Gradle Plugin creates and manages."
---
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Use Gradle Managed Devices

Run your screenshot tests on a [Gradle Managed Device](https://developer.android.com/studio/test/gradle-managed-devices): an emulator that the Android Gradle Plugin creates, starts and shuts down for you. Your local and CI runs then use the same device, without managing emulators yourself.

A Gradle Managed Device can't use `screenshotPull`, so Testify saves screenshots through the [Test Storage service](https://developer.android.com/reference/androidx/test/services/storage/TestStorage), and the Android Gradle Plugin copies them into your module's `build` folder.

## Define a managed device

To create a Gradle Managed Device, add its definition to your app module's build file:

<Tabs groupId="gradle-dsl">
<TabItem value="kotlin" label="Kotlin DSL">

```kotlin title="app/build.gradle.kts"
android {
    testOptions {
        managedDevices {
            localDevices {
                create("myDevice") {
                    device = "Pixel 2"
                    apiLevel = 30
                    systemImageSource = "aosp"
                }
            }
        }
    }
}
```

</TabItem>
<TabItem value="groovy" label="Groovy">

```groovy title="app/build.gradle"
android {
    testOptions {
        managedDevices {
            localDevices {
                myDevice {
                    device = "Pixel 2"
                    apiLevel = 30
                    systemImageSource = "aosp"
                }
            }
        }
    }
}
```

</TabItem>
</Tabs>

AGP 9 removed the older `devices { }` container. Use `localDevices`, which AGP 8 also supports.

To get screenshots back after the tests run, turn on the Test Storage service:

<Tabs groupId="gradle-dsl">
<TabItem value="kotlin" label="Kotlin DSL">

```kotlin title="app/build.gradle.kts"
android {
    defaultConfig {
        testInstrumentationRunnerArguments["useTestStorageService"] = "true"
    }
}

dependencies {
    androidTestUtil("androidx.test.services:test-services:1.6.0")
}
```

</TabItem>
<TabItem value="groovy" label="Groovy">

```groovy title="app/build.gradle"
android {
    defaultConfig {
        testInstrumentationRunnerArguments useTestStorageService: "true"
    }
}

dependencies {
    androidTestUtil("androidx.test.services:test-services:1.6.0")
}
```

</TabItem>
</Tabs>

With that changes applied, several new Gradle tasks will be added to your project. For a device named _**myDevice**_, then Gradle tasks `myDeviceCheck` and `myDeviceDebugAndroidTest` tasks will be added to your project.

## Configure Testify

You also need to instruct Testify to use Test Storage to store screenshots and diffs. This is done using Testify plugin configuration by setting the `useTestStorage` Gradle property to `true` :

<Tabs groupId="gradle-dsl">
<TabItem value="kotlin" label="Kotlin DSL">

```kotlin title="app/build.gradle.kts"
testify {
    useTestStorage = true
}
```

</TabItem>
<TabItem value="groovy" label="Groovy">

```groovy title="app/build.gradle"
testify {
    useTestStorage = true
}
```

</TabItem>
</Tabs>

## Run screenshot tests

To perform screenshot test verification, run any of the new Gradle tasks, for example `./gradlew app:myDeviceDebugAndroidTest`.

Because we need to run specific Gradle tasks to execute our tests using the Gradle Managed Device, we cannot use `screenshotPull` task. When execution is completed, navigate to the module's `build/outputs/managed_device_android_test_additional_output/myDevice` folder to find the recorded screenshots or diffs.

## Update baselines

Because we need to run specific Gradle tasks to execute our tests using the Gradle Managed Device, we cannot use `screenshotRecord` task. 

To generate new baseline there are two options:

1. Apply necessary configuration on the `ScreenshotRule`:

<Tabs groupId="rule">
<TabItem value="scenario" label="ScreenshotScenarioRule">

```kotlin
@get:Rule
var rule = ScreenshotScenarioRule()

@ScreenshotInstrumentation
@Test
fun testMissingBaseline() {
    launchActivity<ClientListActivity>().use { scenario ->
        rule
            .withScenario(scenario)
            .configure { 
                isRecordMode = true
            }
            .assertSame()
    }
}
```

</TabItem>
<TabItem value="rule" label="ScreenshotRule">

```kotlin
@get:Rule
val rule = ScreenshotRule(ClientListActivity::class.java)

@ScreenshotInstrumentation
@Test
fun testMissingBaseline() {
    rule
        .configure { 
            isRecordMode = true
        }
        .assertSame()
}
```

</TabItem>
</Tabs>

2. Enable record mode in your app module's build file:

<Tabs groupId="gradle-dsl">
<TabItem value="kotlin" label="Kotlin DSL">

```kotlin title="app/build.gradle.kts"
testify {
    isRecordMode = true
}
```

</TabItem>
<TabItem value="groovy" label="Groovy">

```groovy title="app/build.gradle"
testify {
    recordMode = true
}
```

</TabItem>
</Tabs>

:::tip

As we cannot use `screenshotPull` task, when test execution is completed, the _Test Storage_ service will copy recorded files from the module's `build/outputs/managed_device_android_test_additional_output/myDevice` into your `androidTest/assets/screenshots/` directory.

:::

## Sample

Please check provided [sample](https://github.com/ndtp/android-testify/tree/main/Samples/Gmd).

---
