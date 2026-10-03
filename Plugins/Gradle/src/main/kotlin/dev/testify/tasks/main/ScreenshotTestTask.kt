/*
 * The MIT License (MIT)
 *
 * Modified work copyright (c) 2022-2026 ndtp
 * Original work copyright (c) 2019 Shopify Inc.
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
package dev.testify.tasks.main

import dev.testify.getTestifyExtension
import dev.testify.internal.Adb
import dev.testify.internal.AdbParam
import dev.testify.internal.StreamData.ConsoleStream
import dev.testify.internal.Style.Failure
import dev.testify.internal.TestOptionsBuilder
import dev.testify.internal.fromEnv
import dev.testify.internal.inferredInstallTask
import dev.testify.internal.println
import dev.testify.internal.targetProjectPath
import dev.testify.GradleExtensionException
import dev.testify.tasks.internal.TaskDependencyProvider
import dev.testify.tasks.internal.TaskNameProvider
import dev.testify.tasks.internal.TestifyDefaultTask
import dev.testify.tasks.utility.DisableSoftKeyboardTask
import dev.testify.tasks.utility.DisableStylusTask
import dev.testify.tasks.utility.HidePasswordsTasks
import dev.testify.tasks.utility.LocaleTask
import dev.testify.tasks.utility.TimeZoneTask
import dev.testify.testifySettings
import org.gradle.api.Project
import org.gradle.api.Task
import org.gradle.api.tasks.Input
import org.gradle.api.tasks.Internal
import org.gradle.api.tasks.Optional

open class ScreenshotTestTask : TestifyDefaultTask() {

    @Optional
    @get:Input
    var moduleName: String? = null

    @Optional
    @get:Input
    var outputFormat: String? = null

    @Optional
    @get:Input
    var shardCount: Int? = null

    @Optional
    @get:Input
    var shardIndex: Int? = null

    @Optional
    @get:Input
    var testClass: String? = null

    @Optional
    @get:Input
    var testName: String? = null

    @get:Input
    lateinit var screenshotAnnotation: String

    @get:Input
    lateinit var testPackageId: String

    @get:Input
    lateinit var testRunner: String

    @get:Input
    var useSdCard: Boolean = false

    override fun getDescription() = "Run the Testify screenshot tests"

    private val testTarget: AdbParam?
        get() {
            return if (!testClass.isNullOrEmpty()) {
                AdbParam("class", "$testClass${if (!testName.isNullOrEmpty()) "#$testName" else ""}")
            } else {
                null
            }
        }

    private val shardParams: Set<AdbParam>
        get() {
            val params = HashSet<AdbParam>()
            if (shardCount != null && shardIndex != null) {
                println("  Running test shard $shardIndex of $shardCount...")
                params.add(AdbParam("numShards", "$shardCount"))
                params.add(AdbParam("shardIndex", "$shardIndex"))
            }
            return params
        }

    @Internal
    protected open fun getRuntimeParams(): List<AdbParam> {
        val params = ArrayList<AdbParam>()

        if (useSdCard) {
            params.add(AdbParam("useSdCard", "true"))
        }

        outputFormat.letNotEmpty {
            params.add(AdbParam("outputFileNameFormat", it))
        }

        moduleName.letNotEmpty {
            params.add(AdbParam("moduleName", it))
        }

        return params
    }

    private fun String?.notEmptyOrDefault(default: String): String =
        if (this?.isNotEmpty() == true) this else default

    private fun String?.letNotEmpty(block: (String) -> Unit) {
        if (this?.isNotEmpty() == true) block(this)
    }

    private val annotation: AdbParam
        get() = AdbParam("annotation", screenshotAnnotation)

    override fun provideInput(project: Project) {
        super.provideInput(project)

        moduleName = project.testifySettings.moduleName
        outputFormat = "TESTIFY_OUTPUT_FORMAT".fromEnv(project.testifySettings.outputFileNameFormat)
        screenshotAnnotation = project.testifySettings.screenshotAnnotation.notEmptyOrDefault(
            default = "dev.testify.annotation.ScreenshotInstrumentation"
        )
        shardCount = (project.properties["shardCount"] as? String)?.toInt()
        shardIndex = (project.properties["shardIndex"] as? String)?.toInt()
        testClass = project.properties["testClass"] as String?
        testName = project.properties["testName"] as String?
        testPackageId = project.testifySettings.testPackageId
        testRunner = project.testifySettings.testRunner
        useSdCard = "TESTIFY_USE_SDCARD".fromEnv(project.testifySettings.useSdCard)
    }

    override fun taskAction() {
        val testOptions = TestOptionsBuilder()
        testOptions
            .addAll(shardParams)
            .add(testTarget)
            .addAll(getRuntimeParams())
            .add(annotation)

        val log = Adb(adbServiceProvider.get())
            .shell()
            .argument("am")
            .argument("instrument")
            .testOptions(testOptions)
            .argument("-w")
            .argument("$testPackageId/$testRunner")
            .stream(ConsoleStream)
            // `am instrument` reports a failure to start the tests on standard error, and
            // finalizeTaskAction has to see it.
            .execute(redirectErrorStream = true)
        finalizeTaskAction(log)
    }

    protected open fun finalizeTaskAction(log: String) {
        verifyInstrumentationRan(log)

        if (log.contains("FAILURES!!!") ||
            log.contains("INSTRUMENTATION_CODE: 0") ||
            log.contains("Process crashed while executing")
        ) {
            println(Failure, "SCREENSHOT TESTS HAVE FAILED!!!")
            throw RuntimeException("Screenshot tests have failed")
        }
    }

    /**
     * Fail if `am instrument` did not get as far as running the tests.
     *
     * A run that executed always ends with JUnit's summary — `OK (n tests)` when everything passed,
     * `FAILURES!!!` otherwise — so a log with neither means nothing ran. Testing for the summary
     * rather than for particular error strings is deliberate: the ways instrumentation can fail to
     * start are open-ended, and matching them individually kept missing variants. An uninstalled
     * application under test reports `Error=Unable to find instrumentation target package` on some
     * runs and only `INSTRUMENTATION_FAILED` on others, and either way the task used to report
     * success having run no tests at all.
     */
    protected fun verifyInstrumentationRan(log: String) {
        if (log.contains(JUNIT_PASS_SUMMARY) || log.contains(JUNIT_FAIL_SUMMARY)) return

        println(Failure, "THE SCREENSHOT TESTS DID NOT RUN!!!")
        throw RuntimeException(
            "`am instrument` did not run any tests. The output has no test summary, which means " +
                "the instrumentation could not start. Check that the application under test is " +
                "installed and that testPackageId and testRunner are correct; run with " +
                "`-Pverbose=true` to see the command and its full output."
        )
    }

    companion object : TaskNameProvider, TaskDependencyProvider {
        /** JUnit's summary for a run where every test passed, including a run of no tests. */
        private const val JUNIT_PASS_SUMMARY = "OK ("

        /** JUnit's summary for a run with at least one failure. */
        private const val JUNIT_FAIL_SUMMARY = "FAILURES!!!"

        override fun taskName() = "screenshotTest"

        override fun setDependencies(taskNameProvider: TaskNameProvider, project: Project) {
            val task = project.tasks.getByName(taskNameProvider.taskName())
            task.dependsOn(
                HidePasswordsTasks.taskName(),
                DisableSoftKeyboardTask.taskName(),
                DisableStylusTask.taskName(),
                LocaleTask.taskName(),
                TimeZoneTask.taskName()
            )
            getInstallDebugAndroidTestTask(project)?.let { installDebugAndroidTestTask ->
                task.dependsOn(installDebugAndroidTestTask)
            }
            getInstallDebugTask(project)?.let { installDebugTask ->
                task.dependsOn(installDebugTask)
            }
            addTargetProjectInstallDependency(task, project)
            guardAgainstMisconfiguredInstallTask(project, task)
        }

        /**
         * For a `com.android.test` module, also install the application it targets.
         *
         * A test module's own `installDebug` installs the test APK; nothing installs the application
         * named by `targetProjectPath`. Without it `am instrument` cannot find its target package,
         * so no tests run — and the screenshots would have nowhere to go, because they are written
         * into the target application's data directory.
         */
        private fun addTargetProjectInstallDependency(task: Task, project: Project) {
            val targetPath = project.targetProjectPath ?: return
            val targetProject = project.rootProject.findProject(targetPath) ?: return

            fun dependOnInstallTaskOf(evaluated: Project) {
                evaluated.inferredInstallTask?.let { taskName ->
                    task.dependsOn("${evaluated.path}:$taskName")
                }
            }

            // The target may be configured before or after this module, depending on project order.
            if (targetProject.state.executed) {
                dependOnInstallTaskOf(targetProject)
            } else {
                targetProject.afterEvaluate(::dependOnInstallTaskOf)
            }
        }
    }
}

internal fun getInstallDebugAndroidTestTask(project: Project): Task? =
    project.findInstallTask(project.testifySettings.installAndroidTestTask)

internal fun getInstallDebugTask(project: Project): Task? =
    project.findInstallTask(project.testifySettings.installTask)

/**
 * Resolve an install task that `screenshotTest` and `screenshotRecord` should depend on.
 *
 * The task belongs to this project. [inferredInstallTask] and [inferredAndroidTestInstallTask] pick
 * the name out of `project.tasks.names`, so a simple name is looked up with `findByName` — which
 * resolves identically in a top-level module, a module nested inside another directory and a module
 * inside an included build.
 *
 * This is deliberately independent of `moduleName`. Building `":${'$'}moduleName:${'$'}taskName"` and
 * resolving it with `findByPath` meant the lookup depended on a setting that defaulted to
 * `project.name`, which is only the last segment of a nested module's path — so for `:feature:login`
 * it searched `:login:installDebugAndroidTest`, found nothing, and silently dropped the dependency.
 * That is [#238](https://github.com/ndtp/android-testify/issues/238), and resolving the task where it
 * actually lives fixes it rather than reporting it.
 *
 * Returns `null` when the name is `null`, which is the legitimate case for a module that has no such
 * task — an Android library has no `installDebug`, and a `com.android.test` module has no
 * `installDebugAndroidTest` because its own APK carries the tests.
 *
 * It also returns `null`, rather than throwing, when a name does not resolve. The remaining way for
 * that to happen is an explicitly configured setting naming a task that does not exist, which
 * [guardAgainstMisconfiguredInstallTask] reports when the task runs. This runs from `afterEvaluate`,
 * so throwing here would fail every invocation of the build — `help`, `assemble`, `tasks --all`
 * and IDE sync — including the commands the message would suggest to diagnose it.
 */
private fun Project.findInstallTask(taskName: String?): Task? {
    if (taskName == null) return null

    // A configured value may be a full task path rather than a name in this project.
    return if (taskName.contains(':')) tasks.findByPath(taskName) else tasks.findByName(taskName)
}

/**
 * Fail each of [tasks] before it does any work if an install task is misconfigured.
 *
 * Attach this to every task that touches the device or the baseline directory, not only to the task
 * the user names. `screenshotRecord` is a placeholder that depends on `screenshotClear`,
 * `screenshotTestRecord` and `screenshotPull`, so guarding it alone reports the problem *after* the
 * device has been cleared, the tests have run against whatever was installed, and the results have
 * been pulled over the baselines — the worst possible moment.
 *
 * The message is computed once here, at configuration time, so the action captures a `String` rather
 * than the `Project`; capturing the project would break the configuration cache.
 */
internal fun guardAgainstMisconfiguredInstallTask(project: Project, vararg tasks: Task) {
    val problem = configuredInstallTaskProblem(project) ?: return

    tasks.forEach { task ->
        task.doFirst { throw GradleExtensionException(problem) }
    }
}

/**
 * Describe a misconfigured `installTask` or `installAndroidTestTask`, or `null` when both are fine.
 *
 * Only a value set in the `testify` block is checked. An inferred name always resolves, because it
 * was read from this project's own task names, and a module with no install task has no name to
 * resolve.
 */
internal fun configuredInstallTaskProblem(project: Project): String? {
    val extension = project.getTestifyExtension()

    val (settingName, taskName) = listOf(
        "installTask" to extension.installTask,
        "installAndroidTestTask" to extension.installAndroidTestTask
    ).firstOrNull { (_, name) ->
        name != null && project.findInstallTask(name) == null
    } ?: return null

    val listTasks =
        if (project.path == ":") "./gradlew tasks --all" else "./gradlew ${project.path}:tasks --all"

    return """
        |Testify could not find the task `$taskName`, configured as `$settingName` in the
        |`testify` block of ${project.path}.
        |
        |Remove that setting and Testify will infer the task from this project's own install
        |tasks. To pick one yourself, remove it first and then run:
        |
        |    $listTasks
        |
        |A task in another project can be named by its full path, beginning with `:`.
    """.trimMargin()
}
