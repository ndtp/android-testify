---
sidebar_label: "Install"
description: "Add the Testify Gradle plugin and library to an Android application project."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Install Testify

Add the Testify Gradle plugin to your app module. The plugin adds the Testify library to your instrumented tests and registers the tasks that record and verify screenshots.

## Requirements

| | Testify 7.0.0 |
|---|---|
| `minSdk` | 26 or higher |
| `compileSdk` | 36 or higher |
| Java | Your app's Java and Kotlin JVM targets don't need to change. If your tests include Java sources, compile them with JDK 25: run Gradle with JDK 25, and if your build sets a Java toolchain, set it to 25 as well. See [Upgrade to Testify 7](../releases/upgrade.md#from-6x-to-70). |
| Kotlin | 2.2.10 or newer |
| Android Gradle Plugin | 9.x |

Testify runs as an [instrumented test](https://developer.android.com/training/testing/instrumented-tests), so you also need an emulator or device to run the tests on. You'll set one up in the [next step](emulator.md).

## 1. Add Maven Central

The Testify plugin and library are published to Maven Central. Make sure your `settings.gradle.kts` lists `mavenCentral()` in both `pluginManagement` and `dependencyResolutionManagement`:

<Tabs groupId="gradle-dsl">
<TabItem value="kotlin" label="Kotlin DSL">

```kotlin title="settings.gradle.kts"
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
    }
}
```

</TabItem>
<TabItem value="groovy" label="Groovy">

```groovy title="settings.gradle"
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
    }
}
```

</TabItem>
</Tabs>

## 2. Apply the plugin

Declare the plugin in your root build file, then apply it in your app module. Your tests also need the AndroidX Test rules and `core-ktx`, which provides `launchActivity`.

<Tabs groupId="gradle-dsl">
<TabItem value="kotlin" label="Kotlin DSL">

```kotlin title="build.gradle.kts"
plugins {
    id("dev.testify") version "7.0.0" apply false
}
```

```kotlin title="app/build.gradle.kts"
plugins {
    id("dev.testify")
}

dependencies {
    androidTestImplementation("androidx.test:rules:1.7.0")
    androidTestImplementation("androidx.test:core-ktx:1.7.0")
}
```

</TabItem>
<TabItem value="groovy" label="Groovy">

```groovy title="build.gradle"
plugins {
    id("dev.testify") version "7.0.0" apply false
}
```

```groovy title="app/build.gradle"
plugins {
    id("dev.testify")
}

dependencies {
    androidTestImplementation "androidx.test:rules:1.7.0"
    androidTestImplementation "androidx.test:core-ktx:1.7.0"
}
```

</TabItem>
<TabItem value="catalog" label="Version catalog">

```toml title="gradle/libs.versions.toml"
[versions]
testify = "7.0.0"
androidxTest = "1.7.0"

[libraries]
androidx-test-rules = { module = "androidx.test:rules", version.ref = "androidxTest" }
androidx-test-core-ktx = { module = "androidx.test:core-ktx", version.ref = "androidxTest" }

[plugins]
testify = { id = "dev.testify", version.ref = "testify" }
```

```kotlin title="build.gradle.kts"
plugins {
    alias(libs.plugins.testify) apply false
}
```

```kotlin title="app/build.gradle.kts"
plugins {
    alias(libs.plugins.testify)
}

dependencies {
    androidTestImplementation(libs.androidx.test.rules)
    androidTestImplementation(libs.androidx.test.core.ktx)
}
```

</TabItem>
</Tabs>

The plugin adds `dev.testify:testify` to your `androidTestImplementation` dependencies, so you don't declare the library yourself. To manage it yourself, set `autoImplementLibrary = false` in the `testify { }` block. See [Settings reference](../reference/settings.md#in-the-build-file).

## 3. Check the setup

Sync your project, then run the `testifyVersion` task. It prints the version of the plugin you applied:

```shell-session
$ ./gradlew app:testifyVersion
```

To use Testify in a library module or a `com.android.test` module instead, see [Set up library and test-only modules](../guides/project-setup/library-projects.md).
