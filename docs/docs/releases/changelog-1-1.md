---
sidebar_label: "1.1 and 1.2"
description: "What changed in Testify 1.1 and 1.2, published as com.shopify.testify."
---

# Changelog: 1.1 and 1.2

For newer releases, see the [changelog](changelog.md).

## 1.2.0-alpha01

- Bump Testify core version to 1.2.0-alpha01

### Library

#### Updates

- kotlin upgraded from 1.4.31 to 1.5.31
- androidx.appcompat:appcompat from 1.2.0 to 1.3.1
- androidx.test.espresso from 3.3.0 to 3.4.0
- androidx.test.ext:junit from 1.1.2 to 1.1.3
- androidx.test:rules and androidx.test:runner from 1.3.0 to 1.4.0
- kotlinx-coroutines from 1.4.3 to 1.5.1
- com.google.android.material from 1.3.0 to 1.4.0
- mockito from 3.3.3 to 4.0.0
- mockito-android from 3.3.3 to 4.0.0

### Gradle Plugin

#### Updates

- kotlin upgraded from 1.4.31 to 1.5.31

### Sample

#### Added

- Support for Jetpack Compose 1.0.5
- ComposeActivity
- ComposeActivityScreenshotTest

#### Updates

- compileSdkVersion from 29 to 31
- targetSdkVersion from 29 to 31

---

## 1.1.0

Library and plugin released without additional changes.

## 1.1.0-rc01

### Library

#### Bug fixes

- https://github.com/Shopify/android-testify/issues/228
  , https://github.com/Shopify/android-testify/issues/215
  Account for uneven processing chunk sizes. As Testify processes, it divides the images into chunks
  for faster, parallel processing.
  A bug in the original code assumed that each processing chunk would be equally sized. This caused
  an out-of-bounds exception in any case where the number of pixels in the image could not be evenly
  divided.

- https://github.com/Shopify/android-testify/issues/216
  You can now use `ScreenshotRule.setExactness()` in conjunction
  with `ScreenshotRule.defineExclusionRects()`. You can now define both an exclusion area and an
  exactness threshold.

#### Added

- Method `ScreenshotRule.getExactness():Float?` added.

#### Changes

- Method `ScreenshotRule.setExactness(exactness: Float?): ScreenshotRule<T>` now accepts a nullable
  value.
- `TestifyFeatures.GenerateDiffs` now visualizes exclusion regions and the exactness tolerance.
  When enabled, GenerateDiffs will write a companion image for your screenshot test which can help
  you more easily
  identify which areas of your test have triggered the screenshot failure.
  Diff files are only generated for failing tests.
  The generated file will be created in the same directory as your baseline images. Diff files can
  be pulled from
  the device using `:screenshotPull`.

    - Black pixels are identical between the baseline and test image
    - Grey pixels have been excluded from the comparison
    - Yellow pixels are different, but within the Exactness threshold
    - Red pixels are different
- Method `DeviceIdentifier.getDeviceDimensions(context: Context): Pair<Int, Int>` is now public.

---

## 1.1.0-beta3

### Library

### Gradle Plugin

#### Bug fixes

- Several internal changes to support Gradle 7.
- Fix https://github.com/Shopify/android-testify/issues/225
  Apply annotations to task properties for up-to-date checks. Adds missing annotations on public
  properties in Tasks to assist with up-to-date checks. Missing annotations are now errors in Gradle
  7.0+.
- Fix https://github.com/Shopify/android-testify/issues/234
  Using the Testify plugin with AGP 7+ would generate the error "Cannot query the value of
  property 'applicationId' because configuration of project ':app' has not completed yet". Fixed by
  catching the error and providing a sensible default. In the case where the test packaged ID is
  incorrectly inferred, the user can specify `testify { testPackageId "my.custom.package.test" }` in
  their build.gradle to override the inferred value.

### Library

#### Changes

- Renamed the `rootViewId` setter on `ScreenshotTestRule` for better Java interoperability. It has
  been renamed to `setRootViewIdResource`.

---

## 1.1.0-beta2

### Library

#### Bug fixes

- Fix "ParallelPixelProcessor.kt:90 - java.lang.IndexOutOfBoundsException: index=315250 out of
  bounds (limit=315250)"
  https://github.com/Shopify/android-testify/issues/215

#### Updates

- AGP from 4.2.0-beta6 to 4.2.0

### Sample

#### Changes

- Remove kotlin-android-extensions from Sample and replace with viewBinding

## 1.1.0-beta1

### Library

#### Changes

- Optional constructor argument enableReporter added to ScreenshotRule. Allows you to specify
  whether to run the reporter for this test rule.
- TestifyFeatures now support multiple named strings.
- PixelCopyCapture can be enabled using either "testify-experimental-capture" or "
  testify-pixelcopy-capture" in the AndroidManifest
- FuzzyCompare (setExactness) is now multi-threaded and significantly faster.
- ScreenshotRule constructor argument activityClass is now `protected`
- ScreenshotRule constructor argument rootViewId is now `protected`
- ScreenshotRule constructor argument launchActivity is now `protected`
- ScreenshotRule.testNameComponents is now `public`
- ScreenshotRule.fullyQualifiedTestPath is now `public`
- ScreenshotRule.getRootView is now `public`
- ScreenshotRule.instrumentationPrintln is now `public`
- ScreenshotRule.isRecordMode is now `public`
- ScreenshotRule.getModuleName is now `public`
- ScreenshotRule.beforeActivityLaunched() is now annotated with `@CallSuper`
- ScreenshotRule.afterActivityLaunched() is now annotated with `@CallSuper`

#### Added

- Added `TestifyFeatures.GenerateDiffs`. When enabled, will output a `.diff.png` alongside existing
  baseline images. These images are high-contrast images where each difference, regardless of how
  minor, are indicated in red against a black background. See the `generateDiffs` test
  in `ScreenshotRuleExampleTests` for an example. Diff images will be pulled from the device when
  running `screenshotPull`.
- ScreenshotRule now supports the generation of YAML test reports.
- Added `Reporter` feature flag to TestifyFeatures. Allows you to enable test reporting.
- Added method `ScreenshotRule.beforeAssertSame()`. This method is invoked immediately before
  assertSame and before the activity is launched.
- Added method `ScreenshotRule.beforeInitializeView(activity: Activity)`. This method is invoked
  prior to any view modifications and prior to layout inflation.
- Added method `ScreenshotRule.afterInitializeView(activity: Activity)`. This method is invoked
  after layout inflation and all view modifications have been applied.
- Added method `ScreenshotRule.beforeScreenshot(activity: Activity)`. This method is invoked
  immediately before the screenshot is taken.
- Added method `ScreenshotRule.afterScreenshot(activity: Activity, currentBitmap: Bitmap?)`. This
  method is invoked immediately after the screenshot has been taken.
- Added method `ScreenshotRule.applyViewModifications(parentView: ViewGroup)`. This method is called
  on the parent view to make runtime modifications to the view properties or layout.

#### Updates:

- Compile and Target SDK from 29 to 30
- AGP from 4.1.0 to 4.2.0-beta6
- Gradle from 6.5 to 6.7.1
- Kotlin from 1.3.72 to 1.4.31
- AppCompat from 1.1.0 to 1.2.0
- Espresso from 3.2.0 to 3.3.0
- JUnit from 1.1.1 to 1.1.2
- Test Rules from 1.2.0 to 1.3.0
- Test Runner from 1.1.1 to 1.3.0

### Gradle Plugin

#### Added

- Added task `reportShow` to print the test result report to the console.
- Added task `reportPull` to copy the report file from the device and wait for it to be committed to
  disk.

### Sample

#### Updates:

- Material from 1.1.0 to 1.3.0
- MockitoKotlin from 2.1.0 to 2.2.0

---
