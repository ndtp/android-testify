/*
 * The MIT License (MIT)
 *
 * Copyright (c) 2026 ndtp
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 */
package dev.testify.tasks.utility

import dev.testify.internal.Adb
import dev.testify.internal.AdbService
import dev.testify.tasks.internal.TaskNameProvider
import dev.testify.tasks.internal.TestifyUtilityTask
import org.gradle.api.provider.Provider

/**
 * The broadcast that controls System UI demo mode.
 *
 * See https://android.googlesource.com/platform/frameworks/base/+/master/packages/SystemUI/docs/demo_mode.md
 */
private const val DEMO_MODE_ACTION = "com.android.systemui.demo"

/**
 * Send one demo mode command, such as `clock` or `battery`, with its extras.
 */
internal fun sendDemoModeCommand(adbService: Provider<AdbService>, command: String, vararg extras: Pair<String, String>) {
    val arguments = mutableListOf("shell", "am", "broadcast", "-a", DEMO_MODE_ACTION, "-e", "command", command)
    extras.forEach { (key, value) -> arguments += listOf("-e", key, value) }
    Adb(adbService.get()).arguments(*arguments.toTypedArray()).execute()
}

/**
 * Put the status bar into demo mode, with a fixed clock, full Wi-Fi signal and battery, no mobile signal icon, and no
 * notification icons.
 *
 * Use it before taking screenshots that include the status bar, such as with the fullscreen capture method, so the
 * status bar is the same on every run. Undo it with [DisableDemoModeTask].
 */
open class EnableDemoModeTask : TestifyUtilityTask() {

    override fun getDescription() = "Puts the device's status bar into demo mode, so it shows the same state every time"

    override fun taskAction() {
        Adb(adbServiceProvider.get())
            .arguments("shell", "settings", "put", "global", "sysui_demo_allowed", "1")
            .execute()

        sendDemoModeCommand(adbServiceProvider, "enter")
        sendDemoModeCommand(adbServiceProvider, "clock", "hhmm" to "1200")
        sendDemoModeCommand(adbServiceProvider, "battery", "level" to "100", "plugged" to "false")
        sendDemoModeCommand(adbServiceProvider, "network", "wifi" to "show", "level" to "4", "fully" to "true")
        // Hidden, not shown at full strength: newer system images ignore the mobile icon's level and datatype in demo
        // mode and keep showing the live signal.
        sendDemoModeCommand(adbServiceProvider, "network", "mobile" to "hide")
        sendDemoModeCommand(adbServiceProvider, "notifications", "visible" to "false")

        println("  Success")
    }

    companion object : TaskNameProvider {
        override fun taskName() = "enableDemoMode"
    }
}

/**
 * Take the status bar out of demo mode, so it shows the device's real state again.
 */
open class DisableDemoModeTask : TestifyUtilityTask() {

    override fun getDescription() = "Takes the device's status bar out of demo mode"

    override fun taskAction() {
        sendDemoModeCommand(adbServiceProvider, "exit")

        println("  Success")
    }

    companion object : TaskNameProvider {
        override fun taskName() = "disableDemoMode"
    }
}
