---
sidebar_label: "Library and test-only modules"
description: "Configure Testify for Android library modules and com.android.test test-only modules."
---
import OpenNew from '@site/static/img/open_new.svg';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Set up library and test-only modules

An [Android library <OpenNew/>](https://developer.android.com/studio/projects/android-library) is structurally the same as an Android app module. It includes everything needed to build an app, including source code, resource files, and an Android manifest. So, it is often necessary to want to use screenshot testing with your library. 

However, instead of compiling into an APK that runs on a device, an Android library compiles into an Android Archive (AAR) file that you can use as a dependency for an Android app module. This means that Testify requires special configuration. The Testify Gradle Plugin is able to infer most configuration parameters for App modules, but for a Library module, some values must be specified in the `build.gradle` file.

In particular, unlike an App module, a Library project does not produce an APK of its own. Therefore, Testify must be configured to use the Library's generated instrumentation test runner APK as both the application under test and the test runner. These values are specified via the `applicationPackageId` and `testPackageId` Testify Extension values.

The `applicationPackageId` and `testPackageId` for a Library project will be the same value. You must specify this in your `build.gradle` file:

```groovy
testify {
    applicationPackageId "dev.testify.samples.flix.library.test"
    testPackageId "dev.testify.samples.flix.library.test"
}
```

To find out what value to use for `applicationPackageId` and `testPackageId`, you can check the [_instrumentation_<OpenNew/>](https://source.android.com/docs/core/tests/development/instrumentation) name for your library by using the `pm list instrumentation` command on your emulator.

For example, to check the instrumentation name of the _Flix Library_ sample project:

```shell-session
$ ./gradlew FlixLibrary:installDebugAndroidTest
    Installing APK 'FlixLibrary-debug-androidTest.apk' on 'Testify(AVD) - 10' for :FlixLibrary:debug-androidTest
    BUILD SUCCESSFUL in 1s
    53 actionable tasks: 1 executed, 52 up-to-date

$ adb shell pm list instrumentation
    instrumentation:dev.testify.samples.flix.library.test/androidx.test.runner.AndroidJUnitRunner (target=dev.testify.samples.flix.library.test)
```

### Testify Configuration Values:

- **testPackageId** : The `instrumentation` package reported by `pm list instrumentation`.<br/>
    ex. `dev.testify.samples.flix.library.test`
- **applicationPackageId** : The `target` package reported by `pm list instrumentation`.<br/>
    ex. `dev.testify.samples.flix.library.test`

---

## Sample

Please see the [Flix Library sample](https://github.com/ndtp/android-testify/tree/main/Samples/Flix/FlixLibrary) for an example of using Testify with a library project.

## More Information

- [Create an Android library <OpenNew/>](https://developer.android.com/studio/projects/android-library)
- [Instrumentation tests <OpenNew/>](https://source.android.com/docs/core/tests/development/instrumentation)

---

## Test-only modules

You can keep screenshot tests in a separate [test-only module <OpenNew />](https://developer.android.com/studio/test/advanced-test-setup#use-separate-test-modules-for-instrumented-tests) instead of in your app module's `androidTest` source set. A test-only module uses the `com.android.test` plugin and runs its tests against the app module that you name in `targetProjectPath`.

Testify works with a test-only module without a `testify` block. The plugin finds the app under test, installs it along with the test APK, and runs the tests against it.

### Set up the module

1. Create a module for your screenshot tests, for example `screenshots`, and include it in `settings.gradle`.
2. In the module's build file, apply `com.android.test` and `dev.testify`. Set a `namespace` and a `compileSdk`, point `targetProjectPath` at your app module, and set a test runner:

    <Tabs groupId="gradle-dsl">
    <TabItem value="kotlin" label="build.gradle.kts">

    ```kotlin
    plugins {
        id("com.android.test")
        id("dev.testify")
    }

    android {
        namespace = "com.example.screenshots"
        compileSdk = 36
        targetProjectPath = ":app"

        defaultConfig {
            testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        }
    }

    dependencies {
        implementation("androidx.test:rules:1.7.0")
        implementation("androidx.test:core-ktx:1.7.0")
    }
    ```

    </TabItem>
    <TabItem value="groovy" label="build.gradle">

    ```groovy
    plugins {
        id 'com.android.test'
        id 'dev.testify'
    }

    android {
        namespace 'com.example.screenshots'
        compileSdk 36
        targetProjectPath ':app'

        defaultConfig {
            testInstrumentationRunner 'androidx.test.runner.AndroidJUnitRunner'
        }
    }

    dependencies {
        implementation 'androidx.test:rules:1.7.0'
        implementation 'androidx.test:core-ktx:1.7.0'
    }
    ```

    </TabItem>
    </Tabs>

    Add test dependencies with `implementation`, not `androidTestImplementation`. Testify adds the `dev.testify:testify` library for you.

3. Add your screenshot tests to `src/main/java` or `src/main/kotlin`. A test-only module has no `androidTest` source set; its main sources are its tests.

:::caution Use a unique namespace

Don't use your app's application ID followed by `.test` as the namespace. Android already uses that ID for your app module's own test APK, and the two APKs replace each other when they're installed.

:::

### Record and verify baselines

Run the Testify tasks on the test-only module, not on your app module:

```bash
./gradlew :screenshots:screenshotRecord
./gradlew :screenshots:screenshotTest
```

Testify saves baselines to `src/main/assets` in the test-only module. Commit them with your tests.

### Sample

See the [FlixTest sample <OpenNew />](https://github.com/ndtp/android-testify/tree/main/Samples/Flix/FlixTest) for a working test-only module.
