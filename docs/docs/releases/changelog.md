---
sidebar_label: "Changelog"
description: "What changed in each Testify release from 3.0.0 onwards: new features, fixes and breaking changes."
---

# Changelog

## 7.0.0

:::warning[Check your build configuration]

This release requires Android Gradle Plugin 9.x and Kotlin 2.2.10 or newer. The published library is Java 25 bytecode. Your app's Java and Kotlin JVM targets don't need to change, but if your instrumented tests include Java sources, Gradle must compile them with JDK 25. See [Upgrade to Testify 7](upgrade.md#from-6x-to-70).

:::

- Upgrade kotlin to 2.3.21, gradle to 9.5.0 and AGP to 9.3.1
- Upgrade all project files to use Java 25
    - The published library is Java 25 bytecode (class file major version 69). Kotlin test sources
      can use it whatever their JVM target. Java test sources must be compiled with JDK 25, since
      older `javac` versions reject the class files
    - Requires Android Gradle Plugin 9.x
    - Gradle 9.5.0 is required to build; `kotlinOptions`, `lintOptions`, `packagingOptions` and the
      legacy `libraryVariants` API have been migrated to their AGP 9 replacements
    - **Removed** `ScreenshotScenarioRule.assertSame()` with an `ActivityScenario` context parameter
      (JVM name `assertSameContext`). Kotlin 2.3 makes it ambiguous with the no-arg `assertSame()`
      at any call site where an `ActivityScenario` is an implicit receiver, such as inside
      `ActivityScenario.test { }`, so it could no longer be called. Set the scenario explicitly
      instead: `rule.withScenario(scenario).assertSame()`
- Fix `RootViewWithoutFocusException` being intermittently thrown by `Espresso.closeSoftKeyboard()`
    - **Breaking:** `dev.testify.internal.helpers.closeSoftKeyboard()` now requires an `Activity` parameter
- Fix `ClassCastException` when passing `-PshardCount` and `-PshardIndex` to `screenshotTest` or `screenshotRecord`
- Add support for test-only modules. The plugin can now be applied to a `com.android.test` module;
  previously it failed with `Gradle project must contain an 'android' closure`
    - `applicationPackageId` and `testPackageId` are both inferred: the application under test comes
      from `targetProjectPath`, and the test package is the module's own namespace
    - `screenshotTest` and `screenshotRecord` also depend on the target project's install task, so
      the application under test is installed and not merely assumed to be present
    - `baselineSourceDir` defaults to `src/main/assets` for a test module, since a `com.android.test`
      module has no `androidTest` source set — its tests are its `main` sources
    - The Testify library is added as an `implementation` dependency rather than
      `androidTestImplementation` for the same reason
    - See the new `Samples/Flix/FlixTest` module for a worked example
- `screenshotTest` and `screenshotRecord` now fail when `am instrument` did not run the tests at all
  — an uninstalled application under test, for example. Previously the task reported success having
  run nothing
    - The check is that the output carries a JUnit summary, `OK (n tests)` or `FAILURES!!!`. A run
      that executed always produces one, so this does not depend on recognising the ways
      instrumentation can fail to start
    - A recording run still never fails because a screenshot differs, but it does now fail if
      nothing ran
    - The plugin also reads the instrumentation's standard error, which it previously discarded
- Fix `screenshotTest` and `screenshotRecord` silently skipping the APK install for a module whose
  `moduleName` is not its full Gradle path — a nested module such as `:feature:login`, or any module
  in an included build. The install tasks are now resolved within their own project rather than by
  rebuilding a path from `moduleName`, so they are found whatever `moduleName` is set to
    - An `installTask` or `installAndroidTestTask` that you set yourself and that names a
      non-existent task now fails `screenshotTest` and `screenshotRecord` with a message naming the
      setting, rather than being ignored. The failure is reported when the task runs, so the rest of
      the build still configures
- `moduleName` now defaults to the module's full Gradle path, such as `feature:login`, rather than
  its name alone. The Gradle commands that failure messages suggest, such as
  `./gradlew feature:login:screenshotPull`, now work for nested modules and modules in an included
  build without setting `moduleName`
    - A module that is the root project now gets an empty `moduleName`, so its suggested commands
      read `./gradlew :screenshotPull`. Previously they named the root project, which Gradle can't
      resolve as a project path
- Record mode no longer compares against the baseline. The baseline is not loaded, and every test
  writes its capture, so `screenshotRecord` refreshes every baseline it covers
    - Previously a capture that differed from the baseline but fell inside the `exactness` tolerance
      was treated as a match and discarded, so the baseline could never be refreshed
    - `exactness`, exclusion rects and a custom `compareMethod` no longer apply while recording. A
      test whose rendering varies between runs shows as modified after every recording run, including
      variation inside an excluded region, such as the status bar clock in a test that calls
      `excludeSystemUi()`. Narrow a run with `-PtestClass` / `-PtestName`
    - `screenshotPull` after a recording run now returns every image the run covered
    - `GenerateDiffs` no longer produces diffs during a recording run, since there is no comparison
- An `exactness` of `0.0` now skips the comparison. The baseline is not loaded and the test passes,
  logging "Skipping comparison" instead
    - Tests at `exactness = 0.0` no longer fail when the captured image changes size, when no device
      has a recorded baseline, or when a pixel's color changes by a Delta E above 100 (for example,
      black to white)
    - `exactness = 0.0` takes precedence over a custom `compareMethod`, which is not called
    - `assertExpectedDevice` still runs first, so a test whose baseline exists only for another
      device still fails with `UnexpectedDeviceException`
- Fix the `./gradlew app::screenshotPull` double colon in failure messages. `getModuleName()` appended
  a `:` to the name read from the `moduleName` instrumentation argument, while every message that
  consumes it adds its own separator. Runs started from Android Studio were unaffected, because the
  manifest-placeholder fallback never appended one — so the same failure printed a different command
  depending on how the test was launched
- **Removed** the `useLocale` Gradle project property. It was declared but never read, and was typed
  `Boolean`, so `-PuseLocale=en_CA` evaluated to `false` and could never have worked. Set the locale
  per test with `TestifyConfiguration.locale` instead
- Fix `baseline_image` in `report.yml` naming a file that does not exist. The path was built from the
  test method name alone, while baselines are stored as `<Class>_<method>.png` — the same entry's
  `test_image` already used the correct name
- Fix duplicate `baseline_image` / `test_image` keys in `report.yml` when a test calls `assertSame()`
  more than once, which produced invalid YAML

---

## 6.0.0

- [#269](https://github.com/ndtp/android-testify/pull/269) `dev.testify.internal.extensions.cyan` moved to `dev.testify.extensions.cyan`
- [#269](https://github.com/ndtp/android-testify/pull/269) Java interop for `findAnnotation` method is now available from `AnnotationExtensionsKtx` 
- [#269](https://github.com/ndtp/android-testify/pull/269) Java interop for `instrumentationPrintln` method is now available from `InstrumentationRegistryExtensionsKt`
- [#269](https://github.com/ndtp/android-testify/pull/269) Java interop for `getModuleName` method is now available from `InstrumentationRegistryExtensionsKt`
- [#269](https://github.com/ndtp/android-testify/pull/269) `fun Context.updateLocale(locale: Locale?): Context` is now public
- [#269](https://github.com/ndtp/android-testify/pull/269) `fun getMetaDataBundle(context: Context): Bundle?` is now public

---

## 5.0.2

*   [#300](https://github.com/ndtp/android-testify/pull/300) Declare AGP as compileOnly to prevent deprecated android {} accessor in consuming projects

---

## 5.0.1

*   [#276](https://github.com/ndtp/android-testify/pull/276) Fix Testify plugin crash on Android Gradle Plugin 9+

---

## 5.0.0

*   Support Android Gradle Plugin 9.0 [#273](https://github.com/ndtp/android-testify/pull/273)
*   Add GEMINI.md context file
*   Fix setup documentation
*   Allow Flix Sample to be triggered manually

---

## 4.0.0

- https://github.com/ndtp/android-testify/pull/266 Updated to Kotlin 2.2
- https://github.com/ndtp/android-testify/pull/266 Major version updates to all core dependencies. This will require the following changes to your projects:
    - Compose 2025.08.01 updates require:
      - kotlinCompilerExtensionVersion --> 1.9.0
      - androidx.compose.material:material   --> 1.9.0
      - androidx.compose.ui:ui-tooling-preview -> 1.9.0
      - androidx.compose.ui:ui --> 1.9.0
    - Java 21 requires you to update your app to use Java 21
    - Compile 35+ requires you to target 35+
    - Minimum SDK raised to 26

---

## 3.2.3

- https://github.com/ndtp/android-testify/pull/268 - Fix GMD TestStorage service not found

---

## 3.2.2

- https://github.com/ndtp/android-testify/pull/251 - A collection of updates to allow the tests to run on modern Apple hardware.
- https://github.com/ndtp/android-testify/pull/249 - Fix for #243: `expected to be of type static` errors related to TestStorage API changes
- https://github.com/ndtp/android-testify/pull/252 - Fix for #250: Correct error in GMD documentation
- https://github.com/ndtp/android-testify/pull/253 - Fix for #206: UnexpectedDeviceException thrown because wrong Context being used to determine device orientation
- Minor changes to Flix Sample documentation to improve clarity of the requirements

---

## 3.2.1

- Fix #244 "GMD recordMode not working as expected" 
    - https://github.com/ndtp/android-testify/pull/248 - Update ManifestHelper to use alternate version of getApplicationInfo 
- Respect Gradle console mode. See https://docs.gradle.org/current/userguide/command_line_interface.html#sec:command_line_customizing_log_format for more information.

---

## 3.2.0

- https://github.com/ndtp/android-testify/pull/231 - Replace Plugin-Local with Composite Build

---

## 3.1.0

- https://github.com/ndtp/android-testify/pull/226 - Testify will now throw a `LowMemoryException` when attempts to allocate an `IntBuffer` fail. This can help users diagnose AVD configuration problems and reports on the state of the device.

---

## 3.0.0

- https://github.com/ndtp/android-testify/pull/224 - Upgrade to Kotlin 1.9.24 and Compose to 2024.05.00
    - Fix several warnings
    - Upgrade dependencies on sample apps
    - Warning: The January '24 update to Compose introduces changes to the default font padding which impacts any Compose-base tests that use text. https://android-developers.googleblog.com/2024/01/whats-new-in-jetpack-compose-january-24-release.html
- https://github.com/ndtp/android-testify/pull/219 - Upgrade to Gradle 8.6 and AGP 8.4.1
    - Define namespace in build.gradle for library projects
    - jvmTarget, sourceCompatibility and targetCompatibility set to Java 17
    - Replace sourcesJar task with android publishing closure
- https://github.com/ndtp/android-testify/pull/212 - Bug fixes and performance improvements for the ParallelPixelProcessor
    - Add parallelThreads extension property to the Gradle plugin. This allows for customization of the number of worker threads to be used by the ParallelProcessor. Set limits on the thread pool to a minimum of 1 and a maximum of 4.
    - Refactor the ParallelPixelProcessor and introduce a new configuration class to wrap the thread configuration variables and the CoroutineDispatcher configuration.
    - Several small improvements to the FuzzyCompare method to perform fewer allocations inside the analyze function
    - Upgrade UiAutomator dependency to 2.3.0 https://developer.android.com/jetpack/androidx/releases/test-uiautomator
    - Recycle the bitmaps in the finalize block of assertSame()
    - Add several new tests and enhancements to the existing ParallelProcessor tests
    - Upgrade the compile SDK for the samples to 34
- https://github.com/ndtp/android-testify/pull/208 - Redefine plugin artifact to work with gradle plugin DSL
- https://github.com/ndtp/android-testify/pull/201 - Added ScreenshotScenarioRule which works in conjunction with Android's ActivityScenario.
    - Added tests demonstrating the usage of ScreenshotScenarioRule.
    - Major overhaul of all documentation to include alternative instructions for using ScreenshotScenarioRule.
- https://github.com/ndtp/android-testify/pull/198- Fixes https://github.com/ndtp/android-testify/issues/79: Testify incompatible with gradle configuration cache
    - The Testify Gradle Plugin now supports [Gradle Configuration Cache](https://docs.gradle.org/current/userguide/configuration_cache.html).
    - Gradle Plugin now uses Junit5 tests.
- https://github.com/ndtp/android-testify/pull/196 - Flix Library sample added
- https://github.com/ndtp/android-testify/pull/192 - Flix Sample now uses Hilt instead of Koin for dependency injection
- https://github.com/ndtp/android-testify/pull/191 - Added additional method documentation.

---

## Earlier releases

- [2.0.0](changelog-2.md)
- [2.0.0 betas and alphas](changelog-2-pre.md)
- [1.1 and 1.2](changelog-1-1.md)
- [1.0](changelog-1-0.md)
