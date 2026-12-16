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

package dev.testify.internal

import com.google.common.truth.Truth.assertThat
import io.mockk.every
import io.mockk.mockk
import org.gradle.api.Project
import org.gradle.testfixtures.ProjectBuilder
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.io.TempDir
import java.io.File

/**
 * Covers the default `moduleName`, which Testify uses to print `./gradlew <moduleName>:<task>` in its
 * failure messages. The name must address the project from the root of the build.
 */
class InferredModuleNameTest {

    @TempDir
    lateinit var tempDir: File

    private val root: Project by lazy {
        ProjectBuilder.builder().withProjectDir(tempDir).withName("root").build()
    }

    private fun Project.child(name: String): Project =
        ProjectBuilder.builder().withParent(this).withName(name).build()

    @Test
    fun `WHEN the module is at the top level THEN the module name is its name`() {
        assertThat(root.child("app").inferredModuleName).isEqualTo("app")
    }

    @Test
    fun `WHEN the module is nested THEN the module name is its full path`() {
        val login = root.child("feature").child("login")

        assertThat(login.inferredModuleName).isEqualTo("feature:login")
    }

    /**
     * `buildTreePath` is `@Incubating`. If Gradle removes it, the plugin must still configure.
     */
    @Test
    fun `WHEN buildTreePath is unavailable THEN the module name falls back to the project path`() {
        val project = mockk<Project> {
            every { buildTreePath } throws NoSuchMethodError("getBuildTreePath")
            every { path } returns ":feature:login"
        }

        assertThat(project.inferredModuleName).isEqualTo("feature:login")
    }

    @Test
    fun `WHEN the module is the root project THEN the module name is empty`() {
        assertThat(root.inferredModuleName).isEmpty()
    }
}
