---
sidebar_label: "Overview"
description: "Capture the entire device screen, including system UI, dialogs and menus, with testify-fullscreen."
---
# Fullscreen capture overview

Use the fullscreen capture method to screenshot the whole device screen, as your users see it: the status bar, the navigation bar, and anything drawn outside your root view, such as dialogs, menus, alerts and overlays. The standard capture methods only see your activity's root view.

## How it works

The Testify Fullscreen Capture Method uses [UiAutomator's](https://developer.android.com/training/testing/other-components/ui-automator) [`takeScreenshot`](https://developer.android.com/reference/androidx/test/uiautomator/UiDevice#takescreenshot) to capture a [Bitmap](https://developer.android.com/reference/android/graphics/Bitmap) of the entire device.

The bitmap is decoded from a PNG at 1:1 scale and 100% quality. It's the size of the full device resolution, and includes all system UI such as the status bar and navigation bar.

## Handle system UI and noise

The system UI changes from run to run: the clock, notifications and battery level all differ. To ignore it, call `excludeStatusBar()`, `excludeNavigationBar()` or `excludeSystemUi()` inside `configure { }`. See [Write a full-screen test](2-test.md).

Though the PNG is lossless, some compression artifacts or GPU-related variance can occur. Use a small tolerance when you capture fullscreen images. See [Set a matching tolerance](../../guides/comparison/tolerance.md).
