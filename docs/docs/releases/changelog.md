---
sidebar_label: "Changelog"
description: "What changed in each Testify release from 3.0.0 onwards: new features, fixes and breaking changes."
---

# Changelog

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
