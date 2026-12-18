<!-- Keep a Changelog guide -> https://keepachangelog.com -->

# Android Testify - IntelliJ Platform Plugin - Change Log

## [Unreleased]

- Fixed "Go To Baseline Image", "Reveal" and "Delete" choosing another test's file when more than
  one baseline has the same name, such as a Testify and a Paparazzi test of the same class. They now
  only consider baselines in the test's own Gradle project, so a test that has no baseline of its
  own has nothing to reveal or delete.

## [6.1.1]

- Raise minimum supported Android Studio version to Quail 4 2026.1.4 Patch 1

## [6.0.0]

- Raise minimum supported Android Studio version to Otter | 2025.2.1.

## [5.1.1]

- Remove `ReadAction.computeBlocking` usage to prevent `Invocation of unresolved method` errors in Android Studio versions older than Quail | 2026.1 

## [5.1.0]

- **Breaking:** this plugin now requires Android Studio and can no longer be installed in IntelliJ
  IDEA.
- Improved support for Paparazzi tests.
    - Detect a Paparazzi instance held by a test rule, or inherited from a base class, not only one
      declared directly on the test.
    - Pull moves failure images into the baseline directory and refreshes the IDE so they appear
      immediately.
    - The selected build variant is resolved from the holder module, rather than always producing a
      `Debug` task name.
- Fixed "Pull" and "Clear" dropping the `-PtestClass` filter for Testify tests.
- Fixed "Go To Baseline Image" never resolving the test under the caret.
- Fixed baseline lookup resolving to a similarly named test's image, which "Delete" could then
  remove.
- Test methods named with underscores now resolve for "Go To Source".

## [5.0.0]

- Added support for Android Studio Quail 4 | 2026.1.4 Canary 4 | 261.*

## [4.0.0]

- Added initial support for Paparazzi and Preview tests!
    - Implemented record and test functionality for Paparazzi tests.
    - Enhanced "Go To Baseline" and "Go To Source" navigation for baseline images.
    - Added support for build variants.
    - Enabled class-level menu actions.
    - Disabled "Pull" action when no baseline image is found.
- Bumped minimum IDE support to 252.. Added support for 253.

## [3.0.0]

- Added support for Support Android Studio Narwhal | 2025.1.1 Canary 9 | 251.+
- Raised minimum supported Android Studio version to Ladybug 2024.2.1 | 242.+
- K2 supported

## [2.5.0]

- Added support for Support Android Studio Meerkat | 2024.3.1 Canary 7 | 243.+

## [2.4.0]

- Added support for Android Studio Ladybug | 2024.2.1 Canary 9 | 242.+

## [2.3.0]

- Added a 'Go To Source' popup menu item to baseline image asset files. This action will navigate you from the PNG baseline image to the test source code.
- Added a 'Baseline Image' destination in the `Go To` popup menu when right-clicking on the test source code. This action will navigate you to the baseline image for the current test.

## [2.2.0]

- Added support for Android Studio Koala | 2024.1.1 Canary 6 | 241.+

## [2.1.0]

- Added support for Android Studio Jellyfish | 2023.3.1 Canary 10 | 233.+
- Replaced deprecated API calls.

    - Dropped support for Android Studio versions 221.* and earlier (Electric Eel, Dolphin, Chipmunk, Bumblebee)

## [2.0.0]

- Added support for Android Studio Iguana | 2023.2.1.16 Canary 16 | 232.+

## [2.0.0-rc03]

- Added support for Android Studio Iguana | 2023.2.1 Canary 3 | 232.+

## [2.0.0-rc02]

- Added support for Android Studio Hedgehog | 2023.1.1 Canary 2 | 231.+
- Fix bug parsing nested module names


## [2.0.0-rc01]

- Added support for Android Studio Giraffe | 2022.3.1 Canary 2 | 223.+
- Added support for Android Studio Flamingo | 2022.2.1 Beta 1 | 222.+
- Added support for Android Studio Electric Eel | 2022.1.1 | 221.+

## [2.0.0-alpha02]

- Support both new (dev.testify) and legacy (com.shopify) annotations

## [1.2.0-alpha02]

- Added support for IntelliJ platform 213+ (Dolphin)
- Added support for IntelliJ platform 212.+ (Chipmunk)
- Added support for Android Studio Bumblebee | 2021.1.1 Canary 9 | 211.+

## [1.2.0-alpha01]

- Unified version scheme with the core Testify library.

## [0.1.2]

### Updated

- Intellij plugin now supports Android Studio Bumblebee | 2021.1.1 Canary 9
  Build 211.*

## [0.1.1]

### Updated

- Intellij plugin now supports Android Studio Arctic Fox | 2020.3.1 Beta 2
  Build 203.*

## [0.1.0]

### Added

- You can now invoke Testify commands from the class level.
- Menu items now have icons.

### Changed

- Reworded the menu items for clarity.

### Updated

- Upgraded gradle from 6.5.1 to 6.8.1
- Upgraded kotlin-reflect from 1.4.10 to 1.4.21

## [0.0.3]

### Updated

- Intellij plugin now supports Android Studio 4.2

## [0.0.2]

### Fixed

- Fixed an issue preventing the Testify gradle commands from working in Android Studio 4.1.

### Changed

- Upgraded Kotlin JVM from 1.3.72 to 1.4.10.
- Upgraded Intellij Changelog Plugin from 0.3.3 to 0.6.2.
- Upgraded ktlinter from 9.2.1 to 9.4.1.
- Pin kotlin-reflect to version 1.4.10
- Upgrade Intellij platform version to 2020.1
- Corrected assorted lint formatting errors.

## [0.0.1]

### Added

- Initial Version

## [0.0.1-alpha]
