/*
 * The MIT License (MIT)
 *
 * Copyright (c) 2023-2026 ndtp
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

package dev.testify.tasks

import com.google.common.truth.Truth.assertThat
import com.google.common.truth.TruthJUnit.assume
import org.gradle.testkit.runner.BuildResult
import org.gradle.testkit.runner.GradleRunner
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.io.TempDir
import java.io.File

/**
 * Asserts against the real root project that the install tasks actually join the task graph.
 *
 * The unit tests in `InstallTaskResolutionTest` mock `TaskContainer`, so they pin the lookup but not
 * the wiring. [#238](https://github.com/ndtp/android-testify/issues/238) was a dropped dependency,
 * and a dropped dependency is only visible in a graph.
 *
 * Most cases use `--dry-run`, which configures the build and prints the graph without running
 * anything, so they need no device. The two misconfiguration cases run the build, and are skipped
 * when no device is connected.
 */
class InstallTaskDependencyTest {

    @TempDir
    lateinit var tempDir: File

    private fun taskGraphFor(task: String, vararg extraArgs: String): String =
        GradleRunner
            .create()
            .withProjectDir(File("../.."))
            .withArguments(listOf("--dry-run", task) + extraArgs)
            .build()
            .output

    private fun buildFailureFor(task: String, vararg extraArgs: String): BuildResult =
        GradleRunner
            .create()
            .withProjectDir(File("../.."))
            .withArguments(listOf(task) + extraArgs)
            .buildAndFail()

    /**
     * An init script is used rather than a fixture project because the behaviour needs the real
     * plugin applied to a real Android module; only the one setting has to be wrong.
     */
    private fun forceSetting(projectPath: String, setting: String, value: String): File =
        File(tempDir, "forced-$setting.gradle").apply {
            writeText(
                """
                gradle.beforeProject { project ->
                    if (project.path == '$projectPath') {
                        project.plugins.withId('dev.testify') {
                            project.extensions.getByName('testify').$setting = '$value'
                        }
                    }
                }
                """.trimIndent()
            )
        }

    /**
     * Rename `:FlixTest` to `:AaFlixTest`, so that it sorts before `:FlixSample`.
     *
     * Gradle configures projects, and orders unrelated tasks, by path. `:FlixSample` sorts before
     * `:FlixTest`, which can hide a missing dependency or ordering constraint on the application under
     * test. With this name, the test module comes first.
     */
    private fun renameTestModuleToSortFirst(): File =
        File(tempDir, "rename-test-module.gradle").apply {
            writeText(
                """
                settingsEvaluated { settings ->
                    // Init scripts apply to included builds too, which have no such project.
                    def testModule = settings.findProject(':FlixTest')
                    if (testModule != null) testModule.name = 'AaFlixTest'
                }
                """.trimIndent()
            )
        }

    private fun assumeDevice() {
        assume()
            .that(
                GradleRunner
                    .create()
                    .withProjectDir(File("../.."))
                    .withArguments(":LegacySample:testifyDevices")
                    .build()
                    .output
            ).contains("Connected devices    = 1")
    }

    /**
     * The #238 regression. `moduleName` defaulted to `project.name`, which is only the last segment
     * of a nested module's path, and the lookup used to be built from it — so the dependency was
     * silently dropped. Forcing a `moduleName` that is not the project's path reproduces that
     * without needing a nested fixture; this assertion fails against the implementation on `main`.
     */
    @Test
    fun `the install task is found when moduleName is not the project path`() {
        val initScript = forceSetting(":FlixLibrary", "moduleName", "features:FlixLibrary")

        val graph = taskGraphFor(
            ":FlixLibrary:screenshotTest",
            "--init-script",
            initScript.absolutePath
        )

        assertThat(graph).contains(":FlixLibrary:installDebugAndroidTest SKIPPED")
    }

    @Test
    fun `screenshotTest depends on the androidTest install task`() {
        val graph = taskGraphFor(":FlixLibrary:screenshotTest")

        assertThat(graph).contains(":FlixLibrary:installDebugAndroidTest SKIPPED")
    }

    @Test
    fun `screenshotRecord depends on the androidTest install task`() {
        val graph = taskGraphFor(":FlixLibrary:screenshotRecord")

        assertThat(graph).contains(":FlixLibrary:installDebugAndroidTest SKIPPED")
    }

    /**
     * An application module installs both APKs.
     */
    @Test
    fun `screenshotTest on an application module depends on both install tasks`() {
        val graph = taskGraphFor(":LegacySample:screenshotTest")

        assertThat(graph).contains(":LegacySample:installDebugAndroidTest SKIPPED")
        assertThat(graph).contains(":LegacySample:installDebug SKIPPED")
    }

    /**
     * A library module has no application APK to install, so there is nothing to depend on and the
     * build must still configure.
     */
    @Test
    fun `a library module has no plain install task in its graph`() {
        val graph = taskGraphFor(":FlixLibrary:screenshotTest")

        assertThat(graph).doesNotContain(":FlixLibrary:installDebug SKIPPED")
    }

    /**
     * A `com.android.test` module's own `installDebug` installs only the test APK, so the
     * application it tests has to be installed as well.
     */
    @Test
    fun `screenshotTest on a test module installs the application it tests`() {
        val graph = taskGraphFor(":FlixTest:screenshotTest")

        assertThat(graph).contains(":FlixSample:installDebug SKIPPED")
        assertThat(graph).contains(":FlixTest:installDebug SKIPPED")
        assertThat(graph).doesNotContain("installDebugAndroidTest")
    }

    /**
     * Clearing the device acts on the installed application, so every install comes first. A test
     * module has no androidTest install task, which was the only one this used to be ordered after.
     *
     * The module is renamed to sort before its target. Under its own name, the tasks happen to sort
     * into the right order without any constraint, and this test would pass without the fix.
     */
    @Test
    fun `screenshotRecord on a test module installs both APKs before it clears the device`() {
        val graph = taskGraphFor(
            ":AaFlixTest:screenshotRecord",
            "--init-script",
            renameTestModuleToSortFirst().absolutePath
        )

        val clear = graph.indexOf(":AaFlixTest:screenshotClear SKIPPED")
        listOf(":FlixSample:installDebug SKIPPED", ":AaFlixTest:installDebug SKIPPED").forEach { install ->
            assertThat(graph).contains(install)
            assertThat(graph.indexOf(install)).isLessThan(clear)
        }
    }

    /**
     * A test module configured before the application it tests used to fail configuration, because
     * `applicationPackageId` could not be inferred from a project with no `android` block yet.
     */
    @Test
    fun `a test module configured before the application it tests still resolves it`() {
        val graph = taskGraphFor(
            ":AaFlixTest:screenshotTest",
            "--init-script",
            renameTestModuleToSortFirst().absolutePath
        )

        assertThat(graph).contains(":FlixSample:installDebug SKIPPED")
        assertThat(graph).contains(":AaFlixTest:installDebug SKIPPED")
    }

    /**
     * A misconfigured install task has to be reported before anything happens, not after.
     *
     * `screenshotRecord` is a placeholder that depends on `screenshotClear`, `screenshotTestRecord`
     * and `screenshotPull`, so a guard on it alone fires only once the device has been cleared, the
     * tests have run against whatever was installed, and the results have been pulled over the
     * baselines.
     */
    @Test
    fun `screenshotRecord fails before it clears the device`() {
        assumeDevice()
        val initScript = forceSetting(
            ":FlixLibrary",
            "installAndroidTestTask",
            "installNopeDebugAndroidTest"
        )

        val result = buildFailureFor(
            ":FlixLibrary:screenshotRecord",
            "--init-script",
            initScript.absolutePath
        )

        assertThat(result.output).contains("installNopeDebugAndroidTest")
        assertThat(result.output).contains(":FlixLibrary:screenshotClear FAILED")
        assertThat(result.output).doesNotContain(":FlixLibrary:screenshotTestRecord")
        assertThat(result.output).doesNotContain(":FlixLibrary:screenshotPull")
    }

    /**
     * The internal record task is an entry point of its own, so it is guarded too.
     */
    @Test
    fun `screenshotTestRecord fails before it runs the tests`() {
        assumeDevice()
        val initScript = forceSetting(
            ":FlixLibrary",
            "installAndroidTestTask",
            "installNopeDebugAndroidTest"
        )

        val result = buildFailureFor(
            ":FlixLibrary:screenshotTestRecord",
            "--init-script",
            initScript.absolutePath
        )

        assertThat(result.output).contains("installNopeDebugAndroidTest")
        assertThat(result.output).contains(":FlixLibrary:screenshotTestRecord FAILED")
        assertThat(result.output).doesNotContain("OK (")
    }
}
