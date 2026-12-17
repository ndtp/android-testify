---
sidebar_label: "Overview"
description: "Android Testify adds screenshot tests to your Android instrumentation tests, for Views and Jetpack Compose, to catch visual regressions."
---

# Android screenshot testing

This page explains what Testify does and how a screenshot test works, so you know what you'll set up in [Get started](/docs/category/get-started).

Testify adds screenshots to your Android instrumentation tests. A test captures a screen of your app, for Views or Jetpack Compose, and compares it with a baseline image you recorded earlier. When the UI changes, the test fails and shows you where.

## How it works

```mermaid
flowchart LR
    T["Your test calls<br/>assertSame()"] --> C["Testify captures<br/>the screen"]
    C --> RM{"Record<br/>mode?"}
    RM -- Yes --> R["Keep the capture<br/>as the new baseline"]
    RM -- No --> B{"Baseline<br/>exists?"}
    B -- No --> N["Test fails: no baseline"]
    B -- Yes --> M{"Matches the<br/>baseline?"}
    M -- Yes --> P["Test passes"]
    M -- No --> F["Test fails, and keeps<br/>the capture"]
```

1. **Write a test.** A Testify test is an ordinary instrumented test with a Testify rule. It launches a screen and calls `assertSame()`.
2. **Record a baseline.** The first time, run the tests with the `screenshotRecord` task. Testify runs them in record mode and copies each screenshot into your project as a baseline, in one folder per device configuration.
3. **Verify.** On every later run, Testify compares the new screenshot with its baseline. If they differ, the test fails, and you can pull the new screenshot, and a diff image if you [turn diffs on](get-started/review-a-failure.md#diagnosing-differences), to see what changed.

For example, this test's baseline (left) no longer matches: the name, the avatar and the "client since" year changed. The diff (right) marks every changed pixel in red.

<div style={{display: 'flex', gap: '1.5rem', flexWrap: 'wrap', margin: '1.5rem 0'}}>
  <figure style={{margin: 0}}>
    <img src={require('@site/static/img/home/baseline.png').default} width="216" alt="The baseline: a client details screen from the Testify sample app." />
    <figcaption>Baseline</figcaption>
  </figure>
  <figure style={{margin: 0}}>
    <img src={require('@site/static/img/home/diff.png').default} width="216" alt="The diff: changed pixels in red, unchanged pixels in black." />
    <figcaption>Diff</figcaption>
  </figure>
</div>

## Where Testify runs

Testify tests are [instrumented tests](https://developer.android.com/training/testing/instrumented-tests), so they run on an emulator or device, with the same rendering as your app. You can run them:

- from the command line, with the [Testify Gradle tasks](reference/gradle-tasks.md)
- from Android Studio, with the built-in test runner or the [Testify plugin](reference/ide-plugin.md)
- on CI, including [Gradle Managed Devices](guides/ci-and-devices/gmd.md). See [Run screenshot tests on CI](guides/ci-and-devices/continuous-integration.md).

Baselines are grouped by device configuration: API level, screen size, density and locale. Record and verify on the same emulator settings, and you can keep baselines for several configurations side by side.

## Next steps

Start with [Install Testify](get-started/install.md), which also lists the requirements. The [Get started](/docs/category/get-started) tutorial then takes you from an empty project to your first failing test.
