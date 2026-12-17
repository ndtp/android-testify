---
sidebar_label: "Set up"
description: "Add the testify-compose extension to test Jetpack Compose UI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Set up testify-compose

<a href="https://search.maven.org/artifact/dev.testify/testify-compose"><img alt="Maven Central" src="https://img.shields.io/maven-central/v/dev.testify/testify-compose?color=%236e40ed&label=dev.testify%3Atestify-compose"/></a>

## Prerequisites

Install Testify in your project first. See [Install Testify](../../get-started/install.md).

## Add the dependency

The Compose extension is a separate artifact. Add it to your app module's `androidTestImplementation` dependencies, using the same version as the Testify plugin:

<Tabs groupId="gradle-dsl">
<TabItem value="kotlin" label="Kotlin DSL">

```kotlin title="app/build.gradle.kts"
dependencies {
    androidTestImplementation("dev.testify:testify-compose:7.0.0")
}
```

</TabItem>
<TabItem value="groovy" label="Groovy">

```groovy title="app/build.gradle"
dependencies {
    androidTestImplementation "dev.testify:testify-compose:7.0.0"
}
```

</TabItem>
<TabItem value="catalog" label="Version catalog">

```toml title="gradle/libs.versions.toml"
[libraries]
testify-compose = { module = "dev.testify:testify-compose", version.ref = "testify" }
```

```kotlin title="app/build.gradle.kts"
dependencies {
    androidTestImplementation(libs.testify.compose)
}
```

</TabItem>
</Tabs>

`testify-compose` brings in the Compose testing libraries it needs at runtime. If your tests also use `ComposeTestRule` directly, add `androidx.compose.ui:ui-test-junit4` to your `androidTestImplementation` dependencies too. See [Use Testify with ComposeTestRule](3-compose-test-rule.md).


## Manifest

The Testify Compose Extension comes with a preconfigured test harness `Activity` that is used to host your composables.
To use the `ComposableTestActivity` in your test, you must declare it in your `AndroidManifest.xml`.

The `ComposableTestActivity` is only referenced from Debug builds, so you can create a new file in the Debug source set (`/src/debug/AndroidManifest.xml`) with the following:

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application>
        <!--suppress AndroidDomInspection -->
        <activity android:name="dev.testify.ComposableTestActivity" />
    </application>
</manifest>
```

:::tip
You need to use a `Theme.AppCompat` theme (or descendant) with `ComposableTestActivity`. `Theme.AppCompat.NoActionBar` is a suitable choice.

```xml
android:theme="@style/Theme.AppCompat.NoActionBar"
```

:::

