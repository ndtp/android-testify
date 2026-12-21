---
description: "Install the Testify plugin for Android Studio and run, record and review screenshot tests from the editor."
---
# Android Studio plugin

<img width="720px" alt="The Testify plugin in Android Studio" src={require('@site/static/img/screenshot_19166.jpg').default} />

The Testify plugin for Android Studio lets you run screenshot tests, record baselines and review screenshots from the editor, without switching to the command line.

Testify tests are instrumented tests, so Android Studio can already run them. The plugin adds Testify's own commands next to each test marked with `@ScreenshotInstrumentation`, and runs the matching [Gradle tasks](gradle-tasks.md) for you.

The plugin works with [Paparazzi](https://github.com/cashapp/paparazzi) tests too. Each `@Test` method in a class that holds a Paparazzi rule gets the same commands, except removing images from the device. For these tests, the commands run Paparazzi's verify and record tasks, and Pull moves failed snapshots from `build/paparazzi/failures` into `src/test/snapshots/images`. See [the announcement](/blog/paparazzi) for how the two compare.

The current plugin, 6.1.1, works with Android Studio 2025.2 to 2026.2 (IntelliJ Platform builds 252 to 262). Install it from the JetBrains Marketplace.

The plugin adds these commands:

- Run the Testify screenshot tests
- Record a new baseline image
- Pull screenshots from the device and into your project
- Remove any existing screenshot test images from the device
- Reveal the baseline image in Android Studio
- Delete the baseline image from your project

<a href="https://plugins.jetbrains.com/plugin/19166-android-testify--screenshot-instrumentation-tests"><img width="300px" alt="Get from Marketplace" src={require('@site/static/img/get.png').default} /></a>
