---
keywords: [settings, configuration, reference, configure, testify block, gradle properties, instrumentation arguments, testInstrumentationRunnerArguments, manifest, meta-data, annotations, testClass, testName]
sidebar_label: "Settings"
description: "Every Testify setting: in the test, in the build file, on the command line, and as runner arguments."
---

# Settings reference

You can configure Testify in four places:

| Where | Scope | Examples |
|---|---|---|
| [In the test](#in-the-test) | One test or test class | `configure { exactness = 0.95f }`, `@ScreenshotInstrumentation` |
| [In the build file](#in-the-build-file) | Every test in a module | `testify { useSdCard = true }` |
| [On the command line](#on-the-command-line) | One run of a Gradle task | `-PtestClass=…`, `-Pverbose=true` |
| [As test runner arguments or manifest tags](#test-runner-arguments-and-manifest-tags) | Runs that don't go through the Testify Gradle tasks | `-e isRecordMode true`, `testify-generate-diffs` |

This page lists every setting in each place. For more on the Gradle tasks themselves, see [Gradle tasks reference](gradle-tasks.md).

## In the test

### `configure { }`

Every Testify rule has a `configure { }` block for per-test settings. You can also pass a `TestifyConfiguration` to the rule's constructor to apply the same settings to every test in the class.

| Setting | Default | Description |
|---|---|---|
| `exactness` | Not set | Tolerance for color differences, from `0.0` to `1.0`. When not set, pixels must match exactly. `0.0` turns the comparison off. See [Set a matching tolerance](../guides/comparison/tolerance.md). The Compose rules default to `0.9`. |
| `defineExclusionRects { rootView, exclusionRects -> }` | None | Regions of the screenshot to ignore in the comparison. See [Exclude regions from the comparison](../guides/comparison/exclude-regions.md). |
| `compareMethod` | Not set | A function that replaces the built-in comparison. See [Write a custom comparison](../guides/comparison/custom-compare.md). |
| `captureMethod` | `::createBitmapFromDrawingCache` for Views, `::pixelCopyCapture` for Compose | How the screenshot is captured. See [Choose a capture method](../guides/comparison/capture-method.md). |
| `isRecordMode` | `false` | Record a new baseline instead of failing. See [Record a baseline](../get-started/record-a-baseline.md). |
| `locale` | Not set | Render the test in a different locale. See [Change the locale](../guides/device-configuration/locale.md). |
| `fontScale` | Not set | Render the test at a different font scale. See [Change the font scale](../guides/device-configuration/font-scale.md). |
| `orientation` | Not set | `ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE` or `SCREEN_ORIENTATION_PORTRAIT`. See [Change the screen orientation](../guides/device-configuration/orientation.md). |
| `focusTargetId` | `View.NO_ID` | The ID of a view to give keyboard focus to before capture. See [Set the keyboard focus](../guides/writing-tests/keyboard-focus.md). |
| `hideSoftKeyboard` | `true` | Close the soft keyboard before capture. |
| `hideCursor` | `true` | Hide the text cursor in editable fields. |
| `hidePasswords` | `true` | Mask password fields. |
| `hideScrollbars` | `true` | Hide scrollbars. |
| `hideTextSuggestions` | `true` | Turn off text suggestion underlines. |
| `useSoftwareRenderer` | `false` | Render views in software instead of on the GPU. See [Force software rendering](../guides/comparison/software-rendering.md). |
| `pauseForInspection` | `false` | Pause for 60 seconds after capture, so you can inspect the screen with the Layout Inspector. See [Debug with the Layout Inspector](../troubleshooting/layout-inspector.md). |

`locale` and `fontScale` can't be set in `configure { }` on a `ScreenshotScenarioRule`. Call `overrideResourceConfiguration<YourActivity>(locale = …, fontScale = …)` before launching the activity instead.

### Annotations

All four are in the `dev.testify.annotation` package.

| Annotation | Applies to | Description |
|---|---|---|
| `@ScreenshotInstrumentation` | Test method or class | Marks a screenshot test. The Gradle plugin only runs tests with this annotation. See [Write a test](../get-started/write-a-test.md). |
| `@BitmapComparisonExactness(exactness = 0.95f)` | Test method | Sets `exactness` for the test, unless `exactness` is also set in `configure { }`. See [Set a matching tolerance](../guides/comparison/tolerance.md). |
| `@TestifyLayout(layoutId = R.layout.…)` or `@TestifyLayout(layoutResName = "…")` | Test method | A layout to inflate into the test harness activity. See [Set the layout resource in code](../guides/writing-tests/layout-resource.md). |
| `@IgnoreScreenshot(ignoreAlways = true)` or `@IgnoreScreenshot(orientationToIgnore = …)` | Test method | Skip the test, always or only in the given orientation. JUnit reports it as skipped. See [Change the screen orientation](../guides/device-configuration/orientation.md). |

## In the build file

Settings in the `testify { }` block apply to every test in the module.

| Setting | Default | Description |
|---|---|---|
| `applicationPackageId` | Inferred from `applicationId`, or from the `targetProjectPath` application in a [test-only module](../guides/project-setup/library-projects.md#test-only-modules) | The application ID of the APK under test. |
| `testPackageId` | Inferred, `applicationPackageId` + `.test`, or the namespace in a test-only module | The application ID of the test APK. |
| `installTask` | Inferred, usually `installDebug` | The task name that installs the APK under test. In a test-only module, this installs the module's own test APK, and Testify also installs the app under test with the `targetProjectPath` project's install task. |
| `installAndroidTestTask` | Inferred, usually `installDebugAndroidTest`. None in a test-only module | The task name that installs the test APK. |
| `testRunner` | Your `testInstrumentationRunner` | The instrumentation runner class. |
| `moduleName` | The module's Gradle path, such as `feature:login` | The module name used in suggested commands. |
| `outputFileNameFormat` | `c_n`, such as `MainActivityTest_default` | The file name for each screenshot, without `.png`. See [Screenshot file names](#screenshot-file-names). |
| `baselineSourceDir` | Your `androidTest` assets directory, or your `main` assets directory in a test-only module | Where baselines are stored in your project. |
| `useSdCard` | `false` | Write screenshots to the device's SD card. See [Choose where screenshots are stored](../guides/ci-and-devices/screenshot-storage.md#2-sd-card). |
| `useTestStorage` | `false` | Copy screenshots into AndroidX Test Storage. See [Use Gradle Managed Devices](../guides/ci-and-devices/gmd.md). |
| `isRecordMode` | `false` | Record new baselines for every test in the module. The Groovy DSL spells it `recordMode`. |
| `screenshotAnnotation` | `dev.testify.annotation.ScreenshotInstrumentation` | The annotation that marks screenshot tests. |
| `parallelThreads` | `0` (one thread per CPU core) | Threads used for pixel-by-pixel comparison. Values above 4 are capped at 4. |
| `autoImplementLibrary` | `true` | Add the `dev.testify:testify` library to `androidTestImplementation` automatically, or to `implementation` in a test-only module. |
| `pullWaitTime` | `0` | Milliseconds to wait after pulling files from the device. |
| `rootDestinationDirectory` | Set automatically | The directory on the device that `screenshotPull` and `screenshotClear` read from. |

### Screenshot file names

`outputFileNameFormat` names each screenshot, and its baseline, from these letters. Any other character is copied as is.

| Letter | Replaced with |
|---|---|
| `c` | The test class's simple name |
| `n` | The test method's name |
| `a` | The Android API level |
| `w`, `h` | The screen width and height in pixels |
| `d` | The screen density |
| `l` | The locale |

For example, `n` names a test's screenshot after its method alone, such as `default.png`. Make sure the format still gives each test in the module a different name.

Changing the format renames every screenshot, so re-record your baselines after you change it. The plugin passes the format to the tests as the `outputFileNameFormat` [instrumentation argument](#instrumentation-arguments). Tests run from Android Studio don't get it, and use `c_n`, unless you also set it in `testInstrumentationRunnerArguments`.

Two things still use `c_n` whatever the format:

- **The Android Studio plugin.** Its Go To Baseline Image, Reveal and Delete commands look for `Class_method.png`, so they don't find baselines named by a custom format.
- **The Accessibility extension.** Its JSON baselines are always named `Class_method.json`.

To see the values the plugin will use, including inferred ones, run `./gradlew app:testifySettings`.

## On the command line

### Gradle project properties

Pass these to any Testify Gradle task with `-P`.

| Property | Description |
|---|---|
| `testClass` | Run only this test class. Use the fully qualified class name. |
| `testName` | Run only this test method. Use together with `testClass`. |
| `shardCount` | Split the tests into this many shards and run one of them. Use together with `shardIndex`. Applies to `screenshotTest` and `screenshotRecord`. See [Splitting tests into shards](../guides/ci-and-devices/continuous-integration.md#splitting-tests-into-shards). |
| `shardIndex` | The shard to run, from `0` to `shardCount` minus one. Use together with `shardCount`. |
| `device` | The index of the device to use when more than one is connected. Run `./gradlew testifyDevices` to list them. |
| `user` | The Android user ID to run tests as, for multi-user devices. See [Run tests on multi-user devices](../guides/project-setup/multi-user.md). |
| `verbose` | Set to `true` to print the `adb` commands Testify runs. |
| `reportFileName` | The file name to use when copying the test report from the device. |
| `reportPath` | The local directory to copy the test report to. |

`-PshardCount` and `-PshardIndex` fail with a `ClassCastException` in Testify 6.0.0 and earlier. With those versions, pass `numShards` and `shardIndex` as [instrumentation arguments](../guides/ci-and-devices/continuous-integration.md#splitting-tests-into-shards) instead.

For example, to record the baseline for a single test:

```shell-session
$ ./gradlew app:screenshotRecord -PtestClass=com.example.MainActivityScreenshotTest -PtestName=default
```

### Environment variables

| Variable | Description |
|---|---|
| `TESTIFY_USE_SDCARD` | When `true`, `screenshotTest` tells the tests to write to the SD card. `screenshotPull` and `screenshotClear` don't read it, so prefer setting `useSdCard` in the build file. |
| `TESTIFY_OUTPUT_FORMAT` | Overrides `outputFileNameFormat` for `screenshotTest` and `screenshotRecord`. |

## Test runner arguments and manifest tags

These settings apply when your tests run without the Testify Gradle tasks: from Android Studio, with `adb shell am instrument`, on Firebase Test Lab, or through another CI tool.

### Instrumentation arguments

Pass these with `adb shell am instrument -e <name> <value>`, or set them in `defaultConfig.testInstrumentationRunnerArguments`.

| Argument | Description |
|---|---|
| `isRecordMode` | When `true`, record new baselines instead of failing. |
| `useSdCard` | When `true`, write screenshots to the SD card. |
| `useTestStorage` | When `true`, copy screenshots into AndroidX Test Storage. |
| `moduleName` | The module name used in the commands suggested by error messages. |
| `outputFileNameFormat` | The [screenshot file name format](#screenshot-file-names). Set it in `testInstrumentationRunnerArguments` to name screenshots the same way in Android Studio as with the Gradle tasks. |
| `annotation` | The screenshot annotation. The Gradle plugin sets this, and Testify then requires every test it runs to have that annotation. |

To run a single class or method outside Gradle, use the standard `class` argument of `AndroidJUnitRunner`, for example `-e class com.example.MainActivityScreenshotTest#default`.

### Manifest tags

Some features are switched on with a `<meta-data>` tag in a manifest:

```xml
<application>
    <meta-data
        android:name="testify-generate-diffs"
        android:value="true" />
</application>
```

| Tag | Description |
|---|---|
| `testify-generate-diffs` | Write a diff image for each failing test. See [Review a failure](../get-started/review-a-failure.md). |
| `testify-reporter` | Write a YAML test report. |
| `testify-pixelcopy-capture` | Deprecated. Use `captureMethod = ::pixelCopyCapture` instead. |
| `testify-canvas-capture` | Deprecated. Use `captureMethod = ::canvasCapture` instead. |

You can also turn the same features on from a test with `TestifyFeatures`, for example `TestifyFeatures.GenerateDiffs.setEnabled(true)`.

The Testify library's own manifest also contains `dev.testify.*` tags, such as `dev.testify.recordMode`. Their values come from the `testify { }` block, so change the build file setting rather than overriding those tags.
