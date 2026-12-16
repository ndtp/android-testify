---
sidebar_label: "2.0.0 betas and alphas"
description: "What changed in the Testify 2.0.0 alpha and beta builds."
---

# Changelog: 2.0.0 betas and alphas

For newer releases, see the [changelog](changelog.md).

## 2.0.0-beta04

### Library

#### Changed

- `ScreenshotRule.getRootView()` is now an extension function `fun Activity.findRootView(@IdRes rootViewId: Int): ViewGroup`
- `ScreenshotRule.setCaptureMethod()` is deprecated. Use `var captureMethod: CaptureMethod?` on `TestifyConfiguration` to set the capture method.
- `ScreenshotRule.setCompareMethod()` is deprecated. Use `var compareMethod: CompareMethod?` on `TestifyConfiguration` to set the compare method.
- `ScreenshotRule.compareBitmaps()` is now a top-level function.
- `ScreenshotRule.takeScreenshot()` is now a top-level function.

#### Fixed

- [#163](https://github.com/ndtp/android-testify/issues/163): Do not throw UnexpectedDeviceException if an expected baseline exists

#### Added

- Added initial support of Gradle managed devices

## 2.0.0-beta03

### All Projects

#### Updates

- Android Gradle Plugin to 7.4.1
- Android Material `material` to 1.9.0
- AndroidX `activity-compose` to 1.7.1
- AndroidX `appcompat` to 1.6.1
- AndroidX `core` to 1.10.0
- AndroidX `lifecycle-runtime-ktx` to 2.6.1
- AndroidX Test `espresso-accessibility`, `espresso-core`, `espresso-contrib` to 3.5.1
- AndroidX Test `junit` to 1.1.5
- AndroidX Test `monitor` to 1.6.1
- AndroidX Test `rules` to 1.5.0
- AndroidX Test `runner` to 1.5.2
- Compile SDK to 33
- Dokka to 1.8.10
- Jetpack Compose `compose.ui`, `core`, `material` to 1.4.3
- Jetpack Compose Compile to 1.4.7
- Kotlin to 1.8.21
- `com.android.application` to 7.4.2
- `com.android.library` to 7.4.2

### Library

#### Changed

- Internal file management is now abstracted through the new `Destination` interface.
  This interface allows for extensibility and customization of the file handling. It is backwards
  compatible with
  the existing SDCard and app data/data directory options.

#### Bug fixes

- Fix https://github.com/ndtp/android-testify/issues/81: `reportShow` and `reportPull` now support
  Gradle 7+.
- Exceptions now correctly report the gradle module name of the source of the error.

#### Added

- Reporter now supports skipped or ignored tests.
- Added `enableReporter` parameter to `ComposableScreenshotRule` constructor

### Sample

- FlixSample now using Espresso IdlingResource to eliminate screenshot test race condition.

#### Changed

- `Sample` has been renamed to `LegacySample` and moved to the `Samples/Legacy` directory.

### Gradle Plugin

#### Added

- Add multi-user support to the Gradle Plugin.
- Use `-Puser=<number>` to override the default user.
- Added unit tests to the `:Plugin` project.

### Compose Extension

- Fixed #120 - can set a custom capture method when using ComposableScreenshotRule

---

## 2.0.0-beta01

### Library

#### Added

- `@IgnoreScreenshot` annotation added
    - An annotation used to ignore screenshots tests. Test will be reported as Skipped.
    - Should be used as a more versatile replacement for the `orientationToIgnore` argument
      on `@ScreenshotInstrumentation`
- `ScreenshotRule.assertSame()` will now throw an `UnexpectedDeviceException` if a baseline exists
  with a different device description than that of the currently running device.
  This can be helpful to catch cases where you may be running a test against the wrong emulator. You
  can add add `-Pdevice=N` to any Testify Gradle command to target a specific device.

#### Removed

- `orientationToIgnore` argument on `@ScreenshotInstrumentation` has been removed
    - Use `@IgnoreScreenshot` instead

#### Changed

- Library tests now use mockk.
- Class `DeviceIdentifier.DeviceStringFormatter` has been migrated to a top-level
  class, `DeviceStringFormatter`
- `DeviceIdentifier.getDeviceDimensions` has been replaced
  by `fun getDeviceDimensions(context: Context): Pair<Int, Int>`
- `DeviceIdentifier.getDescription` has been replaced
  by `fun getDeviceDescription(context: Context): String`
- `DeviceIdentifier.formatDeviceString` has been replaced
  by `fun formatDeviceString(formatter: DeviceStringFormatter, format: String): String`
- `OutputFileUtility.doesOutputFileExist` has been replaced
  by `fun doesOutputFileExist(context: Context, filename: String): Boolean`
- `OutputFileUtility.getFileRelativeToRoot` has been replaced
  by `fun getFileRelativeToRoot(subpath: String, fileName: String, extension: String): String`
- `OutputFileUtility.getOutputDirectoryPath` has been replaced
  by `fun getOutputDirectoryPath(context: Context): File`
- `OutputFileUtility.getOutputFilePath` has been replaced
  by `fun getOutputFilePath(context: Context, fileName: String, extension: String = PNG_EXTENSION): String`
- `OutputFileUtility.getPathRelativeToRoot` has been replaced
  by `fun getPathRelativeToRoot(subpath: String): String`
- `OutputFileUtility.useSdCard` has been replaced by `fun useSdCard(arguments: Bundle): Boolean`
- `ScreenshotUtility.assureScreenshotDirectory` has been replaced
  by `fun assureScreenshotDirectory(context: Context): Boolean`
- `ScreenshotUtility.createBitmapFromActivity` has been replaced
  by `fun createBitmapFromActivity(activity: Activity, fileName: String, captureMethod: CaptureMethod, screenshotView: View? = activity.window.decorView): Bitmap?`
- `ScreenshotUtility.loadBaselineBitmapForComparison` has been replaced
  by `fun loadBaselineBitmapForComparison(context: Context, testName: String): Bitmap?`
- `ScreenshotUtility.loadBitmapFromAsset` has been replaced
  by `fun loadBitmapFromAsset(context: Context, filePath: String): Bitmap?`
- `ScreenshotUtility.loadBitmapFromFile` has been replaced
  by `fun loadBitmapFromFile(outputPath: String, preferredBitmapOptions: BitmapFactory.Options): Bitmap?`
- `ScreenshotUtility.preferredBitmapOptions` has been replaced
  by `val preferredBitmapOptions: BitmapFactory.Options`
- `ScreenshotUtility.saveBitmapToFile` has been replaced
  by `fun saveBitmapToFile(context: Context, bitmap: Bitmap?, outputFilePath: String): Boolean`

### Plugin

#### Changed

- Added `screenshotAnnotation` setting to the Testify gradle extension, allowing customization of
  the instrumentation annotation used to identify screenshot tests. This makes the
  @ScreenshotInstrumentation annotation optional.

#### Removed

- Removed `verifyImageMagick` and `removeDiffImages` tasks

### All Projects

#### Updates

- kotlin to 1.7.21
- kotlin-gradle-plugin to 1.7.21
- kotlinx-coroutines-android to 1.6.4
- kotlin-stdlib-jdk8 to 1.7.21
- Android Gradle Plugin to 7.3.1
- Gradle wrapper to 7.4
- androidx.compose.ui to 1.4.0-alpha02
- androidx.compose.material to 1.4.0-alpha02
- androidx.compose.compiler to 1.4.0-alpha02

### Sample

#### Updates

- Upgrade Sample target & compile SDK to 33

### Fullscreen Extension Library

Capture the entire device screen, including system UI, dialogs and menus.

### Accessibility Checks Extension Library

Combine visual regression testing with accessibility checks to further improve the quality and
expand the reach of your application.

---

## 2.0.0-alpha02

### Compose Extension Library

#### Changed

- `ComposableScreenshotRule` now has an additional constructor argument, `composeTestRule`. This
  provides you with a default instance of `ComposeTestRule` or allows you to provide your own
  instance. With this `composeTestRule` instance, you can now use the `ComposeTestRule` semantics to
  interact with the UI hierarchy prior to taking screenshots.

  ```kotlin
    @get:Rule
    val rule = ComposableScreenshotRule(composeTestRule = createAndroidComposeRule(ComposableTestActivity::class.java))
    @ScreenshotInstrumentation
    @Test
    fun default() {
        rule
            .setCompose {
                var text by remember { mutableStateOf("") }
                TextField(
                    value = text,
                    onValueChange = { text = it },
                    modifier = Modifier.testTag("field")
                )
            }
            .setComposeActions { composeTestRule ->
                composeTestRule.onNodeWithTag("field").performTextInput("testify")
            }
            .assertSame()
    }
  ```

#### Added

- `ComposableTestActivity` now supports resource wrapping. This means that Testify can configure the
  font scale and locale for tests. Compose screenshot tests will now respect the `locale`
  and `fontScale` configuration parameters. Usage:
  ```kotlin
  rule
      .setCompose {
          Text("Example")
      }
      .setLocale(Locale.FRANCE)
      .setFontScale(2.0f)
  ```

### Fullscreen Extension Library

Capture the entire device screen, including system UI, dialogs and menus.

### Accessibility Checks Extension Library

Combine visual regression testing with accessibility checks to further improve the quality and
expand the reach of your application.

---

## 2.0.0-alpha01

:warning: Major breaking changes.

This version is provided as an easier migration path to the Testify 2.0 libraries.
2.0.0-alpha01 is functionally identical to 1.2.0-alpha01 but all classes have been updated to use
the new `dev.testify` namespace.

If you update all of your code to reference `dev.testify` instead of `com.shopify.testify` you will
be better positioned to adopt the new Testify 2.0 API.

Please the the [Migration Guide](https://ndtp.github.io/android-testify/docs/migration)

---
