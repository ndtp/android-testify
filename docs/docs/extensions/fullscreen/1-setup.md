---
sidebar_label: "Set up"
description: "Add the testify-fullscreen extension to your project."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Set up testify-fullscreen

<a href="https://search.maven.org/artifact/dev.testify/testify-fullscreen"><img alt="Maven Central" src="https://img.shields.io/maven-central/v/dev.testify/testify-fullscreen?color=%236e40ed&label=dev.testify%3Atestify-fullscreen"/></a>

## Prerequisites

Install Testify in your project first. See [Install Testify](../../get-started/install.md).

## Add the dependency

The Fullscreen Capture Method extension is a separate artifact. Add it to your app module's `androidTestImplementation` dependencies, using the same version as the Testify plugin:

<Tabs groupId="gradle-dsl">
<TabItem value="kotlin" label="Kotlin DSL">

```kotlin title="app/build.gradle.kts"
dependencies {
    androidTestImplementation("dev.testify:testify-fullscreen:7.0.0")
}
```

</TabItem>
<TabItem value="groovy" label="Groovy">

```groovy title="app/build.gradle"
dependencies {
    androidTestImplementation "dev.testify:testify-fullscreen:7.0.0"
}
```

</TabItem>
<TabItem value="catalog" label="Version catalog">

```toml title="gradle/libs.versions.toml"
[libraries]
testify-fullscreen = { module = "dev.testify:testify-fullscreen", version.ref = "testify" }
```

```kotlin title="app/build.gradle.kts"
dependencies {
    androidTestImplementation(libs.testify.fullscreen)
}
```

</TabItem>
</Tabs>
