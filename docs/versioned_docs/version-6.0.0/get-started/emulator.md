---
description: "Create an Android emulator that records and verifies screenshots consistently."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Configure an emulator

Create the emulator your screenshot tests run on. Testify stores baselines per device configuration, so record and verify on the same emulator settings every time, locally and on CI.

The Testify sample apps record their baselines on the emulator below. Use the same settings to run the samples, or as a starting point for your own project.

## Create the virtual device

In Android Studio's Device Manager, create a virtual device with these settings. Android Studio lists the phone as *Pixel 3a (Obsolete)*. Choose the system image that matches your computer's processor:

<Tabs groupId="cpu">
<TabItem value="x86_64" label="Intel and AMD (x86_64)">

- **Phone:** Pixel 3a (1080x2220, 440 dpi)
- **System image:** 16 KB Page Size Google APIs **x86_64**, API 37.0 (CinnamonBun; Android 17.0)

</TabItem>
<TabItem value="arm64" label="Apple silicon (ARM 64)">

- **Phone:** Pixel 3a (1080x2220, 440 dpi)
- **System image:** 16 KB Page Size Google APIs **ARM 64 v8a**, API 37.0 (CinnamonBun; Android 17.0)

</TabItem>
</Tabs>

Then, under **Additional settings**:

| Setting | Value |
|---|---|
| CPU cores | 4 |
| Graphics acceleration | Automatic |
| RAM | 2 GB |
| VM heap | 256 MB |
| Internal storage | 10 GB |
| Expanded storage | Custom, 512 MB |
| Device frame | On, with the `pixel_3a` skin |
| Keyboard input | On |

Give the emulator at least 2 GB of RAM. Comparisons with a tolerance need much more memory than strict ones, and fail with `LowMemoryException` on smaller emulators.

## Prepare the emulator

Once the emulator has booted:

1. Set the language to **English (United States)** (`en_US`).
2. In **Developer options**, set **Window animation scale**, **Transition animation scale** and **Animator duration scale** to **Animation off**.

To check the device key Testify will record baselines under, run:

```shell-session
$ ./gradlew app:testifyKey
```

For the emulator above, the key is `37-1080x2220@440dp-en_US`.

## Or use a Gradle Managed Device

A [Gradle Managed Device](../guides/ci-and-devices/gmd.md) is an emulator that the Android Gradle Plugin creates, starts and shuts down for you, which keeps CI and local runs alike. Define one in your app module:

<Tabs groupId="gradle-dsl">
<TabItem value="kotlin" label="Kotlin DSL">

```kotlin title="app/build.gradle.kts"
android {
    testOptions {
        managedDevices {
            localDevices {
                create("pixel3a") {
                    device = "Pixel 3a"
                    apiLevel = 35
                    systemImageSource = "google"
                }
            }
        }
    }
}
```

</TabItem>
<TabItem value="groovy" label="Groovy">

```groovy title="app/build.gradle"
android {
    testOptions {
        managedDevices {
            localDevices {
                pixel3a {
                    device = "Pixel 3a"
                    apiLevel = 35
                    systemImageSource = "google"
                }
            }
        }
    }
}
```

</TabItem>
</Tabs>

Baselines are stored per device key, which includes the API level. If the managed device runs a different API level from your emulator, record its baselines on the managed device. Gradle Managed Devices also need the Test Storage service to return screenshots: see [Use Gradle Managed Devices](../guides/ci-and-devices/gmd.md).
