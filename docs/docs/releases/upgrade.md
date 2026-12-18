---
sidebar_label: "Upgrade to 4, 5, 6 and 7"
description: "What to change in your project when you upgrade to Testify 4.0, 5.0, 6.0 and 7.0."
---

# Upgrade to Testify 4, 5, 6 and 7

This page lists what you need to change in your project for each major Testify release since 3.x. Upgrade one major version at a time, and work through each section in order, from your current version to the newest. For every change in a release, see the [changelog](changelog.md).

Upgrading from 1.x? Start with [Migrate to Testify 2](migrate-to-2.md).

## From 3.x to 4.0

Testify 4.0 moved to current Android and Kotlin toolchains. Your app's build needs to match:

| Setting | Testify 4.0 needs |
|---|---|
| Kotlin | 2.2 or newer |
| Java | 21. Set `sourceCompatibility`, `targetCompatibility` and the Kotlin `jvmTarget` to 21. |
| `compileSdk` and `targetSdk` | 35 or higher |
| `minSdk` | 26 or higher |
| Compose | BOM 2025.08.01 (Compose 1.9.0) or newer, if you use `testify-compose` |

With Kotlin 2, the Compose compiler is a Kotlin Gradle plugin, `org.jetbrains.kotlin.plugin.compose`, at the same version as Kotlin. Apply it to modules that use Compose.

There are no API changes in 4.0: your tests compile and run as they are.

## From 4.x to 5.0

Testify 5.0 supports Android Gradle Plugin 9. Your tests don't change, and most projects need no build changes either.

- **Upgrade to 5.0.2 or later**, not 5.0.0. 5.0.1 fixes a crash when the plugin runs with AGP 9, and 5.0.2 stops the plugin from adding a deprecated `android {}` accessor to your project.
- **Product flavors with their own `applicationId`:** the plugin works out the test package from `defaultConfig.applicationId` and the debug build type's `applicationIdSuffix`. If your flavors change the application ID, set `applicationPackageId` and `testPackageId` in the `testify` block. See [Use build types and flavors](../guides/project-setup/build-types-and-flavors.md).

## From 5.x to 6.0

Testify 6.0 moves general-purpose helpers out of the core library into a new artifact, `dev.testify:testify-ktx`. The core `testify` library depends on it, so you don't need to add it.

`testify-ktx` depends on `androidx.core` 1.17.0, so your app needs `compileSdk` 36 or higher. With 35, the build fails at `checkDebugAndroidTestAarMetadata`.

Most tests need no changes. Update your code if it uses any of these:

| If your code uses | Change it to |
|---|---|
| `dev.testify.internal.extensions.cyan` | `dev.testify.extensions.cyan` |
| `findAnnotation` from Java | `AnnotationExtensionsKtx.findAnnotation` |
| `instrumentationPrintln` or `getModuleName` from Java | `InstrumentationRegistryExtensionsKt.instrumentationPrintln` and `InstrumentationRegistryExtensionsKt.getModuleName`, in `dev.testify.extensions` |

`TestInstrumentationRegistry.instrumentationPrintln()` and `TestInstrumentationRegistry.getModuleName()` still work, and call the new functions.

Two functions that were internal are now public, in `testify-ktx`: `Context.updateLocale(locale)` and `getMetaDataBundle(context)`.

## From 6.x to 7.0

Testify 7.0 is built with Java 25 and Android Gradle Plugin 9. Your app's build needs:

| Setting | Testify 7.0 needs |
|---|---|
| Android Gradle Plugin | 9.x |
| Kotlin | 2.2.10 or newer |
| Java | No change to your app's Java or Kotlin JVM targets. The library is Java 25 bytecode, so if your instrumented tests include Java sources, run Gradle with JDK 25: older `javac` versions can't read the library's classes. |

If your build sets a Java toolchain, with `kotlin { jvmToolchain() }` or `java { toolchain { } }`, Gradle compiles Java sources with that JDK instead of the one it runs on, so set the toolchain to 25. Also set your JVM targets in `compileOptions`: with a toolchain of 25 and no `compileOptions`, Kotlin 2.2 fails with `Unknown Kotlin JVM target: 25`.

Update your code if it uses either of these:

| If your code uses | Change it to |
|---|---|
| `ScreenshotScenarioRule.assertSame()` with an `ActivityScenario` context parameter, such as inside `ActivityScenario.test { }` | `rule.withScenario(scenario).assertSame()` |
| `dev.testify.internal.helpers.closeSoftKeyboard()` | `closeSoftKeyboard(activity)`: it now takes the `Activity` |

The `useLocale` Gradle property is removed. It never had an effect. Set the locale for each test with `TestifyConfiguration.locale` instead.

Two behaviours change:

- **Record mode no longer compares.** `screenshotRecord` writes every capture as the new baseline, even one that matches the old baseline within `exactness`. Expect a recording run to touch more files than before.
- **`moduleName` defaults to the module's full Gradle path,** such as `feature:login`. If you set `moduleName` yourself, nothing changes.
