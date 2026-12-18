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
package dev.testify.core.logic

import android.app.Activity
import android.graphics.Bitmap
import com.google.common.truth.Truth.assertThat
import dev.testify.BitmapInterceptor
import dev.testify.core.TestifyConfiguration
import dev.testify.core.exception.FailedToCaptureBitmapException
import dev.testify.output.Destination
import dev.testify.output.getDestination
import dev.testify.saveBitmapToDestination
import io.mockk.every
import io.mockk.mockk
import io.mockk.mockkStatic
import io.mockk.unmockkAll
import io.mockk.verify
import org.junit.After
import org.junit.Assert.assertThrows
import org.junit.Before
import org.junit.Test

class BitmapInterceptorTest {

    private val activity = mockk<Activity>(relaxed = true)
    private val destination = mockk<Destination>(relaxed = true)
    private val captured = mockk<Bitmap>(relaxed = true)
    private val reloaded = mockk<Bitmap>(relaxed = true)

    @Before
    fun setUp() {
        mockkStatic(::getDestination)
        mockkStatic(::saveBitmapToDestination)
        every { getDestination(any(), any(), any(), any(), any()) } returns destination
        every { saveBitmapToDestination(any(), any(), any()) } returns true
        every { destination.loadBitmap(any()) } returns reloaded
    }

    @After
    fun tearDown() {
        unmockkAll()
    }

    @Test
    fun `WHEN there are no interceptors THEN the capture is returned untouched`() {
        val result = applyBitmapInterceptors(activity, "file", captured, emptyList())

        assertThat(result).isSameInstanceAs(captured)
        verify(exactly = 0) { saveBitmapToDestination(any(), any(), any()) }
    }

    @Test
    fun `WHEN there are interceptors THEN they run in order, each receiving the previous result`() {
        val first = mockk<Bitmap>(relaxed = true)
        val second = mockk<Bitmap>(relaxed = true)
        val calls = mutableListOf<String>()
        val interceptors: List<BitmapInterceptor> = listOf(
            { bitmap ->
                assertThat(bitmap).isSameInstanceAs(captured)
                calls += "first"
                first
            },
            { bitmap ->
                assertThat(bitmap).isSameInstanceAs(first)
                calls += "second"
                second
            }
        )

        applyBitmapInterceptors(activity, "file", captured, interceptors)

        assertThat(calls).containsExactly("first", "second").inOrder()
    }

    @Test
    fun `WHEN there are interceptors THEN the result is saved and reloaded`() {
        val replacement = mockk<Bitmap>(relaxed = true)

        val result = applyBitmapInterceptors(activity, "file", captured, listOf { replacement })

        verify { saveBitmapToDestination(activity, replacement, destination) }
        assertThat(result).isSameInstanceAs(reloaded)
    }

    @Test
    fun `WHEN the result cannot be reloaded THEN throw FailedToCaptureBitmapException`() {
        every { destination.loadBitmap(any()) } returns null

        assertThrows(FailedToCaptureBitmapException::class.java) {
            applyBitmapInterceptors(activity, "file", captured, listOf { it })
        }
    }

    @Test
    fun `WHEN interceptors are added to the configuration THEN they are kept in order`() {
        val first: BitmapInterceptor = { it }
        val second: BitmapInterceptor = { it }

        val configuration = TestifyConfiguration()
            .addBitmapInterceptor(first)
            .addBitmapInterceptor(second)

        assertThat(configuration.bitmapInterceptors).containsExactly(first, second).inOrder()
    }
}
