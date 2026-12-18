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
package dev.testify

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/**
 * Covers [inTestProject] and [nearestByPath], which together decide which of several same-named baselines "Go to
 * image" opens, and which "Delete" removes.
 */
class NearestBaselineTest {

    private val flixBaseline =
        "/repo/Samples/Flix/src/androidTest/assets/screenshots/37-1080x2220@440dp-en_US/CastMemberScreenshotTest_default.png"
    private val paparazziBaseline =
        "/repo/Samples/Paparazzi/src/test/snapshots/images/" +
            "dev.testify.samples.paparazzi.ui.common.composables_CastMemberScreenshotTest_default.png"

    private fun nearest(from: String, vararg candidates: String) = nearestByPath(from, candidates.toList()) { it }

    /**
     * The #304 case. Both files match a Paparazzi test's candidate names, and the Testify copy was
     * the one returned.
     */
    @Test
    fun `a paparazzi test resolves to its own snapshot, not the testify baseline of the same name`() {
        val test = "/repo/Samples/Paparazzi/src/test/java/dev/testify/samples/paparazzi/ui/common/composables/" +
            "CastMemberScreenshotTest.kt"

        assertEquals(paparazziBaseline, nearest(test, flixBaseline, paparazziBaseline))
    }

    @Test
    fun `a testify test resolves to its own baseline, not the paparazzi snapshot of the same name`() {
        val test = "/repo/Samples/Flix/src/androidTest/java/dev/testify/samples/flix/ui/common/composables/" +
            "CastMemberScreenshotTest.kt"

        assertEquals(flixBaseline, nearest(test, paparazziBaseline, flixBaseline))
    }

    /**
     * A module nested inside another one's directory must still prefer its own baselines.
     */
    @Test
    fun `a nested module resolves to its own baseline, not its parent module's`() {
        val parentBaseline = "/repo/Samples/Flix/src/androidTest/assets/screenshots/37/FooTest_default.png"
        val nestedBaseline = "/repo/Samples/Flix/FlixLibrary/src/androidTest/assets/screenshots/37/FooTest_default.png"
        val test = "/repo/Samples/Flix/FlixLibrary/src/androidTest/java/dev/testify/FooTest.kt"

        assertEquals(nestedBaseline, nearest(test, parentBaseline, nestedBaseline))
    }

    @Test
    fun `equally near candidates resolve by path order, so the choice is stable`() {
        val enCa = "/repo/app/src/androidTest/assets/screenshots/37-1080x2220@440dp-en_CA/FooTest_default.png"
        val enUs = "/repo/app/src/androidTest/assets/screenshots/37-1080x2220@440dp-en_US/FooTest_default.png"
        val test = "/repo/app/src/androidTest/java/FooTest.kt"

        assertEquals(enCa, nearest(test, enUs, enCa))
        assertEquals(enCa, nearest(test, enCa, enUs))
    }

    @Test
    fun `no candidates resolve to nothing`() {
        assertNull(nearest("/repo/app/src/androidTest/java/FooTest.kt"))
    }

    @Test
    fun `an unknown test path still resolves, by path order`() {
        assertEquals(flixBaseline, nearest("", paparazziBaseline, flixBaseline))
    }

    // region inTestProject

    private val flixDir = "/repo/Samples/Flix"
    private val paparazziDir = "/repo/Samples/Paparazzi"
    private val flixLibraryDir = "/repo/Samples/Flix/FlixLibrary"

    private fun projectOf(path: String) = listOf(flixLibraryDir, flixDir, paparazziDir).firstOrNull { path.startsWith("$it/") }

    private fun own(testProjectDirectory: String?, vararg candidates: String) =
        inTestProject(testProjectDirectory, candidates.toList(), ::projectOf)

    /**
     * The dangerous case: once a test's own baseline is gone, another project's file of the same name must not
     * take its place, or "Delete" would remove it next.
     */
    @Test
    fun `a test with no baseline in its own project resolves to nothing`() {
        assertEquals(emptyList<String>(), own(paparazziDir, flixBaseline))
    }

    @Test
    fun `only the test's own project's baselines are kept`() {
        assertEquals(listOf(paparazziBaseline), own(paparazziDir, flixBaseline, paparazziBaseline))
        assertEquals(listOf(flixBaseline), own(flixDir, flixBaseline, paparazziBaseline))
    }

    /**
     * A nested project's files sit under the outer project's directory, so only comparing project directories,
     * not path prefixes, keeps them apart.
     */
    @Test
    fun `a nested project's baseline is not the outer project's`() {
        val nestedBaseline = "$flixLibraryDir/src/androidTest/assets/screenshots/37/CastMemberScreenshotTest_default.png"

        assertEquals(emptyList<String>(), own(flixDir, nestedBaseline))
        assertEquals(listOf(nestedBaseline), own(flixLibraryDir, nestedBaseline, flixBaseline))
    }

    @Test
    fun `a candidate whose project is unknown is not the test's`() {
        assertEquals(emptyList<String>(), own(flixDir, "/elsewhere/CastMemberScreenshotTest_default.png"))
    }

    @Test
    fun `when the test's project is unknown every candidate is kept`() {
        assertEquals(listOf(flixBaseline, paparazziBaseline), own(null, flixBaseline, paparazziBaseline))
    }

    // endregion
}
