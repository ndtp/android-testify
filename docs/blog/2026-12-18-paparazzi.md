---
title: The Testify plugin for Android Studio now runs Paparazzi tests
description: The Testify plugin for Android Studio records and verifies Paparazzi snapshots from the same gutter icon as Testify tests. A new sample puts the two engines side by side.
slug: paparazzi
authors: danieljette
tags: [paparazzi, android studio, samples]
hide_table_of_contents: false
---

# The Testify plugin for Android Studio now runs Paparazzi tests

The Testify plugin for Android Studio works with [Paparazzi](https://github.com/cashapp/paparazzi) tests as well as Testify tests. The gutter icon, the record and verify commands, and the jump between a test and its baseline image all behave the same for both. Version 4.0.0 added Paparazzi support in April. Version 6.0.0, in August, rounded it out: it finds a Paparazzi rule that's wrapped in another rule or inherited from a base class, and Pull moves failed snapshots into place. We never announced it, so this post is the announcement.

<!--truncate-->

---

## One gutter icon, two engines

Testify and Paparazzi both compare a screenshot against a checked-in baseline image, but they produce that screenshot in very different ways. Testify runs as an instrumented test: it launches your UI on a device or emulator and captures what the device draws. Paparazzi runs as a JVM unit test: it renders your UI with layoutlib, the same renderer Android Studio uses for layout previews, and no device is involved.

The plugin hides that difference in the editor. Open a test class in your `test` source set that holds a Paparazzi rule, and every `@Test` method gets the same gutter icon a `@ScreenshotInstrumentation` method gets. The rule can be declared on the class, wrapped inside another rule, or inherited from a base class. From the icon you can:

- **Run** the test. The plugin runs `verifyPaparazzi<Variant> --tests` for that method or class, using the build variant selected in Android Studio.
- **Record** a new baseline, using `recordPaparazzi<Variant>`.
- **Pull** the snapshots that failed verification. Paparazzi writes them to `build/paparazzi/failures`, and the plugin moves them into `src/test/snapshots/images` and refreshes the project so they show up straight away.
- **Reveal** or **delete** the baseline image, or go to it.

From a baseline image, "Go To Source" takes you back to the test that recorded it. Testify's device-only commands, such as clearing screenshots from the device, don't appear for Paparazzi tests.

To try it, install version 6.0.0 or newer from the [JetBrains Marketplace](https://plugins.jetbrains.com/plugin/19166-android-testify--screenshot-instrumentation-tests). There's nothing to configure.

## The same app, rendered twice

To compare the two engines fairly, we needed both test suites to cover the same app. The repository now has a pair of samples that do:

- [`Samples/Flix`](https://github.com/ndtp/android-testify/tree/main/Samples/Flix) is a small movie browser built with Jetpack Compose, with a Testify suite in `src/androidTest`.
- [`Samples/Paparazzi`](https://github.com/ndtp/android-testify/tree/main/Samples/Paparazzi) ports 20 of its 22 tests to Paparazzi in `src/test`, composable for composable and fixture for fixture. Only the two bottom sheet tests in `HomeScreenTest` have no Paparazzi version.

The ported tests are written to read like the originals. Each test uses a `PaparazziTestRule`, which sets Paparazzi up with the same device, theme and rendering mode as the Testify suite:

```kotlin
class PrimaryTitleScreenshotTest {

    @get:Rule
    val rule = PaparazziTestRule()

    @Test
    fun default() {
        rule.snapshot {
            PrimaryTitle(title = "Citizen Kane")
        }
    }
}
```

Here's the movie details screen from each suite. Testify captured the left image on an API 37 emulator, and Paparazzi rendered the right one on the JVM:

<div style={{display: 'flex', gap: '16px'}}>
  <img width="45%" alt="The movie details screen, captured by Testify on an emulator" src={require('./flix-movie-details.png').default} />
  <img width="45%" alt="The movie details screen, rendered by Paparazzi on the JVM" src={require('./paparazzi-movie-details.png').default} />
</div>

You'd have to look closely to tell them apart. For plain Compose layouts, layoutlib is a faithful renderer.

## Where they differ

The renders match, but the setup and the trade-offs don't.

**Fidelity.** Testify captures what a real Android build draws, on a real system image. That covers hardware-accelerated drawing, the platform's own fonts and widgets, and whatever the device's configuration does to your layout. Paparazzi draws with layoutlib, an emulation of the Android framework that runs on the JVM. It's very good, but it's still an approximation of the device. Paparazzi also stores snapshots at a smaller size: the movie details baseline is 1080×2220 from Testify, and 486×1000 from Paparazzi, so a small difference has fewer pixels to show up in.

**What you can test.** Testify runs your real activities, fragments and Views. It can drive them with Espresso before it captures, and it can change locale, font scale or orientation on the device. Paparazzi renders a composable or a View that you hand it. Anything that only happens on a device, such as a `WebView` or code that depends on the activity lifecycle, is out of reach.

**Setup.** Paparazzi needs no device, so it runs anywhere your unit tests run. That's its biggest advantage, especially on CI, where an emulator is the slowest and least reliable part of the pipeline. Testify needs a device or emulator, and that device has to stay the same between recording and verifying, because Testify records a separate set of baselines for each device configuration. In return, the environment you test against is the one your users run.

Paparazzi has setup costs of its own. Anything that loads asynchronously has to finish before the snapshot is taken. The Flix sample loads images with Coil, and the Paparazzi port had to install a synchronous image loader. Without it, a poster that hasn't loaded yet is recorded as a blank baseline, and that baseline keeps passing. Review re-recorded images before you commit them, whichever engine made them.

**Speed.** Don't assume the JVM is always faster. On one laptop, with warm builds, the Paparazzi suite's 20 snapshot tests took about 26 seconds through Gradle. The 22 Testify tests took about 12 seconds on an emulator that was already running, including installing the APKs. Much of Paparazzi's time here goes on setting up its renderer for each test class, so the gap narrows as a suite grows. Its real saving is not needing an emulator at all, which matters most on CI.

## When to use which

Use **Paparazzi** for fast feedback on components. It suits design systems, composables and screen states that you can build from a fixture, especially when your CI has no emulator.

Use **Testify** when you need what the device does. That includes whole screens built from real activities, flows you drive with Espresso, `WebView` and other platform UI, and checks across locales, font scales and orientations on real system images.

Many teams will want both, and the two samples show that the same app can carry both suites.

## Testify is a workflow, not only an engine

We've always described Testify as a screenshot testing library. In practice it has grown into two things: an engine that captures and compares screenshots on a device, and tooling around that engine. The tooling includes the Gradle plugin's record, pull and report tasks, and the editor integration in Android Studio.

The Paparazzi support makes that split explicit. You don't have to choose Testify's engine to use Testify's tooling. Pick the engine that fits each test, and use the same workflow to record, review and fix all of them. The next engine we're looking at is [Compose Preview Screenshot Testing](https://github.com/ndtp/android-testify/issues/261).

If you use the plugin with Paparazzi, or try the two samples side by side, we'd like to hear how it went. Let us know in an [issue on GitHub](https://github.com/ndtp/android-testify/issues).
