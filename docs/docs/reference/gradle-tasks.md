---
sidebar_label: "Gradle tasks"
description: "Every task the Testify Gradle plugin adds, what it does and how to run it."
---
# Gradle tasks reference

This page lists every task the Testify Gradle Plugin adds to your app module, with real output from the Flix sample. Use these tasks to run, record and manage screenshot tests, and to prepare the device they run on. For step-by-step tasks, see the [Guides](/docs/category/guides).

## Configuration

Applying the Testify Gradle Plugin to your projects automatically configures and includes the Testify Screenshot Library as an `androidTest` dependency on your project, or as an `implementation` dependency in a [test-only module](../guides/project-setup/library-projects.md#test-only-modules). The Testify Library and the Gradle Plugin are both configurable via the `testify {}` closure in your `build.gradle` file.

### Gradle extension

The `testify { }` block accepts the settings listed in [Settings reference: In the build file](settings.md#in-the-build-file). To see the values the plugin will use, including the inferred ones, run the [`testifySettings`](#testifysettings) task.

### Command-line properties

Set Gradle project properties with `-P` to target a test class, a test method, a shard, a device or a user. See [Settings reference: On the command line](settings.md#on-the-command-line) for the full list.

```shell-session
$ ./gradlew app:screenshotTest -PtestClass=com.example.MainActivityScreenshotTest -PtestName=default
```

## Core Tasks

### screenshotTest

Run all the screenshot tests in your app and fail if any differences from the baseline are detected.

Before the tests run, it prepares the device with [`deviceLocale`](#devicelocale), [`deviceTimeZone`](#devicetimezone), [`disableSoftKeyboard`](#disablesoftkeyboard), [`disableStylusInput`](#disablestylusinput) and [`hidePasswords`](#hidepasswords), and installs the app and test APKs. The output below shows only the task itself.

```shell-session
$ ./gradlew FlixSample:screenshotTest

> Task :FlixSample:screenshotTest

------------------------------------------------------------
Run the Testify screenshot tests
------------------------------------------------------------


dev.testify.samples.flix.ComposableScreenshotTest:.
dev.testify.samples.flix.ui.common.composables.CastMemberScreenshotTest:.
dev.testify.samples.flix.ui.common.composables.CreditStripScreenshotTest:...
dev.testify.samples.flix.ui.common.composables.GenreStripScreenshotTest:..
dev.testify.samples.flix.ui.common.composables.MetaDataScreenshotTest:....
dev.testify.samples.flix.ui.common.composables.MoviePosterScreenshotTest:..
dev.testify.samples.flix.ui.common.composables.OverviewTextScreenshotTest:..
dev.testify.samples.flix.ui.common.composables.PrimaryTitleScreenshotTest:..
dev.testify.samples.flix.ui.common.composables.SecondaryTitleScreenshotTest:..
dev.testify.samples.flix.ui.homescreen.HomeScreenTest:..
dev.testify.samples.flix.ui.moviedetails.MovieDetailsScreenshotTest:.

Time: 6.765

OK (22 tests)

BUILD SUCCESSFUL in 11s
```

### screenshotRecord

Run all the screenshot tests in your app and update the local baseline.

It runs [`screenshotClear`](#screenshotclear), prepares the device as `screenshotTest` does, runs the tests in record mode, and then runs [`screenshotPull`](#screenshotpull) to copy the new baselines into your project. Its output is the output of those tasks.

```shell-session
$ ./gradlew FlixSample:screenshotRecord
```

### screenshotPull

Copy images from the remote directory on your emulator to your local `androidTest/assets` directory.

```shell-session
$ ./gradlew FlixSample:screenshotPull

> Task :FlixSample:screenshotPull

------------------------------------------------------------
Pull screenshots from the device and wait for all files to be committed to disk
------------------------------------------------------------

  Pulling screenshots:

  Source               = ./app_images/screenshots
  Destination          = src/androidTest/assets/

    Copying InstrumentedTestModuleExampleTest_default...

  Ready
```

### screenshotClear

Clear any baseline images that may be remaining on your emulator.

```shell-session
$ ./gradlew FlixSample:screenshotClear

> Task :FlixSample:screenshotClear

------------------------------------------------------------
Remove any existing screenshot test images from the device
------------------------------------------------------------

  1 images to be deleted:
    x InstrumentedTestModuleExampleTest_default
```

## Report Tasks

### reportPull

Pull the report file from the device and wait for it to be committed to disk.
You can customize the destination path and file name for the report file by providing the `reportFileName` or `reportPath` parameters to the Gradle command.

- `reportFileName` :  Override the default file name used locally when copying the file.
- `reportPath` : Override the default path to copy the report file to.

Example:

```shell-session
./gradlew FlixSample:reportPull -PreportPath="/user/testify/" -PreportFileName="my-report.yml"
```

### reportShow

Print the test result report to the console.

```shell-session
$ ./gradlew FlixSample:reportShow

> Task :FlixSample:reportShow

------------------------------------------------------------
Print the test result report to the console
------------------------------------------------------------

---
- session: 06583e71-665
- date: 2021-03-19@20:37:32
- failed: 0
- passed: 1
- skipped: 0
- total: 1
- tests:
    - test:
        name: withFocusOnBackground
        class: ClientListActivityScreenshotTest
        package: dev.testify.sample.clients.index
        baseline_image: assets/screenshots/29-1080x2220@440dp-en_US/ClientListActivityScreenshotTest_withFocusOnBackground.png
        test_image: /data/user/0/dev.testify.sample/app_images/screenshots/29-1080x2220@440dp-en_US/ClientListActivityScreenshotTest_withFocusOnBackground.png
        status: PASS
```

## Utility Tasks


### deviceLocale

Displays the locale currently set on the device

```shell-session
$ ./gradlew FlixSample:deviceLocale

> Task :FlixSample:deviceLocale

------------------------------------------------------------
Displays the device locale.
------------------------------------------------------------

  Current Locale       = en_US
```

### deviceTimeZone

Displays the time zone currently set on the device.

```shell-session
$ ./gradlew FlixSample:deviceTimeZone

> Task :FlixSample:deviceTimeZone

------------------------------------------------------------
Displays the time zone currently set on the device
------------------------------------------------------------

  Time zone            = America/Toronto
```

### disableDemoMode

Takes the device's status bar out of demo mode, so it shows the real time, signal, battery and notifications again. Run it after [`enableDemoMode`](#enabledemomode).

```shell-session
$ ./gradlew FlixSample:disableDemoMode

> Task :FlixSample:disableDemoMode

------------------------------------------------------------
Takes the device's status bar out of demo mode
------------------------------------------------------------

  Success
```

### disableSoftKeyboard

Disables the soft keyboard on the device. The soft keyboard can interfere with your screenshots, so it's good to turn it off.

```shell-session
$ ./gradlew FlixSample:disableSoftKeyboard

> Task :FlixSample:disableSoftKeyboard

------------------------------------------------------------
Disables the soft keyboard on the device
------------------------------------------------------------

  Success
```

### disableStylusInput

Disables stylus input on the device. The stylus input method can disrupt screenshots of text input fields, so it's good to turn it off.

```shell-session
$ ./gradlew FlixSample:disableStylusInput

> Task :FlixSample:disableStylusInput

------------------------------------------------------------
Disables stylus input on the device
------------------------------------------------------------

  Success
```

### enableDemoMode

Puts the device's status bar into [demo mode](https://android.googlesource.com/platform/frameworks/base/+/master/packages/SystemUI/docs/demo_mode.md), so it looks the same on every run: the clock shows 12:00, the Wi-Fi signal and the battery are full, and the mobile signal and notification icons are hidden. The mobile icon is hidden rather than shown at full strength, because newer system images keep showing the live mobile signal in demo mode. Use it when your screenshots include the status bar, for example with the [fullscreen capture method](../extensions/fullscreen/0-overview.md). Turn demo mode off again with [`disableDemoMode`](#disabledemomode).

```shell-session
$ ./gradlew FlixSample:enableDemoMode

> Task :FlixSample:enableDemoMode

------------------------------------------------------------
Puts the device's status bar into demo mode, so it shows the same state every time
------------------------------------------------------------

  Success
```

### hidePasswords

Hides passwords fully on the device.

```shell-session
$ ./gradlew FlixSample:hidePasswords

> Task :FlixSample:hidePasswords

------------------------------------------------------------
Hides passwords fully on the device
------------------------------------------------------------

  Success
```

### testifyDevices

Displays the connected devices.

```shell-session
$ ./gradlew FlixSample:testifyDevices

> Task :FlixSample:testifyDevices

------------------------------------------------------------
Displays Testify devices
------------------------------------------------------------

  Connected devices    = 1
------------------------------------------------------------
  -Pdevice=0           = emulator-5554

  Add -Pdevice=N to any command to target a specific device
```

### testifyKey

Displays the Testify output key for the current device. Testify uses the key as the baseline for the given device.

```shell-session
$ ./gradlew FlixSample:testifyKey

> Task :FlixSample:testifyKey

------------------------------------------------------------
Displays the Testify output key for the current device
------------------------------------------------------------

  Format: {api_version}-{width_in_pixels}x{height_in_pixels}@{dpi}_{locale}
  key                  = 37-1080x2220@440dp-en_US
```

### testifySettings

Testify infers several project properties. You can view these properties with the `testifySettings` command.

```shell-session
$ ./gradlew FlixSample:testifySettings

> Task :FlixSample:testifySettings

------------------------------------------------------------
Displays the Testify gradle extension settings
------------------------------------------------------------

  baselineSourceDir      = src/androidTest/assets
  installAndroidTestTask = installDebugAndroidTest
  installTask            = installDebug
  isRecordMode           = false
  moduleName             = FlixSample
  outputFileNameFormat   = null
  pullWaitTime           = 0
  reportFilePath         = ./app_testify
  screenshotAnnotation   = null
  screenshotDirectory    = ./app_images/screenshots
  targetPackageId        = dev.testify.samples.flix
  testPackageId          = dev.testify.samples.flix.test
  testRunner             = androidx.test.runner.AndroidJUnitRunner
  useSdCard              = false
  useTestStorage         = false
  user                   = 0
```

### testifyVersion

Displays the Testify plugin version

```shell-session
$ ./gradlew FlixSample:testifyVersion

> Task :FlixSample:testifyVersion

------------------------------------------------------------
Displays the Testify plugin version
------------------------------------------------------------

  Vendor               = ndtp
  Title                = Testify
  Version              = 7.0.0
```
