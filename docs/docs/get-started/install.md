---
sidebar_label: "Install"
description: "Add the Testify Gradle plugin and library to an Android application project."
---
# Install Testify

Before building your screenshot test with Testify, make sure to set a dependency reference to the Testify plugin:

```groovy title="build.gradle"
plugins {
    id("dev.testify") version "6.0.0" apply false
}
```

**settings.gradle**

Ensure that `mavenCentral()` is available to both `pluginManagement` and `dependencyResolutionManagement`.

```groovy title="app/build.gradle"
plugins {
    id("dev.testify")
}

dependencies {
    androidTestImplementation "androidx.test:rules:1.7.0"
    androidTestImplementation "androidx.test:core-ktx:1.7.0"
}
```
