---
sidebar_label: "Set up"
description: "Add the testify-accessibility extension to your project."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Set up testify-accessibility

<a href="https://search.maven.org/artifact/dev.testify/testify-accessibility"><img alt="Maven Central" src="https://img.shields.io/maven-central/v/dev.testify/testify-accessibility?color=%236e40ed&label=dev.testify%3Atestify-accessibility"/></a>

## Prerequisites

Install Testify in your project first. See [Install Testify](../../get-started/install.md).

## Add the dependency

The Accessibility Checks extension is a separate artifact. Add it to your app module's `androidTestImplementation` dependencies, using the same version as the Testify plugin:

<Tabs groupId="gradle-dsl">
<TabItem value="kotlin" label="Kotlin DSL">

```kotlin title="app/build.gradle.kts"
dependencies {
    androidTestImplementation("dev.testify:testify-accessibility:6.0.0")
}
```

</TabItem>
<TabItem value="groovy" label="Groovy">

```groovy title="app/build.gradle"
dependencies {
    androidTestImplementation "dev.testify:testify-accessibility:6.0.0"
}
```

</TabItem>
<TabItem value="catalog" label="Version catalog">

```toml title="gradle/libs.versions.toml"
[libraries]
testify-accessibility = { module = "dev.testify:testify-accessibility", version.ref = "testify" }
```

```kotlin title="app/build.gradle.kts"
dependencies {
    androidTestImplementation(libs.testify.accessibility)
}
```

</TabItem>
</Tabs>
